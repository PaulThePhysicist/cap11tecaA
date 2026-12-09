# Auditoría independiente de física

Las comprobaciones se hicieron desde la entrada pública de la web en Chrome 157.0.8103.79, con la copia local del [capítulo original](../../capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf). Los programas de esta carpeta leen los valores y controles visibles. El cálculo de referencia para Fe y Mn usa matrices de momento angular y un buscador de raíces independiente de las fórmulas implementadas en la web.

## Reproducción

Desde la raíz del proyecto, con Python, NumPy, SciPy, Playwright y Chrome instalados, ejecutar:

```powershell
python -X utf8 aula11/auditoria/verificar_fisica.py
python -X utf8 aula11/auditoria/verificar_limites.py
```

## Comprobaciones del primer recorrido

| Vista | Procedimiento y referencia | Resultado |
|---|---|---|
| [11-1](../index.html#11-1) | Cargar cada configuración, comparar Ec. 11-2 con los números de la tabla 11-1, p. 260. | 3d¹–3d⁹ dan 4/5, 2/3, 2/5, indefinido, 2, 3/2, 4/3, 5/4 y 6/5. J = 0 tiene un único subnivel. |
| [11-2](../index.html#11-2) | Elegir compresión axial de 3d¹ y revelar. Comparar signos con Ec. 11-28, p. 273. | El fundamental dxy es un singlete; dxz y dyz siguen degenerados. |
| [11-5](../index.html#11-5) | Activar octaedro 3d¹, quitar distorsión, después aplicar los dos extremos. Pasar al tetraedro ideal y a los términos P y F. | En unidades U, dxy, dxz y dyz tienen −0,4 y los dos restantes +0,6. P permanece triplemente degenerado en simetría cúbica. F da −1,2, −0,2 y +0,6 con multiplicidades 1, 3 y 3. En el tetraedro ideal cambia el signo y el coeficiente cúbico relativo es −4/9. |
| [11-6](../index.html#11-6) | Seleccionar datos del centro V₁ de MgO, p. 280. Probar θ = 0°, 45° y 90°. En el triplete variar λ/δ entre −4 % y 0. | g∥ = 2,00327 y g⊥ = 2,03859 en los extremos. En 45° se obtiene la raíz de la media de sus cuadrados. D/(hc) toma 16, 4 y 0 cm⁻¹ para −4 %, −2 % y 0. |
| [11-7](../index.html#11-7) | Colocar el cursor a ambos lados del cruce en d⁴ y d⁵. Comparar d³ y d⁸. | ⁵E → ³T₁ y ⁶A₁ → ²T₂; ⁴A₂ y ³A₂ permanecen como respectivos fundamentales en los diagramas d³ y d⁸. |
| [11-7a](../index.html#11-7a) | Ag²⁺ en HNO₃ congelado, Fig. 11-10, 77 K y 9,35 GHz. Comparar g y el campo en los dos extremos angulares. | Las posiciones calculadas cumplen hν = gμBB para 2,265 y 2,065. La figura experimental es una segunda derivada y la curva docente representa el centro electrónico. |
| [11-7b](../index.html#11-7b) | Escoger Cu³⁺ en Al₂O₃, D/(hc) = −0,1884 cm⁻¹, 1,8 K y ν ≈ 24 GHz (pp. 296–297). | El grupo de campo bajo corresponde a −1 → 0. Los dos centros reducidos son 1 ∓ 0,1884 × 29,9792458 / 24. |
| [11-8](../index.html#11-8) | Comparar cinco campos de Fe y treinta de Mn. Construir matrices 6 × 6 del término cúbico, diagonalizar y resolver ΔE = hν. Para Mn calcular además elementos de S·I en su base de 36 estados hasta segundo orden en A. | Los 35 campos coinciden con el cálculo independiente. El mayor residuo al leer la interfaz fue 0,0496 G, dentro del redondeo de 0,1 G. |

## Discrepancias identificadas durante el cotejo

| Lugar | Cómo distinguir la discrepancia |
|---|---|
| Tabla 11-1 | El inventario inicial asigna a esta tabla constantes espín–órbita. Comparar las columnas en pp. 260 y 277. Las constantes λ están en la tabla 11-4. |
| Ecs. 11-3/4 y problema 11-5 | En p. 263 se imprime +iℏ para Lz, mientras p = −iℏ∇ da −iℏ(x∂y − y∂x). La extinción da ⟨Lz⟩ = 0. Para ψ = (\|2⟩ − \|−2⟩)/√2, Lzψ = 2ℏ(\|2⟩ + \|−2⟩)/√2, ortogonal a ψ. El ejercicio original confunde valor propio con valor esperado. |
| Punto de partida de 11-3 | El encabezado, la hipótesis de cargas puntuales y la tabla sin numerar de coordinaciones 4, 6 y 8 están en p. 263. La tabla 11-2 del apartado anterior continúa en las páginas siguientes. |
| Figuras 11-20 a 11-22 | Los pesos 5, 8, 9, 8 y 5 corresponden al orden creciente de Mₛ. El orden de las cinco posiciones en campo de Fe cúbico es diferente. En Mn el capítulo cita la magnitud hiperfina. La simulación adopta el signo que reproduce el orden de los corchetes de la figura. |
| Figura 11-24 | El pie impreso en p. 310 especifica H paralelo al eje tetragonal. La predicción transversal g⊥ ≈ 6 se deduce de la ecuación 11-83 de la p. 309. |

Los campos de resonancia comparados reproducen las hipótesis declaradas en la simulación. Los anchos gaussianos, la resolución y las amplitudes del instrumento no se han ajustado a las curvas experimentales.
