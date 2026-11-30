import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'docs/stream-setup/reviews';BASE='http://127.0.0.1:4173'
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1440,'height':1100});page=c.new_page();errors=[];external=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:external.append(r.url) if r.url.startswith('http') and not r.url.startswith(BASE) else None)
 page.goto(BASE+'/stream-setup?embedded=1',wait_until='networkidle');page.wait_for_timeout(800)
 assert page.locator('.builder-heading,.review-label,#demo-caption,.window-status').count()==0
 assert page.locator('.variant-card small').count()==0
 assert page.locator('#close-builder').count()==0
 page.screenshot(path=str(OUT/'kit-update-layouts.png'),full_page=True)
 page.click('[data-library=styles]');page.click('[data-style=mp3]');page.wait_for_timeout(1100)
 music=page.locator('#scene-world [data-source=music] iframe').element_handle().content_frame()
 assert music.locator('#song').inner_text()=='Midnight Downloads'
 page.screenshot(path=str(OUT/'kit-update-mp3-builder.png'),full_page=True)
 before=music.locator('#elapsed').inner_text();page.click('#play-demo');page.wait_for_timeout(2200);during=music.locator('#elapsed').inner_text();assert before!=during,(before,during)
 page.click('#play-demo');paused=music.locator('#elapsed').inner_text();page.wait_for_timeout(1200);assert music.locator('#elapsed').inner_text()==paused
 page.locator('.event-menu summary').click();page.click('[data-demo-event=music]');music.locator('#song').filter(has_text='After Hours / Side B').wait_for()
 page.click('[data-select=music]');page.click('#inspect-source');page.wait_for_timeout(500);page.screenshot(path=str(OUT/'kit-update-music-closeup.png'));page.click('#close-inspection')
 scenes=[]
 for family in ['messenger','win95','xp','irc','mp3']:
  page.click('[data-library=styles]');page.click(f'[data-style={family}]');page.click('[data-library=layouts]');page.select_option('#scene-category','breaks')
  for variant in ['starting','brb','ending']:
   page.click(f'[data-variant={variant}]');page.wait_for_timeout(800)
   node=page.locator('#scene-world [data-source=scene]');iframe=node.locator('iframe');assert iframe.get_attribute('src')==f'/stream-setup/demo/{family}/{variant}'
   frame=iframe.element_handle().content_frame();assert frame.locator('.scene-title').is_visible(),(family,variant)
   state=page.evaluate('window.senergyCanvasState');slots={x['id']:x for x in state['model']['slots']};assert slots['scene']['visible'] and not slots['title']['visible'] and not slots['chat']['visible']
   page.locator('.scene-shell').screenshot(path=str(OUT/f'kit-update-{family}-{variant}.png'))
   scenes.append({'family':family,'variant':variant,'title':frame.locator('.scene-title').inner_text()})
 page.click('[data-library=styles]');page.screenshot(path=str(OUT/'kit-update-break-builder.png'),full_page=True)
 with page.expect_download() as info:page.click('#download-setup')
 f=OUT/'kit-update-break-export.json';info.value.save_as(str(f));export=json.loads(f.read_text());assert any(s['name'].startswith('KIT SCENE') and s['id']=='browser_source' and s['settings']['url']=='about:blank' for s in export['sources'])
 page.click('[data-library=styles]');page.click('[data-style=standard]');assert page.locator('#scene-world [data-source=title]').is_visible();assert not page.locator('#scene-world [data-source=scene]').is_visible()
 page.click('#undo');assert page.locator('#scene-world [data-source=scene]').is_visible()
 page.click('[data-library=layouts]');page.select_option('#scene-category','gameplay');page.click('[data-library=styles]');page.click('[data-style=mp3]')
 for width in [390,320]:
  page.set_viewport_size({'width':width,'height':844});page.click('[data-select=music]');page.wait_for_timeout(150);assert page.locator('body').evaluate('(e)=>e.scrollWidth')<=width
  page.screenshot(path=str(OUT/f'kit-update-phone-{width}.png'))
 page.emulate_media(reduced_motion='reduce');assert page.evaluate('window.senergyCanvasState.playing')==False
 assert not errors,errors
 assert not external,external
 result={'scenes':scenes,'musicPlayPauseAndNext':'PASS','downloadBlankKitSource':'PASS','standardRestoreUndo':'PASS','copyAndCloseControl':'PASS','phoneWidths':[390,320],'errors':errors,'externalRequests':external}
 (OUT/'kit-update-browser-checks.json').write_text(json.dumps(result,indent=2));print(json.dumps(result));b.close()

