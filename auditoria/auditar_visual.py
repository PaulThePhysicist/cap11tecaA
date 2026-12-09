"""Auditoria visual automatizada para modo cockpit de proyeccion (1366x768 y 1920x1080)."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
URL = (WEB / "index.html").as_uri()
OUT_ROOT = Path(
    r"C:\Users\PaulM\.gemini\antigravity\brain\3ab13be0-f776-4577-98b2-b67fa9ba2309\scratch"
)
ROUTES = [
    "inicio",
    "11-1",
    "11-2",
    "11-3",
    "11-4",
    "11-5",
    "11-6",
    "11-7",
    "11-7a",
    "11-7b",
    "11-8",
    "problemas",
]
ROUTES_3D = {"inicio", "11-1", "11-2", "11-3", "11-4", "11-5", "11-6", "11-7", "11-7a", "11-7b", "11-8"}

METRICS_JS = r"""
() => {
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const main = document.querySelector('main') || document.body;
  const topbar = document.querySelector('.topbar');
  const mergedCockpit = document.body.classList.contains('projecting') && document.body.classList.contains('cockpit-view') && vw >= 650;
  const topBottom = (topbar && !mergedCockpit) ? Math.max(0, topbar.getBoundingClientRect().bottom) : 0;
  const usableArea = Math.max(1, vw * Math.max(1, vh - topBottom));

  function isVisible(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('hidden')) return false;
      const st = getComputedStyle(cur);
      if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) return false;
      if (cur.tagName === 'DETAILS' && !cur.open) {
        // Solo el summary hijo directo permanece visible cuando DETAILS esta cerrado
        return false;
      }
      if (cur.tagName === 'DIALOG' && !cur.open) return false;
      cur = cur.parentElement;
    }
    return true;
  }

  function isTextNodeVisibleInViewport(node) {
    const parent = node.parentElement;
    if (!parent) return false;
    if (parent.closest('svg, dialog:not([open]), [hidden], script, style')) return false;
    // Manejar details cerrados: solo permitir summary directo
    let det = parent.closest('details');
    while (det) {
      if (!det.open) {
        const sum = parent.closest('summary');
        if (!sum || sum.parentElement !== det) return false;
      }
      det = det.parentElement ? det.parentElement.closest('details') : null;
    }
    let cur = parent;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('hidden')) return false;
      const st = getComputedStyle(cur);
      if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) return false;
      cur = cur.parentElement;
    }
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (!rect || rect.width < 1 || rect.height < 1) return false;
    if (rect.bottom <= topBottom || rect.top >= vh || rect.right <= 0 || rect.left >= vw) return false;
    return true;
  }

  let wordList = [];
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  let tn;
  while ((tn = walker.nextNode())) {
    const raw = (tn.nodeValue || '').trim();
    if (!raw) continue;
    if (!isTextNodeVisibleInViewport(tn)) continue;
    const words = raw.split(/\s+/).filter(w => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/.test(w));
    wordList.push(...words);
  }

  // Contar palabras en parrafos visibles de narrativa
  let paraWords = 0;
  let longParagraphs = [];
  for (const p of main.querySelectorAll('p')) {
    if (!p.closest('details:not([open]), dialog:not([open])')) {
      const st = getComputedStyle(p);
      const r = p.getBoundingClientRect();
      if (st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.top < vh && r.bottom > topBottom) {
        const wc = (p.innerText || '').trim().split(/\s+/).filter(w => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/.test(w)).length;
        paraWords += wc;
        if (wc > 18) longParagraphs.push({ words: wc, snippet: (p.innerText || '').trim().slice(0, 70) });
      }
    }
  }

  // Cabeceras y subtitulos visibles en main
  let headers = [];
  for (const h of main.querySelectorAll('h1, h2, h3, .unitmeta, .sectionlead, .esp-prompt')) {
    if (h.closest('details:not([open]), dialog:not([open])')) continue;
    const st = getComputedStyle(h);
    const r = h.getBoundingClientRect();
    if (st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.top < vh && r.bottom > topBottom) {
      headers.push(h.tagName.toLowerCase() + (h.className ? '.' + String(h.className).trim().replace(/\s+/g, '.') : ''));
    }
  }

  // Area visual: canvas 3D + SVG de datos visibles en primer pantallazo
  let visualBoxes = [];
  let canvases = [];
  for (const cv of main.querySelectorAll('canvas')) {
    const r = cv.getBoundingClientRect();
    const st = getComputedStyle(cv);
    if (st.display === 'none' || st.visibility === 'hidden' || r.width < 40 || r.height < 40) continue;
    const ix0 = Math.max(0, r.left), ix1 = Math.min(vw, r.right);
    const iy0 = Math.max(topBottom, r.top), iy1 = Math.min(vh, r.bottom);
    const visArea = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
    const fullyAboveFold = r.top >= topBottom - 2 && r.bottom <= vh + 2;
    const partiallyVisible = visArea > 1000;
    canvases.push({
      w: Math.round(r.width),
      h: Math.round(r.height),
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      fullyAboveFold,
      partiallyVisible,
      visArea: Math.round(visArea)
    });
    if (visArea > 0) visualBoxes.push([ix0, iy0, ix1, iy1]);
  }

  for (const sv of main.querySelectorAll('svg')) {
    if (sv.closest('details:not([open]), dialog:not([open])')) continue;
    const r = sv.getBoundingClientRect();
    const st = getComputedStyle(sv);
    if (st.display === 'none' || st.visibility === 'hidden') continue;
    if (r.width < 110 || r.height < 65) continue;
    const ix0 = Math.max(0, r.left), ix1 = Math.min(vw, r.right);
    const iy0 = Math.max(topBottom, r.top), iy1 = Math.min(vh, r.bottom);
    const visArea = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
    if (visArea > 1500) visualBoxes.push([ix0, iy0, ix1, iy1]);
  }

  // Area aproximada de visualizacion (sin superposicion doble si hubiera)
  let totalVisualArea = 0;
  for (const [x0, y0, x1, y1] of visualBoxes) {
    totalVisualArea += (x1 - x0) * (y1 - y0);
  }
  const ratioScreenPct = Math.min(100, (totalVisualArea / usableArea) * 100);
  const mainRect = main.getBoundingClientRect();
  const mainArea = Math.max(1, Math.min(vw, mainRect.width) * Math.max(1, Math.min(vh, mainRect.bottom) - Math.max(topBottom, mainRect.top)));
  const ratioMainPct = Math.min(100, (totalVisualArea / mainArea) * 100);

  return {
    vw,
    vh,
    topBottom: Math.round(topBottom),
    overflow_x: document.documentElement.scrollWidth - vw,
    scroll_height: document.documentElement.scrollHeight,
    palabras_viewport: wordList.length,
    palabras_parrafos: paraWords,
    parrafos_largos: longParagraphs,
    cabeceras_visibles: headers,
    canvases,
    canvas3d_visible_sin_scroll: canvases.some(c => c.fullyAboveFold && c.w >= 140 && c.h >= 140),
    ratio_visual_pct: Math.round(ratioScreenPct * 10) / 10,
    ratio_main_pct: Math.round(ratioMainPct * 10) / 10,
  };
}
"""


def run_audit(tag: str) -> dict:
    shot_dir = OUT_ROOT / f"audit_{tag}"
    shot_dir.mkdir(parents=True, exist_ok=True)
    report: dict = {"etiqueta": tag, "viewports": {}}

    chrome = Path(os.environ["ProgramFiles"]) / "Google/Chrome/Application/chrome.exe"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=str(chrome), headless=True)
        for width, height in [(1366, 768), (1920, 1080)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            page.set_default_timeout(7000)
            errors: list[str] = []
            page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
            page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

            page.goto(URL)
            page.locator("#projector").click()
            page.wait_for_timeout(120)

            rows = {}
            for route in ROUTES:
                page.goto(f"{URL}#{route}")
                page.locator("main h1, main .cockpit-title, main .p11-wrap").first.wait_for()
                page.wait_for_timeout(180)

                shot_path = shot_dir / f"{width}_{route}.png"
                page.screenshot(path=shot_path, animations="disabled")

                metrics = page.evaluate(METRICS_JS)
                metrics["has_3d_req"] = route in ROUTES_3D
                rows[route] = metrics

            report["viewports"][f"{width}x{height}"] = {
                "routes": rows,
                "errores": errors,
            }
            page.close()
        browser.close()

    out_json = OUT_ROOT / f"metricas_{tag}.json"
    out_json.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--etiqueta", default="antes")
    args = parser.parse_args()
    rep = run_audit(args.etiqueta)

    vp = rep["viewports"]["1366x768"]["routes"]
    print(f"=== Auditoria visual [{args.etiqueta}] (1366x768 projecting) ===")
    for r, m in vp.items():
        c3d = "OK" if (not m["has_3d_req"] or m["canvas3d_visible_sin_scroll"]) else "NO-FOLD"
        print(
            f"  {r:10s} | words={m['palabras_viewport']:3d} | p_words={m['palabras_parrafos']:3d} | "
            f"longP={len(m['parrafos_largos'])} | headers={len(m['cabeceras_visibles'])} | "
            f"vis={m['ratio_visual_pct']:5.1f}% (main {m['ratio_main_pct']:5.1f}%) | "
            f"3D={c3d:7s} | ovX={m['overflow_x']} | scrollH={m['scroll_height']}"
        )
    print("Errores 1366:", rep["viewports"]["1366x768"]["errores"])
    ov1920 = {r: m["overflow_x"] for r, m in rep["viewports"]["1920x1080"]["routes"].items() if m["overflow_x"] != 0}
    print("Overflow 1920:", ov1920)
    print("JSON:", OUT_ROOT / f"metricas_{args.etiqueta}.json")


if __name__ == "__main__":
    main()
