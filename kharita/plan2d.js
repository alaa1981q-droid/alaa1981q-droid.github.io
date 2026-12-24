// رسم الخارطة. opt: mini صغيرة، bw أبيض وأسود، dir جهة الشارع، poly شكل القطعة، sides الأضلاع
const FLOORS = ['الأرضي', 'الأول', 'الثاني'];
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('.0', ''), f2 = n => String(Math.round(n * 100) / 100), net = n => Math.max(0.5, n - SET.wall);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const COL = { bed: '#dfeafd', kids: '#fdeadf', hall: '#fdf3dc', entry: '#fdf3dc', lobby: '#fdf3dc', corr: '#fdf3dc', recep: '#fbe3d3', living: '#e6eefb', kitchen: '#ffecb3', dining: '#fbe9dc', office: '#e9e6f8', pray: '#e3f2ea', bath: '#cdeef2', mbath: '#cdeef2', wc: '#cdeef2', wash: '#dcf1f3', store: '#e8e8e8', stairs: '#ececec', well: '#fff', garage: '#e3e6ea', garden: '#d5ecc4', side: '#d5ecc4', yard: '#e2efd3', terrace: '#f3efe6', balcony: '#f3efe6', void: '#f7f8fa' };
let svgN = 0;
function bounds(p, o) { const P = o.poly || [], xs = [0, p.W, ...P.map(q => q[0])], ys = [0, p.D, ...P.map(q => q[1])]; return { x0: Math.min(...xs), x1: Math.max(...xs), y1: Math.max(...ys) }; }
function draw(p, fl, o = {}) {
  const F = p.floors[fl], { W } = p, out = [], WL = o.bw ? '#111' : '#14284a', id = 'k' + ++svgN, b = bounds(p, o), D = b.y1, y = v => D - v;
  const n3 = v => +v.toFixed(3), gray = '#777', fc = c => o.bw ? '#fff' : c;
  const rc = (x, yy, w, h, a) => `<rect x="${n3(x)}" y="${n3(D - yy - h)}" width="${n3(w)}" height="${n3(h)}" ${a}/>`;
  const seg = (q, at, a, c, s) => q === 'h' ? `<line x1="${n3(a)}" x2="${n3(c)}" y1="${n3(y(at))}" y2="${n3(y(at))}" ${s}/>` : `<line x1="${n3(at)}" x2="${n3(at)}" y1="${n3(y(a))}" y2="${n3(y(c))}" ${s}/>`;
  const col = r => r.paved ? '#ece7dc' : COL[r.t], line = o.bw ? gray : '#7d8fae', st = `stroke="${line}" stroke-width=".035"`;
  if (!o.mini && !o.bw) out.push(`<defs><pattern id="${id}t" width=".6" height=".6" patternUnits="userSpaceOnUse"><path d="M0 0H.6M0 0V.6" stroke="#000" stroke-opacity=".055" stroke-width=".03"/></pattern><pattern id="${id}w" width="1.6" height=".4" patternUnits="userSpaceOnUse"><path d="M0 0H1.6M0 .2H1.6M.5 0V.2M1.3 .2V.4" stroke="#000" stroke-opacity=".05" stroke-width=".025"/></pattern><pattern id="${id}g" width=".7" height=".7" patternUnits="userSpaceOnUse"><path d="M.1 .2l.05-.12.05.12M.45 .55l.05-.12.05.12" stroke="#4c8f45" stroke-opacity=".35" stroke-width=".025" fill="none"/></pattern></defs>`);
  if (o.poly) out.push(`<path d="M${o.poly.map(q => n3(q[0]) + ' ' + n3(y(q[1]))).join('L')}Z" fill="${fc(fl ? COL.void : '#dcebcd')}" stroke="${WL}" stroke-width=".14"/>`);
  if (p.free && !o.poly) out.push(rc(0, 0, W, D, `fill="${fc(fl ? COL.void : '#e6efdb')}"`));
  for (const r of F.rooms) {
    out.push(rc(r.x, r.y, r.w, r.h, `fill="${fc(col(r))}"`)); if (o.mini || o.bw) continue;
    const pat = ['bed', 'kids', 'living', 'office', 'recep'].includes(r.t) ? 'w' : ['hall', 'entry', 'lobby', 'corr', 'kitchen', 'bath', 'mbath', 'wc', 'wash', 'dining', 'terrace', 'balcony', 'garage'].includes(r.t) || r.paved ? 't' : ['garden', 'side', 'yard'].includes(r.t) ? 'g' : ''; if (pat) out.push(rc(r.x, r.y, r.w, r.h, `fill="url(#${id}${pat})"`));
  }
  if (!o.mini) {
    const wk = fl === 0 && walkway(p); if (wk) out.push(rc(wk.x, wk.y, wk.w, wk.h, `fill="${fc('#e9e2d2')}" ${o.bw ? st : ''}`));
    for (const r of F.rooms) {
      if (r.t === 'stairs') { const lt = r.h - 1.95, x0 = r.x + 0.1, x1 = r.x + r.w - 0.1, c = r.x + r.w / 2; for (let i = 0; i <= 9; i++) out.push(seg('h', r.y + 1 + lt * i / 9, x0, x1, st)); out.push(seg('v', c, r.y + 1, r.y + 1 + lt, `stroke="${WL}" stroke-width=".09"`), `<path d="M${n3((x0 + c) / 2)} ${n3(y(r.y + 1.1))}V${n3(y(r.y + r.h - 0.45))}H${n3((x1 + c) / 2)}V${n3(y(r.y + 1.3))}m-.13-.18l.13.18.13-.18" fill="none" stroke="${o.bw ? '#111' : '#c94f1d'}" stroke-width=".05"/>`); }
      if (r.t === 'well') out.push(`<path d="M${r.x} ${y(r.y)}L${r.x + r.w} ${y(r.y + r.h)}M${r.x + r.w} ${y(r.y)}L${r.x} ${y(r.y + r.h)}" stroke="${o.bw ? '#aaa' : '#c9d6ea'}" stroke-width=".04"/>`);
    }
    const FU = furn(p, fl); let cg = ''; const endG = () => { if (cg) out.push('</g>'); cg = ''; };
    for (const i of FU) {
      if (o.furn && (i.g || '') !== cg) { endG(); if (i.g) { cg = i.g; const q = gbox(FU.filter(z => z.g === cg)); out.push(`<g data-g="${esc(cg)}">`, rc(q[0] - 0.06, q[1] - 0.06, q[2] - q[0] + 0.12, q[3] - q[1] + 0.12, cg === o.fsel ? 'fill="#c94f1d" fill-opacity=".28" stroke="#c94f1d" stroke-width=".1" rx=".1"' : 'fill="#c94f1d" fill-opacity=".1" stroke="#c94f1d" stroke-width=".05" stroke-dasharray=".16 .1" rx=".1"')); } }
      const a = `fill="${o.bw ? '#fff' : i.f}" ${st}`;
      if (i.k === 'box') { if (o.bw && i.flat) continue; out.push(rc(i.x, i.y, i.w, i.h, a + ` rx="${i.rx}"`)); if (i.line) for (let k = 0.6; k < (i.line === 'h' ? i.h : i.w) - 0.2; k += 0.6) out.push(i.line === 'h' ? seg('h', i.y + k, i.x, i.x + i.w, st) : seg('v', i.x + k, i.y, i.y + i.h, st)); }
      else if (i.k === 'car') { const X = i.x - 0.9, Y = i.y - 2.15, g = fc('#c3d3ea'); out.push(rc(X, Y, 1.8, 4.3, a + ' rx=".5"'), rc(X + 0.2, Y + 2.75, 1.4, 0.7, `fill="${g}" ${st} rx=".15"`), rc(X + 0.25, Y + 0.55, 1.3, 0.5, `fill="${g}" ${st} rx=".12"`), rc(X + 0.2, Y + 1.2, 1.4, 1.4, `fill="none" ${st} rx=".1"`), rc(X + 0.12, Y + 4.08, 0.35, 0.14, `fill="${fc('#ffe08a')}"`), rc(X + 1.33, Y + 4.08, 0.35, 0.14, `fill="${fc('#ffe08a')}"`)); }
      else { out.push(`<circle cx="${n3(i.x)}" cy="${n3(y(i.y))}" r="${n3(i.r)}" ${a}/>`); if (i.k === 'tree') out.push(`<circle cx="${n3(i.x)}" cy="${n3(y(i.y))}" r="${n3(i.r * 0.55)}" fill="none" stroke="${o.bw ? gray : '#6ea34d'}" stroke-width=".04" stroke-dasharray=".12 .1"/>`); }
    }
    endG();
  }
  const outd = t => ['garden', 'garage', 'yard', 'side', 'void'].includes(t);
  for (const r of F.rooms) if (!outd(r.t) && OPEN.has(r.t)) out.push(rc(r.x, r.y, r.w, r.h, `fill="none" stroke="${WL}" stroke-width=".09"`));
  // الخارجي 24 سم والداخلي 12
  for (const w of wallLines(F)) if (w.full) out.push(seg(w.o, w.at, w.a, w.b, `stroke="${WL}" stroke-width="${w.ext ? WT.ext : WT.int}" stroke-linecap="square"`));
  if (!o.poly) out.push(`<rect x="0" y="0" width="${W}" height="${D}" fill="none" stroke="${WL}" stroke-width=".12" ${fl ? 'stroke-dasharray=".4 .3"' : ''}/>`);
  for (const q of F.doors) {
    const a = q.c - q.w / 2, c = q.c + q.w / 2, i = q.into; out.push(seg(q.o, q.at, a, c, `stroke="${fc(q.kind === 'open' ? '#fdf3dc' : col(i))}" stroke-width=".26"`)); if (q.kind === 'open' || o.mini) continue;
    const l = leaf(q), P = (u, v) => q.o === 'h' ? [n3(u), n3(y(v))] : [n3(v), n3(y(u))], A = P(l.h, q.at), T = P(l.h, q.at + l.s * q.w), O = P(l.o, q.at), cr = (T[0] - A[0]) * (O[1] - A[1]) - (T[1] - A[1]) * (O[0] - A[0]), cl = o.bw ? '#111' : q.kind === 'main' ? '#c94f1d' : '#1d56b3';
    out.push(`<path d="M${T}A${q.w} ${q.w} 0 0 ${cr > 0 ? 1 : 0} ${O}" fill="none" stroke="${cl}" stroke-width=".035"/><path d="M${A}L${T}" stroke="${cl}" stroke-width=".08"/>`);
  }
  for (const q of F.wins) { const a = q.c - q.w / 2, c = q.c + q.w / 2; out.push(seg(q.o, q.at, a, c, 'stroke="#fff" stroke-width=".2"')); if (o.bw) { out.push(seg(q.o, q.at - 0.07, a, c, 'stroke="#111" stroke-width=".035"'), seg(q.o, q.at + 0.07, a, c, 'stroke="#111" stroke-width=".035"'), seg(q.o, q.at, a, c, 'stroke="#111" stroke-width=".03"')); } else out.push(seg(q.o, q.at, a, c, 'stroke="#2f8fd6" stroke-width=".09"')); }
  if (o.mini) return `<svg viewBox="${b.x0 - 0.2} -.2 ${b.x1 - b.x0 + 0.4} ${D + 0.4}" aria-hidden="true">${out.join('')}</svg>`;
  const ST = structure(p); if (o.frame) for (const m of ST.beams[fl]) out.push(`<path d="M${n3(m.x0)} ${n3(y(m.y0))}L${n3(m.x1)} ${n3(y(m.y1))}" stroke="#8a2be2" stroke-width=".13" stroke-dasharray=".32 .2"/>`);
  for (const c of ST.cols) out.push(`<rect x="${n3(c.x - 0.16)}" y="${n3(y(c.y) - 0.16)}" width=".32" height=".32" fill="${o.frame ? '#8a2be2' : WL}"/>`);
  if (o.layer && o.layer !== 'sun') out.push(layerSvg(p, fl, { ...o, codes: 0, cname: 0 }, { y, n3 }));
  // الكتابة
  const base = Math.min(0.46, Math.max(0.36, W * 0.034)), hot = o.bw ? '#111' : '#c94f1d';
  for (const r of F.rooms) {
    const n = r.name; if (!n || r.t === 'void' || (r.t === 'lobby' && r.w < 1.5 && !p.V.small) || r.t === 'corr') continue;
    const dims = o.dims ? r.t !== 'well' && r.t !== 'lobby' : LIVE.has(r.t) || r.t === 'hall', rot = r.w < n.length * 0.2 + 0.25 && r.h > r.w, len = rot ? r.h : r.w, fs = Math.min(base, (len - 0.3) / (n.length * 0.52)); if (fs < 0.13) continue;
    let cx = r.x + r.w / 2, cy = r.y + r.h / 2; const L = cx <= p.BW / 2 + 0.01;
    if (['bed', 'kids', 'dining', 'office', 'kitchen', 'pray', 'living', 'recep', 'terrace'].includes(r.t)) cy = r.band === 'A' ? r.y + r.h - 0.95 : r.y + 0.95;
    if (r.t === 'recep' || r.t === 'living') cx += L ? 0.35 : -0.35;
    if (r.t === 'garden' || r.t === 'yard' || r.t === 'side') { if (r.w < 1.9) continue; const e = F.doors.find(q => q.kind === 'main'); if (r.t === 'garden' && e && Math.abs(cx - e.c) < 1.7 && r.w > 4) cx = e.c > r.x + r.w / 2 ? (r.x + e.c - 0.7) / 2 : (e.c + 0.7 + r.x + r.w) / 2; }
    if (r.t === 'stairs') cy = r.y + 0.5; if (r.t === 'garage') cy = Math.max(2.35, Math.min(r.h / 2, r.h - 2.4)) - 0.25;
    if (r.t === 'hall') { const s = F.rooms.find(q => q.t === 'stairs'); if (p.V.small) { cx += 0.35; cy = r.y + r.h * 0.6; } else { cx += (!s || s.x > r.x ? 1 : -1) * (r.w > 4.2 ? 0.75 : 0.45); if (r.w > 6.5) cy = r.y + r.h * 0.3; } }
    const bg = o.bw ? '#fff' : col(r), t = (s, dy, z, w, c, ltr) => `<text x="${n3(cx)}" y="${n3(y(cy) + dy)}" font-size="${n3(z)}" font-weight="${w}" fill="${c}" direction="${ltr ? 'ltr' : 'rtl'}" text-anchor="middle" dominant-baseline="central" stroke="${bg}" stroke-width=".13" paint-order="stroke" stroke-linejoin="round">${esc(s)}</text>`;
    const T = t(n, dims ? -fs * 0.6 : 0, fs, 700, WL) + (dims ? t(o.dims ? `${f2(net(r.w))} × ${f2(net(r.h))}` : `${f1(net(r.w))} × ${f1(net(r.h))}`, fs * 0.65, Math.min(fs * 0.86, (len - 0.2) / 5), 500, o.bw ? '#333' : '#2c4a7d', 1) : '');
    out.push(rot ? `<g transform="rotate(-90 ${n3(cx)} ${n3(y(cy))})">${T}</g>` : T);
  }
  if (o.layer === 'sun' || o.codes || o.cname) out.push(layerSvg(p, fl, { ...o, layer: o.layer === 'sun' ? 'sun' : '' }, { y, n3 }));
  if (o.ed) out.push(edSvg(p, fl, o.ed, { y, n3, rc }));
  if (o.edit && !o.furn) for (const r of F.rooms) if (r.slot || r.t === 'hall' || (p.free && r.t !== 'void')) out.push(rc(r.x, r.y, r.w, r.h, `data-key="${r.key}" fill="${o.sel === r.key ? '#c94f1d' : '#000'}" fill-opacity="${o.sel === r.key ? 0.16 : 0}" ${o.sel === r.key ? 'stroke="#c94f1d" stroke-width=".14"' : ''}`));
  // القياسات والشارع والشمال
  const tx = (s, x, yy, rot) => `<text x="${n3(x)}" y="${n3(yy)}" font-size="${base}" font-weight="700" fill="${hot}" text-anchor="middle" dominant-baseline="central" direction="rtl" stroke="#fff" stroke-width=".22" paint-order="stroke" ${rot ? `transform="rotate(${n3(rot)} ${n3(x)} ${n3(yy)})"` : ''}>${s}</text>`, ds = `stroke="${hot}" stroke-width=".05"`;
  if (o.poly) { const P = o.poly.map(q => [q[0], y(q[1])]), S = o.sides; [[0, 1, S.F, 0], [1, 2, S.R, 0.5], [2, 3, S.B, 0.5], [3, 0, S.L, 0.5]].forEach(([a, c, v, off]) => { if (!off) return; const A = P[a], B = P[c], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; let g = Math.atan2(dy, dx) * 180 / Math.PI; if (g > 90) g -= 180; if (g < -89.9) g += 180; out.push(tx(f2(v) + ' متر', (A[0] + B[0]) / 2 + nx * off, (A[1] + B[1]) / 2 + ny * off, g || 0.001)); }); }
  else if (o.dims) { const C = chains(p, fl), z = base * 0.72, tk = (x, a) => `<path d="${a ? `M-.72 ${n3(y(x))}h.34` : `M${n3(x)}-.72v.34`}" ${ds}/>`; out.push(`<path d="M0-.55H${W}M-.55 0V${D}M0-1.25H${W}M0-1.42v.34M${W}-1.42v.34M-1.25 0V${D}M-1.42 0h.34M-1.42 ${D}h.34" ${ds}/>`, tx(f2(W) + ' متر', W / 2, -1.25), tx(f2(D) + ' متر', -1.25, D / 2, -90)); const sm = (s, x, yy, r) => tx(s, x, yy, r).replace(/font-size="[^"]+"/, `font-size="${n3(z)}"`); C.x.forEach((v, i) => { out.push(tk(v, 0)); if (i) out.push(sm(f2(v - C.x[i - 1]), (v + C.x[i - 1]) / 2, -0.55)); }); C.y.forEach((v, i) => { out.push(tk(v, 1)); if (i) out.push(sm(f2(v - C.y[i - 1]), -0.55, y((v + C.y[i - 1]) / 2), -90)); }); }
  else out.push(`<path d="M0-.45H${W}M0-.6v.3M${W}-.6v.3M-.55 0V${D}M-.7 0h.3M-.7 ${D}h.3" ${ds}/>`, tx(f2(W) + ' متر', W / 2, -0.45), tx(f2(D) + ' متر', -0.55, D / 2, -90));
  const X0 = b.x0, X1 = b.x1, an = 180 - AZ[o.dir || 's'], nx = X1 - 0.75, tw = o.poly ? ` (${f2(o.sides.F)} متر)` : '';
  out.push(`<rect x="${X0}" y="${D + 0.25}" width="${X1 - X0}" height="1.25" fill="${o.bw ? '#fff' : '#5b6472'}" ${o.bw ? 'stroke="#111" stroke-width=".05"' : ''}/><path d="M${X0 + 0.4} ${D + 1.32}H${X1 - 0.4}" stroke="${o.bw ? '#111' : '#fff'}" stroke-width=".06" stroke-dasharray=".6 .5"/><text x="${(X0 + nx - 1.5) / 2}" y="${D + 0.78}" font-size="${base}" font-weight="700" fill="${o.bw ? '#111' : '#fff'}" text-anchor="middle" dominant-baseline="central" direction="rtl">الشارع${tw}</text>`);
  out.push(`<g transform="translate(${nx} ${D + 0.86})"><circle r=".48" fill="#fff" ${o.bw ? 'stroke="#111" stroke-width=".04"' : ''}/><g transform="rotate(${an})"><path d="M0-.4L.19.24 0 .12-.19.24Z" fill="${hot}"/></g></g><text x="${nx - 0.6}" y="${D + 0.78}" font-size="${base * 0.8}" fill="${o.bw ? '#111' : '#fff'}" text-anchor="end" dominant-baseline="central" direction="ltr">شمال</text>`);
  const e2 = o.dims && !o.poly ? 0.75 : 0, vb = [X0 - 1.05 - e2, -1 - e2, X1 - X0 + (o.poly ? 2.1 : 1.25) + e2, D + 2.65 + e2].map(n3);
  return `<svg viewBox="${vb.join(' ')}" data-w="${vb[2]}" data-h="${vb[3]}" role="img" aria-label="خارطة الطابق ${FLOORS[fl]}" font-family="Alexandria,Tahoma,sans-serif">${out.join('')}</svg>`;
}
