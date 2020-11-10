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
function persist() {
  writeRecord(storageKey, { saved: [...saved] });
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
    about: aboutView,
    detail: () => detailView(shopById.get(screen.id), saved),
    random: () => randomPlaceView(screen.shop, saved, matches.length),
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
  back,
  close: () => panel.close(),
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

// 아래 섹션부터 검사해 고정 헤더 바로 아래까지 도달한 마지막 메뉴를 강조합니다.
function syncNavigation() {
  const active = ['#places', '#home'].find(selector =>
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
syncNavigation();
window.addEventListener('scroll', syncNavigation, { passive: true });
