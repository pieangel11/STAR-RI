// Canvas 호출과 포인터 동작을 DOM 없이 검사합니다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const nodes = new Map();
function element(key) {
  if (!nodes.has(key)) {
    nodes.set(key, {
      dataset: {}, events: {}, querySelector: element,
      addEventListener(type, fn) { this.events[type] = fn; },
      setAttribute(name, value) { this[name] = value; },
      getBoundingClientRect() { return { left: 0, top: 0, width: 300, height: 140 }; },
      setPointerCapture() {}
    });
  }
  return nodes.get(key);
}

let stars = 0;
// 실제 시간을 기다리지 않고 테스트가 예약된 콜백을 원하는 시각에 실행합니다.
let active = null;
let observe;
const gradient = { addColorStop() {} };
const ctx = {
  beginPath() {}, save() {}, restore() {}, clearRect() {}, clip() {}, stroke() {}, fill() {},
  translate() {}, scale() {},
  arc(x, y, radius) {
    assert.ok(Number.isFinite(x + y + radius) && radius > 0);
    stars++;
  },
  moveTo(x, y) { assert.ok(Number.isFinite(x + y)); },
  lineTo(x, y) { assert.ok(Number.isFinite(x + y)); },
  createRadialGradient() { return gradient; }
};
element('canvas').getContext = () => ctx;
class IntersectionObserver {
  constructor(callback) { observe = isIntersecting => callback([{ isIntersecting }]); }
  observe() {}
}
const document = element('document');
const reduced = element('reduced');
const sandbox = vm.createContext({
  document, window: { IntersectionObserver }, IntersectionObserver,
  requestAnimationFrame(fn) { active = fn; return 1; },
  cancelAnimationFrame() { active = null; },
  reduced, icon: name => name
});
for (const name of ['atlas', 'sky']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', name + '.js'), 'utf8'), sandbox);
}
vm.runInContext('setupSky(reduced)', sandbox);
const stage = element('.sky-stage');
const next = element('#sky-next');
const label = element('#sky-pick');
const pause = element('#sky-motion');
const choices = new Set();
for (let i = 0; i < 18; i++) {
  choices.add(label.textContent);
  assert.equal(label.dataset.id, element('.sky-object').dataset.id);
  next.events.click();
  active(50 * (i+1));
}
assert.equal(choices.size, 18);
assert.ok(stars > 2000);
assert.equal(label.dataset.id, '1');
stage.events.pointerdown({ target: stage, clientX: 215 });
stage.events.pointermove({ clientX: 90, clientY: 40 });
active(1000);
stage.events.pointerup({ clientX: 70 });
assert.equal(label.dataset.id, '2');
let blocked = false;
stage.events.click({ detail: 1, stopPropagation() { blocked = true; } });
assert.ok(blocked);
element('#sky-prev').events.click();
assert.equal(label.dataset.id, '1');
observe(false);
assert.equal(active, null);
observe(true);
assert.ok(active);
pause.events.click();
assert.equal(active, null);
pause.events.click();
assert.ok(active);
reduced.matches = true;
reduced.events.change();
assert.equal(active, null);
assert.ok(pause.hidden);
next.events.click();
assert.equal(label.dataset.id, '2');
console.log('통과 · 3D 투영, 터치 넘기기, 화면 이탈, 일시 정지, 동작 줄이기 모의 실행');
