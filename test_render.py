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

    def test_offline_handoff(self):
        import tempfile
        self.page.evaluate("pair[0].name='confidential-client.png'")
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "comparison.html"
            with self.page.expect_download(timeout=10000) as export:
                self.page.click('#export')
            export.value.save_as(path)
            self.assertNotIn('confidential-client', path.read_text(encoding='utf8'))
            self.page.context.set_offline(True)
            self.page.goto(path.as_uri())
            self.assertEqual(self.page.evaluate('Array.from(document.images,i=>i.naturalWidth)'), [1536,1536])
            self.page.locator('input').press('ArrowRight')
            self.assertEqual(self.page.locator('input').input_value(), '51')
            r = self.page.locator('section').bounding_box()
            self.page.mouse.click(r['x'] + r['width']*.2, r['y']+r['height']/2)
            self.assertAlmostEqual(int(self.page.locator('input').input_value()),20,delta=2)
            self.page.screenshot(path=str(path.with_suffix(".png")))

    def test_overlapping_areas_and_zoom(self):
        self.fixture()
        self.page.evaluate("zones=[[0,0,1,2],[0,0,2,1]];render()")
        self.assertEqual(self.page.inner_text('#stats'), 'Changed · 1 / 1 px')
        self.page.click('#back')
        self.assertEqual(self.page.inner_text('#stats'), 'Changed · 1 / 2 px')
        self.page.click('#plus')
        self.assertTrue(self.page.evaluate("v.clientWidth > v.parentElement.clientWidth"))
        self.page.click('#fit')
        self.assertEqual(self.page.inner_text('#fit'), '100%')

    def test_shift_overlap(self):
        self.page.evaluate("""()=>{
          const [a,b]=[0,1].map(()=>document.createElement('canvas'))
          a.width=b.width=120
          a.height=b.height=80
          const g=a.getContext('2d')
          for(let i=0;i<120;i++)for(let j=0;j<80;j++){
            g.fillStyle='rgb('+((i*17+j*j+i*j)%256)+',0,0)'
            g.fillRect(i,j,1,1)
          }
          b.getContext('2d').drawImage(a,6,-3)
          pair=[{img:a,name:'a'},{img:b,name:'b'}]
          prepare()
        }""")
        self.page.click('#align')
        self.assertEqual(self.page.evaluate('shift'), [-6,3])
        self.assertEqual(self.page.inner_text('#stats'), 'Changed · 0 / 8778 px')
        self.page.click('#undo')
        self.assertEqual(self.page.evaluate('shift'), [0,0])

    def test_batch_report(self):
        self.page.click('#batch')
        def img(name):
            return dict(name=name, mimeType='image/png', buffer=png)
        png=self.page.screenshot()
        self.page.set_input_files('#originals',[img('front.png'),img('side.png')])
        self.page.set_input_files('#revisions',[img('FRONT.png')])
        self.page.click('#run')
        self.page.wait_for_selector('#csv:enabled')
        self.assertIn('100.000%',self.page.inner_text('#results'))
        self.assertIn('Missing',self.page.inner_text('#results'))
        with self.page.expect_download() as export:
            self.page.click('#csv')
        self.assertIn('front.png',export.value.path().read_text('utf8'))

    def test_roundtrip_notes(self):
        import tempfile
        with tempfile.TemporaryDirectory() as directory:
            self.page.click('#pin')
            self.page.once('dialog',lambda d:d.accept('Door </script>'))
            self.page.locator('canvas').click()
            with self.page.expect_download() as export:
                self.page.click('#export')
            path=Path(directory)/'review.html'
            export.value.save_as(path)
            viewer=self.browser.new_page()
            self.addCleanup(viewer.close)
            viewer.set_default_timeout(4000)
            viewer.goto(path.as_uri())
            self.assertIn('Door </script>',viewer.inner_text('ol'))
            viewer.click('#add')
            viewer.once('dialog',lambda d:d.accept('Window'))
            viewer.locator('input').click(position={'x':45,'y':55})
            with viewer.expect_download() as notes:
                viewer.click('#save')
            self.page.set_input_files('#json',str(notes.value.path()))
            self.page.get_by_text('Window',exact=False).first.wait_for(timeout=3000)
            self.assertEqual(self.page.locator('#comments li').count(),2)

