// HTML의 실행 순서로 한 번 컴파일하고 테스트마다 독립된 전역 상태를 만듭니다.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const scripts = Array.from(read('index.html').matchAll(/<script defer src="([^"]+)"/g),
  ([, filename]) => ({ filename, script: new vm.Script(read(filename), { filename }) }));

function runtime(globals = {}) {
  const context = vm.createContext(globals);
  for (const { filename, script } of scripts) {
    // 데이터 검사에서는 DOM에 이벤트를 등록하는 진입점만 건너뜁니다.
    if (!globals.document && filename === 'js/app.js') continue;
    script.runInContext(context);
  }
  return expression => vm.runInContext(expression, context);
}

module.exports = { read, root, runtime };
