# Guía rápida para clase · Atlas ESR (Capítulo 11)

Aplicación interactiva WebGL 3D (100 % offline) diseñada para que el profesor **Ovidio Almanza** dicte el **Capítulo 11: Iones de metales de transición I** (*Electron Spin Resonance*, Wertz & Bolton) en el curso **Técnicas de Caracterización A**, con prioridad visual para proyección en salón y texto de apoyo bajo demanda.

---

## 1. Cómo abrir la web

No requiere internet ni instalación:

- **Opción directa:** Abrir [index.html](index.html) en **Google Chrome** o **Microsoft Edge** (funciona directamente bajo `file://`).
- **Opción con servidor local (recomendada para abrir el PDF original en nueva pestaña):**
  ```powershell
  cd Ovidio
  python -m http.server 8080
  ```
  Luego visitar `http://localhost:8080/aula11/`.

---

## 2. Controles de proyección y estructura de cada sección

- **Modo Proyectar y Cockpit:** Botón **Proyectar** en la barra superior derecha (escala la vista a pantalla completa para `1366×768` y `1920×1080` sin desborde vertical ni horizontal). Al estar en una sección (`11-1`–`11-8` o `problemas`), las barras se unifican en una **única cabecera superior (`.cockpit-bar`)** con acceso directo a **Texto** (abre `#id/lectura`), **p. XXX** (facsímil del original), botón de avance a la sección siguiente (`11-2 >`, etc.) y **Salir** (o tecla `Escape`).
- **Mínimo texto en pantalla:** En todas las vistas de demostración (`11-1`–`11-8`) e `inicio` se mantienen **≤ 45 palabras visibles** y **0 párrafos narrativos por defecto**, priorizando el modelo 3D y las gráficas interactivas.
- **Derivaciones y notas bajo demanda:** Las matrices, derivaciones paso a paso, notas de límites y condiciones experimentales permanecen en cajones colapsables discretos al pie (`Landé · Tabla 11-1`, `Extinción orbital`, `Matrices`, `Límites`, `Derivación 1–8`, `Notas del diagrama`, `Condiciones, límites y Fig. 11-N`, `Notas`), y en `#inicio` el índice completo queda recogido en **Recorrido del capítulo (11-1 a Problemas)**.
- **Facsímil original y lectura completa:** Los botones *p. XXX* abren las páginas escaneadas del libro (págs. 258–312) con zoom ajustable, y *Texto* abre la transcripción íntegra en español (739 fórmulas KaTeX y 235 ubicaciones).

---

## 3. Escenas 3D WebGL interactivas en todo el capítulo

En todos los visores 3D puede **arrastrar con el ratón para rotar**; la rueda del ratón **no queda atrapada**, permitiendo desplazar la página normalmente aunque el cursor esté sobre el 3D:

- **Portada y 11-1 (Ion libre):** Animación bajo demanda mediante **▶ Rotar** (portada) y **▶ Precesión** (`11-1`) para pausar o animar el modelo vectorial 3D de $\mathbf{L}$, $\mathbf{S}$ y $\mathbf{J}$ alrededor de $\mathbf{H}_0$ (incluye cancelación $J = 0$ e `Indefinido` y supresión de precesión con $H_0 = 0$).
- **11-2 (Degeneración orbital):** Contraste 3D entre nube libre (`Sin cristal (5×)`), octaedro ($t_{2g}$), compresión tetragonal y simetría rómbica $D_{2h}$ ($\langle \mathbf{L} \rangle = 0$ a 1.er orden), acompañado de una **escala logarítmica interactiva** (`10¹–10⁵ cm⁻¹`) para seleccionar régimen **Débil (4f)**, **Intermedio (3d)** o **Fuerte (4d/CN⁻)**.
- **11-3 a 11-5 (Campo cristalino):** Barra de enfoque diferenciada (`V(r)` en `11-3`, `Ô_k` en `11-4`, `H/U` en `11-5`), etiquetas permanentes de dominio (`Calculado`, `Calculado · Hueco`, `Calculado · L=3 aux.`), mallas suaves de los cinco orbitales $d$ y armónicos $P/F$ con coordinación **Libre / Octaedro / Tetraedro**, deformación axial sincronizada también al conmutar electrón/hueco, selección bidireccional (orbital ↔ nivel ↔ matriz) y **Predicción / Explicar**. Controles de teclado sobre el lienzo: flechas para rotar, `+`/`-` para zoom, `Inicio` (`Home`) para reiniciar.
- **11-6 (Hamiltoniano de espín):** Selector dual en el mismo cockpit: **Tensor g** (elipsoide `Δg × 10` y vector $\mathbf{H}(\theta)$ orientable arrastrando, con sliders o teclado) y **Tensor D · S=1** (superficie axial esquemática con plano ecuatorial `Mₛ=0 (−2D/3)` y eje axial `Mₛ=±1 (+D/3)`, o esfera isótropa en `D=0`), con **Derivación 1–8** y **Límites** colapsables.
- **11-7, 11-7a y 11-7b (Iones $D$ y $F$):** Tanabe–Sugano interactivo con indicación explícita `C/B fijo · orientativo` (`11-7`), visor 3D de entornos axiales/tetraédricos/cúbicos/trigonales (`H ∥ [111]` para $\text{Cu}^{3+}$ en $\text{Al}_2\text{O}_3$) e intensidades de barras proporcionales (`3:4:3` en `S=3/2`), manteniendo orbitales y simetrías ocultos hasta pulsar **Explicar** (`11-7a`/`11-7b`).
- **11-8 (Iones en estado $S$):** Vista **cockpit de 3 paneles simultáneos** sin scroll (**Niveles** + **Espectro (`σ fijo`)** + **Visor 3D**) para **$\text{Fe}^{3+}$ en $\text{SrTiO}_3$** (conmutación `Oₕ` vs. `Tetragonal (esq.)` con vacante $\text{O}^{2-}$ y aviso `Solo Oₕ (tet. g⊥≈6)` en niveles) y **$\text{Mn}^{2+}$ en $\text{MgO}$** (espín nuclear $\mathbf{I}=5/2$, $A<0$, reglas cada `1000 G` cuando $A=0$), selección directa de transiciones, botones rápidos de figuras (`F19–F24`), cajón **Notas** y modo **Incógnita** para razonamiento inverso.

---

## 4. Problemas (11-1 a 11-13)

- Conmutador superior **Lista completa / Modo pizarra**:
  - Al ingresar a `#problemas` con **Proyectar** activo, se activa automáticamente **Modo pizarra** (1 problema por pantalla sin desborde vertical), respetando cualquier cambio manual posterior hacia **Lista completa**.
  - En **Modo pizarra** navegue con **Anterior / Siguiente**, el selector rápido `11-1 … 11-13` o las flechas del teclado `←` / `→`.
  - Desde **Lista completa**, cada tarjeta incluye **Proyectar en pizarra** y anclas directas (`#problemas/problema-11-N`, `#problemas/fig-11-25`).
- Todas las pistas (`.p11-hint`) se mantienen cerradas por defecto al entrar o cambiar de problema.

---

## 5. Cobertura y auditorías

- **Matriz de cobertura:** `#cobertura` y [fuente/cobertura.md](fuente/cobertura.md) (235 ubicaciones vinculadas al libro).
- **Registro consolidado de auditorías:** [auditoria/REGISTRO_AUDITORIAS.md](auditoria/REGISTRO_AUDITORIAS.md).
