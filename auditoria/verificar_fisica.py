"""Comprobación independiente en Chromium. Requiere numpy, scipy y playwright.

Ejecutar desde cualquier carpeta: python ruta/a/verificar_fisica.py.
Prueba los controles públicos que usa el docente y contrasta espectros con matrices.
"""
from pathlib import Path
import re

import numpy as np
from scipy.optimize import brentq
from playwright.sync_api import sync_playwright


AULA = Path(__file__).resolve().parents[1]
MU = 4.66864478e-5  # cm⁻¹/G, antes de multiplicar por g
MS = np.arange(-2.5, 3)
Z = np.diag(MS)
PLUS = np.diag(np.sqrt(8.75 - MS[:-1] * (MS[:-1] + 1)), -1)
SX = (PLUS + PLUS.T) / 2
SY = (PLUS - PLUS.T) / (2j)
I6 = np.eye(6)
Q4 = sum(np.linalg.matrix_power(op, 4) for op in (SX, SY, Z)).real
Q4 = (Q4 - np.trace(Q4) / 6 * I6) / 6
Q4 /= np.linalg.eigvalsh(Q4)[-1]


def referencia(campo, a, m_nuclear=None):
    """Convención de (11-79). Parte electrónica cúbica diagonalizada sin (11-82)."""
    zz = 2 * MU * campo
    niveles = np.linalg.eigvalsh(zz * Z + a * Q4)
    if m_nuclear is None:
        return niveles
    # Corrección hiperfina independiente por perturbación de S·I en la base Zeeman.
    ac = -0.008111
    k = int(m_nuclear + 2.5)
    producto = np.kron(Z, Z) + np.kron(SX, SX) + np.kron(SY, SY)
    for j, m in enumerate(MS):
        fila = 6 * j + k
        niveles[j] += ac * m * m_nuclear
        for estado, amplitud in enumerate(producto[fila]):
            jj = estado // 6
            if jj != j:
                niveles[j] += (ac * abs(amplitud)) ** 2 / (zz * (m - MS[jj]))
    return niveles


def campo_resonante(nu, a, j, m_nuclear=None):
    def error(b):
        w = referencia(b, a, m_nuclear)
        return w[j + 1] - w[j] - nu / 29.9792458

    return brentq(error, 2500, 8500)


def decimal(texto):
    valor = re.search(r'[−+-]?\d+(?:[,.]\d+)?', texto).group()
    return float(valor.replace('−', '-').replace(',', '.'))


def comprobar():
    with sync_playwright() as pw:
        navegador = pw.chromium.launch(channel="chrome", headless=True)
        p = navegador.new_page(viewport={"width": 1440, "height": 900})
        p.set_default_timeout(8000)
        base = (AULA / "index.html").as_uri()

        def abrir(seccion):
            p.goto(base + "#" + seccion)

        def rango(selector, valor):
            p.locator(selector).fill(str(valor))

        abrir("11-1")
        g_esperado = [4/5, 2/3, 2/5, None, 2, 3/2, 4/3, 5/4, 6/5]
        for n, esp in enumerate(g_esperado, 1):
            p.locator("[data-ion]").select_option(str(n))
            valor = p.locator("[data-metrics] strong").last.inner_text()
            assert ('Indefinido' in valor if esp is None else abs(decimal(valor)-esp) < 0.000051), (n, valor, esp)
        print("Landé: 9/9 fundamentales, incluida la singularidad J=0.")

        abrir("11-2")
        p.locator("[data-sym]").select_option("2")
        p.locator("[data-reveal]").click()
        assert "dxy" in p.locator("[data-answer]").inner_text()

        abrir("11-5")
        p.locator("[data-action=reset]").first.click()
        def leer_orb(orb):
            p.locator(f"[data-orb={orb}]").click()
            return decimal(p.locator(".oc-value strong").inner_text().split("·")[-1])
        def comprobar_orb(orb, espera):
            obs = leer_orb(orb)
            assert abs(obs - espera) < 0.00051, (orb, obs, espera)
        for orb, espera in (("xy",-.4),("xz",-.4),("yz",-.4),("z2",.6),("x2",.6)):
            comprobar_orb(orb, espera)
        rango("[data-action=strain]",-6)
        comprobar_orb("xy",-.616)
        comprobar_orb("xz",-.292)
        rango("[data-action=strain]",6)
        comprobar_orb("xy",-.184)
        comprobar_orb("xz",-.508)
        p.locator("[data-action=coord]").select_option("tet")
        comprobar_orb("z2",-.6*4/9)
        comprobar_orb("xy",.4*4/9)
        p.locator("[data-action=term]").select_option("P")
        p.locator("[data-action=coord]").select_option("oct")
        rango("[data-action=strain]",0)
        comprobar_orb("pz",0)
        comprobar_orb("px",0)
        p.locator("[data-action=term]").select_option("F")
        for orb,espera in (("A2",-1.2),("T2",-.2),("T1",.6)):
            comprobar_orb(orb,espera)
        p.locator("[data-action=occupation]").select_option("-1")
        comprobar_orb("T1",-.6)
        print("Campo cristalino: 17 comparaciones numéricas P/D/F, cambios de geometría, signo y ocupación.")

        abrir("11-6")
        p.locator("[data-compare]").select_option("obs")
        for ang, esperado in ((0,2.00327),(45,np.hypot(2.00327,2.03859)/np.sqrt(2)),(90,2.03859)):
            rango("[data-theta]",ang)
            val = p.locator("[data-spin-values] strong").nth(2).inner_text()
            assert abs(decimal(val)-esperado) < 0.000006, (ang,val)
        p.locator("[data-mode]").select_option("d")
        for ratio, espera in ((-4,16),(-2,4),(0,0)):
            rango("[data-ratio]",ratio)
            val = p.locator("[data-spin-values] strong").nth(2).inner_text()
            assert abs(decimal(val)-espera) < 0.001, (ratio,val)
        print("Acoplamiento espín–órbita: tensor axial en tres orientaciones y dependencia cuadrática de D.")

        abrir("11-7")
        for n, campo, term in ((4,1,'⁵E'),(4,3.8,'³T₁'),(5,1,'⁶A₁'),(5,3.8,'²T₂'),(3,1,'⁴A₂'),(8,3.8,'³A₂')):
            p.locator("[data-control=conf]").select_option(str(n))
            rango("[data-control=field]",campo)
            if p.locator(".c11-result").count()==0:
                p.locator(".c11-ask button").click()
            assert term in p.locator(".c11-result").inner_text(), (n,campo)
        abrir("11-7a")
        p.locator("[data-control=ion]").select_option("4")
        for theta,g in ((0,2.265),(90,2.065)):
            rango("[data-control=angle]",theta)
            text=p.locator(".c11-stat strong").last.inner_text().split("·")
            assert abs(decimal(text[0])-g)<1e-5 and abs(decimal(text[1])-9350/(13.99624555*g))<.051
        abrir("11-7b")
        p.locator("[data-control=ion]").select_option("2")
        for j,obj in ((0, (1-.1884*29.9792458/24)), (1, (1+.1884*29.9792458/24))):
            p.locator("[data-control=branch]").select_option(str(j))
            val=p.locator(".c11-stat strong").last.inner_text()
            assert abs(decimal(val)-obj)<.00051,(val,obj)
        print("D/F: seis ubicaciones de Tanabe–Sugano, dos orientaciones Ag²⁺, dos centros Cu³⁺.")

        abrir("11-8")
        p.locator("[data-sp=fe]").click()
        maxerr = 0
        for muestra,nu,a in (("fe",19.445,.02038),("mn",9.3,.001901)):
            p.locator(f"[data-sp={muestra}]").click()
            grupos = [None] if muestra=="fe" else MS
            for n,mi in enumerate(grupos):
                if mi is not None:
                    p.locator("[data-sp=nucleus]").select_option(str(n))
                for j in range(5):
                    p.locator("[data-sp=branch]").select_option(str(j))
                    obs = 1000 * decimal(p.locator(".sp-result strong").inner_text())
                    esperado = campo_resonante(nu,a,j,mi)
                    maxerr=max(maxerr,abs(esperado-obs))
                    assert abs(esperado-obs)<.051,(muestra,mi,j,obs,esperado)
        print(f"Figuras 11-20 a 11-22: 35 campos de resonancia; mayor error de lectura {maxerr:.4f} G (redondeo a 0,1 G).")
        print(f"Chromium {navegador.version}; todos los controles numéricos pasaron.")
        navegador.close()


if __name__ == "__main__":
    comprobar()
