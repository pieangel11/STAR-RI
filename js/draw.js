// 한 바퀴 동안 같은 번호를 다시 뽑지 않고, 다음 바퀴의 첫 번호는 직전 결과와 다르게 합니다.
function drawIndex(count, history = [], random = Math.random) {
  const ids = Array.from({ length: count }, (_, i) => i);
  // 저장된 배열에 삭제된 항목의 번호나 잘못된 값이 섞여 있어도 현재 후보 범위만 인정합니다.
  const valid = Array.isArray(history) ? history.filter(i => Number.isInteger(i) && i >= 0 && i < count) : [];
  const used = new Set(valid);
  // 한 주기가 끝나도 마지막 번호는 남겨 둡니다. 후보가 하나뿐이면 직전 번호도 허용합니다.
  const previous = valid.at(-1);
  if (used.size === count) used.clear();
  const remaining = ids.filter(i => !used.has(i) && (count === 1 || i !== previous));
  const index = remaining[Math.floor(random() * remaining.length)];
  return { index, used: [...used, index] };
}

// 브라우저가 쓰기를 거부하면 같은 탭에서 마지막으로 기록한 값을 사용합니다.
const pendingRecords = new Map();
// 쓰기만 차단된 환경에서는 저장소에 오래된 값이 남습니다. 그때는 탭에서 수정한 값을 우선합니다.
function readRecord(key) {
  if (pendingRecords.has(key)) return pendingRecords.get(key);
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

// 반환값은 브라우저에 영구 저장했는지 나타냅니다. 실패해도 현재 탭에서는 값을 읽을 수 있습니다.
function writeRecord(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    pendingRecords.delete(key);
    return true;
  } catch {
    pendingRecords.set(key, value);
    return false;
  }
}

// 도감과 MBTI는 유형별로 추첨 순서를 따로 기억합니다.
function nextIndex(key, count, shared) {
  const record = readRecord(key);
  const history = Array.isArray(record) ? record : [];
  // 공유받은 결과는 이력 끝에 한 번만 넣어 다음 추첨에서 같은 이야기를 피합니다. 0도 유효한 번호입니다.
  const draw = shared === undefined
    ? drawIndex(count, history)
    : { index: shared, used: [...history.filter(i => i !== shared), shared] };
  writeRecord(key, draw.used);
  return draw.index;
}
