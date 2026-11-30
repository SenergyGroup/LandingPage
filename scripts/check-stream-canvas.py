"""Local browser acceptance: actual canvas interaction, native demos and exports."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs' / 'stream-setup' / 'reviews'
BASE = 'http://127.0.0.1:4173'
ROUND = os.environ.get('CANVAS_REVIEW_ROUND', 'current')
INVENTORY = {
    'gameplay': ['classic', 'square', 'top', 'minimal', 'nocam', 'retro'],
    'sidebar': ['classic', 'square', 'wide', 'bottom'],
    'chatting': ['classic', 'square', 'full', 'portrait'],
    'sharing': ['classic', 'reaction', 'creative', 'focus'],
    'guests': ['classic', 'panel', 'presentation'],
    'breaks': ['starting', 'brb', 'ending'],
}


def run():
    OUT.mkdir(parents=True, exist_ok=True)
    report = {'passed': [], 'layouts': [], 'viewports': [], 'console_errors': [], 'external_requests': []}
    report_file = OUT / f'{ROUND}-browser-checks.json'
    def passed(name):
        report['passed'].append(name)
        report_file.write_text(json.dumps(report, indent=2), encoding='utf-8')
        print('PASS ' + name, flush=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={'width':1440,'height':1100}, accept_downloads=True)
        def local_only(route):
            if route.request.url.startswith((BASE+'/', 'data:', 'blob:')): route.continue_()
            else:
                report['external_requests'].append(route.request.url)
                route.abort()
        context.route('**/*', local_only)
        page = context.new_page(); page.set_default_timeout(10000)
        page.on('pageerror', lambda error: report['console_errors'].append(str(error)))
        state = lambda: page.evaluate('window.senergyCanvasState')
        slot = lambda source: next(s for s in state()['model']['slots'] if s['id']==source)
        rect = lambda source: {k:slot(source)[k] for k in ['x','y','width','height']}
        def starting(category='gameplay', variant='classic'):
            page.click('[data-library=layouts]'); page.select_option('#scene-category', category)
            page.click(f'[data-variant={variant}]')
        def select(source):
            page.click(f'[data-select={source}]')
            assert state()['selected']==source and page.locator('#edit-library').is_visible()
        def more():
            if not page.locator('.advanced-settings').evaluate('(e)=>e.open'): page.click('.advanced-settings > summary')
        def number(field,value):
            page.fill('#box-'+field,str(value)); page.press('#box-'+field,'Tab')
        def style(family):
            page.click('[data-library=styles]'); page.click(f'[data-style={family}]')
        def demo(source,area='#scene-world'):
            return page.frame_locator(f'{area} [data-source={source}] .source-visual iframe')
        def wait_demos():
            for frame in page.frames:
                if '/stream-setup/demo/' in frame.url:
                    frame.locator('html[data-demo-ready=true]').wait_for(state='attached')
        def event(action):
            if not page.locator('.event-menu').evaluate('(e)=>e.open'): page.click('.event-menu > summary')
            page.click(f'[data-demo-event={action}]')
            if page.locator('.event-menu').evaluate('(e)=>e.open'): page.click('.event-menu > summary')
            page.wait_for_timeout(800)
        def screenshot(name): page.screenshot(path=str(OUT/f'{ROUND}-{name}.png'),full_page=True)
        def download(name):
            current=state()
            with page.expect_download() as pending: page.click('#download-setup')
            target=OUT/f'{ROUND}-{name}.json'; pending.value.save_as(target)
            raw=target.read_text(encoding='utf-8'); data=json.loads(raw)
            scene=next(s for s in data['sources'] if s['id']=='scene')
            assert scene['name']==current['model']['sceneName']
            for s in current['model']['slots']:
                kind=s.get('type',{'game':'game_capture','camera':'dshow_input','title':'text_gdiplus'}.get(s['id'],'browser_source'))
                candidates=[n for n in data['sources'] if n['id']==kind]
                if s['id']=='title': source=next(n for n in candidates if n['name'].startswith('Scene message ·'))
                else: source=next(n for n in candidates if kind!='browser_source' or n['name'].startswith(s['label']+' ·'))
                item=next(n for n in scene['settings']['items'] if n['source_uuid']==source['uuid'])
                assert item['pos']=={'x':s['x'],'y':s['y']} and item['bounds']=={'x':s['width'],'y':s['height']}
                assert item['visible']==s['visible'] and item['bounds_crop']==(s['fit']=='cover')
                if kind=='browser_source':
                    assert source['settings']['url']=='about:blank'
                    assert source['settings']['width']==s['viewportWidth'] and source['settings']['height']==s['viewportHeight']
                if s['id']=='title':
                    assert source['settings']['text']==s['text'] and source['settings']['font']['size']==s['fontSize']
            assert not any(value in raw for value in ['DO-NOT-KEEP','/demo/','https://','DesktopAudioDevice','AuxAudioDevice'])
            return current
        try:
            page.goto(BASE+'/stream-setup?embedded=1&private_url=DO-NOT-KEEP',wait_until='networkidle')
            assert not state()['playing']; screenshot('first-desktop')
            for category,variants in INVENTORY.items():
                page.click('[data-library=layouts]'); page.select_option('#scene-category',category)
                assert page.locator('[data-variant]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.variant)')==variants
                for variant in variants:
                    page.click(f'[data-variant={variant}]'); current=state(); sources=current['model']['slots']
                    assert current['options']['preset']==category and current['options']['variant']==variant
                    assert page.locator('#scene-world > .scene-source').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.source).sort()')==sorted(s['id'] for s in sources)
                    assert page.locator('#source-list [data-select]').count()==len(sources)
                    for s in sources:
                        assert 0<=s['x']<=1920-s['width'] and 0<=s['y']<=1080-s['height']
                        assert page.locator(f'#scene-world [data-source={s["id"]}]').is_visible()==s['visible']
                    if category in ['sharing','guests']: assert slot('game')['type']=='window_capture'
                    if category=='breaks':
                        assert not slot('game')['visible'] and not slot('camera')['visible']
                        assert page.locator('.scene-message').inner_text()==slot('title')['text']
                    report['layouts'].append([category,variant])
            assert len(report['layouts'])==24; starting()
            assert page.locator('[data-source=guest1], [data-source=guest2], [data-source=title]').count()==0
            passed('24 arrangements, six categories, correct defaults and no stale source nodes')

            for category in INVENTORY:
                starting(category,INVENTORY[category][0]); select('camera'); more()
                others=[s for s in state()['model']['slots'] if s['id']!='camera']
                for placement in ['left','off','right']:
                    page.select_option('#camera',placement)
                    assert [s for s in state()['model']['slots'] if s['id']!='camera']==others
                for _ in range(2):
                    page.click('[data-toggle=camera]')
                    assert [s for s in state()['model']['slots'] if s['id']!='camera']==others
            passed('camera placement and visibility preserve other sources in all six categories')

            starting(); select('camera'); before=rect('camera')
            box=page.locator('#scene-world [data-source=camera]').bounding_box()
            page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
            page.mouse.down(); page.mouse.move(box['x']+box['width']/2+42,box['y']+box['height']/2-30,steps=8); page.mouse.up()
            moved=rect('camera'); assert moved['x']>before['x'] and moved['y']<before['y']
            page.click('#undo'); assert rect('camera')==before
            page.click('#redo'); assert rect('camera')==moved
            handle=page.locator('.resize-handle[data-corner=se]').bounding_box()
            page.mouse.move(handle['x']+handle['width']/2,handle['y']+handle['height']/2)
            page.mouse.down(); page.mouse.move(handle['x']+handle['width']/2+14,handle['y']+handle['height']/2+8,steps=6); page.mouse.up()
            resized=rect('camera'); assert resized['width']>moved['width'] and resized['x']==moved['x'] and resized['y']==moved['y']
            assert abs(resized['height']-resized['width']*9/16)<=.5
            number('width',480); assert slot('camera')['height']==270
            page.locator('#scene-world [data-source=camera]').click()
            assert page.evaluate('document.activeElement.dataset.source')=='camera'
            old=slot('camera')['x']; page.keyboard.press('Shift+ArrowRight'); assert slot('camera')['x']==old+10
            old=slot('camera')['y']; page.click('[data-nudge=up]'); assert slot('camera')['y']==old-10
            page.locator('.resize-handle[data-corner=se]').focus(); old=slot('camera')['width']
            for _ in range(20): page.keyboard.press('ArrowRight')
            assert slot('camera')['width']==old+20 and abs(slot('camera')['height']-slot('camera')['width']*9/16)<=.5
            assert page.evaluate('document.activeElement.dataset.corner')=='se'
            passed('pointer drag, anchored resize, undo/redo, numeric edits, click focus, arrows and nudge buttons')

            select('chat'); page.click('[data-shape=square]'); page.check('#lock-aspect')
            number('width',1900); assert slot('chat')['width']==slot('chat')['height']==1080
            number('width',480); more(); page.select_option('#resize-mode','scale')
            viewport=slot('chat')['viewportWidth']; number('width',240)
            assert slot('chat')['width']==slot('chat')['height']==240 and slot('chat')['viewportWidth']==viewport
            page.select_option('#resize-mode','reflow'); assert slot('chat')['viewportWidth']==240
            number('width',480)
            passed('aspect limits and browser viewport versus scaled canvas bounds')

            fixed=rect('chat')
            for family in ['messenger','win95','xp','irc']:
                style(family); wait_demos(); assert rect('chat')==fixed
                assert page.locator('#scene-world iframe').count()==5 and page.locator('#scene-world img, #scene-world video').count()==0
                assert demo('chat').locator('body').inner_text().strip(); screenshot(family)
            style('xp'); wait_demos()
            xp=next(f for f in page.locator('#demo-catalog').evaluate('(e)=>JSON.parse(e.textContent)') if f['id']=='xp')
            page.click('#fit-widgets')
            for source in ['chat','alerts','goal']:
                assert slot(source)['width']==xp['parts'][source]['width'] and slot(source)['height']==xp['parts'][source]['height']
            select('camera'); page.select_option('#source-style','irc')
            assert state()['styles']['cameraFrame']=='irc' and state()['styles']['gameFrame']=='xp'
            select('alerts'); page.select_option('#source-style','messenger')
            select('goal'); page.select_option('#source-style','win95'); wait_demos()
            assert state()['styles']['chat']=='xp' and state()['styles']['alerts']=='messenger' and state()['styles']['goal']=='win95'
            for source,action in [('chat','chat'),('alerts','alert'),('goal','goal')]:
                first=demo(source).locator('body').inner_text(); event(action)
                assert demo(source).locator('body').inner_text()!=first,source+' event did not update native content'
            page.click('#play-demo'); assert state()['playing']
            first=demo('chat').locator('body').inner_text(); page.wait_for_timeout(2400); assert demo('chat').locator('body').inner_text()!=first
            page.click('#play-demo'); first=demo('chat').locator('body').inner_text(); page.wait_for_timeout(2300); assert demo('chat').locator('body').inner_text()==first
            screenshot('mixed-native')
            passed('four genuine families, independent mixed styles, native fitting, manual events and play/pause')

            select('chat'); more(); page.select_option('#resize-mode','reflow'); page.uncheck('#lock-aspect')
            number('width',1200); number('height',800); before=rect('chat')
            page.click('#inspect-source'); wait_demos()
            assert page.locator('#source-preview').is_visible() and page.locator('#inspection-stage iframe').count()==1
            assert 'Viewport 1200 × 800' in page.locator('#inspection-size').inner_text()
            assert page.locator('#inspection-stage').bounding_box()['width']<1200
            page.click('#inspection-zoom'); assert page.locator('#inspection-pan-hint').is_visible()
            dimensions=page.locator('#inspection-scroll').evaluate('(e)=>({w:e.clientWidth,h:e.clientHeight,sw:e.scrollWidth,sh:e.scrollHeight})')
            assert dimensions['sw']>dimensions['w'] and dimensions['sh']>dimensions['h']
            page.locator('#inspection-scroll').hover(); page.mouse.wheel(250,220); page.wait_for_timeout(250)
            pan=page.locator('#inspection-scroll').evaluate('(e)=>({x:e.scrollLeft,y:e.scrollTop})'); assert pan['x']>0 and pan['y']>0,pan
            first=demo('chat','#inspection-stage').locator('body').inner_text(); page.click('#inspection-event'); page.wait_for_timeout(800)
            assert demo('chat','#inspection-stage').locator('body').inner_text()!=first
            page.click('#inspection-zoom'); assert not page.locator('#inspection-pan-hint').is_visible()
            assert page.locator('#inspection-stage').bounding_box()['width']<1200
            page.click('#close-inspection'); assert not page.locator('#source-preview').is_visible()
            page.locator('#inspection-stage iframe').wait_for(state='detached')
            assert rect('chat')==before,(rect('chat'),before)
            passed('native-viewport close-up, actual-pixel horizontal/vertical pan, event and teardown')

            page.click('[data-toggle=goal]'); assert not slot('goal')['visible']
            current=download('custom-export')
            (OUT/f'{ROUND}-custom-options.json').write_text(json.dumps(current['options'],indent=2),encoding='utf-8')
            page.click('#preview-mode'); assert page.locator('.resize-handle').count()==0 and not page.locator('.library-panel').is_visible()
            screenshot('clean-preview'); page.click('#preview-mode')
            for category,variant in [('sharing','creative'),('guests','panel'),('breaks','brb')]:
                starting(category,variant); download(category+'-export')
            passed('real downloads preserve edited geometry, hidden slots, Window Capture, guests and native messages')

            style('standard')  # Standard breaks retain the editable native text fallback.
            select('title'); message='Welcome back friends. We are getting ready for another cozy adventure together. Thanks for joining!'
            page.fill('#scene-message',message); page.press('#scene-message','Tab')
            assert slot('title')['text']==message and slot('title')['fontSize']<80
            for width,height in [(1120,280),(600,180),(300,100)]:
                number('width',width); number('height',height)
                metrics=page.locator('.scene-message').evaluate('(e)=>({w:e.clientWidth,h:e.clientHeight,sw:e.scrollWidth,sh:e.scrollHeight,font:parseFloat(getComputedStyle(e).fontSize)})')
                assert metrics['sw']<=metrics['w'] and metrics['sh']<=metrics['h'],metrics
                assert metrics['font']==slot('title')['fontSize']
            screenshot('long-message'); download('long-message-export')
            passed('long break text fits resized browser boxes and exports the same font')

            for width,height in [(320,844),(390,844),(820,1180)]:
                page.set_viewport_size({'width':width,'height':height})
                starting('sidebar','square'); style('win95'); page.click('#fit-widgets'); wait_demos(); select('chat')
                page.locator('#box-width').scroll_into_view_if_needed(); page.wait_for_timeout(150)
                assert page.locator('body').evaluate('(e)=>e.scrollWidth')<=width
                for field in ['x','y','width','height']:
                    page.locator('#box-'+field).scroll_into_view_if_needed()
                    hit=page.locator('#box-'+field).evaluate('(e)=>{const r=e.getBoundingClientRect();return {x:r.x,right:r.right,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}}')
                    assert hit['x']>=0 and hit['right']<=width and hit['hit'],(width,field,hit)
                old=slot('chat')['width']; number('width',old-16); assert slot('chat')['width']==old-16
                before=page.locator('#setup-stage').bounding_box(); page.locator('#tool-panel').hover(); page.mouse.wheel(0,160); page.wait_for_timeout(150)
                after=page.locator('#setup-stage').bounding_box(); assert abs(after['y']-before['y'])<2
                if width<=720:
                    assert page.locator('.canvas-column').evaluate('(e)=>getComputedStyle(e).position')=='sticky'
                    assert after['y']>=0 and after['y']+after['height']<=height
                select('chat'); number('x',1900); number('y',0)
                bounds=page.locator('.selection-tag').evaluate('(e)=>{const t=e.getBoundingClientRect(),s=document.querySelector("#setup-stage").getBoundingClientRect();return {left:t.left-s.left,right:t.right-s.right,top:t.top-s.top,bottom:t.bottom-s.bottom}}')
                assert bounds['left']>=-2 and bounds['right']<=2 and bounds['top']>=-2 and bounds['bottom']<=2,(width,bounds)
                screenshot(f'viewport-{width}'); report['viewports'].append([width,height])
            passed('320/390/820 px: no overflow, numeric controls, stable canvas and bounded selection labels')

            page.set_viewport_size({'width':1440,'height':1100}); starting(); style('xp'); wait_demos()
            page.click('#play-demo'); assert state()['playing']
            page.emulate_media(reduced_motion='reduce'); page.wait_for_timeout(150); assert not state()['playing']
            for frame in page.frames:
                if '/stream-setup/demo/' in frame.url: assert frame.locator('html').get_attribute('data-paused')=='true'
            event('chat'); first=demo('chat').locator('body').inner_text(); page.wait_for_timeout(2300)
            assert demo('chat').locator('body').inner_text()==first and not state()['playing']
            page.goto(BASE+'/stream-setup?embedded=1&preset=chatting&variant=square',wait_until='networkidle')
            assert state()['options']['preset']=='chatting' and state()['options']['variant']=='square'
            page.click('[data-variant=full]'); select('camera'); page.click('[data-shape=square]')
            assert slot('camera')['width']==slot('camera')['height']==1080
            page.click('[data-shape=tall]'); assert slot('camera')['width']==810 and slot('camera')['height']==1080
            passed('reduced motion pauses native clocks; manual events, deep links and camera shape limits work')
            assert not report['console_errors'],report['console_errors']
            assert not report['external_requests'],report['external_requests']
            report['status']='passed'
        except Exception as error:
            report['status']='failed'; report['failure']=repr(error); screenshot('failure'); raise
        finally:
            report_file.write_text(json.dumps(report,indent=2),encoding='utf-8')
            print(json.dumps(report,indent=2),flush=True); browser.close()


if __name__=='__main__': run()
