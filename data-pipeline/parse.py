import os, json, re, sys, glob
root = sys.argv[1]; out = {}
def fm(text):
    m = re.match(r'^﻿?---\s*\n(.*?)\n---', text, re.S)
    d = {}
    if not m: return d
    body = m.group(1)
    # simple yaml: key: value, with folded multi-line
    cur=None
    for line in body.split('\n'):
        mm = re.match(r'^([A-Za-z_\-]+):\s*(.*)$', line)
        if mm:
            cur = mm.group(1); v = mm.group(2).strip()
            if v in ('>','|','>-','|-'): v=''
            d[cur]=v.strip('"\'')
        elif cur and line.startswith((' ','\t')):
            d[cur]=(d[cur]+' '+line.strip()).strip()
    return d
for d in sorted(os.listdir(root)):
    p = os.path.join(root,d); repo = d.replace('__','/',1)
    skills=[]
    for dp,dn,fn in os.walk(p):
        if '.git' in dp.split(os.sep): continue
        for f in fn:
            if f.lower()=='skill.md':
                fp=os.path.join(dp,f)
                try: t=open(fp,encoding='utf-8',errors='ignore').read()
                except: continue
                meta=fm(t)
                rel=os.path.relpath(dp,p)
                skills.append({'path':rel,'name':meta.get('name') or os.path.basename(dp),'desc':(meta.get('description') or '')[:400]})
    plug=[]
    for fp in glob.glob(p+'/**/.claude-plugin/*.json',recursive=True)+glob.glob(p+'/.claude-plugin/*.json'):
        try: j=json.load(open(fp))
        except: continue
        plug.append({'file':os.path.relpath(fp,p),'name':j.get('name'),'plugins':[{'name':x.get('name'),'source':x.get('source') if isinstance(x.get('source'),str) else json.dumps(x.get('source')),'desc':(x.get('description') or '')[:200]} for x in j.get('plugins',[])] if isinstance(j.get('plugins'),list) else None,'desc':(j.get('description') or '')[:200]})
    readme=''
    for r in ('README.md','readme.md'):
        if os.path.exists(os.path.join(p,r)):
            readme=open(os.path.join(p,r),encoding='utf-8',errors='ignore').read(); break
    out[repo]={'skills':skills,'plugins':plug,'readme_len':len(readme),'readme_head':re.sub(r'\s+',' ',re.sub(r'<[^>]+>|!\[.*?\]\(.*?\)','',readme))[:700]}
json.dump(out,open('raw.json','w'),ensure_ascii=False,indent=1)
for k,v in out.items(): print(k,len(v['skills']),len({s['name'] for s in v['skills']}))
