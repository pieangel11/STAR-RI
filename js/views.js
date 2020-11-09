// 아이콘과 화면 구성 함수는 상태를 변경하지 않습니다.
const paths = {
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="M10 8v8l6-4z" fill="currentColor" stroke-width="1.2"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="5"/><path stroke-width="3" d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01"/>',
  heart: '<path d="M20.6 5.8a5.4 5.4 0 0 0-7.7 0l-.9 1-.9-1a5.45 5.45 0 0 0-7.7 7.7l8.6 8 8.6-8a5.45 5.45 0 0 0 0-7.7Z"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  sparkles: '<path fill="currentColor" stroke="none" d="M9 3Q10 12 18 13Q10 14 9 23Q8 14 0 13Q8 12 9 3M18 0Q19 5 24 6Q19 7 18 12Q17 7 12 6Q17 5 18 0M20 15Q20.5 18 24 19Q20.5 20 20 23Q19 20 16 19Q19 18 20 15"/>',
  share: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.5 10.5 7-4m-7 7 7 4"/>',
  copy: '<rect x="8" y="8" width="13" height="14" rx="3"/><path d="M15 5V4q0-2-2-2H5q-2 0-2 2v10q0 2 2 2"/>',
  next: '<path d="m9 5 7 7-7 7"/>'
};
// 아이콘은 장식으로 숨깁니다. 아이콘만 있는 버튼에는 호출부에서 aria-label을 지정합니다.
function icon(name) {
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

// 한 시트는 4열 × 3행입니다. CSS background-position은 이동 가능한 폭과 높이를 기준으로 하므로
// 열 번호는 3으로, 행 번호는 2로 나누어 각각 0~100%에 배치합니다.
function photo(shop) {
  const x = (shop.tile % 4) * 100 / 3;
  const y = Math.floor((shop.tile % 12) / 4) * 50;
  const sheet = Math.floor(shop.tile / 12) + 1;
  return `<span class="photo sheet-${sheet}" style="--x:${x}%;--y:${y}%">
    <img loading="lazy" referrerpolicy="no-referrer" src="${photoOf(shop)}" alt="${shop.name} 대표 사진">
  </span>`;
}

// aria-pressed를 기준으로 CSS의 채운 하트와 보조 기술의 선택 상태를 함께 제어합니다.
function favorite(shop, saved) {
  return `<button class="favorite icon-btn" data-action="favorite" data-id="${shop.id}"
    aria-pressed="${saved.has(shop.id)}" aria-label="${shop.name} 저장">${icon('heart')}</button>`;
}

// compact는 대화상자용 가로 카드입니다. 저장 버튼을 상세 버튼의 형제로 두어 클릭 동작을 분리합니다.
function shopCard(shop, saved, compact = false) {
  return `<article class="shop${compact ? ' compact' : ''}">
    <button class="shop-link" data-action="detail" data-id="${shop.id}">
      ${photo(shop)}
      <span class="shop-info">
        <span class="shop-name">${shop.name} <span class="tag">${shop.category}</span></span>
        <span class="menu">${shop.menu}</span>
        ${compact ? '' : `<span class="address">${icon('pin')}${addressOf(shop)}</span>`}
      </span>
    </button>
    ${favorite(shop, saved)}
  </article>`;
}

// 행사에서 들어온 상세 화면은 호출부에서 event를 비워 같은 행사로 다시 진입하는 순환을 막습니다.
function detailView(shop, saved, event) {
  return `<div class="detail">
    <div class="cover">${photo(shop)}${favorite(shop, saved)}</div>
    <h2 id="panel-title">${shop.name} <span class="tag">${shop.category}</span></h2>
    <h3>${shop.menu}</h3>
    ${event ? `<button class="recent" data-action="article" data-id="${event.key}">진행 중 · ${event.title} ${icon('next')}</button>` : ''}
    <p>${shop.description}</p>
    <button class="address-line" data-action="copy" data-id="${shop.id}" title="주소 복사">
      ${icon('pin')}${addressOf(shop)}${icon('copy')}
    </button>
    <a class="primary" href="${mapOf(shop)}" target="_blank" rel="noopener noreferrer">네이버 지도에서 보기 ${icon('arrow')}</a>
    <a class="minor" href="${sourceOf(shop)}" target="_blank" rel="noopener noreferrer">가게 정보 및 사진 출처 · 다이닝코드 ${icon('next')}</a>
  </div>`;
}

// 추천 순서대로 ID만 받아 매장 원본에서 이름과 메뉴를 읽습니다. 모든 추천 결과가 이 목록을 공유합니다.
function recommendationList(ids, saved) {
  return `<div class="list">${ids.map(id => shopCard(shopById.get(id), saved, true)).join('')}</div>`;
}

// Set 삽입 순서의 역순으로 보여 주되 저장 상태 자체는 수정하지 않습니다.
function savedView(saved) {
  return `<h2 id="panel-title">저장한 맛집 <em>${saved.size}</em></h2>
    ${saved.size ? `<p>이 브라우저에 저장한 나만의 신사리 맛집이에요.</p>
      ${recommendationList([...saved].reverse(), saved)}` :
      `<div class="empty">${icon('heart')}<p>아직 저장한 맛집이 없어요.<br>마음에 드는 가게의 하트를 눌러 보세요.</p></div>
       <a href="#places" class="primary" data-action="close">맛집 둘러보기 ${icon('arrow')}</a>`}`;
}

function aboutView() {
  return `<h2 id="panel-title">별빛신사리 취향 연구소</h2>
    <p>신림역 사거리 일대와 별빛내린천을 중심으로 형성된 상권, 별빛신사리. 골목마다 반짝이는 가게를 엮어 신사리만의 별자리 여섯 개와 황도 12궁을 만들었어요. 별자리 그림과 이야기는 재미로 즐기는 창작물이에요.</p>
    <p>별빛신사리 상권 홍보 공모전 제안작으로, 가게들과의 공식 제휴는 없어요. 방문 전 영업 여부와 메뉴는 매장에 확인해 주세요.</p>
    <p>주소·메뉴·대표 사진은 다이닝코드 매장 페이지를 참고했어요. 상세 화면에서 각 출처를 볼 수 있어요. 야경, 놀이터 그림과 ‘AI 메뉴 예시’는 AI로 제작한 이미지예요.</p>
    <p>포춘쿠키와 MBTI 추천 기록, 도감 수집 기록, 저장한 맛집과 최근 테스트 결과는 현재 브라우저에만 보관해요.</p>`;
}
