import json, sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from curate import C, CATS, R, NOTE_EXTRA
from ko_items import K
from install_tools import HOW, REQ_FIX, REC_FIX
TITLE = {} or dict(l.split('=',1) for l in '''claude-plugins-official=Claude Plugins Official
claude-code-setup=Claude Code Setup
caveman=Caveman
claude-mem=Claude Mem
freellmapi=Free LLM API
magpie=Magpie
ecc=Everything Claude Code
addy-agent-skills=Addy Osmani Agent Skills
egm=Elephant Goldfish Model
one-skill=One Skill To Rule Them All
wondelai=Wondel AI Skills
unslop=Unslop
huashu-design=Huashu Design
awesome-design-md=Awesome Design MD
teardown=Teardown
cutaway=Cutaway
sketch-to-3d=Sketch To 3D
rea=Reverse Engineer Anything
earshot=Earshot
yt-dlp=YT DLP
comment-dm-pack=Comment DM Pack
ryze=Ryze Marketing Engineering Skills
last30days=Last 30 Days
agency-agents=The Agency
cal-diy=Cal DIY
electric-motor-design=Electric Motor Design
motor-control-embedded=Embedded Motor Control
electric-machines-engineer=Electric Machines Engineer
realtime-motor-control=Realtime Motor Control
simulink-motor-control=Simulink Design Motor Control
motor-foc-control=Motor FOC Control
ansys-expert=ANSYS Expert
threeui=ThreeUI Community'''.split('\n'))
import datetime
SUBKO = json.load(open('/home/claude/data/subko.json'))

D = '/home/claude/data'
raw = json.load(open(f'{D}/raw.json'))
stars = json.load(open(f'{D}/stars.json'))
repos = [l.strip() for l in open(f'{D}/repos.txt') if l.strip()]
covered = {c['repo'] for c in C}
missing = [r for r in repos if r not in covered]
if missing: print('UNCOVERED', missing)

HARD = {'docs','tests','test','testdata','fixtures','vendor','examples','example','legacy','internal','templates','template','i18n','locales','node_modules'}
SOFT = {'integrations','src','crates','apps','packages','standalone','config','cowork','openclaw','plugins'}

def clean(s, n=190):
    s = re.sub(r'\s+', ' ', s or '').strip().strip('"\'')
    return s if len(s) <= n else s[:n-1].rstrip() + '…'

def canonical(repo, under=None):
    sk = raw[repo]['skills']
    if under: sk = [s for s in sk if s['path'].startswith(under + '/') or s['path'] == under]
    def segs(p): return p.split('/') if p not in ('', '.') else []
    def hard(p): return any(x.startswith('.') or x.lower() in HARD for x in segs(p))
    def score(p): return (sum(x.lower() in SOFT for x in segs(p)), len(p))
    good = [s for s in sk if not hard(s['path'])] or sk
    best = {}
    for s in good:
        p = '' if s['path'] == '.' else s['path']
        base = p.split('/')[-1] if p else repo.split('/')[1]
        if base not in best or score(p) < score(best[base]['path']):
            best[base] = dict(path=p, name=base, desc=clean(s['desc']))
    return sorted(best.values(), key=lambda x: x['name'])

INFER = [('인스타그램', r'instagram|\big[-_]'), ('유튜브', r'youtube|\byt[-_]'), ('SEO', r'\bseo\b|serp|backlink|sitemap|search console|keyword research'),
  ('광고', r'\bads?\b|ads-|-ads|ad-|adwords|campaign|ppc|roas|\bcpa\b|bid-'), ('슬라이드', r'slide|deck|pptx|presentation'), ('다이어그램', r'diagram|flowchart|mermaid'),
  ('3D', r'three\.?js|\b3d\b|webgl'), ('애니메이션', r'animation|motion|remotion'), ('문서', r'docx|\bpdf\b|document|xlsx|spreadsheet'), ('코드품질', r'code review|refactor|lint|\btests?\b|tdd'),
  ('프론트엔드', r'frontend|front-end|react|tailwind|\bcss\b|next\.?js'), ('UI/UX', r'\bui\b|\bux\b|interface design|usability'), ('음성', r'voice|speech|transcri|\baudio'),
  ('메모리', r'\bmemory\b'), ('모터', r'\bmotor|\bfoc\b|pmsm|bldc|synrm'), ('제어', r'control loop|\bpid\b|controller|control system'), ('시뮬레이션', r'simulation|\bfea\b|\bcfd\b|ansys|comsol|openfoam|simulink'),
  ('로보틱스', r'robot|\bros ?2?\b|moveit|nav2'), ('자동화', r'automat|schedul|\bcron\b'), ('웹크롤링', r'scrap|crawl'), ('리버스엔지니어링', r'reverse[- ]engineer'),
  ('디자인시스템', r'design[- ]system|design tokens'), ('기획', r'\bspec\b|\bprd\b|requirement|brainstorm|roadmap')]
TAG2CAT = {'인스타그램': '마케팅', '유튜브': '마케팅', 'SEO': '마케팅', '광고': '마케팅', '애니메이션': '영상·콘텐츠', '3D': '디자인', 'UI/UX': '디자인', '디자인시스템': '디자인', '슬라이드': '디자인',
  '모터': '엔지니어링', '제어': '엔지니어링', '시뮬레이션': '엔지니어링', '로보틱스': '엔지니어링', '음성': '영상·콘텐츠', '문서': '생산성', '프론트엔드': '개발', '코드품질': '개발', '웹크롤링': '리서치'}
STRONG = {'인스타그램', '유튜브', 'SEO', '모터', '시뮬레이션', '로보틱스', '웹크롤링', '리버스엔지니어링', '디자인시스템', '3D', '다이어그램', '슬라이드'}
def infer(name, desc, parent):
    nm = (name.replace('-', ' ').replace('_', ' ') + ' | ' + name).lower(); ds = (desc or '').lower(); out = []
    for tag, rx in INFER:
        if tag in parent or tag in out: continue
        if re.search(rx, nm) or (tag in STRONG and re.search(rx, ds)): out.append(tag)
    if re.search(r'secur|vulnerab|threat|pentest|exploit', nm) and '보안' not in parent: out.append('보안')
    for tag in list(out):
        cat = TAG2CAT.get(tag)
        if cat and cat not in parent and cat not in out: out.append(cat)
    return out

def market(repo):
    for p in raw[repo]['plugins']:
        if p['plugins'] and p['file'] == '.claude-plugin/marketplace.json':
            seen = []; out = []
            for x in p['plugins']:
                if x['name'] not in seen: seen.append(x['name']); out.append(x)
            return p['name'], out
    return None, []

items = []
for c in C:
    repo = c['repo']
    c = dict(c, g=[x for x in c['g'] if x != '앱·도구'])
    it = dict(id=c['id'], repo=repo, url=f"https://github.com/{repo}", t=TITLE.get(c['id'], c['t']), k=c['k'], d=c['d'], f=c['f'],
              g=c['g'], s=stars.get(repo.lower(), 0), src=c.get('src'))
    k = c['k']; subs = []; inst = None
    if k in ('official', 'market'):
        mk, pl = market(repo)
        subs = [dict(n=x['name'], d=clean(x['desc'], 160), u=[dict(m='plugin', src=repo, mk=mk, p=[x['name']])]) for x in pl]
        it['note'] = f"마켓플레이스 '{mk}' · 플러그인 {len(pl)}개 · 필요한 것만 골라 담기"
    elif k == 'plugin':
        mk, pl = market(repo)
        assert mk, repo
        names = c.get('p') or [x['name'] for x in pl]
        inst = [dict(m='plugin', src=repo, mk=mk, p=names)]
        if c.get('subpath'):
            it['url'] = f"https://github.com/{repo}/tree/HEAD/{c['subpath']}"
        sk = canonical(repo, c.get('subpath'))
        subs = [dict(n=s['name'], d=s['desc'], u=[dict(m='copy', repo=repo, path=s['path'], name=s['name'])]) for s in sk]
        it['note'] = f"플러그인 {', '.join(n + '@' + mk for n in names)}"
    elif k == 'skills':
        sk = canonical(repo)
        inst = [dict(m='copy', repo=repo, path=s['path'], name=s['name']) for s in sk]
        subs = [dict(n=s['name'], d=s['desc'], u=[u]) for s, u in zip(sk, inst)] if len(sk) > 1 else []
        if len(sk) == 1 and not it['d']: it['d'] = sk[0]['desc']
        it['note'] = f"스킬 폴더 {len(sk)}개를 ~/.claude/skills 에 복사"
        if len(sk) == 1:
            it['k'] = k = 'skill'; it['note'] = '스킬 1개를 ~/.claude/skills 에 복사'
    elif k == 'skill':
        p = c['path']; name = p.split('/')[-1]
        assert any(s['path'] == p for s in raw[repo]['skills']), p
        inst = [dict(m='copy', repo=repo, path=p, name=name)]
        it['url'] = f"https://github.com/{repo}/tree/HEAD/{p}"
        total = len({s['name'] for s in raw[repo]['skills']})
        it['note'] = f"{repo} 컬렉션({total:,}개 스킬) 중 1개 · 별은 저장소 기준"
    elif k == 'tool':
        h = HOW.get(c['id'])
        assert h, 'NOHOW ' + c['id']
        inst = h['u']
        it['how'] = [dict(os=o, t=t_, sh=sh_, url=ur_) for o, t_, sh_, ur_ in h['steps']]
        auto = any(u['m'] == 'cmd' for u in inst)
        it['note'] = '스킬이 아닌 앱·도구입니다 · ' + ('설치 명령을 장바구니 스크립트가 실행' if auto else '아래 설치 방법을 따라 직접 설치 (장바구니 스크립트에 할 일로 표시)')
    it['n'] = len(subs) if subs else (len(inst) if inst and k != 'tool' else 0)
    if k == 'plugin' and not subs: it['n'] = len(inst[0]['p'])
    if c['id'] == 'babysitter':
        it['more'] = len(subs); subs = []
        it['note'] = '플러그인 babysitter@babysitter · 도메인 스킬 2,000여 개 중 모터 관련 스킬만 아래에 표시 (나머지는 GitHub)'
    for s in subs:
        tg = infer(s['n'], s.get('d', ''), it['g'])
        if tg: s['tg'] = tg
        ko = SUBKO.get(c['id'] + '::' + s['n'])
        if ko: s['k'] = ko
    kk = K.get(c['id'])
    kk = kk or dict(kw=[], core=[], long='', ex=[]); print('NOKO', c['id']) if not kk['kw'] else None
    it.update(kw=kk['kw'], core=kk['core'], long=kk['long'], ex=kk.get('ex', []))
    CAP = 400
    if len(subs) > CAP:
        it['more'] = len(subs) - CAP; subs = subs[:CAP]
    it['sub'] = subs
    r = dict(R.get(c['id'], {}))
    if c['id'] in REQ_FIX: r['req'] = REQ_FIX[c['id']]
    if c['id'] in REC_FIX: r['rec'] = REC_FIX[c['id']]
    it['req'] = [dict(n=a, why=b_, cmd=cm) for a, b_, cm in r.get('req', [])]
    it['rec'] = [dict(n=a, why=b_, ref=(rf[1:] if rf and rf.startswith('@') else None), url=(rf if rf and rf.startswith('http') else None)) for a, b_, rf in r.get('rec', [])]
    base = []
    if k in ('plugin', 'official'): base.append('Claude Code')
    if inst and any(u['m'] == 'copy' for u in inst) or (subs and subs[0]['u'][0]['m'] == 'copy'): base.append('git')
    it['base'] = base
    if c['id'] in NOTE_EXTRA: it['x'] = NOTE_EXTRA[c['id']]
    post = r.get('post')
    if post:
        for u in (inst or []) + [s['u'][0] for s in subs]:
            if u['m'] == 'copy': u['post'] = post
    it['u'] = inst
    items.append(it)

# ---- 단일 스킬이 묶음(스킬 묶음·플러그인)에 이미 들어 있으면 묶음을 우선하고 단일 카드를 없앤다
BUNDLE_K = ('skills', 'plugin', 'market', 'official')
inb = {}
for b in items:
    if b['k'] in BUNDLE_K:
        for sb in b['sub']:
            u = sb['u'][0]
            if u['m'] == 'copy': inb[(u['repo'], u['path'])] = b['id']
moved = {}
for it in items:
    if it['k'] != 'skill' or not it.get('u'): continue
    u = it['u'][0]
    host = inb.get((u['repo'], u['path']))
    if not host:  # 하위 목록을 숨긴 플러그인(예: babysitter)에 포함된 경우 → 그 묶음의 하위 스킬로 옮김
        host = next((b['id'] for b in items if b['k'] in BUNDLE_K and b['repo'] == u['repo'] and b.get('more')), None)
        if host:
            hb = next(b for b in items if b['id'] == host)
            hb['sub'].append(dict(n=u['name'], d='', k=it['d'], u=[u], tg=[t for t in it['g'] if t not in CATS]))
            hb['g'] = list(dict.fromkeys(hb['g'] + it['g']))
    if host: moved[it['id']] = host; print('DEDUP', it['id'], '->', host)
items = [it for it in items if it['id'] not in moved]
for it in items:
    for r_ in it['rec']:
        if r_['ref'] in moved: r_['ref'] = moved[r_['ref']]
    seen_ = set(); it['rec'] = [r_ for r_ in it['rec'] if r_['ref'] != it['id'] and not ((r_['ref'] or r_['n']) in seen_ or seen_.add(r_['ref'] or r_['n']))]

alltags = {}
for it in items:
    for g in it['g'] + [t for s in it['sub'] for t in s.get('tg', [])]: alltags[g] = alltags.get(g, 0) + 1
sub_tags = sorted([t for t in alltags if t not in CATS], key=lambda t: -alltags[t])
out = dict(generated=datetime.date.today().isoformat(), cats=CATS, tags=sub_tags, items=items)
os.makedirs('/home/claude/site', exist_ok=True)
s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
open('/home/claude/site/catalog.json', 'w').write(s)
print(len(items), 'items', len(s)//1024, 'KB', 'subs', sum(len(i['sub']) for i in items))
print('tags', sub_tags)
for it in sorted(items, key=lambda x: -x['s'])[:5]: print(it['t'], it['s'], it['n'])
ids = {i['id'] for i in items}
for it in items:
    if re.search(r'[^A-Za-z0-9 ]', it['t']) or any(w[:1].islower() for w in it['t'].split()): print('TITLE?', it['id'], it['t'])
for it in items:
    if not any(g in CATS for g in it['g']): print('NOCAT', it['id'])
for it in items:
    if it['k'] in ('skills','plugin') and it['n'] == 0: print('ZERO', it['id'])
    for r_ in it['rec']:
        if r_['ref'] and r_['ref'] not in ids: print('BADREF', it['id'], r_['ref'])
for k_ in R:
    if k_ not in ids and k_ not in moved: print('BADR', k_)
