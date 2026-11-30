"""Read-only browser acceptance for the desktop app and both LimeLink views."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/stream-setup/reviews'
BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:4173'
PREFIX = 'release-live' if BASE.startswith('https:') else 'release-local'
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    response = page.goto(BASE + '/stream-setup', wait_until='domcontentloaded')
    assert response.status == 200
    app = page.locator('#app-setup')
    child = app.locator('iframe').element_handle().content_frame()
    child.wait_for_function('!!window.senergyCanvasState')
    assert child.locator('#close-builder,.site-strip,.window-glyphs').count() == 0
    assert child.locator('.variant-card small,.builder-heading,.window-status').count() == 0
    assert page.locator('.desktop-icons [data-open-app=setup]').count() == 1
    original_url = page.url
    original_history = page.evaluate('history.length')
    app.locator('[data-window-action=close]').click()
    assert not app.is_visible()
    assert page.url == original_url and page.evaluate('history.length') == original_history
    page.locator('.desktop-icons [data-open-app=setup]').click()
    assert app.is_visible()
    child.locator('[data-library=styles]').click()
    child.locator('[data-style=mp3]').click()
    child.locator('[data-select=music]').click()
    child.locator('#music-view').select_option('library')
    music = child.locator('#scene-world [data-source=music] iframe').element_handle().content_frame()
    expect(music.locator("html")).to_have_attribute("data-demo-ready", "true")
    assert not music.locator('body').evaluate('e=>e.classList.contains("compact")')
    assert music.locator('.history-row').count() == 4
    state = child.evaluate('window.senergyCanvasState')
    slot = next(s for s in state['model']['slots'] if s['id'] == 'music')
    assert [slot[k] for k in ['width', 'height', 'viewportWidth', 'viewportHeight']] == [800, 650, 800, 650]
    child.locator('#music-view').select_option('compact')
    child.locator('#undo').click()
    assert child.locator('#music-view').input_value() == 'library'
    child.locator('#redo').click()
    assert child.locator('#music-view').input_value() == 'compact'
    child.locator('#music-view').select_option('library')
    # Display bounds can shrink without changing the full player's native viewport.
    child.locator('#box-width').fill('480')
    child.locator('#box-width').press('Tab')
    state = child.evaluate('window.senergyCanvasState')
    slot = next(s for s in state['model']['slots'] if s['id'] == 'music')
    assert slot['width'] == 480 and slot['height'] == 390 and slot['viewportWidth'] == 800
    child.locator('#inspect-source').click()
    detail = child.locator('#inspection-stage iframe').element_handle().content_frame()
    detail.locator('.history-row').first.wait_for()
    page.screenshot(path=str(OUT / (PREFIX + '-full-player.png')))
    child.locator('#inspection-event').click()
    expect(detail.locator("#song")).to_have_text("After Hours / Side B")
    page.keyboard.press('Escape')
    assert not child.locator('#source-preview').is_visible() and app.is_visible()
    child.locator('#play-demo').click()
    app.locator('[data-window-action=minimize]').click()
    child.wait_for_function('!window.senergyCanvasState.playing')
    assert not app.is_visible()
    page.locator('.desktop-task').filter(has_text='Stream Setup Builder').click()
    assert app.is_visible() and child.locator('#music-view').input_value() == 'library'
    with page.expect_download() as download:
        child.locator('#download-setup').click()
    export_path = OUT / (PREFIX + '-full-player-export.json')
    download.value.save_as(str(export_path))
    collection = json.loads(export_path.read_text(encoding='utf-8'))
    source = next(s for s in collection['sources'] if s['name'] == 'MUSIC PLAYER · paste your live URL')
    item = next(i for s in collection['sources'] if s['id'] == 'scene' for i in s['settings']['items'] if i['source_uuid'] == source['uuid'])
    assert source['settings']['width'] == 800 and source['settings']['height'] == 650
    assert source['settings']['url'] == 'about:blank' and item['bounds'] == {'x': 480, 'y': 390}
    assert item['pos'] == {'x': slot['x'], 'y': slot['y']} and item['visible']
    assert 'http' not in json.dumps(collection)
    # Closing the window preserves the open page and edits when reopened.
    app.locator('[data-window-action=close]').click()
    page.locator('.desktop-icons [data-open-app=setup]').click()
    assert child.evaluate('window.senergyCanvasState.options.musicView') == 'library'
    app.locator('[data-window-action=maximize]').click()
    assert app.get_attribute('data-maximized') == 'true'
    app.locator('[data-window-action=maximize]').click()
    old = app.bounding_box()
    app.locator('.desktop-drag-handle').focus()
    page.keyboard.press('ArrowRight')
    assert app.bounding_box()['x'] > old['x']
    old = app.bounding_box()
    app.locator('[data-resize]').focus()
    page.keyboard.press('ArrowLeft')
    assert app.bounding_box()['width'] < old['width']
    # Store navigation and Back keep the same builder state.
    app.locator('.desktop-menu [data-open-app=store]').click()
    assert page.url.endswith('/store')
    page.go_back(wait_until='domcontentloaded')
    assert page.url.endswith('/stream-setup')
    assert child.evaluate('window.senergyCanvasState.options.musicView') == 'library'
    child.evaluate('window.scrollTo(0,0)')
    page.screenshot(path=str(OUT / (PREFIX + '-desktop.png')))
    for width in [390, 320]:
        page.set_viewport_size({'width': width, 'height': 844})
        child.locator('[data-select=music]').click()
        child.locator('#music-view').scroll_into_view_if_needed()
        assert child.locator('body').evaluate('e=>e.scrollWidth<=innerWidth'), width
        assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth'), width
        assert app.locator('[data-window-action=close]').is_visible()
        child.locator('#music-view').select_option('compact')
        child.locator('#music-view').select_option('library')
        page.screenshot(path=str(OUT / (PREFIX + '-phone-' + str(width) + '.png')))
        child.locator('#inspect-source').click()
        child.locator('#inspection-zoom').click()
        assert child.locator('#inspection-pan-hint').is_visible()
        child.locator('#close-inspection').click()
        app.locator('[data-window-action=close]').click()
        page.locator('.desktop-start').click()
        page.locator('.desktop-start-menu [data-open-app=setup]').click()
        assert app.is_visible()
    assert not errors, errors
    result = {'base': BASE, 'closeWithoutNavigation': 'PASS', 'windowFeatures': 'PASS', 'desktopIcon': 'PASS', 'compactAndFullLibrary': 'PASS', 'undoRedo': 'PASS', 'scaledFullPlayerExport': 'PASS', 'phoneWidths': [390, 320], 'errors': errors}
    (OUT / (PREFIX + '-checks.json')).write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps(result))
    browser.close()
