// الأثاث: قائمة وحدة يستعملها الرسم والمجسم. c لون المجسم، f لون الرسم، z0-z1 الارتفاع
function furn(p, fl) {
  const F = p.floors[fl], out = [], wood = '#a9794b', white = '#fbfaf6', BW = p.BW; let gid = '', gt = ''; // القطعة اللي نرسمها هسه، حتى تتحرك أجزاؤها سوا
  const box = (x, y, w, h, z1, c, o = {}) => { if (w > 0.05 && h > 0.05) out.push({ k: 'box', g: gid, t: gt, x, y, w, h, z0: 0, z1, c, f: '#fff', rx: 0.06, ...o }); };
  const cyl = (x, y, r, z1, c, o = {}) => out.push({ k: 'cyl', g: gid, t: gt, x, y, r, z0: 0, z1, c, f: '#fff', ...o });
  const plant = (x, y, r = 0.24) => { cyl(x, y, r * 0.7, 0.4, '#b5653c', { f: '#e3b79d' }); out.push({ k: 'ball', g: gid, t: gt, x, y, r, z0: 0.35, z1: 1.1, c: '#4f9a4a', f: '#9fcf7f' }); };
  const doors = F.doors, side = wcSide(p); // المرافق ما تواجه القبلة ولا تستدبرها
  // هل المكان فاضي من باب؟
  const clear = (x, y, w, h) => !doors.some(q => { const a = q.c - q.w / 2, b = q.c + q.w / 2, g = 0.85, r = q.o === 'h' ? [a, q.at - g, b, q.at + g] : [q.at - g, a, q.at + g, b]; return x < r[2] - 0.02 && x + w > r[0] + 0.02 && y < r[3] - 0.02 && y + h > r[1] + 0.02; });
  for (const r of F.rooms) {
    const g = 0.13, x0 = r.x + g, x1 = r.x + r.w - g, y0 = r.y + g, y1 = r.y + r.h - g, W = x1 - x0, H = y1 - y0;
    const L = r.x + r.w / 2 <= BW / 2 + 0.01, front = r.band === 'A';
    const X = (w, off = 0) => L ? x0 + off : x1 - w - off, Y = (h, off = 0) => front ? y0 + off : y1 - h - off;
    const put = (w, h, ox, oy, z, c, o) => box(X(w, ox), Y(h, oy), w, h, z, c, o);
    gid = gt = ''; const G = (n, t = '') => { gid = r.key + '/' + n; gt = t; };
    const opt = (w, h, ox, oy, z, c, o) => { if (ox + w <= W && oy + h <= H && clear(X(w, ox), Y(h, oy), w, h)) put(w, h, ox, oy, z, c, o); };
    if (r.t === 'bed') {
      const main = r.name === 'نوم رئيسية' || r.ens, bw = main ? 1.8 : 1.5, oy = Math.min(0.55, Math.max(0.05, H - bw - 1.25)), col = main ? '#5d7fb8' : ['#8fb3a5', '#c98f6b', '#8a9ccb'][(r.name || '').length + fl & 1 ? 0 : fl % 3];
      G('السرير', 'bed2'); put(Math.min(2.7, W - 0.2), Math.min(bw + 0.9, H - 0.2), 0.1, 0.02, 0.02, '#e9dcc6', { f: '#eef3fb', rx: 0.1, flat: 1 });
      put(0.1, bw + 0.1, 0, oy - 0.05, 1.1, wood, { f: '#d8b48c' }); put(2, bw, 0.1, oy, 0.45, white); put(1.35, bw + 0.02, 0.76, oy - 0.01, 0.52, col, { f: main ? '#b9cff5' : '#c9ddf0' });
      put(0.42, bw / 2 - 0.12, 0.18, oy + 0.07, 0.6, white); put(0.42, bw / 2 - 0.12, 0.18, oy + bw / 2 + 0.05, 0.6, white);
      if (oy >= 0.5) put(0.42, 0.42, 0, 0.02, 0.5, wood, { f: '#ecd9c0' }); opt(0.42, 0.42, 0, oy + bw + 0.08, 0.5, wood, { f: '#ecd9c0' });
      if (W > 3.1) { const h = Math.min(2.2, H - 1.45); if (h > 0.7) { G('الكنتور', 'ward'); const wx = L ? x1 - 0.6 : x0; let c = null; for (const k of [h, h * 0.75, h * 0.55]) for (const yy of [Y(k), front ? y1 - k : y0, (y0 + y1 - k) / 2]) if (!c && k > 0.7 && clear(wx, yy, 0.6, k)) c = [yy, k]; c = c || [Y(h), h]; box(wx, c[0], 0.6, c[1], 2.2, '#c9a377', { f: '#f0e0cb', line: 'h' }); } }
      G('الميز', 'dress'); if (W > 4.2 && H > 3.2) opt(1.1, 0.42, 2.5, 0, 0.75, wood, { f: '#ecd9c0' });
    } else if (r.t === 'kids') {
      G('الزولية', 'rug'); put(Math.min(1.8, W - 0.4), Math.min(1.4, H - 1.6), 1.0, 0.7, 0.02, '#f6c9a8', { f: '#fde6d6', rx: 0.3, flat: 1 });
      for (const [i, c] of [[0, '#e58f7b'], [1, '#6fa8dc']]) { const ox = i ? Math.min(W - 0.95, 2.4) : 0; G('السرير ' + (i + 1), 'bed1'); put(0.95, 1.9, ox, 0, 0.42, white); put(0.97, 1.25, ox - 0.01, 0.62, 0.5, c, { f: i ? '#bcd9f3' : '#f8cfc5' }); put(0.7, 0.36, ox + 0.12, 0.08, 0.55, white); }
      G('الميز', 'night'); put(0.5, 0.42, 1.2, 0, 0.55, wood, { f: '#ecd9c0' });
    } else if (r.t === 'recep' || r.t === 'living') {
      const c = r.t === 'recep' ? '#a4493d' : '#7d93b5', f = r.t === 'recep' ? '#efc3b4' : '#d3dff0', l1 = Math.min(H - 0.9, 3), l2 = Math.min(W - 1.7, 2.6);
      G('الزولية', 'rug'); put(Math.min(W - 0.7, 2.6), Math.min(H - 0.5, 2.4), 0.5, 0.4, 0.02, '#d9b98a', { f: '#f6dccb', rx: 0.05, flat: 1 });
      G('القنفة 1', 'sofa3'); put(0.85, l1, 0, 0, 0.42, c, { f, rx: 0.15 }); put(0.22, l1, 0, 0, 0.85, c, { f, rx: 0.1 }); if (l2 > 0.8) { G('القنفة 2', 'sofa2'); put(l2, 0.85, 0.9, 0, 0.42, c, { f, rx: 0.15 }); put(l2, 0.22, 0.9, 0, 0.85, c, { f, rx: 0.1 }); }
      G('الميز', 'cof'); opt(0.95, 0.6, 1.3, 1.25, 0.42, wood, { f: '#ecd9c0' }); G('الكرسي', 'arm'); if (W > 4) opt(0.8, 0.8, W - 0.85, 0.05, 0.42, c, { f, rx: 0.15 }); 
      G('الزرع', 'plant'); if (clear(X(0.4, 0.2), Y(0.4, l1 + 0.12), 0.4, 0.4) && l1 + 0.6 < H) plant(X(0.4, 0.2) + 0.2, Y(0.4, l1 + 0.12) + 0.2);
    } else if (r.t === 'hall') {
      const st = F.rooms.find(q => q.t === 'stairs');
      if (p.V.small) { const h = Math.min(2.2, H - 0.9); G('القنفة', 'sofa3'); box(x0, y1 - h, 0.8, h, 0.42, '#7d93b5', { f: '#d3dff0', rx: 0.15 }); box(x0, y1 - h, 0.2, h, 0.85, '#7d93b5', { f: '#d3dff0', rx: 0.1 }); if (W > 3.4) { G('الميز', 'cof'); box(x0 + 1.15, y1 - h / 2 - 0.4, 0.5, 0.8, 0.4, wood, { f: '#ecd9c0' }); } }
      else {
        const e = !st || st.x > r.x, SX = (w, off = 0) => e ? x0 + off : x1 - w - off, h = Math.min(2.6, H - 1.2), my = r.y + (r.h - h) / 2, c = '#4f7a78', f = '#cfe3e0';
        G('الزولية', 'rug'); if (W > 4) box(SX(Math.min(2.7, W * 0.42), 0.4), my - 0.2, Math.min(2.7, W * 0.42), h + 0.4, 0.02, '#c98d6a', { f: '#f7e2c0', rx: 0.05, flat: 1 });
        G('القنفة', 'sofa3'); box(SX(0.85), my, 0.85, h, 0.42, c, { f, rx: 0.15 }); box(SX(0.22), my, 0.22, h, 0.85, c, { f, rx: 0.1 });
        G('الميز', 'cof'); if (W > 4) box(SX(0.6, 1.25), r.y + r.h / 2 - 0.5, 0.6, 1, 0.4, wood, { f: '#ecd9c0', rx: 0.05 });
        if (W > 6.5) { const cx = SX(1.6, W - 2.5) + 0.8, cy = r.y + r.h / 2 + 0.35; if (!F.rooms.some(q => q.t === 'dining') && r.h > 4) { G('ميز الأكل', 'din4'); cyl(cx, cy, 0.6, 0.74, wood, { f: '#ecd9c0' }); for (const a of [0, 1, 2, 3]) { const t = a * Math.PI / 2 + 0.78; box(cx + Math.cos(t) * 0.85 - 0.2, cy + Math.sin(t) * 0.85 - 0.2, 0.4, 0.4, 0.46, '#d7b58c', { f: '#fff', rx: 0.1 }); } } }
        G('الزرع', 'plant'); if (clear(SX(0.4), y0 + 0.05, 0.4, 0.4)) plant(SX(0.4) + 0.2, y0 + 0.25, 0.22); else if (clear(SX(0.4), y1 - 0.45, 0.4, 0.4)) plant(SX(0.4) + 0.2, y1 - 0.25, 0.22);
      }
    } else if (r.t === 'kitchen') {
      const ln = Math.max(1.2, W - 1.05), kh = Math.min(2.6, H - 1.35), ct = '#8f6a4a', top = '#e9e4da', cab = (w, h, ox, oy) => { put(w, h, ox, oy, 0.86, ct, { f: '#fff', cab: 1 }); put(w, h, ox, oy, 0.9, top, { z0: 0.86, f: '#fff', cab: 1 }); };
      cab(ln, 0.6, 0, 0); cab(0.6, kh, 0, 0.6); put(0.6, 0.4, 1.2, 0.1, 0.91, '#9aa6b2', { z0: 0.88, f: '#dbe6f2', rx: 0.08, fx: 'sink' }); G('الطباخ', 'cook'); put(0.62, 0.6, 0, 1.12, 0.92, '#c3c9ce', { f: '#d9d9d9' });
      for (const a of [0.17, 0.42]) for (const b of [1.29, 1.56]) cyl(X(0, a), Y(0, b), 0.09, 0.95, '#333', { z0: 0.92, f: '#fff' });
      G('الثلاجة', 'frig'); put(0.7, 0.68, 0, Math.max(0.6, 0.6 + kh - 0.68), 1.8, '#d5dade', { f: '#e4eaf0' });
      if (W > 3.9 && H > 3.3) { G('جزيرة المطبخ', 'isl'); put(1.6, 0.75, 1.7, 1.5, 0.88, ct, { f: '#fff' }); put(1.7, 0.85, 1.65, 1.45, 0.93, top, { z0: 0.88, f: '#fff' }); }
    } else if (r.t === 'dining') {
      const cx = r.x + r.w / 2, cy = front ? y0 + 1.05 : y1 - 1.05, l = Math.min(2, W - 1.2);
      G('ميز الأكل', 'din6'); box(cx - l / 2 - 0.35, cy - 0.9, l + 0.7, 1.8, 0.02, '#b9705a', { f: '#f8dfd2', flat: 1 }); box(cx - 0.15, cy - 0.15, 0.3, 0.3, 0.68, wood, { f: '#ecd9c0' }); box(cx - l / 2, cy - 0.45, l, 0.9, 0.75, wood, { z0: 0.68, f: '#ecd9c0', rx: 0.1 });
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) box(cx - l / 2 + (i + 0.5) * l / 3 - 0.2, cy + s * 0.68 - 0.2, 0.4, 0.4, 0.46, '#d7b58c', { rx: 0.1 });
    } else if (r.t === 'office') {
      G('المكتب', 'desk'); put(0.7, 1.6, 0, 0.3, 0.75, wood, { f: '#ecd9c0' }); put(0.5, 0.5, 0.85, 0.85, 0.5, '#444c5c', { f: '#dfe3ea', rx: 0.2 }); put(0.08, 0.6, 0.15, 0.8, 1.15, '#222', { z0: 0.8, f: '#8895a8' }); G('المكتبة', 'book'); if (H > 3) opt(1.6, 0.35, Math.min(1.3, W - 1.7), 0, 2, wood, { f: '#ecd9c0', line: 'v' });
    } else if (r.t === 'pray') {
      const n = Math.floor((W - 0.2) / 0.85); for (let i = 0; i < n; i++) { put(0.7, 1.15, 0.1 + i * 0.85, 0.15, 0.02, ['#8c2f39', '#2f6b4f', '#2b4c8c'][i % 3], { f: ['#efc9cd', '#c8e3d5', '#c9d6f0'][i % 3], flat: 1 }); }
      G('المكتبة', 'book'); if (H > 2.8) put(0.3, 0.9, 0, 1.5, 1.4, wood, { f: '#ecd9c0' });
    } else if (r.t === 'bath' || r.t === 'mbath') {
      // المغاسل على الجهة البعيدة عن الباب
      const o = r.t === 'mbath' ? L : (p.V.small ? false : L), Q = (w, off = 0) => o ? x0 + off : x1 - w - off, c = '#f7fbfc';
      if (r.t === 'mbath') { const B = (h, k = 0) => front ? y0 + k : y1 - h - k; const tb = Math.max(0.9, Math.min(1.6, H - 1.6)); box(Q(0.8), B(tb), 0.8, tb, 0.55, c, { rx: 0.25, fx: 'shower' }); if (side && H > tb + 1.45) box(Q(0.55), B(0.38, tb + 0.92), 0.55, 0.38, 0.42, c, { rx: 0.18, fx: 'wc', face: 'x' }); else box(Q(0.4, 0.95), B(0.55), 0.38, 0.55, 0.42, c, { rx: 0.18, fx: 'wc', face: 'y' }); box(Q(0.42), B(0.7, tb + 0.1), 0.42, 0.7, 0.85, wood, { f: '#fff', fx: 'basin' }); }
      else { box(Q(0.75), y0, 0.75, 0.55, 0.08, '#dfeef2', { rx: 0.03, fx: 'shower' }); if (side && H > 1.4) { box(Q(0.55), y1 - 0.42, 0.55, 0.38, 0.42, c, { rx: 0.18, fx: 'wc', face: 'x' }); box(Q(0.34), y0 + 0.6, 0.34, 0.4, 0.85, c, { rx: 0.12, fx: 'basin' }); } else { box(Q(0.38, 0.06), y1 - 0.58, 0.38, 0.55, 0.42, c, { rx: 0.18, fx: 'wc', face: 'y' }); if (W > 1.3) box(Q(0.5, 0.6), y1 - 0.38, 0.5, 0.36, 0.85, c, { rx: 0.12, fx: 'basin' }); } }
    } else if (r.t === 'wc') {
      const Q = (w, off = 0) => L ? x0 + off : x1 - w - off; if (side) box(Q(0.6, 0.05), y0 + 0.08, 0.6, 0.45, 0.05, '#f7fbfc', { rx: 0.15, fx: 'wc', face: 'x' }); else box(Q(0.45, 0.08), y0 + 0.05, 0.45, 0.6, 0.05, '#f7fbfc', { rx: 0.15, fx: 'wc', face: 'y' }); box(Q(0.55, 0.05), y1 - 0.4, 0.55, 0.38, 0.85, '#f7fbfc', { rx: 0.12, fx: 'basin' });
    } else if (r.t === 'wash') { G('الغسالة', 'wash'); const Q = (w, off = 0) => L ? x0 + off : x1 - w - off; box(Q(0.6), y1 - 0.6, 0.6, 0.6, 0.85, '#eef1f4', { fx: 'washer' }); cyl(Q(0.6) + 0.3, y1 - 0.3, 0.19, 0.87, '#9ab', { f: '#dbe6f2' }); }
    else if (r.t === 'store') { const Q = w => L ? x0 : x1 - w; box(Q(0.4), y0, 0.4, H, 1.8, '#c7b299', { f: '#f3efe8', line: 'h' }); }
    else if (r.t === 'terrace' && W > 2.4) { G('الجلسة', 'gset'); const cx = r.x + r.w / 2, cy = front ? y0 + 1 : y1 - 1; cyl(cx, cy, 0.4, 0.72, white); for (const s of [-1, 1]) box(cx + s * 0.75 - 0.22, cy - 0.22, 0.44, 0.44, 0.44, '#c98f6b', { rx: 0.1 }); plant(X(0.5) + 0.25, Y(0.5) + 0.25, 0.3); }
    else if (r.t === 'balcony') { plant(x0 + 0.3, y0 + 0.3, 0.25); if (W > 3) plant(x1 - 0.3, y0 + 0.3, 0.25); }
    else if (r.t === 'garage') { out.push({ k: 'car', x: r.x + r.w / 2, y: r.y + Math.max(2.35, Math.min(r.h / 2, r.h - 2.4)), z0: 0, z1: 1.45, c: '#b8c4d2', f: '#fff' }); }
    else if ((r.t === 'garden' || r.t === 'side' || r.t === 'yard') && !r.paved) {
      const e = F.doors.find(q => q.kind === 'main'), near = x => e && r.t === 'garden' && Math.abs(x - e.c) < 1.15, hh = r.h;
      if (hh > 1.6) for (const [a, b, s] of [[0.14, 0.2, 1], [0.86, 0.75, 1.15], [0.16, 0.82, 0.9]]) { const x = r.x + r.w * a, y = r.y + hh * b, rr = Math.min(0.62 * s, r.w * 0.17, hh * 0.2); if (rr > 0.22 && !near(x)) out.push({ k: 'tree', x, y, r: rr, z0: 0, z1: 2.6 * s, c: '#4c8f45', f: '#9fcf7f' }); }
      else for (let x = r.x + 0.5; x < r.x + r.w - 0.3; x += 1.1) if (!near(x) && !(r.t === 'yard' && F.doors.some(q => Math.abs(q.at - r.y) < 0.02 && Math.abs(q.c - x) < 0.8))) out.push({ k: 'ball', x, y: r.y + hh - 0.35, r: 0.22, z0: 0, z1: 0.5, c: '#5aa152', f: '#9fcf7f' });
    }
  }
  // القطع اللي مسحها المستخدم (fd)، أو فرّغ البيت كله (fe)، وبعدها اللي ضافها هو
  const V = p.V, L = V.fe || V.fd ? out.filter(i => !i.g || !V.fe && !V.fd[fl + '|' + i.g]) : out; arrange(p, F, L); return V.fa ? L.concat(furAdded(p, fl)) : L;
}
// تحريك المستخدم: V.fm = { قطعة: [يمين، عمق، ربع لفّات] }، وتبقى داخل غرفتها
function gbox(L) { let a = [1e9, 1e9, -1e9, -1e9]; for (const i of L) { const q = i.k === 'box' ? [i.x, i.y, i.x + i.w, i.y + i.h] : [i.x - i.r, i.y - i.r, i.x + i.r, i.y + i.r]; a = [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])]; } return a; }
function arrange(p, F, out) {
  const fm = p.V.fm; if (!fm) return out;
  for (const g in fm) {
    const L = out.filter(i => i.g === g), r = F.rooms.find(q => q.key === g.split('/')[0]); if (!L.length || !r) continue; let [dx, dy, t] = fm[g]; if (p.mir) { dx = -dx; t = -t; } t = ((t % 4) + 4) % 4;
    const b = gbox(L), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    for (let n = 0; n < t; n++) for (const i of L) { if (i.k === 'box') { const mx = i.x + i.w / 2 - cx, my = i.y + i.h / 2 - cy; [i.w, i.h] = [i.h, i.w]; i.x = cx - my - i.w / 2; i.y = cy + mx - i.h / 2; if (i.line) i.line = i.line === 'h' ? 'v' : 'h'; } else { const mx = i.x - cx, my = i.y - cy; i.x = cx - my; i.y = cy + mx; } }
    const a = gbox(L), m = 0.12, cl = (lo, hi, v) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); dx = cl(r.x + m - a[0], r.x + r.w - m - a[2], dx); dy = cl(r.y + m - a[1], r.y + r.h - m - a[3], dy); for (const i of L) { i.x += dx; i.y += dy; }
  }
  return out;
}
// شنو المشكلة بمكان القطعة؟ تسد باب، أو راكبة على غيرها
function furnBad(p, fl, g) {
  const A = furn(p, fl), me = A.filter(i => i.g === g && !i.flat); if (!me.length) return ''; const T = typeof FUR === 'object' && FUR[me[0].t];
  return furHit(p, fl, A, gbox(me), [Math.min(...me.map(i => i.z0)), Math.max(...me.map(i => i.z1))], g, T && T[5] || {});
}
// b مكان القطعة، z ارتفاعها [من، إلى]. جهاز المطبخ يركب على الكاونتر عادي، والسبلت فوق الأثاث عادي
function furHit(p, fl, A, b, z, g, o) {
  if (o.flat) return ''; const F = p.floors[fl], hit = (a, c) => a[0] < c[2] - 0.04 && a[2] > c[0] + 0.04 && a[1] < c[3] - 0.04 && a[3] > c[1] + 0.04;
  if (z[0] < 2 && F.doors.some(q => { const l = 0.7, a = q.c - q.w / 2, c = q.c + q.w / 2; return hit(b, q.o === 'h' ? [a, q.at - l, c, q.at + l] : [q.at - l, a, q.at + l, c]); })) return 'هالقطعة تسد الباب.';
  return A.some(i => i.g !== g && !i.flat && i.k !== 'car' && i.k !== 'tree' && i.z0 < z[1] - 0.01 && i.z1 > z[0] + 0.01 && !(o.k && i.cab) && hit(b, gbox([i]))) ? 'هالقطعة راكبة على غيرها.' : '';
}
// الممشى من الشارع للباب
function walkway(p) { const F = p.floors[0], e = F.doors.find(q => q.kind === 'main'); return e && p.d.f > 0.3 ? { x: e.c - 0.7, y: 0, w: 1.4, h: p.d.f } : null; }
// مفصلة الباب واتجاه فتحه
function leaf(q) { const i = q.into, mid = q.o === 'h' ? i.y + i.h / 2 : i.x + i.w / 2, s = mid > q.at ? 1 : -1, rm = q.o === 'h' ? i.x + i.w / 2 : i.y + i.h / 2, hb = (q.c > rm) !== !!q.hf; return { s, h: hb ? q.c + q.w / 2 : q.c - q.w / 2, o: hb ? q.c - q.w / 2 : q.c + q.w / 2 }; }
