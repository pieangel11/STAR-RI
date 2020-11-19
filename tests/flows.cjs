// 모의 문서와 저장소에서 브라우저 이벤트 처리 함수를 검사합니다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const sources = [...read('index.html').matchAll(/<script defer src="([^"]+)"/g)].map(match => match[1]);
const records = new Map();
let shared;
const downloads = [];

function boot(hash = '', blockStorage = false) {
  const nodes = new Map();
  function node() {
    return {
      children: [], events: {}, dataset: {},
      classList: { contains() { return false; }, toggle() {} },
      setAttribute() {}, append() {}, focus() {}, replaceChildren() {}, scrollIntoView() {},
      getBoundingClientRect() { return { top: 0 }; },
      addEventListener(type, callback) { this.events[type] = callback; },
      querySelectorAll() { return []; },
      querySelector(key) {
        if (!nodes.has(key)) nodes.set(key, node());
        return nodes.get(key);
      },
      showModal() { this.open = true; },
      close() { this.open = false; this.events.close(); }
    };
  }
  const document = { ...node(), body: node() };
  document.createElement = name => {
    if (name === 'a') return { click() { downloads.push(this.download); } };
    assert.equal(name, 'canvas');
    const ctx = new Proxy({}, { get: () => () => ctx });
    return { getContext: () => ctx, toDataURL: () => 'data:image/png' };
  };
  const context = vm.createContext({
    document, window: node(), setTimeout() {}, clearTimeout() {}, setInterval() {},
    location: { hash, protocol: 'https:', href: 'https://example.org/' + hash },
    history: { replaceState() {} },
    navigator: { share(data) { shared = data; } },
    localStorage: {
      getItem: key => records.get(key) ?? null,
      setItem(key, value) {
        if (blockStorage) throw new Error('저장 차단');
        records.set(key, value);
      }
    }
  });
  for (const source of sources) vm.runInContext(read(source), context, { filename: source });
  return vm.runInContext('({ actions, current, content, todayTicket, saved, newsItems, shopById, document, query })', context);
}

const { actions, current, content, todayTicket, newsItems, shopById, document, query } = boot();
assert.equal(newsItems.length, shopById.size);
assert.equal(new Set(newsItems.map(item => item.key)).size, newsItems.length);
assert.equal(new Set(newsItems.map(item => item.title)).size, newsItems.length);
const cards = document.querySelector('#cards');
const countCards = () => (cards.innerHTML.match(/<article/g) || []).length;
assert.equal(countCards(), 12);
actions.page(9);
assert.equal(countCards(), 4);
actions.category('한식');
assert.equal(countCards(), 12);
assert.match(document.querySelector('#total').textContent, /1 \/ /);
query.value = '삼촌네';
query.events.input();
assert.equal(countCards(), 1);
actions.randomPlace();
assert.equal(current().shop.id, 'samchon');
actions.close();
actions.category('일식');
assert.equal(countCards(), 0);
assert.ok(document.querySelector('#random-place').disabled);
actions.clearSearch();
assert.equal(countCards(), 12);
actions.fortune();
assert.equal(todayTicket(), null);
actions.crack();
const ticket = JSON.stringify(todayTicket());
actions.close();
actions.fortune();
actions.crack();
assert.equal(JSON.stringify(todayTicket()), ticket);
actions.keepTicket();
assert.match(downloads.pop(), /포춘쿠키/);
actions.close();
actions.favorite('sorim');
const reload = boot();
assert.ok(reload.saved.has('sorim'));
assert.equal(JSON.stringify(reload.todayTicket()), ticket);
// 날짜가 지난 구버전 티켓만 있어도 마지막 운세를 기억합니다.
records.set('sinsari-ticket-v1', JSON.stringify({ day: '2024-01-01', id: 'naeng', index: 0, number: 7 }));
const nextDay = boot();
assert.equal(nextDay.todayTicket(), null);
nextDay.actions.fortune();
nextDay.actions.crack();
const newTicket = nextDay.todayTicket();
assert.notEqual(newTicket.index, 0);
assert.notEqual(newTicket.id, 'naeng');
assert.deepEqual([...newTicket.used], [0, newTicket.index]);
records.set('sinsari-ticket-v1', ticket);
actions.start();
const first = current().rounds[0].title;
actions.answer(2);
actions.back();
assert.equal(current().rounds[0].title, first);
assert.equal(current().answers[0], 2);
for (let i = 0; i < 12; i++) actions.answer(i % 4);
assert.equal(current().type, 'result');
const testStory = current().sign;
const restored = boot();
restored.actions.atlas();
restored.actions.recent();
assert.equal(restored.current().sign.title, testStory.title);
restored.actions.redrawSign();
assert.equal(restored.current().sign.name, testStory.name);
assert.notEqual(restored.current().sign.title, testStory.title);
assert.equal(restored.current().type, 'result');
actions.share();
assert.match(shared.url, /#sign-/);
actions.download();
assert.ok(downloads.pop().endsWith('.png'));
actions.start();
assert.notEqual(current().rounds[0].title, first);
actions.close();
actions.balance();
for (let i = 0; i < 7; i++) actions.answer(i % 2);
assert.equal(current().type, 'matches');
assert.equal(current().ranked.length, 3);
actions.shareBalance();
assert.ok(shared.text.includes(shopById.get(current().ranked[0].id).name));
const other = boot(new URL(shared.url).hash);
assert.ok(other.current().friend);
actions.challenge();
for (let i = 0; i < 7; i++) {
  const round = current().rounds[i];
  assert.equal(round.title, other.current().rounds[i].title);
  const option = current().friend[i];
  actions.answer(round.choices.findIndex(choice => choice.option === option));
  other.actions.answer(other.current().rounds[i].choices.findIndex(choice => choice.option !== option));
}
assert.ok(content.innerHTML.includes('100%'));
assert.ok(other.content.innerHTML.includes('0개 일치'));
actions.close();
actions.mbti();
actions.personality('INTP');
const originalVariant = current().variant;
const originalView = content.innerHTML;
actions.shareProfile();
const recipient = boot(new URL(shared.url).hash);
assert.equal(recipient.current().id, 'INTP');
assert.equal(recipient.current().variant, originalVariant);
assert.equal(recipient.content.innerHTML, originalView);
assert.equal(boot('#mbti-INTP').current().variant, 0);
actions.detail('mala');
actions.back();
assert.equal(current().type, 'personality');
assert.equal(content.innerHTML, originalView);
actions.back();
assert.equal(current().type, 'mbti');
actions.close();
const set = new Set();
for (let i = 0; i < 5; i++) {
  const session = boot();
  session.actions.mbti();
  session.actions.personality('ISTJ');
  set.add(session.current().variant);
}
assert.equal(set.size, 5);
actions.mbti();
actions.personality('ENFP');
const picks = new Set([current().variant]);
for (let i = 1; i < 5; i++) {
  actions.redrawProfile();
  picks.add(current().variant);
}
assert.equal(picks.size, 5);
const fifth = current().variant;
actions.redrawProfile();
assert.notEqual(current().variant, fifth);
actions.back();
assert.equal(current().type, 'mbti');
actions.close();
actions.nextNews();
actions.prevNews();
actions.headline();
assert.equal(current().type, 'article');
actions.shareNews();
assert.equal(boot('#news-' + current().item.key).current().item.id, current().item.id);
assert.ok(content.innerHTML.includes(shopById.get(current().item.id).name));
assert.equal(boot('#news-expired').current().type, 'news');
actions.trailer();
assert.match(content.innerHTML, /assets\/sinsari\.gif/);
actions.close();
assert.equal(boot('#sign-0').current().sign.variant, 0);
assert.equal(boot('#sign-18').current(), undefined);
assert.equal(boot('#sign-1-0').current(), undefined);
assert.equal(boot('#sign-1-4').current(), undefined);
actions.atlas();
const constellationSet = new Set();
for (let i = 0; i < 18; i++) {
  actions.randomSign();
  constellationSet.add(current().sign.index);
}
assert.equal(constellationSet.size, 18);
actions.back();
assert.equal(current().type, 'atlas');
for (let id = 0; id < 18; id++) {
  records.delete('sinsari-sign-' + id);
  const session = boot();
  session.actions.atlas();
  session.actions.sign(String(id));
  const shops = new Set();
  const stories = new Set();
  for (let i = 0; i < 3; i++) {
    if (i) session.actions.redrawSign();
    const sign = session.current().sign;
    assert.equal(sign.index, id);
    stories.add(sign.title);
    sign.picks.forEach(shop => shops.add(shop));
    session.actions.detail(sign.picks[0]);
    session.actions.back();
    assert.equal(session.current().sign, sign);
    session.actions.share();
    const opened = boot(new URL(shared.url).hash);
    assert.equal(opened.content.innerHTML, session.content.innerHTML);
  }
  assert.equal(shops.size, 9);
  assert.equal(stories.size, 3);
  const previous = session.current().sign;
  session.actions.redrawSign();
  assert.notEqual(session.current().sign.title, previous.title);
  session.actions.back();
  assert.equal(session.current().type, 'atlas');
}
const completed = boot();
completed.actions.atlas();
assert.match(completed.content.innerHTML, /54 \/ 54/);
console.log('통과 · 도감 수집 54편, 별자리 추첨, 상세 복귀, 재접속, 기존 및 신규 링크 복원');
console.log('통과 · 페이지 이동, 검색, 랜덤 뽑기, 저장, 운세, 재도전, 입맛 궁합, 속보 및 공유 모의 실행');

// 읽기는 허용하고 쓰기만 거부하는 경우에도 같은 탭의 결과를 잃지 않습니다.
const blocked = boot('', true);
blocked.actions.atlas();
blocked.actions.sign('9');
const firstStory = blocked.current().sign.title;
blocked.actions.redrawSign();
assert.notEqual(blocked.current().sign.title, firstStory);
records.set('sinsari-ticket-v1', '{broken');
blocked.actions.fortune();
blocked.actions.crack();
const fallbackTicket = blocked.todayTicket();
assert.ok(fallbackTicket);
blocked.actions.crack();
assert.deepEqual(blocked.todayTicket(), fallbackTicket);
