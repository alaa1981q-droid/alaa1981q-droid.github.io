// المجسم: من جوّه (طابق واحد بلا سقف) ومن برّه (البيت كامل)
if (THREE.ColorManagement) THREE.ColorManagement.enabled = true;
const FACADES = { yellow: { n: 'طابوق أصفر', c: '#d8b57a', t: 'brick', trim: '#f3e6c8', fr: '#5a3b22', dot: '#d8b57a' }, stone: { n: 'حجر حلّان', c: '#e6dcc6', t: 'stone', trim: '#fffaf0', fr: '#3a3f47', dot: '#e6dcc6' }, white: { n: 'أبيض حديث', c: '#f5f4f0', t: '', trim: '#8a5a34', fr: '#24282e', dot: '#f5f4f0' }, red: { n: 'جفقيم أحمر', c: '#a9573d', t: 'brick', trim: '#f0e3d3', fr: '#2d2a28', dot: '#a9573d' } };
class View3D {
  constructor(el) {
    this.el = el; const r = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.outputEncoding = THREE.sRGBEncoding;
    el.appendChild(r.domElement); r.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    this.cam = new THREE.PerspectiveCamera(38, 1, 0.5, 400); this.tx = {}; this.mats = {}; this.th = 0.6; this.ph = 0.95; this.rad = 30; this.tg = new THREE.Vector3(); this.controls();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el);
  }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.draw(); }
  draw() { if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; this.now(); }); }
  now() { if (!this.sc) return; const { th, ph, rad, tg, cam } = this; cam.position.set(tg.x + rad * Math.sin(ph) * Math.sin(th), tg.y + rad * Math.cos(ph), tg.z + rad * Math.sin(ph) * Math.cos(th)); cam.lookAt(tg); this.r.render(this.sc, cam); }
  controls() {
    const P = new Map(), c = this.r.domElement; let last = null;
    const st = () => { const a = [...P.values()]; return a.length < 2 ? { x: a[0].x, y: a[0].y, d: 0 } : { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; };
    c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (_) {} P.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = st(); });
    c.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = st(), dx = n.x - last.x, dy = n.y - last.y;
      if (P.size < 2 && !e.shiftKey) { this.th -= dx * 0.007; this.ph = Math.max(0.12, Math.min(1.5, this.ph - dy * 0.006)); } else { if (last.d && n.d) this.zoom(last.d / n.d); const k = this.rad * 0.0016, s = Math.sin(this.th), q = Math.cos(this.th); this.tg.x -= (dx * q + dy * s) * k; this.tg.z -= (-dx * s + dy * q) * k; }
      last = n; this.draw(); });
    const up = e => { P.delete(e.pointerId); if (P.size) last = st(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.1 : 0.9); this.draw(); }, { passive: false });
  }
  zoom(k) { this.rad = Math.max(6, Math.min(this.maxR || 90, this.rad * k)); }
  tex(kind) {
    if (this.tx[kind]) return this.tx[kind]; const c = document.createElement('canvas'), S = c.width = c.height = 256, g = c.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
    const bricks = (nx, ny, gap, v) => { g.fillStyle = '#cfc8bd'; g.fillRect(0, 0, S, S); const w = S / nx, h = S / ny; for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) { const l = Math.floor(rnd(255 - v, 255)); g.fillStyle = `rgb(${l},${l - 3},${l - 7})`; g.fillRect(i * w + (j % 2 ? w / 2 : 0) + gap / 2, j * h + gap / 2, w - gap, h - gap); } };
    if (kind === 'brick') bricks(4, 12, 3, 38); else if (kind === 'stone') bricks(2, 4, 3, 22);
    else if (kind === 'tile') { g.strokeStyle = '#d5d0c6'; g.lineWidth = 3; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const l = Math.floor(rnd(244, 255)); g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(i * 128, j * 128, 128, 128); g.strokeRect(i * 128, j * 128, 128, 128); } }
    else if (kind === 'wood') { for (let j = 0; j < 8; j++) { const l = Math.floor(rnd(214, 255)); g.fillStyle = `rgb(${l},${l - 4},${l - 10})`; g.fillRect(0, j * 32, S, 32); g.fillStyle = 'rgba(80,50,20,.28)'; g.fillRect(0, j * 32, S, 2); g.fillRect(rnd(0, S), j * 32, 2, 32); } }
    else if (kind === 'grass') for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(40, 90)},${rnd(90, 150)},40,.22)`; g.fillRect(rnd(0, S), rnd(0, S), 2, 5); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return this.tx[kind] = t;
  }
  // مادة خفيفة حتى المجسم يفتح بسرعة على الموبايلات الضعيفة
  mat(c, t, o = {}) { const { roughness, metalness, ...q } = o, k = c + (t || '') + JSON.stringify(q); return this.mats[k] || (this.mats[k] = new THREE.MeshLambertMaterial({ color: c, map: t ? this.tex(t) : null, ...q })); }
  // صندوق بإحداثيات الخارطة، وخامته محسوبة بالمتر
  box(x, y, w, h, z0, z1, m, S = 1.2, shadow = true) {
    if (w < 0.005 || h < 0.005 || z1 - z0 < 0.005) return; const H = z1 - z0, g = new THREE.BoxGeometry(w, H, h);
    if (m.map) { const u = g.attributes.uv, d = [[h, H], [h, H], [w, h], [w, h], [w, H], [w, H]]; for (let i = 0; i < 24; i++) { const f = i >> 2; u.setXY(i, u.getX(i) * d[f][0] / S, u.getY(i) * d[f][1] / S); } }
    const b = new THREE.Mesh(g, m); b.position.set(x + w / 2 - this.cx, z0 + H / 2, this.cy - y - h / 2); b.castShadow = shadow; b.receiveShadow = true; this.gr.add(b); return b;
  }
  mesh(g, m, x, y, z) { const b = new THREE.Mesh(g, m); b.position.set(x - this.cx, z, this.cy - y); b.castShadow = b.receiveShadow = true; this.gr.add(b); return b; }
  furniture(p, fl, base) {
    for (const i of furn(p, fl)) {
      if (i.k === 'box') { this.box(i.x, i.y, i.w, i.h, base + i.z0, base + i.z1, this.mat(i.c)); }
      else if (i.k === 'cyl') this.mesh(new THREE.CylinderGeometry(i.r, i.r, i.z1 - i.z0, 20), this.mat(i.c), i.x, i.y, base + (i.z0 + i.z1) / 2);
      else if (i.k === 'ball') { const b = this.mesh(new THREE.IcosahedronGeometry(i.r * 1.15, 1), this.mat(i.c, 0, { flatShading: true }), i.x, i.y, base + (i.z0 + i.z1) / 2 + 0.05); b.scale.y = Math.max(0.8, (i.z1 - i.z0) / 2 / i.r); }
      else if (i.k === 'tree') { this.mesh(new THREE.CylinderGeometry(0.09, 0.14, i.z1 * 0.55, 8), this.mat('#7a5534'), i.x, i.y, base + i.z1 * 0.27); for (const [a, b, c, s] of [[0, 0, 0, 1], [0.35, 0.2, -0.2, 0.75], [-0.3, -0.25, -0.12, 0.8]]) this.mesh(new THREE.IcosahedronGeometry(i.r * 1.25 * s, 1), this.mat(i.c, 0, { flatShading: true }), i.x + a * i.r * 1.6, i.y + b * i.r * 1.6, base + i.z1 * 0.75 + c); }
      else if (i.k === 'car') { const c = this.mat('#c9402f', 0, { roughness: 0.35, metalness: 0.3 }), gl = this.mat('#26323f', 0, { roughness: 0.1 }); this.box(i.x - 0.88, i.y - 2.1, 1.76, 4.2, base + 0.32, base + 0.85, c); this.box(i.x - 0.75, i.y - 1.35, 1.5, 2.3, base + 0.85, base + 1.38, gl); this.box(i.x - 0.77, i.y - 1.15, 1.54, 1.85, base + 1.36, base + 1.44, c); for (const a of [-0.8, 0.8]) for (const b of [-1.3, 1.3]) { const w = this.mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 18), this.mat('#1c1c1c'), i.x + a, i.y + b, base + 0.33); w.rotation.z = Math.PI / 2; } }
    }
  }
  label(s, x, y, z) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 128; g.font = '700 60px Alexandria,Tahoma'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = Math.min(500, g.measureText(s).width + 50); g.fillStyle = 'rgba(20,40,74,.86)'; g.beginPath(); g.moveTo(256 - w / 2 + 30, 14); g.arcTo(256 + w / 2, 14, 256 + w / 2, 114, 30); g.arcTo(256 + w / 2, 114, 256 - w / 2, 114, 30); g.arcTo(256 - w / 2, 114, 256 - w / 2, 14, 30); g.arcTo(256 - w / 2, 14, 256 + w / 2, 14, 30); g.fill(); g.fillStyle = '#fff'; g.fillText(s, 256, 68);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); q.scale.set(2.5, 0.625, 1); q.position.set(x - this.cx, z, this.cy - y); q.renderOrder = 9; this.gr.add(q); this.own.push(t, q.material);
  }
  walls(F, base, H, cut, m, o) {
    const T = 0.2, glass = this.mat('#8fc3e6', 0, { transparent: true, opacity: 0.55, roughness: 0.1 }), fr = this.mat(o.frame), end = T / 2 - 0.002, top = base + Math.min(H, cut);
    for (const w of wallLines(F)) {
      const at = w.at - T / 2, B = (a, b, z0, z1, mm, th = T) => { z1 = Math.min(z1, top); if (b - a < 0.01 || z1 - z0 < 0.01) return; w.o === 'h' ? this.box(a, w.at - th / 2, b - a, th, z0, z1, mm) : this.box(w.at - th / 2, a, th, b - a, z0, z1, mm); };
      if (!w.full) { B(w.a, w.b, base, base + 1, m); B(w.a - 0.02, w.b + 0.02, base + 1, base + 1.07, this.mat(o.trim), 0.28); continue; }
      const cuts = [...F.doors.map(q => ({ ...q, d: 1 })), ...F.wins].filter(q => q.o === w.o && Math.abs(q.at - w.at) < 0.02 && q.c > w.a && q.c < w.b).sort((a, b) => a.c - b.c); let p = w.a - end;
      for (const q of cuts) { const a = q.c - q.w / 2, b = q.c + q.w / 2; if (a < p - 0.05) continue; B(p, a, base, base + H, m);
        if (q.d) { const dh = q.kind === 'open' ? 2.5 : 2.15; B(a, b, base + dh, base + H, m); if (q.kind !== 'open') this.door(q, base, Math.min(top - base, 2.1), o); }
        else { const wet = WET.includes(q.r.t), z0 = base + (wet ? 1.6 : 0.9), z1 = base + (wet ? 2.2 : 2.2); B(a, b, base, z0, m); B(a, b, z1, base + H, m); B(a, b, z0, z1, glass, 0.05); B(a, b, z0, z0 + 0.07, fr, 0.26); B(a, b, z1 - 0.07, z1, fr, 0.26); B(a, a + 0.06, z0, z1, fr, 0.1); B(b - 0.06, b, z0, z1, fr, 0.1); if (!wet) B(q.c - 0.025, q.c + 0.025, z0, z1, fr, 0.09); }
        p = b; }
      B(p, w.b + end, base, base + H, m);
    }
  }
  door(q, base, h, o) {
    const l = leaf(q), ang = o.outside ? 0 : 1.25, g = new THREE.Group(), main = q.kind === 'main', b = new THREE.Mesh(new THREE.BoxGeometry(q.w, h, 0.06), this.mat(main ? '#6b3a1e' : '#a87647', 'wood')); b.castShadow = b.receiveShadow = true; b.position.set(q.w / 2, h / 2, 0); g.add(b);
    if (main && h > 1.2) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.14), this.mat('#d9b25a', 0, { metalness: 0.6, roughness: 0.3 })); k.position.set(q.w - 0.13, 1.05, 0); g.add(k); }
    const dir = Math.sign(l.o - l.h), u = q.o === 'h' ? [dir, 0] : [0, dir], n = q.o === 'h' ? [0, l.s] : [l.s, 0], vx = Math.cos(ang) * u[0] + Math.sin(ang) * n[0], vy = Math.cos(ang) * u[1] + Math.sin(ang) * n[1];
    g.rotation.y = Math.atan2(vy, vx); const P = q.o === 'h' ? [l.h, q.at] : [q.at, l.h]; g.position.set(P[0] - this.cx, base, this.cy - P[1]); this.gr.add(g);
  }
  stairs(r, base, H, cut) { const m = this.mat('#e9e3d8'), lt = r.h - 1.95, c = r.x + r.w / 2, n = 10, s = H / 20, mx = base + cut; for (let i = 0; i < 9; i++) { const y = r.y + 1 + lt * i / 9, t = lt / 9; this.box(r.x + 0.1, y, r.w / 2 - 0.13, t, base, Math.min(mx, base + s * (i + 1)), m); this.box(c + 0.03, y, r.w / 2 - 0.13, t, Math.max(base, base + s * (18 - i) - 0.25), Math.min(mx, base + s * (19 - i)), m); } this.box(r.x + 0.1, r.y + 1 + lt, r.w - 0.2, 0.85, base + s * n - 0.2, Math.min(mx, base + s * n), m); }
  floorMat(r) { const t = r.t; if (r.paved || t === 'garage') return this.mat('#cfc9bd', 'tile'); if (['garden', 'side', 'yard'].includes(t)) return this.mat('#8dbb62', 'grass'); if (['bed', 'kids', 'office', 'living'].includes(t)) return this.mat('#d3a877', 'wood'); if (t === 'pray') return this.mat('#a9c8b4', 'tile'); if (WET.includes(t)) return this.mat('#bfe0e6', 'tile'); if (t === 'kitchen') return this.mat('#efe2bd', 'tile'); if (t === 'terrace' || t === 'balcony') return this.mat('#d9c7ae', 'tile'); if (t === 'well') return this.mat('#c9ccd0', 'tile'); return this.mat('#f0e8d8', 'tile'); }
  // o: {mode:'in'|'out', fl, style, poly}
  build(p, o, keep) {
    if (this.sc) this.free(); this.own = []; const sc = this.sc = new THREE.Scene(), sky = '#bfe0f5'; sc.background = new THREE.Color(o.mode === 'in' ? '#e6eef9' : sky); this.gr = new THREE.Group(); sc.add(this.gr);
    const b = bounds(p, o), W = b.x1 - b.x0, D = b.y1; this.cx = (b.x0 + b.x1) / 2; this.cy = D / 2;
    sc.add(new THREE.HemisphereLight('#ffffff', '#a89878', 0.5)); const sun = new THREE.DirectionalLight('#fff0d6', 0.68), R = Math.max(W, D) * 0.8 + 4; sun.position.set(-W * 0.9 - 6, 24, D * 0.55 + 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sc.add(sun);
    const st = FACADES[o.style] || FACADES.yellow, SH = 3.2, G = 0.15;
    if (o.mode === 'in') {
      const F = p.floors[o.fl], cut = 1.5; this.box(b.x0 - 0.4, -0.4, W + 0.8, D + 0.8, -0.45, -0.2, this.mat('#c6d3e6'));
      if (o.poly) this.ground(o.poly, -0.19, o.fl ? this.mat('#dfe6ef') : this.mat('#8dbb62', 'grass'));
      for (const r of F.rooms) if (r.t !== 'void') { const m = this.box(r.x, r.y, r.w, r.h, -0.2, r.t === 'well' && o.fl ? -0.1 : 0, this.floorMat(r)); if (m) m.castShadow = false; }
      this.walls(F, 0, 3, cut, this.mat('#f7f3ea'), { frame: '#4a5a72', trim: '#c9b28e' }); const s = F.rooms.find(r => r.t === 'stairs'); this.stairs(s, 0, SH, cut); this.furniture(p, o.fl, 0);
      if (o.labels) for (const r of F.rooms) if (r.name && !OPEN.has(r.t) && !['lobby', 'corr', 'store', 'entry'].includes(r.t)) this.label(r.name, r.x + r.w / 2, r.y + r.h / 2, 1.9);
    } else {
      const wall = this.mat(st.c, st.t || null), trim = this.mat(st.trim), N = p.floors.length, F0 = p.floors[0];
      const far = this.mesh(new THREE.CircleGeometry(150, 40), this.mat('#d9cfae'), this.cx, this.cy, -0.32); far.rotation.x = -Math.PI / 2; far.castShadow = false;
      const wide = W + 60, X = this.cx - wide / 2; this.box(X, -9, wide, 7, -0.3, -0.12, this.mat('#4d535c'), 1, false); this.box(X, -2, wide, 2, -0.3, 0.02, this.mat('#c9c4b8', 'tile'), 1, false); for (let x = X; x < X + wide; x += 3) this.box(x, -5.6, 1.6, 0.14, -0.12, -0.1, this.mat('#f4f1e6'), 1, false);
      this.box(b.x0, 0, W, D, -0.3, -0.02, this.mat('#cbbf9f'), 1, false); if (o.poly) this.ground(o.poly, 0, this.mat('#8dbb62', 'grass'));
      for (const r of F0.rooms) if (OPEN.has(r.t)) this.box(r.x, r.y, r.w, r.h, -0.1, r.t === 'garage' ? 0.05 : 0.04, this.floorMat(r)).castShadow = false; const wk = walkway(p); if (wk) this.box(wk.x, wk.y, wk.w, wk.h, 0, 0.08, this.mat('#d6cbb5', 'tile'));
      p.floors.forEach((F, fl) => {
        const z = G + fl * SH; for (const r of F.rooms) if (!OPEN.has(r.t) || r.t === 'terrace' || r.t === 'balcony') this.box(r.x - (fl ? 0.1 : 0), r.y - (fl ? 0.1 : 0), r.w + (fl ? 0.2 : 0), r.h + (fl ? 0.2 : 0), z - 0.2, z, this.floorMat(r));
        this.walls(F, z, SH - 0.2, 99, wall, { outside: true, frame: st.fr, trim: st.trim });
        // حزام السقف
        const roof = F.rooms.filter(r => !OPEN.has(r.t)); for (const r of roof) this.box(r.x - 0.16, r.y - 0.16, r.w + 0.32, r.h + 0.32, z + SH - 0.2, z + SH - 0.02, trim);
        // مظلات شبابيك الواجهة
        for (const q of F.wins) if (q.o === 'h' && q.r.band === 'A' && Math.abs(q.at - p.d.f) < 0.02) { this.box(q.c - q.w / 2 - 0.2, p.d.f - 0.55, q.w + 0.4, 0.5, z + 2.3, z + 2.38, trim); }
      });
      // السطح: ستارة وبيتونة وخزان
      const top = G + N * SH, L = p.floors[N - 1], par = { rooms: L.rooms.filter(r => !OPEN.has(r.t)), doors: [], wins: [] }, edgeOnly = wallLines(par).filter(w => { const m = (w.a + w.b) / 2; return true; });
      const inR = (x, y) => par.rooms.some(r => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
      for (const w of edgeOnly) { const n = Math.max(1, Math.round((w.b - w.a) / 0.25)), step = (w.b - w.a) / n; let s0 = null; for (let i = 0; i <= n; i++) { const m = w.a + (i + 0.5) * step, ex = i < n && (w.o === 'h' ? inR(m, w.at - 0.1) !== inR(m, w.at + 0.1) : inR(w.at - 0.1, m) !== inR(w.at + 0.1, m)); if (ex && s0 === null) s0 = w.a + i * step; if (!ex && s0 !== null) { const e = w.a + i * step; const B = (th, z0, z1, m, k) => w.o === 'h' ? this.box(s0 - k, w.at - th / 2, e - s0 + 2 * k, th, z0, z1, m) : this.box(w.at - th / 2, s0 - k, th, e - s0 + 2 * k, z0, z1, m); B(0.18, top - 0.02, top + 0.9, wall, 0.09); B(0.28, top + 0.9, top + 0.98, trim, 0.14); s0 = null; } } }
      const s = L.rooms.find(r => r.t === 'stairs'); this.box(s.x, s.y, s.w, s.h, top - 0.02, top + 2.5, wall); this.box(s.x - 0.15, s.y - 0.15, s.w + 0.3, s.h + 0.3, top + 2.5, top + 2.65, trim); const inn = s.x < p.BW / 2 ? s.x + s.w : s.x - 0.05; this.box(inn, s.y + 0.15, 0.05, 0.9, top, top + 2, this.mat('#6b3a1e', 'wood'));
      const tx = s.x + s.w / 2, ty = s.y + s.h - 1; this.mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 22), this.mat('#dfe7ee', 0, { roughness: 0.4 }), tx, ty, top + 3.35); this.mesh(new THREE.CylinderGeometry(0.2, 0.62, 0.2, 22), this.mat('#cfd9e2'), tx, ty, top + 4.05);
      this.furniture({ ...p, floors: [{ ...F0, rooms: F0.rooms.filter(r => OPEN.has(r.t) || r.t === 'stairs').map(r => r) }] }, 0, 0.05); p.floors.forEach((F, fl) => { if (fl) this.furniture({ ...p, floors: p.floors.map((f, i) => i === fl ? { ...f, rooms: f.rooms.filter(r => r.t === 'terrace' || r.t === 'balcony' || r.t === 'stairs') } : f) }, fl, G + fl * SH); });
      // طارمة الباب والسياج
      const e = F0.doors.find(q => q.kind === 'main'); if (p.d.f > 1.6) { this.box(e.c - 1.2, p.d.f - 1.4, 2.4, 1.4, G + 2.6, G + 2.8, trim); for (const a of [-1.05, 1.05]) this.mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.65, 14), trim, e.c + a, p.d.f - 1.25, G + 1.28); this.box(e.c - 1.1, p.d.f - 0.7, 2.2, 0.7, 0, G, this.mat('#e9e3d8')); } else this.box(e.c - 0.8, p.d.f - 0.6, 1.6, 0.55, G + 2.35, G + 2.45, trim);
      if (p.d.f > 0.8) this.fence(p, o, b, wall, trim, st, e, F0);
    }
    this.r.shadowMap.needsUpdate = true; const H = o.mode === 'in' ? 2 : G + p.floors.length * SH + 3;
    if (!keep) { this.tg.set(0, o.mode === 'in' ? 0 : H * 0.34, 0); const a = this.cam.aspect || 1, f = 2 * Math.tan(this.cam.fov * Math.PI / 360), t0 = o.mode === 'in' ? 0.35 : 0.62, wd = W * Math.cos(t0) + D * Math.sin(t0), need = Math.max(wd / (f * Math.min(a, 1.6)), (o.mode === 'in' ? D * 0.95 : H + D * 0.55) / f); this.rad = need * (o.mode === 'in' ? 1.06 : 1.02) + 4; this.maxR = this.rad * 2.2; this.th = o.mode === 'in' ? 0.35 : 0.62; this.ph = o.mode === 'in' ? 0.62 : 1.18; }
    this.draw();
  }
  ground(P, z, m) { const s = new THREE.Shape(P.map(q => new THREE.Vector2(q[0] - this.cx, q[1] - this.cy))), g = new THREE.ShapeGeometry(s), b = new THREE.Mesh(g, m); b.rotation.x = -Math.PI / 2; b.position.y = z; b.receiveShadow = true; this.gr.add(b); }
  fence(p, o, b, wall, trim, st, e, F0) {
    const h = 1.7, iron = this.mat(st.fr, 0, { metalness: 0.4, roughness: 0.5 }), P = o.poly || [[0, 0], [p.W, 0], [p.W, p.D], [0, p.D]], run = (A, B, hh) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 0.1) return; const m = this.mesh(new THREE.BoxGeometry(l, hh, 0.16), wall.map ? this.mat(st.c) : wall, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, hh / 2), a = Math.atan2(B[1] - A[1], B[0] - A[0]); m.rotation.y = a; const t = this.mesh(new THREE.BoxGeometry(l + 0.05, 0.07, 0.26), trim, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, hh + 0.03); t.rotation.y = a; };
    run(P[1], P[2], 2); run(P[2], P[3], 2); run(P[3], P[0], 2);
    const ga = F0.rooms.find(r => r.t === 'garage'), op = [[Math.max(P[0][0] + 0.1, e.c - 0.6), e.c + 0.6]]; if (ga) op.push([ga.x + 0.15, ga.x + ga.w - 0.15]); op.sort((m, n) => m[0] - n[0]); let x = P[0][0];
    for (const [a, c] of op) { if (a < x - 0.05) continue; if (a - x > 0.15) this.box(x, 0, a - x, 0.18, 0, h, wall); this.box(x - 0.02, -0.04, a - x + 0.04, 0.26, h, h + 0.08, trim); for (const q of [a, c]) { this.box(q - 0.16, -0.07, 0.32, 0.32, 0, h + 0.3, wall); this.box(q - 0.22, -0.13, 0.44, 0.44, h + 0.3, h + 0.4, trim); } for (let k = a + 0.24; k < c - 0.18; k += 0.16) this.box(k, 0.06, 0.05, 0.05, 0.12, h, iron); for (const z of [0.15, h * 0.55, h - 0.05]) this.box(a + 0.16, 0.05, c - a - 0.32, 0.07, z, z + 0.07, iron); x = c; }
    if (P[1][0] - x > 0.15) { this.box(x, 0, P[1][0] - x, 0.18, 0, h, wall); this.box(x - 0.02, -0.04, P[1][0] - x + 0.04, 0.26, h, h + 0.08, trim); }
  }
  free() { this.sc.traverse(m => { if (m.geometry) m.geometry.dispose(); }); (this.own || []).forEach(t => t.dispose()); }
  shot() { this.now(); return this.r.domElement.toDataURL('image/jpeg', 0.92); }
}
