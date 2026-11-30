"""Offline browser check for real product harnesses; prepare-product-demo-test first."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.preview' / 'product-demo-tests'

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={'width': 1600, 'height': 1100})
    requests, errors, console_errors = [], [], []
    context.route('http**://**', lambda route: (requests.append(route.request.url), route.abort()))
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda message: console_errors.append(message.text) if message.type == 'error' else None)
    page.goto((OUT / 'index.html').as_uri(), wait_until='networkidle')
    page.wait_for_timeout(1100)
    assert len(page.frames) == 17
    for frame in page.frames[1:]:
        name = Path(frame.url).stem
        assert frame.locator('html').get_attribute('data-demo-ready') == 'true'
        page.locator('#' + name).screenshot(path=str(OUT / f'{name}.png'))
        if name.endswith('chat'):
            assert frame.locator('.se-chat-log').inner_text().count('PixelPal') >= 2
            assert frame.locator('.chat-anim').first.evaluate('(e)=>Number(getComputedStyle(e).opacity)') > .9
    page.evaluate("document.querySelectorAll('iframe').forEach(f=>f.contentWindow.postMessage({type:'senergy-demo',action:'play'},'*'))")
    page.wait_for_timeout(2800)
    for frame in page.frames[1:]:
        if '-chat' in frame.url:
            assert 'ggs!' in frame.locator('.se-chat-log').inner_text()
    page.evaluate("document.querySelectorAll('iframe').forEach(f=>f.contentWindow.postMessage({type:'senergy-demo',action:'pause'},'*'))")
    page.wait_for_timeout(100)
    snapshots = [frame.locator('body').inner_text() for frame in page.frames[1:]]
    page.wait_for_timeout(2600)
    assert snapshots == [frame.locator('body').inner_text() for frame in page.frames[1:]], 'Paused content changed'
    # Resize the actual viewport, not a screenshot. DOM/message contents persist.
    for family in ['messenger', 'win95', 'xp', 'irc']:
        iframe = page.locator('#' + family + '-chat')
        frame = iframe.element_handle().content_frame()
        before = frame.locator('.se-chat-log').inner_text()
        iframe.evaluate("e=>{e.width=320;e.height=380;}")
        assert frame.locator('.se-chat-log').inner_text() == before
        assert frame.evaluate('innerWidth') == 320
        iframe.screenshot(path=str(OUT / f'{family}-narrow.png'))
    assert not errors, errors
    assert not requests, requests
    assert not console_errors, console_errors
    report = {'renderedFrames': 16, 'liveChatEvents': True, 'pauseStable': True,
              'responsiveChatViewports': 4, 'errors': errors, 'externalRequests': requests,
              'consoleErrors': console_errors}
    (OUT / 'report.json').write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))
    browser.close()
