import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'docs/stream-setup/reviews';BASE='http://127.0.0.1:4173'
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1440,'height':1100});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE+'/stream-setup?embedded=1',wait_until='networkidle');page.wait_for_timeout(400)
 assert page.locator('.scene-source').count()==5
 page.screenshot(path=str(OUT/'polish-first-desktop.png'),full_page=True)
 page.click('[data-library=styles]');page.click('[data-style=xp]');page.wait_for_timeout(1000);page.click('#fit-widgets')
 page.locator('#setup-stage').scroll_into_view_if_needed();page.screenshot(path=str(OUT/'polish-first-xp.png'),full_page=True)
 page.click('[data-select=goal]');page.click('#inspect-source');page.wait_for_timeout(750);page.click('#inspection-zoom');page.click('#close-inspection')
 allmodels=[]
 for category in ['gameplay','sidebar','chatting','sharing','guests','breaks']:
  page.click('[data-library=layouts]');page.select_option('#scene-category',category)
  variants=page.locator('[data-variant]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.variant)')
  for v in variants:
   page.click(f'[data-variant={v}]');state=page.evaluate('window.senergyCanvasState');assert page.locator('#scene-world .scene-source').count()==len(state['model']['slots']);allmodels.append([category,v])
 page.click('[data-library=layouts]');page.select_option('#scene-category','sidebar');page.click('[data-variant=square]');page.click('[data-library=styles]');page.click('[data-style=win95]');page.click('#fit-widgets');page.wait_for_timeout(1000)
 page.set_viewport_size({'width':390,'height':844});page.locator('#setup-stage').scroll_into_view_if_needed();page.click('[data-select=chat]');page.wait_for_timeout(200)
 assert page.locator('body').evaluate('(e)=>e.scrollWidth')<=390
 page.screenshot(path=str(OUT/'polish-first-phone.png'),full_page=True)
 assert not errors,errors
 print(json.dumps({'layouts':allmodels,'errors':errors}));b.close()
