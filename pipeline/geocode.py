import json,urllib.request,urllib.parse,os,ssl,concurrent.futures,time,sys
sys.argv=['x']
exec(open('/home/claude/scripts/build.py').read().split("# ---------- workbook")[0])
CACHE='/home/claude/mail/geo.json'; G=json.load(open(CACHE)) if os.path.exists(CACHE) else {}
ctx=ssl.create_default_context(cafile=os.path.expanduser('~/.ccr/ca-bundle.crt')) if os.path.exists(os.path.expanduser('~/.ccr/ca-bundle.crt')) else ssl.create_default_context()
todo=[(k,b) for k,b in bldg.items() if not b['lat'] and k not in G and BORO(b.get('zip',''))!='New Jersey' and any(r['bk']==k for r in spaces.values())]
print('to geocode',len(todo),'cached',len(G))
def go(kb):
    k,b=kb
    q=' '.join(x for x in [b['address'].replace('–','-'),b.get('city','') or 'New York','NY',b.get('zip','')] if x)
    try:
        u='https://geosearch.planninglabs.nyc/v2/search?size=1&text='+urllib.parse.quote(q)
        d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=20,context=ctx))
        f=d['features'][0] if d.get('features') else None
        if not f: return k,None
        p=f['properties']; lng,lat=f['geometry']['coordinates']
        ok=(not b.get('zip')) or p.get('postalcode')==b['zip'] or (p.get('postalcode','')[:3]==b['zip'][:3] and p.get('confidence',0)>=0.8)
        return k,dict(lat=round(lat,6),lng=round(lng,6),zip=p.get('postalcode',''),label=p.get('label','')[:60],conf=p.get('confidence'),ok=bool(ok),layer=p.get('layer'))
    except Exception as e:
        return k,dict(err=str(e)[:80])
with concurrent.futures.ThreadPoolExecutor(6) as ex:
    for i,(k,v) in enumerate(ex.map(go,todo)):
        if v is None or 'err' not in v: G[k]=v
        if i%200==0: json.dump(G,open(CACHE,'w'))
json.dump(G,open(CACHE,'w'))
ok=sum(1 for v in G.values() if v and v.get('ok')); print('cached',len(G),'ok',ok,'none',sum(1 for v in G.values() if v is None),'mismatch',sum(1 for v in G.values() if v and not v.get('ok')))
print([ (bldg[k]['address'],v['label'],v['conf']) for k,v in list(G.items())[:6] if v])
