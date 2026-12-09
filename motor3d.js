/* Motor 3D compartido (Three.js WebGL) · Atlas ESR Capítulo 11 */
(() => {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function hasWebGL() {
    return !!(window.THREE && window.WebGLRenderingContext);
  }

  function makeLabelTexture(text, { color = '#eef5f6', italic = true, bg = null, size = 34 } = {}) {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const font = `${italic ? 'italic ' : '600 '}${size}px Georgia, serif`;
    ctx.font = font;
    const textW = Math.ceil(ctx.measureText(text).width);
    c.width = Math.max(120, textW + 40);
    c.height = 72;
    ctx.clearRect(0, 0, c.width, c.height);
    if (bg) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(10, 12, c.width - 20, c.height - 24, 14);
      ctx.fill();
    }
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10, 26, 35, 0.88)';
    ctx.strokeText(text, c.width / 2, c.height / 2);
    ctx.fillStyle = color;
    ctx.fillText(text, c.width / 2, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { tex, aspect: c.width / c.height };
  }

  function addLabel(group, text, pos, opts = {}) {
    const { tex, aspect } = makeLabelTexture(text, opts);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    const sc = opts.scale || 0.42;
    sp.scale.set(sc * aspect, sc, 1);
    sp.position.set(pos[0], pos[1], pos[2]);
    sp.renderOrder = 20;
    group.add(sp);
    return sp;
  }

  function addArrow(group, from, to, color = 0xe8b059, radius = 0.032, headRatio = 0.24) {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 1e-4) return;
    const headLen = Math.min(len * 0.42, Math.max(0.11, len * headRatio));
    const shaftLen = Math.max(0.01, len - headLen);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.12 });
    const holder = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 16), mat);
    shaft.position.y = shaftLen / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.45, headLen, 18), mat);
    head.position.y = shaftLen + headLen / 2;
    holder.add(shaft, head);
    holder.position.copy(a);
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    group.add(holder);
    return holder;
  }

  function addAxes(group, len = 1.58, labels = ['x', 'y', 'z']) {
    const dirs = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const axisMat = new THREE.LineBasicMaterial({ color: 0xc2dce0, transparent: true, opacity: 0.55, depthWrite: false });
    const negMat = new THREE.LineDashedMaterial({ color: 0x90b4bc, dashSize: 0.08, gapSize: 0.07, transparent: true, opacity: 0.35, depthWrite: false });
    dirs.forEach((d, i) => {
      const posGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(d[0] * len, d[1] * len, d[2] * len)
      ]);
      const pLine = new THREE.Line(posGeo, axisMat);
      pLine.renderOrder = 1;
      group.add(pLine);
      const negGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-d[0] * len * 0.92, -d[1] * len * 0.92, -d[2] * len * 0.92),
        new THREE.Vector3(0, 0, 0)
      ]);
      const negLine = new THREE.Line(negGeo, negMat);
      negLine.computeLineDistances();
      negLine.renderOrder = 1;
      group.add(negLine);
      addLabel(group, labels[i], [d[0] * (len + 0.11), d[1] * (len + 0.11), d[2] * (len + 0.11)], {
        color: i === 2 ? '#ffd29d' : '#dcebed',
        scale: 0.36
      });
    });
  }

  function addLigand(group, pos, { radius = 0.11, color = 0xb8dfd4, vacancy = false, label = '' } = {}) {
    if (vacancy) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.05, 0.02, 12, 28),
        new THREE.MeshBasicMaterial({ color: 0xf08c4b })
      );
      ring.position.set(...pos);
      group.add(ring);
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.72, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0xf08c4b, transparent: true, opacity: 0.25, roughness: 0.4, depthWrite: false })
      );
      core.renderOrder = 6;
      core.position.set(...pos);
      group.add(core);
    } else {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 24, 24),
        new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.14, emissive: 0x16332e, emissiveIntensity: 0.35 })
      );
      sphere.position.set(...pos);
      group.add(sphere);
    }
    if (label) addLabel(group, label, [pos[0], pos[1], pos[2] + radius + 0.14], { italic: false, scale: 0.26, color: '#cfe4e6' });
  }

  function addEdges(group, pts, pairs, color = 0x8cc0ca, opacity = 0.48) {
    const verts = [];
    for (const [i, j] of pairs) {
      verts.push(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[j]));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(verts);
    const mat = new THREE.LineDashedMaterial({ color, dashSize: 0.09, gapSize: 0.07, transparent: true, opacity, depthWrite: false });
    const segs = new THREE.LineSegments(geo, mat);
    segs.computeLineDistances();
    segs.renderOrder = 1;
    group.add(segs);
  }

  function buildLobeMeshData(evalFn, nTheta = 52, nPhi = 96, scale = 1.0) {
    // Mallas separadas para fase + y fase - cerrando en r=0 y uniendo j=nPhi con j=0 sin costura.
    const buildSide = sign => {
      const positions = [];
      for (let i = 0; i <= nTheta; i++) {
        const th = (Math.PI * i) / nTheta, st = Math.sin(th), ct = Math.cos(th);
        for (let j = 0; j < nPhi; j++) {
          const ph = (2 * Math.PI * j) / nPhi;
          const v = evalFn(th, ph) * sign;
          const r = v > 0 ? v * scale : 0;
          positions.push(r * st * Math.cos(ph), r * st * Math.sin(ph), r * ct);
        }
      }
      const indices = [];
      for (let i = 0; i < nTheta; i++) {
        const tm = (Math.PI * (i + 0.5)) / nTheta;
        for (let j = 0; j < nPhi; j++) {
          const jNext = (j + 1) % nPhi;
          const a = i * nPhi + j, b = (i + 1) * nPhi + j, c = (i + 1) * nPhi + jNext, d = i * nPhi + jNext;
          const ra = positions[a * 3] ** 2 + positions[a * 3 + 1] ** 2 + positions[a * 3 + 2] ** 2;
          const rb = positions[b * 3] ** 2 + positions[b * 3 + 1] ** 2 + positions[b * 3 + 2] ** 2;
          const rc = positions[c * 3] ** 2 + positions[c * 3 + 1] ** 2 + positions[c * 3 + 2] ** 2;
          const rd = positions[d * 3] ** 2 + positions[d * 3 + 1] ** 2 + positions[d * 3 + 2] ** 2;
          if (ra + rb + rc + rd > 1e-8) {
            indices.push(a, b, c, a, c, d);
          } else {
            const pm = (2 * Math.PI * (j + 0.5)) / nPhi;
            if (evalFn(tm, pm) * sign > 0) indices.push(a, b, c, a, c, d);
          }
        }
      }
      if (!indices.length) return null;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const normals = new Float32Array(geo.getAttribute('normal').array);
      geo.dispose();
      return { positions: new Float32Array(positions), normals, indices };
    };
    return { pos: buildSide(1), neg: buildSide(-1) };
  }

  function addParametricSurface(group, evalFn, {
    nTheta = 48, nPhi = 96, scale = 1.0,
    posColor = 0xea8648, negColor = 0x62bce8, opacity = 1.0
  } = {}) {
    const data = buildLobeMeshData(evalFn, nTheta, nPhi, scale);
    const buildMesh = (side, color) => {
      if (!side) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(side.positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(side.normals, 3));
      geo.setIndex(side.indices);
      const isTrans = opacity < 0.99;
      const mat = new THREE.MeshStandardMaterial({
        color, roughness: 0.30, metalness: 0.07,
        side: THREE.DoubleSide, transparent: isTrans, depthWrite: !isTrans, opacity
      });
      const mesh = new THREE.Mesh(geo, mat);
      if (isTrans) mesh.renderOrder = 5;
      group.add(mesh);
    };
    buildMesh(data.pos, posColor);
    buildMesh(data.neg, negColor);
  }

  function addRing(group, radius, z = 0, color = 0x70b6c9, opacity = 0.5, dashed = false) {
    const pts = [];
    for (let k = 0; k <= 64; k++) {
      const a = (2 * Math.PI * k) / 64;
      pts.push(new THREE.Vector3(radius * Math.cos(a), radius * Math.sin(a), z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = dashed
      ? new THREE.LineDashedMaterial({ color, dashSize: 0.08, gapSize: 0.06, transparent: true, opacity, depthWrite: false })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    line.renderOrder = 2;
    group.add(line);
  }

  function disposeObject(obj) {
    if (obj.userData && obj.userData.shared) return;
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    }
  }

  const activeStages = new Set();
  function pruneDisconnectedStages() {
    for (const s of [...activeStages]) {
      if (!s.canvas.isConnected) {
        s.dispose();
        activeStages.delete(s);
      }
    }
  }
  function createStage(canvas, options = {}) {
    pruneDisconnectedStages();
    const defaults = {
      view: options.view ?? 0.62,
      tilt: options.tilt ?? 0.34,
      zoom: options.zoom ?? 1,
      minTilt: options.minTilt ?? -1.35,
      maxTilt: options.maxTilt ?? 1.35,
      minZoom: options.minZoom ?? 0.68,
      maxZoom: options.maxZoom ?? 1.85,
      distance: options.distance ?? 5.9,
      fov: options.fov ?? 36
    };
    const camState = { view: defaults.view, tilt: defaults.tilt, zoom: defaults.zoom };
    if (!hasWebGL()) {
      return {
        webgl: false,
        state: camState,
        clear() {},
        render() {},
        setCamera() {},
        zoomBy() {},
        reset() {},
        dispose() {}
      };
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(defaults.fov, 1.2, 0.1, 45);
    camera.up.set(0, 0, 1);

    const hemi = new THREE.HemisphereLight(0xf3fafc, 0x162d38, 1.38);
    const key = new THREE.DirectionalLight(0xfff4e8, 1.75);
    key.position.set(4.5, -5.0, 6.2);
    const rim = new THREE.DirectionalLight(0x7acae8, 0.95);
    rim.position.set(-5.0, 4.5, -3.2);
    scene.add(hemi, key, rim);

    const root = new THREE.Group();
    scene.add(root);

    let rafId = 0;
    function syncSize() {
      const box = canvas.getBoundingClientRect();
      const w = Math.max(180, Math.round(box.width || canvas.clientWidth || 420));
      const h = Math.max(160, Math.round(box.height || canvas.clientHeight || 340));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(w * dpr), targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
      }
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function updateCamera() {
      const r = defaults.distance / camState.zoom;
      const ct = Math.cos(camState.tilt), st = Math.sin(camState.tilt);
      const ca = Math.cos(camState.view), sa = Math.sin(camState.view);
      // En vista por defecto (view≈0.62, tilt≈0.34), +x queda abajo-derecha, +y abajo-izquierda, +z arriba.
      camera.position.set(r * ct * sa, -r * ct * ca, r * st);
      camera.lookAt(0, 0, 0);
    }

    function renderNow() {
      if (!canvas.isConnected) return;
      syncSize();
      updateCamera();
      renderer.render(scene, camera);
    }

    function scheduleRender() {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        renderNow();
      });
    }

    function clear() {
      root.traverse(disposeObject);
      root.clear();
    }

    function setCamera(v, t, z) {
      if (v !== undefined) camState.view = v;
      if (t !== undefined) camState.tilt = clamp(t, defaults.minTilt, defaults.maxTilt);
      if (z !== undefined) camState.zoom = clamp(z, defaults.minZoom, defaults.maxZoom);
      options.onCameraChange?.(camState);
      renderNow();
    }

    function zoomBy(delta) {
      setCamera(camState.view, camState.tilt, camState.zoom + delta);
    }

    function resetCamera() {
      setCamera(defaults.view, defaults.tilt, defaults.zoom);
      options.onReset?.(camState);
    }

    // Controles de puntero y teclado; la rueda del ratón no se intercepta para mantener el scroll del documento.
    let drag = null;
    canvas.onpointerdown = e => {
      if (e.button !== 0) return;
      drag = [e.clientX, e.clientY, camState.view, camState.tilt];
      canvas.setPointerCapture?.(e.pointerId);
      canvas.focus({ preventScroll: true });
    };
    canvas.onpointermove = e => {
      if (!drag) return;
      const view = drag[2] - (e.clientX - drag[0]) * 0.011;
      const tilt = clamp(drag[3] + (e.clientY - drag[1]) * 0.011, defaults.minTilt, defaults.maxTilt);
      camState.view = view;
      camState.tilt = tilt;
      options.onCameraChange?.(camState);
      scheduleRender();
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
    canvas.onkeydown = e => {
      if (e.key === 'ArrowLeft') setCamera(camState.view - 0.12, camState.tilt);
      else if (e.key === 'ArrowRight') setCamera(camState.view + 0.12, camState.tilt);
      else if (e.key === 'ArrowUp') setCamera(camState.view, camState.tilt + 0.10);
      else if (e.key === 'ArrowDown') setCamera(camState.view, camState.tilt - 0.10);
      else if (e.key === '+' || e.key === '=') zoomBy(0.1);
      else if (e.key === '-') zoomBy(-0.1);
      else if (e.key === 'Home') resetCamera();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };

    const observer = new ResizeObserver(() => {
      if (canvas.isConnected) scheduleRender();
      else observer.disconnect();
    });
    observer.observe(canvas);
    let contextWasLost = false;
    const onContextLost = e => { e.preventDefault(); contextWasLost = true; };
    const onContextRestored = () => { contextWasLost = false; renderNow(); };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    renderNow();

    const api = {
      webgl: true,
      canvas,
      root,
      scene,
      camera,
      state: camState,
      clear,
      render: renderNow,
      scheduleRender,
      setCamera,
      zoomBy,
      reset: resetCamera,
      dispose() {
        observer.disconnect();
        canvas.removeEventListener('webglcontextlost', onContextLost);
        canvas.removeEventListener('webglcontextrestored', onContextRestored);
        try {
          if (!contextWasLost && !renderer.getContext()?.isContextLost()) clear();
          renderer.dispose();
        } catch { /* Ignorar si el contexto ya fue liberado por el navegador */ }
        activeStages.delete(api);
      }
    };
    activeStages.add(api);
    return api;
  }

  window.Motor3D = {
    createStage,
    buildLobeMeshData,
    addLabel,
    addArrow,
    addAxes,
    addLigand,
    addEdges,
    addParametricSurface,
    addRing
  };
})();
