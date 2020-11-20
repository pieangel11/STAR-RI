// 밸런스 문항 수는 공유 주소 검증과도 연결됩니다. 변경 시 기존 링크 호환성을 함께 확인하세요.
const roundCount = { taste: 12, balance: 7 };

// 새로 만든 후보 배열만 변경합니다. 뽑을 개수만큼 뒤쪽을 확정합니다.
function sample(items, count, random) {
  // 부분 Fisher–Yates 셔플입니다. [0, i]에서 하나를 뽑아 i에 놓고 확정 구간을 한 칸 늘립니다.
  const start = items.length - count;
  for (let i = items.length - 1; i >= start && i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return start ? items.slice(start) : items;
}

const questionPools = { taste: tasteQuestions, balance: balanceQuestions };

// 시작할 때만 추첨해 이전 질문으로 돌아가도 보기 순서가 유지됩니다.
function createQuiz(mode, previousTitles = [], random = Math.random) {
  const pool = questionPools[mode];
  const count = roundCount[mode];
  const recent = new Set(Array.isArray(previousTitles) ? previousTitles : [previousTitles]);
  const indices = [];
  pool.forEach(([title], index) => {
    if (!recent.has(title)) indices.push(index);
  });
  // 문항을 줄여 직전 문제를 제외하기 어려우면 전체 풀을 씁니다. 각 풀에는 한 회분 이상이 필요합니다.
  const candidates = indices.length >= count ? indices : [...pool.keys()];
  return prepareQuiz(mode, sample(candidates, count, random), random);
}

// 보기마다 votes에 점수를 받을 ID를 모읍니다. 취향은 성향 하나, 밸런스는 가게 한 곳 이상입니다.
function prepareQuiz(mode, indices, random = Math.random) {
  const rounds = indices.map(question => {
    const [title, first, second] = questionPools[mode][question];
    const choices = mode === 'taste'
      ? Object.entries(first).map(([id, label]) => ({ label, votes: [id] }))
      : [first, second].map(([label, ids], option) => ({ label, option, votes: ids.split(' ') }));
    return { question, title, choices: sample(choices, choices.length, random) };
  });
  // answers에는 화면의 보기 위치를 기록합니다. 공유에 쓰는 원본 번호는 question과 choice.option에 남깁니다.
  return { type: 'quiz', mode, rounds, index: 0, answers: [] };
}

// 공유 코드는 원본 질문 번호와 보기 번호로 구성합니다. 기존 문항 순서는 유지하세요.
function challengeCode(quiz) {
  return quiz.rounds.map(({ question, choices }, i) => {
    return question + '.' + choices[quiz.answers[i]].option;
  }).join('-');
}

// 외부 입력인 해시는 형식, 문항 범위, 중복을 모두 검사한 뒤 복원합니다. 실패 시 null을 반환합니다.
function readChallenge(code) {
  const parts = code.split('-');
  if (parts.length !== roundCount.balance || parts.some(part => !/^\d{1,4}\.[01]$/.test(part))) return null;
  const pairs = parts.map(part => part.split('.').map(Number));
  const indices = pairs.map(([index]) => index);
  if (indices.some(index => !balanceQuestions[index]) || new Set(indices).size !== indices.length) return null;
  const quiz = prepareQuiz('balance', indices);
  quiz.friend = pairs.map(([, option]) => option);
  return quiz;
}

// 두 기기의 보기 위치가 달라도 원본 option이 같으면 동일한 선택입니다.
function compareAnswers(quiz) {
  if (!quiz.friend) return null;
  return quiz.rounds.map(({ title, choices }, index) => {
    const mine = choices[quiz.answers[index]];
    const friend = choices.find(choice => choice.option === quiz.friend[index]);
    return { title, mine: mine.label, friend: friend.label, same: mine === friend };
  });
}

// 점수가 같으면 더 최근에 선택한 답과 관련 있는 후보를 우선합니다.
function rankChoices({ rounds, answers }) {
  // 선택한 보기 문구를 득표 근거로 저장합니다. reasons.length가 곧 점수라 결과 설명과 순위가 일치합니다.
  const scores = new Map();
  rounds.forEach(({ choices }, index) => {
    const { votes, label } = choices[answers[index]];
    for (const id of votes) {
      const score = scores.get(id) || { id, reasons: [] };
      score.reasons.push(label);
      score.last = index;
      scores.set(id, score);
    }
  });
  return [...scores.values()].sort((a, b) =>
    b.reasons.length - a.reasons.length || b.last - a.last);
}

// 취향 결과는 성향 ID 한 개, 밸런스 결과는 득표 근거가 포함된 매장 세 곳입니다.
function getResult(quiz) {
  const ranked = rankChoices(quiz);
  if (quiz.mode === 'balance') return ranked.slice(0, 3);
  return ranked[0].id;
}
