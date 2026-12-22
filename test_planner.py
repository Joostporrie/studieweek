"""Browsercontrole met Playwright en Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (360, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850})
        page.set_default_timeout(3000)
        page.clock.install()
        page.goto(Path(__file__).with_name('index.html').resolve().as_uri())
        page.click('#add')
        page.fill('[name=task]', 'Oefentoets maken')
        page.fill('[name=subject]', 'Natuurkunde')
        page.click('text=Opslaan')
        page.check('[type=checkbox]')
        page.reload()
        assert page.is_checked('[type=checkbox]')
        assert page.inner_text('#score') == '1 van 1 afgerond'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('text=Wijzig')
        page.fill('[name=date]', '2040-01-02')
        page.click('text=Opslaan')
        page.click('#next')
        assert page.locator('.task').count() == 0
        page.click('#prev')
        page.click('text=Wijzig')
        page.on('dialog', lambda dialog: dialog.accept())
        page.click('#remove')
        assert page.locator('.task').count() == 0
        page.click('[data-min="5"]')
        page.click('#start')
        page.clock.fast_forward(301000)
        assert page.inner_text('#clock') == '00:00'
        assert page.inner_text('#notice') == 'Pauze voorbij!'
        page.close()
        print(width, 'OK')
    browser.close()
