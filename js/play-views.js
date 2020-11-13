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
