// 필터·검색·뽑기는 같은 전체 결과를 사용하고 화면에 보이는 카드만 나눕니다.
const pageSize = 12;
// 입력과 매장 양쪽에 같은 정규화를 적용해 띄어쓰기와 ‘돈가스/돈까스’ 표기 차이를 흡수합니다.
const compactText = value => value.toLowerCase().replace(/[\s·-]/g, '').replaceAll('돈가스', '돈까스');
// 매장이 고정된 정적 사이트이므로 입력할 때마다 전체 매장의 검색 문자열을 다시 만들 필요가 없습니다.
const searchIndex = shops.map(shop => ({
  shop, text: compactText([shop.name, shop.menu, shop.category, addressOf(shop)].join(' '))
}));

// 띄어 쓴 단어를 모두 만족하는 가게를 고릅니다. 단어마다 메뉴, 주소 등 서로 다른 필드에서 일치해도 됩니다.
function findPlaces(category, query) {
  const terms = query.trim().split(/\s+/).map(compactText);
  return searchIndex.filter(({ shop, text }) =>
    (category === '전체' || shop.category === category) && terms.every(term => text.includes(term)))
    .map(entry => entry.shop);
}

// 화면 페이지는 1부터, 배열은 0부터 셉니다. 검색 결과가 비면 pages가 0이라 페이지 버튼이 숨겨집니다.
function placePage(matches, requestedPage) {
  const pages = Math.ceil(matches.length / pageSize);
  const page = Math.max(1, Math.min(pages, Number(requestedPage) || 1));
  const start = (page - 1) * pageSize;
  return { page, pages, items: matches.slice(start, start + pageSize) };
}

function paginationView(page, pages) {
  if (pages <= 1) return '';
  // 현재 페이지를 가운데 두고 최대 다섯 칸을 표시합니다. 양 끝에서는 범위를 안쪽으로 옮깁니다.
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  const buttons = [];
  for (let number = first; number <= Math.min(pages, first + 4); number++) {
    buttons.push(`<button data-action="page" data-id="${number}" aria-label="${number}페이지"
      ${number === page ? 'aria-current="page"' : ''}>${number}</button>`);
  }
  return `<button data-action="page" data-id="${page - 1}" aria-label="이전 페이지" ${page === 1 ? 'disabled' : ''}>${icon('next')}</button>
    ${buttons.join('')}
    <button data-action="page" data-id="${page + 1}" aria-label="다음 페이지" ${page === pages ? 'disabled' : ''}>${icon('next')}</button>`;
}

// 후보가 여러 곳일 때만 직전 결과를 제외합니다. 빈 목록에서는 undefined를 반환합니다.
function choosePlace(matches, exclude) {
  const options = matches.length > 1 ? matches.filter(shop => shop.id !== exclude) : matches;
  return options[Math.floor(Math.random() * options.length)];
}

function emptyPlacesView() {
  return `<div class="no-results">${icon('search')}
    <strong>조건에 맞는 가게를 찾지 못했어요.</strong>
    <button data-action="clearSearch">검색과 분류 초기화</button>
  </div>`;
}

function randomPlaceView(shop, saved, count) {
  return `<div class="pick">
    <div>${icon('dice')} ${count}곳 중 오늘의 한 곳</div>
    ${detailView(shop, saved)}
    ${count > 1 ? '<button class="secondary" data-action="randomPlace">다른 가게 뽑기</button>' : ''}
  </div>`;
}
