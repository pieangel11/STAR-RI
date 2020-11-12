// 브라우저가 클립보드 접근을 차단하면 사용자가 직접 복사할 수 있게 원문을 표시합니다.
async function copyText(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    notify(message);
  } catch {
    window.prompt('아래 내용을 복사해 주세요.', value);
  }
}

// 별자리와 이야기 번호를 함께 전송해 상대가 다시 추첨하지 않고 같은 세 가게를 볼 수 있게 합니다.
async function shareResult(sign) {
  const title = '별빛신사리 | ' + sign.name + (sign.title === sign.name ? '' : ' · ' + sign.title);
  const text = [title, sign.quote, sign.story, '추천 맛집 · ' + sign.picks.map(id => shopById.get(id).name).join(', '),
    '너의 상점자리는 뭐야?'].join('\n');
  return shareContent(title, text, '#sign-' + sign.index + '-' + (sign.variant + 1));
}

// MBTI와 밸런스게임 모두 앱을 열지 않아도 읽을 수 있게 가게와 메뉴를 메시지에 포함합니다.
function sharePicks(title, ids, hash, description = '') {
  const lines = ids.map(id => {
    const shop = shopById.get(id);
    return shop.name + ' · ' + shop.menu;
  });
  return shareContent(title, [title, description, ...lines].filter(Boolean).join('\n'), hash);
}

// 현재 경로를 유지하고 기존 해시만 교체하면 Pages 하위 경로와 별도 도메인에서 모두 동작합니다.
async function shareContent(title, text, hash) {
  const data = { title, text };
  if (location.protocol.startsWith('http')) {
    data.url = location.href.split('#')[0] + hash;
  }
  if (navigator.share) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      // 사용자가 취소했다면 복사까지 이어지지 않도록 종료합니다.
      if (error.name === 'AbortError') return;
    }
  }
  await copyText([text, data.url].filter(Boolean).join('\n'), '공유할 결과를 복사했어요.');
}

// 외부 매장 사진 없이 내 상점자리와 방문 정보를 한 장으로 저장합니다.
function cardCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1160;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 850, 1000);
  gradient.addColorStop(0, '#262462');
  gradient.addColorStop(1, '#0c1028');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 900, 1160);
  ctx.textAlign = 'center';
  // 긴 가게명과 주소도 카드 좌우 여백 안에 들어오도록 fillText의 최대 너비를 지정합니다.
  const label = (text, y, size, color = 'white', weight = 700) => {
    ctx.font = weight + ' ' + size + 'px "Pretendard Variable", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(text, 450, y, 790);
  };
  label('✦  별빛신사리 취향 연구소  ✦', 105, 33, '#ffda58');
  return { canvas, ctx, label };
}

// 별자리의 좌표 변환과 광원 효과를 save/restore 안에 한정해 아래 글자에 영향을 주지 않습니다.
function downloadCard(sign) {
  const { canvas, ctx, label } = cardCanvas();
  ctx.save();
  ctx.translate(240, 145);
  ctx.scale(4.2, 4.2);
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = sign.color;
  ctx.shadowBlur = 15;
  ctx.beginPath();
  for (const [x, y] of sign.path) ctx.lineTo(x, y);
  ctx.stroke();
  for (const [x, y] of sign.nodes) {
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
  if (sign.name !== sign.title) label(sign.name, 411, 29, '#c6befc');
  label(sign.title, 490, 68, sign.color, 900);
  label('“' + sign.quote + '”', 558, 36);
  label('나와 어울리는 신사리 맛집', 678, 32, '#c6befc');
  sign.picks.forEach((id, i) => {
    const shop = shopById.get(id);
    label(shop.name + '  ·  ' + shop.menu, 766 + i * 130, 36);
    label(addressOf(shop), 813 + i * 130, 27, '#c5c8e6', 500);
  });
  saveCard(canvas, sign.name + '-' + (sign.variant + 1));
}

// 발급한 날짜·운세 번호·가게 ID를 그대로 사용해 카드 저장 중에 날짜가 바뀌어도 내용을 보존합니다.
function downloadTicket(ticket) {
  const { canvas, ctx, label } = cardCanvas();
  const shop = shopById.get(ticket.id);
  const [heading, message] = fortunes[ticket.index];
  label(ticket.day, 196, 35);
  label('오늘의 별빛 포춘쿠키', 285, 42, '#c1b3ff');
  label(heading, 410, 85, '#ffda58', 900);
  message.split(/(?<=[.!?])\s+/).forEach((line, i) => label(line, 510 + i * 60, 36));
  label('행운 번호  ' + ticket.number, 690, 40, '#ffda58');
  ctx.fillStyle = '#ffffff30';
  ctx.fillRect(130, 770, 640, 2);
  label('행운의 메뉴', 860, 32, '#c1b3ff');
  label(shop.menu, 935, 50);
  label(shop.name, 1005, 35);
  label(addressOf(shop), 1065, 28, '#c5c8e6', 500);
  saveCard(canvas, '포춘쿠키-' + ticket.day);
}

// 데이터 URL에는 직접 그린 도형과 텍스트만 포함합니다. 외부 매장 사진을 그리면 브라우저가 내보내기를 막을 수 있습니다.
function saveCard(canvas, name) {
  const link = document.createElement('a');
  link.download = '별빛신사리-' + name + '.png';
  link.href = canvas.toDataURL();
  link.click();
}
