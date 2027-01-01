"""Browser regression tests. Run python -m unittest -v test_render.py."""
import os
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright


class RenderCheck(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.runtime = sync_playwright().start()
        cls.browser = cls.runtime.chromium.launch(channel=os.getenv("BROWSER_CHANNEL"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.runtime.stop()

    def setUp(self):
        self.page = self.browser.new_page(reduced_motion="reduce")
        self.addCleanup(self.page.close)
        self.page.goto(Path(__file__).with_name("index.html").as_uri())
        self.page.wait_for_selector("#demo:enabled")
        self.page.select_option("#lang", "EN")

    def fixture(self):
        # Four pixels, with red channel differences 0, 24, 25 and 255.
        self.page.evaluate("""() => {
          pair = [false,true].map(changed=>{
            const img=document.createElement('canvas')
            img.width=2
            img.height=2
            const g=img.getContext('2d')
            ;[0,24,25,255].forEach((d,i)=>{
              g.fillStyle='rgb('+(changed?d:0)+',0,0)'
              g.fillRect(i%2,Math.floor(i/2),1,1)
            })
            return {img,name:'fixture'}
          })
          prepare()
        }""")

    def test_threshold_boundary(self):
        self.fixture()
        for threshold, expected in [(24,'50.00%'),(0,'25.00%'),(255,'100.00%')]:
            self.page.fill('#tol', str(threshold))
            self.assertEqual(self.page.inner_text('#pct'), expected)

    def test_excluded_pixels_and_reset(self):
        self.fixture()
        self.page.evaluate("box=[0,1,2,2];render()")
        self.assertEqual(self.page.inner_text('#stats'), 'Changed · 0 / 2 px')
        self.page.evaluate("box=[0,0,2,2];render()")
        self.assertEqual(self.page.inner_text('#pct'), '—')
        self.page.click('#clear')
        self.assertEqual(self.page.inner_text('#stats'), 'Changed · 2 / 4 px')

    def test_files_and_print(self):
        image = dict(name='test.png', mimeType='image/png', buffer=self.page.screenshot())
        for button, state in [('a','disabled'),('b','enabled')]:
            with self.page.expect_file_chooser() as pick:
                self.page.click('#'+button)
            pick.value.set_files(image)
            self.page.wait_for_selector('#pdf:'+state)
        self.assertEqual(self.page.inner_text('#pct'), '100.00%')
        self.page.evaluate('window.print=()=>window.printRequested=true')
        self.page.click('#pdf')
        self.assertTrue(self.page.evaluate("window.printRequested && mode==='diff'"))
        self.assertTrue(self.page.pdf().startswith(b'%PDF'))

    def test_demo_and_languages(self):
        for lang,label in [('RU','Шторка'),('UZ','Slayder'),('EN','Slider')]:
            self.page.select_option('#lang',lang)
            self.assertEqual(self.page.inner_text('#split'), label)
        self.assertEqual(self.page.evaluate('ratio'), .5)
        self.page.click('#zone')
        rect=self.page.locator('canvas').bounding_box()
        mouse=self.page.mouse
        mouse.move(rect['x']+rect['width']*.6, rect['y']+rect['height']*.6)
        mouse.down()
        mouse.move(rect['x']+rect['width']*.4, rect['y']+rect['height']*.4)
        mouse.up()
        self.page.wait_for_selector('#diff.on')
        self.assertTrue(self.page.inner_text('#region'))
        self.page.click('#demo')
        self.assertFalse(self.page.inner_text('#region'))
