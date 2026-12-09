# Registro Consolidado de Auditorías · Atlas ESR (Capítulo 11)

Este documento consolida la verificación técnica, física y didáctica de la aplicación web [index.html](../index.html) para el **Capítulo 11 de Wertz y Bolton** (*Iones de metales de transición I*), incluyendo la fase inicial de integración y la evolución hacia escenas 3D WebGL (Three.js offline), reducción de texto en proyección (Opción A) y Modo Pizarra en problemas.

---

## 1. Suite de Verificación Automatizada (Estado Final tras las últimas ediciones)

Ejecutada desde `Ovidio/` tras el cierre de la última ronda Red-Team:

| Auditoría / Script | Alcance | Resultado | Evidencia |
|---|---|---|---|
| `verificar_fisica.py` | 9 factores de Landé ($J=0$ incluido), 17 comparaciones P/D/F, tensor $g$ axial y $D$, 6 ubicaciones Tanabe–Sugano, Ag²⁺, Cu³⁺, 35 campos de resonancia Fe³⁺/Mn²⁺ | **Aprobado** (residuo máx. 0,0496 G en redondeo a 0,1 G) | [revision-fisica.md](revision-fisica.md) |
| `verificar_limites.py` | 29 multipletes $J$, 27 matrices contrastadas (error máx. 0,001 U), 46 transiciones $F$, pesos y campos Fe/Mn | **Aprobado** | Salida directa `verificar_limites.py` |
| `verificar_proyeccion.py` | Modo Proyectar en `1366×768` y `1920×1080` sobre las 12 vistas principales | **Aprobado** (`pageOverflow: 0`, `errores: []`) | Capturas `proyeccion-1366.webp`, `proyeccion-1920.webp` |
| `probar_navegador.py` | Navegación completa, canvas 3D WebGL (rotación, zoom, scroll libre, reinicio bit a bit), predicción/revelación, espectro incógnita, atlas (25 figuras), lector completo (739 fórmulas, 235 ubicaciones), 13 problemas y recursos locales | **Aprobado** (**44 / 44 pruebas**, 0 fallidas en Chrome `157.0.8103.79`) | [resultados-navegador.json](resultados-navegador.json) |
| `auditar_visual.py --etiqueta final` | Presupuesto de palabras, `p_words`, cabeceras, dominio visual (`ratio_visual_pct` / `ratio_main_pct`), `3D=OK` sin scroll, desborde horizontal y altura total en `1366×768` y `1920×1080` | **Aprobado** (`30–45` palabras en `inicio` y `11-1..11-8`, `p_words=0`, `scrollH=768`/`1080`, `ovX=0`, `errores: []`) | Salida `auditar_visual.py --etiqueta final` |
| Verificación puntual 3D `orbital.js` (`#11-3` Tetraedro `Axial=+36`) | Reconstrucción WebGL al alternar `3d¹/3d⁶` ↔ `3d⁴/3d⁹` y `D` → `F` en Chromium headless | **Aprobado** (`TET_ZSCALE_OCCUPATION_VERIFIED: len_e=122348, len_h=123365, len_f=127951, changed=True`) | Ejecución Chromium headless (`task-895`) |
| Suite de Problemas (`verify_problemas.py` vía KiroCrew) | Modo Lista completa vs. Modo Pizarra (1 a la vez), navegación `←`/`→`, indicador no cromático, pistas cerradas por defecto, 0 overflow en `1366×768`, `1920×1080` y `390×844` | **Aprobado** (`ALL_PROBLEMAS_CHECKS_PASSED`, `16 / 16` en `--solo-lectura`) | [resultados-navegador-lectura.json](resultados-navegador-lectura.json) |

---

## 2. Fase Inicial — Integración Base y Primer Ciclo Red-Team

1. **Compilación de lector y cobertura:** Corregido el preprocesamiento KaTeX en [generar_lectura.py](../fuente/generar_lectura.py) y el ancla de `11-1` e `Iones 3d⁴` en [terminar_lectura.py](../fuente/terminar_lectura.py), generando [lectura.js](../fuente/lectura.js) (**739 fórmulas**, 0 errores) y [cobertura.md](../fuente/cobertura.md) (**235 ubicaciones**).
2. **Correcciones de interacción y rigor:** Partición disjunta de barras `sp-hit` en `⁵⁵Mn²⁺` ([espectros.js](../espectros.js)), justificación de perturbación hiperfina de 2.º orden ($|A|/(g\mu_B H) \approx 0{,}026 \ll 1$) y distinción de $g_{\text{ef},\perp} = 5{,}993$, normalización de `eg`, adaptación de explicaciones a `3d⁴/3d⁹` en [orbital.js](../orbital.js), corrección terminológica en [espin.js](../espin.js) y precisión de `C/B` y unidades $U$ en [casos.js](../casos.js).

---

## 3. Fase WebGL 3D, Opción A y Loop Adversarial Red-Team Multi-MCP

### Arquitectura implementada
- **Motor 3D offline:** Empaquetado IIFE local [three.bundle.js](../vendor/three.bundle.js) (`551,4 KB`, compatible con `file://`) y módulo [motor3d.js](../motor3d.js) (`WebGLRenderer` con `preserveDrawingBuffer: true`, recuperación automática en `webglcontextrestored`, poda de contextos desconectados y scroll de rueda libre).
- **3D en todo el capítulo:** Portada y `11-3`–`11-5` ([orbital.js](../orbital.js)), acoplamiento $\mathbf{L}+\mathbf{S}=\mathbf{J}$ en `11-1`, simetrías y extinción en `11-2`, elipsoide del tensor $\mathbf{g}$ en `11-6` ([espin.js](../espin.js)), entornos locales en `11-7a`/`11-7b` ([casos.js](../casos.js)), y sitios $\text{Fe}^{3+}$ (octaédrico vs. vacante $\text{O}^{2-}$) / $^{55}\text{Mn}^{2+}$ en `11-8` ([espectros.js](../espectros.js)).
- **Opción A y Pizarra:** Pestaña secundaria discreta *«Derivación y texto de apoyo»* ([aula.js](../aula.js)), compresión de encabezados bajo `body.projecting` ([aula.css](../aula.css)) y **Modo Pizarra** en [problemas.js](../problemas.js) / [problemas.css](../problemas.css) (implementado con **Amazon Kiro / KiroCrew**).

### Ronda 1 — Hallazgos de los Subagentes Red-Team y Correcciones

| Revisor (MCP) | Severidad | Archivo | Hallazgo | Corrección y Evidencia |
|---|---|---|---|---|
| **Claude Pro** (`redteam-fisica`) | Alto | `espin.js` | En `11-2` (*Simetría inferior*), el 3D alejaba $\pm x$ (`xyScale = 1.12`) mientras el diagrama invertía `d(xz)` sobre `d(yz)`. | Corregido orden en `symmetries[3]` (`d(xz)` en `0.68` por debajo de `d(yz)` en `0.50`) y nota sobre mezcla $D_{2h}$. |
| **Claude Pro** | Alto | `casos.js` | En `11-7a` (`3d⁴`), el orbital 3D permanecía fijo en $d_{z^2}$ al invertir $\alpha_t < 0$. | Conmutación dinámica $d_{z^2}$ / $d_{x^2-y^2}$ / etiqueta `'Doblete Eg'` en `axial === 0`, oculto hasta revelar. |
| **Claude Pro** | Alto | `casos.js` | En `11-7b` (`Cu³⁺ · Al₂O₃`), se deformaba tetragonamente `[001]` un sitio trigonal `[111]`. | Implementada deformación trigonal real `addTrigonalOct()` sobre la diagonal `[111]` alineada con `H ∥ [111]`. |
| **Claude Pro** | Alto / Medio | `espectros.js` | En `11-8`, al elegir sitio tetragonal con vacante $\text{O}^{2-}$, `Fe³⁺` seguía en `(0,0,0)`, la flecha `H∥[001]` atravesaba el ligando superior y no advertía que la gráfica simulaba $O_h$. | Relajación axial de `Fe³⁺` (`z = 0.14`), flecha desplazada a `x = -1.52`, aclaración explícita en cabecera 3D y color azul `#6ec6ed` alineado en leyenda de `I`. |
| **Claude Pro** | Medio | `motor3d.js`, `orbital.js` | Faldas nodales en $d_{z^2}$ / $T_1$, costura en $\phi=0$ y popping por `transparent: true` con `depthWrite: true`. | Nuevo `buildLobeMeshData()` con mallas `+`/`−` separadas cerrando en $r=0$, materiales opacos para lóbulos, `depthWrite: false` + `renderOrder` en translúcidos/líneas y ancho dinámico de etiquetas (`measureText`). Verificado en captura Chrome `04_11_3_dz2.png`. |
| **Claude Pro** | Medio / Bajo | `espin.js`, `orbital.js` | Anillo/texto de precesión con $H_0=0$ o $J=0$ en `11-1`; saturación del elipsoide $g$ y z-fighting en `11-6`; `VO²⁺` en tabla de ion libre; tetraedro estático y límites de alto espín en `orbital.js`. | Suprimido anillo/texto de precesión sin $H_0$ o $J=0$, retirado `VO²⁺`, escala $\times 10$ sin saturación hasta `-4 %` ni anillo duplicado, distorsión visual en tetraedro y advertencias de alto espín/huecos. |
| **Codex** (`redteam-didactica`) | Alto | `casos.js`, `espectros.js`, `orbital.js` | Spoilers antes de revelar (orbital 3D y simetría visibles en `casos.js`, pregunta incógnita adelantando el rasgo en `espectros.js`), y falta de `aria-expanded` en revelar/comprobar. | Orbitales y simetrías ocultos hasta pulsar Revelar en `11-7a`/`11-7b`, pregunta neutra en `espectros.js`, botón `"Modo predicción"` con `aria-pressed`, `aria-expanded` dinámico y `aria-pressed` en niveles SVG. |
| **Codex** | Medio | `aula.css`, `problemas.js/css`, `espectros.js`, `casos.js` | `.sectionlead` y `.tabs` altos en `1366×768`; falta de flechas `←`/`→` e indicador no cromático en Pizarra; barras `sp-hit` sin teclado; foco perdido en reset de `casos.js`. | Ocultado `.sectionlead` y compactadas `.tabs` y `.p11-toolbar` bajo `body.projecting`; añadidos atajos `ArrowLeft`/`ArrowRight` e indicador `✓` + borde en Pizarra; `tabindex="0"` + `Enter`/`Space` en `.sp-hit`; foco en reset de `casos.js`. |

### Ronda 2 — Cierre y Consenso de Aprobación
- **Inspección visual en Chrome (`1366×768`):** Capturadas y revisadas `01_inicio.png`, `02_11_1_proj.png`, `04_11_3_dz2.png`, `05_11_6_proj.png`, `06_11_7a_proj.png`, `07b_11_8_3d.png` y `08_problemas_proj.png` confirmando ausencia de faldas nodales, oclusión correcta, cero desbordes y etiquetas legibles.
- **Re-auditoría `redteam-fisica` (Claude Pro):** **APROBADO — Listón superado** (0 Críticos, 0 Altos, 0 Medios abiertos; sin regresiones). *(Observación menor de UI sin impacto en física: en `11-1`, el sufijo `' · fundamental'` del `<select>` no se repinta al pulsar revelar hasta cambiar de ion).*
- **Re-auditoría `redteam-didactica` (Codex / ChatGPT Pro):** **APROBADO — Listón superado** (0 Críticos, 0 Altos, 0 Medios abiertos; todas las mejoras de proyección, flujo de predicción y accesibilidad verificadas).

---

## 4. Fase 2 — Evolución Visual a Cockpit de Proyección y Loop Adversarial Multi-MCP (Rondas 1–3)

### Rediseño orientado a docencia visual (*«el profesor habla, la pantalla muestra y reacciona»*)
- **Cockpit unificado sin scroll (`aula.js` / `aula.css`):** Sustitución de doble cabecera por barra única `.cockpit-bar` (en `>=650px`), ocultamiento de párrafos narrativos iniciales (`p_words = 0`), traslado de matrices, derivaciones, límites y tablas a cajones `<details>` colapsables bajo demanda y altimetría responsiva con `dvh` para ajustarse exactamente a `768 px` (`1366×768`) y `1080 px` (`1920×1080`).
- **Potenciación visual e interactiva:** Animación opt-in **▶ Rotar** (`inicio`) y **▶ Precesión** (`11-1`), escala logarítmica interactiva `10¹–10⁵ cm⁻¹` (`11-2`), enfoques `V(r)`/`Ô_k`/`H/U` y tags de dominio (`11-3`–`11-5`), superficie axial 3D del tensor **D** (`Mₛ=±1` en eje `z` y `Mₛ=0` en plano `xy`) en `11-6`, vista cockpit de **3 paneles simultáneos** en `11-8` (`Niveles` + `Espectro σ fijo` + `3D` siempre sobre el pliegue) y **Modo pizarra automático** en `#problemas` bajo `body.projecting` (implementado por `builder-kirocrew`).

### Métricas Antes vs. Después (`auditar_visual.py`, `body.projecting`)

| Ruta | Palabras `1366` (Antes → Final) | Párrafos `p_words` (Antes → Final) | Cabeceras `1366` (Antes → Final) | Dominio Visual `1366` (Antes → Final) | Dominio Main `1920` (Antes → Final) | 3D sin scroll (Antes → Final) | Scroll `1366` / `1920` Final (`ovX=0`) |
|---|---:|---:|---:|---:|---:|:---:|:---:|
| `inicio` | 83 → 45 | 41 → 0 | 5 → 5 | 35.4% → 38.3% | 29.3% → 43.0% | ✓ → ✓ | 768 / 1080 |
| `11-1` | 70 → 44 | 19 → 0 | 4 → 1 | 36.4% → 54.0% | 28.5% → 61.7% | ✓ → ✓ | 768 / 1080 |
| `11-2` | 98 → 30 | 41 → 0 | 4 → 1 | 34.7% → 57.9% | 27.5% → 64.4% | ✓ → ✓ | 768 / 1080 |
| `11-3` | 62 → 40 | 14 → 0 | 4 → 1 | 45.4% → 66.4% | 31.6% → 72.7% | ✓ → ✓ | 768 / 1080 |
| `11-4` | 62 → 41 | 14 → 0 | 4 → 1 | 45.4% → 66.4% | 31.6% → 72.7% | ✓ → ✓ | 768 / 1080 |
| `11-5` | 65 → 43 | 14 → 0 | 4 → 1 | 45.4% → 66.4% | 31.6% → 72.7% | ✓ → ✓ | 768 / 1080 |
| `11-6` | 83 → 45 | 25 → 0 | 4 → 1 | 41.4% → 54.4% | 32.0% → 62.0% | ✓ → ✓ | 768 / 1080 |
| `11-7` | 64 → 34 | 12 → 0 | 3 → 1 | 28.2% → 65.7% | 23.3% → 72.3% | ✓ → ✓ | 768 / 1080 |
| `11-7a` | 102 → 38 | 26 → 0 | 3 → 1 | 23.3% → 58.9% | 18.5% → 72.8% | ✓ → ✓ | 768 / 1080 |
| `11-7b` | 96 → 39 | 17 → 0 | 3 → 1 | 29.2% → 65.9% | 23.9% → 71.9% | ✓ → ✓ | 768 / 1080 |
| `11-8` | 54 → 44 | 7 → 0 | 3 → 1 | 39.6% → 70.5% | 32.7% → 75.4% | ✕ → ✓ | 768 / 1080 |
| `problemas` | 77 → 52 | 0 → 18 *(enunciado)* | 2 → 1 | N/A | N/A | N/A | 768 / 1080 |

### Bitácora del Loop Adversarial Red-Team (Fase 2)

1. **Ronda 1 (`redteam-visual-codex` con `Codex gpt-6-luna` + `redteam-fisica-claude` con `Claude Pro sonnet`):**
   - **Codex Visual (3 Críticos, 5 Altos, 3 Medios — RECHAZADO):** Detectó overlays 3D despegados en `casos.css`, bajo contraste en la escala `11-2`, exceso sobre el presupuesto de 45 palabras, doble cabecera en proyección, `scrollH > 768`, solapamiento `▶ Precesión` / `L`/`S` en `11-1`, colisión `H`/`z` en `11-7a` y recorte de `"50"` en `11-7`.
   - **Claude Física (0 Críticos, 4 Altos, 4 Medios, 3 Bajos — RECHAZADO):** Detectó escala lineal/solapada en `11-2` (y rango `4d` `Δ_cr > V_ee`), riesgo de signo inverso en elipsoide modo `D` de `11-6`, ausencia de aviso `Solo Oₕ (tet. g⊥≈6)` en `11-8`, `zScale` incorrecto en término `F` (`orbital.js`), etiquetas `C/B fijo` / `3:4:3` / `H∥[111]` en `11-7`/`11-7b` y falta de marcas cada `1000 G` en `Mn²⁺`.
   - **Remediación:** Todos los hallazgos de Ronda 1 fueron corregidos en `aula.js/css`, `orbital.js/css`, `espin.js/css`, `casos.js/css`, `espectros.js/css` y `problemas.js/css`.
2. **Ronda 2 (`redteam-visual-codex` + `redteam-fisica-claude`):**
   - **Codex Visual (0 Críticos, 0 Altos, 1 Medio, 3 Bajos):** Cerró los 11 hallazgos previos; reportó únicamente solapamiento del sprite `Mₛ=±1 (+D/3)` sobre la flecha dorada en `11-6` (`espin.js:437`), resto superior `v_c →` en `11-7` (`casos.js:18`), espacio ` cm⁻¹` + `Vac.` condicional en `11-8` (`espectros.js:210,222`) y mayor aprovechamiento vertical `1080p` (`espin.css:95,99`).
   - **Claude Física (`ask_claude_pro` `sonnet`, 0 Críticos, 0 Altos, 1 Medio, 3 Bajos):** Aprobó los fixes de `espin.js`, `casos.js` y `espectros.js`; detectó clave de caché `key` incompleta en `orbital.js:160` sin `s.occupation` ni `s.term` (congelaba la geometría tetraédrica al conmutar electrón/hueco) más aclaración de `zScale = 1 − 4·m·(αₜ/U)` (`orbital.js:356`), esfera exacta `0.74` en `D=0` (`espin.js:422`) y alturas proporcionales `3:4:3` (`casos.js:133,136`).
   - **Remediación:** Aplicados los cierres en los 4 módulos + recorte píxel a píxel de `fig_11_8.png` (`box:'0 200 287 275'`), verificando todos los scripts (`task-895`) y confirmando visualmente `1366_11-6_mode_d.png`, `1366_11-7.png`, `1366_11-8.png`, `1920_11-1.png` y `1920_11-6.png`.
3. **Ronda 3 — Consenso Final (`APROBADO`):**
   - **`redteam-visual-codex` (`ask_codex` `gpt-6-luna`):** **0 Críticos, 0 Altos, 0 Medios, 0 Bajos → `APROBADO`**.
   - **Verificación Física de Cierre:** La consulta externa a `ask_claude_pro` agotó el límite de tiempo de CLI (`120s`–`180s`), por lo que la auditoría de Ronda 3 se completó mediante inspección directa del subagente `redteam-fisica-claude` sobre archivos y capturas y auditoría en disco con **`Amazon Kiros` (`ask_kiros` local, modelo `claude-sonnet-5.5`)**: **0 Críticos, 0 Altos, 0 Medios** (1 nota `Low` redaccional no bloqueante sobre `zScale = 1` en término `F`) → **`APROBADO`**.

---

## 5. Veredicto Final

La aplicación web en `Ovidio/aula11/` cumple y supera todos los criterios del listón: cockpit visual interactivo centrado en escenas 3D WebGL para proyección sin scroll en `1366×768` y `1920×1080`, `≤ 45` palabras visibles y `0` párrafos narrativos por defecto en todas las vistas de demostración, texto y derivaciones bajo demanda, fidelidad matemática y física verificada frente a Wertz & Bolton, 13 problemas con Modo Pizarra automático en proyección, matriz de cobertura íntegra (235 ubicaciones) y aprobación unánime en cierre del loop adversarial Red-Team.
