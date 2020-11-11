const roundCount = { taste: 12, balance: 7 };

function shuffled(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 시작할 때만 추첨해 이전 질문으로 돌아가도 보기 순서가 유지됩니다.
function createQuiz(mode, previousTitles = [], random = Math.random) {
  const pool = mode === 'taste' ? tasteQuestions : balanceQuestions;
  const recent = new Set([].concat(previousTitles));
  const available = pool.filter(([title]) => !recent.has(title));
  const order = shuffled(available.length >= roundCount[mode] ? available : pool, random);
  return prepareQuiz(mode, order.slice(0, roundCount[mode]), random);
}

function prepareQuiz(mode, questions, random = Math.random) {
  const rounds = questions.map(([title, first, second]) => {
    const choices = mode === 'taste'
      ? Object.entries(first).map(([id, label]) => ({ label, votes: [id] }))
      : [first, second].map(([label, ids], option) => ({ label, option, votes: ids.split(' ') }));
    return { title, choices: shuffled(choices, random) };
  });
  return { type: 'quiz', mode, rounds, index: 0, answers: [] };
}

// 공유 코드는 원본 질문 번호와 보기 번호로 구성합니다. 기존 문항 순서는 유지하세요.
function challengeCode(quiz) {
  return quiz.rounds.map(({ title, choices }, i) => {
    const question = balanceQuestions.findIndex(row => row[0] === title);
    return question + '.' + choices[quiz.answers[i]].option;
  }).join('-');
}

function readChallenge(code) {
  const parts = code.split('-');
  if (parts.length !== roundCount.balance || parts.some(part => !/^\d{1,4}\.[01]$/.test(part))) return null;
  const pairs = parts.map(part => part.split('.').map(Number));
  const questions = pairs.map(([index]) => balanceQuestions[index]);
  if (questions.includes(undefined) || new Set(questions).size !== questions.length) return null;
  const quiz = prepareQuiz('balance', questions);
  quiz.friend = pairs.map(([, option]) => option);
  return quiz;
}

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

function getResult(quiz) {
  const ranked = rankChoices(quiz);
  if (quiz.mode === 'balance') return ranked.slice(0, 3);
  return ranked[0].id;
}
