"""Recorrido de clase y capturas reales en Chrome. Ejecutar desde cualquier carpeta."""
from pathlib import Path
import json
import os
import tempfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
URL = (WEB / 'index.html').as_uri()
TMP = Path(tempfile.gettempdir()) / 'webOvidio-revision-proyeccion'
TMP.mkdir(exist_ok=True)
ROUTES = ['inicio','11-1','11-2','11-3','11-4','11-5','11-6','11-7','11-7a','11-7b','11-8','figuras']
FOCUS = {'11-1':'.esp-pair','11-2':'.esp-pair','11-3':'.oc-panels','11-4':'.oc-work','11-5':'.oc-panels','11-6':'.esp-pair','11-7':'.c11-controls','11-7a':'.c11-output','11-7b':'.c11-output','11-8':'.sp-board','figuras':'.figlist'}

def capture(page, route, width):
    name = TMP / f'{width}-{route}.png'
    page.screenshot(path=name, animations='disabled')
    return name

def montage(paths, target):
    tiles = []
    for route, path in paths:
        with Image.open(path) as image:
            image.thumbnail((450,245))
            tile=Image.new('RGB',(460,276),'white')
            tile.paste(image,((460-image.width)//2,21))
            ImageDraw.Draw(tile).text((7,3),route,fill='#163743')
            tiles.append(tile)
    contact=Image.new('RGB',(460*3,276*((len(tiles)+2)//3)),'#eaf1ed')
    for index,tile in enumerate(tiles):
        contact.paste(tile,((index%3)*460,(index//3)*276))
    contact.save(target,format='WEBP',quality=89)

def inverse_experiment(page):
    """Realizar el razonamiento inverso, manipular y verificar el cambio de la traza."""
    page.goto(URL+'#11-8')
    for sample, hypothesis, control, fig in [('mn','hf','hf',22),('fe','fine','fine',21)]:
        button=lambda name:page.locator(f'[data-sp="{name}"]')
        button(sample).click()
        button('inverse').click()
        assert page.locator('.sp-blind').count()==1
        assert button('branch').count()==0
        before=page.locator('.sp-curve').get_attribute('d')
        button('guess').select_option(hypothesis)
        assert page.locator('.sp-question p').count()==0
        button('reveal').click()
        assert 'coincide' in page.locator('.sp-question p').inner_text()
        assert page.locator('.sp-target').get_attribute('d')==before
        button(control).click()
        assert page.locator('.sp-curve').get_attribute('d')!=before
        assert page.locator('.sp-target').get_attribute('d')==before
        button('fig'+str(fig)).click()
        assert page.locator('.sp-original img').evaluate('el=>el.complete && el.naturalWidth>0')
        if sample=='mn':
            page.locator('.sp-board').evaluate("el=>el.scrollIntoView({block:'center'})")
            page.screenshot(path=HERE/'mn-hipotesis-comprobada.png')
        button('inverse').click()
        button('reset').click()

def lecture_access(page):
    page.goto(URL+'#11-3')
    page.locator('.oc-work summary').click()
    page.locator('[data-step="2"]').click()
    page.locator('.oc-matrix').evaluate("el=>el.scrollIntoView({block:'center'})")
    menu=page.locator('#menu')
    bounds=menu.bounding_box()
    assert 0<=bounds['y']<page.viewport_size['height'], 'El menú desaparece fuera del viewport'
    menu.click()
    page.locator('#indexNav [href="#11-8"]').click()
    assert page.locator('.sp-board').is_visible()

with sync_playwright() as pw:
    chrome=Path(os.environ['ProgramFiles'])/'Google/Chrome/Application/chrome.exe'
    browser=pw.chromium.launch(executable_path=str(chrome),headless=True)
    for width,height in [(1366,768),(1920,1080)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_default_timeout(7000)
        errors=[]
        page.on('pageerror',lambda exc: errors.append(str(exc)))
        page.goto(URL)
        page.locator('#projector').click()
        images=[]
        stats=[]
        for route in ROUTES:
            page.goto(URL+'#'+route)
            page.locator('main h1').wait_for()
            if route=='11-4':
                page.locator('.oc-work summary').click()
                page.locator('[data-step="1"]').click()
            focus=page.locator(FOCUS.get(route,'.hero')).first
            if not focus.count(): focus=page.locator('.modulewrap,.hero,.figlist').first
            if focus.count(): focus.evaluate("(el)=>{el.scrollIntoView({block:'start'});if(scrollY>0)scrollBy(0,-65)}")
            page.wait_for_timeout(125)
            path=capture(page,route,width)
            images.append((route,path))
            data=page.evaluate("""() => ({
                width:innerWidth, height:innerHeight, full:!!document.fullscreenElement,
                pageOverflow:document.documentElement.scrollWidth-innerWidth,
                images:Array.from(document.querySelectorAll('main img')).filter(x=>x.complete && !x.naturalWidth).map(x=>x.src),
                critical:Array.from(document.querySelectorAll('.modulewrap svg text')).filter(x=>x.getBoundingClientRect().width && x.getBoundingClientRect().height && x.getBoundingClientRect().height<13).slice(0,5).map(x=>[x.textContent,x.getBoundingClientRect().height])
                })""")
            stats.append([route,data])
        montage(images,HERE/f'proyeccion-{width}.webp')
        print(width, json.dumps(stats,ensure_ascii=True))
        lecture_access(page)
        if width==1366:
            inverse_experiment(page)
        assert not errors,errors
        print('errores',errors)
        page.close()
    browser.close()
