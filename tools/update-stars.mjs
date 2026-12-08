// GitHub Actions에서 매주 별 개수를 새로 받아 site/catalog.json 을 갱신합니다.
// 로컬 실행: GITHUB_TOKEN=... node tools/update-stars.mjs  (토큰 없이도 60회/시간 한도 안에서 동작)
import fs from 'node:fs';

const file = new URL('../site/catalog.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'skill-mart' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const stars = {};
for (const repo of [...new Set(data.items.map(i => i.repo))]) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
  if (res.ok) stars[repo] = (await res.json()).stargazers_count;
  else console.warn(`skip ${repo}: HTTP ${res.status}`);
}
let n = 0;
for (const it of data.items) if (stars[it.repo] != null) { it.s = stars[it.repo]; n++; }
if (n) {
  data.generated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(file, JSON.stringify(data));
}
console.log(`updated ${n}/${data.items.length} items`);
