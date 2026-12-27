/* A deterministic orthographic height-field illustration. No data, textures,
 * libraries or continuous background animation are needed for this figure. */
(() => {
  'use strict';

  const canvas = document.getElementById('surface-canvas');
  const figure = document.getElementById('surface');
  if (canvas && figure) {
    let ctx;
    try { ctx = canvas.getContext('2d', { alpha: true }); } catch { /* fallback below */ }
    if (ctx) initSurface(canvas, figure, ctx);
    else {
      canvas.hidden = true;
      const fallback = document.createElement('p');
      fallback.className = 'surface-fallback';
      fallback.textContent = 'Two smooth Gaussian fields, a sinusoidal term and their level sets form a continuous surface.';
      canvas.after(fallback);
    }
  }

  // z is an illustrative scalar field, not measured data. The contour lines
  // below are actual intersections with horizontal planes at fixed z values.
  function height(x, y) {
    return 0.86 * Math.exp(-1.52 * ((x + 0.52) ** 2 + (y + 0.28) ** 2))
      - 0.65 * Math.exp(-2.2 * ((x - 0.61) ** 2 + (y - 0.03) ** 2))
      + 0.16 * Math.sin(3.1 * x + 1.6 * y)
      - 0.1 * x * y;
  }

  function initSurface(canvas, figure, ctx) {
    const resolution = 36;
    const n = resolution + 1;
    const range = 1.45;
    const step = (range * 2) / resolution;
    const baseZ = -0.89;
    const points = [];
    const cells = [];
    const levels = Array.from({ length: 15 }, (_, i) => (i - 7) * 0.12);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const x = -range + col * step;
        const y = -range + row * step;
        points.push({ x, y, z: height(x, y) });
      }
    }

    // Each quad is split into two triangles for unambiguous contour segments.
    // On each edge, linearly interpolate where the selected isovalue crosses.
    function contourSegments(vertices) {
      const segments = [];
      const triangles = [[vertices[0], vertices[1], vertices[2]], [vertices[0], vertices[2], vertices[3]]];
      for (const tri of triangles) {
        const lo = Math.min(...tri.map(p => p.z)), hi = Math.max(...tri.map(p => p.z));
        for (const level of levels) {
          if (level <= lo || level > hi) continue;
          const intersections = [];
          for (let k = 0; k < 3; k++) {
            const a = tri[k], b = tri[(k + 1) % 3];
            if ((a.z < level) === (b.z < level)) continue;
            const t = (level - a.z) / (b.z - a.z);
            intersections.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: level });
          }
          if (intersections.length === 2) segments.push({ a: intersections[0], b: intersections[1], level });
        }
      }
      return segments;
    }

    for (let row = 0; row < resolution; row++) {
      for (let col = 0; col < resolution; col++) {
        const i = row * n + col;
        const vertices = [points[i], points[i + 1], points[i + n + 1], points[i + n]];
        const center = { x: vertices[0].x + step / 2, y: vertices[0].y + step / 2 };
        const dx = (vertices[1].z + vertices[2].z - vertices[0].z - vertices[3].z) / (2 * step);
        const dy = (vertices[3].z + vertices[2].z - vertices[0].z - vertices[1].z) / (2 * step);
        const light = (0.42 * dx + 0.55 * dy + 0.72) / Math.hypot(dx, dy, 1);
        const z = height(center.x, center.y);
        const t = Math.max(0, Math.min(1, 0.29 + 0.45 * light + 0.17 * z));
        const dark = [99, 117, 91], bright = [232, 231, 209];
        const shade = dark.map((c, k) => Math.round(c + (bright[k] - c) * t));
        cells.push({ vertices, center, color: `rgb(${shade.join(',')})`, segments: contourSegments(vertices), row, col });
      }
    }

    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let angle = -0.70, elevation = 0.63, targetAngle = angle, targetElevation = elevation;

    const rawProject = (p, cosA, sinA, elev) => {
      const depth = p.x * sinA + p.y * cosA;
      return { x: p.x * cosA - p.y * sinA, y: depth * Math.sin(elev) - p.z * Math.cos(elev), depth };
    };

    function draw() {
      if (!w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const raw = p => rawProject(p, ca, sa, elevation);
      const corners = [points[0], points[resolution], points[n * n - 1], points[n * resolution]];
      const ground = corners.map(p => ({ ...p, z: baseZ }));
      const projected = [...points, ...ground].map(raw);
      const minX = Math.min(...projected.map(p => p.x)), maxX = Math.max(...projected.map(p => p.x));
      const minY = Math.min(...projected.map(p => p.y)), maxY = Math.max(...projected.map(p => p.y));
      const scale = Math.min((w * 0.93) / (maxX - minX), (h * 0.84) / (maxY - minY));
      const offsetX = w / 2 - (minX + maxX) * scale / 2;
      const offsetY = h / 2 - (minY + maxY) * scale / 2 - 3;
      const project = p => {
        const q = raw(p);
        return { x: q.x * scale + offsetX, y: q.y * scale + offsetY };
      };
      function path(vertices, close = true) {
        ctx.beginPath();
        vertices.forEach((p, i) => {
          const q = project(p);
          if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
        });
        if (close) ctx.closePath();
      }

      // The offset base shadows suggest scale and ground the small sculpture.
      for (let i = 3; i >= 1; i--) {
        path(ground.map(p => ({ x: p.x + 0.04 * i, y: p.y + 0.055 * i, z: baseZ - 0.02 })));
        ctx.fillStyle = `rgba(34,48,36,${0.036 + (3 - i) * 0.014})`;
        ctx.fill();
      }

      const edges = [];
      for (let k = 0; k < resolution; k++) {
        edges.push([points[k], points[k + 1]], [points[k * n + resolution], points[(k + 1) * n + resolution]],
          [points[resolution * n + k + 1], points[resolution * n + k]], [points[(k + 1) * n], points[k * n]]);
      }
      const faces = [];
      cells.forEach(cell => faces.push({ ...cell, depth: cell.center.x * sa + cell.center.y * ca, kind: 'top' }));
      for (const [a, b] of edges) {
        const depth = (raw(a).depth + raw(b).depth) / 2;
        faces.push({ kind: 'side', depth: depth - 0.0001, vertices: [a, b, { ...b, z: baseZ }, { ...a, z: baseZ }],
          color: Math.abs(a.x - b.x) > 0 ? '#718168' : '#838e73' });
      }
      faces.sort((a, b) => a.depth - b.depth);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const face of faces) {
        path(face.vertices);
        ctx.fillStyle = face.color;
        ctx.fill();
        // Cover anti-aliased cracks without adding a false outline to every cell.
        ctx.strokeStyle = face.color;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        if (face.kind === 'side') {
          path([face.vertices[0], face.vertices[1]], false);
          ctx.strokeStyle = 'rgba(44,61,42,.38)';
          ctx.lineWidth = 0.75;
          ctx.stroke();
          continue;
        }
        for (const seg of face.segments) {
          const a = project(seg.a), b = project(seg.b);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          const accent = Math.abs(seg.level) < 1e-9;
          ctx.strokeStyle = accent ? '#9b4f32' : 'rgba(43,62,43,.62)';
          ctx.lineWidth = accent ? 1.42 : 0.78;
          ctx.stroke();
        }
        // Fine parametric lines provide the tactile ruling of an engraved plate.
        if (face.row % 3 === 0) {
          path([face.vertices[0], face.vertices[1]], false);
          ctx.strokeStyle = 'rgba(248,246,232,.27)'; ctx.lineWidth = 0.55; ctx.stroke();
        }
      }
    }

    function tick() {
      raf = 0;
      if (!visible || document.hidden) return;
      if (motion.matches) { angle = targetAngle = -0.70; elevation = targetElevation = 0.63; draw(); return; }
      angle += (targetAngle - angle) * 0.19;
      elevation += (targetElevation - elevation) * 0.19;
      draw();
      if (Math.abs(targetAngle - angle) + Math.abs(targetElevation - elevation) > 0.001) schedule();
    }
    function schedule() {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function resize() {
      const box = canvas.getBoundingClientRect();
      w = box.width; h = box.height;
      if (w <= 0 || h <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(1400000 / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      schedule();
    }
    const reset = () => { targetAngle = -0.70; targetElevation = 0.63; schedule(); };
    figure.addEventListener('pointermove', event => {
      if (motion.matches || event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      targetAngle = -0.70 + ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.27;
      targetElevation = 0.63 + ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.13;
      schedule();
    }, { passive: true });
    figure.addEventListener('pointerleave', reset, { passive: true });
    if (typeof motion.addEventListener === 'function') motion.addEventListener('change', reset);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) schedule();
        else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }, { rootMargin: '40px' }).observe(canvas);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
      else schedule();
    });
    resize();
  }

  // The following generic, illustrative example is intentionally independent of
  // any measured research implementation or benchmark.
  document.querySelectorAll('[data-ranking-demo]').forEach((root, index) => {
    const id = `ranking-bound-${index + 1}`;
    root.innerHTML = `
      <div class="rank-demo-header"><h3>A top-k bound, in practice</h3><p>Illustrative scores only. This is not an experimental result.</p></div>
      <div class="rank-demo-grid">
        <div class="rank-demo-rows" aria-label="Three known candidates with exact scores">
          <div class="rank-demo-row"><span>A</span><span class="rank-demo-track"><span style="--score:92%"></span></span><strong>0.92</strong></div>
          <div class="rank-demo-row"><span>B</span><span class="rank-demo-track"><span style="--score:80%"></span></span><strong>0.80</strong></div>
          <div class="rank-demo-row rank-demo-cutoff"><span>C</span><span class="rank-demo-track"><span style="--score:68%"></span></span><strong>0.68</strong></div>
          <div class="rank-demo-row rank-demo-candidate"><span>D</span><span class="rank-demo-track"><span data-ranking-bar style="--score:50%"></span></span><strong data-ranking-value>≤ 0.50</strong></div>
        </div>
        <div class="rank-demo-control">
          <label for="${id}">Upper bound for candidate D</label>
          <input id="${id}" type="range" min="0" max="100" value="50" step="1" aria-describedby="${id}-note">
          <div class="rank-demo-ticks"><span>0.00</span><span>1.00</span></div>
          <output aria-live="polite" data-ranking-status for="${id}"></output>
          <p id="${id}-note">The third-highest known score is 0.68. If D's bound is strictly lower, its exact score is unnecessary for this top-three decision. A tie may require scoring.</p>
        </div>
      </div>`;
    const input = root.querySelector('input');
    const bar = root.querySelector('[data-ranking-bar]');
    const value = root.querySelector('[data-ranking-value]');
    const status = root.querySelector('[data-ranking-status]');
    const update = () => {
      const bound = Number(input.value);
      bar.style.setProperty('--score', `${bound}%`);
      value.textContent = `≤ ${(bound / 100).toFixed(2)}`;
      input.setAttribute('aria-valuetext', `${(bound / 100).toFixed(2)}`);
      const reject = bound < 68;
      root.classList.toggle('rank-demo-reject', reject);
      status.textContent = reject ? 'D can be skipped safely.' : 'D must be scored before deciding.';
    };
    input.addEventListener('input', update);
    update();
  });
})();
