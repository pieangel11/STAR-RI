// 유형 목록은 추천 데이터의 키를 그대로 사용해 표시 유형과 추첨 대상이 달라지지 않게 합니다.
function personalityView() {
  return `<div class="center mbti">
    <span class="art"></span>
    <h2 id="panel-title">내 MBTI가 고른 신사리 맛집</h2>
    <p>내 유형을 고르면 다섯 가지 이야기 중 하나와<br>그날의 기분에 어울리는 맛집 세 곳이 나와요.</p>
    <div class="types">${Object.keys(personalities).map(type =>
      `<button data-action="personality" data-id="${type}">${type}</button>`).join('')}</div>
    <small>재미로 보는 성격별 추천이에요.</small>
  </div>`;
}

// variant는 화면을 열 때 결정된 이야기 번호입니다. 같은 값으로 다시 그리면 공유 결과가 유지됩니다.
function personalityResultView(type, saved, variant) {
  const profile = personalities[type][variant];
  return `<div class="center profile-result">
    <div class="profile-meta"><strong class="type-badge">${type}</strong>
      <span>맛집 이야기 ${variant + 1} / ${personalities[type].length}</span></div>
    <h2 id="panel-title">${profile.title}</h2><p>${profile.text}</p>
    ${recommendationList(profile.picks, saved)}
    <button class="primary redraw" data-action="redrawProfile">${icon('dice')} ${type} 맛집 다시 뽑기</button>
    <div class="actions">
      <button class="secondary" data-action="mbti">다른 유형</button>
      <button class="secondary" data-action="shareProfile">${icon('share')} 이 추천 공유</button>
    </div>
  </div>`;
}

// 친구의 답이 없는 일반 게임은 비교 영역을 생략합니다. 일치율은 반올림한 백분율입니다.
function comparisonView(rows) {
  if (!rows) return '';
  const count = rows.filter(row => row.same).length;
  return `<div class="comparison">
    <span>우리의 입맛 궁합</span>
    <strong>${Math.round(100 * count / rows.length)}%</strong>
    <p>${rows.length}개 중 ${count}개 일치 · ${count >= 6 ? '메뉴판 하나면 충분한 사이!' : count >= 3 ? '반반 메뉴가 찰떡인 사이!' : '두 접시 시켜서 한입씩 바꿔요!'}</p>
    <details><summary>서로 고른 답 보기</summary>${rows.map(row => `
      <div><b>${row.same ? '✓' : '≠'} ${row.title}</b>
      <span>나 · ${row.mine}</span><span>친구 · ${row.friend}</span></div>`).join('')}</details>
  </div>`;
}

// 순위와 선택 근거는 채점한 순서대로 표시합니다. 여기서 재정렬하면 동점 처리 기준이 바뀝니다.
function balanceResultView(ranked, saved, comparison) {
  return `<div class="center balance">
    <span class="art"></span>
    ${comparisonView(comparison)}
    <h2 id="panel-title">내 선택이 모인 맛집 TOP 3</h2>
    <p>내가 고른 답과 가장 많이 겹친 순서예요.</p>
    <button class="challenge" data-action="challenge">${icon('heart')} 친구랑 입맛 궁합 보기</button>
    <small>같은 기기에서 친구에게 같은 7문제를 건네 보세요.</small>
    <ol class="matches">${ranked.map(({ id, reasons }, index) => `
      <li><strong>${index + 1}위 · ${reasons.length}번 일치</strong>
        ${shopCard(shopById.get(id), saved, true)}
        <small>${reasons.join(' · ')}</small>
      </li>`).join('')}</ol>
    <div class="actions"><button class="secondary" data-action="balance">다시 하기</button>
      <button class="primary" data-action="shareBalance">${icon('share')} 결과 공유하기</button></div>
    ${globalThis.location?.protocol.startsWith('http') ? '<small class="share-tip">공유 링크에는 비교용으로 내가 고른 답이 포함돼요.</small>' : ''}
  </div>`;
}

// ticket이 없으면 개봉 전 화면을 표시합니다. 날짜 판정과 발급은 app.js에서 담당합니다.
function fortuneView(ticket, saved) {
  if (!ticket) return `<div class="center fortune">
    <span class="caption">하루 한 번 · 한국 시간 자정에 갱신</span>
    <button class="cookie" data-action="crack" aria-label="포춘쿠키 열기"><span class="art"></span></button>
    <h2 id="panel-title">오늘의 별빛 포춘쿠키</h2>
    <p>100가지 운세 중 오늘 내게 온 한마디와<br>행운의 메뉴를 카드로 간직해 보세요.</p>
    <button class="primary" data-action="crack">${icon('sparkles')} 쿠키 열기</button>
  </div>`;

  const [name, message] = fortunes[ticket.index];
  return `<div class="center fortune">
    <div class="luck-ticket">
      <small>별빛신사리 · ${ticket.day}</small>
      <h2 id="panel-title">${icon('sparkles')} ${name}</h2>
      <p>${message}</p>
      <strong>오늘의 행운 번호 · ${ticket.number}</strong>
    </div>
    <h3>행운의 메뉴를 만날 곳</h3>
    ${recommendationList([ticket.id], saved)}
    <button class="primary" data-action="keepTicket">오늘의 운세 카드 저장</button>
    <small>같은 브라우저에서 오늘 하루 다시 열어볼 수 있어요.</small>
  </div>`;
}

// 표시 순서는 날짜마다 바뀌므로 클릭에는 순번 대신 기사의 고유 key를 사용합니다.
function newsListView(items) {
  return `<div class="news-list">
    <span class="breaking"><i></i>별빛신사리 긴급속보</span>
    <h2 id="panel-title">당신의 지갑이 위험합니다</h2>
    <p>신사리 가게를 유쾌하게 소개하는 홍보 뉴스예요.</p>
    ${items.map(item => `<button data-action="article" data-id="${item.key}">
      <span><small>${item.start ? '이벤트 · ' + item.end + '까지' : '매장 소식'} · ${shopById.get(item.id).name}</small>
      ${item.title}</span>${icon('next')}</button>`).join('')}
  </div>`;
}

// start가 있는 항목은 기간 한정 행사입니다. 상시 홍보 기사와 구분해 기간과 안내 링크를 표시합니다.
function articleView(item, saved) {
  return `<div class="article">
    <span class="breaking"><i></i>${item.start ? '이벤트' : '긴급속보'}</span>
    <small>별빛신사리 · ${item.start ? '행사 안내' : '유머로 보는 매장 홍보'}</small>
    <h2 id="panel-title">${item.title}</h2>
    ${item.start ? `<strong>${item.start} ~ ${item.end}</strong>` : ''}
    <p>${item.body}</p>
    ${item.url ? `<a class="minor" href="${item.url}" rel="noopener noreferrer" target="_blank">행사 안내 페이지 ${icon('next')}</a>` : ''}
    ${recommendationList([item.id], saved)}
    <div class="actions">
      <button class="secondary" data-action="shareNews">${icon('share')} 속보 공유</button>
      <button class="primary" data-action="detail" data-id="${item.id}">가게 보러 가기 ${icon('arrow')}</button>
    </div>
    <button class="minor" data-action="news">다른 속보 보기 ${icon('next')}</button>
  </div>`;
}
