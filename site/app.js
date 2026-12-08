{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CC = { '개발': [['#3d7bff', '#fff'], ['#2a5cff', '#fff'], ['#5aa2ff', '#04152e'], ['#7d97ff', '#0b1233']],
  '디자인': [['#ff6a3d', '#160700'], ['#ff8a5c', '#1a0800'], ['#ff4d2e', '#fff'], ['#ffb199', '#2a0d00']],
  '마케팅': [['#ffc24b', '#1d1300'], ['#ffd86b', '#1d1300'], ['#f5a524', '#1d1000']],
  '영상·콘텐츠': [['#ff4f8b', '#1d0010'], ['#ff7aa8', '#200010'], ['#e8336f', '#fff']],
  '소셜미디어': [['#c86bff', '#14001f'], ['#a855f7', '#fff'], ['#e0a3ff', '#1d0029']],
  '엔지니어링': [['#21c7e6', '#03222b'], ['#0fa3c4', '#fff'], ['#6fe3f5', '#032a33']],
  '생산성': [['#9dd9ff', '#06202f'], ['#c4e8ff', '#06202f'], ['#78c4f0', '#04202f']],
  '리서치': [['#7ef0c8', '#04261a'], ['#3fd9a5', '#022016'], ['#b3f7df', '#05261b']],
  '토큰·비용절감': [['#d4ff3a', '#151a00'], ['#e6ff80', '#151a00'], ['#b8f000', '#121700']],
  '보안': [['#ff5a5a', '#1f0505'], ['#ff7d7d', '#1f0505']], '앱·도구': [['#2a2a31', '#bbb']] };
const EN = { '모터': 'motor', '제어': 'control', '시뮬레이션': 'simulation', '엔지니어링': 'engineering', '디자인': 'design', '마케팅': 'marketing', '영상·콘텐츠': 'video', '인스타그램': 'instagram', '유튜브': 'youtube', '보안': 'security', '토큰·비용절감': 'token cost', '메모리': 'memory', '슬라이드': 'slides', '다이어그램': 'diagram', '음성': 'voice speech', '리서치': 'research', '로보틱스': 'robotics', '광고': 'ads', '문서': 'docs document' };
const KIND = { plugin: '플러그인', skills: '스킬 묶음', skill: '단일 스킬', official: '공식 디렉터리', tool: '앱·도구' };
const st = { cat: '전체', tags: new Set(), sort: 'stars', q: '', only: false };
let D, BY = {}, cart = new Map();

const fmt = n => n >= 1e5 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
const starSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
const prim = it => it.k === 'tool' ? '앱·도구' : (D.cats.find(c => it.g.includes(c)) || '개발');
const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const col = it => { const p = CC[prim(it)] || CC['개발']; return p[hash(it.id) % p.length]; };
const glyph = t => { const w = t.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/); if (/^[A-Z0-9]{2,4}$/.test(w[0])) return w[0]; return /[가-힣]/.test(w[0]?.[0]) ? w[0][0] : (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };
const installable = it => !!(it.u && it.u.length);
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); };

/* ---------- cart ---------- */
function saveCart() { try { localStorage.setItem('skillmart.cart.v1', JSON.stringify([...cart.keys()])); } catch (e) {} }
function loadCart() { try { (JSON.parse(localStorage.getItem('skillmart.cart.v1') || '[]')).forEach(k => resolve(k) && cart.set(k, resolve(k))); } catch (e) {} }
function resolve(key) {
  const [id, sub] = key.split('::'); const it = BY[id]; if (!it) return null;
  if (sub == null) return installable(it) ? { key, it, title: it.t, kind: KIND[it.k], units: it.u } : null;
  const s = it.sub.find(x => x.n === sub); return s ? { key, it, title: s.n, kind: (it.k === 'official' ? '플러그인' : '스킬') + ' · ' + it.t, units: s.u } : null;
}
function toggle(key, from) {
  if (cart.has(key)) { cart.delete(key); toast('장바구니에서 뺐어요'); }
  else { const r = resolve(key); if (!r) return; cart.set(key, r); fly(from); toast(`‘${r.title}’ 담았어요`); }
  saveCart(); syncCart();
}
function syncCart() {
  const n = cart.size; $('#cartCount').textContent = n;
  $('#dockTxt').textContent = `${n}개 담김`; $('#dock').classList.toggle('on', n > 0 && !$('.ov.on'));
  document.querySelectorAll('[data-add]').forEach(b => { const on = cart.has(b.dataset.add); b.classList.toggle('in', on); b.textContent = on ? '담김 ✓' : '담기'; b.setAttribute('aria-pressed', on); });
  if ($('#cart').classList.contains('on')) drawCart();
}
function fly(from) {
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  if (RM || !from || !from.getBoundingClientRect) return;
  const a = from.getBoundingClientRect(), z = b.getBoundingClientRect(), d = document.createElement('i'); d.className = 'dot'; document.body.append(d);
  const x0 = a.left + a.width / 2 - 8, y0 = a.top + a.height / 2 - 8, x1 = z.left + z.width - 18, y1 = z.top + 6;
  d.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 120}px) scale(1.4)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.4)`, opacity: .3 }], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => d.remove();
}

/* ---------- filters ---------- */
function matches(it) {
  if (st.only && !installable(it) && it.k !== 'official') return false;
  if (st.cat !== '전체' && !(st.cat === '앱·도구' ? it.k === 'tool' : it.g.includes(st.cat))) return false;
  for (const t of st.tags) if (!it.g.includes(t)) return false;
  if (!st.q) return true;
  const q = st.q; it._hit = null;
  const hay = [it.t, it.d, it.repo, it.g.join(' '), it.g.map(g => EN[g] || '').join(' '), it.f.join(' '), KIND[it.k]].join(' ').toLowerCase();
  if (q.split(/\s+/).every(w => hay.includes(w))) return true;
  const h = it.sub.filter(s => q.split(/\s+/).every(w => (s.n + ' ' + s.d).toLowerCase().includes(w)));
  if (h.length) { it._hit = h.slice(0, 3).map(s => s.n).join(', ') + (h.length > 3 ? ` 외 ${h.length - 3}` : ''); return true; }
  return false;
}
function list() {
  const L = D.items.filter(matches);
  const by = { stars: (a, b) => b.s - a.s, skills: (a, b) => b.n - a.n || b.s - a.s, name: (a, b) => a.t.localeCompare(b.t, 'ko'), pick: (a, b) => a._i - b._i };
  return L.sort(by[st.sort]);
}
function drawFilters() {
  const pool = D.items.filter(it => [...st.tags].every(t => it.g.includes(t)));
  const cnt = c => c === '전체' ? pool.length : pool.filter(it => c === '앱·도구' ? it.k === 'tool' : it.g.includes(c)).length;
  $('#cats').innerHTML = ['전체', ...D.cats].map(c => `<button class="pill" data-cat="${esc(c)}" aria-pressed="${st.cat === c}" style="--c:${c === '전체' ? '#fff' : CC[c][0][0]}">${c === '전체' ? '' : '<i></i>'}${esc(c)} <small>${cnt(c)}</small></button>`).join('');
  const inCat = D.items.filter(it => st.cat === '전체' || (st.cat === '앱·도구' ? it.k === 'tool' : it.g.includes(st.cat)));
  const tc = t => inCat.filter(it => it.g.includes(t)).length;
  $('#tags').innerHTML = D.tags.filter(t => tc(t) || st.tags.has(t)).map(t => `<button class="tag" data-tag="${esc(t)}" aria-pressed="${st.tags.has(t)}">#${esc(t)} ${tc(t)}</button>`).join('');
}

/* ---------- cards ---------- */
function coverHTML(it, big) {
  const [c, gi] = col(it), tool = it.k === 'tool';
  const chipsSrc = it.sub.length ? it.sub.map(s => s.n) : it.f;
  const chips = chipsSrc.slice(0, big ? 5 : 4).map((s, i) => `<span style="--i:${i}">${esc(s)}</span>`).join('');
  return `<div class="cover${tool ? ' tool' : ''}" style="--c:${c};--gi:${gi}">
    <span class="starb">${starSvg}${fmt(it.s)}</span><span class="kind">${KIND[it.k]}</span>${it.req.length ? `<span class="reqb" title="설치 전에 필요한 프로그램 ${it.req.length}개">⚠ 필수 ${it.req.length}</span>` : ''}
    <div class="chips">${chips}</div><div class="glyph">${esc(glyph(it.t))}</div>
    ${big ? '' : actHTML(it)}</div>`;
}
function actHTML(it, cls = '') {
  if (it.k === 'official') return `<div class="act ${cls}"><button class="btn now" data-open="${it.id}">골라 담기</button></div>`;
  if (!installable(it)) return `<div class="act ${cls}"><a class="btn now" href="${esc(it.url)}" target="_blank" rel="noopener" data-stop>GitHub 열기 ↗</a></div>`;
  return `<div class="act ${cls}"><button class="btn add" data-add="${it.id}">담기</button><button class="btn now" data-now="${it.id}">바로 설치</button></div>`;
}
function cardHTML(it, i) {
  const [c, gi] = col(it);
  const sub = it.k === 'official' ? `플러그인 ${it.n}개` : it.k === 'tool' ? '스킬 아님' : it.n > 1 ? `스킬 ${it.n}개` : '스킬 1개';
  return `<article class="cw" style="--d:${(-(i * 1.37) % 7).toFixed(2)}s;--t:${(6 + (i % 5) * .6).toFixed(1)}s;--a:${-5 - (i % 4) * 1.5}px">
   <div class="card" data-id="${it.id}" tabindex="0" role="button" aria-label="${esc(it.t)} 상세 보기">${coverHTML(it)}
    <div class="meta"><div class="ic${it.k === 'tool' ? ' tool' : ''}" style="--c:${c};--gi:${gi}">${esc(glyph(it.t)[0])}</div>
     <div><h3>${esc(it.t)}</h3><p>${esc(prim(it))} · ${sub} · ${esc(it.repo.split('/')[0])}</p></div></div>
    ${it._hit ? `<div class="hit">하위 스킬 일치: ${esc(it._hit)}</div>` : ''}</div></article>`;
}
function draw() {
  const L = list();
  $('#count').textContent = `${D.items.length}개 중 ${L.length}개`;
  $('#grid').innerHTML = L.length ? L.map(cardHTML).join('') : `<div class="empty"><b>조건에 맞는 스킬이 없어요</b>검색어나 태그를 줄여 보세요.</div>`;
  syncCart();
}
function ticker() {
  const top = [...D.items].sort((a, b) => b.s - a.s).slice(0, 10);
  const h = top.map((it, i) => `<button data-open="${it.id}"><em>${i + 1}</em>${esc(it.t)} · ★${fmt(it.s)}</button>`).join('');
  $('#tick').innerHTML = h + h;
}

/* ---------- jelly spring ---------- */
const springs = new Map(); let raf = 0;
function sp(el) { let s = springs.get(el); if (!s) { s = { rx: 0, ry: 0, vx: 0, vy: 0, sc: 1, vs: 0, sk: 0, vk: 0, tx: 0, ty: 0, ts: 1 }; springs.set(el, s); } return s; }
function tickSprings() {
  raf = 0;
  for (const [el, s] of springs) {
    s.vx = (s.vx + (s.tx - s.rx) * .09) * .8; s.rx += s.vx;
    s.vy = (s.vy + (s.ty - s.ry) * .09) * .8; s.ry += s.vy;
    s.vs = (s.vs + (s.ts - s.sc) * .16) * .72; s.sc += s.vs;
    s.vk = (s.vk - s.sk * .07) * .9; s.sk += s.vk;
    el.style.transform = `perspective(900px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${s.sc.toFixed(4)}) skew(${(s.sk * .7).toFixed(2)}deg,${(s.sk * -.35).toFixed(2)}deg)`;
    const rest = Math.abs(s.tx - s.rx) + Math.abs(s.ty - s.ry) + Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.ts - s.sc) + Math.abs(s.vs) + Math.abs(s.sk) + Math.abs(s.vk);
    if (rest < .01 && !s.hot) { el.style.transform = ''; springs.delete(el); }
  }
  if (springs.size) raf = requestAnimationFrame(tickSprings);
}
const kick = () => { if (!raf) raf = requestAnimationFrame(tickSprings); };
function wob(sel, scale) {
  document.addEventListener('pointerover', e => { const el = e.target.closest(sel); if (!el || RM || el.contains(e.relatedTarget)) return; const s = sp(el); s.hot = 1; s.ts = scale; s.vk += (Math.random() > .5 ? 1 : -1) * 1.6; s.vs += .03; kick(); });
  document.addEventListener('pointermove', e => { const el = e.target.closest(sel); if (!el || RM) return; const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, s = sp(el); s.tx = (py - .5) * -10; s.ty = (px - .5) * 12; const cv = el.querySelector('.cover'); if (cv) { cv.style.setProperty('--lx', px * 100 + '%'); cv.style.setProperty('--ly', py * 100 + '%'); } kick(); });
  document.addEventListener('pointerout', e => { const el = e.target.closest(sel); if (!el || el.contains(e.relatedTarget)) return; const s = sp(el); s.hot = 0; s.tx = s.ty = 0; s.ts = 1; s.vk += (s.ry > 0 ? -1 : 1) * 2.2; kick(); });
}


/* ---------- program guides (toggle) ---------- */
const TUBE = '<span class="tube" aria-hidden="true"><svg viewBox="0 0 28 28"><use href="#tubeIco"/></svg><i></i></span>';
const OSN = { mac: 'macOS', win: 'Windows', lin: 'Linux', all: '모든 OS' };
const codeRow = (label, c) => c.startsWith('§') ? `<div class="gr"><em>${esc(label)}</em><p>${esc(c.slice(1).trim())}</p></div>` : `<div class="gr"><em>${esc(label)}</em><code>${esc(c)}</code><button class="cp" data-cp="${esc(c)}">복사</button></div>`;
function guideBody(k) {
  const G = window.GUIDES[k]; if (!G) return '';
  const os = ['mac', 'win', 'lin', 'all'].filter(o => G[o]);
  return `<div class="gd"><p class="gl">① 깔려 있는지 확인</p>${codeRow('터미널', G.chk)}<p class="gh">버전 번호가 나오면 설치된 것이고, “command not found”나 “인식할 수 없는” 오류가 나오면 아래로 설치하세요.</p>
    <p class="gl">② 없으면 설치</p>${G.txt ? `<p class="gh">${esc(G.txt)}</p>` : ''}${os.map(o => codeRow(OSN[o], G[o])).join('')}
    ${G.tip ? `<p class="gh tip">${esc(G.tip)}</p>` : ''}${G.url ? `<a class="gu" href="${esc(G.url)}" target="_blank" rel="noopener">공식 안내 ↗</a>` : ''}</div>`;
}
function progRow(r, who) {
  const isSkillRef = r.ref && BY[r.ref] && BY[r.ref].k !== 'tool';
  const k = isSkillRef ? null : window.guideKey(r.n, r.cmd);
  const name = r.ref && BY[r.ref] ? `<button class="lnk" data-open="${esc(r.ref)}">${esc(r.n)} →</button>` : `<b>${esc(r.n)}</b>`;
  const why = `<span>${esc(who || r.why || '')}</span>`;
  if (!k || !window.GUIDES[k]) return `<li class="plain">${name}${why}</li>`;
  return `<li><details class="tg"><summary>${TUBE}<span class="sm">${name}${why}</span><small>확인·설치 방법</small></summary>${guideBody(k)}</details></li>`;
}
function progBox(cls, title, rows) { return rows.length ? `<div class="${cls}"><h4>${title}</h4><ul>${rows.join('')}</ul></div>` : ''; }

/* ---------- detail ---------- */
let cur = null, subQ = '', subN = 48;
function openDetail(id) {
  const it = BY[id]; if (!it) return; cur = it; subQ = ''; subN = 48;
  const [c] = col(it);
  const head = `<button class="x" data-close aria-label="닫기">×</button>
   <div class="dhero"><div class="card" style="cursor:default">${coverHTML(it, true)}</div>
    <div class="dinfo"><div class="drepo"><span style="color:${it.k === 'tool' ? '#bbb' : c};font-weight:700">${KIND[it.k]}</span><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.repo)} ↗</a><span>★ ${it.s.toLocaleString()}</span>${it.src ? `<span>출처 링크: ${esc(it.src)}</span>` : ''}</div>
     <h2>${esc(it.t)}</h2><p class="lead">${esc(it.d)}</p><ul>${it.f.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
     <div class="chiprow">${it.g.map(g => `<button data-gotag="${esc(g)}">#${esc(g)}</button>`).join('')}</div>
     ${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}${it.x ? `<p class="note">${esc(it.x)}</p>` : ''}
     ${progBox('need', '⚠ 설치 전에 필요해요', it.req.map(r => progRow(r)))}
     ${progBox('pair', '＋ 같이 쓰면 좋아요', it.rec.map(r => progRow(r)))}
     ${progBox('base', '기본 준비물', it.base.map(b => progRow({ n: b, cmd: b === 'git' ? 'git' : 'claude', why: b === 'git' ? '스킬 폴더 내려받기' : '플러그인 설치·실행' })))}
     <div class="dbtns">${it.k === 'official' ? '<span class="note">아래에서 원하는 플러그인을 골라 담으세요.</span>' : installable(it) ? `<button class="btn add" data-add="${it.id}" style="background:var(--panel2)">담기</button><button class="btn now" data-now="${it.id}">바로 설치</button>` : ''}<a class="btn ghost" href="${esc(it.url)}" target="_blank" rel="noopener">GitHub에서 보기 ↗</a></div>
    </div></div>`;
  $('#dsheet').innerHTML = head + `<div class="subs" id="subs"></div>`;
  drawSubs(); show('#detail');
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
}
function drawSubs() {
  const it = cur, box = $('#subs'); if (!box) return;
  if (!it.sub.length) { box.innerHTML = ''; return; }
  const [c] = col(it), q = subQ.toLowerCase();
  const L = it.sub.filter(s => !q || (s.n + ' ' + s.d).toLowerCase().includes(q));
  const label = it.k === 'official' ? '플러그인' : '포함된 스킬';
  box.innerHTML = `<div class="sh"><h3>${label} ${it.sub.length.toLocaleString()}${it.more ? `+${it.more.toLocaleString()}` : ''}개</h3>${it.sub.length > 8 ? `<input id="subq" type="search" placeholder="${label} 검색" value="${esc(subQ)}" aria-label="${label} 검색">` : ''}</div>
   <div class="mgrid">${L.slice(0, subN).map((s, i) => { const k = it.id + '::' + s.n; return `<div class="cw" style="--d:${(-(i * 0.9) % 6).toFixed(2)}s;--t:${(5.5 + (i % 4) * .5).toFixed(1)}s;--a:-4px"><div class="mini" style="--c:${c}"><h4>${esc(s.n)}</h4><p>${esc(s.d || '설명 없음')}</p><div class="row"><button class="btn add" data-add="${esc(k)}">담기</button><button class="btn now" data-now="${esc(k)}">바로 설치</button></div></div></div>`; }).join('')}</div>
   ${L.length > subN ? `<button class="btn ghost more" id="subMore">${(L.length - subN).toLocaleString()}개 더 보기</button>` : ''}
   ${it.more ? `<p class="note">전체 목록이 너무 길어 ${it.sub.length}개만 표시합니다. 나머지는 GitHub에서 확인하세요.</p>` : ''}`;
  syncCart();
}

/* ---------- cart drawer & install ---------- */
function drawCart() {
  const E = [...cart.values()];
  $('#clist').innerHTML = E.length ? E.map(r => { const [c, gi] = col(r.it); return `<div class="ci"><div class="ic${r.it.k === 'tool' ? ' tool' : ''}" style="--c:${c};--gi:${gi}">${esc(glyph(r.title)[0])}</div><div><b>${esc(r.title)}</b><small>${esc(r.kind)}</small></div><button data-rm="${esc(r.key)}" aria-label="${esc(r.title)} 빼기">×</button></div>`; }).join('') : `<div class="cempty"><b style="color:var(--ink);font-size:18px">장바구니가 비어 있어요</b><br>카드의 ‘담기’를 눌러 보세요.</div>`;
  const P = SkillGen.plan(E.flatMap(r => r.units));
  $('#csum').innerHTML = `<span>플러그인 <b>${P.plugins.length}</b></span><span>스킬 폴더 <b>${P.copies.length}</b></span><span>도구 <b>${P.cmds.length}</b></span>`;
  $('#cartGo').disabled = !E.length; $('#cartClr').style.display = E.length ? '' : 'none';
}
let itab = 'bash';
function openInstall(entries, title) {
  const units = entries.flatMap(r => r.units), P = SkillGen.plan(units);
  const checks = [], recs = new Map();
  for (const r of entries) { for (const q of r.it.req) checks.push({ cmd: q.cmd, label: q.n, who: r.it.t }); for (const q of r.it.rec) if (!recs.has(q.n)) recs.set(q.n, { ...q, who: r.it.t }); }
  const meta = { date: new Date().toLocaleDateString('sv-SE'), count: entries.length, checks };
  const reqU = [...new Map(checks.map(c => [c.label, c])).values()];
  const whoOf = c => checks.filter(x => x.label === c.label).map(x => x.who).filter((v, i, s) => s.indexOf(v) === i).join(', ');
  const box = `<details class="tg big"${reqU.length ? ' open' : ''}><summary>${TUBE}<span class="sm"><b>필요한 프로그램 확인·설치 방법</b><span>필수 ${reqU.length}개 · 추천 ${recs.size}개 — 스크립트도 시작할 때 자동으로 확인합니다</span></span></summary><div class="tgin">`
    + progBox('need', '⚠ 필수', reqU.map(c => progRow({ n: c.label, cmd: c.cmd }, whoOf(c))))
    + progBox('pair', '＋ 같이 쓰면 좋은 것', [...recs.values()].slice(0, 10).map(q => progRow(q)))
    + progBox('base', '기본 준비물', [progRow({ n: 'Claude Code', cmd: 'claude', why: '플러그인 설치' }), progRow({ n: 'git', cmd: 'git', why: '스킬 폴더 내려받기' })])
    + `</div></details>`;
  const out = { bash: SkillGen.bash(units, meta), ps: SkillGen.ps(units, meta), slash: SkillGen.slash(units) };
  const steps = { bash: ['macOS·Linux에서 터미널을 엽니다', '아래 스크립트를 복사해 붙여 넣고 Enter', 'Claude Code를 다시 시작합니다'],
    ps: ['Windows에서 PowerShell을 엽니다', '아래 스크립트를 복사해 붙여 넣고 Enter', 'Claude Code를 다시 시작합니다'],
    slash: ['Claude Code를 실행합니다', '플러그인 명령을 한 줄씩 입력합니다', '나머지는 문장을 붙여 넣어 맡깁니다'] };
  const render = () => {
    $('#ibody').innerHTML = `<h2>${esc(title)}</h2><p>플러그인 ${P.plugins.length} · 스킬 폴더 ${P.copies.length} · 도구 ${P.cmds.length} — 웹페이지가 컴퓨터에 직접 설치할 수는 없어서, 한 번에 실행되는 설치 명령을 만들었어요.</p>
     ${box}<div class="itabs" role="tablist">${[['bash', 'macOS · Linux'], ['ps', 'Windows'], ['slash', 'Claude Code 안에서']].map(([k, l]) => `<button role="tab" data-itab="${k}" aria-selected="${itab === k}">${l}</button>`).join('')}</div>
     <ol class="steps">${steps[itab].map(s => `<li>${esc(s)}</li>`).join('')}</ol>
     <div class="code"><pre id="icode" tabindex="0">${esc(out[itab])}</pre></div>
     <div class="cbtns"><button class="btn copy" id="icopy">복사하기</button><button class="btn ghost" id="idl">파일로 받기</button></div>
     <p class="ilist">스킬 폴더는 <code>~/.claude/skills</code> (환경변수 CLAUDE_SKILLS_DIR로 변경 가능)에 복사되고, 플러그인은 <code>claude plugin install</code>로 사용자 범위에 설치됩니다. git과 Claude Code CLI가 필요합니다.</p>`;
    $('#icopy').onclick = async () => { try { await navigator.clipboard.writeText(out[itab]); toast('복사했어요. 터미널에 붙여 넣으세요'); } catch (e) { const r = document.createRange(); r.selectNodeContents($('#icode')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('선택했어요. Ctrl/⌘+C로 복사하세요'); } };
    $('#idl').onclick = () => { try { const name = itab === 'ps' ? 'install-skills.ps1' : itab === 'bash' ? 'install-skills.sh' : 'install-skills.txt'; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out[itab]], { type: 'text/plain' })); a.download = name; document.body.append(a); a.click(); a.remove(); toast(`${name} 다운로드를 시작했어요 (막히면 복사하기를 쓰세요)`); } catch (e) { toast('이 화면에서는 다운로드가 막혀 있어요. 복사하기를 쓰세요'); } };
  };
  render(); show('#inst');
  $('#ibody').onclick = e => { const t = e.target.closest('[data-itab]'); if (t) { itab = t.dataset.itab; render(); } };
}

/* ---------- overlays ---------- */
let lastFocus = null;
function show(sel) { if (!$('.ov.on')) lastFocus = document.activeElement; $(sel).classList.add('on'); document.body.style.overflow = 'hidden'; $('#dock').classList.remove('on'); setTimeout(() => $(sel).querySelector('[data-close],button')?.focus(), 30); }
function hide(sel) {
  $(sel).classList.remove('on');
  if (sel === '#detail') { cur = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  if (!$('.ov.on')) { document.body.style.overflow = ''; lastFocus?.focus?.(); }
  syncCart();
}
const topOv = () => [...document.querySelectorAll('.ov.on')].pop();

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const ov = t.classList?.contains('ov') ? t : null; if (ov) return hide('#' + ov.id);
  const g = k => t.closest(`[data-${k}]`);
  if (g('close')) return hide('#' + g('close').closest('.ov').id);
  if (g('stop')) return;
  if (g('add')) { e.stopPropagation(); return toggle(g('add').dataset.add, g('add')); }
  if (g('now')) { e.stopPropagation(); const r = resolve(g('now').dataset.now); return r && openInstall([r], `‘${r.title}’ 바로 설치`); }
  if (g('cp')) { e.preventDefault(); const v = g('cp').dataset.cp, b = g('cp'); navigator.clipboard?.writeText(v).then(() => { b.textContent = '복사됨'; setTimeout(() => b.textContent = '복사', 1400); }, () => toast('복사가 막혔어요. 명령을 직접 선택해 복사하세요')); return; }
  if (g('rm')) { cart.delete(g('rm').dataset.rm); saveCart(); return syncCart(); }
  if (g('open')) { if ($('#inst').classList.contains('on')) hide('#inst'); return openDetail(g('open').dataset.open); }
  if (g('cat')) { st.cat = g('cat').dataset.cat; drawFilters(); return draw(); }
  if (g('tag')) { const v = g('tag').dataset.tag; st.tags.has(v) ? st.tags.delete(v) : st.tags.add(v); drawFilters(); return draw(); }
  if (g('gotag')) { st.tags = new Set([g('gotag').dataset.gotag]); st.cat = '전체'; hide('#detail'); drawFilters(); draw(); return $('#cats').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  if (g('s')) { st.sort = g('s').dataset.s; document.querySelectorAll('#sort button').forEach(b => b.setAttribute('aria-pressed', b === g('s'))); return draw(); }
  if (t.id === 'subMore') { subN += 96; return drawSubs(); }
  const card = t.closest('#grid .card'); if (card) return openDetail(card.dataset.id);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && topOv()) return hide('#' + topOv().id);
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.matches('#grid .card')) { e.preventDefault(); openDetail(document.activeElement.dataset.id); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { clearTimeout(draw.h); draw.h = setTimeout(() => { st.q = e.target.value.trim().toLowerCase(); draw(); }, 140); }
  if (e.target.id === 'subq') { subQ = e.target.value; subN = 48; const pos = e.target.selectionStart; drawSubs(); const n = $('#subq'); n.focus(); n.setSelectionRange(pos, pos); }
});
$('#onlyInst').onchange = e => { st.only = e.target.checked; draw(); };
$('#cols').onchange = e => { const v = e.target.value; const g = $('#grid'); g.classList.toggle('fixed', !!v); g.style.setProperty('--cols', v || 'auto-fill'); try { localStorage.setItem('skillmart.cols', v); } catch (x) {} };
$('#cartBtn').onclick = () => { drawCart(); show('#cart'); };
$('#dockGo').onclick = $('#cartGo').onclick = () => { const E = [...cart.values()]; if (!E.length) return; hide('#cart'); openInstall(E, `장바구니 ${E.length}개 한 번에 설치`); };
$('#cartClr').onclick = () => { cart.clear(); saveCart(); syncCart(); };
$('#home').onclick = e => { e.preventDefault(); st.cat = '전체'; st.tags.clear(); st.q = ''; $('#q').value = ''; drawFilters(); draw(); scrollTo({ top: 0, behavior: 'smooth' }); };
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (BY[id]) openDetail(id); });
wob('#grid .card', 1.035); wob('.mini', 1.04);

/* ---------- boot ---------- */
(async () => {
  try {
    const r = await fetch('catalog.json'); if (!r.ok) throw new Error(r.status);
    const reader = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; $('#prog').textContent = `카탈로그 ${Math.round(got / 1024)} KB 받는 중`; }
    D = JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
  } catch (e) { $('#loading').innerHTML = `<b>카탈로그를 불러오지 못했어요</b>${esc(e.message)}`; return; }
  D.items.forEach((it, i) => { it._i = i; BY[it.id] = it; });
  try { const v = localStorage.getItem('skillmart.cols'); if (v) { $('#cols').value = v; $('#cols').onchange({ target: $('#cols') }); } } catch (e) {}
  document.querySelectorAll('.gen').forEach(e => e.textContent = D.generated || ''); loadCart(); drawFilters(); ticker(); draw();
  const h = location.hash.slice(1); if (BY[h]) openDetail(h);
})();
}
