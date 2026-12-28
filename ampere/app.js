'use strict';
// شاشات «أمبير». الحساب كله بملف hisab.js
const VER = '1.0';
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg'), ask = $('#ask');
let S = null, last = '', unlocked = false, shown = 60, undoT = 0, stream = null;
const V = { tab: 'home', cust: 0, q: '', f: 'all', m: 'sum', w: '30' };

/* ===== أدوات ===== */
const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const latin = x => String(x).replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15).replace(/٫/g, '.');
const num = x => { const t = latin(x == null ? '' : x).replace(/[,٬،\s]/g, ''); return t === '' ? 0 : /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
const nf = n => (n < 0 ? '\u200e' : '') + Math.round(n).toLocaleString('en-US');
const cash = n => S.set.usd ? '$' + (n / S.set.rate).toLocaleString('en-US', { maximumFractionDigits: 1 }) : nf(n) + ' د.ع';
const MON = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const mName = mk => MON[+mk.slice(5) - 1] + ' ' + mk.slice(0, 4);
const p2 = n => String(n).padStart(2, '0');
const dt = t => { const d = new Date(t); return d.getFullYear() + '/' + p2(d.getMonth() + 1) + '/' + p2(d.getDate()); };
const dtt = t => { const d = new Date(t); return dt(t) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const now = () => new Date();
const cust = id => S.cust.find(c => c.id === +id);
const ST = { PAID: 'مسدد', FREE: 'مجاني', PARTIAL: 'جزئي', OVERDUE: 'متأخر', UNPAID: 'غير مسدد', PAUSED: 'موقوف', ENDED: 'منتهي' };
const WT = { IN_SUB: 'جباية', IN: 'إيداع', OUT: 'سحب', OUT_UNDO: 'تراجع', GAS: 'گاز', MAINT: 'صيانة', SALARY: 'راتب', ADVANCE: 'سلفة', OTHER: 'أخرى' };
const IC = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  home: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', dash: '<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>', wallet: '<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l12-3v3M16 13.5h2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2L19 19M19 5l-2.8 2.8M7.8 16.2L5 19"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v2M14 20h2M18 18h2v2"/>',
  find: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', send: '<path d="M21 3L3 11l7 3 3 7zM21 3L10 14"/>', phone: '<path d="M6 3h4l2 5-3 2a12 12 0 005 5l2-3 5 2v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>',
  warn: '<path d="M12 3L2 20h20zM12 10v4M12 17v.1"/>', cal: '<path d="M4 6h16v15H4zM4 11h16M8 3v5M16 3v5"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>', check: '<path d="M4 12l6 6L20 6"/>', print: '<path d="M7 9V3h10v6M7 18H4v-9h16v9h-3M7 14h10v7H7z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17v.1"/>', save: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>', up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', lock: '<path d="M5 11h14v10H5zM8 11V7a4 4 0 018 0v4"/>', mic: '<path d="M9 5a3 3 0 016 0v6a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3"/>', fuel: '<path d="M4 21V4h9v17M3 21h11M13 9l4 2v7a2 2 0 004 0V9l-4-4M7 8h3"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const btn = (a, t, cls, i, dis) => `<button type="button" class="btn ${cls || ''}" data-a="${a}" ${dis ? 'disabled' : ''}>${i ? ic(i) : ''}${t}</button>`;
const chip = (a, t, on) => `<button type="button" class="chip ${on ? 'on' : ''}" data-a="${a}" aria-pressed="${!!on}">${t}</button>`;
const fld = (n, t, v, o) => `<label class="fl">${t}<input name="${n}" value="${esc(v)}" autocomplete="off" ${o || ''}></label>`;
const NUM = 'inputmode="numeric"', DEC = 'inputmode="decimal"';
const ck = (n, t, on) => `<label class="ck"><input type="checkbox" name="${n}" ${on ? 'checked' : ''}>${t}</label>`;
const sel = (n, t, l, v) => `<label class="fl">${t}<select name="${n}">${l.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;

/* ===== الحفظ بذاكرة المتصفح ===== */
const chan = 'BroadcastChannel' in self ? new BroadcastChannel('ampere') : null;
let dbp = null, chain = Promise.resolve();
const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('ampere', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const kv = (mode, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }));
const get = k => kv('readonly', s => s.get(k)), put = (k, v) => kv('readwrite', s => s.put(v, k));
function save() {
  const j = last = JSON.stringify(S);
  chain = chain.then(() => put('state', j)).then(() => { if (chan) chan.postMessage(1); }).catch(() => toast('تعذر حفظ البيانات على هذا الجهاز! خذ نسخة احتياطية الآن', { bad: 1 }));
  return chain;
}
if (chan) chan.onmessage = async () => { const j = await get('state'); if (j && j !== last) { last = j; S = JSON.parse(j); render(); } };
// كل تعديل يمر من هنا: إذا صار خطأ يرجع كل شي مثل ما كان
function act(f, msg, o) {
  try { const r = f(); save(); render(); if (msg) toast(msg, o); return r === undefined ? true : r; }
  catch (e) { if (last) S = JSON.parse(last); toast(e.message, { bad: 1 }); return false; }
}
function toast(m, o) {
  o = o || {}; clearTimeout(undoT);
  const el = $('#toast');
  el.innerHTML = `<div class="${o.bad ? 'bad' : ''}"><span>${esc(m)}</span>${o.undo ? `<button type="button" data-a="undo:${o.undo}">تراجع</button>` : ''}${o.receipt ? `<button type="button" data-a="receipt:${o.receipt}">الوصل</button>` : ''}</div>`;
  // حتى يبين فوق النوافذ المفتوحة
  if (el.showPopover) { el.setAttribute('popover', 'manual'); try { el.hidePopover(); } catch (e) {} el.showPopover(); }
  undoT = setTimeout(() => { el.innerHTML = ''; if (el.hidePopover) try { el.hidePopover(); } catch (e) {} }, o.undo ? 9000 : 4500);
}

/* ===== النوافذ ===== */
function open(t, body, onsubmit, okText) {
  stopCam();
  dlg.innerHTML = `<form method="dialog" novalidate><div class="row"><h2 class="f">${t}</h2><button type="button" class="x" data-a="shut" aria-label="إغلاق">${ic('x')}</button></div>${body}${onsubmit ? `<button class="btn w">${okText || 'حفظ'}</button>` : ''}</form>`;
  dlg.firstChild.onsubmit = e => { e.preventDefault(); if (onsubmit) onsubmit(vals(dlg.firstChild), dlg.firstChild); };
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
const vals = f => { const o = Object.fromEntries(new FormData(f)); for (const k in o) if (typeof o[k] === 'string') o[k] = o[k].trim(); return o; };
const shut = () => { stopCam(); if (dlg.open) dlg.close(); };
dlg.addEventListener('close', stopCam);
const sure = (t, ok, cls) => new Promise(res => {
  ask.innerHTML = `<div class="b"><p>${t}</p><div class="g2"><button type="button" class="btn ${cls || 'red'}" value="1">${ok}</button><button type="button" class="btn o">إلغاء</button></div></div>`;
  ask.onclick = e => { const b = e.target.closest('button'); if (b) { ask.close(b.value ? 'y' : ''); } };
  ask.returnValue = ''; ask.onclose = () => res(ask.returnValue === 'y'); ask.showModal();
});

/* ===== الرمز ===== */
async function hash(t) {
  const d = new TextEncoder().encode('ampere|' + t);
  if (self.crypto && crypto.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', d))].map(b => p2(b.toString(16))).join('');
  throw new Error('الرمز يحتاج فتح الصفحة برابط آمن');
}
function gate(then) {   // true = مفتوح، وإلا يطلب الرمز ويكمل بعده
  if (!S.set.pin || unlocked) return true;
  open('رمز المدير مطلوب', fld('p', 'رمز المدير أو رمز الطوارئ', '', 'type="password" autofocus'), async v => {
    const h = await hash(latin(v.p).toUpperCase());
    if (h === S.set.pin || h === S.set.rec) {
      unlocked = true; if (h === S.set.rec) act(() => { S.set.pin = S.set.rec = ''; }, 'انفتح برمز الطوارئ وانمسح الرمز القديم'); shut(); render(); if (then) then();
    } else { await new Promise(r => setTimeout(r, 900)); toast('الرمز غير صحيح', { bad: 1 }); }
  }, 'فتح');
  return false;
}

/* ===== الرسائل ===== */
const waNum = p => { let n = latin(p).replace(/\D/g, '').replace(/^00/, ''); if (/^07\d{9}$/.test(n)) n = '964' + n.slice(1); else if (/^7\d{9}$/.test(n)) n = '964' + n; return /^\d{10,15}$/.test(n) ? n : ''; };
const wa = (p, t) => 'https://wa.me/' + waNum(p) + '?text=' + encodeURIComponent(t);
function fill(t, m) {
  const g = S.set.gen || 'المولدة';
  t = t.replace(/مولدة \[اسم المولدة\]/g, () => 'مولدة ' + g.replace(/^(ال)?مولدة\s+/, ''));
  m['اسم المولدة'] = g; return t.replace(/\[([^\]]+)\]/g, (a, k) => k in m ? m[k] : a);
}
const DUE = { 1: 'خلال يوم واحد', 2: 'خلال يومين', 5: 'خلال 5 أيام', 0: 'في أقرب وقت' };
function remind(c, d) { const b = H.bill(S, c); return fill(S.set.tplR, { 'اسم الزبون': c.name, 'الاسم': c.name, 'الجوزة': c.br, 'الشهر': mName(S.month), 'النوع': b.plan ? b.plan.name : '', 'العدد': c.amps, 'السعر': nf(b.price), 'المبلغ': nf(b.charge - b.disc + c.fines), 'الدين': nf(c.prev), 'المجموع': nf(b.rem), 'الموعد': DUE[d] }); }
function receiptText(t) { const c = cust(t.cid), b = c && H.bill(S, c); return fill(S.set.tplP, { 'الرقم': t.no, 'الاسم': t.name, 'اسم الزبون': t.name, 'الجوزة': c ? c.br : '', 'التاريخ': dt(t.t), 'الشهر': mName(t.mk), 'النوع': b && b.plan ? b.plan.name : '', 'العدد': c ? c.amps : '', 'السعر': b ? nf(b.price) : '', 'المبلغ': nf(t.amt), 'الباقي': nf(Math.max(0, t.left)) }); }

/* ===== الشاشات ===== */
const kunya = n => { const w = n.trim().split(/\s+/); return /^(أبو|ابو|أم|ام|عبد|الشيخ|السيد|الحاج|الأستاذ)$/.test(w[0]) ? w.slice(0, 2).join(' ') : w[0]; };
const head = (t, s, extra, hero) => `<header><div class="in"><div class="top"><button type="button" class="ib" data-a="${V.cust || V.tab === 'help' ? 'go:home' : 'menu'}" aria-label="${V.cust || V.tab === 'help' ? 'رجوع' : 'القائمة'}">${ic(V.cust || V.tab === 'help' ? 'back' : 'menu')}</button><div><h1 class="ell">${t}</h1><small>${s}</small></div>${extra || ''}</div>${hero || ''}</div></header>`;
const usdB = () => `<button type="button" class="ib" data-a="usd" aria-label="تحويل بين الدينار والدولار" aria-pressed="${S.set.usd}">${S.set.usd ? 'د.ع' : '$'}</button>`;
const NAV = [['home', 'الجباية', 'home'], ['mgr', 'المدير', 'dash'], ['scan', 'مسح', 'qr'], ['wal', 'المحفظة', 'wallet'], ['set', 'الإعدادات', 'gear']];

function gauge(p, n) {
  let s = '';
  for (let i = 0; i < 26; i++) { const a = Math.PI * i / 25, c = Math.cos(a), y = Math.sin(a), on = p > 0 && i / 25 * 100 <= p; s += `<line x1="${150 + 92 * c}" y1="${150 - 92 * y}" x2="${150 + 134 * c}" y2="${150 - 134 * y}" stroke="${on ? p < 40 ? '#cb2e43' : p < 75 ? '#c79a35' : '#0b8a5e' : '#e1e6ed'}" stroke-width="9" stroke-linecap="round"/>`; }
  return `<svg class="gauge" viewBox="0 0 300 222" role="img" aria-label="نسبة التحصيل ${p}%">${s}<g class="n" style="transform-origin:150px 150px;transform:rotate(${-1.8 * p}deg)"><path d="M150 146h72l6 4-6 4h-72z" fill="#0b1c33"/></g><circle cx="150" cy="150" r="9" fill="#c79a35"/><text x="150" y="196" text-anchor="middle" font-size="36" font-weight="800" fill="#12233b">${p}%</text><text x="150" y="217" text-anchor="middle" font-size="14" fill="#5a687b">تحصيل ${n} مشترك</text></svg>`;
}
const pct = (a, b) => b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0;
const note = (a, t, s, i, bad) => `<button type="button" class="note ${bad ? 'bad' : ''}" data-a="${a}">${ic(i)}<span><b>${t}</b><small>${s}</small></span></button>`;
function alerts() {
  const n = now(), o = [], s = S.set, g = s.burn * s.hours > 0 ? H.gasDays(S, n) : null, oil = s.oilDays - Math.floor((n - s.oilAt) / 864e5);
  if (S.demo) o.push(note('wipe', 'هذه بيانات تجريبية', 'اضغط لمسحها والبدء بمولدتك', 'warn'));
  if (H.canClose(S, n)) o.push(note('month', H.mkOf(n) > S.month ? 'انتهى شهر ' + mName(S.month) : 'اقترب رأس الشهر', 'اضغط لإغلاق الشهر وترحيل الديون وتأكيد الأسعار', 'cal', H.mkOf(n) > S.month));
  if (g != null && g <= 3) o.push(note('fuel', 'تنبيه نفاد الگاز', 'الوقود يكفي لقرابة ' + g.toFixed(1) + ' يوم', 'fuel', 1));
  if (s.oilDays > 0 && oil <= 1) o.push(note('fuel', 'حان موعد تبديل الدهن والفلاتر', oil < 0 ? 'متأخر ' + -oil + ' يوم' : 'المتبقي ' + oil + ' يوم', 'warn', oil < 0));
  if (!S.demo && S.cust.length && n - s.backupAt > 7 * 864e5) o.push(note('backup', 'خذ نسخة احتياطية', s.backupAt ? 'آخر نسخة: ' + dt(s.backupAt) : 'البيانات محفوظة على هذا الجهاز فقط', 'save'));
  return o.join('');
}
const FL = [['all', 'الكل', () => 1], ['late', 'عليهم مبلغ', b => b.rem > 0], ['part', 'جزئي', b => b.state === 'PARTIAL'], ['paid', 'مسدد', b => b.state === 'PAID'], ['free', 'مجاني', b => b.state === 'FREE'], ['stop', 'موقوف', b => b.state === 'PAUSED'], ['end', 'منتهي', b => b.state === 'ENDED']];
const norm = t => latin(t).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '');
const base = f => f === 'all' ? b => b.state !== 'ENDED' : FL.find(x => x[0] === f)[2];
function listHtml() {
  const q = norm(V.q).trim(), all = S.cust.map(c => [c, H.bill(S, c)]);
  const l = all.filter(([c, b]) => base(V.f)(b) && (!q || norm(c.name + ' ' + c.br + ' ' + c.phone + ' ' + c.addr).includes(q)));
  if (V.f === 'late') l.sort((a, b) => b[1].rem - a[1].rem);
  if (q) l.sort((a, b) => (norm(b[0].br) === q) - (norm(a[0].br) === q));
  return `<div class="chips">${FL.map(f => { const n = all.filter(x => base(f[0])(x[1])).length; return n || f[0] === 'all' || f[0] === V.f ? chip('f:' + f[0], f[1] + ' (' + n + ')', V.f === f[0]) : ''; }).join('')}</div>
  <div class="list">${l.slice(0, shown).map(([c, b]) => `<div class="cust"><button type="button" class="o2" data-a="c:${c.id}"><span class="av">${esc(c.name[0] || '؟')}</span><span class="m"><b>${esc(c.name)}</b><small>جوزة ${esc(c.br)} • ${esc(b.plan ? b.plan.name : '')} • ${c.amps} أمبير</small></span><span class="e"><span class="pill ${b.state}">${ST[b.state]}</span><span class="num ${b.rem > 0 ? 'r' : 'g'}">${b.rem > 0 ? cash(b.rem) : b.rem < 0 ? 'له ' + cash(-b.rem) : c.st === 'A' ? 'واصل' : 'لا دين'}</span></span></button>${b.rem > 0 ? `<button type="button" class="go" data-a="pay:${c.id}" aria-label="تسديد ${esc(c.name)}">${ic('check')}تسديد</button>` : ''}</div>`).join('') || `<p class="empty">${S.cust.length ? 'لا يوجد زبائن مطابقون للبحث' : 'اضغط زر (+) لإضافة أول زبون أو استيراد قائمة Excel'}</p>`}</div>
  ${l.length > shown ? btn('more', 'عرض المزيد (' + (l.length - shown) + ')', 'o w') : ''}`;
}
const PW = [['ON', 'شغال'], ['OFF', 'مفصول'], ['FIX', 'صيانة']];
function home() {
  const T = H.totals(S), d = H.today(S, now()), n = S.cust.filter(c => c.st !== 'E').length, late = S.cust.filter(c => H.bill(S, c).rem > 0).length, free = S.set.cap - T.amps;
  return head(esc(S.set.gen || 'مولدتي'), 'جباية ' + mName(S.month), usdB(), `<div class="hero">${ic('cal')}<div><small>جرد اليوم</small><b>${cash(d.sum)}</b></div><span class="pill">${d.n} مسدد اليوم</span></div>`) +
    `<main class="home"><div class="col">${alerts()}
    <section class="card"><p style="text-align:center">أهلاً ${esc(kunya(S.set.owner || 'بك'))} • ${!n ? 'جاهز لإضافة أول مشترك' : T.pct >= 90 ? 'تحصيل ممتاز' : 'جباية متواصلة'}</p>${gauge(T.pct, n)}
    <div class="three"><button type="button" data-a="f:paid"><small>مسدد</small><b class="g">${T.cnt.PAID || 0}</b></button><button type="button" data-a="f:part"><small>جزئي</small><b class="a">${T.cnt.PARTIAL || 0}</b></button><button type="button" data-a="f:late"><small>عليهم مبلغ</small><b class="r">${late}</b></button></div></section>
    <section class="card"><div class="row sp"><h2>السيولة المالية</h2><small>الإجمالي: ${cash(T.due)}</small></div><div class="bar"><i style="width:${pct(T.paid, T.due)}%"></i><i class="r" style="width:${pct(T.rem, T.due)}%"></i></div><div class="row sp"><span><small>المسدد</small><br><b class="g">${cash(T.paid)}</b></span><span><small>المتبقي</small><br><b class="r">${cash(T.rem)}</b></span><span><small>منه ديون سابقة</small><br><b>${cash(T.old)}</b></span></div>${T.credit ? `<small>أرصدة للزبائن: ${cash(T.credit)}</small>` : ''}</section>
    <section class="card"><div class="row sp"><h2>الحمل وسعة المولدة</h2><b class="${free < 0 ? 'r' : 'g'}">${free < 0 ? 'عجز ' + -free : 'فائض ' + free} أمبير</b></div><div class="bar"><i class="${free < 0 ? 'r' : 'y'}" style="width:${pct(T.amps, S.set.cap)}%"></i></div><small>${T.amps} من ${S.set.cap} أمبير • المعدل ${T.n ? (T.amps / T.n).toFixed(1) : 0} أمبير للمشترك</small>
    <div class="chips wrap">${PW.map(p => chip('pw:' + p[0], p[1], S.set.power === p[0])).join('')}</div></section>
    ${S.workers.length ? `<section class="card"><h2>من يعمل الآن؟</h2><div class="chips wrap">${chip('who:0', 'المدير', !S.set.worker)}${S.workers.map(w => chip('who:' + w.id, esc(w.name), S.set.worker === w.id)).join('')}</div></section>` : ''}</div>
    <div class="col"><div class="row sp"><h2>قائمة المشتركين (${n})</h2><div class="row"><span class="wide">${btn('add', 'إضافة زبون', 'gold', 'plus')}</span>${btn('bulk', 'تبليغ (' + late + ')', 'o', 'send', !late)}${btn('qrs', 'رموز QR', 'o', 'qr', !n)}</div></div>
    <div class="row"><div class="find">${ic('find')}<input id="q" type="search" placeholder="ابحث بالاسم أو رقم الجوزة أو الهاتف" aria-label="بحث" value="${esc(V.q)}"></div>${'webkitSpeechRecognition' in self ? `<button type="button" class="x" style="background:#fff" data-a="mic" aria-label="بحث صوتي">${ic('mic')}</button>` : ''}</div>
    <div class="col" id="list">${listHtml()}</div></div></main><button type="button" class="fab" data-a="add" aria-label="إضافة زبون">${ic('plus')}</button>`;
}
function custPage() {
  const c = cust(V.cust); if (!c) { V.cust = 0; return home(); }
  const b = H.bill(S, c), l = S.tx.filter(t => t.cid === c.id);
  const li = (t, v, k) => v ? `<div class="line"><span class="f">${t}</span><span class="num ${k || ''}">${v}</span></div>` : '';
  return head(esc(c.name), 'جوزة ' + esc(c.br) + ' • ' + c.amps + ' أمبير', usdB()) + `<main><div class="two"><div class="col">
  <section class="card"><div class="row sp"><span class="pill ${b.state}">${ST[b.state]}${c.over && b.rem > 0 ? ' • ' + c.over + ' شهر' : ''}</span><small>${mName(S.month)}</small></div>
  <div><small>${b.rem < 0 ? 'رصيد للزبون' : 'المتبقي الحالي'}</small><h1 class="${b.rem > 0 ? 'r' : 'g'}" style="font-size:32px">${cash(Math.abs(b.rem))}</h1></div>
  <div>${li(b.days < b.D ? `اشتراك الشهر (${b.days} من ${b.D} يوم)` : 'اشتراك الشهر', c.free ? 'مجاني' : cash(b.charge))}${li(c.prev < 0 ? 'رصيد سابق' : 'متبقي سابق', c.prev && cash(c.prev))}${li('غرامات', c.fines && cash(c.fines), 'r')}${li('خصم', b.disc && '-' + cash(b.disc), 'g')}${li('المدفوع', cash(c.paid), 'g')}</div>
  ${btn('pay:' + c.id, 'تسجيل الدفع', 'green w', 'check')}<div class="g2">${btn('msg:' + c.id, 'تذكير واتساب', 'o', 'send', b.rem <= 0)}${c.phone ? `<a class="btn o" href="tel:${esc(latin(c.phone).replace(/[^\d+]/g, ''))}">${ic('phone')}اتصال</a>` : btn('edit:' + c.id, 'أضف هاتفاً', 'o', 'phone')}</div></section>
  <section class="card"><h2>بيانات المشترك</h2><div>${li('النوع', esc(b.plan ? b.plan.name : 'غير محدد'))}${li('سعر الأمبير', nf(b.price) + ' د.ع' + (c.special != null ? ' (خاص)' : ''))}${li('الهاتف', esc(c.phone))}${li('العنوان', esc(c.addr))}${li('تاريخ المباشرة', dt(c.start))}</div>${c.notes ? `<p class="note"><span>${esc(c.notes).replace(/\n/g, '<br>')}</span></p>` : ''}
  <div class="g2">${btn('edit:' + c.id, 'تعديل البيانات', 'o', 'pen')}${btn('price:' + c.id, 'سعر خاص / خصم', 'o', 'lock')}${btn('fine:' + c.id, 'تسجيل مخالفة', 'o', 'warn')}${btn('qr:' + c.id, 'رمز QR', 'o', 'qr')}
  ${c.st === 'A' ? btn('st:P-' + c.id, 'إيقاف مؤقت', 'o') + btn('st:E-' + c.id, 'إنهاء الاشتراك', 'o r') : btn('st:A-' + c.id, 'إعادة تفعيل', 'green') + btn('del:' + c.id, 'حذف نهائي', 'o r')}</div></section></div>
  <section class="card"><h2>سجل الحركات (${l.length})</h2><div>${l.slice(0, 100).map(txLine).join('') || '<p class="empty">لا توجد حركات مسجلة لهذا الزبون بعد</p>'}</div></section></div></main>`;
}
const txLine = t => `<div class="line"><span class="f"><b class="${t.rev ? 'rev' : ''}">${t.type === 'PAY' ? 'وصل #' + t.no : t.type === 'FINE' ? 'مخالفة' : esc(t.note)}</b><br><small>${esc(t.name)} • ${dtt(t.t)} • ${esc(t.by)}${t.type !== 'STATUS' && t.note ? ' • ' + esc(t.note) : ''}${t.rev ? ' (ملغاة)' : ''}</small></span>${t.amt ? `<span class="num ${t.type === 'FINE' ? 'r' : 'g'}">${cash(t.amt)}</span>` : ''}${t.type === 'PAY' && !t.rev ? `<button type="button" class="x" data-a="receipt:${t.id}" aria-label="الوصل">${ic('print')}</button>` : ''}${t.type !== 'STATUS' && !t.rev ? `<button type="button" class="s r" style="min-height:44px" data-a="undoask:${t.id}">تراجع</button>` : ''}</div>`;

const MT = [['sum', 'الملخص'], ['mov', 'الحركات'], ['plan', 'الاشتراكات'], ['work', 'العمال والرواتب'], ['part', 'الشركاء'], ['log', 'سجل النظام']];
function mgr() {
  const T = H.totals(S), s = S.set; let b = '';
  const st = (t, v, k) => `<div class="stat"><small>${t}</small><b class="${k || ''}">${cash(v)}</b></div>`;
  if (V.m === 'sum') {
    const sn = S.snaps.slice(-6).concat({ mk: S.month, col: T.col, exp: T.exp, net: T.net, now: 1 }), mx = Math.max(1, ...sn.map(x => Math.max(x.col, x.exp)));
    b = `<div class="g2 g4">${st('مدخول الشهر الكامل', T.due)}${st('المحصّل فعلياً', T.col, 'g')}${st('الديون المتبقية', T.rem, 'r')}${st('مصاريف هذا الشهر', T.exp, 'a')}</div>
    <div class="two"><div class="col"><section class="card"><small>صافي الربح (محصّل الشهر ناقص مصاريفه)</small><h1 style="font-size:32px" class="${T.net < 0 ? 'r' : 'g'}">${cash(T.net)}</h1>${['GAS', 'MAINT', 'SALARY', 'ADVANCE', 'OTHER'].filter(k => T.by[k]).map(k => `<div class="row sp"><small>${WT[k]}</small><span class="num">${cash(T.by[k])}</span></div><div class="bar"><i class="y" style="width:${pct(T.by[k], T.exp)}%"></i></div>`).join('')}</section>
    <section class="card"><div class="row"><div class="f"><b>سعر الصرف: ${nf(s.rate)} د.ع للدولار</b><br><small>${s.rateAt ? 'آخر تحديث ' + dt(s.rateAt) : 'سعر محفوظ، حدّثه قبل الاعتماد عليه'}</small></div>${btn('rate', 'تحديث', 'o')}</div></section></div>
    <section class="card"><div class="row sp"><h2>مقارنة الأشهر</h2><small><span class="g">محصّل</span> • <span class="r">مصاريف</span></small></div><div class="chart">${sn.map(x => `<div><div class="row sp"><b>${mName(x.mk)}${x.now ? ' (الحالي)' : ''}</b><small>صافي <span class="num ${x.net < 0 ? 'r' : 'g'}">${cash(x.net)}</span></small></div><div class="bar" title="محصّل ${cash(x.col)}"><i style="width:${pct(x.col, mx)}%"></i></div><div class="bar" title="مصاريف ${cash(x.exp)}" style="margin-top:3px"><i class="r" style="width:${pct(x.exp, mx)}%"></i></div></div>`).join('')}</div>${btn('month', 'إغلاق الشهر وترحيل الديون', 'gold w', 'cal')}</section></div>`;
  } else if (V.m === 'mov') { const l = S.tx.filter(t => t.type !== 'STATUS'); b = `<section class="card"><h2>حركات الجابي (${l.length})</h2><div>${l.slice(0, 150).map(txLine).join('') || '<p class="empty">لا توجد حركات بعد</p>'}</div>${l.length > 150 ? '<small>تظهر آخر 150 حركة، والباقي في صفحة كل زبون</small>' : ''}</section>`; }
  else if (V.m === 'plan') b = btn('plan:0', 'إضافة نوع اشتراك', 'w', 'plus') + S.plans.map(p => `<section class="card"><div class="row"><span class="av" style="${p.gold ? 'background:var(--cream);color:var(--gold)' : ''}">${ic('bolt')}</span><div class="f"><b>${esc(p.name)}</b><br><small>${esc(p.hours)} • ${S.cust.filter(c => c.plan === p.id && c.st !== 'E').length} مشترك</small></div><b class="g">${nf(p.price)} د.ع</b><button type="button" class="x" data-a="plan:${p.id}" aria-label="تعديل ${esc(p.name)}">${ic('pen')}</button></div></section>`).join('');
  else if (V.m === 'work') b = btn('worker:0', 'إضافة عامل جديد', 'w', 'plus') + S.workers.map(w => { const a = H.openAdv(S, w.id), done = w.paidMk === S.month; return `<section class="card"><div class="row"><span class="av">${esc(w.name[0] || '')}</span><div class="f"><b>${esc(w.name)}</b><br><small>${esc(w.role)}${w.start ? ' • مباشرة ' + esc(w.start) : ''}</small></div>${w.phone ? `<a class="x g" href="tel:${esc(latin(w.phone).replace(/[^\d+]/g, ''))}" aria-label="اتصال">${ic('phone')}</a>` : ''}<button type="button" class="x" data-a="worker:${w.id}" aria-label="تعديل ${esc(w.name)}">${ic('pen')}</button></div><div class="row sp"><small>الراتب: ${cash(w.salary)}</small><small class="r">السلف: ${cash(a)}</small><small class="g">الباقي: ${cash(done ? 0 : Math.max(0, w.salary - a))}</small></div><div class="g2">${btn('adv:' + w.id, 'تسجيل سلفة', 'o')}${btn('sal:' + w.id, done ? 'مدفوع لهذا الشهر' : 'دفع الراتب', 'gold', '', done)}</div></section>`; }).join('');
  else if (V.m === 'part') { const sum = S.partners.reduce((n, p) => n + p.pct, 0); b = btn('partner:0', 'إضافة شريك', 'w', 'plus') + S.partners.map(p => `<section class="card"><div class="row"><div class="f"><b>${esc(p.name)}</b><br><small>${p.pct}% من صافي الربح</small></div><b class="${T.net < 0 ? 'r' : 'g'}">${cash(T.net * p.pct / 100)}</b><button type="button" class="x" data-a="partner:${p.id}" aria-label="تعديل ${esc(p.name)}">${ic('pen')}</button></div></section>`).join('') + (S.partners.length && sum !== 100 ? `<p class="note">${ic('warn')}<span>مجموع النسب ${sum}% وليس 100%</span></p>` : ''); }
  else b = `<section class="card"><h2>سجل النظام</h2><div>${S.log.slice(0, 200).map(l => `<div class="line"><span class="f"><b>${esc(l.act)}</b> ${esc(l.who)}<br><small>${dtt(l.t)} • ${esc(l.by)}${l.det ? ' • ' + esc(l.det) : ''}</small></span>${l.amt ? `<span class="num">${cash(l.amt)}</span>` : ''}</div>`).join('') || '<p class="empty">السجل فارغ</p>'}</div></section>`;
  return head('لوحة المدير', 'صافي الربح: ' + cash(T.net), usdB()) + `<main><div class="chips">${MT.map(m => chip('m:' + m[0], m[1], V.m === m[0])).join('')}</div>${b}</main>`;
}
function walPage() {
  const T = H.totals(S), from = V.w === 'all' ? 0 : now() - V.w * 864e5, l = S.wal.filter(w => w.t >= from);
  const out = w => !w.type.startsWith('IN');
  return head('المحفظة', 'الداخل والخارج والمصاريف', usdB(), `<div class="hero">${ic('wallet')}<div><small>الرصيد الحالي في القاصة</small><b>${cash(T.cash)}</b></div></div>`) +
    `<main><div class="two"><div class="col"><div class="g2">${btn('sp:IN', 'إيداع', 'green', 'plus')}${btn('sp:OUT', 'سحب', '')}</div><div class="chips wrap">${chip('sp:GAS', 'مصروف گاز')}${chip('sp:MAINT', 'صيانة')}${chip('sp:OTHER', 'مصروف آخر')}</div>
    <div class="g2">${['GAS', 'MAINT', 'SALARY', 'OTHER'].map(k => `<div class="stat"><small>${k === 'SALARY' ? 'رواتب وسلف' : WT[k]} هذا الشهر</small><b>${cash((T.by[k] || 0) + (k === 'SALARY' ? T.by.ADVANCE || 0 : 0))}</b></div>`).join('')}</div></div>
    <section class="card"><h2>السجل المالي (${l.length})</h2><div class="chips">${[['7', '7 أيام'], ['30', '30 يوم'], ['90', '3 أشهر'], ['all', 'الكل']].map(x => chip('w:' + x[0], x[1], V.w === x[0])).join('')}</div><div>${l.slice(0, 200).map(w => `<div class="line"><span class="f"><b class="${w.rev ? 'rev' : ''}">${esc(w.why || WT[w.type])}</b><br><small>${WT[w.type] || ''} • ${dtt(w.t)} • ${esc(w.by)}${w.rev ? ' (ملغاة)' : ''}</small></span><span class="num ${out(w) ? 'r' : 'g'}">\u200e${out(w) ? '-' : '+'}${cash(w.amt)}</span>${!w.rev && w.mk === S.month && ['GAS', 'MAINT', 'OTHER', 'IN', 'OUT'].includes(w.type) ? `<button type="button" class="s r" style="min-height:44px" data-a="unwal:${w.id}">تراجع</button>` : ''}</div>`).join('') || '<p class="empty">لا توجد حركات بهذه الفترة</p>'}</div></section></div></main>`;
}
function setPage() {
  const s = S.set, g = H.gasDays(S, now());
  return head('الإعدادات', 'الملف الشخصي والحماية والنسخ الاحتياطي') + `<main><div class="two"><div class="col">
  <form class="card" data-f="profile"><h2>الملف الشخصي للمولدة</h2>${fld('gen', 'اسم المولدة', s.gen)}${fld('owner', 'اسم المالك', s.owner)}${fld('phone', 'رقم الهاتف', s.phone, 'inputmode="tel"')}${fld('addr', 'العنوان', s.addr)}${fld('cap', 'سعة المولدة (أمبير)', s.cap, NUM)}<button class="btn">حفظ الملف الشخصي</button></form>
  <form class="card" data-f="fuel" id="fuel"><h2>الوقود والصيانة</h2><small>${g == null ? 'أدخل الصرف وساعات التشغيل ليحسب التطبيق كم يوم يكفي الگاز' : 'الخزين الآن ' + nf(H.stock(S, now())) + ' لتر، يكفي لقرابة ' + g.toFixed(1) + ' يوم'}</small><div class="g2">${fld('gov', 'كاز حكومي (د.ع/لتر)', s.gov, NUM)}${fld('market', 'كاز السوق (د.ع/لتر)', s.market, NUM)}${fld('stock', 'الخزين الآن (لتر)', Math.round(H.stock(S, now())), NUM)}${fld('burn', 'صرف/ساعة (لتر)', s.burn, DEC)}${fld('hours', 'ساعات التشغيل يومياً', s.hours, DEC)}${fld('oilDays', 'تبديل الدهن كل (يوم)', s.oilDays, NUM)}</div><button class="btn">حفظ</button>${btn('oil', 'تم تبديل الدهن اليوم', 'o', 'check')}<small>آخر تبديل: ${dt(s.oilAt)}</small></form></div><div class="col">
  <section class="card"><h2>النسخ الاحتياطي والتقارير</h2><p class="note">${ic('warn')}<span>البيانات محفوظة داخل هذا المتصفح فقط. إذا انمسحت بيانات المتصفح تضيع، فخذ نسخة كل أسبوع واحفظها على Google Drive.</span></p><div class="g2">${btn('backup', 'نسخة احتياطية', 'green', 'save')}${btn('restore', 'استعادة نسخة', 'o', 'up')}${btn('stmt', 'كشف الشهر (طباعة)', 'o', 'print')}${btn('csv', 'كشف Excel', 'o', 'save')}${btn('import', 'استيراد زبائن', 'o', 'up')}${btn('qrs', 'كل رموز QR', 'o', 'qr')}</div><small>${s.backupAt ? 'آخر نسخة: ' + dtt(s.backupAt) : 'لم تُحفظ نسخة بعد'}</small>${btn('unclose', 'الرجوع لما قبل آخر إغلاق شهر', 'o', '')}</section>
  <section class="card"><h2>الحماية</h2><small>الرمز يقفل لوحة المدير والمحفظة والإعدادات والخصومات والحذف على من يستعمل هذا الجهاز.</small>${btn('pin', s.pin ? 'تغيير رمز المدير' : 'تعيين رمز المدير', '', 'lock')}${s.pin ? `<div class="g2">${btn('lock', 'قفل الآن', 'o')}${btn('unpin', 'إلغاء الرمز', 'o r')}</div>` : ''}</section>
  <form class="card" data-f="tpl"><h2>نصوص الرسائل والوصل</h2><label class="fl">نص التبليغ<textarea name="tplR">${esc(s.tplR)}</textarea></label><label class="fl">نص وصل السداد<textarea name="tplP">${esc(s.tplP)}</textarea></label><button class="btn">حفظ النصوص</button></form>
  <section class="card">${btn('go:help', 'المساعدة والأسئلة', 'o', 'help')}${btn('wipe', 'مسح كل البيانات والبدء من الصفر', 'o r')}<small>أمبير، نسخة الويب ${VER}</small></section></div></div></main>`;
}
const HELP = [['كيف أضيف زبوناً اشترك بنصف الشهر؟', 'اضغط (+) ثم «إضافة زبون»، واختر «من يوم الاشتراك» واكتب اليوم. يحسب التطبيق الأيام الباقية ويقرّب المبلغ لأقرب 500 دينار.'], ['كيف أغلق الشهر؟', 'من لوحة المدير ثم «إغلاق الشهر». يفتح آخر 5 أيام من الشهر أو بعده، ويرحّل المتبقي ديناً سابقاً، ولا يمكن إغلاق الشهر نفسه مرتين.'], ['دفع الزبون أكثر من المطلوب؟', 'التطبيق يسألك، وإذا وافقت يصير الزائد رصيداً له وينخصم من الشهر القادم.'], ['سجلت دفعة بالغلط؟', 'اضغط «تراجع» من الرسالة التي تظهر بعد الدفع، أو من سجل حركات الزبون. يرجع الدين كما كان وتنقص القاصة.'], ['ماذا يحصل عند الإيقاف المؤقت؟', 'تُحسب الأيام التي استعملها فقط، ويبقى دينه ظاهراً. وعند إعادة التفعيل يُحسب من يوم الرجوع.'], ['كيف أنقل بياناتي إلى جهاز آخر؟', 'خذ نسخة احتياطية من الإعدادات، ثم افتح الصفحة على الجهاز الثاني واختر «استعادة نسخة».'], ['هل يعمل بدون إنترنت؟', 'نعم. الإنترنت مطلوب فقط للواتساب وتحديث سعر الدولار.']];
function helpPage() {
  const T = H.totals(S), top = S.cust.map(c => [c, H.bill(S, c).rem]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return head('المساعدة', 'أجوبة سريعة من بيانات مولدتك') + `<main><div class="two"><section class="card"><h2>من هم أكثر المشتركين ديوناً؟</h2><div>${top.map(([c, r]) => `<div class="line"><button type="button" class="f" style="text-align:start;min-height:44px" data-a="c:${c.id}"><b>${esc(c.name)}</b> <small>جوزة ${esc(c.br)}</small></button><span class="num r">${cash(r)}</span></div>`).join('') || '<p class="empty">لا توجد ديون حالياً</p>'}</div><div class="sum"><span>صافي ربح ${mName(S.month)}</span><b>${unlocked || !S.set.pin ? cash(T.net) : 'مقفل'}</b></div></section><section class="card"><h2>أسئلة الاستخدام</h2><div>${HELP.map(h => `<details><summary>${h[0]}</summary><p>${h[1]}</p></details>`).join('')}</div></section></div></main>`;
}
function startPage() {
  return `<div class="start"><form class="card" data-f="start"><img src="icon-192.png" alt="شعار أمبير"><div style="text-align:center"><h1>أمبير لإدارة المولدات</h1><small>جباية وديون ومصاريف مولدتك بمكان واحد</small></div>${fld('gen', 'اسم المولدة', '')}${fld('owner', 'اسمك', '')}${fld('phone', 'رقم الهاتف (اختياري)', '', 'inputmode="tel"')}<div class="g2">${fld('gold', 'سعر الأمبير الذهبي', '', NUM)}${fld('norm', 'سعر الأمبير العادي', '', NUM)}</div>${fld('cap', 'سعة المولدة (أمبير)', '500', NUM)}<button class="btn gold">ابدأ بمولدتي</button>${btn('demo', 'جرّب ببيانات وهمية', 'o')}${btn('restore', 'عندي نسخة احتياطية', 'o', 'up')}</form></div>`;
}
let prev = '';
function render() {
  if (!S) { app.className = ''; app.innerHTML = startPage(); return; }
  app.className = 'on';
  const k = V.tab + V.cust + V.m, y = scrollY;
  app.innerHTML = (V.cust ? custPage() : { home, mgr, wal: walPage, set: setPage, help: helpPage }[V.tab]()) +
    `<nav aria-label="الأقسام">${NAV.map(n => `<button type="button" class="${n[0] === 'scan' ? 'scan' : V.tab === n[0] && !V.cust ? 'on' : ''}" data-a="${n[0] === 'scan' ? 'scan' : 'go:' + n[0]}" ${n[0] === 'scan' ? 'aria-label="مسح رمز QR"' : ''}>${ic(n[2])}<span class="${n[0] === 'scan' ? 'wide' : ''}">${n[1]}${n[0] === 'scan' ? ' رمز QR' : ''}</span></button>`).join('')}</nav>`;
  scrollTo(0, k === prev ? y : 0); prev = k;
}
const go = (tab, c) => { const h = c ? '#c-' + c : '#' + tab; if (location.hash === h) route(); else location.hash = h; };
function route() {
  const h = location.hash.slice(1); V.cust = 0; stopCam(); if (dlg.open) dlg.close();
  if (/^c-\d+$/.test(h)) { V.tab = 'home'; V.cust = +h.slice(2); }
  else { V.tab = ['home', 'mgr', 'wal', 'set', 'help'].includes(h) ? h : 'home'; }
  if (S && ['mgr', 'wal', 'set'].includes(V.tab) && S.set.pin && !unlocked) { const t = V.tab; V.tab = 'home'; history.replaceState(null, '', '#home'); render(); A.go(t); return; }
  render();
}
addEventListener('hashchange', route);

/* ===== الطباعة والملفات ===== */
function doPrint(h) { $('#print').innerHTML = h; setTimeout(() => print(), 60); }
function file(name, data, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); }
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'] || qrcode.stringToBytes;
const qrSvg = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); };
const qrCard = c => `<div>${qrSvg(c.uid)}<br><b>جوزة ${esc(c.br)}</b><br>${esc(c.name)}<br><small>${esc(S.set.gen)}</small></div>`;
const rows = () => S.cust.filter(c => c.st !== 'E' || H.bill(S, c).rem !== 0).sort((a, b) => a.br.localeCompare(b.br, 'ar', { numeric: true })).map(c => { const b = H.bill(S, c); return [c.br, c.name, latin(c.phone), b.plan ? b.plan.name : '', c.amps, b.charge - b.disc, c.fines, c.prev, c.paid, b.rem, ST[b.state]]; });
const COLS = ['الجوزة', 'الاسم', 'الهاتف', 'النوع', 'الأمبير', 'مبلغ الشهر', 'غرامات', 'الدين السابق', 'المدفوع', 'المتبقي', 'الحالة'];
async function unzip(buf) {   // قراءة ملف Excel بلا مكتبة خارجية
  const d = new DataView(buf), u = new Uint8Array(buf), out = {}; let e = buf.byteLength - 22;
  while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('bad'); let p = d.getUint32(e + 16, true);
  for (let i = d.getUint16(e + 10, true); i-- > 0;) {
    const m = d.getUint16(p + 10, true), z = d.getUint32(p + 20, true), full = d.getUint32(p + 24, true), nl = d.getUint16(p + 28, true), o = d.getUint32(p + 42, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    if (!/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(name)) continue; if (full > 3e7) throw new Error('big');
    const s = o + 30 + d.getUint16(o + 26, true) + d.getUint16(o + 28, true), raw = u.subarray(s, s + z);
    out[name] = m === 0 ? new TextDecoder().decode(raw) : await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  return out;
}
async function readSheet(f) {
  const buf = await f.arrayBuffer(), u = new Uint8Array(buf);
  if (u[0] === 0x50 && u[1] === 0x4b) {
    const z = await unzip(buf), X = t => new DOMParser().parseFromString(t || '<a/>', 'text/xml'), txt = n => [...n.getElementsByTagName('t')].map(t => t.textContent).join('');
    const ss = [...X(z['xl/sharedStrings.xml']).getElementsByTagName('si')].map(txt), k = Object.keys(z).filter(n => n.includes('sheet') && n.includes('worksheets')).sort((a, b) => a.length - b.length || (a < b ? -1 : 1))[0];
    return [...X(z[k]).getElementsByTagName('row')].map(r => { const o = []; for (const c of r.getElementsByTagName('c')) { let i = 0; for (const ch of (c.getAttribute('r') || 'A').replace(/\d/g, '')) i = i * 26 + ch.charCodeAt(0) - 64; const v = c.getElementsByTagName('v')[0], t = c.getAttribute('t'); o[i - 1] = t === 's' ? ss[+v.textContent] || '' : t === 'inlineStr' ? txt(c) : v ? v.textContent : ''; } return Array.from(o, x => x || ''); });
  }
  let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('windows-1256').decode(buf); }
  return csvRows(t);
}
function csvRows(t) {
  t = t.replace(/^\ufeff/, ''); const l1 = t.split('\n')[0], sep = ['\t', ';', ','].sort((a, b) => l1.split(b).length - l1.split(a).length)[0], R = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const h = t[i]; if (q) { if (h === '"') { if (t[i + 1] === '"') { c += h; i++; } else q = false; } else c += h; } else if (h === '"' && !c) q = true; else if (h === sep) { r.push(c); c = ''; } else if (h === '\n') { r.push(c.replace(/\r$/, '')); R.push(r); r = []; c = ''; } else c += h; }
  if (c || r.length) { r.push(c); R.push(r); } return R;
}
const KEY = [['name', /اسم|الاسم|name/i], ['phone', /هاتف|موبايل|phone/i], ['br', /جوز|breaker|رقم الخط/i], ['amps', /أمبير|امبير|amp/i], ['plan', /نوع|plan/i], ['prev', /دين|متبقي|debt/i], ['addr', /عنوان|فرع|address/i]];
function plan2cust(R) {
  R = R.filter(r => r.some(x => String(x).trim())); if (!R.length) return [];
  const h = R[0].map(String), m = {}; KEY.forEach(([k, re]) => { const i = h.findIndex((x, j) => re.test(x) && !Object.values(m).includes(j)); if (i >= 0) m[k] = i; });
  if (m.name == null) { m.name = 0; m.phone = 1; m.br = 2; m.amps = 3; m.plan = 4; m.prev = 5; } else R = R.slice(1);
  const g = (r, k) => m[k] == null ? '' : String(r[m[k]] == null ? '' : r[m[k]]).trim();
  return R.map(r => { const pn = norm(g(r, 'plan')), p = S.plans.find(x => pn && norm(x.name) === pn) || S.plans.find(x => pn && (norm(x.name).includes(pn) || pn.includes(norm(x.name)))) || S.plans[0]; return { name: g(r, 'name'), phone: latin(g(r, 'phone')).replace(/^(7\d{9})$/, '0$1'), br: latin(g(r, 'br')), amps: num(g(r, 'amps')), plan: p.id, prev: num(g(r, 'prev')) || 0, addr: g(r, 'addr') }; }).filter(c => c.name);
}

/* ===== الكاميرا ===== */
function stopCam() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
function found(code) {
  const k = latin(code).trim(); const c = S.cust.find(x => x.uid === k) || S.cust.find(x => x.br === k && x.st !== 'E');
  if (!c) { toast('لم يُعثر على زبون مطابق للرمز: ' + k.slice(0, 40), { bad: 1 }); return false; } shut(); go('home', c.id); return true;
}

/* ===== الأوامر ===== */
const LOCKED = ['price', 'del', 'undoask', 'undo', 'plan', 'worker', 'partner', 'adv', 'sal', 'sp', 'unwal', 'month', 'restore', 'wipe', 'import', 'csv', 'backup', 'unclose', 'pin', 'unpin', 'rate', 'fuel', 'oil'];
const FREE1 = { undo: 1 };   // التراجع الفوري بعد الدفع مسموح للجابي
function custForm(c, quick) {
  const D = H.dim(S.month), d = H.dayIn(S, now()), nb = String(Math.max(100, ...S.cust.map(x => /^\d{1,6}$/.test(x.br) ? +x.br : 0)) + 1), pl = (c || {}).plan || (S.plans[0] || {}).id;
  if (!S.plans.length) return toast('أضف نوع اشتراك أولاً من لوحة المدير', { bad: 1 });
  open(c ? 'تعديل بيانات الزبون' : quick ? 'إدخال سريع متتالٍ' : 'إضافة مشترك جديد', `${sel('plan', 'نوع الاشتراك', S.plans.map(p => [p.id, p.name + ' (' + nf(p.price) + ')']), pl)}${fld('name', 'اسم الزبون *', c ? c.name : '', 'autofocus')}<div class="g2">${fld('br', 'رقم الجوزة *', c ? c.br : nb)}${fld('amps', 'الأمبيرات *', c ? c.amps : 5, NUM)}</div>${fld('phone', 'رقم الهاتف', c ? c.phone : '', 'inputmode="tel"')}${quick ? '' : fld('addr', 'العنوان / الفرع / رقم الدار', c ? c.addr : '')}
  ${c ? '' : fld('prev', 'دين قديم (اختياري)', '', NUM)}${c || quick ? '' : `${sel('mode', 'حساب هذا الشهر', [['full', 'شهر كامل (' + D + ' يوم)'], ['from', 'من يوم الاشتراك لنهاية الشهر']], 'full')}<div id="dayb" hidden>${fld('day', 'يوم الاشتراك (1 إلى ' + D + ')', d, NUM)}</div>`}
  ${quick ? '' : `<label class="fl">ملاحظات<textarea name="notes" style="min-height:80px">${esc(c ? c.notes : '')}</textarea></label>`}${c ? '' : '<div class="sum"><span>مبلغ هذا الشهر</span><b id="calc"></b></div>'}`, async (v, f) => {
    const o = { name: v.name, br: latin(v.br), amps: num(v.amps), plan: +v.plan, phone: latin(v.phone), notes: quick ? '' : v.notes };
    if (!quick) o.addr = v.addr;
    if (!c) { o.prev = num(v.prev); if (!(o.prev >= 0)) return toast('الدين القديم غير صحيح', { bad: 1 }); if (v.mode === 'from') { o.from = num(v.day); if (!(Number.isInteger(o.from) && o.from >= 1 && o.from <= D)) return toast('يوم الاشتراك غير صحيح', { bad: 1 }); } }
    const same = o.phone && S.cust.find(x => x.phone === o.phone && x !== c && x.st !== 'E');
    if (same && !await sure('الهاتف مسجل باسم: ' + esc(same.name) + '. تكمل؟', 'نعم، أكمل', '')) return;
    const r = act(() => c ? H.editCust(S, c.id, o, now()) : H.addCust(S, o, now()), c ? 'تم حفظ التعديلات' : 'تم حفظ الزبون ' + o.name); if (!r) return;
    if (quick) { f.elements.name.value = ''; f.elements.phone.value = ''; f.elements.prev.value = ''; f.elements.br.value = /^\d+$/.test(o.br) ? +o.br + 1 : ''; f.elements.name.focus(); f.oninput(); } else shut();
  }, c ? 'حفظ' : quick ? 'حفظ والتالي' : 'حفظ الزبون');
  if (!c) { const f = dlg.firstChild; f.oninput = () => { const v = vals(f), m = v.mode === 'from'; if ($('#dayb')) $('#dayb').hidden = !m; const b = H.bill(S, { plan: +v.plan, amps: num(v.amps) || 0, from: m ? num(v.day) || 1 : 1, used: 0, st: 'A', prev: 0, paid: 0, fines: 0, disc: 0, special: null, free: false, over: 0 }); $('#calc').textContent = cash(b.charge) + (b.days < b.D ? ' (' + b.days + ' يوم)' : ''); }; f.oninput(); }
}
const A = {
  shut, demo() { S = H.demo(now()); save(); go('home'); }, menu() { open('القائمة', NAV.filter(n => n[0] !== 'scan').map(n => btn('go:' + n[0], n[1], 'o w', n[2])).join('') + btn('go:help', 'المساعدة', 'o w', 'help') + btn('backup', 'نسخة احتياطية الآن', 'o w', 'save') + btn('stmt', 'كشف جباية الشهر (طباعة)', 'o w', 'print')); },
  go(t) { if (['mgr', 'wal', 'set'].includes(t) && !gate(() => A.go(t))) return; shut(); go(t); },
  c(id) { go('home', id); }, f(k) { V.f = k; shown = 60; if (V.tab !== 'home') return go('home'); $('#list').innerHTML = listHtml(); if (innerWidth < 1000) $('#q').scrollIntoView({ block: 'start', behavior: 'smooth' }); }, more() { shown += 100; $('#list').innerHTML = listHtml(); },
  m(k) { V.m = k; render(); }, w(k) { V.w = k; render(); }, usd() { act(() => { S.set.usd = !S.set.usd; }); }, who(id) { act(() => { S.set.worker = +id; }); },
  pw(k) { act(() => { S.set.power = k; H.log(S, now(), 'حالة المولدة', PW.find(p => p[0] === k)[1]); }, 'حالة المولدة الآن: ' + PW.find(p => p[0] === k)[1]); },
  add() { open('إضافة مشتركين', btn('new', 'إضافة زبون جديد', 'w', 'plus') + btn('quick', 'إدخال سريع متتالٍ (جوزة تلقائية)', 'gold w', 'bolt') + btn('import', 'استيراد من ملف Excel / CSV', 'o w', 'up')); },
  new() { custForm(); }, quick() { custForm(null, 1); }, edit(id) { custForm(cust(id)); },
  pay(id) {
    const c = cust(id), b = H.bill(S, c), r = Math.max(0, b.rem);
    open('تسجيل الدفع', `<div class="sum"><span>${esc(c.name)} — جوزة ${esc(c.br)}</span><b class="r">${nf(r)} د.ع</b></div>${fld('amt', 'المبلغ المدفوع (دينار)', r || '', NUM + ' autofocus')}<div class="chips wrap">${[1, .5].filter(() => r > 0).map(k => chip('amt:' + H.r500(r * k), k === 1 ? 'المبلغ كاملاً' : 'النصف')).join('')}</div>${fld('note', 'ملاحظة (اختياري)', '')}<p id="after"></p>`, async v => {
      const a = num(v.amt); let cr = false;
      if (a > b.rem) { cr = await sure('المبلغ أكثر من المتبقي بـ ' + nf(a - r) + ' د.ع. نحسب الزائد رصيداً للشهر القادم؟', 'نعم، رصيد له', 'green'); if (!cr) return; }
      const t = act(() => H.pay(S, c.id, a, now(), v.note, cr)); if (t) { shut(); toast('تم تسديد ' + nf(t.amt) + ' د.ع من ' + c.name, { undo: t.id, receipt: t.id }); }
    }, 'تسجيل الدفع');
    const f = dlg.firstChild; f.oninput = () => { const a = num(vals(f).amt), l = b.rem - a; $('#after').textContent = a > 0 ? l > 0 ? 'يبقى عليه ' + nf(l) + ' د.ع' : l < 0 ? 'يصير له رصيد ' + nf(-l) + ' د.ع' : 'واصل بالكامل' : ''; }; f.oninput(); f.elements.amt.select();
  },
  amt(n) { const f = dlg.firstChild; f.elements.amt.value = n; f.oninput(); },
  undo(id) { act(() => H.undo(S, +id, now()), 'تم التراجع عن الحركة'); }, async undoask(id) { const t = S.tx.find(x => x.id === +id); if (await sure('تراجع عن ' + (t.no ? 'وصل #' + t.no : 'المخالفة') + ' بمبلغ ' + nf(t.amt) + ' د.ع؟', 'نعم، تراجع')) A.undo(id); },
  receipt(id) { const t = S.tx.find(x => x.id === +id), c = cust(t.cid), x = receiptText(t); open('وصل #' + t.no, `<pre>${esc(x)}</pre>${c && waNum(c.phone) ? `<a class="btn green" target="_blank" rel="noopener" href="${esc(wa(c.phone, x))}">${ic('send')}إرسال بالواتساب</a>` : '<small>لا يوجد رقم هاتف صحيح لإرسال الوصل</small>'}<div class="g2">${btn('prc:' + id, 'طباعة', 'o', 'print')}${btn('copy', 'نسخ', 'o')}</div>`); },
  prc(id) { doPrint(`<div class="rc">${esc(receiptText(S.tx.find(x => x.id === +id)))}</div>`); }, async copy() { try { await navigator.clipboard.writeText(dlg.querySelector('pre').textContent); toast('تم النسخ'); } catch (e) { toast('تعذر النسخ', { bad: 1 }); } },
  msg(id) { bulk([+id]); }, bulk() { bulk(S.cust.map(c => [c, H.bill(S, c)]).filter(x => x[1].rem > 0).sort((a, b) => b[1].rem - a[1].rem).map(x => x[0].id)); },
  fine(id) { open('تسجيل مخالفة', fld('why', 'وصف المخالفة', 'سحب زائد عن الأمبيرات المتفق عليها') + fld('amt', 'الغرامة (دينار)', '', NUM), v => { if (act(() => H.fine(S, +id, num(v.amt), v.why, now()), 'تم تسجيل المخالفة')) shut(); }, 'تسجيل'); },
  price(id) { const c = cust(id); open('سعر خاص / خصم / إعفاء', fld('special', 'سعر أمبير خاص (اتركه فارغاً للسعر العادي)', c.special == null ? '' : c.special, NUM) + fld('disc', 'خصم ثابت من اشتراك كل شهر (د.ع)', c.disc || '', NUM) + ck('free', 'اشتراك مجاني (إعفاء)', c.free), v => { const s = v.special === '' ? null : num(v.special), d = num(v.disc); if ((s !== null && !(s >= 0)) || !(d >= 0)) return toast('اكتب أرقاماً صحيحة', { bad: 1 }); if (act(() => H.editCust(S, +id, { special: s, disc: d, free: !!v.free }, now()), 'تم تحديث تسعير الزبون')) shut(); }); },
  async st(x) { const k = x[0], c = cust(x.slice(2)); if (k !== 'A' && !await sure((k === 'P' ? 'إيقاف مؤقت' : 'إنهاء اشتراك') + ' ' + esc(c.name) + '؟ تُحسب الأيام المستعملة فقط، ويبقى دينه محفوظاً.', 'تأكيد')) return; act(() => H.status(S, c.id, k, now()), 'تم تحديث حالة الاشتراك'); },
  async del(id) { const c = cust(id), r = H.bill(S, c).rem; if (await sure('حذف ' + esc(c.name) + ' نهائياً؟' + (r > 0 ? ' عليه دين ' + nf(r) + ' د.ع وسيختفي من الحساب.' : '') + ' لا يمكن التراجع.', 'حذف نهائي')) { act(() => H.delCust(S, +id, now()), 'تم حذف الزبون'); go('home'); } },
  qr(id) { const c = cust(id); open('رمز QR للزبون', `<div class="qr">${qrSvg(c.uid)}</div><p style="text-align:center"><b>${esc(c.name)}</b><br>جوزة ${esc(c.br)}</p><small>يُطبع ويُلصق تحت الجوزة، ويفتح حساب الزبون عند مسحه.</small>${btn('pq:' + id, 'طباعة', 'w', 'print')}`); },
  pq(id) { doPrint(`<div class="qs">${qrCard(cust(id))}</div>`); }, qrs() { doPrint(`<div class="qs">${S.cust.filter(c => c.st !== 'E').sort((a, b) => a.br.localeCompare(b.br, 'ar', { numeric: true })).map(qrCard).join('')}</div>`); },
  stmt() { shut(); const T = H.totals(S); doPrint(`<h2>${esc(S.set.gen)} — كشف جباية ${mName(S.month)}</h2><p>المتوقع: ${nf(T.due)} • المحصّل: ${nf(T.paid)} • المتبقي: ${nf(T.rem)} د.ع • ${dt(now())}</p><table><thead><tr>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows().map(r => `<tr>${r.map(x => `<td>${typeof x === 'number' ? nf(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); },
  csv() { const q = x => typeof x === 'number' ? x : '"' + (/^[=+\-@\t]/.test(x) ? "'" : '') + String(x).replace(/"/g, '""') + '"'; file('ampere-' + S.month + '.csv', '\ufeff' + [COLS].concat(rows()).map(r => r.map(q).join(',')).join('\r\n'), 'text/csv'); toast('تم تجهيز الكشف'); },
  async backup() {
    shut(); const old = S.set.backupAt; act(() => { S.set.backupAt = +now(); }); const n = 'ampere-' + dt(now()).replace(/\//g, '-') + '.json', f = new File([JSON.stringify(S)], n, { type: 'application/json' });
    try { if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: n }); return toast('تمت مشاركة النسخة'); } } catch (e) { if (e.name === 'AbortError') { act(() => { S.set.backupAt = old; }); return toast('لم تُحفظ النسخة', { bad: 1 }); } }
    file(n, f, f.type); toast('تم تنزيل النسخة. احفظها على Google Drive');
  },
  restore() { pick('.json,application/json', async f => { let n; try { n = H.clean(JSON.parse(await f.text()), now()); } catch (e) { return toast(e instanceof SyntaxError ? 'تعذرت قراءة ملف النسخة الاحتياطية' : e.message, { bad: 1 }); } if (S && !await sure('استعادة نسخة «' + esc(n.set.gen) + '» وفيها ' + n.cust.length + ' زبون؟ ستحل محل البيانات الحالية.', 'استعادة')) return; if (last) await put('before', last); S = n; unlocked = false; save(); go('home'); render(); toast('تمت استعادة ' + n.cust.length + ' زبون'); }); },
  async wipe() { if (!await sure(S.demo ? 'مسح البيانات التجريبية والبدء بمولدتك؟' : 'مسح كل الزبائن والحركات نهائياً؟ خذ نسخة احتياطية أولاً.', 'مسح الكل')) return; if (!S.demo && !await sure('متأكد؟ لا يمكن التراجع عن المسح.', 'نعم، امسح')) return; S = null; last = ''; unlocked = false; await chain; await kv('readwrite', s => s.clear()); if (chan) chan.postMessage(1); history.replaceState(null, '', location.pathname); render(); },
  async unclose() { const j = await get('closed'); if (!j) return toast('لا يوجد إغلاق سابق محفوظ', { bad: 1 }); const o = JSON.parse(j); if (await sure('الرجوع إلى ' + mName(o.month) + ' كما كان قبل إغلاقه؟ كل ما سُجّل بعد الإغلاق سيضيع.', 'رجوع')) { S = o; save(); await kv('readwrite', s => s.delete('closed')); render(); toast('رجعت البيانات إلى ما قبل الإغلاق'); } },
  import() { open('استيراد زبائن', `<p>الأعمدة: الاسم، الهاتف، الجوزة، الأمبير، النوع، الدين، العنوان. الصف الأول عناوين.</p>${btn('impf', 'اختر ملف Excel أو CSV', 'w', 'up')}<label class="fl">أو الصق الجدول من Excel هنا<textarea name="t"></textarea></label>`, v => preview(csvRows(v.t)), 'معاينة'); },
  impf() { pick('.csv,.xlsx,.txt', async f => { try { preview(await readSheet(f)); } catch (e) { toast('تعذرت قراءة الملف — تأكد من تنسيق Excel أو CSV', { bad: 1 }); } }); },
  month() {
    const n = now(), T = H.totals(S); if (!H.canClose(S, n)) return toast('إغلاق ' + mName(S.month) + ' يفتح آخر 5 أيام من الشهر', { bad: 1 });
    open('إغلاق ' + mName(S.month), `<div class="sum"><span>المحصّل</span><b class="g">${nf(T.col)}</b></div><div class="sum"><span>صافي الربح</span><b>${nf(T.net)}</b></div><div class="sum"><span>ديون تترحل</span><b class="r">${nf(T.rem)}</b></div><h3>أسعار ${mName(H.nextMk(S.month))}</h3>${S.plans.map(p => fld('p' + p.id, 'سعر الأمبير ' + esc(p.name), p.price, NUM)).join('')}<div class="g2">${fld('gov', 'كاز حكومي', S.set.gov, NUM)}${fld('market', 'كاز السوق', S.set.market, NUM)}</div><small>إذا احتجت الرجوع: الإعدادات ثم «الرجوع لما قبل آخر إغلاق شهر».</small>`, async v => {
      const P = S.plans.map(p => [p.id, num(v['p' + p.id])]); if (P.some(p => !(p[1] > 0)) || !(num(v.gov) >= 0) || !(num(v.market) >= 0)) return toast('اكتب أسعاراً صحيحة', { bad: 1 });
      if (!await sure('إغلاق ' + mName(S.month) + ' وترحيل الديون؟', 'إغلاق الشهر', 'gold')) return;
      try { await put('closed', JSON.stringify(S)); } catch (e) { return toast('تعذر حفظ نقطة رجوع، لم يُغلق الشهر', { bad: 1 }); }
      if (act(() => { H.close(S, now()); P.forEach(p => { S.plans.find(x => x.id === p[0]).price = p[1]; }); S.set.gov = num(v.gov); S.set.market = num(v.market); }, 'تم إغلاق الشهر وترحيل الديون')) shut();
    }, 'إغلاق الشهر');
  },
  plan(id) { const p = S.plans.find(x => x.id === +id) || { name: '', hours: '', price: '' }; open(+id ? 'تعديل نوع الاشتراك' : 'نوع اشتراك جديد', fld('name', 'اسم النوع (ذهبي/عادي/ليلي)', p.name) + fld('hours', 'ساعات التشغيل', p.hours) + fld('price', 'سعر الأمبير (د.ع)', p.price, NUM) + ck('gold', 'تمييز باللون الذهبي', p.gold) + (+id ? '<small>تغيير السعر يغيّر حساب هذا الشهر لكل مشتركي هذا النوع.</small>' + btn('delplan:' + id, 'حذف النوع', 'o r') : ''), v => { const o = { name: v.name, hours: v.hours, price: num(v.price), gold: !!v.gold }; if (!o.name || !(o.price > 0)) return toast('اكتب الاسم والسعر', { bad: 1 }); if (act(() => { +id ? Object.assign(p, o) : S.plans.push(Object.assign({ id: H.id(S) }, o)); H.log(S, now(), 'تحديث نوع اشتراك', o.name, o.price); }, 'تم حفظ نوع الاشتراك')) shut(); }); },
  delplan(id) { if (S.cust.some(c => c.plan === +id)) return toast('لا يمكن الحذف: عليه مشتركون', { bad: 1 }); act(() => { S.plans = S.plans.filter(p => p.id !== +id); }, 'تم الحذف'); shut(); },
  worker(id) { const w = S.workers.find(x => x.id === +id) || { name: '', role: 'جابي', phone: '', salary: '', start: '' }; open(+id ? 'تعديل بيانات العامل' : 'إضافة عامل جديد', fld('name', 'الاسم', w.name) + fld('role', 'الوظيفة', w.role) + fld('phone', 'الهاتف', w.phone, 'inputmode="tel"') + fld('salary', 'الراتب الشهري (د.ع)', w.salary, NUM) + fld('start', 'تاريخ المباشرة', w.start, 'type="date"') + (+id ? btn('delworker:' + id, 'حذف العامل', 'o r') : ''), v => { const o = { name: v.name, role: v.role, phone: latin(v.phone), salary: num(v.salary), start: v.start }; if (!o.name || !(o.salary >= 0)) return toast('اكتب الاسم والراتب', { bad: 1 }); if (act(() => { +id ? Object.assign(w, o) : S.workers.push(Object.assign({ id: H.id(S) }, o)); }, 'تم حفظ بيانات العامل')) shut(); }); },
  async delworker(id) { const a = H.openAdv(S, +id); if (await sure('حذف العامل؟' + (a ? ' عليه سلف ' + nf(a) + ' د.ع.' : ''), 'حذف')) { act(() => { S.workers = S.workers.filter(w => w.id !== +id); if (S.set.worker === +id) S.set.worker = 0; }, 'تم الحذف'); shut(); } },
  adv(id) { open('تسجيل سلفة', fld('amt', 'مبلغ السلفة (د.ع)', '', NUM + ' autofocus') + '<small>تنخصم من القاصة الآن ومن راتبه لاحقاً.</small>', v => { if (act(() => H.advance(S, +id, num(v.amt), now()), 'تم تسجيل السلفة')) shut(); }, 'تسجيل'); },
  async sal(id) { const w = S.workers.find(x => x.id === +id), n = Math.max(0, w.salary - H.openAdv(S, w.id)); if (await sure('دفع راتب ' + esc(w.name) + ': ' + nf(n) + ' د.ع بعد خصم السلف؟', 'دفع الراتب', 'gold')) act(() => H.salary(S, +id, now()), 'تم دفع راتب ' + w.name); },
  partner(id) { const p = S.partners.find(x => x.id === +id) || { name: '', pct: '' }; open(+id ? 'تعديل الشريك' : 'إضافة شريك', fld('name', 'اسم الشريك', p.name) + fld('pct', 'النسبة المئوية (%)', p.pct, DEC) + (+id ? btn('delpartner:' + id, 'حذف الشريك', 'o r') : ''), v => { const x = num(v.pct), s = S.partners.filter(q => q !== p).reduce((n, q) => n + q.pct, 0); if (!v.name || !(x > 0)) return toast('اكتب الاسم والنسبة', { bad: 1 }); if (s + x > 100) return toast('مجموع النسب يتجاوز 100%، المتاح ' + (100 - s) + '%', { bad: 1 }); if (act(() => { +id ? Object.assign(p, { name: v.name, pct: x }) : S.partners.push({ id: H.id(S), name: v.name, pct: x }); }, 'تم حفظ الشريك')) shut(); }); },
  async delpartner(id) { if (await sure('حذف الشريك؟', 'حذف')) { act(() => { S.partners = S.partners.filter(p => p.id !== +id); }, 'تم الحذف'); shut(); } },
  sp(k) {
    const T = { IN: 'إيداع في القاصة', OUT: 'سحب من القاصة', GAS: 'تسجيل مصروف گاز', MAINT: 'تسجيل مصروف صيانة', OTHER: 'تسجيل مصروف آخر' }[k], s = S.set;
    open(T, (k === 'GAS' ? `${fld('l', 'عدد اللترات (يحسب السعر تلقائياً)', '', NUM)}${sel('src', 'النوع', [['gov', 'كاز حكومي (' + nf(s.gov) + ')'], ['market', 'كاز السوق (' + nf(s.market) + ')']], 'gov')}` : '') + fld('amt', 'المبلغ (دينار)', '', NUM) + fld('why', 'السبب / التفاصيل', k === 'GAS' ? 'تجهيز گاز' : '') + (k === 'OUT' ? '<small>السحب لا يُحسب مصروفاً ولا ينقص الربح. المصاريف سجلها من أزرارها.</small>' : ''), v => { const l = num(v.l); if (l !== l || l < 0) return toast('عدد اللترات غير صحيح', { bad: 1 }); if (act(() => { const w = H.spend(S, k, num(v.amt), v.why || WT[k], now(), l); if (k !== 'IN') H.log(S, now(), WT[k], v.why, w.amt); }, 'تم تسجيل الحركة')) shut(); }, 'تسجيل');
    if (k === 'GAS') { const f = dlg.firstChild; f.oninput = e => { if (e.target.name === 'amt' || e.target.name === 'why') return; const v = vals(f), a = num(v.l) * s[v.src]; if (a > 0) f.elements.amt.value = a; }; }
  },
  async unwal(id) { const w = S.wal.find(x => x.id === +id); if (await sure('تراجع عن «' + esc(w.why) + '» بمبلغ ' + nf(w.amt) + ' د.ع؟', 'تراجع')) act(() => H.undoWal(S, +id, now()), 'تم التراجع'); },
  rate() { open('سعر الصرف', fld('r', 'سعر الدولار الواحد (دينار)', S.set.rate, DEC) + btn('net', 'جلب السعر العالمي من الإنترنت', 'o w') + '<small>السعر من الإنترنت تقريبي وقد يختلف عن السوق والبنك المركزي، ويمكنك كتابة السعر بيدك.</small>', v => { const r = num(v.r); if (!(r > 0)) return toast('اكتب سعراً صحيحاً', { bad: 1 }); if (act(() => { S.set.rate = r; S.set.rateAt = +now(); }, 'تم حفظ سعر الصرف')) shut(); }); },
  async net() { try { const j = await (await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(12000) })).json(), r = +j.rates.IQD; if (!(r > 0)) throw 0; dlg.querySelector('[name=r]').value = Math.round(r); toast('السعر ' + nf(r) + ' د.ع، اضغط حفظ لاعتماده'); } catch (e) { toast('تعذر جلب السعر، بقي السعر المحفوظ', { bad: 1 }); } },
  fuel() { go('set'); setTimeout(() => { const f = $('#fuel'); if (f) f.scrollIntoView(); }, 80); }, oil() { act(() => { S.set.oilAt = +now(); H.log(S, now(), 'تبديل الدهن'); }, 'تم تصفير عداد تبديل الدهن'); },
  pin() { open('رمز المدير', fld('a', 'الرمز الجديد (4 أرقام أو أكثر)', '', 'type="password" inputmode="numeric" autofocus') + fld('b', 'أعد كتابة الرمز', '', 'type="password" inputmode="numeric"'), async v => { if (latin(v.a).length < 4) return toast('الرمز 4 أرقام أو أكثر', { bad: 1 }); if (v.a !== v.b) return toast('الرمزان غير متطابقين', { bad: 1 }); const k = 'REC-' + [...crypto.getRandomValues(new Uint8Array(8))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x & 31]).join(''); try { const p = await hash(latin(v.a).toUpperCase()), r = await hash(k); if (act(() => { S.set.pin = p; S.set.rec = r; }, 'تم حفظ رمز المدير')) { unlocked = true; open('احفظ رمز الطوارئ', `<p>إذا نسيت الرمز، تفتح التطبيق بهذا الرمز. يظهر مرة واحدة فقط:</p><pre style="font-size:22px;text-align:center" dir="ltr">${k}</pre>${btn('copy', 'نسخ', 'o w')}${btn('shut', 'حفظته، متابعة', 'w')}`); } } catch (e) { toast(e.message, { bad: 1 }); } }); },
  lock() { unlocked = false; go('home'); toast('تم القفل'); }, async unpin() { if (await sure('إلغاء رمز المدير؟ يصير كل من يفتح الجهاز يشوف الأرباح.', 'إلغاء الرمز')) act(() => { S.set.pin = S.set.rec = ''; }, 'تم إلغاء الرمز'); },
  async scan() {
    const can = 'BarcodeDetector' in self && navigator.mediaDevices;
    open('مسح رمز QR', (can ? '<video id="cam" playsinline muted></video><small id="cs">وجّه الكاميرا نحو البطاقة تحت الجوزة</small>' : '<small>هذا المتصفح لا يقرأ الرموز بالكاميرا. اكتب رقم الجوزة.</small>') + fld('k', 'رقم الجوزة أو رمز الزبون', '', can ? '' : 'autofocus'), v => { if (v.k) found(v.k); }, 'فتح حساب الزبون');
    if (!can) return;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }), v = $('#cam'); if (!v || !dlg.open) return s.getTracks().forEach(t => t.stop());
      stream = s; v.srcObject = s; await v.play(); const D = new BarcodeDetector({ formats: ['qr_code'] });
      while (stream === s) { const r = await D.detect(v).catch(() => []); if (stream !== s) break; if (r[0] && found(r[0].rawValue)) break; await new Promise(z => setTimeout(z, r[0] ? 1500 : 250)); }
    } catch (e) { const n = $('#cs'); if (n) n.textContent = 'تعذر فتح الكاميرا. اسمح بها من المتصفح أو اكتب رقم الجوزة.'; }
  },
  mic() { const r = new webkitSpeechRecognition(); r.lang = 'ar-IQ'; r.onresult = e => { V.q = e.results[0][0].transcript.replace(/[.؟]$/, ''); $('#q').value = V.q; $('#list').innerHTML = listHtml(); }; r.onerror = () => toast('تعذر البحث الصوتي', { bad: 1 }); try { r.start(); toast('تحدث باسم الزبون...'); } catch (e) {} },
};
function pick(accept, f) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && f(i.files[0]); i.click(); }
function preview(R) {
  const l = plan2cust(R); if (!l.length) return toast('لم يُعثر على أسماء في الجدول', { bad: 1 });
  const seen = new Set(S.cust.filter(c => c.st !== 'E').map(c => c.br)), ok = [], bad = [];
  for (const c of l) { const w = !c.br ? 'بلا رقم جوزة' : seen.has(c.br) ? 'الجوزة مكررة' : !(Number.isInteger(c.amps) && c.amps > 0) ? 'الأمبير غير صحيح' : ''; if (w) bad.push(c.name + ': ' + w); else { seen.add(c.br); ok.push(c); } }
  open('معاينة الاستيراد', `<div class="sum"><span>جاهز للإدراج</span><b class="g">${ok.length}</b></div>${bad.length ? `<div class="sum"><span>لن يُدرج</span><b class="r">${bad.length}</b></div><small>${bad.slice(0, 15).map(esc).join('<br>')}</small>` : ''}<div>${ok.slice(0, 20).map(c => `<div class="line"><span class="f"><b>${esc(c.name)}</b><br><small>جوزة ${esc(c.br)} • ${c.amps} أمبير • ${esc(S.plans.find(p => p.id === c.plan).name)}</small></span><span class="num">${c.prev ? nf(c.prev) : ''}</span></div>`).join('')}</div>`, ok.length ? () => { if (act(() => ok.forEach(c => H.addCust(S, c, now())), 'تم استيراد ' + ok.length + ' زبون')) shut(); } : null, 'إدراج ' + ok.length + ' زبون');
}
function bulk(ids) {
  let i = 0, d = 2, k = 'debt'; const g = () => S.set.gen || 'المولدة';
  const X = { debt: ['تذكير دين', c => remind(c, d)], fix: ['عطل / صيانة', () => g() + ': أعزاءنا المشتركين، نعتذر عن إطفاء المولدة مؤقتاً لأعمال الصيانة. شكراً لتفهمكم.'], price: ['سعر جديد', () => g() + ': نود إعلامكم بتحديث تسعيرة الأمبير للشهر القادم: ' + S.plans.map(p => p.name + ' ' + nf(p.price) + ' د.ع').join('، ') + '.'] };
  let list = ids;
  const draw = () => {
    if (i >= list.length) { shut(); return toast('انتهت القائمة'); }
    const c = cust(list[i]), t = X[k][1](c), p = waNum(c.phone);
    open(ids.length > 1 ? `تبليغ بالتتابع (${i + 1} من ${list.length})` : 'رسالة للزبون', `<div class="chips wrap">${Object.keys(X).map(x => chip('bk:' + x, X[x][0], k === x)).join('')}</div>${k === 'debt' ? `<div class="chips wrap">${[[1, 'يوم'], [2, 'يومين'], [5, '5 أيام'], [0, 'بدون موعد']].map(x => chip('bd:' + x[0], x[1], d === x[0])).join('')}</div>` : ''}<b>${esc(c.name)} — جوزة ${esc(c.br)}</b><pre>${esc(t)}</pre>${p ? `<a class="btn green" id="wa" target="_blank" rel="noopener" href="${esc(wa(c.phone, t))}">${ic('send')}واتساب${ids.length > 1 ? ' والتالي' : ''}</a>` : '<p class="r">لا يوجد رقم هاتف صحيح لهذا الزبون</p>'}<div class="g2">${p ? `<a class="btn o" id="sms" href="sms:+${p}?body=${encodeURIComponent(t)}">رسالة SMS</a>` : ''}${btn('copy', 'نسخ', 'o')}${list.length > 1 ? btn('bn:1', 'تخطي للتالي', 'o') + btn('bn:-1', 'السابق', 'o', '', !i) : ''}</div>`);
    if ($('#wa') && ids.length > 1) $('#wa').onclick = () => setTimeout(() => { i++; draw(); }, 400);
  };
  A.bk = x => { k = x; if (ids.length > 1) { list = x === 'debt' ? ids : S.cust.filter(c => c.st === 'A').map(c => c.id); i = 0; } draw(); }; A.bd = x => { d = +x; draw(); }; A.bn = x => { i = Math.max(0, i + +x); draw(); };
  draw();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i), v = i < 0 ? undefined : b.dataset.a.slice(i + 1);
  if (S && LOCKED.includes(k) && !(FREE1[k] && b.closest('#toast')) && !gate(() => A[k](v, b))) return;
  A[k](v, b);
});
document.addEventListener('input', e => { if (e.target.id === 'q') { V.q = e.target.value; shown = 60; $('#list').innerHTML = listHtml(); } });
document.addEventListener('submit', e => {
  const k = e.target.dataset.f; if (!k) return; e.preventDefault(); const v = vals(e.target), N = x => { const n = num(x); if (!(n >= 0)) throw new Error('اكتب أرقاماً صحيحة'); return n; };
  if (k === 'start') {
    const g = num(v.gold), n = num(v.norm), cap = num(v.cap); if (!v.gen) return toast('اكتب اسم المولدة', { bad: 1 }); if (!(g > 0 || n > 0)) return toast('اكتب سعر أمبير واحد على الأقل', { bad: 1 }); if (!(cap > 0) || g !== g || n !== n) return toast('اكتب أرقاماً صحيحة', { bad: 1 });
    S = H.fresh(now()); Object.assign(S.set, { gen: v.gen, owner: v.owner, phone: latin(v.phone), cap });
    if (g > 0) S.plans.push({ id: H.id(S), name: 'ذهبي', hours: '24 ساعة', price: g, gold: true }); if (n > 0) S.plans.push({ id: H.id(S), name: 'عادي', hours: '12 ساعة', price: n, gold: false });
    save(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return go('home');
  }
  if (k === 'profile') act(() => { if (!v.gen) throw new Error('اكتب اسم المولدة'); Object.assign(S.set, { gen: v.gen, owner: v.owner, phone: latin(v.phone), addr: v.addr, cap: N(v.cap) }); }, 'تم حفظ الملف الشخصي');
  if (k === 'fuel') act(() => Object.assign(S.set, { gov: N(v.gov), market: N(v.market), stock: N(v.stock), stockAt: +now(), burn: N(v.burn), hours: Math.min(24, N(v.hours)), oilDays: N(v.oilDays) }), 'تم حفظ أسعار الكاز وإعدادات الصيانة');
  if (k === 'tpl') act(() => Object.assign(S.set, { tplR: v.tplR, tplP: v.tplP }), 'تم حفظ النصوص');
});
(async () => {
  try { const j = await get('state'); if (j) { last = j; S = JSON.parse(j); } } catch (e) { toast('المتصفح لا يسمح بالحفظ (ربما وضع التصفح الخفي)', { bad: 1 }); }
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
