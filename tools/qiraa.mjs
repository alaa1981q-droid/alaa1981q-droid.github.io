// نسخة للقراءة داخل الموقع (hikma/kutub/z) من كل كتاب منشور انتقل إلى GitHub Releases،
// لأن Releases يرسل الملف كتنزيل فقط. والكتاب الذي أُوقف نشره أو أُخفي تُمسح نسخته من الموقع.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const MAX = 300 * 1048576, D = 'hikma/kutub/z/'; // حد موقع GitHub كله 1 گيگا
const run = (c, ...a) => execFileSync(c, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const src = fs.readFileSync('hikma/data.js', 'utf8');
const url = process.env.KUTUB_URL ?? (src.match(/^\s*upload:\s*"(https:\/\/script\.google\.com\/[^"]+)"/m) || [])[1];
if (!url) { console.log('الرفع غير مفتوح'); process.exit(); }
const r = await (await fetch(url, { method: 'POST', body: JSON.stringify({ a: 'list' }) })).json();
// بلا قائمة سليمة لا نلمس شيئًا، حتى لا تُمسح الكتب بسبب عطل
if (!r.ok || !Array.isArray(r.b)) throw new Error('list: ' + r.er);
const hide = src.match(/^\s*hide:\s*\[(.*?)\]/m)?.[1] ?? '';
const want = new Map(r.b.filter((b) => !hide.includes(b.id)).map((b) => /^(kutub-\d+)\/(\w+\.pdf)$/.exec(b.f)).filter(Boolean).map((m) => [m[2], m[1]]));

// إذا نشر أحد غيرنا في اللحظة نفسها نعيد من آخر نسخة
for (let i = 1; ; i++) {
  run('git', 'fetch', '-q', '--depth', '1', 'origin', 'main');
  run('git', 'reset', '-q', '--hard', 'origin/main');
  fs.mkdirSync(D, { recursive: true });
  const have = fs.readdirSync(D).filter((f) => f.endsWith('.pdf'));
  for (const f of have) if (!want.has(f)) { fs.unlinkSync(D + f); console.log('مُسح', f); }
  let sum = have.filter((f) => want.has(f)).reduce((n, f) => n + fs.statSync(D + f).size, 0);
  for (const [f, t] of want) if (!have.includes(f)) {
    run('gh', 'release', 'download', t, '--pattern', f, '--dir', D, '--clobber');
    const z = fs.statSync(D + f).size;
    if (sum + z > MAX) { fs.unlinkSync(D + f); console.log('المساحة امتلأت، يبقى للتحميل فقط', f); continue; }
    sum += z; console.log('جاهز للقراءة', f);
  }
  run('git', 'add', '-A', '--sparse', D);
  if (!run('git', 'status', '--porcelain', '--', D)) { console.log('لا جديد'); break; }
  run('git', '-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-q', '-m', 'hikma: sync readable copies of visitor books');
  try { run('git', 'push', '-q', 'origin', 'HEAD:main'); } catch (e) { if (i < 3) continue; throw e; }
  // النشر بمفتاح البرنامج لا يبني الموقع وحده
  run('gh', 'api', '-X', 'POST', `repos/${process.env.GITHUB_REPOSITORY}/pages/builds`);
  break;
}
