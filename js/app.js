// 화면 전환과 저장은 이 파일에서 처리합니다. 각 화면의 HTML은 views.js, play-views.js, explore.js에서 만듭니다.
const panel = document.querySelector('#panel');
const content = document.querySelector('#panel-content');
const notice = document.querySelector('#notice');
const filters = document.querySelector('.filters');
const nav = document.querySelector('nav');
// 기존 사용자의 저장 기록을 이어 받는 키입니다. 필드 변경 시 아래 복원 로직도 확인하세요.
const storageKey = 'sinsari-v1';
let noticeTimer;

// 연속으로 누르면 앞선 타이머를 취소해 새 안내가 바로 사라지지 않게 합니다.
function notify(message) {
  clearTimeout(noticeTimer);
  // 기본 dialog 위에 안내가 보이도록 현재 화면으로 이동합니다.
  (panel.open ? panel : document.body).append(notice);
  notice.textContent = message;
  noticeTimer = setTimeout(() => notice.textContent = '', 2400);
}

const stored = readRecord(storageKey) || {};
// 저장된 순서를 유지하면서 목록에서 사라진 매장 ID는 걸러 냅니다.
const saved = new Set(Array.isArray(stored.saved) ? stored.saved.filter(id => shopById.has(id)) : []);
// 구버전은 별자리 이름만 저장했습니다. 이야기 번호가 없으면 첫 번째 이야기로 복원합니다.
const lastIndex = signs.findIndex(sign => sign.name === stored.last);
let last = signResult(lastIndex, Number(stored.lastVariant ?? 0));
// 수집 단위는 ‘별자리 번호-이야기 번호’입니다. 같은 결과를 다시 열어도 한 번만 셉니다.
const discoveries = new Set(Array.isArray(stored.discoveries) ? stored.discoveries : []);
// 저장 형식의 first는 구버전의 첫 문항 제목과 현재 버전의 직전 회차 제목 배열을 모두 받습니다.
const previousTitles = { ...stored.first };
// Set은 JSON 변환 시 원소를 잃으므로 배열로 저장합니다. 운세와 추첨 이력은 별도 키를 사용합니다.
function persist() {
  const ok = writeRecord(storageKey, {
    saved: [...saved], last: last?.name, lastVariant: last?.variant,
    discoveries: [...discoveries], first: previousTitles
  });
  if (!ok) notify('브라우저 저장이 차단되어 이 화면에서만 유지돼요.');
}

const query = document.querySelector('#query');
let selectedCategory = '전체';
// 조건을 만족하는 전체 매장입니다. 페이지를 넘겨도 한 곳 뽑기의 후보는 그대로 유지합니다.
let matches = [];
// 검색어와 분류는 한 번에 적용하고, 이전 페이지 번호가 새 결과 범위를 벗어나지 않게 첫 장으로 이동합니다.
function showCategory(category) {
  selectedCategory = category;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.textContent === category);
  }
  matches = findPlaces(category, query.value || '');
  renderPlaces(1);
}

// move는 사용자가 페이지 버튼을 누른 경우에만 켭니다. 검색 중에는 입력창 포커스를 유지합니다.
function renderPlaces(requestedPage, move = false) {
  const { page, pages, items } = placePage(matches, requestedPage);
  const total = document.querySelector('#total');
  total.textContent = matches.length ? `총 ${matches.length}곳 · ${page} / ${pages} 페이지` : '검색 결과 0곳';
  document.querySelector('#random-place').disabled = !items.length;
  document.querySelector('#cards').innerHTML = items.length
    ? items.map(shop => shopCard(shop, saved)).join('') : emptyPlacesView();
  document.querySelector('#pager').innerHTML = paginationView(page, pages);
  if (move) {
    total.focus({ preventScroll: true });
    total.scrollIntoView({ block: 'start' });
  }
}

query.addEventListener('input', () => showCategory(selectedCategory));

// 목록과 대화상자에 같은 매장이 동시에 표시될 수 있어 현재 문서의 하트를 모두 동기화합니다.
function syncFavorites() {
  const counter = document.querySelector('#count');
  counter.hidden = saved.size === 0;
  counter.textContent = saved.size;
  for (const button of document.querySelectorAll('.favorite')) {
    button.setAttribute('aria-pressed', saved.has(button.dataset.id));
  }
}

function toggleFavorite(id) {
  if (saved.has(id)) {
    saved.delete(id);
    notify('저장 목록에서 뺐어요.');
  } else {
    saved.add(id);
    notify('저장한 맛집에 담았어요!');
  }
  persist();
  syncFavorites();
  // 저장 목록에서 해제했다면 사라진 카드만큼 높이가 바뀌므로 현재 위치를 기준으로 다시 그립니다.
  if (current()?.type === 'saved') drawPanel(true);
}

// 한 개의 dialog 안에서 상세 → 도감·결과·목록으로 돌아갈 위치를 기억합니다.
let screens = [];

const current = () => screens.at(-1);

// reset은 새 활동을 시작할 때 사용합니다. 하위 화면으로 갈 때는 부모의 스크롤 위치를 남깁니다.
function openPanel(screen, reset = false) {
  if (reset) screens = [];
  if (current()) current().scroll = panel.scrollTop;
  screens.push(screen);
  drawPanel();
}

// 화면 상태를 HTML로 변환합니다. 여기서 다시 추첨하면 상세에서 복귀할 때 결과가 바뀝니다.
function drawPanel(keepPosition = false) {
  const screen = current();
  // 제자리 갱신은 현재 위치를, 뒤로 가기는 저장해 둔 부모 화면의 위치를 사용합니다.
  const scroll = keepPosition ? panel.scrollTop : screen.scroll || 0;
  const views = {
    saved: () => savedView(saved),
    atlas: () => atlasView(last, discoveries),
    trailer: trailerView,
    about: aboutView,
    detail: () => detailView(shopById.get(screen.id), saved,
      screens.at(-2)?.type === 'article' ? null : newsItems.find(item => item.start && item.id === screen.id)),
    quiz: () => quizView(screen),
    matches: () => balanceResultView(screen.ranked, saved, screen.comparison),
    random: () => randomPlaceView(screen.shop, saved, matches.length),
    mbti: personalityView,
    personality: () => personalityResultView(screen.id, saved, screen.variant),
    fortune: () => fortuneView(todayTicket(), saved),
    news: () => newsListView(newsItems),
    article: () => articleView(screen.item, saved),
    result: () => resultView(screen.sign, saved, screen.type, screen.previous),
    sign: () => resultView(screen.sign, saved, screen.type)
  };
  content.innerHTML = views[screen.type]();
  panel.querySelector('[data-action="back"]').hidden = screens.length < 2 && !screen.index;
  if (!panel.open) panel.showModal();
  const title = document.querySelector('#panel-title');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  panel.scrollTop = scroll;
}

// 퀴즈의 문항 이동은 한 화면 안에서 처리하므로 이전 답과 보기 순서가 보존됩니다.
function back() {
  if (current().type === 'quiz' && current().index > 0) {
    current().index--;
  } else {
    screens.pop();
  }
  drawPanel();
}

// 친구가 보낸 문제는 순서를 그대로 사용합니다. 일반 게임에만 직전 문항 제외 규칙이 적용됩니다.
function startQuiz(mode, challenge) {
  const quiz = challenge || createQuiz(mode, previousTitles[mode]);
  previousTitles[mode] = quiz.rounds.map(row => row.title);
  persist();
  openPanel(quiz, true);
}

// 끝까지 답한 시점에만 집계합니다. 이전 문항을 수정해도 기존 답의 점수가 중복되지 않습니다.
function answer(value) {
  const quiz = current();
  quiz.answers[quiz.index] = Number(value);
  if (quiz.index < quiz.rounds.length - 1) {
    quiz.index++;
    drawPanel();
  } else if (quiz.mode === 'balance') {
    openPanel({
      type: 'matches', ranked: getResult(quiz),
      comparison: compareAnswers(quiz), code: challengeCode(quiz)
    }, true);
  } else {
    // 점수로 취향을 먼저 확정한 뒤 해당 취향에 연결된 별자리만 추첨합니다.
    const trait = getResult(quiz);
    const group = signs.filter(sign => sign.trait === trait);
    const sign = group[nextIndex('sinsari-trait-' + trait, group.length)];
    openSign(sign.index, { fromQuiz: true, previous: last, reset: true });
  }
}

// 별도로 저장해 다른 탭에서 맛집을 저장해도 운세가 덮어써지지 않습니다.
const ticketKey = 'sinsari-ticket-v1';
// 다른 탭에서 먼저 발급한 운세도 반영하도록 열 때마다 한국 날짜와 저장된 티켓을 대조합니다.
function todayTicket() {
  const ticket = readRecord(ticketKey);
  return validFortune(ticket, seoulDay()) ? ticket : null;
}

// 당일 티켓은 그대로 두고, 이전 날짜의 유효한 티켓에서만 문구 이력을 넘겨받습니다.
function crackCookie() {
  const day = seoulDay();
  const ticket = readRecord(ticketKey);
  if (!validFortune(ticket, day)) {
    const previous = validFortune(ticket, ticket?.day) && ticket.day < day ? ticket : null;
    if (!writeRecord(ticketKey, drawFortune(day, previous))) {
      notify('저장이 차단돼 이 탭에서만 운세를 보관해요.');
    }
  }
  refreshDaily();
  drawPanel();
}

let newsDay;
let newsIndex = 0;
let newsItems = [];
// 날짜가 달라질 때만 기사 배열을 교체합니다. 같은 날의 이전·다음 이동은 인덱스만 바꿉니다.
function refreshDaily(step = 0) {
  const day = seoulDay();
  const changed = day !== newsDay;
  if (changed) {
    newsDay = day;
    newsIndex = 0;
    newsItems = dailyNews(day);
  }
  // 첫 기사에서 이전을 눌렀을 때도 음수 인덱스가 나오지 않도록 전체 길이를 더합니다.
  newsIndex = (newsIndex + step + newsItems.length) % newsItems.length;
  const item = newsItems[newsIndex];
  document.querySelector('#headline-text').textContent = (item.start ? '[이벤트] ' : '') + item.title;
  document.querySelector('#position').textContent = (newsIndex + 1) + ' / ' + newsItems.length;
  document.querySelector('#daily-label').textContent = todayTicket() ? '다시 보기' : '하루 한 번';
  if (changed && ['news', 'detail'].includes(current()?.type)) drawPanel();
  if (changed && screens.some(screen => screen.type === 'article' && !newsItems.includes(screen.item))) {
    openPanel({ type: 'news' }, true);
  }
}

// 공유한 행사 기간이 끝났다면 이미 내려간 기사 대신 현재 목록으로 안내합니다.
function openArticle(key) {
  const item = newsItems.find(entry => entry.key === key);
  if (item) openPanel({ type: 'article', item });
  else {
    openPanel({ type: 'news' }, true);
    notify('해당 소식의 게시 기간이 끝났어요.');
  }
}

// 백그라운드 탭에서는 타이머가 늦어질 수 있어 탭 복귀와 저장소 변경 때도 갱신합니다.
function checkDay() {
  const change = newsDay !== seoulDay();
  refreshDaily();
  if (current()?.type === 'fortune' && (change || !!todayTicket() !== !!content.querySelector('.luck-ticket'))) {
    drawPanel();
  }
}

// 유형을 선택하거나 다시 뽑을 때만 추첨합니다. 상세 화면에서 돌아올 때는 같은 조합을 유지합니다.
function openProfile(id, sharedVariant) {
  const variant = nextIndex('sinsari-mbti-v1-' + id, personalities[id].length, sharedVariant);
  if (current()?.type === 'personality') screens.pop();
  openPanel({ type: 'personality', id, variant });
}

// shared는 공유 또는 복원할 이야기의 0부터 시작하는 번호입니다. 생략할 때만 새로 뽑습니다.
// 도감 열람은 수집 기록만 바꾸고, 최근 테스트 결과는 fromQuiz가 참일 때만 갱신합니다.
function openSign(index, { fromQuiz, previous, shared, reset } = {}) {
  const variant = nextIndex('sinsari-sign-' + index, signs[index].stories.length, shared);
  const sign = signResult(index, variant);
  discoveries.add(index + '-' + variant);
  if (fromQuiz) last = sign;
  persist();
  // 다시 뽑기를 여러 번 해도 뒤로 한 번에 도감으로 돌아가도록 기존 결과를 교체합니다.
  if (current()?.sign) screens.pop();
  openPanel({ type: fromQuiz ? 'result' : 'sign', sign, previous }, reset);
}

// 메뉴 표시 상태에 맞춰 보조 기술이 읽는 버튼 이름과 펼침 상태도 바꿉니다.
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  const toggle = document.querySelector('.mobile-toggle');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  toggle.innerHTML = icon(open ? 'close' : 'menu');
}

// 정적 버튼과 동적으로 삽입한 버튼이 같은 data-action 이름으로 이 표를 사용합니다.
const actions = {
  toggle: () => toggleMenu(!nav.classList.contains('open')),
  category: showCategory,
  page: number => renderPlaces(number, true),
  clearSearch: () => {
    query.value = '';
    showCategory('전체');
    query.focus();
  },
  randomPlace: () => {
    const shop = choosePlace(matches, current()?.shop?.id);
    if (shop) openPanel({ type: 'random', shop }, true);
  },
  favorite: toggleFavorite,
  detail: id => openPanel({ type: 'detail', id }),
  copy: id => copyText(addressOf(shopById.get(id)), '주소를 복사했어요.'),
  saved: () => openPanel({ type: 'saved' }, true),
  about: () => openPanel({ type: 'about' }, true),
  trailer: () => openPanel({ type: 'trailer' }, true),
  atlas: () => openPanel({ type: 'atlas' }, true),
  sign: id => openSign(Number(id)),
  randomSign: () => {
    // 도감에서 직접 고른 별도 이번 순서에 포함해 다른 별로 이동합니다.
    const key = 'sinsari-random-sign';
    if (current()?.sign) nextIndex(key, signs.length, current().sign.index);
    openSign(nextIndex(key, signs.length));
  },
  redrawSign: () => {
    const { sign, type, previous } = current();
    openSign(sign.index, { fromQuiz: type === 'result', previous });
  },
  recent: () => openSign(last.index, { fromQuiz: true, shared: last.variant }),
  start: () => startQuiz('taste'),
  balance: () => startQuiz('balance'),
  challenge: () => startQuiz('balance', readChallenge(current().code)),
  mbti: () => openPanel({ type: 'mbti' }, true),
  personality: id => openProfile(id),
  redrawProfile: () => openProfile(current().id),
  fortune: () => openPanel({ type: 'fortune' }, true),
  crack: crackCookie,
  keepTicket: () => todayTicket() ? downloadTicket(todayTicket()) : drawPanel(),
  news: () => openPanel({ type: 'news' }, true),
  article: openArticle,
  headline: () => openArticle(newsItems[newsIndex].key),
  prevNews: () => refreshDaily(-1),
  nextNews: () => refreshDaily(1),
  shareProfile: () => {
    const { id, variant } = current();
    const profile = personalities[id][variant];
    sharePicks(id + ' · ' + profile.title, profile.picks, '#mbti-' + id + '-' + (variant + 1), profile.text);
  },
  shareBalance: () => sharePicks('나의 신사리 밸런스게임 TOP 3', current().ranked.map(entry => entry.id), '#balance-' + current().code),
  shareNews: () => {
    const { title, body, key, id, start, end } = current().item;
    const label = start ? '행사 안내 · ' + start + ' ~ ' + end : '유머로 보는 매장 홍보';
    const text = ['[별빛신사리 긴급속보] ' + title, label, body, shopById.get(id).name].join('\n');
    shareContent(title, text, '#news-' + key);
  },
  answer, back,
  close: () => panel.close(),
  share: () => shareResult(current().sign),
  download: () => downloadCard(current().sign)
};

// 클릭한 요소가 아이콘의 내부 경로여도 가장 가까운 동작 버튼으로 전달합니다.
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  const action = button?.dataset.action;
  if (action !== 'toggle' && nav.classList.contains('open')) toggleMenu(false);
  if (action) actions[action](button.dataset.id);
});

// dialog 안쪽 여백도 panel 자체를 대상으로 하므로 실제 경계 밖 클릭만 닫기로 처리합니다.
panel.addEventListener('click', event => {
  if (event.target !== panel) return;
  const box = panel.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) panel.close();
});
// 공유 화면을 닫으면 해시만 지웁니다. 뒤로 가기 이력에 불필요한 페이지를 추가하지 않습니다.
panel.addEventListener('close', () => {
  screens = [];
  content.replaceChildren();
  notice.textContent = '';
  if (/^#(sign-|mbti-|news-|balance)/.test(location.hash)) history.replaceState(null, '', location.href.split('#')[0]);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) toggleMenu(false);
});
// 이미지 load는 버블링되지 않아 캡처 단계에서 듣습니다. 실패하면 AI 메뉴 예시 표기를 유지합니다.
document.addEventListener('load', event => {
  if (event.target.matches?.('.photo img')) event.target.parentElement.classList.add('loaded');
}, true);

// URL의 이야기 번호는 1부터, 배열의 번호는 0부터 시작합니다. 번호가 없는 옛 링크는 첫 이야기입니다.
function openSharedResult() {
  if (location.hash === '#balance') return actions.balance();
  if (location.hash.startsWith('#balance-')) {
    const challenge = readChallenge(location.hash.slice('#balance-'.length));
    if (challenge) return startQuiz('balance', challenge);
    return notify('비교 링크를 확인해 주세요. 새 게임은 놀이터에서 시작할 수 있어요.');
  }
  const profile = location.hash.match(/^#mbti-([A-Z]{4})(?:-(\d+))?$/);
  if (profile) {
    const id = profile[1];
    const variant = Number(profile[2] ?? 1) - 1;
    if (personalities[id]?.[variant]) return openProfile(id, variant);
    return notify('공유받은 MBTI 추천을 찾지 못했어요.');
  }
  const article = location.hash.match(/^#news-([a-z0-9-]+)$/);
  if (article) return openArticle(article[1]);
  const match = location.hash.match(/^#sign-(\d+)(?:-(\d+))?$/);
  if (match) {
    const index = Number(match[1]);
    const shared = Number(match[2] ?? 1) - 1;
    if (signResult(index, shared)) openSign(index, { shared, reset: true });
    else notify('공유받은 별자리 이야기를 찾지 못했어요.');
  }
}

// 아래 섹션부터 검사해 고정 헤더 바로 아래까지 도달한 마지막 메뉴를 강조합니다.
function syncNavigation() {
  const active = ['#places', '#play', '#home'].find(selector =>
    document.querySelector(selector).getBoundingClientRect().top <= 100);
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

// 기본 화면과 오늘의 기사를 준비한 뒤 공유 주소를 해석해야 속보 링크도 바로 열립니다.
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
filters.innerHTML = categories.map(label =>
  `<button data-action="category" data-id="${label}">${label}</button>`).join('');
showCategory('전체');
syncFavorites();
refreshDaily();
openSharedResult();
window.addEventListener('storage', checkDay);
document.addEventListener('visibilitychange', checkDay);
setInterval(checkDay, 30000);
syncNavigation();
window.addEventListener('hashchange', openSharedResult);
window.addEventListener('scroll', syncNavigation, { passive: true });
