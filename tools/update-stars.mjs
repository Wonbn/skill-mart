// GitHub Actions에서 매일 별 개수·최근 커밋·보관 여부를 새로 받아 site/catalog.json 을 갱신합니다.
// 로컬 실행: GITHUB_TOKEN=... node tools/update-stars.mjs  (토큰 없이도 60회/시간 한도 안에서 동작)
import fs from 'node:fs';

const file = new URL('../site/catalog.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'skill-mart' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const stars = {};
for (const repo of [...new Set(data.items.map(i => i.repo))]) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
  if (res.ok) { const j = await res.json(); stars[repo] = { s: j.stargazers_count, pu: (j.pushed_at || '').slice(0, 10), ar: !!j.archived }; }
  else console.warn(`skip ${repo}: HTTP ${res.status}`);
}
let n = 0;
for (const it of data.items) { const x = stars[it.repo]; if (x) { it.s = x.s; it.pu = x.pu; if (x.ar) it.ar = true; else delete it.ar; n++; } }
if (n) {
  data.generated = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); // 한국 시간 기준 날짜
  fs.writeFileSync(file, JSON.stringify(data));
}
console.log(`updated ${n}/${data.items.length} items`);
