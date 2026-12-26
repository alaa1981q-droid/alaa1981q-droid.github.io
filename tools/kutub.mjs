// مكتبة الشيخ علاء: ينقل الكتب الموافق عليها من محطة الانتظار (درايف) إلى GitHub Releases.
// برنامج الاستلام (hikma/idad/code.txt) يمسح نسخة درايف بعد أن يتأكد بنفسه أن النسختين متطابقتان.
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const url = process.env.KUTUB_URL ?? (fs.readFileSync('hikma/data.js', 'utf8').match(/^\s*upload:\s*"(https:\/\/script\.google\.com\/[^"]+)"/m) || [])[1];
if (!url) { console.log('الرفع غير مفتوح'); process.exit(); }
const gh = (...a) => execFileSync('gh', ['release', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const call = async (o) => {
  const r = await (await fetch(url, { method: 'POST', body: JSON.stringify(o) })).json();
  if (!r.ok) throw Object.assign(new Error(o.a + ': ' + r.er), { er: r.er });
  return r;
};
// كل إصدار يتسع لألف ملف
function tag() {
  for (let i = 1; ; i++) {
    const t = 'kutub-' + i; let n;
    try { n = +gh('view', t, '--json', 'assets', '-q', '.assets|length'); }
    catch { gh('create', t, '--title', 'كتب المكتبة ' + i, '--notes', 'كتب مكتبة الشيخ علاء', '--latest=false'); n = 0; }
    if (n < 900) return t;
  }
}
const J = await call({ a: 'jobs' }), dir = fs.mkdtempSync(os.tmpdir() + '/kutub-');
let bad = 0;
const step = async (b, f) => { try { await f(); } catch (e) { bad++; console.error(b.id, e.message); } };
// الكتب المخفية لحقوق النشر (hide في data.js) لا تنتقل
const hide = fs.readFileSync('hikma/data.js', 'utf8').match(/^\s*hide:\s*\[(.*?)\]/m)?.[1] ?? '';
for (const b of J.move.filter((x) => !hide.includes(x.id))) await step(b, async () => {
  if (!/^\w+$/.test(b.id)) throw new Error('id');
  const a = [];
  for (let i = 0; i < b.n; i++) a.push(Buffer.from((await call({ a: 'get', id: b.id, i })).d, 'base64'));
  const f = `${dir}/${b.id}.pdf`, t = tag();
  fs.writeFileSync(f, Buffer.concat(a));
  gh('upload', t, f, '--clobber');
  fs.unlinkSync(f);
  try { await call({ a: 'moved', id: b.id, g: t }); }
  catch (e) {
    // نسخة GitHub لا تُمسح إلا برفض صريح. إذا انقطع الاتصال فربما تمّ النقل ومُسحت نسخة درايف
    if ((e.er === 'diff' || e.er === 'bad') && !(await call({ a: 'list' })).b.some((x) => x.f === `${t}/${b.id}.pdf`)) gh('delete-asset', t, b.id + '.pdf', '--yes');
    throw e;
  }
  console.log('انتقل', b.id);
});
for (const b of J.drop) await step(b, async () => {
  if (!/^\w+$/.test(b.id) || !/^kutub-\d+$/.test(b.g)) throw new Error('id');
  try { gh('delete-asset', b.g, b.id + '.pdf', '--yes'); } catch (e) { console.log('محذوف من قبل', b.id); }
  await call({ a: 'dropped', id: b.id });
});
process.exit(bad ? 1 : 0);
