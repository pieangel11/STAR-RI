// 실제 문서가 있는 환경에서만 시각 효과를 시작합니다.
if (typeof window !== 'undefined' && window.matchMedia) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  setupLanding(reduced);
  setupSky(reduced);
}

function setupLanding(reduced) {
  const hero = document.querySelector('.hero');
  const stars = hero.querySelector('.stardust');
  for (let i = 0; i < 24; i++) {
    const star = document.createElement('i');
    star.style.cssText = `left:${(i * 43 + 9) % 99}%;top:${(i * 37 + 8) % 79}%;animation-delay:-${i * .13}s`;
    stars.append(star);
  }

  function handleScroll() {
    const depth = Math.min(window.scrollY, hero.offsetHeight);
    hero.style.setProperty('--drift', reduced.matches ? '0px' : depth * .095 + 'px');
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  reduced.addEventListener('change', handleScroll);
  handleScroll();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        // 첫 화면은 다시 보일 때마다 별빛과 유성을 재개합니다. 나머지 카드의 등장 효과는 한 번만 실행합니다.
        if (entry.target === hero) {
          hero.classList.toggle('is-offscreen', !entry.isIntersecting);
          continue;
        }
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('arrive');
        observer.unobserve(entry.target);
      }
    });
    observer.observe(hero);
    document.querySelectorAll('.grid .shop, .activity, .observatory, .section-head')
      .forEach(item => observer.observe(item));
    const cards = document.querySelector('#cards');
    // 검색과 페이지 이동 시 교체된 카드만 관찰 대상에 반영합니다.
    new MutationObserver(changes => {
      for (const change of changes) {
        for (const node of change.removedNodes) if (node.nodeType === 1) observer.unobserve(node);
        for (const node of change.addedNodes) if (node.matches?.('.shop')) observer.observe(node);
      }
    }).observe(cards, { childList: true });
  }

  // 보기를 고르거나 맛집을 저장한 자리에 짧은 별빛을 남깁니다.
  document.addEventListener('click', event => {
    if (reduced.matches || !event.detail ||
        !event.target.closest('.choice,.favorite,.primary,.reshuffle,[data-action="crack"]')) return;
    const modal = document.querySelector('#panel');
    const parent = modal.open ? modal : document.body;
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement('i');
      spark.className = 'burst';
      const a = Math.PI * i / 4;
      const r = i % 2 ? 39 : 60;
      spark.style.cssText = `left:${event.clientX}px;top:${event.clientY}px;--dx:${r * Math.cos(a)}px;--dy:${r * Math.sin(a)}px`;
      parent.append(spark);
      setTimeout(() => spark.remove(), 580);
    }
  }, true);
}

function setupSky(reduced) {
  const stage = document.querySelector('.sky-stage');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const button = stage.querySelector('.sky-object');
  const label = document.querySelector('#sky-pick');
  const pause = document.querySelector('#sky-motion');
  let index = 1;
  let points = [];
  let visible = true;
  let paused = false;
  // frame은 대기 중인 애니메이션 요청 번호입니다. 0이면 다음 프레임을 예약할 수 있습니다.
  let frame = 0;
  let prior = 0;
  let time = 0;
  // yaw와 pitch는 포인터에 따른 회전각, turn은 별자리를 바꿀 때 감쇠하는 추가 회전각입니다(라디안).
  let yaw = 0;
  let pitch = 0;
  let turn = 0;
  let startX = null;
  const tau = Math.PI * 2;
  const dust = Array.from({ length: 76 }, (_, i) => ({
    x: (i * 83) % 598, y: (i * i * 59 + 17) % 276, r: .55 + (i % 7) * .17
  }));

  // 한 프레임의 모든 점에 같은 회전 계수를 적용합니다.
  function projection(angle, tilt) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    return ([x, y, z]) => {
      const zz = z * ca - x * sa;
      const depth = zz * ct + y * st;
      // 깊이가 양수인 점은 관찰자 쪽에 있습니다. 가상 카메라 거리 660을 기준으로 위치와 반지름을 함께 확대합니다.
      const k = 660 / (660 - depth);
      return { x: (x * ca + z * sa) * k, y: (y * ct - zz * st) * k, depth, k };
    };
  }

  function circle(x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  function bead(p, radius, color) {
    const r = radius * p.k;
    const paint = ctx.createRadialGradient(p.x - r*.35, p.y - r*.42, 0, p.x, p.y, r);
    paint.addColorStop(0, '#fff');
    paint.addColorStop(.46, color);
    paint.addColorStop(1, '#7058b6');
    circle(p.x, p.y, r, paint);
  }

  function orbit(angle) {
    const x = 215 * Math.cos(angle);
    const z = 185 * Math.sin(angle);
    return [x, z * .34 - x * .185, z];
  }

  // 128개 구간의 마지막 점은 시작점과 겹쳐 고리를 닫습니다. 회전 전 좌표는 한 번만 만듭니다.
  const orbitPath = Array.from({ length: 129 }, (_, i) => orbit(tau * i / 128));
  function ring(front, path, beads) {
    ctx.beginPath();
    for (const p of path) {
      if (front === (p.depth > 0)) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    }
    ctx.strokeStyle = front ? '#efe0ff92' : '#b8afff60';
    ctx.lineWidth = front ? 1.7 : 1;
    ctx.stroke();
    beads.forEach((p, i) => {
      if (front === (p.depth > 0)) bead(p, i % 3 === 0 ? 7 : 2.4, i % 2 ? '#ffcb65' : '#cebaff');
    });
  }

  function paint() {
    const color = signs[index].color;
    ctx.save();
    ctx.clearRect(0, 0, 600, 280);
    for (const star of dust) {
      ctx.globalAlpha = .6 + Math.sin(time * 1.6 + star.x) * .32;
      circle(star.x, star.y, star.r, '#e8e4ff');
    }
    ctx.globalAlpha = 1;
    ctx.translate(300, 140 + 4 * Math.sin(time * 1.4));
    const project = projection(yaw + turn, pitch);
    const path = orbitPath.map(project);
    const beads = Array.from({ length: 18 }, (_, i) => project(orbit(tau * i / 18 + time * .22)));
    // 구체가 가리는 뒷면과 앞면이 같은 투영 결과를 사용합니다.
    ring(false, path, beads);
    const globe = ctx.createRadialGradient(-27, -28, 4, 0, 0, 112);
    globe.addColorStop(0, '#7059ce');
    globe.addColorStop(.68, '#37297e');
    globe.addColorStop(.9, '#241951');
    globe.addColorStop(.985, '#7866c9');
    globe.addColorStop(1, color);
    ctx.shadowBlur = 40;
    ctx.shadowColor = '#9b75ff94';
    circle(0, 0, 112, globe);
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 111, 0, tau);
    ctx.clip();
    // 별빛 점들을 구의 앞면에 올려 마우스와 손가락 움직임에 따라 회전합니다.
    const nodes = points.map(project);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = color;
    ctx.beginPath();
    nodes.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.shadowColor = color;
    ctx.shadowBlur = 13;
    nodes.forEach((p, i) => {
      circle(p.x, p.y, i % 3 ? 3.9 : 5.5, color);
      circle(p.x, p.y, 2.4, '#fff');
    });
    ctx.restore();
    ring(true, path, beads);
    ctx.restore();
  }

  const moving = () => visible && !document.hidden && !reduced.matches && !paused;
  function animate(now) {
    frame = 0;
    if (!moving()) return;
    // 최소 32ms 간격으로 갱신합니다. 탭 복귀 직후에도 시뮬레이션은 한 번에 최대 0.05초만 진행합니다.
    if (now - prior >= 32) {
      time += Math.min(50, now - prior) / 1000;
      prior = now;
      turn *= .84;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }
  // 가시성, 모션 설정, 일시 정지 이벤트가 겹쳐도 하나의 루프만 유지하고 정지 시에도 현재 별자리를 그립니다.
  function refresh() {
    pause.hidden = reduced.matches;
    if (!moving()) {
      cancelAnimationFrame(frame);
      frame = turn = yaw = pitch = 0;
    } else if (!frame) frame = requestAnimationFrame(animate);
    paint();
  }
  function select(delta) {
    index = (index + delta + signs.length) % signs.length;
    const sign = signs[index];
    label.textContent = sign.name;
    label.dataset.id = button.dataset.id = String(index);
    button.setAttribute('aria-label', sign.name + ' 열기');
    // 평면 좌표를 중심으로 이동한 뒤 반지름 112인 구의 앞쪽 교점으로 옮깁니다.
    points = sign.path.map(([u, v]) => {
      const x = (u - 50) * 1.76, y = (v - 31) * 1.65;
      return [x, y, Math.sqrt(112**2 - x*x - y*y)];
    });
    turn = moving() ? Math.sign(delta) * .89 : 0;
    if (delta) paint();
  }
  // 논리 좌표는 600×280으로 유지하고 픽셀 밀도만 두 배로 높입니다.
  canvas.width = 1200;
  canvas.height = 560;
  ctx.scale(2, 2);
  select(0);
  refresh();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(stage);
  }
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  document.querySelector('#sky-next').addEventListener('click', () => select(1));
  document.querySelector('#sky-prev').addEventListener('click', () => select(-1));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.innerHTML = icon(paused ? 'play' : 'pause');
    pause.setAttribute('aria-label', paused ? '별자리 움직임 재생' : '별자리 움직임 멈추기');
    refresh();
  });
  stage.addEventListener('pointermove', event => {
    if (!moving()) return;
    const rect = stage.getBoundingClientRect();
    yaw = ((event.clientX - rect.left) / rect.width - .5) * .72;
    pitch = ((event.clientY - rect.top) / rect.height - .5) * .45;
  });
  stage.addEventListener('pointerleave', () => { yaw = pitch = 0; });
  // 스와이프 직후 발생하는 클릭이 상세 화면까지 열지 않도록 합니다. 키보드 클릭은 허용합니다.
  let swiped = false;
  stage.addEventListener('pointerdown', event => {
    startX = event.clientX;
    swiped = false;
    event.target.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointercancel', () => { startX = null; });
  stage.addEventListener('pointerup', event => {
    if (startX !== null && Math.abs(startX - event.clientX) > 32) {
      swiped = true;
      select(startX > event.clientX ? 1 : -1);
    }
    startX = null;
    yaw = pitch = 0;
  });
  stage.addEventListener('click', event => {
    if (swiped && event.detail) event.stopPropagation();
    swiped = false;
  });
}
