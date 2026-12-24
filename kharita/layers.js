// طبقات فوق الخارطة: شمس، كهرباء، ماي ومجاري، وقياسات الأسطة ورموز الأبواب
const LAYERS = { sun: 'الشمس والقبلة', elec: 'الكهرباء', wat: 'الماي والمجاري', frame: 'الأعمدة والجسور' };
function symb(t, x, y, bw, k = 1) { // رمز نقطة الكهرباء، x,y بإحداثيات الرسم
  const c = bw ? '#111' : EPT[t][1], s = `stroke="${c}" stroke-width=".045" stroke-linecap="round"`, w = `fill="#fff" ${s}`, g = {
    L: `<circle r=".17" ${w}/><path d="M-.12-.12L.12.12M.12-.12L-.12.12" ${s}/>`, F: `<circle r=".26" ${w}/><path d="M0 0V-.22M0 0L.19.11M0 0L-.19.11" ${s.replace('.045', '.07')}/>`,
    S: `<circle r=".11" fill="${c}"/><path d="M.08-.08L.24-.24L.31-.17" fill="none" ${s}/>`, P: `<path d="M-.17.09A.17.17 0 0 1 .17.09Z" ${w}/><path d="M0-.08V-.2M-.1.09V.18M.1.09V.18" ${s}/>`,
    A: `<rect x="-.28" y="-.13" width=".56" height=".26" rx=".04" ${w}/><path d="M-.19.03H.19M-.19-.05H.19" ${s}/>`, T: `<rect x="-.2" y="-.15" width=".4" height=".26" rx=".03" ${w}/><path d="M-.09.19H.09" ${s}/>`,
    H: `<circle r=".19" ${w}/><path d="M0-.12C.12.02.07.11 0 .11S-.12.02 0-.12Z" fill="${c}"/>`, X: `<rect x="-.16" y="-.16" width=".32" height=".32" ${w}/><path d="M-.1-.1L.1.1M.1-.1L-.1.1M-.16 0H.16" ${s}/>`,
    B: `<rect x="-.2" y="-.15" width=".4" height=".3" fill="${c}"/><path d="M.03-.1L-.06.02H.05L-.03.1" fill="none" stroke="#fff" stroke-width=".04"/>` }[t];
  return `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
}
// H: أدوات الرسم { y, n3, seg, WL, tx }
function layerSvg(p, fl, o, H) {
  const { y, n3 } = H, out = [], bw = o.bw, txt = (s, x, yy, z, c, a = '') => `<text x="${n3(x)}" y="${n3(yy)}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="middle" dominant-baseline="central" direction="rtl" stroke="#fff" stroke-width=".1" paint-order="stroke" stroke-linejoin="round" ${a}>${esc(s)}</text>`;
  if (o.layer === 'sun') {
    for (const w of p.floors[fl].wins) { const c = SUNT[SUNK(winAz(p, w))][1], a = w.c - w.w / 2, b = w.c + w.w / 2, h = w.o === 'h', s = (h ? w.r.y + w.r.h / 2 : w.r.x + w.r.w / 2) > w.at ? 1 : -1, P = h ? [[a, w.at], [b, w.at], [b + 0.25, w.at + s * 1.15], [a - 0.25, w.at + s * 1.15]] : [[w.at, a], [w.at, b], [w.at + s * 1.15, b + 0.25], [w.at + s * 1.15, a - 0.25]]; out.push(`<path d="M${P.map(q => n3(q[0]) + ' ' + n3(y(q[1]))).join('L')}Z" fill="${c}" fill-opacity=".55"/>`); }
    for (const { r, k } of sunRooms(p, fl)) if (k) { const t = SUNT[k][0], z = Math.min(0.32, (r.w - 0.3) / (t.length * 0.5)); if (z > 0.12) out.push(`<rect x="${n3(r.x + r.w / 2 - t.length * z * 0.27)}" y="${n3(y(r.y + r.h / 2) - z * 0.8)}" width="${n3(t.length * z * 0.54)}" height="${n3(z * 1.6)}" rx="${n3(z * 0.5)}" fill="#fff" stroke="${SUNT[k][1]}" stroke-width=".06"/>`, `<text x="${n3(r.x + r.w / 2)}" y="${n3(y(r.y + r.h / 2))}" font-size="${n3(z)}" font-weight="700" fill="#14284a" text-anchor="middle" dominant-baseline="central" direction="rtl">${t}</text>`); }
    const a = qibla(p.city) - AZ[p.dir || 's'] - 180, cx = p.W / 2, cy = y(p.D * 0.5), l = Math.min(p.W, p.D) * 0.3; out.push(`<g transform="translate(${n3(cx)} ${n3(cy)}) rotate(${n3(a)})"><path d="M0 ${n3(l)}V${n3(-l + 0.3)}" stroke="#0b7a4b" stroke-width=".13"/><path d="M0 ${n3(-l - 0.25)}L.34 ${n3(-l + 0.45)}H-.34Z" fill="#0b7a4b"/></g>`, txt('القبلة', cx + Math.sin(a * Math.PI / 180) * (l + 0.75), cy - Math.cos(a * Math.PI / 180) * (l + 0.75), 0.46, '#0b7a4b'));
  }
  if (o.layer === 'elec') for (const q of elec(p, fl)) out.push(`<g ${o.pick ? `data-pt="${esc(q.id)}"` : ''}>${o.pick ? `<circle cx="${n3(q.x)}" cy="${n3(y(q.y))}" r=".34" fill="#000" fill-opacity="${o.sel === q.id ? 0.18 : 0}"/>` : ''}${symb(q.t, n3(q.x), n3(y(q.y)), bw)}</g>`);
  if (o.layer === 'wat') {
    const W = water(p), L = W.fl[fl], bl = bw ? '#111' : '#1d74c9', br = bw ? '#555' : '#8a4b1f', ln = (a, b, c, w, d = '') => out.push(`<path d="M${n3(a.x)} ${n3(y(a.y))}H${n3(b.x)}V${n3(y(b.y))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${d}/>`), of = 0.07;
    if (!fl) { for (const v of W.V) ln({ x: v.x, y: v.y }, { x: W.mx, y: v.y }, br, 0.1); if (W.V.length) out.push(`<path d="M${n3(W.mx)} ${n3(y(W.top))}V${n3(y(-0.55))}" stroke="${br}" stroke-width=".13"/><path d="M${n3(W.mx - 0.16)} ${n3(y(-0.4))}l.16 .22 .16-.22" fill="none" stroke="${br}" stroke-width=".08"/>`); for (const m of W.man) out.push(`<rect x="${n3(m.x - 0.25)}" y="${n3(y(m.y) - 0.25)}" width=".5" height=".5" fill="#fff" stroke="${br}" stroke-width=".07"/>`, txt('م', m.x, y(m.y), 0.28, br)); }
    if (W.tank) for (const s of new Set(L.st)) ln({ x: s.x + of, y: W.tank.y }, { x: s.x + of, y: s.y + of }, bl, 0.05, 'stroke-dasharray=".25 .14"'); if (W.tank && L.st.length) { const X = L.st.map(s => s.x + of).concat(W.tank.x); out.push(`<path d="M${n3(Math.min(...X))} ${n3(y(W.tank.y))}H${n3(Math.max(...X))}" stroke="${bl}" stroke-width=".05" stroke-dasharray=".25 .14"/><circle cx="${n3(W.tank.x)}" cy="${n3(y(W.tank.y))}" r=".3" fill="#fff" stroke="${bl}" stroke-width=".07"/>`, txt('خزان', W.tank.x, y(W.tank.y), 0.2, bl)); }
    for (const q of L.fx) { ln({ x: q.x - of, y: q.y - of }, { x: q.s.x, y: q.s.y }, br, 0.06); if (q.t !== 'wc') ln({ x: q.x + of, y: q.y + of }, { x: q.s.x + of, y: q.s.y + of }, bl, 0.05); }
    for (const q of L.fx) out.push(`<circle cx="${n3(q.x)}" cy="${n3(y(q.y))}" r=".13" fill="${q.t === 'wc' ? br : bl}" stroke="#fff" stroke-width=".04"/>`); for (const s of new Set(L.st)) out.push(`<circle cx="${n3(s.x)}" cy="${n3(y(s.y))}" r=".2" fill="${br}" stroke="#fff" stroke-width=".04"/><text x="${n3(s.x)}" y="${n3(y(s.y))}" font-size=".24" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">${s.n}</text>`);
  }
  if (o.codes) { const C = codes(p); for (const [L, k] of [[p.floors[fl].doors.filter(q => q.kind !== 'open'), 'd'], [p.floors[fl].wins, 'w']]) for (const q of L) { const c = C.of(q, k), r = q.into || q.r, s = ((q.o === 'h' ? r.y + r.h / 2 : r.x + r.w / 2) > q.at ? -1 : 1) * 0.34, X = q.o === 'h' ? q.c : q.at + s, Y = y(q.o === 'h' ? q.at + s : q.c); out.push(k === 'd' ? `<circle cx="${n3(X)}" cy="${n3(Y)}" r=".25" fill="#fff" stroke="#c94f1d" stroke-width=".035"/>` : `<rect x="${n3(X - 0.25)}" y="${n3(Y - 0.17)}" width=".5" height=".34" rx=".06" fill="#fff" stroke="#1d56b3" stroke-width=".035"/>`, `<text x="${n3(X)}" y="${n3(Y)}" font-size=".25" font-weight="700" fill="#14284a" text-anchor="middle" dominant-baseline="central" direction="rtl">${c}</text>`); } }
  if (o.cname) structure(p).cols.forEach((c, i) => out.push(txt('ع' + (i + 1), c.x + (c.x > p.W - 0.6 ? -0.4 : 0.4), y(c.y) - 0.32, 0.27, '#5b1a99')));
  return out.join('');
}
// رموز الأبواب والشبابيك: كل قياس إله رمز
function codes(p) {
  if (p.cd) return p.cd; const D = new Map(), W = new Map(), kd = q => (q.kind === 'main' ? 'رئيسي' : ['bath', 'wc', 'wash', 'mbath'].includes(q.into.t) ? 'حمامات' : 'داخلي') + '|' + (Math.round(q.w * 20) / 20).toFixed(2) + '|2.10', kw = q => (WET.includes(q.r.t) ? 'تهوية' : 'غرف') + '|' + (Math.round(q.w * 20) / 20).toFixed(2) + '|' + (WET.includes(q.r.t) ? '0.60' : '1.30');
  p.floors.forEach(F => { F.doors.filter(q => q.kind !== 'open').forEach(q => D.set(kd(q), (D.get(kd(q)) || 0) + 1)); F.wins.forEach(q => W.set(kw(q), (W.get(kw(q)) || 0) + 1)); });
  const T = (M, c) => [...M].sort((a, b) => b[1] - a[1]).map(([k, n], i) => { const [t, w, h] = k.split('|'); return { k, c: c + (i + 1), t, w, h, n }; }), d = T(D, 'ب'), w = T(W, 'ش'); return p.cd = { d, w, of: (q, k) => ((k === 'd' ? d : w).find(z => z.k === (k === 'd' ? kd(q) : kw(q))) || {}).c || '' };
}
// قياسات متسلسلة على طرف الخارطة: كل حائط بالطابق
function chains(p, fl) { const L = wallLines(p.floors[fl]).filter(w => w.full), g = (o, m) => { const A = [0, m]; for (const w of L) if (w.o === o && !A.some(v => Math.abs(v - w.at) < 0.3)) A.push(w.at); return A.sort((a, b) => a - b); }; return { x: g('v', p.W), y: g('h', p.D) }; }
// وضع التعديل: المختار، والمقابض. e = { sel: {k:'room'|'doors'|'wins', key|i}, h: نص قطر المقبض بالمتر, bad }
function edSvg(p, fl, e, { y, n3, rc }) {
  const F = p.floors[fl], out = [], s = e.sel || {}, h = e.h;
  for (const r of F.rooms) if (r.t !== 'void') out.push(rc(r.x, r.y, r.w, r.h, `data-er="${r.key}" fill="#c94f1d" fill-opacity="${s.key === r.key ? 0.16 : 0}" ${s.key === r.key ? 'stroke="#c94f1d" stroke-width=".12"' : ''}`));
  for (const k of ['doors', 'wins']) F[k].forEach((q, i) => { const on = s.k === k && s.i === i, g = Math.max(0.22, h * 0.8), a = q.c - q.w / 2, L = q.o === 'h' ? [a, q.at - g, q.w, 2 * g] : [q.at - g, a, 2 * g, q.w]; out.push(rc(...L, `data-eo="${k}:${i}" rx=".1" fill="${k === 'wins' ? '#2f8fd6' : '#c94f1d'}" fill-opacity="${on ? 0.45 : 0.16}" ${on ? 'stroke="#c94f1d" stroke-width=".08"' : ''}`)); });
  const r = F.rooms.find(q => q.key === s.key); if (r) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, z = Math.max(0.26, h * 0.62), T = (t, x, yy, rot) => `<g transform="translate(${n3(x)} ${n3(yy)}) ${rot ? 'rotate(-90)' : ''}"><rect x="${n3(-z * 1.35)}" y="${n3(-z * 0.72)}" width="${n3(z * 2.7)}" height="${n3(z * 1.44)}" rx="${n3(z * 0.4)}" fill="#14284a"/><text font-size="${n3(z)}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central" direction="ltr">${f2(net(r.w * (rot ? 0 : 1) + r.h * (rot ? 1 : 0)))}</text></g>`;
    out.push(T(0, cx, y(cy), 0), T(0, r.x + Math.min(r.w * 0.24, z * 1.6), y(cy), 1));
    for (const [d, x, yy, a] of [['l', r.x, cy, 0], ['r', r.x + r.w, cy, 0], ['b', cx, r.y, 90], ['t', cx, r.y + r.h, 90]]) out.push(`<g data-eh="${d}" transform="translate(${n3(x)} ${n3(y(yy))}) rotate(${a})"><circle r="${n3(h * 1.35)}" fill="#000" fill-opacity="0"/><circle r="${n3(h * 0.8)}" fill="#fff" stroke="#c94f1d" stroke-width="${n3(h * 0.16)}"/><path d="M${n3(-h * 0.18)} ${n3(-h * 0.28)}l${n3(-h * 0.28)} ${n3(h * 0.28)} ${n3(h * 0.28)} ${n3(h * 0.28)}M${n3(h * 0.18)} ${n3(-h * 0.28)}l${n3(h * 0.28)} ${n3(h * 0.28)} ${n3(-h * 0.28)} ${n3(h * 0.28)}" fill="none" stroke="#c94f1d" stroke-width="${n3(h * 0.14)}"/></g>`);
  }
  return out.join('');
}
