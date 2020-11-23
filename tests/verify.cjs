// 외부 패키지 없이 실행하는 데이터·채점·화면 마크업 검사
// node tests/verify.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { root, read, runtime } = require('./runtime.cjs');

const evaluate = runtime();
const api = evaluate(`({
  shops, shopById, categories, signs, signResult, getResult,
  tasteQuestions, balanceQuestions, roundCount, createQuiz, seoulDay, drawFortune, validFortune,
  personalities, fortunes, drawIndex, dailyNews, personalityResultView, balanceResultView, articleView,
  shopCard, detailView, resultView, savedView, quizView, atlasView, mapOf, photoOf, sourceOf,
  findPlaces, placePage, paginationView, choosePlace, challengeCode, readChallenge, compareAnswers
})`);
const { shops, shopById, categories, signs, getResult } = api;
assert.equal(shops.length, shopById.size);
const sources = read('docs/sources.md');
assert.ok(shops.length >= 100);
assert.equal(new Set(shops.map(shop => shop.source)).size, shops.length);
assert.equal(new Set(shops.map(shop => shop.photo)).size, shops.length);
const saved = new Set();
for (const shop of shops) {
  assert.ok(categories.includes(shop.category) && shop.category !== '전체');
  const shopLink = `[${shop.name}](${api.sourceOf(shop)})`;
  assert.ok(sources.includes(`| ${shopLink} | ${shop.menu} |`), shop.name);
  assert.match(shop.address, /\d/);
  assert.ok(Number.isInteger(shop.tile) && shop.tile >= 0 && shop.tile < 60);
  if (shop.localPhoto) assert.ok(fs.existsSync(path.join(root, shop.localPhoto)));
  else assert.ok(api.photoOf(shop).startsWith('https://'));
  assert.ok(api.shopCard(shop, saved).includes(shop.address));
  assert.ok(api.detailView(shop, saved).includes(api.mapOf(shop)));
  saved.add(shop.id);
  assert.ok(api.shopCard(shop, saved).includes('aria-pressed="true"'));
  assert.ok(api.savedView(saved).includes(shop.name));
}
const { tasteQuestions, balanceQuestions, personalities, createQuiz } = api;
const recommended = new Set();
function verifyPicks(ids, view) {
  assert.equal(new Set(ids).size, 3);
  for (const id of ids) {
    assert.ok(shopById.has(id), 'Unknown shop ' + id);
    assert.ok(view.includes(shopById.get(id).name));
    recommended.add(id);
  }
}
assert.equal(signs.length, 18);
assert.equal(new Set(signs.map(sign => sign.points)).size, signs.length);
const traits = new Set(signs.map(sign => sign.trait));
assert.equal(traits.size, 6);
for (const trait of traits) assert.equal(signs.filter(sign => sign.trait === trait).length, 3);
const stories = signs.flatMap(sign => sign.stories);
const atlasTable = read('docs/atlas-results.md');
for (const key of ['title', 'quote', 'story']) assert.equal(new Set(stories.map(s => s[key])).size, 54);
assert.equal(new Set(stories.map(s => [...s.picks].sort().join(' '))).size, 54);
for (const sign of signs) {
  assert.ok(api.atlasView().includes(sign.name));
  assert.equal(sign.stories.length, 3);
  assert.equal(new Set(sign.stories.flatMap(story => story.picks)).size, 9);
  sign.stories.forEach((story, variant) => {
    const card = api.signResult(sign.index, variant);
    const names = story.picks.map(id => shopById.get(id).name);
    const hash = `#sign-${sign.index}-${variant + 1}`;
    // 같은 행의 제목 링크와 추천 가게 세 곳이 실제 결과와 일치해야 합니다.
    const storyLink = `[${story.title}](https://pieangel11.github.io/STAR-RI/${hash})`;
    assert.ok(atlasTable.includes(`| ${storyLink} | ${names.join(' | ')} |`), hash);
    const html = api.resultView(card, saved, 'result');
    assert.ok(html.includes(story.story) && html.includes(story.title));
    verifyPicks(story.picks, html);
  });
}
assert.equal(recommended.size, shops.length);
recommended.clear();
console.log('통과 · 상점자리 18개, 이야기 54편, 별자리별 9곳, 전체 매장 100곳');
const allStories = Object.values(personalities).flat();
assert.equal(new Set(allStories.map(profile => profile.title)).size, 80);
assert.equal(new Set(allStories.map(profile => profile.text)).size, 80);
assert.equal(new Set(allStories.map(profile => [...profile.picks].sort().join(','))).size, 80);
assert.equal(new Set(allStories.flatMap(profile => profile.picks)).size, shops.length);
for (const [code, profiles] of Object.entries(personalities)) {
  assert.match(code, /^[IE][NS][TF][JP]$/);
  assert.equal(profiles.length, 5);
  assert.equal(new Set(profiles.flatMap(profile => profile.picks)).size, 15);
  profiles.forEach((profile, index) => {
    const view = api.personalityResultView(code, saved, index);
    assert.ok(view.includes(profile.text));
    verifyPicks(profile.picks, view);
  });
}
assert.equal(Object.keys(personalities).length, 16);
for (const pool of [tasteQuestions, balanceQuestions]) {
  assert.ok(pool.length >= 100);
  assert.equal(pool.length, new Set(pool.map(row => row[0].replace(/\s/g, ''))).size);
}
for (const [, options] of tasteQuestions) {
  assert.equal(new Set(Object.values(options)).size, 4);
  for (const key of Object.keys(options)) assert.ok(traits.has(key));
}
for (const [, ...options] of balanceQuestions) {
  assert.equal(options.length, 2);
  for (const [, ids] of options) {
    const votes = ids.split(' ');
    assert.equal(new Set(votes).size, votes.length, '한 보기 안에서 동일 매장 중복 투표 ' + ids);
    for (const id of votes) {
      assert.ok(shopById.has(id));
      recommended.add(id);
    }
  }
}

assert.equal(recommended.size, shops.length);
// 추천 후보가 3곳 미만이면 모든 표를 특정 두 가게 안에 가두는 답변 조합이 존재합니다.
// 두 가게 중 한 곳에만 투표하는 경우도 포함되므로 순서 없는 서로 다른 쌍만 검사합니다.
const optionsByQuestion = balanceQuestions.map(row => row.slice(1).map(option => option[1].split(' ')));
let checkedPairs = 0;
let maxQuestions = 0;
for (let i = 0; i < shops.length; i++) {
  for (let j = i + 1; j < shops.length; j++) {
    const a = shops[i].id;
    const b = shops[j].id;
    // 양쪽 보기 모두 조건을 만족해도 같은 문항을 두 번 출제할 수는 없습니다.
    const possible = optionsByQuestion.filter(options =>
      options.some(ids => ids.every(id => id === a || id === b)));
    assert.ok(possible.length < api.roundCount.balance,
      `${a}, ${b} 두 곳만 추천 가능한 문항이 ${possible.length}개입니다.`);
    checkedPairs++;
    maxQuestions = Math.max(maxQuestions, possible.length);
  }
}
console.log(`통과 · 매장 ${checkedPairs}쌍, 두 곳 안에서만 투표 가능한 문항 최대 ${maxQuestions}개`);

const allPages = [];
const pageCount = api.placePage(shops, 1).pages;
for (let page = 1; page <= pageCount; page++) {
  const result = api.placePage(shops, page);
  assert.ok(result.items.length > 0 && result.items.length <= 12);
  assert.ok(api.paginationView(page, pageCount).includes('aria-current="page"'));
  allPages.push(...result.items);
}
assert.deepEqual(allPages, [...shops]);
assert.equal(api.placePage(shops, 999).page, pageCount);
assert.equal(api.findPlaces('전체', '신림로59길 백순대').some(item => item.id === 'samchon'), true);
assert.equal(api.findPlaces('일식', '돈가스').some(item => item.id === 'ginza'), true);
assert.equal(api.findPlaces('분식', '휘낭시에').length, 0);
assert.equal(api.placePage([], 1).pages, 0);
for (const category of categories) {
  const items = api.findPlaces(category, '');
  assert.ok(items.length);
  const pick = api.choosePlace(items, items[0].id);
  assert.ok(items.includes(pick));
  if (items.length > 1) assert.notEqual(pick.id, items[0].id);
}

// 재현 가능한 난수로 여러 출제 순서와 직전 회차 중복 방지를 확인합니다.
let seed = 411;
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / (2 ** 32);
}
const seen = new Set();
for (const mode of ['taste', 'balance']) {
  // 첫 회에 문항 자체는 출제 수만큼, 각 보기 묶음은 보기 수 - 1만큼 난수를 씁니다.
  let calls = 0;
  const sample = createQuiz(mode, [], () => { calls++; return 0.25; });
  const choiceCalls = sample.rounds.reduce((sum, row) => sum + row.choices.length - 1, 0);
  assert.equal(calls - choiceCalls, sample.rounds.length);
  const pool = mode === 'taste' ? tasteQuestions : balanceQuestions;
  for (const round of sample.rounds) assert.equal(round.title, pool[round.question][0]);
  console.log(`${mode} · 문항 추첨 ${calls - choiceCalls}회, 보기 섞기 ${choiceCalls}회`);
  let previous;
  for (let trial = 0; trial < 100; trial++) {
    const quiz = createQuiz(mode, previous, random);
    const titles = quiz.rounds.map(item => item.title);
    assert.equal(new Set(titles).size, mode === 'taste' ? 12 : 7);
    assert.ok(!titles.some(title => previous?.includes(title)));
    previous = titles;
    assert.equal(api.quizView(quiz).match(/data-action="answer"/g).length, mode === 'taste' ? 4 : 2);
    if (mode === 'taste') {
      quiz.answers = titles.map(() => Math.floor(random() * 4));
      seen.add(getResult(quiz));
      continue;
    }
    // 매번 해당 7문항에서 가능한 모든 128가지 답을 확인합니다.
    for (let bits = 0; bits < 128; bits++) {
      quiz.answers = titles.map((_, i) => (bits >> i) & 1);
      const ranked = getResult(quiz);
      if (bits === 70) {
        const clone = api.readChallenge(api.challengeCode(quiz));
        clone.answers = clone.rounds.map(({ choices }, i) => choices.findIndex(o => o.option === clone.friend[i]));
        assert.ok(api.compareAnswers(clone).every(row => row.same));
        clone.answers = clone.answers.map(value => 1 - value);
        assert.ok(api.compareAnswers(clone).every(row => !row.same));
      }
      assert.equal(new Set(ranked.map(row => row.id)).size, 3);
      const chosen = quiz.rounds.map(({ choices }, i) => choices[quiz.answers[i]]);
      ranked.forEach(({ id, reasons, last }, i) => {
        // 답안에서 직접 근거를 재구성해 순위와 결과 화면의 설명이 일치하는지 확인합니다.
        const expected = chosen.filter(choice => choice.votes.includes(id));
        assert.deepEqual(reasons, expected.map(choice => choice.label));
        assert.equal(last, chosen.lastIndexOf(expected.at(-1)));
        if (i) {
          const previous = ranked[i - 1];
          assert.ok(previous.reasons.length > reasons.length ||
            (previous.reasons.length === reasons.length && previous.last >= last));
        }
      });
      if (bits === 0) verifyPicks(ranked.map(row => row.id), api.balanceResultView(ranked, saved));
    }
  }
}
assert.deepEqual(seen, traits);
assert.equal(api.readChallenge('1.0-1.0-1.0-1.0-1.0-1.0-1.0'), null);
assert.equal(api.readChallenge('1.0-2.0-3.0-4.0-5.0-6.0-9999.1'), null);
const before = api.seoulDay(new Date('2026-12-21T14:59:59Z'));
const after = api.seoulDay(new Date('2026-12-21T15:00:00Z'));
assert.equal(before, '2026-12-21');
assert.equal(after, '2026-12-22');
assert.equal(api.fortunes.length, 100);
for (const part of [0, 1]) assert.equal(new Set(api.fortunes.map(entry => entry[part])).size, 100);
let prior;
for (let cycle = 0; cycle < 3; cycle++) {
  const drawn = new Set();
  for (let offset = 0; offset < 100; offset++) {
    const day = api.seoulDay(new Date(Date.UTC(2026, 11, 22 + 100 * cycle + offset)));
    const next = api.drawFortune(day, prior, random);
    assert.ok(api.validFortune(next, day));
    assert.notEqual(next.index, prior?.index);
    assert.notEqual(next.id, prior?.id);
    assert.notEqual(shopById.get(next.id).category, '술집');
    drawn.add(next.index);
    prior = next;
  }
  assert.equal(drawn.size, 100);
}
assert.equal(api.drawFortune(before, null, () => 0.99999).number, 100);
assert.equal(api.drawFortune(before, null, () => 0).number, 1);
console.log('통과 · 운세 100종 3주기, MBTI 80세트, 유형별 서로 다른 가게 15곳');
const ticket = api.drawFortune(before, null, random);
assert.ok(api.validFortune(ticket, before));
assert.ok(!api.validFortune(ticket, after));
assert.ok(!api.validFortune({ ...ticket, id: 'unknown' }, before));
const event = { key: 'demo', id: 'moon', start: before, end: after, title: '테스트', body: '일정 확인' };
assert.equal(api.dailyNews(before, [event])[0], event);
assert.equal(api.dailyNews(after, [event])[0], event);
for (const day of ['2026-12-20', '2026-12-23']) assert.ok(!api.dailyNews(day, [event]).includes(event));
for (const item of api.dailyNews(before)) {
  assert.ok(api.articleView(item, saved).includes(shopById.get(item.id).name));
}
console.log('통과 · 가게 ' + shops.length + '곳, MBTI 16유형, 랜덤 테스트 100회, 밸런스게임 12,800개 조합, 자정과 행사 기간');
