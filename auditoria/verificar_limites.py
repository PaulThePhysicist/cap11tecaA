"""Regresión numérica independiente sobre la página local (Chrome, Playwright, NumPy)."""
import re
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT / "index.html").as_uri()


def number(text):
    match = re.search(r"[+−-]?\d+(?:[,.]\d+)?", text)
    return float(match[0].replace("−", "-").replace(",", "."))


def multipletes(page):
    page.goto(URL + "#11-1")
    configs = ((.5, 2), (1, 3), (1.5, 3), (2, 2), (2.5, 0),
               (2, 2), (1.5, 3), (1, 3), (.5, 2))
    count = 0
    for n, (s, l) in enumerate(configs, 1):
        page.locator("[data-ion]").select_option(str(n))
        for j in np.arange(abs(l-s), l+s+1, 1):
            page.locator("[data-j]").select_option(f"{j:g}")
            value = page.locator("[data-metrics] strong").last.inner_text()
            if j == 0:
                assert "Indefinido" in value
            else:
                # Proyección de L + 2S sobre J, forma equivalente a 11-2.
                expected = (3 + (s*(s+1)-l*(l+1))/(j*(j+1))) / 2
                assert abs(number(value)-expected) < .000051, (n, j, value, expected)
            count += 1
    return count


def matrices(page):
    page.goto(URL + "#11-5")
    page.locator(".oc-work summary").click()
    page.locator("[data-step='2']").click()
    count, worst = 0, 0
    for term, orbs in [
        ("P", {"px": 1, "py": 1, "pz": 1}),
        ("D", {"xy": 1, "xz": 1, "yz": 1, "z2": 1, "x2": 1}),
        ("F", {"A2": 1, "T2": 3, "T1": 3}),
    ]:
        page.locator("[data-action=term]").select_option(term)
        for coord in ["free", "oct", "tet"]:
            page.locator("[data-action=coord]").select_option(coord)
            values = [0] if term == "F" or coord == "free" else (
                [-6, 0, 6] if coord == "oct" else [-36, 0, 36])
            for val in values:
                slider = page.locator(".oc-slider input")
                if slider.count():
                    slider.fill(str(val))
                for occupation in ([1] if term == "P" else [1, -1]):
                    if term != "P":
                        page.locator("[data-action=occupation]").select_option(str(occupation))
                    cells = page.locator(".oc-matrix tbody tr").evaluate_all(
                        "rows => rows.map(r => [...r.querySelectorAll('td')].map(c => c.textContent))")
                    matrix = np.array([[number(n) for n in row] for row in cells])
                    assert np.allclose(matrix, matrix.T) and abs(np.trace(matrix)) <= .0031
                    reported = []
                    for orbital, multiplicity in orbs.items():
                        page.locator(f"[data-orb={orbital}]").click()
                        text = page.locator(".oc-value strong").inner_text().split("·")[-1]
                        reported.extend([number(text)] * multiplicity)
                    error = np.max(np.abs(np.linalg.eigvalsh(matrix)-np.sort(reported)))
                    assert error < .0016, (term, coord, val, occupation, error)
                    count += 1
                    worst = max(worst, error)
    return count, worst


def transiciones_f(page):
    page.goto(URL + "#11-7b")
    count = 0
    for case, spin in enumerate([1, 1, 1, 1, 1.5, 1.5, 1.5]):
        page.locator("[data-control=ion]").select_option(str(case))
        branches = [(m, m+1, 1) for m in np.arange(-spin, spin)]
        if case in (0, 1):
            branches.append((-1, 1, 2))
        if case == 5:
            branches.append((-1.5, 1.5, 1))
        slider = page.locator("[data-control=dist]")
        for d in ([-.42, 0, .42] if slider.count() else [0]):
            if slider.count():
                slider.fill(str(d))
            for i,(start,end,photons) in enumerate(branches):
                page.locator("[data-control=branch]").select_option(str(i))
                h = number(page.locator(".c11-stat strong").last.inner_text())
                # Reconstituir por separado W/hν para los dos niveles.
                e1 = h*start + d*(start**2-spin*(spin+1)/3)
                e2 = h*end + d*(end**2-spin*(spin+1)/3)
                assert abs(e2-e1-photons) < .0016, (case, d, i, h)
                count += 1
    return count


def intensidad(page):
    page.goto(URL + "#11-8")
    page.locator("[data-sp=fe]").click()
    fields = []
    for j in range(5):
        page.locator("[data-sp=branch]").select_option(str(j))
        result = page.locator(".sp-result").inner_text()
        fields.append((number(result), int(result.split()[-1])))
    expected = [8, 5, 9, 5, 8]
    assert [w for _, w in sorted(fields)] == expected, fields
    page.locator("[data-sp=fine]").click()
    collapsed = []
    for j in range(5):
        page.locator("[data-sp=branch]").select_option(str(j))
        collapsed.append(number(page.locator(".sp-result strong").inner_text()))
    assert len(set(collapsed)) == 1
    page.locator("[data-sp=mn]").click()
    pairs = []
    page.locator("[data-sp=nucleus]").select_option("4")
    for j in range(5):
        page.locator("[data-sp=branch]").select_option(str(j))
        pairs.append(1000*number(page.locator(".sp-result strong").inner_text()))
    differences = np.diff(sorted(pairs))
    assert np.sum(differences < 2) == 2, differences
    return fields, collapsed[0], differences


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        print("Multipletes J contrastados:", multipletes(page))
        n, error = matrices(page)
        print(f"Matrices contrastadas con sus niveles: {n}. Error máximo de redondeo {error:.6f} U.")
        print("Transiciones F y sus cuantos comprobados:", transiciones_f(page))
        fields, center, spacings = intensidad(page)
        print("Fe por campo y peso:", sorted(fields), "; con a′ = 0:", center, "kG.")
        print("Mn, separaciones entre líneas del quinto grupo:", spacings.round(2), "G.")
        print("Chrome", browser.version)
        browser.close()


if __name__ == "__main__":
    main()
