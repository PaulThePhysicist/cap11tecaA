"""Renderiza las 55 páginas impresas para el cotejo proyectado, desde el original local."""
from pathlib import Path
import fitz
from PIL import Image

aula = Path(__file__).resolve().parents[1]
original = aula.parent / "capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf"
destino = aula / "folios"
destino.mkdir(exist_ok=True)
with fitz.open(original) as documento:
    assert len(documento) == 55
    for indice, pagina in enumerate(documento, 258):
        pix = pagina.get_pixmap(matrix=fitz.Matrix(3.6, 3.6), colorspace=fitz.csGRAY, alpha=False)
        hoja = Image.frombytes("L", (pix.width, pix.height), pix.samples)
        hoja.save(destino / f"{indice}.webp", quality=88, method=4)

