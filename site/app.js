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
const KIND = { plugin: '플러그인', skills: '스킬 묶음', skill: '단일 스킬', official: '공식 디렉터리', market: '플러그인 마켓', tool: '앱·도구' };
const isMkt = it => it.k === 'official' || it.k === 'market';
const st = { cat: '전체', tags: new Set(), sort: 'stars', q: '', only: false, type: 'all', unit: 'repo', page: 1, tagsOpen: false };
let D, BY = {}, FL = [], cart = new Map();
const TYPES = [['all', '전체'], ['plugin', '플러그인'], ['skill', '스킬'], ['tool', '앱·도구']];
const typeOf = it => (it.k === 'plugin' || isMkt(it)) ? 'plugin' : it.k === 'tool' ? 'tool' : 'skill';
const PAGE = 60;

const fmt = n => n >= 1e5 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
const starSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
const prim = it => D.cats.find(c => it.g.includes(c)) || '개발';
const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const col = it => { if (it.k === 'tool') return CC['앱·도구'][0]; const p = CC[prim(it)] || CC['개발']; return p[hash(it.id) % p.length]; };
const glyph = t => { const w = t.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/); if (/^[A-Z0-9]{2,4}$/.test(w[0])) return w[0]; return /[가-힣]/.test(w[0]?.[0]) ? w[0][0] : (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };
const installable = it => !!(it.u && it.u.length);
// 하위 스킬 이름 표시용: -, _, / 를 띄어쓰기로, 단어 첫 글자 대문자, 약어는 대문자로
const ACR = new Set('ai ui ux api seo geo mcp cli sdk pdf docx pptx xlsx css html js ts json llm llms tdd e2e ci cd ios sql aws gcp gpu cpu ml mle dsp rf foc pmsm bldc ansys cfd fea npsh dm ig yt aso cro csat gtm cos soc icp roas cpa utm sxo aeo hipaa phi emr ehr cdss osint owasp jwt oidc rbac sso mfa iac sast dast lsp kmp dag etl sbom oci adr adrs kpi pr prs mvp prd rfc evm amm defi mbd a2l slci swc sdi satk ert qa rag tts vpn dns vlan bgp crc dhcp sms mms b2b saas ab egm rea ecc md ui5 sap cds mdk hana nlp gif ddia jtbd eos hig mcpb ssr hmr orm dto dsl rest jpa ide os ux5'.split(' '));
const pretty = n => String(n).split(/[-_/\s]+/).filter(Boolean).map(w => ACR.has(w.toLowerCase()) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ');
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); };

/* ---------- cart ---------- */
function saveCart() { try { localStorage.setItem('skillmart.cart.v1', JSON.stringify([...cart.keys()])); } catch (e) {} }
function loadCart() { try { (JSON.parse(localStorage.getItem('skillmart.cart.v1') || '[]')).forEach(k => resolve(k) && cart.set(k, resolve(k))); } catch (e) {} }
function resolve(key) {
  const [id, sub] = key.split('::'); const it = BY[id]; if (!it) return null;
  if (sub == null) return installable(it) ? { key, it, title: it.t, kind: KIND[it.k], units: it.u } : null;
  const s = it.sub.find(x => x.n === sub); return s ? { key, it, title: pretty(s.n), kind: (isMkt(it) ? '플러그인' : '스킬') + ' · ' + it.t, units: s.u } : null;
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
const words = () => st.q.split(/\s+/).filter(Boolean);
const tagHay = g => g.join(' ') + ' ' + g.map(x => EN[x] || '').join(' ');
// 공통 판정: e = {g, ty}
const passCat = e => st.cat === '전체' || e.g.includes(st.cat);
const passTags = e => [...st.tags].every(t => e.g.includes(t));
const passType = e => st.type === 'all' || e.ty === st.type;
function matches(it) {
  const e = { g: it.g, ty: typeOf(it) };
  if (st.only && !installable(it) && !isMkt(it)) return false;
  if (!passType(e) || !passCat(e) || !passTags(e)) return false;
  it._hit = null;
  if (!st.q) return true;
  const hay = [it.t, it.d, it.repo, tagHay(it.g), it.f.join(' '), (it.kw || []).join(' '), (it.core || []).join(' '), it.long || '', KIND[it.k]].join(' ').toLowerCase();
  if (words().every(w => hay.includes(w))) return true;
  const h = it.sub.filter(s => words().every(w => (s.n + ' ' + s.d + ' ' + (s.k || '')).toLowerCase().includes(w)));
  if (h.length) { it._hit = h.slice(0, 3).map(s => s.n).join(', ') + (h.length > 3 ? ` 외 ${h.length - 3}` : ''); return true; }
  return false;
}
function buildFlat() {
  FL = [];
  for (const it of D.items) {
    if (it.k === 'tool') continue;
    if (it.k === 'skill' || (it.k === 'skills' && !it.sub.length)) FL.push({ key: it.id, n: it.t, d: it.d, it, ty: 'skill', g: it.g });
    for (const s of it.sub) FL.push({ key: it.id + '::' + s.n, n: s.n, d: s.k || s.d || '', en: s.d || '', it, ty: isMkt(it) ? 'plugin' : 'skill', g: s.tg ? [...it.g, ...s.tg] : it.g });
  }
}
function matchesFlat(e) {
  if (!passType(e) || !passCat(e) || !passTags(e)) return false;
  if (!st.q) return true;
  const hay = (e.n + ' ' + e.d + ' ' + (e.en || '') + ' ' + e.it.t + ' ' + tagHay(e.g)).toLowerCase();
  return words().every(w => hay.includes(w));
}
const SORTS = { stars: (a, b) => b.s - a.s, recent: (a, b) => (b.pu || '').localeCompare(a.pu || '') || b.s - a.s, skills: (a, b) => b.n - a.n || b.s - a.s, name: (a, b) => a.t.localeCompare(b.t, 'ko'), pick: (a, b) => a._i - b._i };
function list() { return D.items.filter(matches).sort(SORTS[st.sort]); }
function listFlat() {
  const by = { stars: (a, b) => b.it.s - a.it.s || a.n.localeCompare(b.n), recent: (a, b) => (b.it.pu || '').localeCompare(a.it.pu || '') || b.it.s - a.it.s, skills: (a, b) => b.it.s - a.it.s, name: (a, b) => a.n.localeCompare(b.n, 'ko'), pick: (a, b) => a.it._i - b.it._i };
  return FL.filter(matchesFlat).sort(by[st.sort]);
}
function drawFilters() {
  const single = st.unit === 'single';
  const base = single ? FL.map(e => ({ g: e.g, ty: e.ty })) : D.items.map(it => ({ g: it.g, ty: typeOf(it) }));
  const tc = t => t === 'all' ? base.filter(e => passCat(e) && passTags(e)).length : base.filter(e => e.ty === t && passCat(e) && passTags(e)).length;
  $('#types').innerHTML = TYPES.map(([k, l]) => { const n = tc(k), off = single && k === 'tool'; return `<button class="seg" data-type="${k}" aria-pressed="${st.type === k}"${off ? ' disabled title="앱·도구에는 낱개 스킬이 없어요"' : ''}>${l} <small>${off ? '–' : n.toLocaleString()}</small></button>`; }).join('');
  document.querySelectorAll('#unit button').forEach(b => b.setAttribute('aria-pressed', b.dataset.unit === st.unit));
  const pool = base.filter(e => passType(e) && passTags(e));
  const cc = c => c === '전체' ? pool.length : pool.filter(e => e.g.includes(c)).length;
  $('#cats').innerHTML = ['전체', ...D.cats].map(c => `<button class="pill" data-cat="${esc(c)}" aria-pressed="${st.cat === c}" style="--c:${c === '전체' ? '#fff' : CC[c][0][0]}">${c === '전체' ? '' : '<i></i>'}${esc(c)} <small>${cc(c).toLocaleString()}</small></button>`).join('');
  const inCat = base.filter(e => passType(e) && passCat(e));
  const tg = t => inCat.filter(e => e.g.includes(t)).length;
  const T = D.tags.filter(t => tg(t) || st.tags.has(t)).sort((x, y) => (st.tags.has(y) - st.tags.has(x)) || tg(y) - tg(x));
  $('#tags').innerHTML = T.map(t => `<button class="tag" data-tag="${esc(t)}" aria-pressed="${st.tags.has(t)}">#${esc(t)} <small>${tg(t).toLocaleString()}</small></button>`).join('');
  $('#tags').classList.toggle('open', st.tagsOpen);
  requestAnimationFrame(() => { const el = $('#tags'); const over = el.scrollHeight > 86; el.classList.toggle('over', over); $('#tagMore').hidden = !over && !st.tagsOpen; $('#tagMore').querySelector('b').textContent = st.tagsOpen ? '태그 접기' : `태그 ${T.length}개 모두 보기`; $('#tagMore').setAttribute('aria-expanded', st.tagsOpen); });
  $('#clearF').hidden = !(st.cat !== '전체' || st.tags.size || st.type !== 'all' || st.q);
}

/* ---------- cards ---------- */
function coverHTML(it, big) {
  const [c, gi] = col(it), tool = it.k === 'tool';
  const chips = (it.kw || it.f).slice(0, big ? 5 : 4).map((s, i) => `<span style="--i:${i}">${esc(s)}</span>`).join('');
  return `<div class="cover${tool ? ' tool' : ''}" style="--c:${c};--gi:${gi}">
    <span class="starb">${starSvg}${fmt(it.s)}</span><span class="kind">${KIND[it.k]}</span>${it.req.length ? `<span class="reqb" title="설치 전에 필요한 프로그램 ${it.req.length}개">⚠ 필수 ${it.req.length}</span>` : ''}
    <div class="chips">${chips}</div><div class="glyph">${esc(glyph(it.t))}</div></div>`;
}
function actHTML(it, cls = '') {
  if (isMkt(it)) return `<div class="act ${cls}"><button class="btn now" data-open="${it.id}">골라 담기</button></div>`;
  if (!installable(it)) return `<div class="act ${cls}"><a class="btn now" href="${esc(it.url)}" target="_blank" rel="noopener" data-stop>GitHub 열기 ↗</a></div>`;
  return `<div class="act ${cls}"><button class="btn add" data-add="${it.id}">담기</button><button class="btn now" data-now="${it.id}">바로 설치</button></div>`;
}
function cardHTML(it, i) {
  const [c, gi] = col(it);
  const sub = isMkt(it) ? `플러그인 ${it.n}개` : it.n > 1 ? `스킬 ${it.n}개` : '스킬 1개';
  const meta = it.k === 'tool' ? '앱·도구' : esc(prim(it)) + ' · ' + sub;
  const tags = it.g.filter(t => !D.cats.includes(t)).slice(0, 3);
  return `<article class="cw" style="--d:${(-(i * 1.37) % 7).toFixed(2)}s;--t:${(6 + (i % 5) * .6).toFixed(1)}s;--a:${-5 - (i % 4) * 1.5}px">
   <div class="pw"><div class="card" data-id="${it.id}" tabindex="0" role="button" aria-label="${esc(it.t)} 상세 보기" style="--c:${c};--gi:${gi}">
    <div class="flip">
     <div class="face front">${coverHTML(it)}
      <div class="meta"><div class="ic${it.k === 'tool' ? ' tool' : ''}">${esc(glyph(it.t)[0])}</div>
       <div><h3>${esc(it.t)}</h3><p>${meta} · ${esc(it.repo.split('/')[0])}</p></div></div>
      ${it._hit ? `<div class="hit">하위 스킬 일치: ${esc(it._hit)}</div>` : ''}
     </div>
     <div class="face back${it.k === 'tool' ? ' tool' : ''}">
      <div class="bh"><span class="bk">${KIND[it.k]}</span><span class="bs">${starSvg}${fmt(it.s)}</span></div>
      <h3>${esc(it.t)}</h3>
      <p class="bd">${esc(it.d)}</p>
      <h5>핵심 기능</h5>
      <ul class="bc">${(it.core || it.f).slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="bt">${it.req.length ? `<span class="breq">⚠ 필수 ${it.req.length}</span>` : ''}${tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>
      <div class="ba">${backAct(it)}</div>
     </div>
    </div>
   </div></div></article>`;
}
function backAct(it) {
  const more = `<button class="btn ghost" data-open="${it.id}">자세히</button>`;
  if (isMkt(it)) return `<button class="btn now" data-open="${it.id}">골라 담기 ${it.n}개</button>` + more;
  if (!installable(it)) return `<a class="btn now" href="${esc(it.url)}" target="_blank" rel="noopener" data-stop>GitHub 열기 ↗</a>` + more;
  return `<button class="btn add" data-add="${it.id}">담기</button><button class="btn now" data-now="${it.id}">바로 설치</button>` + more;
}
function singleHTML(e, i) {
  const [c, gi] = col(e.it), ex = e.g.filter(t => !D.cats.includes(t)).slice(0, 3);
  return `<article class="cw" style="--d:${(-(i * 1.1) % 6).toFixed(2)}s;--t:${(5.6 + (i % 4) * .5).toFixed(1)}s;--a:-4px">
   <div class="scard" data-single="${esc(e.key)}" tabindex="0" role="button" style="--c:${c};--gi:${gi}" aria-label="${esc(pretty(e.n))} 자세히 보기">
    <div class="sh2"><span class="sdot"></span><span class="sk">${e.ty === 'plugin' ? '플러그인' : '스킬'}</span><span class="ss">${starSvg}${fmt(e.it.s)}</span></div>
    <h3 title="${esc(e.n)}">${esc(pretty(e.n))}</h3><p class="from">${esc(e.it.t)}${e.key === e.it.id ? '' : ' 안의 ' + (e.ty === 'plugin' ? '플러그인' : '스킬')}</p>
    <p class="sd"${e.en && e.en !== e.d ? ` title="${esc(e.en)}"` : ''}>${esc(e.d || '설명 없음')}</p>
    <div class="stg">${ex.map(t => `<span>#${esc(t)}</span>`).join('')}</div>
    <div class="row"><button class="btn add" data-add="${esc(e.key)}">담기</button><button class="btn now" data-now="${esc(e.key)}">바로 설치</button></div>
   </div></article>`;
}
function draw() {
  drawFilters();
  const g = $('#grid');
  if (st.unit === 'single') {
    const L = listFlat(), show = L.slice(0, st.page * PAGE);
    $('#count').textContent = `낱개 ${FL.length.toLocaleString()}개 중 ${L.length.toLocaleString()}개`;
    g.classList.add('singles');
    g.innerHTML = L.length ? show.map(singleHTML).join('') + (L.length > show.length ? `<button class="btn ghost more" id="flatMore">${(L.length - show.length).toLocaleString()}개 더 보기</button>` : '') : `<div class="empty"><b>조건에 맞는 낱개 스킬이 없어요</b>검색어나 태그를 줄여 보세요.</div>`;
  } else {
    const L = list();
    $('#count').textContent = `${D.items.length}개 중 ${L.length}개`;
    g.classList.remove('singles');
    const fl = st.q ? FL.filter(matchesFlat).length : 0;
    g.innerHTML = (fl ? `<div class="hint">낱개 스킬 <b>${fl.toLocaleString()}개</b>도 검색어와 맞아요 <button class="btn ghost" data-unit="single">낱개로 보기 →</button></div>` : '')
      + (L.length ? L.map(cardHTML).join('') : `<div class="empty"><b>조건에 맞는 항목이 없어요</b>검색어나 태그를 줄여 보세요.</div>`);
  }
  curCard = null;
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
  const k = isSkillRef ? null : (r.k || window.guideKey(r.n, r.cmd));
  const name = r.ref && BY[r.ref] ? `<button class="lnk" data-open="${esc(r.ref)}">${esc(r.n)} →</button>` : `<b>${esc(r.n)}</b>`;
  const why = `<span>${esc(who || r.why || '')}</span>`;
  if (!k || !window.GUIDES[k]) return `<li class="plain">${name}${why}</li>`;
  return `<li><details class="tg"><summary>${TUBE}<span class="sm">${name}${why}</span><small>확인·설치 방법</small></summary>${guideBody(k)}</details></li>`;
}
function progBox(cls, title, rows) { return rows.length ? `<div class="${cls}"><h4>${title}</h4><ul>${rows.join('')}</ul></div>` : ''; }

/* ---------- 설치 방법 (상세 화면) ---------- */
const OSL = { all: '모든 OS', unix: 'macOS·Linux', mac: 'macOS', win: 'Windows', lin: 'Linux' };
function howSteps(it) {
  if (it.how) return it.how;
  const u = (it.u || [])[0]; if (!u) return null;
  if (u.m === 'plugin') return [
    { os: 'all', t: 'Claude Code 안에서 마켓플레이스 등록', sh: `/plugin marketplace add https://github.com/${u.src}` },
    ...u.p.map(p => ({ os: 'all', t: `플러그인 설치`, sh: `/plugin install ${p}@${u.mk}` })),
    { os: 'all', t: '적용', sh: '/reload-plugins' }];
  if (u.m === 'copy' && it.u.length === 1) {
    const dst = `~/.claude/skills/${u.name}`;
    return u.path ? [
      { os: 'unix', t: '스킬 폴더만 내려받아 ~/.claude/skills 에 복사', sh: `git clone -q --depth 1 --filter=blob:none --sparse https://github.com/${u.repo} /tmp/sk && git -C /tmp/sk sparse-checkout set "${u.path}" && cp -R "/tmp/sk/${u.path}" ${dst} && rm -rf /tmp/sk` },
      { os: 'win', t: 'Windows는 아래 ‘바로 설치’의 Windows 탭 스크립트를 쓰는 것이 가장 쉬워요', sh: null }]
      : [{ os: 'all', t: '저장소 전체가 스킬 하나 — ~/.claude/skills 에 받기', sh: `git clone --depth 1 https://github.com/${u.repo} ${dst}` }];
  }
  return null;
}
function howBox(it) {
  const S = howSteps(it); if (!S) return it.u && it.u.length ? `<div class="how"><h4>설치 방법</h4><p class="hw">스킬 폴더가 여러 개라 아래 <b>바로 설치</b>가 운영체제별 한 번에 실행되는 스크립트를 만들어 줍니다.</p></div>` : '';
  const auto = it.k !== 'tool' || (it.u || []).some(u => u.m === 'cmd');
  return `<div class="how"><h4>설치 방법</h4><ol>${S.map(h => `<li><p>${esc(h.t)}${h.url ? ` <a href="${esc(h.url)}" target="_blank" rel="noopener">열기 ↗</a>` : ''}</p>${h.sh ? codeRow(OSL[h.os] || h.os, h.sh) : `<span class="osb">${OSL[h.os] || h.os}</span>`}</li>`).join('')}</ol>
    <p class="hw">${auto ? '담기 → 장바구니 스크립트가 이 설치를 대신 실행합니다.' : '셀프호스팅·데스크톱 앱이라 스크립트가 대신 설치할 수 없어, 장바구니 스크립트 끝에 <b>직접 해야 할 일</b>로 이 안내를 띄웁니다.'}</p></div>`;
}

/* ---------- 장바구니의 필수 프로그램 합치기 ---------- */
// 같은 프로그램(Node.js 18+ / 20+ / 24+ …)은 하나로 묶고, 가장 높은 최소 버전을 남긴다.
const VERK = new Set(['node', 'python', 'java', 'rust', 'claude']);
const GENERIC = new Set(['acct', 'license', 'browser']);
const vcmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
function mergeReq(list) { // list: [{n, cmd, who}]
  const G = new Map();
  for (const r of list) {
    const k = window.guideKey(r.n, r.cmd), key = k && !GENERIC.has(k) ? k : 'n:' + r.n;
    if (!G.has(key)) G.set(key, { key, k, cmd: r.cmd, names: [], who: [], min: null, max: null });
    const g = G.get(key); if (!g.names.includes(r.n)) g.names.push(r.n); if (!g.who.includes(r.who)) g.who.push(r.who); if (!g.cmd && r.cmd) g.cmd = r.cmd;
    if (k && VERK.has(k)) {
      const m = r.n.match(/(\d+(?:\.\d+)*)(?:\s*[–-]\s*(\d+(?:\.\d+)*))?/);
      if (m) { if (!g.min || vcmp(m[1], g.min) > 0) g.min = m[1]; if (m[2] && (!g.max || vcmp(m[2], g.max) < 0)) g.max = m[2]; }
    }
  }
  return [...G.values()].map(g => {
    const T = g.k && window.GUIDES[g.k] ? window.GUIDES[g.k].t.replace(/\s*\d.*$/, '') : null;
    const label = g.names.length === 1 && !g.min ? g.names[0] : (T || g.names[0]) + (g.min ? ` ${g.min} 이상` : '') + (g.max ? ` (${g.max} 이하)` : '');
    const vs = g.names.length > 1 ? `${g.min ? '요구 버전이' : '표기가'} 다른 ${g.names.length}개(${g.names.join(' · ')})를 하나로 합쳤어요${g.min ? ` — ${g.min} 이상 하나만 깔면 모두 충족` : ''}` : '';
    return { label, cmd: g.cmd, who: g.who.join(', '), min: g.min, note: vs, k: g.k };
  });
}

/* ---------- live GitHub info (상세를 열 때 1회, 1시간 캐시) ---------- */
const ago = d => { const n = Math.floor((Date.now() - new Date(d)) / 864e5); return n <= 0 ? '오늘' : n < 30 ? n + '일 전' : n < 365 ? Math.floor(n / 30) + '개월 전' : Math.floor(n / 365) + '년 전'; };
async function live(it) {
  if (/claude\.(ai|site)|claudeusercontent/.test(location.hostname)) return;
  const k = 'gh:' + it.repo; let j = null;
  try { const c = JSON.parse(sessionStorage.getItem(k) || 'null'); if (c && Date.now() - c.t < 36e5) j = c.j; } catch (e) {}
  if (!j) {
    try { const r = await fetch('https://api.github.com/repos/' + it.repo, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) return; const x = await r.json(); j = { s: x.stargazers_count, pu: x.pushed_at, ar: x.archived }; try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), j })); } catch (e) {} } catch (e) { return; }
  }
  it.s = j.s; it.pu = j.pu; if (cur !== it) return;
  const s = $('#dstar'), p = $('#dpush');
  if (s) { s.textContent = '★ ' + j.s.toLocaleString(); s.title = '방금 GitHub에서 받은 값'; s.classList.add('livev'); }
  if (p) p.textContent = (j.ar ? '보관됨(archived) · ' : '') + '최근 커밋 ' + ago(j.pu);
}

/* ---------- detail ---------- */
let cur = null, subQ = '', subN = 48;
function openDetail(id, q) {
  const it = BY[id]; if (!it) return;
  clearTimeout(flipT); if (curCard) { release(curCard); curCard = null; wave(null); } cur = it; subQ = q || ''; subN = 48;
  const [c] = col(it);
  const head = `<button class="x" data-close aria-label="닫기">×</button>
   <div class="dhero"><div class="dcover">${coverHTML(it, true)}</div>
    <div class="dinfo"><div class="drepo"><span style="color:${it.k === 'tool' ? '#bbb' : c};font-weight:700">${KIND[it.k]}</span><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.repo)} ↗</a><span id="dstar">★ ${it.s.toLocaleString()}</span><span id="dpush">${it.pu ? '최근 커밋 ' + ago(it.pu) : ''}</span>${it.src ? `<span>출처 링크: ${esc(it.src)}</span>` : ''}</div>
     <h2>${esc(it.t)}</h2><p class="lead">${esc(it.d)}</p><p class="long">${esc(it.long || '')}</p>
     <h4 class="dh">핵심 기능</h4><ul>${(it.core || it.f).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
     ${it.ex && it.ex.length ? `<h4 class="dh">이렇게 써요</h4><ul class="exl">${it.ex.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
     <div class="chiprow">${it.g.map(g => `<button data-gotag="${esc(g)}">#${esc(g)}</button>`).join('')}</div>
     ${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}${it.x ? `<p class="note">${esc(it.x)}</p>` : ''}
     ${howBox(it)}
     ${progBox('need', '⚠ 설치 전에 필요해요', it.req.map(r => progRow(r)))}
     ${progBox('pair', '＋ 같이 쓰면 좋아요', it.rec.map(r => progRow(r)))}
     ${progBox('base', '기본 준비물', it.base.map(b => progRow({ n: b, cmd: b === 'git' ? 'git' : 'claude', why: b === 'git' ? '스킬 폴더 내려받기' : '플러그인 설치·실행' })))}
     <div class="dbtns">${isMkt(it) ? '<span class="note">아래에서 원하는 플러그인을 골라 담으세요.</span>' : installable(it) ? `<button class="btn add" data-add="${it.id}" style="background:var(--panel2)">담기</button><button class="btn now" data-now="${it.id}">바로 설치</button>` : ''}<a class="btn ghost" href="${esc(it.url)}" target="_blank" rel="noopener">GitHub에서 보기 ↗</a></div>
    </div></div>`;
  $('#dsheet').innerHTML = head + `<div class="subs" id="subs"></div>`;
  drawSubs(); show('#detail'); live(it);
  if (q) setTimeout(() => $('#subs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
}
function drawSubs() {
  const it = cur, box = $('#subs'); if (!box) return;
  if (!it.sub.length) { box.innerHTML = ''; return; }
  const [c] = col(it), q = subQ.toLowerCase();
  const L = it.sub.filter(s => !q || (s.n + ' ' + s.d + ' ' + (s.k || '')).toLowerCase().includes(q));
  const label = isMkt(it) ? '플러그인' : '포함된 스킬';
  box.innerHTML = `<div class="sh"><h3>${label} ${it.sub.length.toLocaleString()}${it.more ? `+${it.more.toLocaleString()}` : ''}개</h3>${it.sub.length > 8 ? `<input id="subq" type="search" placeholder="${label} 검색" value="${esc(subQ)}" aria-label="${label} 검색">` : ''}</div>
   <div class="mgrid">${L.slice(0, subN).map((s, i) => { const k = it.id + '::' + s.n; return `<div class="cw" style="--d:${(-(i * 0.9) % 6).toFixed(2)}s;--t:${(5.5 + (i % 4) * .5).toFixed(1)}s;--a:-4px"><div class="mini" style="--c:${c}"><h4 title="${esc(s.n)}">${esc(pretty(s.n))}</h4><p class="mk">${esc(s.k || s.d || '설명 없음')}</p>${s.k && s.d ? `<p class="me" title="${esc(s.d)}">${esc(s.d)}</p>` : ''}<div class="row"><button class="btn add" data-add="${esc(k)}">담기</button><button class="btn now" data-now="${esc(k)}">바로 설치</button></div></div></div>`; }).join('')}</div>
   ${L.length > subN ? `<button class="btn ghost more" id="subMore">${(L.length - subN).toLocaleString()}개 더 보기</button>` : ''}
   ${it.more && it.sub.length ? `<p class="note">전체 목록이 너무 길어 ${it.sub.length}개만 표시합니다. 나머지는 GitHub에서 확인하세요.</p>` : ''}`;
  syncCart();
}

/* ---------- cart drawer & install ---------- */
function drawCart() {
  const E = [...cart.values()];
  $('#clist').innerHTML = E.length ? E.map(r => { const [c, gi] = col(r.it); return `<div class="ci"><div class="ic${r.it.k === 'tool' ? ' tool' : ''}" style="--c:${c};--gi:${gi}">${esc(glyph(r.title)[0])}</div><div><b>${esc(r.title)}</b><small>${esc(r.kind)}</small></div><button data-rm="${esc(r.key)}" aria-label="${esc(r.title)} 빼기">×</button></div>`; }).join('') : `<div class="cempty"><b style="color:var(--ink);font-size:18px">장바구니가 비어 있어요</b><br>카드의 ‘담기’를 눌러 보세요.</div>`;
  const P = SkillGen.plan(E.flatMap(r => r.units));
  $('#csum').innerHTML = `<span>플러그인 <b>${P.plugins.length}</b></span><span>스킬 폴더 <b>${P.copies.length}</b></span><span>앱·도구 <b>${P.cmds.length + P.manuals.length}</b></span>`;
  $('#cartGo').disabled = !E.length; $('#cartClr').style.display = E.length ? '' : 'none';
}
let itab = 'bash';
function openInstall(entries, title) {
  const units = entries.flatMap(r => r.units), P = SkillGen.plan(units);
  const raw = [], recs = new Map();
  for (const r of entries) { for (const q of r.it.req) raw.push({ n: q.n, cmd: q.cmd, who: r.it.t }); for (const q of r.it.rec) if (!recs.has(q.n)) recs.set(q.n, { ...q, who: r.it.t }); }
  const needBase = [['Claude Code', 'claude', '플러그인 설치'], ['git', 'git', '스킬 폴더 내려받기']];
  const M = mergeReq(raw);
  const fixOf = (k, os) => { const G = k && window.GUIDES[k]; if (!G) return ''; const c = G.all || (os === 'ps' ? G.win : (G.mac && G.lin && G.mac !== G.lin ? `macOS: ${G.mac}  /  Linux: ${G.lin}` : G.mac || G.lin)); return c && !c.startsWith('§') ? c : (G.url ? '안내: ' + G.url : ''); };
  const checks = M.map(m => ({ cmd: m.cmd, label: m.label, who: m.who, min: m.min, fix: fixOf(m.k, 'bash'), fixPs: fixOf(m.k, 'ps') }));
  const meta = { date: new Date().toLocaleDateString('sv-SE'), count: entries.length, checks };
  const merged = raw.length - M.length;
  const box = `<details class="tg big"${M.length ? ' open' : ''}><summary>${TUBE}<span class="sm"><b>필요한 프로그램 확인·설치 방법</b><span>필수 ${M.length}개${merged > 0 ? ` (겹치는 ${merged}개 합침)` : ''} · 추천 ${recs.size}개 — 스크립트도 시작할 때 자동으로 확인합니다</span></span></summary><div class="tgin">`
    + progBox('need', '⚠ 필수', M.map(m => progRow({ n: m.label, cmd: m.cmd, k: m.k }, m.note ? m.who + ' — ' + m.note : m.who)))
    + progBox('pair', '＋ 같이 쓰면 좋은 것', [...recs.values()].slice(0, 10).map(q => progRow(q)))
    + progBox('base', '기본 준비물', needBase.filter(([, c]) => !M.some(m => m.k === c)).map(([n, c, w]) => progRow({ n, cmd: c, why: w })))
    + `</div></details>`;
  const out = { bash: SkillGen.bash(units, meta), ps: SkillGen.ps(units, meta), slash: SkillGen.slash(units) };
  const steps = { bash: ['macOS·Linux에서 터미널을 엽니다', '아래 스크립트를 복사해 붙여 넣고 Enter', 'Claude Code를 다시 시작합니다'],
    ps: ['Windows에서 PowerShell을 엽니다', '아래 스크립트를 복사해 붙여 넣고 Enter', 'Claude Code를 다시 시작합니다'],
    slash: ['Claude Code를 실행합니다', '플러그인 명령을 한 줄씩 입력합니다', '나머지는 문장을 붙여 넣어 맡깁니다'] };
  const render = () => {
    $('#ibody').innerHTML = `<h2>${esc(title)}</h2><p>플러그인 ${P.plugins.length} · 스킬 폴더 ${P.copies.length} · 앱·도구 ${P.cmds.length}${P.manuals.length ? ` · 직접 할 일 ${P.manuals.length}` : ''} — 웹페이지가 컴퓨터에 직접 설치할 수는 없어서, 한 번에 실행되는 설치 명령을 만들었어요.</p>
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
let lastFocus = null, kbOpen = false;
function show(sel) { if (!$('.ov.on')) lastFocus = document.activeElement; $(sel).classList.add('on'); document.body.style.overflow = 'hidden'; $('#dock').classList.remove('on'); setTimeout(() => $(sel).querySelector('[data-close],button')?.focus(), 30); }
function hide(sel) {
  $(sel).classList.remove('on');
  if (sel === '#detail') { cur = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  if (!$('.ov.on')) {
    document.body.style.overflow = '';
    // 마우스로 연 카드는 다시 포커스하지 않음 (포커스가 돌아오면 카드가 뒤집힌 채 남는 문제 방지)
    if (lastFocus && lastFocus.matches && lastFocus.matches('#grid .card, #grid .scard') && !kbOpen) { lastFocus.blur(); }
    else lastFocus?.focus?.({ preventScroll: true });
    kbOpen = false;
  }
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
  if (g('type')) { st.type = g('type').dataset.type; st.page = 1; return draw(); }
  if (g('unit')) { st.unit = g('unit').dataset.unit; if (st.unit === 'single' && st.type === 'tool') st.type = 'all'; st.page = 1; draw(); return $('#types').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  if (t.closest('#tagMore')) { st.tagsOpen = !st.tagsOpen; return drawFilters(); }
  if (t.closest('#clearF')) { st.cat = '전체'; st.tags.clear(); st.type = 'all'; st.q = ''; $('#q').value = ''; st.page = 1; return draw(); }
  if (t.id === 'flatMore') { st.page++; return draw(); }
  const sc = t.closest('#grid .scard'); if (sc) { const [id, sub] = sc.dataset.single.split('::'); return openDetail(id, sub); }
  if (g('cat')) { st.cat = g('cat').dataset.cat; st.page = 1; return draw(); }
  if (g('tag')) { const v = g('tag').dataset.tag; st.tags.has(v) ? st.tags.delete(v) : st.tags.add(v); st.page = 1; return draw(); }
  if (g('gotag')) { const v = g('gotag').dataset.gotag; st.tags = D.cats.includes(v) ? new Set() : new Set([v]); st.cat = D.cats.includes(v) ? v : '전체'; st.page = 1; hide('#detail'); draw(); return $('#cats').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  if (g('s')) { st.sort = g('s').dataset.s; document.querySelectorAll('#sort button').forEach(b => b.setAttribute('aria-pressed', b === g('s'))); return draw(); }
  if (t.id === 'subMore') { subN += 96; return drawSubs(); }
  const card = t.closest('#grid .card'); if (card) return openDetail(card.dataset.id);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && topOv()) return hide('#' + topOv().id);
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.matches('#grid .card')) { e.preventDefault(); kbOpen = true; openDetail(document.activeElement.dataset.id); }
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.matches('#grid .scard')) { e.preventDefault(); kbOpen = true; const [id, sub] = document.activeElement.dataset.single.split('::'); openDetail(id, sub); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { clearTimeout(draw.h); draw.h = setTimeout(() => { st.q = e.target.value.trim().toLowerCase(); st.page = 1; draw(); }, 140); }
  if (e.target.id === 'subq') { subQ = e.target.value; subN = 48; const pos = e.target.selectionStart; drawSubs(); const n = $('#subq'); n.focus(); n.setSelectionRange(pos, pos); }
});
$('#onlyInst').onchange = e => { st.only = e.target.checked; draw(); };
$('#cols').onchange = e => { const v = e.target.value; const g = $('#grid'); g.classList.toggle('fixed', !!v); g.style.setProperty('--cols', v || 'auto-fill'); try { localStorage.setItem('skillmart.cols', v); } catch (x) {} };
$('#cartBtn').onclick = () => { drawCart(); show('#cart'); };
$('#dockGo').onclick = $('#cartGo').onclick = () => { const E = [...cart.values()]; if (!E.length) return; hide('#cart'); openInstall(E, `장바구니 ${E.length}개 한 번에 설치`); };
$('#cartClr').onclick = () => { cart.clear(); saveCart(); syncCart(); };
$('#home').onclick = e => { e.preventDefault(); st.cat = '전체'; st.tags.clear(); st.q = ''; st.type = 'all'; st.unit = 'repo'; st.page = 1; $('#q').value = ''; draw(); scrollTo({ top: 0, behavior: 'smooth' }); };
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (BY[id]) openDetail(id); });
wob('.mini', 1.04); wob('#grid .scard', 1.04);
/* ---------- 카드 뒤집기 + 물결처럼 밀려나는 이웃 ---------- */
const HOVER = matchMedia('(hover: hover)').matches;
let flipT = 0, curCard = null;
function wave(card) {
  const g = $('#grid'), cws = [...g.querySelectorAll(':scope > .cw')], me = card ? card.closest('.cw') : null;
  if (!me) { cws.forEach((w, i) => { const p = w.firstElementChild; p.style.setProperty('--wd', (i % 6) * 25 + 'ms'); p.style.setProperty('--px', '0px'); p.style.setProperty('--py', '0px'); p.style.setProperty('--ps', '1'); }); return; }
  const top = me.offsetTop, left = me.offsetLeft, W = me.offsetWidth, H = me.offsetHeight;
  for (const w of cws) {
    const p = w.firstElementChild;
    if (w === me) { p.style.setProperty('--wd', '0ms'); p.style.setProperty('--ps', '1.05'); p.style.setProperty('--px', '0px'); p.style.setProperty('--py', '0px'); continue; }
    const dc = Math.round((w.offsetLeft - left) / W), dr = Math.round((w.offsetTop - top) / H), dist = Math.abs(dc) + Math.abs(dr);
    if (dist > 4 || Math.abs(dr) > 1) { p.style.setProperty('--px', '0px'); p.style.setProperty('--py', '0px'); p.style.setProperty('--ps', '1'); continue; }
    const f = Math.exp(-(dist - 1) * .55);
    p.style.setProperty('--wd', dist * 55 + 'ms');
    p.style.setProperty('--px', (dr === 0 ? Math.sign(dc) * 22 * f : Math.sign(dc) * 6 * f).toFixed(1) + 'px');
    p.style.setProperty('--py', (dr === 0 ? 0 : Math.sign(dr) * 12 * f).toFixed(1) + 'px');
    p.style.setProperty('--ps', (1 - .025 * f).toFixed(3));
  }
}
// 뒤집힌 카드는 둥둥 움직임을 멈추고, 회전이 끝나면 평면(2D)으로 바꿔 글씨를 또렷하게
function hold(c) {
  const w = c.closest('.cw'), m = new DOMMatrix(getComputedStyle(w).transform);
  w.style.transform = `translateY(${m.m42}px)`; w.classList.add('hold');
  requestAnimationFrame(() => requestAnimationFrame(() => { w.style.transform = 'translateY(0)'; }));
}
function release(c) {
  const w = c.closest('.cw'); w.classList.remove('hold'); w.style.transform = '';
  if (c.classList.contains('flat')) { c.classList.remove('flat'); void c.offsetWidth; }
  c.classList.remove('on');
}
document.addEventListener('transitionend', e => {
  if (!e.target.classList.contains('flip') || e.propertyName !== 'transform') return;
  const c = e.target.closest('.card'); if (c && c.classList.contains('on')) c.classList.add('flat');
});
if (HOVER && !RM) {
  document.addEventListener('pointerover', e => {
    const c = e.target.closest('#grid .card'); if (!c || c === curCard) return;
    clearTimeout(flipT); if (curCard) release(curCard);
    curCard = c; hold(c); c.classList.add('on'); wave(c);
  });
  document.addEventListener('pointerout', e => {
    const c = e.target.closest('#grid .card'); if (!c || c.contains(e.relatedTarget)) return;
    flipT = setTimeout(() => { if (curCard === c) { release(c); curCard = null; wave(null); } }, 60);
  });
}
/* ---------- 버튼: 젤리 + 옆 버튼 물방울 출렁 + 클릭 물결 ---------- */
const JELLY = '.btn,.pill,.tag,.seg,.unit button,.sort button,.cartbtn,.dock button,.tagmore,.clearf,.cp,.itabs button,.x,.logo';
document.addEventListener('pointerover', e => {
  const b = e.target.closest(JELLY); if (!b || RM || b.contains(e.relatedTarget) || b.disabled) return;
  b.classList.remove('jelly'); void b.offsetWidth; b.classList.add('jelly');
  const bar = b.parentElement; if (!bar || !bar.matches('#cats,#tags,#types,#sort,#unit,.itabs')) return;
  const sib = [...bar.children], i = sib.indexOf(b);
  sib.forEach((s, j) => { const d = Math.abs(j - i); if (!d || d > 4) return; s.style.setProperty('--bd', d * 50 + 'ms'); s.style.setProperty('--bh', (-5 * Math.exp(-(d - 1) * .5)).toFixed(1) + 'px'); s.classList.remove('bob'); void s.offsetWidth; s.classList.add('bob'); });
});
document.addEventListener('animationend', e => { if (e.animationName === 'jelly') e.target.classList.remove('jelly'); if (e.animationName === 'bobw') e.target.classList.remove('bob'); });
document.addEventListener('pointerdown', e => {
  const b = e.target.closest(JELLY); if (!b || RM) return;
  const r = b.getBoundingClientRect(), s = document.createElement('i'), z = Math.max(r.width, r.height) * 2.2;
  s.className = 'rip'; s.style.cssText = `width:${z}px;height:${z}px;left:${e.clientX - r.left - z / 2}px;top:${e.clientY - r.top - z / 2}px`;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden'; b.append(s); setTimeout(() => s.remove(), 650);
});

/* ---------- boot ---------- */
(async () => {
  try {
    const r = await fetch('catalog.json'); if (!r.ok) throw new Error(r.status);
    const reader = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; $('#prog').textContent = `카탈로그 ${Math.round(got / 1024)} KB 받는 중`; }
    D = JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
  } catch (e) { $('#loading').innerHTML = `<b>카탈로그를 불러오지 못했어요</b>${esc(e.message)}`; return; }
  D.items.forEach((it, i) => { it._i = i; BY[it.id] = it; });
  buildFlat();
  try { const v = localStorage.getItem('skillmart.cols'); if (v) { $('#cols').value = v; $('#cols').onchange({ target: $('#cols') }); } } catch (e) {}
  document.querySelectorAll('.gen').forEach(e => e.textContent = D.generated || ''); loadCart(); ticker(); draw();
  const h = location.hash.slice(1); if (BY[h]) openDetail(h);
})();
}
