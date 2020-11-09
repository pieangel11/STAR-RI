// 브라우저가 클립보드 접근을 차단하면 사용자가 직접 복사할 수 있게 원문을 표시합니다.
async function copyText(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    notify(message);
  } catch {
    window.prompt('아래 내용을 복사해 주세요.', value);
  }
}
