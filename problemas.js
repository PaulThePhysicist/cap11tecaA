"use strict";
(() => {
  // Fractions, subscripts and kets stay selectable and scale with the projector.
  const frac = (num, den) => '<span class="p11-frac"><span>'+num+'</span><span>'+den+'</span></span>';
  const ket = state => '∣'+state+'⟩';
  const spin = 'Ŝ', orb = 'L̂', mom = 'Ĵ';
  const sub = (sym, index) => sym+'<sub>'+index+'</sub>';
  const sq = x => x+'<sup>2</sup>';
  const op = (sym, index, pow='') => sub(sym,index)+(pow?'<sup>'+pow+'</sup>':'');
  const L = index => op(orb,index), J = (index,pow) => op(mom,index,pow), S = index => op(spin,index), I = index => op('Î',index);
  const gp = sub('g','∥'), gt = sub('g','⊥'), ge = sub('g','e');
  const Ap = sub('A','∥'), At = sub('A','⊥'), Mi = sub('M','I'), Ms = sub('M','S');
  const eq = (...lines) => '<div class="p11-math" tabindex="0" role="group" aria-label="Expresión matemática">'+lines.map(s=>'<div>'+s+'</div>').join('')+'</div>';
  const eqRef = (sec,num) => '<a href="#'+sec+'/eq-11-'+num+'">Ec. (11-'+num+')</a>';
  const secRef = (sec,label) => '<a href="#'+sec+'">'+(label||'Sección '+sec)+'</a>';
  const figRef = (sec,n) => '<a href="#'+sec+'/fig-11-'+n+'">Fig. 11-'+n+'</a>';
  const original = '../capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf';
  const pdfLink = (file,page,title) => '<a target="_blank" rel="noopener" href="'+file+'#page='+page+'">'+title+'</a>';
  const appendix = (file,page,title) => pdfLink('../capitulos_pdf/'+file+'.pdf',page,title);
  const table1 = '<a href="#11-1/tabla-11-1">Tabla 11-1</a>';
  const adj = frac('λ','δ');
  const H0 = 'H′';
  const fine = frac('D',gp+'β'), hf = frac('h'+Ap,gp+'β')+Mi;
  const second = frac('h²'+sq(At),'2'+gp+gt+'β²'+H0);
  const energies = eq(
    sub('H','−1→0')+' = '+H0+' + '+fine+' − '+hf+' − '+second+' (15/4 − '+sq(Mi)+' − '+Mi+')',
    sub('H','0→1')+' = '+H0+' − '+fine+' − '+hf+' − '+second+' (15/4 − '+sq(Mi)+' + '+Mi+')'
  );
  const fields = '<div class="p11-table" id="datos-11-10"><table><caption>Frecuencia ν = 9.042 GHz</caption><thead><tr><th scope="col">Transición</th><th scope="col">Posiciones de campo (G)</th></tr></thead><tbody><tr><th scope="row">∣0⟩ → ∣1⟩</th><td>4947.7 · 5013.4 · 5080.3 · 5148.5</td></tr><tr><th scope="row">∣−1⟩ → ∣0⟩</th><td>1067.0 · 1131.4 · 1197.1 · 1264.1</td></tr></tbody></table></div>';
  const list = [
    {title:'Factores de Landé del ion libre', page:310,
     body:'<p>Calcula los factores <i>g</i> de Landé para cada uno de los iones gaseosos 3d<sup>n</sup> de la '+table1+'.</p>',
     hint:'Sustituye S, L y J del estado fundamental en (11-2). Trata el estado J = 0 por separado. ¿Cuántos valores de M<sub>J</sub> permite ese estado?',
     refs:[eqRef('11-1',2),secRef('11-1','Explorar la configuración 3d')]},
    {title:'Conmutadores y operadores equivalentes', page:310,
     body:'<p>Utiliza las relaciones de conmutación (B-19) para transformar los productos</p>'+eq(J('x')+J('z',2)+J('x')+' ,　'+J('z')+J('x',2)+J('z')+' ,　'+J('z')+J('x')+J('z')+J('x'))+'<p>en formas cuyo único término imaginario sea <i>i</i>'+J('x')+J('y')+J('z')+'. Hace falta más de un conmutador. Verifica así la ecuación (11-15).</p>',
     hint:'Fija un orden para x, y, z y permuta una pareja cada vez con AB = BA + [A,B]. Conserva también los conmutadores que aparecen al reordenar los términos nuevos.',
     refs:[appendix('16_Apendice_B_Quantum_Mechanics_of_Angular_Momentum',4,'Apéndice B · (B-19)'),eqRef('11-4',15)]},
    {title:'Matriz octaédrica para L = 2', page:310,
     body:'<p><b>(a)</b> Obtén las matrices '+op(orb,'z',4)+', '+op(orb,'z',2)+', '+op(orb,'+',4)+' y '+op(orb,'−',4)+' para L = 2 y verifica el hamiltoniano octaédrico de (11-26).</p><p><b>(b)</b> Resuelve su determinante secular para obtener (11-27). Tres energías se factorizan inmediatamente y queda un determinante 2 × 2.</p>',
     hint:'Ordena la base por M<sub>L</sub>. Aplicar el operador escalera cuatro veces conecta únicamente los dos extremos de esa base.',
     refs:[eqRef('11-5',26),eqRef('11-5','27a'),secRef('11-5','Comparar con los niveles D')]},
    {title:'Mezcla espín-órbita en un estado P', page:310,
     body:'<p><b>(a)</b> Para un ion en estado P en un campo cristalino tetragonal, usa (11-42) para obtener</p>'+eq(
       ket('α′')+' = '+ket('0, ½')+' − '+frac('1','√2')+' '+adj+' '+ket('1, −½'),
       ket('β′')+' = '+ket('0, −½')+' − '+frac('1','√2')+' '+adj+' '+ket('−1, ½'))+
       '<p><b>(b)</b> Usa después el hamiltoniano magnético de (11-44) para obtener '+gp+' = '+ge+' y '+gt+' = '+ge+' − 2λ/δ.</p>',
     hint:'Separa L̂·Ŝ en la parte diagonal y los términos que suben una proyección mientras bajan la otra. Dentro del doblete perturbado compara un campo paralelo al eje con uno perpendicular.',
     refs:[eqRef('11-6',42),eqRef('11-6',44)]},
    {title:'¿Valor propio o valor esperado?', page:311,
     body:'<p>Demuestra que el valor propio de '+L('z')+' para la función</p>'+eq('ψ = '+frac('1','√2')+' ('+ket('2')+' − '+ket('−2')+')')+'<p>es cero.</p>',
     hint:'Aplica el operador a cada ket antes de tomar el producto interno con ψ. ¿El vector resultante es proporcional a ψ?',
     discussion:'El libro pide un «valor propio». En unidades de ℏ, L̂<sub>z</sub>ψ = (2/√2)(∣2⟩ + ∣−2⟩), que es ortogonal a ψ. Midiendo L<sub>z</sub> se obtienen +2ℏ y −2ℏ con igual probabilidad. La cantidad nula es el valor esperado ⟨L̂<sub>z</sub>⟩. El enunciado tal como está impreso carece de demostración.',
     refs:[eqRef('11-2',4),eqRef('11-7a',51)]},
    {title:'Ion 3d¹ en un tetraedro distorsionado', page:311,
     body:'<p>En un campo tetraédrico con distorsión tetragonal tal que α<sub>t</sub> &lt; 0, el estado de energía más baja del ion 3d¹ es (1/√2)('+ket('2')+' + '+ket('−2')+'). Usa el método del tensor Λ de la sección 11-6 para demostrar que</p>'+eq(gp+' = 2 − '+frac('8λ','Δ'),gt+' = 2 − '+frac('2λ','Δ')) ,
     hint:'Calcula por separado las componentes de Λ para L̂z y L̂x. La suma de los cuadrados de los elementos de matriz cambia con la dirección del operador.',
     refs:[secRef('11-6'),secRef('11-7a'),figRef('11-5',4)]},
    {title:'Distorsión trigonal y tensor g', page:311,
     body:'<p>La figura 11-25 muestra las energías y las funciones de onda de un ion 3d¹ en un campo octaédrico con distorsión trigonal. Deduce '+gp+' y '+gt+' y demuestra que se obtienen las mismas expresiones que para la distorsión tetragonal, al despreciar los términos en Δ<sup>−1</sup>.</p>'+eq(gp+' ≅ '+ge,gt+' ≅ '+ge+' − '+frac('2λ','δ'))+
       '<figure id="fig-11-25"><a href="../figures_cap11/fig_11_25.png" target="_blank" rel="noopener"><img alt="Diagrama original del ion libre, su triplete y doblete octaédricos y la separación trigonal δ. Incluye las funciones de onda y la diagonal Z del cubo." src="../figures_cap11/fig_11_25.png"></a><figcaption><strong>Figura 11-25.</strong> Desdoblamiento de las energías de un ion 3d¹ octaédrico con distorsión trigonal. El eje trigonal es una diagonal del cuerpo del cubo circunscrito. Pulsa la figura para ampliarla.</figcaption></figure>',
     hint:'Cuantiza el momento angular sobre la diagonal trigonal Z. Identifica qué componentes de los estados excitados conecta L̂x con ∣0⟩ y qué denominador de energía conserva el enunciado.',
     refs:[secRef('11-6'),figRef('11-5',4)]},
    {title:'De los tensores g y D a D y E', page:311,
     body:'<p>Deduce las ecuaciones (11-67a) y (11-67b) a partir de la dependencia de los tensores <b>g</b> y <b>D</b> respecto a Λ.</p>',
     hint:'Elimina Λ entre las expresiones para los componentes principales de los dos tensores. Toma la diferencia axial y la diferencia entre X e Y.',
     refs:[eqRef('11-7b','67a'),eqRef('11-7b','67b'),secRef('11-6')]},
    {title:'Desdoblamiento a campo cero de Ni²⁺ y Cr³⁺', page:311,
     body:'<p>Para Ni²⁺ en Al₂O₃, '+gp+' = 2.1957 y '+gt+' = 2.1859. Calcula D/hc mediante (11-67a) y compáralo con el valor experimental −1.375 cm<sup>−1</sup>.</p><p>Alternativamente, para Cr³⁺ en MgWO₄, '+gp+' = 1.966, '+gt+' = 1.960 y D/hc = +0.794 cm<sup>−1</sup>. Calcula de nuevo D/hc y comenta las diferencias entre los valores calculados y experimentales.</p>',
     hint:'Usa gXX = gYY = g⊥ en simetría axial. El capítulo da λ/hc del ion libre como −325 cm⁻¹ para Ni²⁺ y +91 cm⁻¹ para Cr³⁺. ¿Qué hipótesis implica usar esos valores en un sólido?',
     refs:[eqRef('11-7b','67a'),secRef('11-7b')]},
    {title:'Campos de resonancia de ⁶³Cu³⁺ en Al₂O₃', page:311,
     body:'<p>El hamiltoniano de espín de un ion 3d⁸ en un campo axial puede escribirse</p>'+eq(
       'ℋ̂ = D['+sq(S('z'))+' − ⅓S(S+1)]',
       '　 + '+gp+'βH'+S('z')+' cos θ + ½'+gt+'βH('+S('+')+' + '+S('−')+') sin θ',
       '　 + h'+Ap+S('z')+I('z')+' + ½h'+At+'('+S('+')+I('−')+' + '+S('−')+I('+')+')')+
       '<p>θ es el ángulo entre el campo H y el eje de simetría.</p><p><b>(a)</b> Para θ = 0, utiliza teoría de perturbaciones de segundo orden (secciones A-7 y C-7) para demostrar que las transiciones ocurren en los campos</p>'+energies+
       '<p><b>(b)</b> Dado que D &lt; 0, S = 1 e I = 3/2, utiliza las siguientes posiciones de campo para confirmar el signo y la magnitud de los parámetros de ⁶³Cu³⁺ en Al₂O₃ de la página 297.</p>'+fields,
     hint:'Para θ = 0, ordena las energías por Mₛ y Mᵢ. El término transversal conecta estados con ΔMₛ = −ΔMᵢ. Forma las diferencias de energía para las dos ramas y exige resonancia hν. Al interpretar los campos, observa qué constantes aparecen al cuadrado y qué signos requieren una asignación de las líneas.',
     refs:[appendix('15_Apendice_A_Mathematical_Operations',24,'Apéndice A · A-7'),appendix('17_Apendice_C_Hyperfine_Interaction_Hydrogen_Atom_RH2',8,'Apéndice C · C-7'),pdfLink(original,40,'Parámetros de Cu³⁺ · p. 297')]},
    {title:'Cr³⁺ junto a una vacancia catiónica', page:312,
     body:'<p>Se ha observado Cr³⁺ asociado a una vacancia catiónica en CaO. La simetría local es tetragonal, con '+gp+' = 1.9697, '+gt+' = 1.9751 y D/hc = 0.13606 cm<sup>−1</sup>.</p><p><b>(a)</b> Calcula Δ<sub>∥</sub> y Δ<sub>⊥</sub> usando λ del ion libre Cr³⁺.</p><p><b>(b)</b> ¿Es el D/hc medido compatible con los factores <i>g</i> observados?</p><p><b>(c)</b> Bosqueja el espectro esperado para H paralelo a uno de los ejes del cristal cúbico.</p>',
     hint:'Usa λ/hc = +91 cm⁻¹ y compara las dos direcciones principales por separado. Para el bosquejo, considera los centros cuyo eje tetragonal local es paralelo al campo y aquellos cuyo eje es perpendicular.',
     refs:[eqRef('11-7b',62),eqRef('11-7b',64),eqRef('11-7b','67a'),figRef('11-7b',18)]},
    {title:'Intensidad de las cinco líneas finas', page:312,
     body:'<p>Para un ion 3d⁵ de alto espín en un campo cristalino octaédrico, demuestra que las intensidades relativas de las cinco líneas de estructura fina son 5 : 8 : 9 : 8 : 5.</p>',
     hint:'Pista del libro: calcula los elementos de matriz de Ŝ₊. Para comparar las cinco transiciones ordenadas por Mₛ, toma el cuadrado del módulo de cada elemento.',
     refs:[figRef('11-8',20),secRef('11-8','Explorar las cinco transiciones')]},
    {title:'Dependencia angular de la hiperfina', page:312,
     body:'<p>La expresión para la energía de un estado '+ket(Ms+', '+Mi)+'</p>'+eq('('+Ap+' '+frac(gp,'g')+' cos² θ + '+At+' '+frac(gt,'g')+' sin² θ) '+Ms+Mi)+
       '<p>puede emplearse en simetría axial si '+Ap+' ≫ '+At+'. Demuestra que, si se desprecia la anisotropía de <i>g</i>, se obtiene para la variación angular del desdoblamiento hiperfino la forma</p>'+eq('a + b(3 cos² θ − 1)'),
     hint:'Haz g∥/g ≃ g⊥/g ≃ 1. Escribe sin²θ = 1 − cos²θ y compara el término constante y el coeficiente de cos²θ.',
     refs:[secRef('11-6','Hamiltoniano de espín')]}
  ];
  let activeHashSync = null;
  let activeKeyNav = null;
  let activeBodyObserver = null;
  window.problemas11 = el => {
    const wrap = document.createElement('div');
    wrap.className = 'p11-wrap';
    wrap.dataset.mode = 'list';

    const toolbar = document.createElement('div');
    toolbar.className = 'p11-toolbar';
    toolbar.setAttribute('role', 'region');
    toolbar.setAttribute('aria-label', 'Vista de problemas');

    const modes = document.createElement('div');
    modes.className = 'p11-modes';
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', 'Modo de visualización');

    const listBtn = document.createElement('button');
    listBtn.type = 'button';
    listBtn.className = 'p11-mode-btn';
    listBtn.dataset.p11Mode = 'list';
    listBtn.setAttribute('aria-pressed', 'true');
    listBtn.textContent = 'Lista completa';

    const boardBtn = document.createElement('button');
    boardBtn.type = 'button';
    boardBtn.className = 'p11-mode-btn';
    boardBtn.dataset.p11Mode = 'board';
    boardBtn.setAttribute('aria-pressed', 'false');
    boardBtn.title = 'Mostrar un problema a la vez en tamaño pizarra';
    boardBtn.textContent = 'Modo pizarra';

    modes.append(listBtn, boardBtn);

    const boardNav = document.createElement('div');
    boardNav.className = 'p11-board-nav';
    boardNav.hidden = true;

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'p11-nav-btn';
    prevBtn.dataset.p11Nav = 'prev';
    prevBtn.textContent = 'Anterior';

    const jumpLabel = document.createElement('label');
    jumpLabel.className = 'p11-jump';
    const jumpText = document.createElement('span');
    jumpText.textContent = 'Problema';
    const jumpSelect = document.createElement('select');
    jumpSelect.className = 'p11-select';
    jumpSelect.setAttribute('aria-label', 'Seleccionar problema');
    for (const [i, p] of list.entries()) {
      jumpSelect.add(new Option('11-' + (i + 1) + ' · ' + p.title, '11-' + (i + 1)));
    }
    jumpLabel.append(jumpText, jumpSelect);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'p11-nav-btn';
    nextBtn.dataset.p11Nav = 'next';
    nextBtn.textContent = 'Siguiente';

    const counter = document.createElement('span');
    counter.className = 'p11-counter';
    counter.setAttribute('aria-live', 'polite');

    boardNav.append(prevBtn, jumpLabel, nextBtn, counter);
    toolbar.append(modes, boardNav);

    const listEl = document.createElement('section');
    listEl.className = 'p11-list';
    const entries = [];
    let mode = 'list';
    let activeIndex = 0;
    let userChoseMode = false;

    function closeHints(entry) {
      for (const hint of entry.querySelectorAll('.p11-hint')) hint.open = false;
    }

    function setMode(nextMode, index) {
      mode = nextMode === 'board' ? 'board' : 'list';
      if (typeof index === 'number' && !Number.isNaN(index)) {
        activeIndex = Math.max(0, Math.min(entries.length - 1, index));
      }
      const isBoard = mode === 'board';
      wrap.dataset.mode = mode;
      wrap.classList.toggle('p11-board', isBoard);
      listBtn.setAttribute('aria-pressed', String(!isBoard));
      boardBtn.setAttribute('aria-pressed', String(isBoard));
      boardNav.hidden = !isBoard;

      if (isBoard) {
        jumpSelect.value = '11-' + (activeIndex + 1);
        prevBtn.disabled = activeIndex === 0;
        nextBtn.disabled = activeIndex === entries.length - 1;
        counter.textContent = (activeIndex + 1) + ' / ' + entries.length;
        for (const [k, entry] of entries.entries()) {
          const selected = k === activeIndex;
          entry.hidden = !selected;
          entry.classList.toggle('p11-active', selected);
          entry.open = selected;
          closeHints(entry);
        }
      } else {
        for (const entry of entries) {
          entry.hidden = false;
          entry.classList.remove('p11-active');
          entry.open = false;
          closeHints(entry);
        }
      }
    }

    for (const [i, p] of list.entries()) {
      const n = i + 1, id = 'problema-11-' + n;
      const details = document.createElement('details');
      details.className = 'p11-entry';
      details.id = id;
      details.innerHTML =
        '<summary><span class="p11-num">11-' + n + '</span><span class="p11-title">' + p.title + '</span>' +
        '<button type="button" class="p11-project" data-p11-project="' + i + '" title="Abrir problema 11-' + n + ' en modo pizarra">Proyectar en pizarra</button></summary>' +
        '<div class="p11-body">' + p.body +
        '<details class="p11-hint"><summary>Mostrar pista</summary><p>' + p.hint + '</p></details>' +
        (p.discussion ? '<details class="p11-hint"><summary>Discutir el enunciado impreso</summary><p>' + p.discussion + '</p></details>' : '') +
        '<nav aria-label="Referencias del problema 11-' + n + '">' + p.refs.join('') + pdfLink(original, p.page - 257, 'Original · p. ' + p.page) + '</nav></div>';

      const summary = details.firstElementChild;
      const projectBtn = summary.querySelector('.p11-project');
      summary.addEventListener('click', e => {
        if (mode === 'board' && !e.target.closest('.p11-project')) e.preventDefault();
      });
      projectBtn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        userChoseMode = false;
        setMode('board', i);
        if (wrap.getBoundingClientRect().top < 0) wrap.scrollIntoView({ block: 'start' });
      });
      projectBtn.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
      });
      projectBtn.addEventListener('keyup', e => {
        if (e.key === ' ') e.stopPropagation();
      });

      entries.push(details);
      listEl.append(details);
    }

    function stepBoard(delta) {
      const targetIdx = activeIndex + delta;
      if (targetIdx < 0 || targetIdx >= entries.length) return;
      const wasPrev = document.activeElement === prevBtn;
      const wasNext = document.activeElement === nextBtn;
      setMode('board', targetIdx);
      if (wasPrev && prevBtn.disabled) nextBtn.focus();
      else if (wasNext && nextBtn.disabled) prevBtn.focus();
    }

    listBtn.addEventListener('click', () => {
      userChoseMode = true;
      setMode('list');
    });
    boardBtn.addEventListener('click', () => {
      userChoseMode = false;
      const openIdx = entries.findIndex(d => d.open);
      setMode('board', mode === 'list' && openIdx !== -1 ? openIdx : activeIndex);
    });
    prevBtn.addEventListener('click', () => stepBoard(-1));
    nextBtn.addEventListener('click', () => stepBoard(1));
    jumpSelect.addEventListener('change', () => {
      const idx = Number(jumpSelect.value.split('-')[1]) - 1;
      setMode('board', idx);
    });

    const onKeyNav = e => {
      if (!wrap.isConnected || !wrap.classList.contains('p11-board')) return;
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      const tag = e.target?.tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowLeft') {
        if (activeIndex > 0) {
          e.preventDefault();
          stepBoard(-1);
        }
      } else if (e.key === 'ArrowRight') {
        if (activeIndex < entries.length - 1) {
          e.preventDefault();
          stepBoard(1);
        }
      }
    };
    if (activeKeyNav) document.removeEventListener('keydown', activeKeyNav);
    activeKeyNav = onKeyNav;
    document.addEventListener('keydown', onKeyNav);

    function findTarget(id) {
      if (!id) return null;
      if (wrap.isConnected) {
        const node = document.getElementById(id);
        if (node && wrap.contains(node)) return node;
      }
      for (const entry of entries) {
        if (entry.id === id) return entry;
        for (const node of entry.querySelectorAll('[id]')) {
          if (node.id === id) return node;
        }
      }
      return null;
    }

    const shouldAutoBoard = () =>
      !userChoseMode && document.body.classList.contains('projecting');

    const syncProjection = () => {
      if (!wrap.isConnected) return;
      const hash = location.hash.slice(1);
      if ((hash === 'problemas' || hash === 'problemas/') && shouldAutoBoard() && mode !== 'board') {
        setMode('board', 0);
      }
    };

    const syncFromHash = force => {
      if (force !== true && !wrap.isConnected) return;
      const hash = location.hash.slice(1);
      if (hash !== 'problemas' && !hash.startsWith('problemas/')) return;
      const target = hash.split('/')[1];
      if (!target) {
        if (shouldAutoBoard() && mode !== 'board') {
          setMode('board', 0);
        }
        return;
      }
      const dest = findTarget(target);
      const entry = dest?.closest?.('.p11-entry');
      const idx = entry ? entries.indexOf(entry) : -1;
      if (idx === -1) return;
      if (mode === 'board') {
        setMode('board', idx);
      } else {
        entry.open = true;
      }
      if (wrap.isConnected) requestAnimationFrame(() => dest.scrollIntoView({ block: 'start' }));
    };
    const onHashChange = () => syncFromHash(false);
    if (activeHashSync) window.removeEventListener('hashchange', activeHashSync);
    activeHashSync = onHashChange;
    window.addEventListener('hashchange', onHashChange);

    if (activeBodyObserver) activeBodyObserver.disconnect();
    activeBodyObserver = new MutationObserver(syncProjection);
    activeBodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    wrap.append(toolbar, listEl);
    el.replaceChildren(wrap);
    syncFromHash(true);
  };
})();

