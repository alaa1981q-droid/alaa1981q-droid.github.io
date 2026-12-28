'use strict';
// شاشات «أمبير» مطابقة للتطبيق الأصلي. الحساب بملف hisab.js والتفعيل بملف rukhsa.js
const VER = '1.0.0';
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg'), ask = $('#ask');
let S = null, last = '', shown = 60, undoT = 0, stream = null, drafts = [];
const open1 = { m: false, p: false };   // أقفال مفتوحة بهذه الجلسة
const V = { tab: 'home', cust: 0, q: '', f: 'all', m: 'sum', w: '30', wt: 'all', look: false, a: 'gen', nd: 2, adsK: 'TEXT', ge: 'L', chat: [], busy: false };

/* ===== أدوات ===== */
const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const latin = x => String(x).replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15).replace(/٫/g, '.');
const num = x => { const t = latin(x == null ? '' : x).replace(/[,٬،\s]/g, ''); return t === '' ? 0 : /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
const nf = n => (n < 0 ? '\u200e' : '') + Math.round(n).toLocaleString('en-US');
const cash = n => S.set.usd ? '\u200e$' + (n / S.set.rate).toLocaleString('en-US', { maximumFractionDigits: 1 }) : nf(n) + ' د.ع';
const MON = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const mName = mk => MON[+mk.slice(5) - 1] + ' ' + mk.slice(0, 4), mShort = mk => MON[+mk.slice(5) - 1].replace(' الأول', '1').replace(' الثاني', '2');
const p2 = n => String(n).padStart(2, '0');
const dt = t => { const d = new Date(t); return d.getFullYear() + '/' + p2(d.getMonth() + 1) + '/' + p2(d.getDate()); };
const dtt = t => { const d = new Date(t), h = d.getHours(); return dt(t) + ' - \u2066' + p2(h % 12 || 12) + ':' + p2(d.getMinutes()) + (h < 12 ? ' AM' : ' PM') + '\u2069'; };
const now = () => new Date(), st = () => R.state(+now());
const cust = id => S.cust.find(c => c.id === +id);
const ST = { PAID: 'مسدد', FREE: 'مجاني', PARTIAL: 'جزئي', OVERDUE: 'متأخر', UNPAID: 'متأخر', PAUSED: 'موقوف', ENDED: 'منتهي' };
const WT = { IN_SUB: 'إيداع', IN: 'إيداع', OUT: 'سحب', OUT_UNDO: 'سحب', GAS: 'گاز', MAINT: 'صيانة', SALARY: 'راتب', ADVANCE: 'سلفة', OTHER: 'مصروف آخر' };
const ic = (n, c) => `<svg class="i ${c || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const sq = (n, c) => `<span class="sq ${c || ''}">${ic(n, 's')}</span>`;
const btn = (a, t, cls, i, dis) => `<button type="button" class="btn ${cls || ''}" data-a="${a}" ${dis ? 'disabled' : ''}>${i ? ic(i, 's') : ''}<span>${t}</span></button>`;
const chip = (a, t, on, c) => `<button type="button" class="chip ${c || ''} ${on ? 'on' : ''}" data-a="${a}" aria-pressed="${!!on}">${t}</button>`;
const pl = (t, c, dot) => `<span class="pl ${c || ''}">${dot ? '<i></i>' : ''}${t}</span>`;
const fld = (n, t, v, o, i) => `<label class="fl">${i ? ic(i) : ''}<input name="${n}" value="${esc(v)}" placeholder=" " autocomplete="off" ${o || ''}><span>${t}</span></label>`;
const NUM = 'inputmode="numeric"', DEC = 'inputmode="decimal"', TEL = 'inputmode="tel"', PW = 'type="password"';
const ck = (n, t, on) => `<label class="ck"><input type="checkbox" name="${n}" ${on ? 'checked' : ''}><span>${t}</span></label>`;
const sw = (a, t, on, pre) => `<label class="sw"><span class="f">${t}</span>${pre || ''}<input type="checkbox" role="switch" ${on ? 'checked' : ''} data-sw="${a}"></label>`;
const sel = (n, t, l, v) => `<label class="fl"><select name="${n}">${l.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select><span>${t}</span></label>`;

/* ===== الحفظ بذاكرة المتصفح ===== */
const chan = 'BroadcastChannel' in self ? new BroadcastChannel('ampere') : null;
let dbp = null, chain = Promise.resolve();
const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('ampere', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const kv = (mode, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }));
const get = k => kv('readonly', s => s.get(k)), put = (k, v) => kv('readwrite', s => s.put(v, k));
const store = (k, v) => chain = chain.then(() => put(k, v)).then(() => { if (chan) chan.postMessage(k); }).catch(() => toast('تعذر حفظ البيانات على هذا الجهاز! خذ نسخة احتياطية الآن', { bad: 1 }));
const save = () => store('state', last = JSON.stringify(S)), saveP = () => { R.mirror(); return store('prefs', JSON.stringify(R.P)); };
if (chan) chan.onmessage = async e => {
  if (e.data === 'prefs') { await R.boot(JSON.parse(await get('prefs') || 'null'), now()); return dlg.open || render(); }
  const j = await get('state'); if (j && j !== last) { last = j; S = JSON.parse(j); render(); }
};
// كل تعديل يمر من هنا: القفل يمنع، والخطأ يرجّع كل شي مثل ما كان. o.ro = مسموح حتى بوضع القراءة فقط
function act(f, msg, o) {
  try { if (!(o && o.ro) && !st().on) throw Error(RO_MSG); const r = f(); save(); render(); if (msg) toast(msg, o); return r === undefined ? true : r; }
  catch (e) { if (last) S = JSON.parse(last); toast(e.message, { bad: 1 }); return false; }
}
// حدود الحساب: عدد المشتركين ومجموع الأمبيرات
function lim(amps, n) {
  const s = st(), A = S.cust.filter(c => c.st !== 'E'), t = A.reduce((x, c) => x + c.amps, 0);
  if (n && A.length + n > s.cust) throw Error('بلغت الحد الأقصى للمشتركين (' + s.cust + '). تواصل مع الإدارة لرفع الحد.');
  if (amps > 0 && t + amps > s.amps) throw Error('تجاوزت الحد الأقصى للأمبيرات (' + s.amps + 'A). تواصل مع الإدارة لرفع الحد.');
}
function toast(m, o) {
  o = o || {}; clearTimeout(undoT);
  const el = $('#toast');
  el.innerHTML = `<div class="${o.bad ? 'bad' : ''}"><span>${esc(m)}</span>${o.undo ? `<button type="button" data-a="undo:${o.undo}">تراجع</button>` : ''}${o.receipt ? `<button type="button" data-a="receipt:${o.receipt}">الوصل</button>` : ''}</div>`;
  if (el.showPopover) { el.setAttribute('popover', 'manual'); try { el.hidePopover(); } catch (e) {} el.showPopover(); }
  undoT = setTimeout(() => { el.innerHTML = ''; if (el.hidePopover) try { el.hidePopover(); } catch (e) {} }, o.undo ? 9000 : 4500);
}

/* ===== النوافذ ===== */
// o: ic أيقونة فوق، sheet ورقة من الأسفل، no نص زر الإغلاق (فارغ = بلا زر)، cls لون الزر
function open(t, body, onsubmit, okText, o) {
  o = o || {}; stopCam(); dlg.className = o.sheet ? 'sheet' : '';
  const no = o.no === undefined ? onsubmit ? 'إلغاء' : 'إغلاق' : o.no;
  dlg.innerHTML = `<form method="dialog" novalidate>${o.ic ? `<span class="ic ${o.icc || ''}">${ic(o.ic)}</span>` : ''}${t ? `<h2>${t}</h2>` : ''}${body}<div class="ac">${no ? btn('shut', no, 't') : ''}${onsubmit ? `<button class="btn ok ${o.cls || ''}">${okText || 'حفظ'}</button>` : ''}</div></form>`;
  dlg.firstChild.onsubmit = e => { e.preventDefault(); if (onsubmit) onsubmit(vals(dlg.firstChild), dlg.firstChild); };
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
const vals = f => { const o = Object.fromEntries(new FormData(f)); for (const k in o) if (typeof o[k] === 'string') o[k] = o[k].trim(); return o; };
const shut = () => { stopCam(); if (dlg.open) dlg.close(); };
dlg.addEventListener('close', () => stopCam());
dlg.addEventListener('click', e => { if (e.target === dlg && (dlg.className === 'side' || !dlg.querySelector('.ok'))) shut(); });
const sure = (t, ok, cls, h) => new Promise(res => {
  ask.innerHTML = `<div class="b">${h ? `<h2>${h}</h2>` : ''}<p>${t}</p><div class="ac"><button type="button" class="btn t">إلغاء</button><button type="button" class="btn ${cls == null ? 'red' : cls}" value="1">${ok}</button></div></div>`;
  ask.onclick = e => { const b = e.target.closest('button'); if (b) { ask.close(b.value ? 'y' : ''); } };
  ask.returnValue = ''; ask.onclose = () => res(ask.returnValue === 'y'); ask.showModal();
});

/* ===== الأقفال: لوحة المدير والسعر الخاص ===== */
async function hash(t) {
  const d = enc('ampere|' + t);
  if (self.crypto && crypto.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', d))].map(b => p2(b.toString(16))).join('');
  throw Error('الرمز يحتاج فتح الصفحة برابط آمن');
}
const locked = k => S && !open1[k] && !!(k === 'm' ? S.set.pin || R.P.bio : S.set.pin2);
function gate(k, then) {   // true = مفتوح، وإلا يطلب الرمز ويكمل بعده
  if (!locked(k)) return true;
  const w = R.wait('pin' + k, +now());
  open(k === 'm' ? 'رمز المدير مطلوب' : 'حماية السعر الخاص والإعفاء', `<p class="m">أدخل الرمز السري للمتابعة</p>${fld('p', 'الرمز', '', PW + ' ' + NUM + ' autofocus')}<small class="r" id="pe">${w ? 'تم إيقاف المحاولات مؤقتاً. انتظر ' + w + ' ثانية.' : ''}</small>${btn('forgot', 'نسيت الرمز؟', 't', 'lock_reset')}`, async v => {
    const w = R.wait('pin' + k, +now()); if (w) return $('#pe').textContent = 'تم إيقاف المحاولات مؤقتاً. انتظر ' + w + ' ثانية.';
    const h = await hash(latin(v.p).toUpperCase());
    if (h === (k === 'm' ? S.set.pin : S.set.pin2)) { open1[k] = true; R.ok('pin' + k); saveP(); shut(); render(); if (then) then(); }
    else { const n = R.miss('pin' + k, +now()); saveP(); $('#pe').textContent = n ? 'الرمز غير صحيح (متبقي ' + n + ' محاولات)' : 'تم تجاوز عدد المحاولات المسموحة'; }
  }, 'فتح', { ic: 'lock', icc: 'n' });
  return false;
}
const pk = () => S.set.pin2 ? 'p' : 'm';   // السعر الخاص والإعفاء: رمزه، وإذا ماكو فرمز المدير
// يطلب الرمز ويرجّع نافذة الإدخال مثل ما كانت
function hold(then) { const f = dlg.firstChild, c = dlg.className; return gate(pk(), () => { dlg.className = c; dlg.replaceChildren(f); dlg.showModal(); then(); }); }
const bioCan = () => !!(self.PublicKeyCredential && navigator.credentials);
async function bioNew() {
  const c = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'أمبير' }, user: { id: enc(R.P.dev), name: 'أمبير', displayName: S.set.gen || 'أمبير' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000 } });
  return b64(c.rawId);
}
const bioAsk = () => navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb(R.P.bio) }], userVerification: 'required', timeout: 60000 } });

/* ===== الرسائل ===== */
const waNum = p => { let n = latin(p).replace(/\D/g, '').replace(/^00/, ''); if (/^07\d{9}$/.test(n)) n = '964' + n.slice(1); else if (/^7\d{9}$/.test(n)) n = '964' + n; return /^\d{10,15}$/.test(n) ? n : ''; };
const wa = (p, t) => 'https://wa.me/' + waNum(p) + '?text=' + encodeURIComponent(t);
const tel = p => 'tel:' + esc(latin(p).replace(/[^\d+]/g, ''));
const link = (h, t, cls, i) => `<a class="btn ${cls || ''}" target="_blank" rel="noopener" href="${esc(h)}">${i ? ic(i, 's') : ''}<span>${t}</span></a>`;
function fill(t, m) {
  const g = S.set.gen || 'المولدة';
  t = t.replace(/مولدة \[اسم المولدة\]/g, () => 'مولدة ' + g.replace(/^(ال)?مولدة\s+/, ''));
  m['اسم المولدة'] = g; return t.replace(/\[([^\]]+)\]/g, (a, k) => k in m ? m[k] : a);
}
const DUE = { 1: 'خلال يوم واحد', 2: 'خلال يومين', 5: 'خلال 5 أيام', 0: 'في أقرب وقت' }, DAYS = [[1, 'يوم'], [2, 'يومين'], [5, '5 أيام'], [0, 'بدون موعد']];
function remind(c, d) { const b = H.bill(S, c); return fill(S.set.tplR, { 'اسم الزبون': c.name, 'الاسم': c.name, 'الجوزة': c.br, 'الشهر': mName(S.month), 'النوع': b.plan ? b.plan.name : '', 'العدد': c.amps, 'السعر': nf(b.price), 'المبلغ': nf(b.charge - b.disc + c.fines), 'الدين': nf(c.prev), 'المجموع': nf(b.rem), 'الموعد': DUE[d] }); }
function receiptText(t) { const c = cust(t.cid), b = c && H.bill(S, c); return fill(S.set.tplP, { 'الرقم': t.no, 'الاسم': t.name, 'اسم الزبون': t.name, 'الجوزة': c ? c.br : '', 'التاريخ': dt(t.t), 'الشهر': mName(t.mk), 'النوع': b && b.plan ? b.plan.name : '', 'العدد': c ? c.amps : '', 'السعر': b ? nf(b.price) : '', 'المبلغ': nf(t.amt), 'الباقي': nf(Math.max(0, t.left)) }); }

/* ===== أجزاء مشتركة ===== */
const kunya = n => { const w = n.trim().split(/\s+/); return /^(أبو|ابو|أم|ام|عبد|الشيخ|السيد|الحاج|الأستاذ)$/.test(w[0]) ? w.slice(0, 2).join(' ') : w[0]; };
const ib = (a, i, t, c, on) => `<button type="button" class="ib ${c || ''}" data-a="${a}" aria-label="${t}" ${on == null ? '' : `aria-pressed="${on}"`}>${i.length < 4 ? i : ic(i)}</button>`;
const head = (t, s, acts, hero, back) => `<header><div class="top">${back ? ib(back, 'arrow_forward', 'رجوع', 'gd') : ib('menu', 'menu', 'القائمة الجانبية', 'gd')}<div><h1 class="ell">${t}</h1><small class="ell">${s}</small></div>${acts || ''}</div>${hero || ''}</header>`;
const usdB = () => ib('usd', S.set.usd ? 'د.ع' : 'attach_money', S.set.usd ? 'التحويل إلى الدينار العراقي' : 'التحويل إلى الدولار الأمريكي', '', S.set.usd);
const adsOn = () => R.P.ads.filter(a => a.end > now()), unread = () => adsOn().some(a => !R.P.read.includes(a.id));
const bell = () => ib('notes', 'notifications', 'الإشعارات', unread() ? 'dot' : '');
const pct = (a, b) => b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0;
const note = (a, t, s, i, c) => `<button type="button" class="note ${c || ''}" data-a="${a}">${sq(i, 'l')}<span class="f"><b>${t}</b><small>${s}</small></span>${ic('chevron_left', 'y')}</button>`;
function counts() { const T = H.totals(S), c = T.cnt, paid = (c.PAID || 0) + (c.FREE || 0), part = c.PARTIAL || 0, late = (c.OVERDUE || 0) + (c.UNPAID || 0), n = paid + part + late; return { T, paid, part, late, n, p: n ? Math.round((paid + part / 2) / n * 100) : 0 }; }
function gauge(C) {
  const N = 29, late = C.n ? Math.round(C.late / C.n * N) : 0, part = C.n ? Math.max(C.part ? 1 : 0, Math.round(C.part / C.n * N)) : 0; let s = '';
  for (let i = 0; i < N; i++) {
    const a = Math.PI * i / (N - 1), x = -Math.cos(a), y = -Math.sin(a), k = i / (N - 1);
    const col = !C.n ? '#e3e6ec' : i < late ? `hsl(${354 - k * 6} ${80 - k * 25}% ${67 - k * 22}%)` : i < late + part ? '#cf8c2a' : `hsl(158 ${69 + k * 12}% ${52 - k * 18}%)`;
    s += `<line x1="${(170 + 98 * x).toFixed(1)}" y1="${(150 + 98 * y).toFixed(1)}" x2="${(170 + 134 * x).toFixed(1)}" y2="${(150 + 134 * y).toFixed(1)}" stroke="${col}" stroke-width="11"/>`;
  }
  const a = Math.PI * C.p / 100;
  return `<svg class="gauge" viewBox="20 0 300 172" role="img" aria-label="إجمالي المشتركين ${C.n}، التحصيل ${C.p}%"><defs><radialGradient id="gl"><stop stop-color="#f8efdf"/><stop offset="1" stop-color="#fff"/></radialGradient></defs><path d="M80 150a90 90 0 01180 0v20H80z" fill="url(#gl)"/><path d="M78 150a92 92 0 01184 0" fill="none" stroke="#e3e6ec" stroke-width="1.4"/><path d="M262 150A92 92 0 00${170 + 92 * Math.cos(a)} ${150 - 92 * Math.sin(a)}" fill="none" stroke="#3a3f33" stroke-width="1.6"/><g stroke-linecap="round">${s}</g><g class="n" style="transform-origin:170px 150px;transform:rotate(${-180 * C.p / 100}deg)"><path d="M260 146.500h5l12 3.500-12 3.500h-5z" fill="#0e2038"/><circle cx="264" cy="150" r="1.700" fill="#eac876"/></g><text x="170" y="120" text-anchor="middle" font-size="41" fill="#0e2038">${C.n}</text><text x="170" y="157" text-anchor="middle" font-size="13.500" fill="#566375">إجمالي المشتركين</text></svg>`;
}
const ring = (list, a, b) => { let o = 0; const c = 2 * Math.PI * 50; return `<svg class="o" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="${list[1] && list[1][2] || '#e6e9ee'}" stroke-width="9"/>${list.map(l => { const r = `<circle cx="60" cy="60" r="50" fill="none" stroke="${l[1]}" stroke-width="9" stroke-dasharray="${l[0] / 100 * c} ${c}" stroke-dashoffset="${-o / 100 * c}" transform="rotate(-90 60 60)"/>`; o += l[0]; return r; }).join('')}<text x="60" y="61" text-anchor="middle" font-size="19" fill="#0e2038">${a}</text><text x="60" y="78" text-anchor="middle" font-size="11" fill="#566375">${b}</text></svg>`; };
const dbox = (a, i, t, p, v, col, cls) => `<button type="button" class="box" style="background:#fff" ${a ? `data-a="${a}"` : 'tabindex="-1"'}><span class="row sp"><span class="row ${cls}">${i}<small>${t}</small></span>${pl(Math.round(p) + '%', cls === 'g' ? 'PAID' : cls === 'a' ? 'PARTIAL' : 'OVERDUE')}</span><span>${v}</span><span class="bar"><i style="width:${p}%;background:${col}"></i></span></button>`;
function moneyCard(g) {
  const T = H.totals(S), pp = pct(T.paid, T.due);
  const tot = pl('الإجمالي: ' + cash(T.due)), old = `<div class="note" style="border-radius:17px">${ic('receipt_long', 'y')}<span class="f y">${g ? 'الديون السابقة<small>ديون المشتركين المرحّلة فقط</small>' : 'الديون (ديون المشتركين السابقة)'}</span><span class="num">${cash(T.old)}</span></div>`;
  const w = 45, cut = Math.round(pp / 100 * w);
  return g ? `<section class="card"><div class="row sp"><div class="row">${sq('account_balance_wallet', 'G')}<h2>السيولة المالية</h2></div>${tot}</div><div class="wave" aria-hidden="true">${Array.from({ length: w }, (_, i) => `<i style="height:${16 + 38 * Math.sin(Math.PI * i / (w - 1))}px;${!T.due ? 'background:#dfe3ea' : i === cut - 1 && cut < w ? 'background:#c89a3b' : i >= cut ? 'background:#ee6f7d' : ''}"></i>`).join('')}</div><div class="g2"><div><small><span class="d" style="background:var(--green)"></span>المسدد</small><div class="g big num">${cash(T.paid)}</div></div><div style="border-inline-start:1px solid var(--line);padding-inline-start:14px"><small><span class="d" style="background:var(--red)"></span>الديون للاشتراك</small><div class="r big num">${cash(T.rem)}</div></div></div>${old}</section>`
    : `<section class="card"><div class="row sp"><div class="row">${sq('account_balance_wallet', 'G')}<h2>السيولة المالية والديون</h2></div></div>${tot}<div class="ring">${ring([[pp, '#10a06d'], [0, '#0000', '#f8d5d9']], Math.round(pp) + '%', 'السيولة')}<div class="list">${dbox('', '<i class="d" style="background:var(--green);margin:0"></i>', 'المسدد (المقبوض)', pp, cash(T.paid), 'var(--green)', 'g')}${dbox('', '<i class="d" style="background:var(--red);margin:0"></i>', 'الديون للاشتراك', T.due ? 100 - pp : 0, cash(T.rem), 'var(--red)', 'r')}</div></div>${old}</section>`;
}
// العداد أو الدوائر البيانية + السيولة + الحمل + حالة المولدة، تظهر بالجباية وبلوحة المدير
function analytics() {
  const C = counts(), T = C.T, g = S.set.view !== 'd', cap = S.set.cap, free = cap - T.amps, lp = pct(T.amps, cap), v = (n, x) => Math.round(pct(n, C.n)) || 0;
  const hello = !C.n ? 'جاهز لإضافة أول مشترك' : C.p >= 90 ? 'تحصيل ممتاز اليوم' : C.p ? 'جباية متواصلة' : 'جاهز للتحصيل اليوم';
  const seg = `<div class="seg" role="group">${[['g', 'speed', 'مؤشر العداد'], ['d', 'pie_chart', 'الدوائر البيانية']].map(x => `<button type="button" data-a="view:${x[0]}" class="${(x[0] === 'g') === g ? 'on' : ''}" aria-pressed="${(x[0] === 'g') === g}">${ic(x[1], 's')}${x[2]}</button>`).join('')}</div>`;
  const tile = (a, i, t, b, s, c, ct) => `<button type="button" data-a="${a}"><span>${ic(i, 'xs ' + c)}${t}${ic('chevron_left', 'xs')}</span><b class="${ct || ''}">${b}</b><small>${s}</small></button>`;
  let tk = ''; for (let i = 0; i < 36; i++) { const a = Math.PI * 2 * i / 36, on = i < Math.round(lp / 100 * 36) || (!i && lp > 0); tk += `<line x1="${60 + 47 * Math.sin(a)}" y1="${60 - 47 * Math.cos(a)}" x2="${60 + 54 * Math.sin(a)}" y2="${60 - 54 * Math.cos(a)}" stroke="${on ? lp > 95 ? '#dd4454' : lp > 80 ? '#cf8c2a' : '#10a06d' : '#dfe3e9'}"/>`; }
  const bx = (i, c, t, x, p, col) => `<div class="box"><span class="row sp"><span class="row ${c}" style="gap:6px">${ic(i, 'xs')}<small>${t}</small></span><span class="num">${x}</span></span><span class="bar"><i style="width:${p}%;background:${col}"></i></span></div>`;
  const pw = PWR.find(p => p[0] === S.set.power) || PWR[0];
  return seg + (g ? `<section class="card"><div class="c"><span class="pl" style="background:var(--blue);color:var(--ink);padding:5px 14px">${ic('check_circle', 'xs')}${C.n && S.set.owner ? 'أهلاً يا ' + esc(kunya(S.set.owner)) : 'أهلاً بك'} ▪ ${hello}</span></div>${gauge(C)}<div class="three">${tile('f:paid', 'check_circle', 'تم التسديد', C.paid + ' مشترك', C.part ? '+ ' + C.part + ' جزئي' : 'واصل بالكامل', 'g')}${tile('f:all', 'donut_large', 'التحصيل', C.p + '%', 'عرض الكل', 'a', 'a big')}${tile('f:late', 'cancel', 'غير مسدد', C.late + ' مشترك', 'المتبقي للتحصيل', 'r')}</div></section>`
    : `<section class="card"><div class="row sp"><div class="row">${sq('group', '')}<h2>تحصيل المشتركين</h2></div>${pl('الإجمالي: ' + C.n + ' مشترك')}</div><div class="ring">${ring([[pct(C.paid, C.n), '#10a06d'], [pct(C.part, C.n), '#c89a3b']], v(C.paid) + '%', 'نسبة التحصيل')}<div class="list">${dbox('f:paid', ic('check_circle', 'xs'), 'تم التسديد', v(C.paid), C.paid + ' مشترك', 'var(--green)', 'g')}${dbox('f:part', ic('schedule', 'xs'), 'تسديد جزئي', v(C.part), C.part + ' مشترك', 'var(--amber)', 'a')}${dbox('f:late', ic('cancel', 'xs'), 'غير مسدد', v(C.late), C.late + ' مشترك', 'var(--red)', 'r')}</div></div></section>`) + moneyCard(g) +
    `<section class="card"><div class="row sp"><div class="row">${sq('bolt', 'Y')}<h2>الحمل وسعة المولدة</h2></div>${pl((free < 0 ? 'تجاوز ' + -free : 'فائض ' + free) + ' A', free < 0 ? 'OVERDUE' : 'y')}</div><div class="ring" style="grid-template-columns:110px 1fr"><svg class="o" style="width:110px;height:110px" viewBox="0 0 120 120"><g stroke-width="2" stroke-linecap="round">${tk}</g><text x="60" y="58" text-anchor="middle" font-size="17" fill="#0e2038" direction="ltr">${T.amps} A</text><text x="60" y="80" text-anchor="middle" font-size="12" fill="${free < 0 ? '#cf3345' : '#0b8a5d'}">${Math.round(cap ? T.amps / cap * 100 : 0)}% حمل</text></svg><div class="list" style="gap:8px">${bx('speed', 'nav', 'سعة المولدة', cap + ' أمبير', 100, 'var(--navy)')}${bx('bolt', free < 0 ? 'r' : 'g', free < 0 ? 'العجز الحالي' : 'الفائض المتاح', Math.abs(free) + ' أمبير', pct(Math.abs(free), cap), free < 0 ? 'var(--red)' : 'var(--green)')}${bx('group', 'y', 'معدل السحب / مشترك', '\u2066' + (T.n ? (T.amps / T.n).toFixed(1) : 0) + ' A\u2069', pct(T.n ? T.amps / T.n : 0, 20), 'var(--goldt)')}</div></div></section>
    <section class="card"><div class="row sp"><div class="row">${sq('power_settings_new', { ON: 'G', OFF: 'R', FIX: 'Y' }[pw[0]])}<h2>التحكم بحالة المولدة</h2></div>${pl(pw[1], pw[0], 1)}</div><div class="g3">${PWR.map(p => btn('pw:' + p[0], p[1], 'sm ' + (p[0] !== S.set.power ? 'soft' : { ON: 'green', OFF: 'red', FIX: 'gold' }[p[0]]), p[2])).join('')}</div></section>`;
}
const PWR = [['ON', 'شغال', 'power_settings_new'], ['OFF', 'مفصول', 'wifi_off'], ['FIX', 'صيانة', 'build']];
function roBar() {
  const s = st(), o = [], left = R.clock(now());
  if (left) o.push(`<div class="err">${ic('warning')}<b class="f">صحّح التاريخ! متبقي ${left} دقيقة قبل قفل التطبيق.</b></div>`);
  if (s.ro) o.push(`<section class="card" style="border-color:#f3b4bc"><div class="row">${sq('lock', 'l R')}<div class="f"><b>${s.ed === 'L' && now() > s.exp ? 'انتهى الاشتراك — للقراءة فقط' : 'الحساب في وضع القراءة فقط'}</b><br><small>بياناتك وديونك محفوظة بالكامل ولا يمكن فقدانها. التعديل والإضافة متوقفة لحين التفعيل أو فك التقييد.</small></div></div><div class="g2">${btn('backup', 'حفظ نسخة', 'green sm', 'cloud_upload')}${btn('unlook', 'تفعيل التطبيق', 'gold sm', 'key')}</div></section>`);
  return o.join('');
}
/* ===== الشاشات ===== */
function alerts() {
  const n = now(), o = [], s = S.set, g = s.gasOn && s.burn * s.hours > 0 ? H.gasDays(S, n) : null, oil = s.oilDays - Math.floor((n - s.oilAt) / DAY);
  if (H.mkOf(n) > S.month) o.push(note('month', 'انتهى شهر ' + mName(S.month), 'اضغط لإغلاق الشهر وترحيل الديون', 'calendar_month', 'bad'));
  else if (H.canClose(S, n) && s.priceMk !== S.month) o.push(note('prices', 'اقترب رأس الشهر!', 'اضغط لتأكيد سعر الأمبير وسعر الگاز للشهر القادم', 'bolt'));
  if (g != null && g <= 3) o.push(note('fuel', 'تنبيه نفاد الگاز', 'الوقود يكفي لقرابة ' + g.toFixed(1) + ' يوم', 'local_gas_station', 'bad'));
  if (s.oilOn && s.oilDays > 0 && oil <= 1) o.push(note('fuel', 'حان موعد تبديل الدهن والفلاتر!', oil < 0 ? 'متأخر ' + -oil + ' يوم' : 'المتبقي لتبديل الدهن: ' + oil + ' يوم', 'oil_barrel', oil < 0 ? 'bad' : ''));
  if (drafts.length) o.push(note('go:led', 'قارئ الدفاتر الذكي — مسودة محفوظة', 'لديك ' + drafts.length + ' مشترك قيد المراجعة من الدفتر — اضغط للاستكمال', 'auto_awesome'));
  if (!S.demo && S.cust.length && n - s.backupAt > 7 * DAY) o.push(note('backup', 'خذ نسخة احتياطية', s.backupAt ? 'آخر نسخة: ' + dt(s.backupAt) : 'البيانات محفوظة على هذا الجهاز فقط', 'cloud_upload'));
  for (const a of adsOn()) if (!R.P.hide.includes(a.id)) o.push(`<div class="note w">${sq('campaign', 'l')}<span class="f"><b>${esc(a.t)}</b><small>${esc(a.m)}</small>${media(a)}</span><button type="button" class="x m" data-a="hidead:${a.id}" aria-label="إخفاء الإعلان">${ic('close', 's')}</button></div>`);
  return o.join('');
}
const media = a => !/^https:\/\//.test(a.u) ? '' : a.k === 'IMAGE' ? `<img src="${esc(a.u)}" alt="" style="width:100%;border-radius:12px;margin-top:6px">` : `<a class="y" href="${esc(a.u)}" target="_blank" rel="noopener" style="text-decoration:underline">${a.k === 'VIDEO' ? 'مشاهدة الفيديو' : 'فتح الرابط'}</a>`;
const FL = [['all', 'الكل', b => b.state !== 'ENDED'], ['late', 'متأخر', b => b.state === 'OVERDUE' || b.state === 'UNPAID'], ['part', 'جزئي', b => b.state === 'PARTIAL'], ['paid', 'مسدد', b => b.state === 'PAID'], ['free', 'مجاني', b => b.state === 'FREE'], ['stop', 'موقوف', b => b.state === 'PAUSED'], ['end', 'منتهي', b => b.state === 'ENDED']];
const norm = t => latin(t).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '');
const owing = () => S.cust.map(c => [c, H.bill(S, c)]).filter(x => x[1].rem > 0).sort((a, b) => b[1].rem - a[1].rem);
function listHtml() {
  const q = norm(V.q).trim(), all = S.cust.map(c => [c, H.bill(S, c)]), base = FL.find(x => x[0] === V.f)[2], late = owing().length;
  const l = all.filter(([c, b]) => base(b) && (!q || norm(c.name + ' ' + c.br + ' ' + c.phone + ' ' + c.addr).includes(q)));
  if (q) l.sort((a, b) => (norm(b[0].br) === q) - (norm(a[0].br) === q));
  const col = { PAID: 'G', FREE: 'G', OVERDUE: 'R', UNPAID: 'R', PARTIAL: 'Y' };
  return `<div class="chips">${FL.map(f => { const n = all.filter(x => f[2](x[1])).length; return n || ['all', 'late', 'part', 'paid', 'free', V.f].includes(f[0]) ? chip('f:' + f[0], f[1] + (f[0] === 'free' ? '' : ' (' + n + ')'), V.f === f[0]) : ''; }).join('')}</div>
  <div class="g2">${btn('bulk', 'تبليغ الكل (' + late + ')', 'o au sm', 'send', !late)}${btn('qrs', 'طباعة QR PDF', 'o sm nav', 'qr_code_2', !S.cust.length)}</div>
  <div class="list">${l.slice(0, shown).map(([c, b]) => `<div class="cust" ${b.rem > 0 ? `data-id="${c.id}"` : ''}><span class="un">${ic('check_circle')}اسحب لتسديد الكامل</span><button type="button" data-a="c:${c.id}"><span class="av ${b.state} sq ${col[b.state] || ''}" style="width:42px;height:42px;border-radius:50%">${esc(c.name[0] || '؟')}</span><span class="f"><span class="row sp"><b class="ell">${esc(c.name)}</b>${pl(ST[b.state], b.state, 1)}</span><span class="row sp"><span class="row" style="gap:7px"><span class="jz ell">جوزة ${esc(c.br)}</span><small class="ell">${esc(b.plan ? b.plan.name : '')} • ${c.amps} A</small></span><span class="num ${b.rem > 0 ? 'r' : 'g'}">${b.rem > 0 ? cash(b.rem) : b.rem < 0 ? 'له ' + cash(-b.rem) : 'واصل'}</span></span>${b.rem > 0 && c.prev > 0 ? `<small class="r">متبقي سابق: ${cash(Math.min(c.prev, b.rem))}</small>` : ''}</span></button></div>`).join('') || `<p class="empty">${S.cust.length ? 'لا يوجد زبائن مطابقون للبحث' : 'اضغط زر (+) لإضافة أول زبون'}</p>`}</div>
  ${l.length > shown ? btn('more', 'عرض المزيد (' + (l.length - shown) + ')', 'o w') : ''}`;
}
function home() {
  const d = H.today(S, now()), n = S.cust.filter(c => c.st !== 'E').length, w = S.workers.find(x => x.id === S.set.worker);
  return head(esc(S.set.gen || 'مولدتي'), 'جباية ' + mName(S.month), ib('go:ai', 'auto_awesome', 'مساعد أمبير الذكي', 'au') + usdB() + bell(), `<div class="hero"><span class="q">${ic('today', 's')}</span><div class="f"><small>${S.set.usd ? 'جرد اليوم (دولار)' : 'جرد اليوم'}</small><b>${cash(d.sum)}</b></div>${pl(d.n + ' مسدد اليوم', '', 1)}</div>`) +
    `<main>${roBar()}${alerts()}${analytics()}
    ${S.workers.length ? `<section class="card"><div class="row sp"><div class="row">${ic('person', 's')}<h2>من يعمل الآن؟</h2></div>${pl(w ? esc(w.name) : 'المدير', 'ON', 1)}</div><div class="chips wr">${S.workers.map(x => chip('who:' + x.id, esc(x.name), S.set.worker === x.id)).join('')}</div></section>` : ''}
    <div class="row sp" id="lst"><div class="row">${ic('group', 's')}<h2>قائمة المشتركين (${n})</h2></div><button type="button" class="y" style="min-height:40px" data-a="bulk">تبليغ الكل</button></div>
    <div class="row"><div class="find">${ic('search')}<input id="q" type="search" placeholder="ابحث بالاسم أو رقم الجوزة..." aria-label="بحث" value="${esc(V.q)}">${'webkitSpeechRecognition' in self ? `<button type="button" class="x" data-a="mic" aria-label="بحث صوتي">${ic('mic')}</button>` : ''}</div><button type="button" class="qb" data-a="go:scan" aria-label="مسح رمز QR">${ic('qr_code_scanner')}</button></div>
    <div class="list" id="list" style="gap:12px">${listHtml()}</div></main><button type="button" class="fab" data-a="add" aria-label="إضافة زبون">${ic('add')}</button>`;
}
const qrBox = c => `<div class="qrb"><div class="p">${qrSvg(c.uid)}</div><b>${esc(c.name)}</b><small>هاتف: ${esc(c.phone || '-')} • جوزة: ${esc(c.br)}</small></div>`;
function custPage() {
  const c = cust(V.cust); if (!c) return go('home') || '';
  const b = H.bill(S, c), l = S.tx.filter(t => t.cid === c.id), p = b.due > 0 ? Math.round(pct(c.paid, b.due)) : 100;
  const li = (t, v) => `<div class="c"><small>${t}</small><div class="num">${nf(v)}</div></div>`;
  return head(esc(c.name), 'جوزة ' + esc(c.br) + ' • ' + esc(b.plan ? b.plan.name : '') + ' • ' + c.amps + ' أمبير', ib('edit:' + c.id, 'edit', 'تعديل البيانات والملاحظات', 'gd'), '', 'go:home') + `<main class="nn">${roBar()}
  <section class="card au"><div class="ring" style="grid-template-columns:96px 1fr"><svg style="width:96px;height:96px" viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" fill="none" stroke="#f8d9dc" stroke-width="10"/><circle cx="60" cy="60" r="51" fill="none" stroke="#10a06d" stroke-width="10" stroke-dasharray="${p / 100 * 320.4} 321" transform="rotate(-90 60 60)"/><text x="60" y="62" text-anchor="middle" font-size="21" fill="#0e2038">${p}%</text><text x="60" y="81" text-anchor="middle" font-size="12" fill="#566375">مسدد</text></svg><div>${pl(ST[b.state], b.state, 1)}<br><small>${b.rem < 0 ? 'رصيد للزبون' : 'المبلغ المطلوب'}</small><div class="num ${b.rem < 0 ? 'g' : ''}" style="font-size:25px;line-height:1.5">${S.set.usd ? cash(Math.abs(b.rem)) : nf(Math.abs(b.rem)) + ' دينار'}</div></div></div><hr>
  <div style="display:grid;grid-template-columns:repeat(4,1fr)">${li(b.days < b.D ? b.days + ' من ' + b.D + ' يوم' : 'اشتراك الشهر', b.charge)}${li('سابق', c.prev)}${li('غرامات', c.fines)}${li('خصم', b.disc)}</div>${c.paid ? `<div class="line"><small>المدفوع هذا الشهر</small><span class="g num">${cash(c.paid)}</span></div>` : ''}
  <div class="g2">${btn('full:' + c.id, 'سدد كامل', 'green', 'check_circle', b.rem <= 0)}${btn('pay:' + c.id, 'سدد جزئي', 'gold')}</div></section>
  <section class="card"><div class="row">${ic('send', 's')}<h2>التبليغ والتواصل</h2></div><div class="chips wr">${DAYS.map(x => chip('nd:' + x[0], x[1], V.nd === x[0])).join('')}</div><div class="g3">${btn('msg:' + c.id, 'واتساب', 'green sm', 'send')}${btn('sms:' + c.id, 'SMS', 'o sm', 'sms')}${c.phone ? `<a class="btn o sm" href="${tel(c.phone)}">${ic('call', 's')}اتصال</a>` : btn('edit:' + c.id, 'اتصال', 'o sm', 'call')}</div></section>
  <section class="card"><div class="row">${ic('qr_code_2', 's')}<h2>بطاقة QR للزبون (تُلصق تحت الجوزة)</h2></div>${qrBox(c)}<div class="g3">${btn('pq:' + c.id, 'طباعة PDF', 'sm', 'print')}${btn('qrimg:' + c.id, 'صورة', 'o sm', 'download')}${btn('qrimg:' + c.id + '-s', 'واتساب', 'o sm', 'send')}</div></section>
  <section class="card"><div class="row">${ic('edit', 's')}<h2>إعدادات الحساب والمخالفات</h2></div>${c.notes ? `<p class="m">ملاحظات: ${esc(c.notes).replace(/\n/g, '<br>')}</p>` : ''}<div class="g2">${btn('price:' + c.id, 'سعر خاص / إعفاء', 'o sm')}${btn('fine:' + c.id, 'مخالفة', 'o r sm', 'warning')}${c.st === 'P' ? btn('st:A-' + c.id, 'استئناف', 'green sm', 'play_arrow') : c.st === 'E' ? btn('st:A-' + c.id, 'إعادة تفعيل الاشتراك', 'green sm', 'refresh') : btn('st:P-' + c.id, 'إيقاف مؤقت', 'o sm', 'pause')}${c.st === 'E' ? '' : btn('st:E-' + c.id, 'إنهاء الاشتراك', 'o r sm', 'stop_circle')}</div><div>${btn('del:' + c.id, 'حذف الزبون نهائياً', 't r', 'delete')}</div></section>
  <div class="row">${ic('history', 's')}<h2>سجل الحركات (${l.length})</h2></div>${l.slice(0, 100).map(txLine).join('') || '<section class="card"><p class="empty">لا توجد حركات مسجلة لهذا الزبون بعد</p></section>'}</main>`;
}
const txLine = t => `<section class="card"><div class="row"><span class="f"><b class="${t.rev ? 'rev' : ''}">${t.type === 'PAY' ? (t.left > 0 ? 'تسديد جزئي' : 'تسديد كامل') + ' #' + t.no : t.type === 'FINE' ? 'مخالفة' : esc(t.note)}</b><br><small>${dtt(t.t)} • ${esc(t.by)}${t.type !== 'STATUS' && t.note ? ' • ' + esc(t.note) : ''}${t.rev ? ' (ملغاة)' : ''}</small></span>${t.amt ? `<span class="num ${t.type === 'FINE' ? 'r' : 'g'}">${cash(t.amt)}</span>` : ''}</div>${t.type !== 'STATUS' && !t.rev ? `<div class="row">${t.type === 'PAY' ? btn('receipt:' + t.id, 'الوصل', 'o sm', 'receipt_long') : ''}${btn('undoask:' + t.id, 'تراجع', 'o r sm', 'undo')}</div>` : ''}</section>`;

const MT = [['sum', 'الملخص والمؤشرات'], ['mov', 'حركات الجابي'], ['plan', 'الاشتراكات'], ['work', 'العمال والرواتب'], ['part', 'الشركاء']];
function mgr() {
  if (locked('m')) return head('لوحة المدير', 'محمية بالبصمة والرمز السري', bell()) + `<main><section class="card c" style="margin-top:12vh;padding:26px;justify-items:center">${sq('lock', 'l')}<h1>هذه اللوحة محمية</h1><small>تنبيه: البصمة تفتح لأي بصمة مسجلة على هذا الهاتف</small>${R.P.bio ? btn('bio', 'فتح لوحة المدير', 'w', 'fingerprint') : ''}${S.set.pin ? btn('pinm', 'استخدام الرمز', R.P.bio ? 'o w' : 'w', 'key') : ''}${btn('forgot', 'نسيت الرمز؟', 't', 'lock_reset')}</section></main>`;
  const T = H.totals(S), s = S.set; let b = '';
  const tile = (t, v, i, c) => `<div class="card" style="gap:10px"><div class="row">${sq(i, c)}<small>${t}</small></div><span class="num big">${cash(v)}</span></div>`;
  if (V.m === 'sum') {
    const sn = S.snaps.slice(-3).concat({ mk: S.month, col: T.col, exp: T.exp, now: 1 }), mx = Math.max(1, ...sn.map(x => Math.max(x.col, x.exp)));
    b = `<button type="button" class="note" data-a="rate"><span class="f">سعر الصرف: ${nf(s.rate)} د.ع / دولار<small class="y">${s.rateAt ? 'آخر تحديث • ' + dt(s.rateAt) : 'البنك المركزي العراقي (مرجع محفوظ)'}</small></span><span class="sq l" style="background:#fff;border-radius:50%;color:var(--navy)">${ic('sync', 's')}</span></button>
    <div class="g2">${tile('مدخول الشهر الكامل', T.due, 'attach_money', 'N')}${tile('المحصَّل', T.col, 'trending_up', 'G')}${tile('الديون المتبقية', T.rem, 'warning', 'R')}${tile('المصاريف', T.exp, 'money_off', 'A')}</div>
    <section class="card" style="gap:8px"><div class="row">${sq('account_balance_wallet', 'G')}<small>صافي الربح (المحصَّل ناقص المصاريف)</small></div><span class="num big ${T.net < 0 ? 'r' : ''}">${cash(T.net)}</span><small class="g">${s.usd ? 'محوّل بسعر الصرف أعلاه' : 'اضغط أيقونة العملة بالأعلى للتحويل للدولار'}</small></section>${analytics()}
    <section class="card"><div class="row">${ic('trending_up', 's')}<h2>مقارنة الأشهر</h2></div><small><span class="d" style="background:var(--green)"></span>المحصّل &nbsp; <span class="d" style="background:var(--gold)"></span>المصاريف</small><div class="months">${sn.map(x => `<div title="${mName(x.mk)}: محصّل ${cash(x.col)}، مصاريف ${cash(x.exp)}"><i style="height:${pct(x.col, mx)}%"></i><i style="height:${pct(x.exp, mx)}%"></i></div>`).join('')}</div><div style="display:grid;grid-auto-flow:column;grid-auto-columns:1fr" class="c">${sn.map(x => `<small>${x.now ? 'الحالي' : mShort(x.mk)}</small>`).join('')}</div></section>
    ${btn('month', 'إغلاق الشهر وترحيل الديون للشهر الجديد', 'o w nav')}`;
  } else if (V.m === 'mov') b = S.log.slice(0, 200).map(l => `<section class="card"><div class="row" style="align-items:start">${sq('history', 'l')}<span class="f"><b>${esc(l.act)}${l.who ? ' — ' + esc(l.who) : ''}</b><br><small>${esc(l.by)} • ${dtt(l.t)}${l.det ? '<br>' + esc(l.det) : ''}</small></span>${l.amt ? `<span class="num g">${cash(l.amt)}</span>` : ''}</div></section>`).join('') || '<section class="card"><p class="empty">السجل فارغ</p></section>';
  else if (V.m === 'plan') b = btn('plan:0', 'إضافة نوع اشتراك جديد', 'w', 'add') + S.plans.map(p => `<section class="card ${p.gold ? 'au' : ''}"><div class="row">${sq('bolt', 'l ' + (p.gold ? 'Y' : ''))}<div class="f"><b>${esc(p.name)}</b><br><small>${esc(p.hours)}${p.fix ? ' • أمبيرات ثابتة: ' + p.fix : ''}</small><br><small class="g">سعر الأمبير: ${nf(p.price)} دينار</small></div><button type="button" class="x" data-a="plan:${p.id}" aria-label="تعديل ${esc(p.name)}">${ic('edit')}</button></div></section>`).join('');
  else if (V.m === 'work') b = btn('worker:0', 'إضافة عامل جديد', 'w', 'add') + S.workers.map(w => { const a = H.openAdv(S, w.id), done = w.paidMk === S.month; return `<section class="card"><div class="row"><span class="av" style="background:var(--blue);color:var(--ink)">${esc(w.name[0] || 'ع')}</span><div class="f"><b>${esc(w.name)}</b><br><small>${esc(w.role)}${w.start ? ' • مباشرة: ' + esc(w.start) : ''}</small></div><button type="button" class="x" data-a="worker:${w.id}" aria-label="تعديل ${esc(w.name)}">${ic('edit')}</button>${w.phone ? `<a class="x g" href="${tel(w.phone)}" aria-label="اتصال">${ic('call')}</a>` : ''}</div><div class="row sp wr" style="font-size:13px"><span>الراتب: ${cash(w.salary)}</span><span class="r">السلف: ${cash(a)}</span><span class="g">الباقي: ${cash(done ? 0 : Math.max(0, w.salary - a))}</span></div><div class="bar" style="background:#eceef2"><i style="width:${pct(a, w.salary)}%;background:var(--red)"></i></div><div class="g2">${btn('adv:' + w.id, 'تسجيل سلفة', 'o sm')}${btn('sal:' + w.id, done ? 'مدفوع لهذا الشهر' : 'دفع الراتب', 'gold sm', '', done)}</div></section>`; }).join('');
  else b = btn('partner:0', 'إضافة شريك جديد', 'w', 'add') + S.partners.map(p => `<section class="card"><div class="row"><span class="av" style="background:var(--cream);color:var(--goldt);font-size:14px">${p.pct}%</span><button type="button" class="f" style="text-align:start" data-a="partner:${p.id}"><b>${esc(p.name)}</b><br><small>نسبة الشراكة: ${p.pct.toFixed(1)}%</small></button><span class="num ${T.net < 0 ? 'r' : 'g'}">${cash(T.net * p.pct / 100)}</span><button type="button" class="x r" data-a="delpartner:${p.id}" aria-label="حذف شريك">${ic('delete', 's')}</button></div></section>`).join('');
  return head('لوحة المدير', 'صافي الربح: ' + cash(T.net), usdB() + ib('sumry', 'calendar_month', 'ملخص نهاية الشهر', 'gd') + bell()) + `<main>${roBar()}<div class="chips tabs">${MT.map(m => chip('m:' + m[0], m[1], V.m === m[0])).join('')}</div>${b}</main>`;
}
function walPage() {
  const T = H.totals(S), from = V.w === 'all' ? 0 : now() - V.w * DAY, out = w => !w.type.startsWith('IN');
  const K = { all: () => 1, in: w => !out(w), out: w => w.type.startsWith('OUT'), gas: w => w.type === 'GAS', fix: w => w.type === 'MAINT', sal: w => ['SALARY', 'ADVANCE'].includes(w.type), oth: w => w.type === 'OTHER' };
  const l = S.wal.filter(w => w.t >= from && K[V.wt](w));
  return head('المحفظة (قاصة المولدة)', 'الداخل والخارج ومصاريف الموارد', bell(), `<div class="hero"><div class="f l"><small>الرصيد الحالي في القاصة</small><b>${S.set.usd ? cash(T.cash) : nf(T.cash) + ' دينار'}</b></div><span class="q o">${ic('account_balance_wallet')}</span></div>`) +
    `<main>${roBar()}${moneyCard(true)}<div class="g2">${btn('sp:IN', 'إيداع', 'green', 'add')}${btn('sp:OUT', 'سحب', '', 'remove')}</div><div class="g3">${btn('sp:GAS', 'گاز', 'o sm a', 'local_gas_station')}${btn('sp:MAINT', 'صيانة', 'o sm', 'build')}${btn('sp:OTHER', 'أخرى', 'o sm')}</div>
    <div class="g2"><div class="card" style="gap:4px"><small class="a">مصروف الگاز</small><span class="num">${cash(T.by.GAS || 0)}</span></div><div class="card" style="gap:4px"><small>الصيانة</small><span class="num">${cash(T.by.MAINT || 0)}</span></div></div>
    <div class="row">${ic('receipt_long', 's')}<h2>السجل المالي (${l.length})</h2></div><div class="chips">${[['7', '7 أيام'], ['30', '30 يوم'], ['90', '3 أشهر'], ['all', 'الكل']].map(x => chip('w:' + x[0], x[1], V.w === x[0], 'u')).join('')}</div><div class="chips">${[['all', 'الكل'], ['in', 'داخل'], ['out', 'سحب'], ['gas', 'گاز'], ['fix', 'صيانة'], ['sal', 'رواتب'], ['oth', 'أخرى']].map(x => chip('wt:' + x[0], x[1], V.wt === x[0], 'y')).join('')}</div>
    ${l.slice(0, 200).map(w => `<section class="card"><div class="row"><span class="av sq ${out(w) ? 'R' : 'G'}" style="border-radius:50%;width:40px;height:40px">${ic(out(w) ? 'arrow_upward' : 'arrow_downward', 's')}</span><span class="f"><b class="${w.rev ? 'rev' : ''}">${esc(w.why || WT[w.type])}</b><br><small>${WT[w.type] || ''} • ${esc(w.by)} • ${dtt(w.t)}${w.rev ? ' (ملغاة)' : ''}</small></span><span class="num ${out(w) ? 'r' : 'g'}">\u200e${out(w) ? '-' : '+'}${cash(w.amt)}</span></div>${!w.rev && w.mk === S.month && ['GAS', 'MAINT', 'OTHER', 'IN', 'OUT'].includes(w.type) ? `<div>${btn('unwal:' + w.id, 'تراجع', 'o r sm', 'undo')}</div>` : ''}</section>`).join('') || '<section class="card"><p class="empty">لا توجد حركات بهذه الفترة</p></section>'}</main>`;
}
const cHead = (i, c, t, s) => `<div class="row">${sq(i, 'l ' + c)}<div><h2>${t}</h2><small>${s}</small></div></div>`;
const edName = s => s.trial ? 'تجريبية' : s.ed === 'S' ? 'مستقلة' : s.ed ? 'مرتبطة' : 'غير مفعّلة';
function setPage() {
  const s = S.set, g = s.burn * s.hours > 0 ? H.gasDays(S, now()) : null, L = st(), oil = s.oilDays - Math.floor((now() - s.oilAt) / DAY);
  return head('الملف الشخصي والإعدادات', 'النسخ الاحتياطي، الحماية، والدعم الفني', '', '', 'go:home') + `<main class="nn">${roBar()}
  <form class="card" data-f="profile">${cHead('bolt', '', 'الملف الشخصي للمولدة', 'البيانات التي تظهر لزبائنك')}<small>اسم المولدة يظهر تلقائياً في جميع الوصولات والتبليغات وكشوفات PDF.</small>${fld('owner', 'الاسم الكامل', s.owner)}${fld('phone', 'رقم الهاتف / واتساب المولدة', s.phone, TEL)}${fld('addr', 'العنوان', s.addr)}<div style="display:grid;grid-template-columns:3fr 2fr;gap:9px">${fld('gen', 'اسم المولدة', s.gen)}${fld('cap', 'السعة (A)', s.cap, NUM)}</div><button class="btn">${ic('save', 's')}حفظ الملف الشخصي</button></form>
  <section class="card">${cHead('security', '', 'الحماية والبصمة', 'التحكم في أقفال المدير والتسعيرة الخاصة')}<div class="err">${ic('warning_amber', 's')}تنبيه: البصمة تفتح لأي بصمة مسجلة على هذا الهاتف.</div>${sw('bio', 'حماية لوحة المدير بالبصمة', R.P.bio)}<hr>${sw('pin', 'رمز لوحة المدير', s.pin, `<button type="button" class="y" style="min-height:44px;padding:0 8px" data-a="pin:m">${s.pin ? 'تغيير' : 'تعيين'}</button>`)}<hr>${sw('pin2', 'رمز السعر الخاص والإعفاء', s.pin2, `<button type="button" class="y" style="min-height:44px;padding:0 8px" data-a="pin:p">${s.pin2 ? 'تغيير' : 'تعيين'}</button>`)}${open1.m && (s.pin || R.P.bio) ? btn('lock', 'قفل الآن', 'o sm', 'lock') : ''}</section>
  <section class="card">${cHead('cloud_upload', 'G', 'النسخ الاحتياطي والتقارير', s.backupAt ? 'آخر نسخة: ' + dtt(s.backupAt) : 'البيانات محفوظة محلياً على هذا الجهاز')}<div class="g2">${btn('backup', 'نسخ الآن', '', 'backup')}${btn('restore', 'استعادة', 'o', 'restore')}</div>${btn('backup:d', 'حفظ نسخة على سحابتي (Google Drive)', 'green', 'cloud_upload')}<div class="g2">${btn('stmt', 'كشف PDF', 'o r', 'picture_as_pdf')}${btn('qrs', 'كل رموز QR', 'o au', 'qr_code_2')}${btn('csv', 'كشف Excel', 'o', 'download')}${btn('unclose', 'رجوع عن إغلاق الشهر', 'o', 'undo')}</div></section>
  <form class="card" data-f="fuel" id="fuel">${cHead('local_gas_station', 'A', 'تنبيهات الوقود والصيانة', 'ميزة اختيارية (مطفأة افتراضياً)')}<span>أسعار الكاز (دينار / لتر)</span><div class="g2">${fld('gov', 'كاز حكومي (د.ع)', s.gov, NUM)}${fld('market', 'كاز السوق (د.ع)', s.market, NUM)}</div><hr>${sw('gasOn', 'تنبيه نفاد الگاز', s.gasOn)}${s.gasOn ? `<div class="g3">${fld('stock', 'الخزين (لتر)', Math.round(H.stock(S, now())), NUM)}${fld('burn', 'صرف/ساعة', s.burn, DEC)}${fld('hours', 'ساعات/يوم', s.hours, DEC)}</div><small>${g == null ? '' : 'الوقود يكفي لقرابة ' + g.toFixed(1) + ' يوم'}</small>` : ''}<hr>${sw('oilOn', 'تذكير تبديل الدهن والفلاتر', s.oilOn)}${s.oilOn ? `${fld('oilDays', 'تبديل الدهن كل (يوم)', s.oilDays, NUM)}<div class="row sp"><small>${oil <= 0 ? 'حان موعد تبديل الدهن والفلاتر!' : 'المتبقي لتبديل الدهن: ' + oil + ' يوم'}</small>${btn('oil', 'تم التبديل', 'o sm')}</div>` : ''}<button class="btn">حفظ أسعار الكاز والتنبيهات</button></form>
  <form class="card" data-f="tpl">${cHead('message', '', 'نصوص الرسائل والوصل', 'خصّص قوالب التذكير وإيصال السداد')}<label class="fl"><textarea name="tplR">${esc(s.tplR)}</textarea><span>نص التبليغ</span></label><label class="fl"><textarea name="tplP">${esc(s.tplP)}</textarea><span>نص وصل السداد</span></label><button class="btn">حفظ النصوص</button></form>
  <section class="card">${cHead('support_agent', 'Y', 'الدعم الفني والترخيص', `النسخة: ${edName(L)}${L.amps ? ` • ${L.amps}A / ${L.cust} مشترك` : ''}`)}${L.exp && !L.why ? `<small>ينتهي في: ${dt(L.exp)}</small>` : ''}${btn('limit', 'تحديث الحد', 'o', 'sync')}${R.P.sup.map(x => link(wa(x.p, 'السلام عليكم، أحتاج دعماً فنياً لتطبيق أمبير (' + S.set.gen + ').'), esc(x.n) + ': ' + esc(x.p), 'o g')).join('')}</section>
  ${S.demo ? btn('wipe', 'مسح البيانات التجريبية والبدء من الصفر', 't r', 'delete_sweep') : ''}<button type="button" class="c m" style="padding:12px;font-size:13px" data-a="ver">أمبير — الإصدار ${VER}<br>معرّف الجهاز: <span dir="ltr">${R.P.dev}</span></button></main>`;
}
function scanPage() {
  const can = 'BarcodeDetector' in self && navigator.mediaDevices;
  return head('مسح رمز QR', 'وجّه الكاميرا نحو البطاقة الملصقة تحت الجوزة', '', '', 'go:home') + `<main class="nn"><section class="card c" style="justify-items:center;min-height:38vh;align-content:center"><video id="cam" playsinline muted hidden></video><span id="camn" class="card c" style="border:0;box-shadow:none;justify-items:center">${sq('camera_alt', 'l')}<span id="cs">${can ? 'يلزم منح إذن الكاميرا لمسح رمز QR تحت الجوزة' : 'هذا المتصفح لا يقرأ الرموز بالكاميرا. اكتب رقم الجوزة بالأسفل.'}</span></span>${can ? btn('cam', 'السماح بالكاميرا', 'w') : ''}</section>
  <form class="card" data-f="scan"><span>أو أدخل رمز الزبون / رقم الجوزة يدوياً:</span>${fld('k', 'معرّف QR أو رقم الجوزة', '', '', 'qr_code_scanner')}<button class="btn">${ic('qr_code_2', 's')}فتح حساب الزبون</button></form></main>`;
}

/* ===== التفعيل ===== */
function startPage() {
  const s = st(), P = R.P;
  return `<div class="start"><img src="icon-192.png" alt="شعار أمبير"><h1>أمبير لإدارة المولدات</h1><p>النظام المالي المتكامل للجباية والمحاسبة في العراق</p>
  <form class="card" data-f="act"><div class="row" style="justify-content:center">${sq('verified_user', 'N')}<h1 style="color:var(--ink);font-size:17px">تفعيل الترخيص</h1></div>${s.why ? `<div class="err">${ic('lock', 's')}${esc(s.why)}</div>` : ''}<button type="button" class="idb" data-a="copyid">${ic('phone_android', 's')}<span>معرّف الجهاز: <span dir="ltr">${P.dev}</span></span></button>${fld('code', 'رمز التفعيل', '', 'dir="auto" spellcheck="false"', 'key').replace('<svg class="i', '<svg style="color:var(--gold)" class="i')}<button class="btn">${ic('shield', 's')}تفعيل الآن</button>
  ${s.ro && S ? btn('look', 'عرض بياناتي وديوني (للقراءة فقط)', 'o', 'visibility') : ''}${P.trial || R.lic ? '' : btn('trial', 'بدء تجربة مجانية (يومان و20 زبوناً)', 'gold', 'rocket_launch')}<hr><div class="row sp">${btn('forgot', 'نسيت الرمز؟', 't', 'lock_reset')}${link(wa((P.sup[0] || {}).p || '07700001122', 'السلام عليكم، أرغب بتفعيل تطبيق أمبير لإدارة المولدات.\nمعرّف جهازي: ' + P.dev), 'تواصل مع الإدارة', 't g', 'send')}</div>${S ? '' : btn('restore', 'عندي نسخة احتياطية', 't', 'restore')}</form>
  <p style="font-size:12.5px">الدفع يتم خارج التطبيق (نقداً أو زين كاش)<br>بيانات زبائنك محفوظة بأمان ولا تُحذف أبداً عند القفل</p><button type="button" class="ver" data-a="ver">الإصدار ${VER}</button></div>`;
}
let vt = 0, vn = 0;
async function activate(text) {
  const w = R.wait('act', +now()); if (w) return toast('انتظر ' + w + ' ثانية قبل المحاولة مجدداً', { bad: 1 });
  try {
    const l = await R.activate(text, +now()); R.ok('act'); if (!S) S = H.demo(now()); S.set.gen = l.n || S.set.gen; if (l.p) S.set.phone = l.p; save(); await saveP(); shut(); go('home'); toast('تم تفعيل ' + l.n + ' بنجاح'); return true;
  } catch (e) { const n = R.miss('act', +now()); saveP(); toast(n ? e.message : 'تم تجاوز المحاولات المسموحة. انتظر ثم حاول مجدداً', { bad: 1 }); }
}

/* ===== لوحة المالك ===== */
const AT = () => [['gen', 'المولدات'], ['ads', 'الإعلانات'], ['bad', 'الاحتيال (' + R.P.fraud.length + ')'], ['sup', 'الدعم'], ['unl', 'رمز فتح']];
function admPage() {
  const P = R.P, first = !P.adm;
  if (!R.key) return head('لوحة إدارة التطبيق', first ? 'الإعداد الأول لكلمة سر المالك' : 'مخصصة لمالك التطبيق فقط', '', '', 'go:home') + `<main class="nn"><form class="card" data-f="${first ? 'adm1' : 'adm2'}" style="margin-top:8vh;padding:22px"><span class="sq" style="width:56px;height:56px;border-radius:50%;margin:auto">${ic('admin_panel_settings')}</span><h1 class="c">${first ? 'عيّن كلمة سر المالك لأول مرة' : 'أدخل كلمة سر مالك التطبيق'}</h1>${first ? `${fld('own', 'رمز المالك (OWN-…)', '', 'dir="ltr" spellcheck="false"', 'key')}${fld('a', 'كلمة السر', '', PW, 'lock')}${fld('b', 'تأكيد كلمة السر', '', PW, 'lock')}${fld('mail', 'بريد الاسترجاع (عند نسيان الرمز)', '', 'type="email"', 'email')}` : fld('a', 'كلمة السر', '', PW + ' autofocus', 'lock')}<button class="btn">${first ? 'حفظ والدخول' : 'دخول'}</button>${first ? '' : btn('admforgot', 'نسيت كلمة السر؟', 't', 'lock_reset')}</form></main>`;
  return head('لوحة مالك التطبيق (سرية)', 'التراخيص • الحدود • الإعلانات • الأمان', '', '', 'admout') + `<main class="nn"><div class="chips tabs">${AT().map(m => chip('at:' + m[0], m[1], V.a === m[0])).join('')}</div>${ADM[V.a]()}</main>`;
}
const here = '<small>من غير خادم: هذا يظهر على هذا الجهاز فقط، ولا يوصل لأجهزة الزبائن.</small>';
const ADM = {
  gen() {
    const P = R.P, box = (i, c, t, v) => `<div class="card" style="gap:10px"><div class="row">${sq(i, c)}<small>${t}</small></div><span class="big">${v}</span></div>`;
    return `<div class="g2">${box('electric_bolt', 'N', 'المولدات', P.gens.length)}${box('warning_amber', P.fraud.length ? 'R' : 'G', 'تنبيهات الأمان', P.fraud.length)}</div>
    <form class="card" data-f="defs"><h3>الحدود الابتدائية لأي مولدة جديدة</h3><div style="display:grid;grid-template-columns:1fr 1fr auto;gap:9px">${fld('a', 'الأمبيرات', P.defA, NUM)}${fld('c', 'المشتركين', P.defC, NUM)}<button class="btn">حفظ</button></div></form>
    <form class="card au" data-f="gen"><h3>إنشاء حساب مولدة وتوليد رمز تفعيل</h3>${fld('n', 'اسم المولدة', '')}${fld('p', 'رقم صاحب المولدة', '', TEL)}${fld('d', 'معرّف جهاز الزبون (يظهر عنده بشاشة التفعيل)', '', 'dir="ltr" spellcheck="false" maxlength="12"')}<div class="chips wr">${chip('ge:L', 'مرتبطة (شهري/سنوي)', V.ge === 'L', 'y')}${chip('ge:S', 'مستقلة (مرة واحدة)', V.ge === 'S', 'y')}</div>${ck('ai', 'تفعيل قارئ الدفاتر الذكي (Gemini AI)', false)}<button class="btn">${ic('add', 's')}إنشاء الحساب وتوليد الرمز</button></form>
    ${P.gens.map(g => { const d = Math.ceil((g.x - now()) / DAY), q = (a, c, t) => btn(`adj:${g.id}|${a}|${c}`, t, 'o sm ' + (a + c > 0 ? 'g' : 'r')); return `<section class="card"><div class="row">${sq('electric_bolt', 'l')}<div class="f"><b>${esc(g.n)}</b><br><span class="row wr" style="gap:6px">${pl(g.on ? 'فعّال' : 'موقوف', g.on ? 'ON' : 'OFF', 1)}<small>${g.e === 'L' ? 'مرتبطة • ' + (d > 0 ? 'باقي ' + d + ' يوم' : 'منتهية') : 'مستقلة • مدى الحياة'}</small></span></div>${g.p ? `<a class="sq l G" href="${tel(g.p)}" aria-label="اتصال">${ic('call', 's')}</a>` : ''}</div>
    <div class="sum" style="display:grid;justify-content:start;gap:4px"><span>الرمز: <span dir="ltr">${g.id}</span></span><small>الحدود: ${g.a} أمبير • ${g.c} مشترك</small><small>جهاز: <span dir="ltr">${g.d}</span></small>${g.e === 'L' ? `<small>ينتهي في: ${dt(g.x)}</small>` : ''}${pl('قارئ الدفاتر AI: ' + (g.ai ? 'مفعّل' : 'مقفول'), g.ai ? 'ON' : '', 1)}</div>
    ${btn('gsend:' + g.id, 'إرسال رمز التفعيل للزبون', 'green', 'send')}<small>تعديل السعة (الأمبيرات والمشتركين)</small><div class="g3">${q(100, 0, '+100 أمبير')}${q(500, 0, '+500 أمبير')}${q(1000, 0, '+1000 أمبير')}${q(-100, 0, '-100 أمبير')}${q(-500, 0, '-500 أمبير')}${q(-1000, 0, '-1000 أمبير')}</div><div class="g2" style="grid-template-columns:repeat(4,1fr)">${q(0, 50, '+50 مشترك')}${q(0, 100, '+100 مشترك')}${q(0, -50, '-50 مشترك')}${q(0, -100, '-100 مشترك')}</div><hr>
    <div class="g2">${btn('gai:' + g.id, g.ai ? 'إيقاف قارئ الدفاتر' : 'تفعيل قارئ الدفاتر', 'gold sm', 'auto_awesome')}${btn('gdev:' + g.id, 'تغيير الهاتف', 'o sm', 'phonelink_erase')}${g.e === 'L' ? btn('renew:' + g.id + '|30', 'تجديد شهر', 'green sm') + btn('renew:' + g.id + '|365', 'تجديد سنة', 'sm') : ''}${btn('gon:' + g.id, g.on ? 'إيقاف' : 'تفعيل', 'o sm ' + (g.on ? 'r' : 'g'))}${btn('gdel:' + g.id, 'حذف', 'o r sm', 'delete')}</div></section>`; }).join('')}
    <small class="c">بعد أي تجديد أو تغيير حدود، اضغط «إرسال رمز التفعيل» حتى يوصل التحديث للزبون.</small>`;
  },
  ads() { return `<form class="card au" data-f="ad"><h3>نشر إعلان (يظهر في النسختين المستقلة والمرتبطة)</h3>${here}${fld('t', 'عنوان الإعلان', '')}${fld('m', 'نص الإعلان', '')}<div class="chips wr">${[['TEXT', 'نص'], ['IMAGE', 'صورة'], ['VIDEO', 'فيديو'], ['LINK', 'رابط']].map(x => chip('adk:' + x[0], x[1], V.adsK === x[0], 'y')).join('')}</div>${V.adsK === 'TEXT' ? '' : fld('u', 'رابط الوسائط (https://…)', '', 'dir="ltr" inputmode="url"')}${fld('d', 'يُحذف تلقائياً بعد (أيام)', 7, NUM)}<button class="btn">${ic('campaign', 's')}نشر الإعلان الآن</button></form>${adsOn().map(a => `<section class="card"><div class="row"><div class="f"><b>${esc(a.t)}</b><br><small>${esc(a.m)}</small><br><small class="y">ينتهي في: ${dt(a.end)}</small></div><button type="button" class="x r" data-a="addel:${a.id}" aria-label="حذف يدوي">${ic('delete_outline')}</button></div></section>`).join('')}`; },
  bad() { return R.P.fraud.map(f => `<section class="card"><div class="row" style="align-items:start">${sq('warning', 'l R')}<div class="f"><b>${esc(f.why)}</b><br><small>${f.who ? esc(f.who) + ' • ' : ''}${dtt(f.t)} • جهاز: <span dir="ltr">${esc(f.dev)}</span></small></div>${btn('frok:' + f.id, 'تمت المعالجة', 'o sm')}</div></section>`).join('') || '<section class="card"><p>لا توجد محاولات احتيال أو تلاعب مسجلة.</p></section>'; },
  sup() { return `<form class="card" data-f="sup"><div class="row">${ic('support_agent', 's')}<h3>إضافة رقم دعم فني</h3></div>${here}${fld('n', 'الوصف (مثال: دعم مسائي)', '')}${fld('p', 'رقم الهاتف', '', TEL)}<button class="btn">إضافة</button></form>${R.P.sup.map(s => `<section class="card"><div class="row"><div class="f"><b>${esc(s.n)}</b><br><small>${esc(s.p)}</small></div><button type="button" class="x r" data-a="supdel:${s.id}" aria-label="حذف">${ic('delete_outline')}</button></div></section>`).join('')}`; },
  unl() { return `<form class="card au" data-f="mail"><div class="row">${ic('email', 's')}<h3>بريد الاسترجاع ورمز الطوارئ للمشرف</h3></div><small>لأن التطبيق يعمل دون خادم بريد، احفظ رمز الطوارئ في بريدك الإلكتروني عبر الزر أدناه لتسترجع كلمة السر عند نسيانها.</small>${fld('mail', 'بريد الاسترجاع', R.P.adm.mail, 'type="email"')}${fld('a', 'كلمة السر الحالية', '', PW)}<button class="btn">${ic('lock_reset', 's')}تحديث البريد وتوليد رمز جديد</button></form><form class="card" data-f="unl"><h3>توليد رمز فتح لمرة واحدة لمن نسي رمزه</h3>${fld('r', 'رقم الطلب (REQ-XXXX-XXXX)', '', 'dir="ltr"')}<button class="btn gold">${ic('key', 's')}توليد رمز الفتح</button><div id="ur"></div></form>`; },
};
const mailOk = m => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
async function newAdm(raw, pass, mail) { const rec = 'REC-' + four(rnd(12)); R.P.adm = { k: await R.wrap(pass, raw), r: await R.wrap(rec + '|' + mail.toLowerCase(), raw), mail }; await R.use(raw); saveP(); render(); recShow(rec, mail); }
function recShow(rec, mail) {
  const t = 'بريد الاسترجاع: ' + mail + '\nرمز الطوارئ لإعادة تعيين كلمة سر لوحة الإدارة:\n' + rec + '\n\nاحتفظ بهذه الرسالة في مكان آمن ولا تشاركها مع أحد.';
  open('حفظ رمز الطوارئ', `<p>هذا الرمز يُعرض مرة واحدة فقط ويُستخدم مع بريدك (${esc(mail)}) لإعادة تعيين كلمة سر المشرف عند نسيانها:</p><pre class="code" dir="ltr">${rec}</pre><div class="g2">${btn('copy', 'نسخ', 'o', 'content_copy')}${link('mailto:' + encodeURIComponent(mail) + '?subject=' + encodeURIComponent('رمز طوارئ إدارة تطبيق أمبير') + '&body=' + encodeURIComponent(t), 'إلى بريدي', 'o', 'email')}</div>`, () => shut(), 'حفظته', { ic: 'key', no: '' });
}
const gen = id => R.P.gens.find(g => g.id === id);
async function gsave(id, f, msg) { const g = gen(id), old = JSON.stringify(g); try { f(g); await R.issue(g, +now()); saveP(); render(); toast(msg(g)); } catch (e) { Object.assign(g, JSON.parse(old)); toast(e.message, { bad: 1 }); } }

/* ===== المساعد وقارئ الدفاتر ===== */
const GUIDE = [
  [/نصف|منتصف|وسط الشهر|يوم 20|جزء من الشهر/, 'لإضافة زبون اشترك بنصف الشهر:\n• من «الجباية» اضغط زر (+) ثم «إضافة زبون جديد».\n• اختر «يوم الاشتراك»، ثم «المتبقي لنهاية الشهر» أو «حتى يوم…».\n• يحسب التطبيق الأيام فقط ويقرّب المبلغ لأقرب 500 دينار، ثم أكّد الموافقة على السعر واحفظ.'],
  [/دفاتر|دفتر/, 'قارئ الدفاتر الذكي يقرأ صورة الدفتر الورقي ويطلع أسماء المشتركين للمراجعة.\n• يُفعَّل لحسابك من إدارة التطبيق فقط.\n• بعد التفعيل: زر (+) ثم «قارئ الدفاتر الذكي».'],
  [/درايف|drive|سحاب|نسخ|احتياط/i, 'لحفظ نسخة:\n• افتح القائمة الجانبية ثم «نسخ احتياطي الآن» أو «حفظ نسخة على السحابة (Drive)».\n• من الموبايل تطلع قائمة المشاركة، اختر Google Drive. ومن الحاسبة ينزل ملف ترفعه على Drive.\n• للاسترجاع: الإعدادات ثم «استعادة».'],
  [/عمل[ةه]|تبديل العمل|\$/, 'زر الدولار $ موجود بأعلى شاشة «الجباية» وبأعلى «لوحة المدير». ضغطة تحوّل كل المبالغ للدولار، وضغطة ثانية ترجعها للدينار. سعر الصرف تحدّثه من لوحة المدير.'],
  [/اغلاق|اغلق|ارشف|ترحيل|راس الشهر/, 'من «المدير» تحت «مقارنة الأشهر» اضغط «إغلاق الشهر وترحيل الديون للشهر الجديد». يفتح آخر 5 أيام من الشهر، ويرحّل المتبقي ديناً سابقاً.'],
  [/سعر|نوع اشتراك|تسعير/, 'سعر الأمبير لكل نوع: «المدير» ثم «الاشتراكات» ثم أيقونة القلم. والسعر الخاص لزبون واحد: افتح حسابه ثم «سعر خاص / إعفاء».'],
  [/عامل|راتب|سلف/, 'العمال والسلف والرواتب: «المدير» ثم «العمال والرواتب». السلفة تنخصم من الراتب تلقائياً عند الدفع.'],
  [/شريك|شركاء/, 'الشركاء ونسبهم: «المدير» ثم «الشركاء». تظهر حصة كل شريك من صافي الربح.'],
  [/طباع|qr|رمز الزبون|pdf/i, 'طباعة كل الرموز: القائمة الجانبية ثم «طباعة جميع رموز QR (PDF)». ورمز زبون واحد من صفحته. وتقدر تحفظها PDF من نافذة الطباعة.'],
  [/واتساب|تبليغ|رسال|تذكير/, '«تبليغ الكل» فوق قائمة المشتركين يفتح رسائل المتأخرين واحدة بعد الثانية. ونص الرسالة تغيّره من الإعدادات، «نصوص الرسائل والوصل».'],
  [/تراجع|غلط|خط[اأ]/, 'بعد أي تسديد يظهر زر «تراجع». وبعدها تلگاه بصفحة الزبون داخل «سجل الحركات».'],
  [/استيراد|excel|اكسل|csv/i, 'زر (+) ثم «استيراد من ملف Excel / CSV». الأعمدة: الاسم، الهاتف، الجوزة، الأمبير، النوع، الدين، العنوان.'],
  [/بصم|رمز المدير|قفل|حماي/, 'الأقفال: الإعدادات ثم «الحماية والبصمة»: بصمة، رمز لوحة المدير، ورمز السعر الخاص. إذا نسيت الرمز اضغط «نسيت الرمز؟» وأرسل رقم الطلب للإدارة.'],
  [/تفعيل|اشتراك التطبيق|ينتهي|حد المشترك/, () => { const s = st(); return `نسختك: ${edName(s)}${s.exp ? '، تنتهي ' + dt(s.exp) : ''}\nالحد: ${s.amps} أمبير و${s.cust} مشترك.\nلرفع الحد أو التجديد تواصل مع الإدارة من الإعدادات.`; }],
];
function answer(q) {
  const t = norm(q), T = H.totals(S), C = counts(), s = S.set, hid = locked('m');
  const tw = t.split(/[^\u0621-\u064a]+/), who = S.cust.filter(c => { const w = norm(c.name).split(/\s+/); return t.includes(norm(c.name)) || w[0].length > 2 && tw.includes(w[0]) || w.length > 1 && t.includes(w.slice(0, 2).join(' ')) || new RegExp('(جوز[هة]|رقم)\\s*' + norm(c.br).replace(/\W/g, '\\$&') + '(\\s|$)').test(t); }).slice(0, 3);
  if (who.length) return who.map(c => { const b = H.bill(S, c); return `${c.name} (جوزة ${c.br}):\n• الحالة: ${ST[b.state]}\n• ${b.rem < 0 ? 'له رصيد' : 'المطلوب'}: ${cash(Math.abs(b.rem))}\n• ${b.plan ? b.plan.name : ''}، ${c.amps} أمبير`; }).join('\n\n');
  if (/وين|اين|كيف|شلون|طريق/.test(t)) { const g = GUIDE.find(x => x[0].test(t)); if (g) return typeof g[1] === 'function' ? g[1]() : g[1]; }
  if (/ديون|مديون|متاخر|اكثر المشترك/.test(t)) { const l = owing(); return l.length ? `عليهم مبالغ: ${l.length} مشترك، والمجموع ${cash(T.rem)}.\nالأكثر ديوناً:\n` + l.slice(0, 5).map((x, i) => `${i + 1}. ${x[0].name} (جوزة ${x[0].br}): ${cash(x[1].rem)}`).join('\n') : 'ماكو ديون حالياً، الكل واصل.'; }
  if (/ربح|ارباح|ملخص|مالي|مصروف|مصاريف|دخل|تحصيل|جباي/.test(t)) return hid ? 'أرقام الربح داخل لوحة المدير وهي مقفلة. افتحها أولاً من تبويب «المدير».' : `ملخص ${mName(S.month)}:\n• مدخول الشهر الكامل: ${cash(T.due)}\n• المحصَّل: ${cash(T.col)}\n• الديون المتبقية: ${cash(T.rem)}\n• المصاريف: ${cash(T.exp)}\n• صافي الربح: ${cash(T.net)}\n• سددوا ${C.paid} من ${C.n} مشترك`;
  if (/گاز|كاز|غاز|وقود|دهن/.test(t)) { const g = H.gasDays(S, now()); return `سعر الكاز الحكومي ${nf(s.gov)} والسوق ${nf(s.market)} د.ع للتر.\nمصروف الگاز هذا الشهر: ${cash(T.by.GAS || 0)}.\n${s.gasOn && g != null ? 'الخزين يكفي لقرابة ' + g.toFixed(1) + ' يوم.' : 'لتعرف كم يوم يكفيك الگاز، شغّل «تنبيه نفاد الگاز» من الإعدادات.'}`; }
  if (/قاص[هة]|محفظ|رصيد/.test(t)) return `الرصيد الحالي في القاصة: ${cash(T.cash)}.\nالإيداع والسحب والمصاريف من تبويب «المحفظة».`;
  if (/كم مشترك|عدد|امبير|حمل|سع[هة]/.test(t)) return `عندك ${C.n} مشترك فعّال، يسحبون ${T.amps} أمبير من سعة ${s.cap}.\nالمتاح: ${s.cap - T.amps} أمبير.`;
  const g = GUIDE.find(x => x[0].test(t)); if (g) return typeof g[1] === 'function' ? g[1]() : g[1];
  return 'ما گدرت أفهم السؤال. اسألني مثلاً عن: ديون المشتركين، أرباح الشهر، اسم زبون معين، القاصة، الگاز، النسخ الاحتياطي، أو مكان أي ميزة بالتطبيق.';
}
async function gem(parts, schema) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': R.P.gem }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: schema ? { responseMimeType: 'application/json', responseSchema: schema } : {} }), signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error(r.status === 400 || r.status === 403 ? 'مفتاح Gemini غير صحيح أو غير مسموح' : r.status === 429 ? 'انتهت حصة Gemini المجانية لهذا اليوم' : 'تعذر الاتصال بمساعد أمبير الذكي. تحقق من الإنترنت وحاول مجدداً.');
  const j = await r.json(), t = (((j.candidates || [])[0] || {}).content || { parts: [] }).parts.map(p => p.text || '').join(''); if (!t.trim()) throw Error('لم يصل رد من المساعد الذكي. حاول صياغة السؤال مرة أخرى.'); return t;
}
const LIVE = () => { const T = H.totals(S), C = counts(); return `المولدة: ${S.set.gen}. الشهر: ${mName(S.month)}. المشتركون ${C.n}: مسدد ${C.paid}، جزئي ${C.part}، غير مسدد ${C.late}. الحمل ${T.amps} من ${S.set.cap} أمبير. ${locked('m') ? 'أرقام الربح مقفلة برمز المدير، لا تذكرها.' : `المدخول الكامل ${T.due}، المحصل ${T.col}، المتبقي ${T.rem}، المصاريف ${T.exp}، صافي الربح ${T.net}، القاصة ${T.cash} دينار.`} أكثر الديون: ${owing().slice(0, 10).map(x => x[0].name + ' ' + x[1].rem).join('، ')}. الأسعار: ${S.plans.map(p => p.name + ' ' + p.price).join('، ')}.`; };
async function askAi(q) {
  if (!q || V.busy) return; V.chat.push([1, q]); let a = '';
  if (R.P.gem) { V.busy = true; render(); try { a = await gem([{ text: 'أنت «مساعد أمبير الذكي» داخل تطبيق «أمبير» لإدارة المولدات الأهلية في العراق. جاوب بالعربية باختصار ووضوح، ولا تخترع أرقاماً أو أسماء غير موجودة، ولا تكشف كلمات سر أو طرق تجاوز الحماية.\nدليل الميزات:\n' + GUIDE.filter(g => typeof g[1] === 'string').map(g => g[1]).join('\n') + '\nالبيانات الحية: ' + LIVE() + '\nالسؤال: ' + q }]); a = a.replace(/\*\*/g, ''); } catch (e) { a = (e.name === 'TimeoutError' ? 'انتهى وقت انتظار الرد.' : e.message) + '\n\n' + answer(q); } V.busy = false; } else a = answer(q);
  V.chat.push([0, a]); if (V.tab === 'ai') { render(); scrollTo(0, 1e6); }
}
const QS = ['ملخص مالي للمولدة هذا الشهر', 'من هم أكثر المشتركين ديوناً؟', 'أين أجد خيار تبديل العملة للدولار؟', 'كيف أحفظ نسخة على Google Drive؟', 'كيف أضيف زبوناً اشترك بنصف الشهر؟', 'كيف أفعل قارئ الدفاتر الذكي؟'];
function aiPage() {
  return head('مساعد أمبير الذكي', 'اسأل عن التطبيق أو بيانات ' + esc(S.set.gen || 'مولدتك'), V.chat.length ? ib('aiclr', 'delete_sweep', 'مسح المحادثة', 'gd') : '', `<div style="margin-top:9px">${pl(st().ro ? 'وضع القراءة فقط' : 'متصل بالبيانات الحالية للمولدة', '', 1).replace('class="pl', 'style="background:#10a06d4d;border-color:#10a06daa;color:#c9f3e0" class="pl')}</div>`, 'go:home') + `<main style="padding-bottom:100px">${V.chat.length ? `<div class="chat">${V.chat.map(m => `<div class="msg ${m[0] ? 'me' : ''}">${esc(m[1])}</div>`).join('')}${V.busy ? '<div class="msg m">يكتب الرد…</div>' : ''}</div>` : `<section class="card au c" style="justify-items:center;padding:20px"><span class="sq" style="width:54px;height:54px;border-radius:50%;background:var(--navy);color:var(--gold2)">${ic('auto_awesome')}</span><h1>أهلاً بك! شلون أكدر أساعدك؟</h1><small>اسألني عن مكان أي ميزة أو كيفية استخدامها، أو عن ديون المشتركين والأرباح والگاز والنسخ الاحتياطي.</small></section>`}<span>أسئلة سريعة مقترحة:</span><div class="chips wr">${QS.map((q, i) => `<button type="button" class="btn o sm" data-a="q:${i}">${ic('auto_awesome', 'xs y')}${q}</button>`).join('')}</div><button type="button" class="m c" style="font-size:12.5px;min-height:44px" data-a="gemkey">${R.P.gem ? 'مربوط بـ Gemini — تغيير المفتاح' : 'الأجوبة من بيانات مولدتك مباشرة. لأجوبة أوسع اربط Gemini'}</button></main><form class="ask" data-f="ai"><input name="q" placeholder="اكتب سؤالك هنا..." aria-label="اكتب سؤالك هنا" autocomplete="off"><button aria-label="إرسال السؤال">${ic('send').replace('<svg', '<svg style="transform:scaleX(-1)"')}</button></form>`;
}
const dbill = d => { const D = H.dim(S.month), p = S.plans.find(x => x.id === d.plan); return H.bill(S, { plan: d.plan, amps: d.amps || 0, from: d.day > 1 ? d.day : 1, used: 0, st: 'A', prev: d.prev || 0, paid: 0, fines: 0, disc: 0, special: null, free: false, over: 0 }); };
function ledPage() {
  const ok = drafts.filter(d => d.ok).length;
  return head('قارئ الدفاتر الذكي (AI)', 'Gemini يقرأ الدفتر وتراجعه قبل الإدراج', drafts.length ? pl(drafts.length + ' مسودة') : '', '', 'go:home') + `<main class="nn"><section class="card au c" style="justify-items:center">${sq('document_scanner', 'l Y')}<h2>تحويل الدفتر الورقي إلى بيانات رقمية</h2><small>صوّر الصفحة بإضاءة واضحة، سيستخرج الاسم، الهاتف، الجوزة، الأمبير، الدين والتاريخ مع حساب دقيق لوسط الشهر.</small>${V.busy ? '<b>جارٍ قراءة الصفحة…</b>' : `<div class="g2" style="width:100%">${btn('ledcam', 'تصوير الدفتر', '', 'camera_alt')}${btn('ledpic', 'من الاستوديو', 'o', 'photo_library')}</div>`}<button type="button" class="m" style="min-height:44px;font-size:13px" data-a="gemkey">${R.P.gem ? 'مربوط بـ Gemini — تغيير المفتاح' : 'يحتاج مفتاح Gemini مجاني — اضغط لربطه'}</button></section>
  ${drafts.length ? `<div class="row sp"><h2>المشتركون للمراجعة والتعديل (${drafts.length})</h2>${btn('ledclr', 'مسح', 't r sm', 'delete_sweep')}</div>` + drafts.map(d => { const b = dbill(d); return `<section class="card ${d.ok ? '' : 'au'}"><div class="row sp">${pl(d.ok ? 'موافق عليه للإدراج' : 'بانتظار مراجعة المضيف', d.ok ? 'ON' : 'y', 1)}<span class="row" style="gap:0"><button type="button" class="x" data-a="lede:${d.id}" aria-label="تعديل">${ic('edit', 's')}</button><button type="button" class="x r" data-a="ledx:${d.id}" aria-label="حذف">${ic('delete', 's')}</button></span></div><b>${esc(d.name)}</b><small>جوزة ${esc(d.br || '؟')} • ${d.amps || '؟'} أمبير • ${esc((S.plans.find(p => p.id === d.plan) || {}).name || '')} • ${esc(d.phone || 'بلا هاتف')}${d.note ? '<br>ملاحظة القراءة: ' + esc(d.note) : ''}</small><div class="sum"><small>اشتراك هذا الشهر (${b.days}/${b.D} يوم):</small><span class="num">${cash(b.charge)}</span></div>${b.days < b.D ? `<small>المعادلة: (${nf(b.full)} × ${b.days}) ÷ ${b.D} = ${cash(b.charge)}</small>` : ''}${d.prev ? `<small>المجموع مع الدين السابق: ${cash(b.rem)}</small>` : ''}<label class="ck"><input type="checkbox" data-led="${d.id}" ${d.ok ? 'checked' : ''}>أوافق على السعر المحسوب</label></section>`; }).join('') + `<div class="g2">${btn('ledlater', 'حفظ لاحقاً', 'o', 'bookmark_added')}${btn('ledin', 'إدراج الموافق (' + ok + ')', 'green', 'check_circle', !ok)}</div>` : ''}</main>`;
}
const saveD = () => store('drafts', JSON.stringify(drafts));
async function ledRead(f) {
  if (!R.P.gem) return A.gemkey();
  V.busy = true; render();
  try {
    let img; try { const b = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); img = c.toDataURL('image/jpeg', .85).split(',')[1]; } catch (e) { throw Error('تعذر فتح الصورة المختارة. اختر صورة واضحة أخرى.'); }
    const T = { type: 'STRING' }, I = { type: 'INTEGER' }, l = JSON.parse(await gem([{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: 'هذه صفحة من دفتر جباية مولدة كهرباء أهلية في العراق. استخرج كل مشترك مكتوب: name الاسم، phone الهاتف، breaker رقم الجوزة، amps الأمبير، debt الدين السابق بالدينار، day يوم الاشتراك من الشهر إن وجد، plan نوع الاشتراك (' + S.plans.map(p => p.name).join('، ') + ')، note أي شك بالقراءة. لا تخترع ما ليس مكتوباً، واترك المجهول فارغاً أو صفراً.' }], { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: T, phone: T, breaker: T, amps: I, debt: I, day: I, plan: T, note: T }, required: ['name'] } }));
    const D = H.dim(S.month), n = (Array.isArray(l) ? l : []).filter(x => x && String(x.name || '').trim()).map((x, i) => ({ id: Date.now() + i, name: String(x.name).trim().slice(0, 80), phone: latin(x.phone || '').replace(/[^\d+]/g, ''), br: latin(x.breaker || '').trim(), amps: Math.max(0, x.amps | 0), prev: Math.max(0, x.debt | 0), day: x.day > 1 && x.day <= D ? x.day | 0 : 1, plan: (S.plans.find(p => norm(p.name) === norm(x.plan || '')) || S.plans[0] || {}).id, note: String(x.note || '').slice(0, 200), ok: false }));
    if (!n.length) throw Error('لم يتم العثور على أسماء مشتركين واضحة في الصورة. حاول تصوير الصفحة بإضاءة أفضل.');
    drafts = n.concat(drafts); saveD(); toast('تم استخراج ' + n.length + ' مشترك للمراجعة والتعديل قبل الإدراج');
  } catch (e) { toast(e.name === 'TimeoutError' ? 'انتهى وقت الاتصال بالذكاء الاصطناعي. تحقق من الإنترنت وأعد المحاولة.' : e instanceof SyntaxError || e instanceof TypeError ? 'تعذرت قراءة الدفتر بالذكاء الاصطناعي. حاول مجدداً.' : e.message, { bad: 1 }); }
  V.busy = false; render();
}

/* ===== التنقل ===== */
const NAV = [['home', 'الجباية', 'receipt_long'], ['mgr', 'المدير', 'dashboard'], ['scan', '', 'qr_code_scanner'], ['wal', 'المحفظة', 'account_balance_wallet'], ['set', 'الإعدادات', 'settings']];
const PAGES = { home, mgr, wal: walPage, set: setPage, scan: scanPage, ai: aiPage, led: ledPage, adm: admPage };
let prev = '', kept = '';
// يفحص تاريخ الجهاز ويحفظ آخر وقت وصل له، حتى لو انعاد فتح الصفحة
function tick() { const P = R.P; R.clock(now()); const k = [P.lock, P.tam, Math.floor(P.wall / 6e4)].join(); if (k !== kept) { kept = k; saveP(); } }
function render() {
  tick(); const s = st(), adm = V.tab === 'adm';
  if (!adm && !(S && (s.on || s.ro && V.look))) { app.innerHTML = startPage(); app.style.maxWidth = 'none'; prev = ''; return; }
  app.style.maxWidth = ''; const k = V.tab + V.cust + V.m + V.a, y = scrollY;
  app.innerHTML = (V.cust ? custPage() : PAGES[V.tab]()) + (!V.cust && ['home', 'mgr', 'wal'].includes(V.tab) ? `<nav aria-label="الأقسام">${NAV.map(n => n[0] === 'scan' ? `<button type="button" class="scan" data-a="go:scan" aria-label="مسح رمز QR">${ic(n[2])}</button>` : `<button type="button" class="${V.tab === n[0] ? 'on' : ''}" data-a="go:${n[0]}"><i>${ic(n[2])}</i>${n[1]}</button>`).join('')}</nav>` : '');
  const t = app.querySelector('.tabs .on'); if (t) t.scrollIntoView({ inline: 'center', block: 'nearest' });
  scrollTo(0, k === prev ? y : 0); prev = k;
}
const go = (tab, c) => { const h = c ? '#c-' + c : '#' + tab; if (location.hash === h) route(); else location.hash = h; };
function route() {
  const h = location.hash.slice(1); if (h.startsWith('t=')) { history.replaceState(null, '', '#home'); V.tab = 'home'; render(); return activate('#' + h); }
  V.cust = 0; shut(); if (h !== 'adm') R.key = null;
  if (/^c-\d+$/.test(h)) { V.tab = 'home'; V.cust = +h.slice(2); } else V.tab = h in PAGES ? h : 'home';
  if (V.tab === 'adm' && !V.adm) V.tab = 'home';   // اللوحة تنفتح بسبع ضغطات فقط
  if (V.tab === 'led' && !st().ai) V.tab = 'home';
  render();
}
addEventListener('hashchange', route);
setInterval(() => { if (!R.P || document.hidden) return; const w = st().on; tick(); if (!dlg.open && !ask.open && (w !== st().on || R.P.tam) && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) render(); }, 60000);

/* ===== الطباعة والملفات ===== */
function doPrint(h) { $('#print').innerHTML = h; setTimeout(() => print(), 60); }
function file(name, data, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); }
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'] || qrcode.stringToBytes;
const qrMk = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q; };
const qrSvg = t => qrMk(t).createSvgTag({ cellSize: 4, margin: 8, scalable: true }).replace(/fill="black"/g, 'fill="#0e2038"');
const qrCard = c => `<div>${qrSvg(c.uid)}<br><b>${esc(c.name)}</b><br>جوزة ${esc(c.br)}<br><small>${esc(S.set.gen)}</small></div>`;
function qrPng(c) {   // بطاقة الزبون صورة
  const q = qrMk(c.uid), n = q.getModuleCount(), k = Math.floor(440 / n), w = 560, m = (w - k * n) / 2, v = document.createElement('canvas'), x = v.getContext('2d'); v.width = w; v.height = 680; x.fillStyle = '#fff'; x.fillRect(0, 0, w, 680); x.fillStyle = '#0e2038';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(m + j * k, 40 + i * k, k, k);
  x.textAlign = 'center'; x.direction = 'rtl'; x.font = '600 32px Cairo, system-ui, Tahoma'; x.fillText(c.name, w / 2, 555, 520); x.font = '24px Cairo, system-ui, Tahoma'; x.fillText('جوزة ' + c.br + (c.phone ? ' • ' + c.phone : ''), w / 2, 600, 520); x.fillText(S.set.gen, w / 2, 645, 520);
  return new Promise(r => v.toBlob(r, 'image/png'));
}
async function share(f, title) { try { if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title }); return 1; } } catch (e) { if (e.name === 'AbortError') return -1; } return 0; }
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
  const k = latin(code).trim(), c = S.cust.find(x => x.uid === k) || S.cust.find(x => x.br === k && x.st !== 'E');
  if (!c) { toast('لم يُعثر على زبون مطابق للرمز: ' + k.slice(0, 40), { bad: 1 }); return false; } go('home', c.id); return true;
}

/* ===== الأوامر ===== */
// أوامر تحتاج رمز المدير إذا كان معيّناً، وأوامر تتوقف بوضع القراءة فقط
const LOCKED = ['del', 'undoask', 'undo', 'plan', 'worker', 'partner', 'delpartner', 'adv', 'sal', 'unwal', 'month', 'restore', 'wipe', 'unclose', 'pin', 'rate', 'sumry'];
const WRITE = ['add', 'new', 'quick', 'import', 'edit', 'pay', 'full', 'undoask', 'fine', 'price', 'st', 'del', 'plan', 'worker', 'partner', 'delpartner', 'adv', 'sal', 'sp', 'unwal', 'month', 'prices', 'unclose', 'ledin', 'ledcam', 'ledpic'];
const FREE1 = { undo: 1 };   // التراجع الفوري بعد الدفع مسموح للجابي
function custForm(c, quick) {
  const D = H.dim(S.month), d = H.dayIn(S, now()), nb = String(Math.max(100, ...S.cust.map(x => /^\d{1,6}$/.test(x.br) ? +x.br : 0)) + 1);
  if (!S.plans.length) return toast('أضف نوع اشتراك أولاً من لوحة المدير', { bad: 1 });
  let plan = (c || S.plans[0]).plan || S.plans[0].id, mode = 'full', day = d, okd = true, free = false;
  const calc = v => H.bill(S, { plan, amps: num(v.amps) || 0, from: mode === 'to' ? D + 1 : mode === 'from' ? day : 1, used: mode === 'to' ? day : 0, st: 'A', prev: 0, paid: 0, fines: 0, disc: num(v.disc) || 0, special: null, free, over: 0 });
  open(c ? 'تعديل بيانات الزبون' : '', `${c ? '' : `<div class="row sp"><h2 style="font-size:19px">${quick ? 'إدخال سريع متتالٍ' : 'إضافة مشترك جديد'}</h2>${sw('quick', 'وضع سريع', quick)}</div>`}<span>نوع الاشتراك:</span><div class="chips wr" id="pls"></div>${fld('name', 'اسم الزبون *', c ? c.name : '', 'autofocus', c ? '' : 'person')}<div class="g2">${fld('br', 'رقم الجوزة *', c ? c.br : nb)}${fld('amps', 'الأمبيرات *', c ? c.amps : 5, NUM)}</div>${quick ? '' : fld('phone', 'رقم الهاتف', c ? c.phone : '', TEL, c ? '' : 'phone') + fld('addr', 'العنوان / الفرع / رقم الدار', c ? c.addr : '', '', c ? '' : 'location_on')}
  ${c || quick ? '' : `${fld('prev', 'دين قديم مرحّل (اختياري)', '', NUM)}<section class="card"><div class="row">${ic('calendar_month', 's')}<span>تاريخ وحساب الاشتراك لهذا الشهر (أيام الشهر: ${D})</span></div><div id="dys" class="list"></div>${sw('free', 'اشتراك مجاني (إعفاء)', false)}</section>${fld('disc', 'خصم من السعر (د.ع) – برمز المدير', '', NUM)}`}
  ${quick ? '' : c ? `<label class="fl"><textarea name="notes" style="min-height:90px">${esc(c.notes)}</textarea><span>ملاحظات</span></label>` : fld('notes', 'ملاحظات', '')}${c ? '' : '<div id="calc" class="list"></div>'}`, async (v, f) => {
    const o = { name: v.name, br: latin(v.br), amps: num(v.amps), plan };
    if (!quick) Object.assign(o, { phone: latin(v.phone), addr: v.addr, notes: v.notes });
    if (!c) {
      o.prev = num(v.prev); if (!(o.prev >= 0)) return toast('الدين القديم غير صحيح', { bad: 1 });
      if (!quick) { o.disc = num(v.disc); if (!(o.disc >= 0)) return toast('الخصم غير صحيح', { bad: 1 }); if ((o.disc || free) && !hold(() => f.requestSubmit())) return; o.free = free; if (mode === 'from') o.from = day; if (mode === 'to') { o.used = day; o.from = D + 1; } }
      if (!okd) return toast('أكّد موافقة المضيف أولاً', { bad: 1 });
    }
    const same = o.phone && S.cust.find(x => x.phone === o.phone && x !== c && x.st !== 'E');
    if (same && !await sure('الهاتف مسجل باسم: ' + esc(same.name) + ' (جوزة ' + esc(same.br) + '). تكمل؟', 'نعم، أكمل', '')) return;
    const r = act(() => { lim(c ? o.amps - c.amps : o.amps, c ? 0 : 1); return c ? H.editCust(S, c.id, o, now()) : H.addCust(S, o, now()); }, c ? 'تم حفظ التعديلات' : 'تم حفظ الزبون ' + o.name); if (!r) return;
    if (quick) { f.elements.name.value = ''; f.elements.br.value = /^\d+$/.test(o.br) ? +o.br + 1 : ''; f.elements.name.focus(); draw(); } else shut();
  }, c ? 'حفظ' : quick ? 'حفظ والتالي' : 'حفظ الزبون', { sheet: !c, no: quick ? 'إنهاء' : undefined });
  const f = dlg.firstChild;
  function draw() {
    const v = vals(f);
    $('#pls').innerHTML = S.plans.map(p => chip('_pl:' + p.id, esc(p.name) + ' (' + nf(p.price) + ')', p.id === plan)).join(''); if (c) return;
    if (!quick) $('#dys').innerHTML = `<div class="row sp"><span>يوم الاشتراك:</span><span class="row"><button type="button" class="x" data-a="_d:${day - 1}" aria-label="يوم أقل">${ic('remove')}</button>${pl('يوم ' + day, 'y')}<button type="button" class="x" data-a="_d:${day + 1}" aria-label="يوم أكثر">${ic('add')}</button></span></div><div class="chips wr">${[1, 10, 15, 20].filter(x => x !== d).map(x => chip('_d:' + x, x, x === day)).join('')}${chip('_d:' + d, 'اليوم (' + d + ')', day === d)}</div><div class="chips">${chip('_m:full', 'شهر كامل (' + D + ' يوم)', mode === 'full', 'y')}${chip('_m:to', 'حتى يوم ' + day + ' (' + day + ' يوم)', mode === 'to', 'y')}${chip('_m:from', 'المتبقي لنهاية الشهر (' + (D - day + 1) + ' يوم)', mode === 'from', 'y')}</div>`;
    const b = calc(v);
    $('#calc').innerHTML = `<div class="sum"><span class="y">${b.days < b.D ? 'المبلغ المحسوب الدقيق:' : 'مبلغ هذا الشهر:'}</span><span class="big num">${nf(b.charge - b.disc)} دينار</span></div>${b.days < b.D && !free ? `<small>المعادلة: (${nf(b.full)} × ${b.days} يوم) ÷ ${b.D} = ${nf(b.charge)} د.ع (مقرّب لأقرب 500 د.ع)</small><label class="ck"><input type="checkbox" id="okd" ${okd ? 'checked' : ''}>موافقة المضيف على السعر المحسوب (${nf(b.charge)} د.ع)</label>` : ''}`;
  }
  A._pl = x => { plan = +x; const p = S.plans.find(q => q.id === plan); if (p.fix && !c) f.elements.amps.value = p.fix; draw(); };
  A._d = x => { day = Math.max(1, Math.min(D, +x)); okd = mode === 'full'; draw(); }; A._m = x => { mode = x; okd = x === 'full'; draw(); };
  SW.quick = on => custForm(null, on); SW.free = (on, el) => { if (on && locked(pk())) { el.checked = false; return hold(() => { el.checked = free = true; draw(); }); } free = on; draw(); };
  f.oninput = e => { if (e.target.id !== 'okd' && e.target.type !== 'checkbox') draw(); }; f.onchange = e => { if (e.target.id === 'okd') okd = e.target.checked; }; draw();
}
const SW = {   // المفاتيح
  async bio(on, el) {
    el.checked = !on; if (!on) return gate('m', () => { R.P.bio = ''; saveP(); render(); toast('توقفت حماية البصمة'); });
    if (!bioCan()) return toast('هذا المتصفح لا يدعم البصمة. استعمل رمز لوحة المدير', { bad: 1 });
    try { R.P.bio = await bioNew(); open1.m = true; saveP(); render(); toast('تم تفعيل حماية لوحة المدير بالبصمة'); } catch (e) { toast('لم تتفعل البصمة. تأكد أن الجهاز بيه بصمة أو قفل شاشة', { bad: 1 }); }
  },
  pin(on, el) { el.checked = !on; if (on) return A.pin('m'); gate('m', async () => { if (await sure('إلغاء رمز لوحة المدير؟ يصير كل من يفتح الجهاز يشوف الأرباح.', 'إلغاء الرمز')) act(() => { S.set.pin = ''; }, 'تم إلغاء الرمز', { ro: 1 }); }); },
  pin2(on, el) { el.checked = !on; if (on) return A.pin('p'); gate('p', () => act(() => { S.set.pin2 = ''; }, 'تم إلغاء الرمز', { ro: 1 })); },
  gasOn(on) { act(() => { S.set.gasOn = on; }); }, oilOn(on) { act(() => { S.set.oilOn = on; if (on) S.set.oilAt = +now(); }); },
};
function paid(t, name) { toast('تم تسديد ' + nf(t.amt) + ' د.ع من ' + name, { undo: t.id, receipt: t.id }); }
const A = {
  shut, look() { V.look = true; go('home'); }, unlook() { V.look = false; render(); }, trial() { const P = R.P; if (P.trial || R.lic) return toast('تم استخدام الفترة التجريبية مسبقاً على هذا الهاتف', { bad: 1 }); P.trial = P.wall = +now(); if (!S) S = H.demo(now()); save(); saveP(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); go('home'); toast('تم بدء الفترة التجريبية (يومان و20 زبوناً)'); },
  async copyid() { try { await navigator.clipboard.writeText(R.P.dev); toast('تم نسخ معرّف الجهاز'); } catch (e) { toast('تعذر النسخ', { bad: 1 }); } },
  ver() { const t = Date.now(); vn = t - vt < 900 ? vn + 1 : 1; vt = t; if (vn >= 7) { vn = 0; V.adm = true; go('adm'); } },
  forgot() {
    const P = R.P; if (!P.req) { P.req = 'REQ-' + P.dev.slice(0, 4) + '-' + (Math.floor(now() / 6e4) % 9000 + 1000); saveP(); }
    open('فتح القفل / نسيت الرمز', `<p class="m">تواصل مع مالك التطبيق وأعطه رقم الطلب التالي ليمنحك رمز فتح لمرة واحدة:</p><pre class="code" dir="ltr">${P.req}</pre>${fld('u', 'رمز الفتح (UNL-XXXX-XXXX)', '', 'dir="ltr" spellcheck="false"')}${link(wa((P.sup[0] || {}).p || '07700001122', 'طلب رمز فتح لمرة واحدة لتطبيق أمبير:\nرقم الطلب: ' + P.req), 'إرسال بالواتساب', 't g', 'send')}`, async v => {
      const w = R.wait('unl', +now()); if (w) return toast('انتظر ' + w + ' ثانية قبل المحاولة مجدداً', { bad: 1 });
      if (latin(v.u).toUpperCase().replace(/\s/g, '') !== await R.unlockCode(P.req)) { const n = R.miss('unl', +now()); saveP(); return toast(n ? 'رمز الفتح غير صحيح (متبقي ' + n + ')' : 'تم تجاوز المحاولات المسموحة', { bad: 1 }); }
      R.ok('unl'); R.ok('pinm'); R.ok('pinp'); P.req = P.bio = ''; saveP(); if (S) { S.set.pin = S.set.pin2 = ''; save(); } shut(); render(); toast('تم فتح القفل وإلغاء الرمز المنسي');
    }, 'فتح القفل', { ic: 'lock_reset' });
  },
  async bio() { try { await bioAsk(); open1.m = true; render(); } catch (e) { toast('لم تُقرأ البصمة. حاول مرة ثانية', { bad: 1 }); } }, pinm() { gate('m'); },
  menu() {
    const s = st(), it = (a, i, t, c) => `<button type="button" class="it" data-a="${a}">${ic(i, c || '')}<span>${t}</span></button>`; stopCam(); dlg.className = 'side';
    dlg.innerHTML = `<div class="hd"><img src="icon-192.png" alt=""><h2>${esc(S.set.gen || 'مولدتي')}</h2><b>${esc(S.set.owner)}</b>${pl(s.trial ? 'نسخة تجريبية (حد 20 زبوناً)' : 'النسخة: ' + edName(s))}</div><div style="padding:12px 0">${it('go:ai', 'auto_awesome', 'مساعد أمبير الذكي', 'y')}${it('go:set', 'settings', 'الملف الشخصي والإعدادات')}${it('qrs', 'qr_code_2', 'طباعة جميع رموز QR (PDF)')}${it('stmt', 'picture_as_pdf', 'تصدير جباية الشهر (PDF)', 'r')}${it('backup', 'backup', 'نسخ احتياطي الآن', 'g')}${it('backup:d', 'cloud_upload', 'حفظ نسخة على السحابة (Drive)')}<hr><a class="it" target="_blank" rel="noopener" href="${esc(wa((R.P.sup[0] || {}).p || '', 'السلام عليكم، أحتاج مساعدة في تطبيق أمبير (' + S.set.gen + ').'))}">${ic('support_agent', 'g')}<span>الدعم الفني (واتساب)</span></a></div>`;
    if (!dlg.open) dlg.showModal();
  },
  go(t) { shut(); go(t); }, c(id) { go('home', id); },
  f(k) { V.f = k; shown = 60; if (V.tab !== 'home') { go('home'); return setTimeout(() => $('#lst').scrollIntoView(), 80); } const y = $('#list').getBoundingClientRect().top; $('#list').innerHTML = listHtml(); if (y > innerHeight * .8 || y < 0) scrollTo({ top: scrollY + $('#lst').getBoundingClientRect().top - 185, behavior: 'smooth' }); }, more() { shown += 100; $('#list').innerHTML = listHtml(); },
  m(k) { V.m = k; render(); }, w(k) { V.w = k; render(); }, wt(k) { V.wt = k; render(); }, nd(k) { V.nd = +k; render(); }, view(k) { act(() => { S.set.view = k; }, '', { ro: 1 }); }, usd() { act(() => { S.set.usd = !S.set.usd; }, '', { ro: 1 }); }, who(id) { const w = S.workers.find(x => x.id === +id); act(() => { S.set.worker = S.set.worker === +id ? 0 : +id; }, S.set.worker === +id ? 'العامل النشط: المدير' : 'تم اختيار العامل النشط: ' + w.name); },
  pw(k) { const t = PWR.find(p => p[0] === k)[1]; act(() => { S.set.power = k; H.log(S, now(), 'تغيير حالة المولدة إلى: ' + t); }, 'حالة المولدة الآن: ' + t); },
  notes() { const l = adsOn(); open('الإشعارات والإعلانات', l.map(a => `<section class="card" style="border-color:${R.P.read.includes(a.id) ? 'var(--line)' : '#f3b4bc'}"><div class="row sp"><b>${esc(a.t)}</b>${R.P.read.includes(a.id) ? '' : pl('جديد', 'OFF', 1)}</div><small>${esc(a.m)}</small>${media(a)}<small>بتاريخ: ${dt(a.at)}</small></section>`).join('') || '<p class="empty">لا توجد إشعارات جديدة حالياً.</p>', () => shut(), 'تم', { ic: 'notifications_active', icc: 'n', no: '' }); if (unread()) { R.P.read = l.map(a => a.id); saveP(); render(); } },
  hidead(id) { R.P.hide.push(+id); saveP(); render(); },
  prices() { const s = S.set; open('تأكيد أسعار الشهر الجديد', `<small>أسعار الأمبير الحالية:</small><pre style="background:var(--blue)">${S.plans.map(p => '• ' + esc(p.name) + ': ' + nf(p.price) + ' دينار').join('\n')}</pre>${fld('gov', 'سعر الكاز الحكومي (د.ع/لتر)', s.gov, NUM)}${fld('market', 'سعر كاز السوق (د.ع/لتر)', s.market, NUM)}<small>سعر الأمبير للشهر القادم تغيّره بنافذة إغلاق الشهر.</small>`, v => { const g = num(v.gov), m = num(v.market); if (!(g >= 0 && m >= 0)) return toast('اكتب أسعاراً صحيحة', { bad: 1 }); if (act(() => { Object.assign(s, { gov: g, market: m, priceMk: S.month }); }, 'تم تأكيد أسعار الأمبير والكاز الحكومي والسوقي لهذا الشهر')) shut(); }, 'تأكيد الأسعار', { ic: 'price_change', no: 'لاحقاً' }); },
  add() { const ai = st().ai; open('إضافة مشتركين', btn('new', 'إضافة زبون جديد', 'w', 'add') + btn('quick', 'إدخال سريع متتالٍ (جوزة تلقائية)', 'gold w', 'bolt') + btn('import', 'استيراد من ملف Excel / CSV', 'o w', 'upload_file') + (ai ? btn('go:led', 'قارئ الدفاتر الذكي (Gemini)', 'o au w', 'auto_awesome') : btn('noled', 'قارئ الدفاتر الذكي — يُفعَّل من إدارة التطبيق', 'soft w m', 'lock'))); },
  noled() { toast('ميزة قارئ الدفاتر الذكي تُفعَّل لهذا الحساب من إدارة التطبيق.'); },
  new() { custForm(); }, quick() { custForm(null, 1); }, edit(id) { custForm(cust(id)); },
  full(id) { const c = cust(id), b = H.bill(S, c); if (b.rem <= 0) return toast('لا يوجد مبلغ متبقي للتسديد'); const t = act(() => H.pay(S, c.id, b.rem, now(), '')); if (t) paid(t, c.name); },
  pay(id) {
    const c = cust(id), b = H.bill(S, c), r = Math.max(0, b.rem);
    open('تسديد جزئي', `<p class="m">المتبقي الحالي: ${nf(r)} دينار</p>${fld('amt', 'المبلغ المدفوع (دينار)', '', NUM + ' autofocus')}<small id="after"></small>`, async v => {
      const a = num(v.amt); let cr = false;
      if (a > b.rem) { cr = await sure('المبلغ أكثر من المتبقي بـ ' + nf(a - r) + ' د.ع. نحسب الزائد رصيداً للشهر القادم؟', 'نعم، رصيد له', 'green'); if (!cr) return; }
      const t = act(() => H.pay(S, c.id, a, now(), '', cr)); if (t) { shut(); paid(t, c.name); }
    }, 'تسجيل الدفع');
    const f = dlg.firstChild; f.oninput = () => { const a = num(vals(f).amt), l = b.rem - a; $('#after').textContent = a > 0 ? l > 0 ? 'يبقى عليه ' + nf(l) + ' د.ع' : l < 0 ? 'يصير له رصيد ' + nf(-l) + ' د.ع' : 'واصل بالكامل' : ''; };
  },
  undo(id) { act(() => H.undo(S, +id, now()), 'تم التراجع عن الحركة وإعادة الرصيد'); }, async undoask(id) { const t = S.tx.find(x => x.id === +id); if (await sure('تراجع عن ' + (t.no ? 'وصل #' + t.no : 'المخالفة') + ' بمبلغ ' + nf(t.amt) + ' د.ع؟', 'نعم، تراجع')) A.undo(id); },
  receipt(id) { const t = S.tx.find(x => x.id === +id), c = cust(t.cid), x = receiptText(t); open('وصل سداد رقم ' + t.no, `<pre>${esc(x)}</pre>${c && waNum(c.phone) ? link(wa(c.phone, x), 'إرسال بالواتساب', 'green', 'send') : '<small>لا يوجد رقم هاتف صحيح لإرسال الوصل</small>'}<div class="g2">${btn('prc:' + id, 'طباعة', 'o', 'print')}${btn('copy', 'نسخ', 'o', 'content_copy')}</div>`); },
  prc(id) { doPrint(`<div class="rc">${esc(receiptText(S.tx.find(x => x.id === +id)))}</div>`); }, async copy() { try { await navigator.clipboard.writeText(dlg.querySelector('pre').textContent); toast('تم النسخ'); } catch (e) { toast('تعذر النسخ', { bad: 1 }); } },
  msg(id) { bulk([+id], V.nd); }, sms(id) { const c = cust(id), p = waNum(c.phone); if (!p) return toast('لا يوجد رقم هاتف صحيح لهذا الزبون', { bad: 1 }); location.href = 'sms:+' + p + '?body=' + encodeURIComponent(remind(c, V.nd)); }, bulk() { const l = owing(); if (!l.length) return toast('لا يوجد متأخرون'); bulk(l.map(x => x[0].id), 2); },
  fine(id) { open('تسجيل مخالفة', fld('why', 'وصف المخالفة', 'سحب زائد عن الأمبيرات المتفق عليها') + fld('amt', 'غرامة اختيارية (دينار)', '', NUM), v => { const a = num(v.amt); if (act(() => a ? H.fine(S, +id, a, v.why, now()) : H.log(S, now(), 'مخالفة', cust(id).name, 0, v.why), 'تم تسجيل المخالفة بنجاح')) shut(); }, 'تسجيل'); },
  price(id) { if (!gate(pk(), () => A.price(id))) return; const c = cust(id); open('سعر خاص / خصم / إعفاء', ck('free', 'اشتراك مجاني (إعفاء كامل)', c.free) + fld('special', 'سعر أمبير خاص (اختياري)', c.special == null ? '' : c.special, NUM) + fld('disc', 'خصم ثابت من الفاتورة (د.ع)', c.disc || '', NUM), v => { const s = v.special === '' ? null : num(v.special), d = num(v.disc); if ((s !== null && !(s >= 0)) || !(d >= 0)) return toast('اكتب أرقاماً صحيحة', { bad: 1 }); if (act(() => { H.editCust(S, +id, { special: s, disc: d, free: !!v.free }, now()); H.log(S, now(), 'تعديل التسعير/الخصم/الإعفاء', c.name); }, 'تم تحديث تسعير الزبون')) shut(); }); },
  async st(x) {
    const k = x[0], c = cust(x.slice(2)), r = H.bill(S, c).rem;
    if (k === 'E' && !await sure('سيُسجَّل إنهاء اشتراك ' + esc(c.name) + ' باسم العامل النشط ويظهر في لوحة المدير. تُحسب الأيام المستعملة فقط.<br>المتبقي الحالي: ' + nf(Math.max(0, r)) + ' دينار', 'تأكيد الإنهاء', 'red', 'إنهاء الاشتراك والحساب النهائي')) return;
    act(() => { if (k === 'A') lim(c.st === 'E' ? c.amps : 0, c.st === 'E' ? 1 : 0); H.status(S, c.id, k, now()); }, 'تم تحديث حالة الاشتراك');
  },
  async del(id) { const c = cust(id), r = H.bill(S, c).rem; if (await sure('هل أنت متأكد من حذف ' + esc(c.name) + ' من السجل؟' + (r > 0 ? ' عليه دين ' + nf(r) + ' د.ع وسيختفي من الحساب.' : '') + ' لا يمكن التراجع.', 'حذف نهائي')) { if (act(() => H.delCust(S, +id, now()), 'تم حذف الزبون')) go('home'); } },
  pq(id) { doPrint(`<div class="qs">${qrCard(cust(id))}</div>`); }, qrs() { shut(); doPrint(`<div class="qs">${S.cust.filter(c => c.st !== 'E').sort((a, b) => a.br.localeCompare(b.br, 'ar', { numeric: true })).map(qrCard).join('')}</div>`); },
  async qrimg(x) { const [id, s] = x.split('-'), c = cust(id), f = new File([await qrPng(c)], 'qr-' + c.br.replace(/[^\w\u0600-\u06ff]/g, '_') + '.png', { type: 'image/png' }); if (await share(f, c.name)) return; file(f.name, f); toast(s ? 'نزلت الصورة. أرسلها من الواتساب' : 'تم حفظ الصورة'); },
  stmt() { if (!gate('m', () => A.stmt())) return; shut(); const T = H.totals(S); doPrint(`<h2>${esc(S.set.gen)} — كشف جباية ${mName(S.month)}</h2><p>المتوقع: ${nf(T.due)} • المحصّل: ${nf(T.paid)} • المتبقي: ${nf(T.rem)} د.ع • ${dt(now())}</p><table><thead><tr>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows().map(r => `<tr>${r.map(x => `<td>${typeof x === 'number' ? nf(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); },
  csv() { const q = x => typeof x === 'number' ? x : '"' + (/^[=+\-@\t]/.test(x) ? "'" : '') + String(x).replace(/"/g, '""') + '"'; file('ampere-' + S.month + '.csv', '\ufeff' + [COLS].concat(rows()).map(r => r.map(q).join(',')).join('\r\n'), 'text/csv'); toast('تم تجهيز الكشف'); },
  async backup(d) {
    shut(); const old = S.set.backupAt; act(() => { S.set.backupAt = +now(); }, '', { ro: 1 }); const n = 'ampere_backup_' + dt(now()).replace(/\//g, '-') + '.json', f = new File([JSON.stringify(S)], n, { type: 'application/json' }), r = await share(f, n);
    if (r > 0) return toast('تم إنشاء النسخة الاحتياطية بنجاح'); if (r < 0) { act(() => { S.set.backupAt = old; }, '', { ro: 1 }); return toast('لم تُحفظ النسخة', { bad: 1 }); }
    file(n, f); if (d) window.open('https://drive.google.com/drive/my-drive', '_blank', 'noopener'); toast(d ? 'نزلت النسخة. ارفعها على Google Drive من الصفحة التي انفتحت' : 'تم تنزيل النسخة الاحتياطية');
  },
  restore() { pick('.json,application/json', async f => { let n; try { n = H.clean(JSON.parse(await f.text()), now()); } catch (e) { return toast(e instanceof SyntaxError ? 'تعذرت قراءة ملف النسخة الاحتياطية' : e.message, { bad: 1 }); } if (S && !await sure('استعادة نسخة «' + esc(n.set.gen) + '» وفيها ' + n.cust.length + ' زبون؟ ستحل محل البيانات الحالية.', 'استعادة')) return; if (last) await put('before', last); S = n; open1.m = open1.p = false; save(); go('home'); render(); toast('تمت استعادة ' + n.cust.length + ' زبون بنجاح'); }); },
  async wipe() { if (!S.demo || !await sure('مسح الزبائن والحركات والعمال التجريبيين والبدء بمولدتك؟ تبقى أنواع الاشتراك وتغيّر أسعارها من لوحة المدير.', 'مسح والبدء')) return; const o = S, l = R.lic; S = H.fresh(now()); o.plans.forEach(p => S.plans.push(Object.assign(p, { id: H.id(S) }))); if (l) Object.assign(S.set, { gen: l.n, phone: l.p || '' }); Object.assign(S.set, { gov: o.set.gov, market: o.set.market, pin: o.set.pin, pin2: o.set.pin2 }); save(); render(); scrollTo(0, 0); toast('تم مسح البيانات التجريبية بنجاح. اكتب بيانات مولدتك واحفظها'); },
  async unclose() { const j = await get('closed'); if (!j) return toast('لا يوجد إغلاق سابق محفوظ', { bad: 1 }); const o = JSON.parse(j); if (await sure('الرجوع إلى ' + mName(o.month) + ' كما كان قبل إغلاقه؟ كل ما سُجّل بعد الإغلاق سيضيع.', 'رجوع')) { S = o; save(); await kv('readwrite', s => s.delete('closed')); render(); toast('رجعت البيانات إلى ما قبل الإغلاق'); } },
  import() { open('استيراد زبائن', `<p>الأعمدة: الاسم، الهاتف، الجوزة، الأمبير، النوع، الدين، العنوان. الصف الأول عناوين.</p>${btn('impf', 'اختر ملف Excel أو CSV', 'w', 'upload_file')}<label class="fl"><textarea name="t"></textarea><span>أو الصق الجدول من Excel هنا</span></label>`, v => preview(csvRows(v.t)), 'معاينة'); },
  impf() { pick('.csv,.xlsx,.txt', async f => { try { preview(await readSheet(f)); } catch (e) { toast('تعذرت قراءة الملف — تأكد من تنسيق Excel أو CSV', { bad: 1 }); } }); },
  sumry() { const T = H.totals(S), r = +S.set.rate, dl = V.sd, x = n => dl ? '\u200e$' + (n / r).toLocaleString('en-US', { maximumFractionDigits: 1 }) : nf(n) + ' د.ع'; open('ملخص نهاية الشهر', [['الربح الكلي (المتوقع)', T.due], ['المحصَّل فعلياً', T.col], ['الديون المتبقية', T.rem], ['المصاريف', T.exp], ['صافي الربح', T.net]].map(l => `<div class="line"><span class="m">${l[0]}</span><span class="num">${x(l[1])}</span></div>`).join('') + btn('sd', dl ? 'عرض بالدينار العراقي' : 'تحويل للدولار (' + nf(r) + ')', 'o w', 'currency_exchange')); }, sd() { V.sd = !V.sd; A.sumry(); },
  month() {
    const n = now(), T = H.totals(S); if (!H.canClose(S, n)) return toast('إغلاق ' + mName(S.month) + ' يفتح آخر 5 أيام من الشهر', { bad: 1 });
    open('إغلاق ' + mName(S.month), `<div class="line"><span class="m">المحصَّل</span><span class="g">${nf(T.col)}</span></div><div class="line"><span class="m">صافي الربح</span><span>${nf(T.net)}</span></div><div class="line"><span class="m">ديون تترحل للشهر الجديد</span><span class="r">${nf(T.rem)}</span></div><hr><span>أسعار ${mName(H.nextMk(S.month))}</span>${S.plans.map(p => fld('p' + p.id, 'سعر الأمبير ' + esc(p.name), p.price, NUM)).join('')}<div class="g2">${fld('gov', 'كاز حكومي', S.set.gov, NUM)}${fld('market', 'كاز السوق', S.set.market, NUM)}</div><small>إذا احتجت الرجوع: الإعدادات ثم «رجوع عن إغلاق الشهر».</small>`, async v => {
      const P = S.plans.map(p => [p.id, num(v['p' + p.id])]); if (P.some(p => !(p[1] > 0)) || !(num(v.gov) >= 0) || !(num(v.market) >= 0)) return toast('اكتب أسعاراً صحيحة', { bad: 1 });
      if (!await sure('إغلاق ' + mName(S.month) + ' وترحيل الديون؟', 'إغلاق الشهر', 'gold')) return;
      try { await put('closed', JSON.stringify(S)); } catch (e) { return toast('تعذر حفظ نقطة رجوع، لم يُغلق الشهر', { bad: 1 }); }
      if (act(() => { H.close(S, now()); P.forEach(p => { S.plans.find(x => x.id === p[0]).price = p[1]; }); S.set.gov = num(v.gov); S.set.market = num(v.market); }, 'تم أرشفة الشهر وترحيل الديون المتبقية للشهر الجديد')) shut();
    }, 'إغلاق الشهر');
  },
  plan(id) { const p = S.plans.find(x => x.id === +id) || { name: '', hours: '', price: '', fix: '' }; open(+id ? 'تعديل ' + esc(p.name) : 'نوع اشتراك جديد', fld('name', 'اسم النوع (ذهبي/عادي/ليلي...)', p.name) + fld('hours', 'ساعات التشغيل', p.hours) + fld('price', 'سعر الأمبير (د.ع)', p.price, NUM) + fld('fix', 'أمبيرات ثابتة (اختياري)', p.fix || '', NUM) + ck('gold', 'تمييز باللون الذهبي', p.gold) + (+id ? '<small>تغيير السعر يغيّر حساب هذا الشهر لكل مشتركي هذا النوع.</small>' + btn('delplan:' + id, 'حذف النوع', 't r', 'delete') : ''), v => { const o = { name: v.name, hours: v.hours || 'حسب الاتفاق', price: num(v.price), fix: num(v.fix), gold: !!v.gold }; if (!o.name || !(o.price > 0) || !(o.fix >= 0)) return toast('اكتب الاسم والسعر', { bad: 1 }); if (act(() => { +id ? Object.assign(p, o) : S.plans.push(Object.assign({ id: H.id(S) }, o)); H.log(S, now(), 'تحديث نوع اشتراك', o.name, o.price); }, 'تم حفظ نوع الاشتراك: ' + o.name)) shut(); }); },
  delplan(id) { if (S.cust.some(c => c.plan === +id)) return toast('لا يمكن الحذف: عليه مشتركون', { bad: 1 }); act(() => { S.plans = S.plans.filter(p => p.id !== +id); }, 'تم الحذف'); shut(); },
  worker(id) { const w = S.workers.find(x => x.id === +id) || { name: '', role: 'جابي', phone: '', salary: '', start: '' }; open(+id ? 'تعديل بيانات العامل' : 'إضافة عامل', fld('name', 'الاسم', w.name) + fld('role', 'الوظيفة', w.role) + fld('phone', 'الهاتف', w.phone, TEL) + fld('salary', 'الراتب الشهري (د.ع)', w.salary, NUM) + fld('start', 'تاريخ المباشرة', w.start, 'type="date"') + (+id ? btn('delworker:' + id, 'حذف العامل', 't r', 'delete') : ''), v => { const o = { name: v.name, role: v.role, phone: latin(v.phone), salary: num(v.salary), start: v.start }; if (!o.name || !(o.salary >= 0)) return toast('اكتب الاسم والراتب', { bad: 1 }); if (act(() => { +id ? Object.assign(w, o) : S.workers.push(Object.assign({ id: H.id(S) }, o)); }, 'تم حفظ بيانات العامل')) shut(); }); },
  async delworker(id) { const a = H.openAdv(S, +id); if (await sure('حذف العامل؟' + (a ? ' عليه سلف ' + nf(a) + ' د.ع.' : ''), 'حذف')) { act(() => { S.workers = S.workers.filter(w => w.id !== +id); if (S.set.worker === +id) S.set.worker = 0; }, 'تم الحذف'); shut(); } },
  adv(id) { const w = S.workers.find(x => x.id === +id); open('سلفة للعامل ' + esc(w.name), fld('amt', 'مبلغ السلفة (د.ع)', '', NUM + ' autofocus') + fld('why', 'ملاحظة', ''), v => { if (act(() => { const x = H.advance(S, +id, num(v.amt), now()); if (v.why) x.why += ' — ' + v.why; }, 'تم تسجيل سلفة ' + v.amt + ' لـ ' + w.name)) shut(); }, 'تسجيل'); },
  async sal(id) { const w = S.workers.find(x => x.id === +id), n = Math.max(0, w.salary - H.openAdv(S, w.id)); if (await sure('دفع راتب ' + esc(w.name) + ': ' + nf(n) + ' د.ع بعد خصم السلف؟', 'دفع الراتب', 'gold')) act(() => H.salary(S, +id, now()), 'تم دفع راتب ' + w.name + ' وتسجيله ضمن المصاريف'); },
  partner(id) { const p = S.partners.find(x => x.id === +id) || { name: '', pct: '' }; open(+id ? 'تعديل الشريك' : 'إضافة شريك', fld('name', 'اسم الشريك', p.name) + fld('pct', 'النسبة المئوية (%)', p.pct, DEC), v => { const x = num(v.pct), s = S.partners.filter(q => q !== p).reduce((n, q) => n + q.pct, 0); if (!v.name || !(x > 0)) return toast('اكتب الاسم والنسبة', { bad: 1 }); if (s + x > 100) return toast('مجموع النسب يتجاوز 100%، المتاح ' + (100 - s) + '%', { bad: 1 }); if (act(() => { +id ? Object.assign(p, { name: v.name, pct: x }) : S.partners.push({ id: H.id(S), name: v.name, pct: x }); }, 'تم حفظ بيانات الشريك')) shut(); }); },
  async delpartner(id) { if (await sure('حذف الشريك؟', 'حذف')) act(() => { S.partners = S.partners.filter(p => p.id !== +id); }, 'تم الحذف'); },
  sp(k) {
    const T = { IN: 'إيداع في القاصة', OUT: 'سحب من القاصة', GAS: 'تسجيل مصروف گاز', MAINT: 'تسجيل مصروف صيانة', OTHER: 'تسجيل مصروف آخر' }[k], s = S.set; let src = 'gov';
    open(T, (k === 'GAS' ? `<div class="chips wr" id="src"></div>${fld('l', 'عدد اللترات (يحسب السعر تلقائياً)', '', NUM)}` : '') + fld('amt', 'المبلغ (دينار عراقي)', '', NUM) + fld('why', 'السبب / التفاصيل', '') + (k === 'OUT' ? '<small>السحب لا يُحسب مصروفاً ولا ينقص الربح. المصاريف سجلها من أزرارها.</small>' : ''), v => { const l = num(v.l); if (l !== l || l < 0) return toast('عدد اللترات غير صحيح', { bad: 1 }); if (act(() => { const w = H.spend(S, k, num(v.amt), v.why || (l ? 'تجهيز گاز ' + l + ' لتر' : T.replace(/^تسجيل /, '')), now(), l); if (k !== 'IN') H.log(S, now(), WT[k], v.why, w.amt); }, 'تم تسجيل الحركة في المحفظة')) shut(); });
    if (k === 'GAS') { const f = dlg.firstChild, calc = () => { const a = num(vals(f).l) * s[src]; if (a > 0) f.elements.amt.value = a; }, draw = () => { $('#src').innerHTML = [['gov', 'كاز حكومي'], ['market', 'كاز السوق']].map(x => chip('_src:' + x[0], x[1] + ' (' + nf(s[x[0]]) + ')', src === x[0], 'v')).join(''); }; A._src = x => { src = x; draw(); calc(); }; f.oninput = e => { if (e.target.name === 'l') calc(); }; draw(); }
  },
  async unwal(id) { const w = S.wal.find(x => x.id === +id); if (await sure('تراجع عن «' + esc(w.why) + '» بمبلغ ' + nf(w.amt) + ' د.ع؟', 'تراجع')) act(() => H.undoWal(S, +id, now()), 'تم التراجع'); },
  rate() { open('تحديث سعر الصرف', fld('r', 'سعر الدولار الواحد (دينار)', S.set.rate, DEC) + btn('net', 'جلب السعر من الإنترنت', 'o w', 'sync') + '<small>السعر من الإنترنت عالمي وتقريبي وقد يختلف عن السوق والبنك المركزي، ويمكنك كتابة السعر بيدك.</small>', v => { const r = num(v.r); if (!(r > 0)) return toast('اكتب سعراً صحيحاً', { bad: 1 }); if (act(() => { S.set.rate = r; S.set.rateAt = +now(); }, 'تم حفظ سعر الصرف')) shut(); }); },
  async net() { try { const j = await (await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(12000) })).json(), r = +j.rates.IQD; if (!(r > 0)) throw 0; dlg.querySelector('[name=r]').value = Math.round(r); toast('السعر ' + nf(r) + ' د.ع، اضغط حفظ لاعتماده'); } catch (e) { toast('لا يوجد إنترنت — بقي آخر سعر محفوظ', { bad: 1 }); } },
  fuel() { go('set'); setTimeout(() => { const f = $('#fuel'); if (f) scrollTo(0, f.offsetTop - 110); }, 80); }, oil() { act(() => { S.set.oilAt = +now(); H.log(S, now(), 'تبديل الدهن'); }, 'تم تصفير عداد تبديل الدهن'); },
  pin(k) { if (k === 'p' && !gate('p', () => A.pin(k))) return; open(k === 'm' ? 'تعيين رمز لوحة المدير' : 'تعيين رمز السعر الخاص والإعفاء', fld('a', 'أدخل الرمز (4 أرقام أو أكثر)', '', PW + ' ' + NUM + ' autofocus') + fld('b', 'أعد كتابة الرمز', '', PW + ' ' + NUM), async v => { if (latin(v.a).length < 4) return toast('الرمز 4 أرقام أو أكثر', { bad: 1 }); if (v.a !== v.b) return toast('الرمزان غير متطابقين', { bad: 1 }); try { const h = await hash(latin(v.a).toUpperCase()); if (act(() => { S.set[k === 'm' ? 'pin' : 'pin2'] = h; }, k === 'm' ? 'تم حفظ رمز المدير' : 'تم حفظ رمز السعر الخاص', { ro: 1 })) { if (k === 'm') open1.m = true; shut(); render(); } } catch (e) { toast(e.message, { bad: 1 }); } }); },
  lock() { open1.m = open1.p = false; go('home'); toast('تم القفل'); },
  limit() { const s = st(); open('تحديث الحد', `<div class="sum"><span>حدك الحالي</span><span>${s.amps} أمبير / ${s.cust} مشترك</span></div><p class="m">بعد ما ترفع الإدارة حدك أو تجدد اشتراكك يوصلك رمز محدّث. الصقه هنا أو افتح رابطه.</p>${fld('code', 'رمز التفعيل المحدّث', '', 'dir="auto" spellcheck="false"', 'key')}${link(wa((R.P.sup[1] || R.P.sup[0] || {}).p || '', 'السلام عليكم، أرغب بتحديث حد أو تجديد حساب أمبير (' + S.set.gen + ').\nمعرّف جهازي: ' + R.P.dev), 'طلب من الإدارة', 't g', 'send')}`, v => activate(v.code), 'تحديث'); },
  cam: async () => {
    const n = $('#cs'), v = $('#cam');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (V.tab !== 'scan') return s.getTracks().forEach(t => t.stop());
      stream = s; v.hidden = false; $('#camn').hidden = true; document.querySelector('[data-a=cam]').hidden = true; v.srcObject = s; await v.play(); const D = new BarcodeDetector({ formats: ['qr_code'] });
      while (stream === s) { const r = await D.detect(v).catch(() => []); if (stream !== s) break; if (r[0] && found(r[0].rawValue)) break; await new Promise(z => setTimeout(z, r[0] ? 1500 : 250)); }
    } catch (e) { n.textContent = 'تعذر فتح الكاميرا. اسمح بها من المتصفح أو اكتب رقم الجوزة.'; }
  },
  mic() { const r = new webkitSpeechRecognition(); r.lang = 'ar-IQ'; r.onresult = e => { V.q = e.results[0][0].transcript.replace(/[.؟]$/, ''); $('#q').value = V.q; $('#list').innerHTML = listHtml(); }; r.onerror = () => toast('تعذر البحث الصوتي', { bad: 1 }); try { r.start(); toast('تحدث باسم الزبون...'); } catch (e) {} },
  q(i) { askAi(QS[i]); }, aiclr() { V.chat = []; render(); },
  gemkey() { open('ربط Gemini', `<p class="m">Gemini خدمة ذكاء من Google. انسخ مفتاحك المجاني من صفحة Google والصقه هنا. يبقى المفتاح على هذا الجهاز فقط.</p>${link('https://aistudio.google.com/apikey', 'فتح صفحة المفتاح', 'o', 'open_in_new')}${fld('k', 'مفتاح Gemini', '', 'dir="ltr" spellcheck="false" ' + PW, 'key')}<small>إذا ربطته، تُرسل أسئلتك وملخص مولدتك وأسماء أكبر الديون وصور الدفتر إلى Google للإجابة. اترك الخانة فارغة لإلغاء الربط.</small>`, v => { R.P.gem = v.k.replace(/[^\w-]/g, ''); saveP(); shut(); render(); toast(R.P.gem ? 'تم ربط Gemini' : 'انلغى ربط Gemini'); }); },
  ledcam() { pick('image/*', ledRead, 1); }, ledpic() { pick('image/*', ledRead); }, ledx(id) { drafts = drafts.filter(d => d.id !== +id); saveD(); render(); }, async ledclr() { if (await sure('مسح كل المسودة؟', 'مسح')) { drafts = []; saveD(); render(); toast('تم مسح مسودة الدفتر'); } }, ledlater() { go('home'); toast('تم حفظ ' + drafts.length + ' مشترك للمراجعة لاحقاً'); },
  lede(id) { const d = drafts.find(x => x.id === +id), D = H.dim(S.month); open('تعديل المشترك', fld('name', 'الاسم', d.name) + `<div class="g2">${fld('br', 'رقم الجوزة', d.br)}${fld('amps', 'الأمبيرات', d.amps || '', NUM)}</div>` + sel('plan', 'نوع الاشتراك', S.plans.map(p => [p.id, p.name]), d.plan) + fld('phone', 'الهاتف', d.phone, TEL) + `<div class="g2">${fld('prev', 'الدين السابق', d.prev || '', NUM)}${fld('day', 'يوم الاشتراك (1 = شهر كامل)', d.day, NUM)}</div>`, v => { const n = num(v.day), a = num(v.amps), p = num(v.prev); if (!v.name || !(n >= 1 && n <= D) || !(a >= 0) || !(p >= 0)) return toast('اكتب أرقاماً صحيحة', { bad: 1 }); Object.assign(d, { name: v.name, br: latin(v.br), amps: a, plan: +v.plan, phone: latin(v.phone), prev: p, day: n, ok: false }); saveD(); shut(); render(); }); },
  ledin() { let n = 0, dup = 0, stop = false; act(() => { for (const d of drafts.filter(x => x.ok)) { if (S.cust.some(c => c.st !== 'E' && c.br === d.br)) { dup++; continue; } try { lim(d.amps, 1); } catch (e) { stop = true; break; } H.addCust(S, { name: d.name, phone: d.phone, br: d.br, amps: d.amps, plan: d.plan, prev: d.prev, from: d.day, notes: d.note }, now()); d.in = 1; n++; } }) && (drafts = drafts.filter(d => !d.in), saveD(), render(), toast('تم إدراج ' + n + ' مشترك' + (dup ? ' وتجاوز ' + dup + ' لتكرار رقم الجوزة' : '') + (stop ? ' وتوقف بسبب بلوغ حد الحساب' : ''), { bad: !n })); },
  // لوحة المالك
  at(k) { V.a = k; render(); }, ge(k) { swapForm(() => { V.ge = k; }); }, adk(k) { swapForm(() => { V.adsK = k; }); }, admout() { R.key = null; V.adm = false; go(S && st().on ? 'set' : 'home'); },
  admforgot() { open('إعادة تعيين كلمة السر', `<p class="m">أدخل بريد الاسترجاع المسجّل مع رمز الطوارئ المحفوظ مسبقاً (REC-XXXX-XXXX-XXXX) لتعيين كلمة سر جديدة. أو استعمل رمز المالك (OWN).</p>${fld('mail', 'بريد الاسترجاع', '', 'type="email"')}${fld('r', 'رمز الطوارئ أو رمز المالك', '', 'dir="ltr" spellcheck="false"')}${fld('a', 'كلمة السر الجديدة', '', PW)}${fld('b', 'تأكيد كلمة السر', '', PW)}`, async v => {
    const w = R.wait('adm', +now()); if (w) return toast('انتظر ' + w + ' ثانية قبل المحاولة مجدداً', { bad: 1 }); if (v.a.length < 6 || v.a !== v.b) return toast('تأكد من تطابق كلمة السر الجديدة (6 أحرف على الأقل)', { bad: 1 });
    const c = latin(v.r).toUpperCase().replace(/\s/g, ''), raw = c.startsWith('OWN') ? await R.unwrap(c, OWN) : await R.unwrap(c + '|' + v.mail.toLowerCase(), R.P.adm.r); if (!raw) { const n = R.miss('adm', +now()); saveP(); return toast('البريد أو رمز الطوارئ غير صحيح' + (n ? ' (متبقي ' + n + ')' : ''), { bad: 1 }); }
    R.ok('adm'); await newAdm(raw, v.a, mailOk(v.mail) ? v.mail : R.P.adm.mail); toast('تم تغيير كلمة سر المشرف وتوليد رمز طوارئ جديد');
  }, 'تغيير', { ic: 'lock_reset' }); },
  gsend(id) { const g = gen(id), u = location.origin + location.pathname + '#t=' + g.tok, t = 'مرحباً، هذا تفعيل تطبيق أمبير لـ ' + g.n + '.\nافتح الرابط من نفس المتصفح الذي فيه التطبيق:\n' + u + '\n\nأو الصق هذا الرمز بخانة «رمز التفعيل»:\n' + g.tok; open('رمز التفعيل', `<p class="m">أرسله لصاحب «${esc(g.n)}». يعمل على جهازه فقط (<span dir="ltr">${g.d}</span>).</p><pre dir="ltr" style="font-size:12px;max-height:130px;overflow:auto">${g.tok}</pre>${waNum(g.p) ? link(wa(g.p, t), 'إرسال بالواتساب', 'green', 'send') : ''}${btn('copy', 'نسخ الرمز', 'o', 'content_copy')}`, null, '', { ic: 'key' }); },
  adj(x) { const [id, a, c] = x.split('|'); gsave(id, g => { g.a = Math.max(100, g.a + +a); g.c = Math.max(10, g.c + +c); }, g => 'تم تحديث الحدود إلى ' + g.a + ' أمبير و' + g.c + ' مشترك'); },
  gai(id) { gsave(id, g => { g.ai = !g.ai; }, g => (g.ai ? 'تم تفعيل قارئ الدفاتر الذكي لـ ' : 'تم إيقاف قارئ الدفاتر الذكي عن ') + g.n); }, renew(x) { const [id, d] = x.split('|'); gsave(id, g => { g.x = Math.max(g.x, +now()) + d * DAY; }, g => 'تم تجديد ' + g.n + ' لمدة ' + d + ' يوم. أرسل له الرمز الجديد'); },
  async gon(id) { const g = gen(id); if (g.on && !await sure('إيقاف ' + esc(g.n) + '؟ من غير خادم، الإيقاف يمنعه من التجديد ومن أي رمز جديد، ورمزه الحالي يبقى يعمل على جهازه لنهاية مدته.', 'إيقاف')) return; g.on = !g.on; saveP(); render(); toast(g.on ? 'تم إعادة تفعيل إدارة ' + g.n : 'تم تقييد إدارة ' + g.n + ' — تبقى بياناتهم وديونهم محفوظة للقراءة فقط'); },
  gdev(id) { open('تغيير الهاتف', `<p class="m">اكتب معرّف الجهاز الجديد كما يظهر بشاشة التفعيل عند الزبون.</p>${fld('d', 'معرّف الجهاز الجديد', '', 'dir="ltr" maxlength="12"')}`, v => { const d = latin(v.d).toUpperCase(); if (!/^[0-9A-F]{12}$/.test(d)) return toast('معرّف الجهاز 12 حرفاً ورقماً', { bad: 1 }); shut(); gsave(id, g => { g.d = d; }, g => 'تم فصل الهاتف القديم وتوليد رمز جديد: ' + g.n); }, 'فصل القديم'); },
  async gdel(id) { if (await sure('حذف حساب ' + esc(gen(id).n) + ' من اللوحة؟ رمزه المرسل يبقى يعمل على جهازه لنهاية مدته.', 'حذف')) { R.P.gens = R.P.gens.filter(g => g.id !== id); saveP(); render(); } },
  addel(id) { R.P.ads = R.P.ads.filter(a => a.id !== +id); saveP(); render(); toast('تم حذف الإعلان'); }, supdel(id) { R.P.sup = R.P.sup.filter(a => a.id !== +id); saveP(); render(); }, frok(id) { R.P.fraud = R.P.fraud.filter(f => f.id !== +id); saveP(); render(); },
};
const ADMCMD = ['at', 'gsend', 'adj', 'gai', 'renew', 'gon', 'gdev', 'gdel', 'addel', 'supdel', 'frok', 'ge', 'adk'];
function swapForm(f) { const F = document.querySelector('form[data-f=gen],form[data-f=ad]'), v = vals(F); f(); render(); const N = document.querySelector('form[data-f=' + F.dataset.f + ']'); for (const k in v) { const e = N.elements[k]; if (e) e.type === 'checkbox' ? e.checked = true : e.value = v[k]; } }
function pick(accept, f, cam) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; if (cam) i.capture = 'environment'; i.onchange = () => i.files[0] && f(i.files[0]); i.click(); }
function preview(R0) {
  const l = plan2cust(R0); if (!l.length) return toast('لم يُعثر على أسماء في الجدول', { bad: 1 });
  const seen = new Set(S.cust.filter(c => c.st !== 'E').map(c => c.br)), ok = [], bad = [];
  for (const c of l) { const w = !c.br ? 'بلا رقم جوزة' : seen.has(c.br) ? 'الجوزة مكررة' : !(Number.isInteger(c.amps) && c.amps > 0) ? 'الأمبير غير صحيح' : ''; if (w) bad.push(c.name + ': ' + w); else { seen.add(c.br); ok.push(c); } }
  open('معاينة الاستيراد', `<div class="sum"><span>جاهز للإدراج</span><b class="g">${ok.length}</b></div>${bad.length ? `<div class="sum"><span>لن يُدرج</span><b class="r">${bad.length}</b></div><small>${bad.slice(0, 15).map(esc).join('<br>')}</small>` : ''}${ok.slice(0, 20).map(c => `<div class="line"><span class="f"><b>${esc(c.name)}</b><br><small>جوزة ${esc(c.br)} • ${c.amps} أمبير • ${esc(S.plans.find(p => p.id === c.plan).name)}</small></span><span class="num">${c.prev ? nf(c.prev) : ''}</span></div>`).join('')}`, ok.length ? () => { let n = 0, stop = ''; if (act(() => { for (const c of ok) { try { lim(c.amps, 1); } catch (e) { stop = e.message; break; } H.addCust(S, c, now()); n++; } if (!n && stop) throw Error(stop); })) { shut(); toast('تم استيراد ' + n + ' زبون' + (stop ? ' وتوقف بسبب بلوغ حد الحساب' : '')); } } : null, 'إدراج ' + ok.length + ' زبون');
}
function bulk(ids, d) {
  let i = 0, k = 'debt'; const g = () => S.set.gen || 'المولدة';
  const X = { debt: ['تذكير دين', c => remind(c, d)], fix: ['عطل / صيانة', () => g() + ': أعزاءنا المشتركين، نعتذر عن إطفاء المولدة مؤقتاً لأعمال الصيانة الدورية. شكراً لتفهمكم.'], price: ['سعر جديد', () => g() + ': نود إعلامكم بتحديث تسعيرة الأمبير للشهر القادم: ' + S.plans.map(p => p.name + ' ' + nf(p.price) + ' د.ع').join('، ') + '.'] };
  let list = ids;
  const draw = () => {
    if (i >= list.length) { shut(); return toast('انتهت القائمة'); }
    const c = cust(list[i]), t = X[k][1](c), p = waNum(c.phone);
    open(ids.length > 1 ? `تبليغ بالتتابع (${i + 1} من ${list.length})` : 'رسالة للزبون', `<div class="chips wr">${Object.keys(X).map(x => chip('bk:' + x, X[x][0], k === x)).join('')}</div>${k === 'debt' ? `<div class="chips wr">${DAYS.map(x => chip('bd:' + x[0], x[1], d === x[0], 'y')).join('')}</div>` : ''}<span>${esc(c.name)} — جوزة ${esc(c.br)}</span><pre>${esc(t)}</pre>${p ? link(wa(c.phone, t), 'واتساب' + (ids.length > 1 ? ' والتالي' : ''), 'green', 'send').replace('<a', '<a id="wa"') : '<p class="r">لا يوجد رقم هاتف صحيح لهذا الزبون</p>'}<div class="g2">${p ? `<a class="btn o" id="sms" href="sms:+${p}?body=${encodeURIComponent(t)}">${ic('sms', 's')}SMS</a>` : ''}${btn('copy', 'نسخ', 'o', 'content_copy')}${list.length > 1 ? btn('bn:1', 'تخطي للتالي', 'o') + btn('bn:-1', 'السابق', 'o', '', !i) : ''}</div>`);
    if ($('#wa') && ids.length > 1) $('#wa').onclick = () => setTimeout(() => { i++; draw(); }, 400);
  };
  A.bk = x => { k = x; if (ids.length > 1) { list = x === 'debt' ? ids : S.cust.filter(c => c.st === 'A').map(c => c.id); i = 0; } draw(); }; A.bd = x => { d = +x; draw(); }; A.bn = x => { i = Math.max(0, i + +x); draw(); };
  draw();
}

/* ===== الأحداث ===== */
let swiped = 0;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (Date.now() - swiped < 350 && b.closest('.cust')) return;
  const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i), v = i < 0 ? undefined : b.dataset.a.slice(i + 1);
  if (ADMCMD.includes(k) && !R.key) return;
  if (WRITE.includes(k) && !st().on) return toast(RO_MSG, { bad: 1 });
  if (S && LOCKED.includes(k) && !(FREE1[k] && b.closest('#toast')) && !gate('m', () => A[k](v, b))) return;
  A[k](v, b);
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.sw) SW[t.dataset.sw](t.checked, t); if (t.dataset.led) { const d = drafts.find(x => x.id === +t.dataset.led); if (t.checked && !(d.br && d.amps > 0)) { t.checked = false; return toast('أكمل رقم الجوزة والأمبير أولاً', { bad: 1 }); } d.ok = t.checked; saveD(); render(); } });
document.addEventListener('input', e => { if (e.target.id === 'q') { V.q = e.target.value; shown = 60; $('#list').innerHTML = listHtml(); } });
// السحب لليمين على بطاقة الزبون = تسديد كامل
document.addEventListener('pointerdown', e => {
  const c = e.target.closest('.cust[data-id]'); if (!c || e.button) return; const b = c.lastElementChild, x0 = e.clientX, y0 = e.clientY; let dx = 0, on = false;
  const mv = m => { const x = m.clientX - x0; if (!on) { if (Math.abs(m.clientY - y0) > 12) return end(); if (x < 12) return; on = true; c.classList.add('mv'); } dx = Math.max(0, x); b.style.transform = `translateX(${dx}px)`; };
  const end = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', end); c.classList.remove('mv'); b.style.transform = ''; };
  const up = () => { const go1 = on && dx > c.offsetWidth * .42; if (on) swiped = Date.now(); end(); if (go1) st().on ? A.full(c.dataset.id) : toast(RO_MSG, { bad: 1 }); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', end);
});
document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.cust')) e.preventDefault(); });
const busy = async (f, g) => { const b = f.querySelector('.btn:not([type=button])'); if (b.disabled) return; b.disabled = true; try { await g(); } catch (e) { toast(e.message, { bad: 1 }); } b.disabled = false; };
const F = {
  act: v => activate(v.code), scan(v) { if (v.k) found(v.k); }, ai(v, f) { f.reset(); askAi(v.q); },
  profile(v, f, N) { act(() => { if (!v.gen) throw Error('اكتب اسم المولدة'); Object.assign(S.set, { gen: v.gen, owner: v.owner, phone: latin(v.phone), addr: v.addr, cap: N(v.cap) }); }, 'تم حفظ الملف الشخصي'); },
  fuel(v, f, N) { act(() => { const s = S.set; Object.assign(s, { gov: N(v.gov), market: N(v.market) }); if (s.gasOn) Object.assign(s, { stock: N(v.stock), stockAt: +now(), burn: N(v.burn), hours: Math.min(24, N(v.hours)) }); if (s.oilOn) s.oilDays = N(v.oilDays); }, 'تم حفظ أسعار الكاز وإعدادات الصيانة'); },
  tpl(v) { act(() => Object.assign(S.set, { tplR: v.tplR, tplP: v.tplP }), 'تم حفظ قوالب الرسائل'); },
  async adm1(v) {
    const w = R.wait('adm', +now()); if (w) throw Error('تم إيقاف المحاولات مؤقتاً (' + w + ' ثانية)'); if (!mailOk(v.mail)) throw Error('أدخل بريداً إلكترونياً صحيحاً لاسترجاع الرمز عند النسيان'); if (v.a.length < 6 || v.a !== v.b) throw Error('تأكد من تطابق كلمة السر (6 أحرف على الأقل)');
    const raw = await R.unwrap(latin(v.own).toUpperCase().replace(/\s/g, ''), OWN); if (!raw) { R.miss('adm', +now()); R.fraud('محاولة دخول لوحة المالك برمز خطأ'); saveP(); throw Error('رمز المالك غير صحيح'); }
    R.ok('adm'); await newAdm(raw, v.a, v.mail);
  },
  async adm2(v) { const w = R.wait('adm', +now()); if (w) throw Error('تم إيقاف المحاولات مؤقتاً (' + w + ' ثانية)'); const raw = await R.unwrap(v.a, R.P.adm.k); if (!raw) { const n = R.miss('adm', +now()); saveP(); throw Error(n ? 'كلمة السر غير صحيحة (متبقي ' + n + ')' : 'تم تجاوز المحاولات المسموحة'); } R.ok('adm'); await R.use(raw); saveP(); render(); },
  defs(v, f, N) { R.P.defA = N(v.a); R.P.defC = N(v.c); saveP(); toast('تم حفظ الحدود الافتراضية'); },
  async gen(v) {
    const d = latin(v.d).toUpperCase().replace(/\s/g, ''); if (!v.n) throw Error('اكتب اسم المولدة'); if (!/^[0-9A-F]{12}$/.test(d)) throw Error('اكتب معرّف جهاز الزبون، 12 حرفاً ورقماً، يظهر عنده بشاشة التفعيل');
    const g = { id: 'AMP-' + four(hex(crypto.getRandomValues(new Uint8Array(6)))), n: v.n, p: latin(v.p), d, e: V.ge, x: V.ge === 'L' ? +now() + 30 * DAY : 0, a: R.P.defA, c: R.P.defC, ai: !!v.ai, on: true, tok: '' };
    await R.issue(g, +now()); R.P.gens.unshift(g); await saveP(); render(); toast('تم إنشاء الحساب ورمز التفعيل: ' + g.id); A.gsend(g.id);
  },
  ad(v, f, N) { if (!v.t || !v.m) throw Error('اكتب عنوان الإعلان ونصه'); if (V.adsK !== 'TEXT' && !/^https:\/\/\S+$/.test(v.u)) throw Error('الرابط يبدأ بـ https://'); R.P.ads.unshift({ id: Date.now(), t: v.t, m: v.m, k: V.adsK, u: v.u || '', at: +now(), end: +now() + Math.max(1, N(v.d)) * DAY }); saveP(); render(); toast('تم نشر الإعلان على هذا الجهاز'); },
  sup(v) { if (!v.n || !waNum(v.p)) throw Error('اكتب الوصف ورقم هاتف صحيح'); R.P.sup.push({ id: Date.now(), n: v.n, p: latin(v.p) }); saveP(); render(); toast('تم إضافة رقم الدعم'); },
  async mail(v) { if (!mailOk(v.mail)) throw Error('أدخل بريداً إلكترونياً صحيحاً'); const raw = await R.unwrap(v.a, R.P.adm.k); if (!raw) throw Error('كلمة السر غير صحيحة'); await newAdm(raw, v.a, v.mail); toast('تم حفظ بريد الاسترجاع وتوليد رمز طوارئ جديد'); },
  async unl(v) { const r = latin(v.r).toUpperCase().replace(/\s/g, ''); if (!/^REQ-[0-9A-F]{4}-\d{4,5}$/.test(r)) throw Error('رقم الطلب غير صحيح'); const c = await R.unlockCode(r); $('#ur').innerHTML = `<div class="list"><span>رمز الفتح:</span><pre class="code" dir="ltr">${c}</pre>${link('https://wa.me/?text=' + encodeURIComponent('رمز الفتح لتطبيق أمبير: ' + c), 'إرسال بالواتساب', 'green', 'send')}</div>`; },
};
const OWNER = ['defs', 'gen', 'ad', 'sup', 'mail', 'unl'];
document.addEventListener('submit', e => {
  const k = e.target.dataset.f; if (!k) return; e.preventDefault(); if (OWNER.includes(k) && !R.key) return;
  const N = x => { const n = num(x); if (!(n >= 0)) throw Error('اكتب أرقاماً صحيحة'); return n; }; busy2(e.target, () => F[k](vals(e.target), e.target, N));
});
const busy2 = (f, g) => f.dataset.f === 'ai' ? g() : busy(f, g);
(async () => {
  let p = null; try { const j = await get('state'); if (j) { last = j; S = JSON.parse(j); } p = JSON.parse(await get('prefs') || 'null'); drafts = JSON.parse(await get('drafts') || '[]'); } catch (e) { toast('المتصفح لا يسمح بالحفظ (ربما وضع التصفح الخفي)', { bad: 1 }); }
  if (S) S.set = Object.assign({ pin2: '', gasOn: false, oilOn: false, view: 'g' }, S.set);
  await R.boot(p, now()); saveP(); route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
