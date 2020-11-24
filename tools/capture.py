"""Playwright로 화면을 저장합니다. 결과 파일은 .local/screenshots에 둡니다."""
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '.local' / 'screenshots'


def record_orbit(page, folder):
    """관측소에서 포인터 이동과 별자리 전환을 한 주기로 기록합니다."""
    stage = page.locator('.observatory')
    page.emulate_media(reduced_motion='no-preference')
    stage.scroll_into_view_if_needed()
    stage.evaluate("el => el.scrollIntoView({block: 'center'})")
    page.wait_for_timeout(600)
    frames = []
    for frame in range(60):
        if frame in (12, 24, 36, 48):
            page.locator('#sky-next' if frame < 45 else '#sky-prev').click()
        page.mouse.move(710 + abs(frame % 30 - 15) * 15, 440)
        image = stage.screenshot(timeout=8000)
        with Image.open(BytesIO(image)) as shot:
            frames.append(shot.convert('RGB'))
    frames[0].save(folder / 'observatory.gif', save_all=True, append_images=frames[1:],
                   loop=0, duration=100, optimize=True)
    page.emulate_media(reduced_motion='reduce')


def capture(browser, folder):
    page = browser.new_page(viewport={'width': 1440, 'height': 990},
                            locale='ko-KR', timezone_id='Asia/Seoul', reduced_motion='reduce')
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # 외부 촬영본과 가변 웹 폰트 없이 프로젝트에 포함된 예시 이미지로 재현합니다.
    page.route('https://**/*', lambda route: route.abort())
    page.add_init_script('''{
      let seed = 20261107;
      Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    }''')
    page.goto((ROOT / 'index.html').as_uri())
    page.evaluate("""async () => {
      const files = ['night', 'play', 'menus', 'menus2', 'menus3', 'menus4', 'menus5'];
      await Promise.all(files.map(name => {
        const image = new Image();
        image.src = 'assets/' + name + '.png';
        return image.decode();
      }));
    }""")
    panel = page.locator('#panel')

    def click(action):
        page.locator(f'[data-action="{action}"]:visible').first.click()

    def snap(name, target=panel):
        target.wait_for(state='visible')
        page.evaluate('document.fonts.ready')
        page.mouse.move(1, 1)
        if target == panel:
            panel.evaluate('el => el.scrollTop = 0')
            if panel.evaluate('el => el.scrollHeight > el.clientHeight + 1'):
                raise RuntimeError(f'{name} 결과 영역이 잘립니다.')
        target.screenshot(path=folder / (name + '.png'), animations='disabled')

    def close():
        click('close')
        panel.wait_for(state='hidden')
        page.wait_for_function('() => !document.querySelector("#panel-content").children.length')

    page.screenshot(path=folder / 'home.png', animations='disabled')
    record_orbit(page, folder)
    snap('places', page.locator('#places'))
    page.evaluate('window.scrollTo(0, 0)')
    page.set_viewport_size({'width': 390, 'height': 844})
    if page.evaluate('document.documentElement.scrollWidth > innerWidth'):
        raise RuntimeError('모바일 가로 스크롤이 발생했습니다.')
    page.screenshot(path=folder / 'mobile.png', animations='disabled')
    page.set_viewport_size({'width': 820, 'height': 1900})
    click('atlas')
    snap('atlas')
    close()
    page.evaluate("location.hash = 'sign-1-2'")
    panel.locator('.result').wait_for()
    snap('atlas-result')
    close()
    page.set_viewport_size({'width': 480, 'height': 1540})
    click('start')
    for index in range(12):
        panel.locator('.choice').nth(index % 4).click()
    panel.locator('.result').wait_for()
    snap('taste')
    panel.locator('[data-action="detail"]').first.click()
    snap('detail')
    close()
    click('fortune')
    click('crack')
    panel.locator('.luck-ticket').wait_for()
    snap('fortune')
    close()
    click('mbti')
    panel.locator('[data-id="ENFP"]').click()
    snap('mbti')
    close()
    click('balance')
    for index in range(7):
        panel.locator('.choice').nth(index % 2).click()
    panel.locator('.matches').wait_for()
    snap('balance')
    close()
    click('headline')
    snap('news')
    close()
    if errors:
        raise RuntimeError(errors)
    page.close()


def save_screenshots(folder):
    files = list(folder.glob('*.png')) + [folder / 'observatory.gif']
    if len(files) != 12 or not all(file.is_file() for file in files):
        raise RuntimeError('Expected eleven screenshots and one animation')
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for image in files:
        image.replace(OUTPUT / image.name)


if __name__ == '__main__':
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=OUTPUT.parent) as directory, sync_playwright() as runner:
        browser = runner.chromium.launch()
        try:
            capture(browser, Path(directory))
        finally:
            browser.close()
        save_screenshots(Path(directory))
