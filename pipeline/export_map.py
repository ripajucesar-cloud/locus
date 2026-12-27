import json
from openpyxl import load_workbook
p='/home/claude/work/Space Inventory - Master.xlsx'
wb=load_workbook(p,data_only=True); wf=load_workbook(p)
ws=wb['Inventory']; wsf=wf['Inventory']
photo={}
for r in wb['Photos'].iter_rows(min_row=2,values_only=True):
    if r[3]=='Photo' and r[0] not in photo: photo[r[0]]=r[5]
decks=[]; out=[]
PC=json.load(open('/home/claude/map/photo_counts.json'))
for i,r in enumerate(ws.iter_rows(min_row=2,values_only=True),2):
    if not r[18]: continue
    h=wsf.cell(i,34).hyperlink
    dk=[]
    for t in (r[23] or '').split('; '):
        if t and not t.startswith('Email'):
            if t not in decks: decks.append(t)
            dk.append(decks.index(t))
    d=dict(id=r[0],st=r[1],a=r[2],s=r[3] or '',ar=r[4] or '',bo=r[7] or '',sf=r[8],r=r[9],mo=r[31] or (r[10] if isinstance(r[10],(int,float)) else None),ty=(r[27] or '').split(' /')[0].split(' (')[0],la=r[18],lo=r[19],br=r[22] or '',bc=r[28] or '',ph=photo.get(r[0],''),np=r[15] or 0,em=h.target if h else '',cp=1 if r[34] else 0,rp=(r[30] or '')[:160],dk=dk or None,pp=1 if r[0] in PC else None,d=(r[21] or '')[:520] if r[0]<='SP-0649' else None,cd=r[12] or '',lt=r[13] or '',tm=r[14] or '')
    out.append({k:v for k,v in d.items() if v not in ('',None)})
open('/home/claude/map/spaces.json','w').write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n]\n')
json.dump(decks,open('/home/claude/map/decks.json','w'),ensure_ascii=False)
import collections
print(len(out),'of',ws.max_row-1,'mapped; decks',len(decks),'vts spaces',sum(1 for o in out if o.get('dk')),collections.Counter(o.get('bo') for o in out))
