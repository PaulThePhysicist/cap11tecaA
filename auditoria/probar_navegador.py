"""Auditoría de aula11 en Chrome. Ejecute python aula11/auditoria/probar_navegador.py."""
import argparse
import hashlib
import json
import os
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import url2pathname

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ENTRY = HERE.parent / "index.html"
SECTIONS = ["inicio", "11-1", "11-2", "11-3", "11-4", "11-5", "11-6", "11-7", "11-7a", "11-7b", "11-8"]


class Audit:
    def __init__(self, page):
        self.page = page
        self.results, self.errors, self.resources, self.links = [], [], set(), set()
        page.on("pageerror", lambda err: self.errors.append(str(err)))
        page.on("requestfailed", lambda req: self.resources.add(req.url))
        page.set_default_timeout(4000)

    @contextmanager
    def case(self, name):
        try:
            yield
        except Exception as error:
            detail=str(error).strip().split("\n")[0][:450]
            self.results.append((name, False, detail))
            print("FALLO",ascii(name),ascii(detail),flush=True)
        else:
            self.results.append((name, True, ""))

    def frame(self):
        self.page.evaluate("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")

    def go(self, route):
        self.page.evaluate("route=>location.hash=route", route)
        self.frame()
        assert self.page.locator("#indexNav [aria-current]").get_attribute("data-page") == route.split("/")[0], route

    def snapshot_links(self):
        self.links.update(self.page.locator("main a[href]").evaluate_all("es=>es.map(e=>e.getAttribute('href'))"))

    def click(self, selector):
        self.page.locator(selector).click()

    def select(self, selector, value):
        self.page.locator(selector).select_option(str(value))

    def val(self, selector):
        return self.page.locator(selector).input_value()

    def options(self, selector):
        return self.page.locator(selector+" option").evaluate_all("os=>os.map(o=>o.value)")

    def text(self, selector):
        return self.page.locator(selector).inner_text()

    def range(self, selector, key):
        locator = self.page.locator(selector)
        locator.focus()
        locator.press(key)

    def canvas(self):
        self.frame()
        return hashlib.sha256(self.page.locator("main canvas").evaluate("c=>c.toDataURL()").encode()).hexdigest()

    def menu(self):
        p = self.page
        with self.case("Pantalla completa, índice y salida"):
            self.go("11-3")
            self.click("#projector")
            assert p.locator("#projector").get_attribute("aria-pressed") == "true"
            self.click("#menu")
            self.click('#indexNav a[data-page="11-8"]')
            assert p.locator(".sp-lab").is_visible()
            self.click("#projector")
            assert p.locator("#projector").get_attribute("aria-pressed") == "false"
        with self.case("Índice móvil a 390 × 844, selección y cierre con Escape"):
            p.set_viewport_size({"width":390,"height":844})
            self.click("#menu")
            p.keyboard.press("Escape")
            assert p.locator("#menu").get_attribute("aria-expanded") == "false"
            self.click("#menu")
            self.click('#indexNav a[data-page="11-3"]')
            assert p.locator(".oc-lab").is_visible()
            assert p.locator("#menu").get_attribute("aria-expanded") == "false"
        p.set_viewport_size({"width":1366,"height":768})
        for key in SECTIONS:
            with self.case("Ruta directa y pestaña · "+key):
                self.go(key)
                assert self.page.locator("main h1").inner_text().strip()
                if key!="inicio":
                    assert self.page.locator(".modulewrap > *").count()>=1
                self.snapshot_links()

    def orbital(self):
        p=self.page
        self.go("11-3")
        action=lambda k:f'.oc-lab [data-action="{k}"]'
        self.click(action("reset"))
        initial = self.canvas()
        with self.case("Rueda sobre canvas y zona lateral permite desplazar el documento"):
            canvas=p.locator(".oc-lab canvas")
            canvas.scroll_into_view_if_needed()
            for locator in [canvas,p.locator(".oc-chart")]:
                locator.hover()
                prior=p.evaluate("scrollY")
                p.mouse.wheel(0,320)
                p.wait_for_function("y=>scrollY>y",arg=prior)
                p.evaluate("scrollTo(0,0)")
        with self.case("Rotación por arrastre y flechas; zoom por botones y teclado; reinicio exacto del dibujo"):
            canvas=p.locator("main canvas")
            canvas.scroll_into_view_if_needed()
            box=canvas.bounding_box()
            x,y=box["x"]+box["width"]*.42,box["y"]+box["height"]*.5
            p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+35,y+12,steps=5);p.mouse.up()
            assert self.canvas()!=initial,"arrastre sin cambio gráfico"
            for key in ["ArrowLeft","ArrowDown","ArrowUp","ArrowRight","-","+"]:
                prior=self.canvas()
                canvas.press(key)
                assert self.canvas()!=prior,key
            for k in ["more","less"]:
                prior=self.canvas();self.click(action(k));assert self.canvas()!=prior,k
            canvas.press("Home")
            assert self.canvas()==initial,"Inicio no restaura los mismos píxeles"
        with self.case("Cinco orbitales, selección inversa del nivel, distorsión, geometrías y signo"):
            for orbital in ["xy","yz","xz","z2","x2"]:
                btn=p.locator(f'[data-orb="{orbital}"]')
                btn.click();assert btn.get_attribute("aria-pressed")=="true",orbital
            level=p.locator('[data-level="xy"]')
            level.focus();level.press("Enter")
            assert p.locator('[data-orb="xy"]').get_attribute("aria-pressed")=="true"
            self.range(action("strain"),"End")
            assert self.val(action("strain"))=="6"
            self.select(action("coord"),"tet")
            self.range(action("axial"),"Home")
            self.select(action("occupation"),"-1")
            self.select(action("coord"),"free")
            assert p.locator("[data-level]").count()==1
            self.select(action("coord"),"oct")
        with self.case("Derivación de P, D y F; valor propio, tabla y matrices de 3, 5 y 7 filas"):
            p.locator(".oc-work summary").click()
            for term,n in [("P",3),("D",5),("F",7)]:
                self.select(action("term"),term)
                for step in range(4):
                    self.click(f'.oc-work [data-step="{step}"]')
                    assert self.text(".oc-stepbody").strip()
                    self.snapshot_links()
                    if step==2:assert p.locator(".oc-matrix tbody tr").count()==n
        with self.case("Predicción y revelación, regresar a la sección conserva orbital, giro y zoom"):
            self.select(action("term"),"D");self.select(action("coord"),"tet")
            self.click('[data-orb="z2"]');self.click(action("more"))
            p.locator("main canvas").press("ArrowRight")
            self.click(action("quiz"))
            assert p.locator(".oc-concealed").is_visible()
            self.click(action("reveal"))
            assert p.locator(".oc-plot").is_visible()
            image=self.canvas()
            self.go("11-6");self.go("11-3")
            assert self.val(action("coord"))=="tet"
            assert p.locator('[data-orb="z2"]').get_attribute("aria-pressed")=="true"
            assert self.canvas()==image
            self.click(action("reset"));assert self.canvas()==initial

    def spin(self):
        p=self.page
        self.go("11-1")
        with self.case("11-1 · nueve ocupaciones, niveles J, campo y predicción"):
            for ion in self.options("[data-ion]"):
                self.select("[data-ion]",ion)
                for j in self.options("[data-j]"):
                    self.select("[data-j]",j)
                    assert self.text("[data-metrics]").strip()
            for end in ["Home","End"]: self.range("[data-field]",end)
            self.click("[data-reveal]"); assert p.locator("[data-answer]").is_visible()
            self.click("[data-reset]"); assert not p.locator("[data-answer]").is_visible()
        self.go("11-2")
        with self.case("11-2 · simetrías, regímenes, escala interactiva, derivación y reinicio"):
            self.click(".esp-lab summary");self.snapshot_links()
            for key in ["sym","reg"]:
                for value in self.options(f"[data-{key}]"):
                    self.select(f"[data-{key}]",value)
                    assert self.text("[data-regtext]").strip()
            self.click('.esp-scale-band[data-reg-pick="2"]')
            assert self.val("[data-reg]")=="2"
            self.click("[data-reveal]")
            self.click("[data-reset]")
        self.go("11-6")
        with self.case("11-6 · extremos de orientación, controles de campo, tensor, triplete y pasos"):
            self.select("[data-mode]","g")
            for comparison in self.options("[data-compare]"):
                self.select("[data-compare]",comparison)
                for key in ["Home","End"]:self.range("[data-theta]",key)
                self.range("[data-phi]","Home")
                for key in ["ArrowUp","ArrowLeft","ArrowRight","ArrowDown"]:p.locator("[data-view]").press(key)
            self.select("[data-mode]","d")
            for end in ["End","Home"]: self.range("[data-ratio]",end)
            self.click(".esp-steps-drawer summary")
            for val in self.options("[data-step]"):
                self.select("[data-step]",val); self.snapshot_links()
                assert self.text("[data-der]").strip()
            self.click("[data-reveal]");self.click("[data-reset]")

    def cases(self):
        p=self.page
        ctrl=lambda x:f'[data-control="{x}"]'
        for section,main_selector in [("11-7","conf"),("11-7a","ion"),("11-7b","ion")]:
            self.go(section)
            with self.case(section+" · todos los casos, transiciones, parámetros y pistas"):
                for option in self.options(ctrl(main_selector)):
                    self.select(ctrl(main_selector),option)
                    if section=="11-7b":
                        for branch in self.options(ctrl("branch")):self.select(ctrl("branch"),branch)
                    for par in ["field","angle","dist"]:
                        if p.locator(ctrl(par)).count():
                            for end in ["End","Home"]:self.range(ctrl(par),end)
                    self.click('.c11-lab [data-action="reveal"]')
                    assert p.locator(".c11-result").is_visible()
                    self.snapshot_links()
                self.click('.c11-lab [data-action="reset"]')

    def spectra(self):
        p=self.page
        sp=lambda k:f'[data-sp="{k}"]'
        self.go("11-8")
        for sample in ["fe","mn"]:
            with self.case("11-8 · "+sample+" | selecciones, botones, medidas y espectro incógnita"):
                self.click(sp(sample))
                for branch in self.options(sp("branch")):self.select(sp("branch"),branch)
                for group in self.options(sp("nucleus")):self.select(sp("nucleus"),group)
                self.click(sp("fine"));self.click(sp("fine"))
                if sample=="mn":self.click(sp("hf"));self.click(sp("hf"))
                # Clic a través de la geometría de la barra, incluida su etiqueta SVG.
                target=p.locator('[data-pick="0"]')
                target.click(position={"x":2,"y":12})
                assert self.val(sp("branch"))=="0"
                for fig in ([19,20,21,23,24] if sample=="fe" else [19,20,22]):
                    self.click(sp("fig"+str(fig)))
                    assert p.locator(".sp-original img").evaluate("img=>img.decode().then(()=>img.naturalWidth>0)")
                    self.snapshot_links()
                self.click(sp("method"));assert self.text(".sp-notes").strip()
                self.click(sp("inverse")); assert p.locator(".sp-blind").count()
                self.select(sp("guess"),"hf" if sample=="mn" else "fine")
                self.click(sp("reveal")); assert "coincide" in self.text(".sp-question")
                self.click(sp("inverse"))
                assert p.locator(sp("branch")).is_visible()
        with self.case("Espectros · reinicio y estado al regresar"):
            self.click(sp("mn"));self.select(sp("nucleus"),"3")
            self.go("inicio");self.go("11-8");assert self.val(sp("nucleus"))=="3"
            self.click(sp("reset"));assert p.locator(sp("fe")).get_attribute("aria-pressed")=="true"

    def atlas(self):
        self.go("figuras")
        p=self.page
        with self.case("Atlas · 25 ampliaciones verificadas, cierre por teclado/botón y filtros"):
            for i in range(1,26):
                self.click(f'button[data-figure="{i}"]')
                assert p.locator("#dialogFigure").evaluate("img=>img.decode().then(()=>img.naturalWidth>0)")
                if i%2:self.click("#closeFigure")
                else:p.keyboard.press("Escape")
                assert not p.locator("#figureDialog").is_visible()
            self.snapshot_links()
            for opt in self.options("#filter"):
                self.select("#filter",opt);assert p.locator(".figitem").count()>=1
            self.select("#filter","todas");assert p.locator(".figitem").count()==25

    def reader(self):
        p=self.page
        for route in [s+"/lectura" for s in SECTIONS]+["problemas","cobertura"]:
            with self.case("Contenido y destinos de lectura · "+route):
                self.go(route)
                assert p.locator(".readwrap").inner_text().strip(),"lectura vacía"
                self.snapshot_links()
        with self.case("Enlaces internos encontrados en clase, matriz y atlas"):
            groups={}
            for url in self.links:
                if url.startswith("#") and "/" in url:
                    route,target=url[1:].split("/",1)
                    if target!="lectura":groups.setdefault(route,set()).add(target)
            missing=[]
            for route,items in sorted(groups.items()):
                self.go(route if route in ("cobertura","problemas") else route+"/lectura")
                ids=set(p.locator("main [id]").evaluate_all("es=>es.map(e=>e.id)"))
                missing+=sorted(f"{route}/{item}" for item in items-ids)
            assert not missing, f"{len(missing)} enlaces sin destino: "+", ".join(missing[:12])
        with self.case("13 problemas con ancla directa, pistas controlables y figura 11-25"):
            for i in range(1,14):
                self.go("problemas/problema-11-"+str(i))
                item=p.locator("#problema-11-"+str(i))
                assert item.is_visible(),str(i)
                for details in item.locator(".p11-hint").all():
                    toggle=details.locator("summary")
                    toggle.click()
                    assert details.evaluate("d=>d.open")
                    toggle.press("Space")
                    assert not details.evaluate("d=>d.open")
            self.go("problemas/fig-11-25")
            assert p.locator("#fig-11-25").is_visible()

    def local_assets(self):
        with self.case("Archivos locales de los vínculos recorridos"):
            missing=[]
            for link in self.links:
                parts=urlsplit(link)
                if link.startswith("#") or parts.scheme in ["http","https","mailto"]:continue
                path=ENTRY.parent / url2pathname(parts.path)
                if not path.is_file():missing.append(unquote(link))
            assert not missing,", ".join(missing[:8])


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chrome",help="Ruta al ejecutable de Chrome o Edge.")
    group=parser.add_mutually_exclusive_group()
    group.add_argument("--solo-modelos",action="store_true",help="Omite la comprobación de lectura y matriz.")
    group.add_argument("--solo-lectura",action="store_true",help="Examina el lector, los problemas y la matriz.")
    args=parser.parse_args()
    chrome=args.chrome or next((str(p) for p in (
        Path(os.getenv("PROGRAMFILES","/opt"))/"Google/Chrome/Application/chrome.exe",
        Path(os.getenv("PROGRAMFILES(X86)","/opt"))/"Microsoft/Edge/Application/msedge.exe",
        Path("/usr/bin/google-chrome"),Path("/usr/bin/chromium")) if p.is_file()),None)
    with sync_playwright() as driver:
        browser=driver.chromium.launch(executable_path=chrome,headless=True)
        page=browser.new_page(viewport={"width":1366,"height":768},reduced_motion="reduce")
        audit=Audit(page);page.goto(ENTRY.as_uri());audit.frame()
        steps=[] if args.solo_lectura else [audit.menu,audit.orbital,audit.spin,audit.cases,audit.spectra,audit.atlas]
        for step in steps+([] if args.solo_modelos else [audit.reader])+[audit.local_assets]:
            print(step.__name__,flush=True)
            with audit.case(step.__name__+" · ejecución"):step()
        version=browser.version
        browser.close()
    missing=sorted(audit.resources)
    if args.solo_modelos:
        missing=[r for r in missing if not r.endswith(("fuente/lectura.js","fuente/lectura.css"))]
    if missing:audit.results.append(("Recursos locales",False,", ".join(missing)))
    if audit.errors:audit.results.append(("Excepciones JavaScript",False,", ".join(dict.fromkeys(audit.errors))))
    output={"chrome":version,"viewport":[1366,768],"solo_modelos":args.solo_modelos,
            "vinculos_distintos":len(audit.links),"pruebas":[{"prueba":n,"superada":ok,"detalle":detail} for n,ok,detail in audit.results if not n.endswith("· ejecución") or not ok]}
    suffix="-modelos" if args.solo_modelos else "-lectura" if args.solo_lectura else ""
    (HERE/("resultados-navegador"+suffix+".json")).write_text(json.dumps(output,ensure_ascii=False,indent=2),encoding="utf-8")
    for name,ok,detail in audit.results:
        if not ok: print(ascii(name), ascii(detail[:500]))
    print("Chrome",version,"|",len(output["pruebas"]),"pruebas,",sum(not ok for _,ok,_ in audit.results),"fallidas")
    return int(any(not ok for _,ok,_ in audit.results))


if __name__=="__main__":
    raise SystemExit(main())
