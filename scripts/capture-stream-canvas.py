"""Capture the current local builder through its public controls."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs'/'stream-setup'/'reviews'
BASE='http://127.0.0.1:4173'
LONG_MESSAGE="Welcome in! Grab a drink and say hello in chat. We'll be live in just a few minutes!"

with sync_playwright() as p:
    browser=p.chromium.launch()
    context=browser.new_context(viewport={'width':1440,'height':1100})
    page=context.new_page()
    page.goto(BASE+'/stream-setup?embedded=1',wait_until='networkidle')
    page.screenshot(path=str(OUT/'polish-final-layouts.png'),full_page=True)
    page.select_option('#scene-category','sidebar')
    page.click('[data-variant=square]')
    page.click('[data-library=styles]')
    page.click('[data-style=win95]')
    page.click('#fit-widgets')
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT/'polish-final-builder.png'),full_page=True)
    page.click('[data-select=chat]')
    page.click('#inspect-source')
    page.wait_for_timeout(650)
    page.screenshot(path=str(OUT/'polish-final-chat-closeup.png'))
    page.click('#close-inspection')
    page.set_viewport_size({'width':390,'height':844})
    page.click('[data-select=chat]')
    page.wait_for_timeout(200)
    page.screenshot(path=str(OUT/'polish-final-phone.png'))
    page.set_viewport_size({'width':1440,'height':1100})
    page.goto(BASE+'/stream-setup?embedded=1',wait_until='networkidle')
    page.select_option('#scene-category','gameplay')
    page.click('[data-variant=retro]')
    page.locator('.scene-shell').screenshot(path=str(OUT/'polish-final-retro-scene.png'))
    for category,variant in [('sharing','creative'),('guests','panel'),('breaks','brb')]:
        page.click('[data-library=layouts]')
        page.select_option('#scene-category',category)
        page.click(f'[data-variant={variant}]')
        if category=='breaks':
            page.click('[data-select=title]')
            page.fill('#scene-message',LONG_MESSAGE)
            page.locator('#scene-message').press('Tab')
        page.locator('.scene-shell').screenshot(path=str(OUT/f'polish-browser-{category}.png'))
    browser.close()
print('Saved current builder captures in',OUT)
