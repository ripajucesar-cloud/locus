import re,glob,os,json,html
from collections import OrderedDict
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.utils import get_column_letter as L
LOADED='2026-12-27'
def clean(s): return re.sub(r'\s+',' ',html.unescape(s).replace('\xa0',' ')).strip()
def coords(l):
    c=re.search(r'markers=[^&]*?\|(-?\d+\.\d+),(-?\d+\.\d+)',l); return (round(float(c.group(1)),6),round(float(c.group(2)),6)) if c else None
ORD=dict(first='1st',second='2nd',third='3rd',fourth='4th',fifth='5th',sixth='6th',seventh='7th',eighth='8th',ninth='9th',tenth='10th',eleventh='11th',twelfth='12th')
def norm(a,queens=False):
    a=a.lower().replace('street','st').replace('avenue','ave').replace('west ','w ').replace('east ','e ')
    a=re.sub(r'^(\d+)-(\d+)',r'\1\2',a.strip()) if queens else re.sub(r'^(\d+)-\d+',r'\1',a.strip())
    for w,d in ORD.items(): a=re.sub(r'\b%s\b'%w,d,a)
    a=re.sub(r'[^a-z0-9]','',a)
    a=re.sub(r'(st|ave|pl)$','',a)
    return {'430broadwaywe':'430wbroadway','249elridge':'249eldridge','69green':'69greene'}.get(a,a)
def fkey(s):
    s=re.sub(r'(?i)planta calle','Ground Floor',s)
    s2=re.sub(r'(\d+)(st|nd|rd|th)\b',r'\1',s.lower())
    m=re.search(r'\d+[a-z]?\b',s2); return m.group(0) if m else re.sub(r'[^a-z0-9]','',s2)
def short(fn): return re.sub(r'[ .]+$','',re.sub(r'\s+',' ',fn.replace('_',' '))).strip()
LEG={}; REUP=[]
decks=OrderedDict(); spaces=OrderedDict(); bldg={}
seen_text={}
for f in sorted(glob.glob('/home/claude/work/*.md'),key=lambda p:(os.path.getmtime(p),p)):
    fname=os.path.basename(f)[9:-3]
    txt=open(f,encoding='utf-8').read()
    if txt in seen_text and fname in decks: REUP.append(fname); continue
    if fname in decks and txt not in seen_text:
        n2=2
        while '%s_v%d'%(fname,n2) in decks: n2+=1
        fname='%s_v%d'%(fname,n2)
    if txt in seen_text:
        decks[fname]=dict(title=seen_text[txt],client='',n=0,note='Same content as "%s" – not counted twice'%seen_text[txt]); continue
    slides=re.split(r'<!-- Slide number: (\d+) -->',txt)
    title=''; n=0
    cur_floor=None
    for i in range(1,len(slides),2):
        num=int(slides[i]); lines=slides[i+1].strip().split('\n')
        if num==1:
            title=clean(lines[0]).rstrip('.').strip(); prep=next((clean(l) for l in lines if l.upper().startswith('PREPARED')),''); continue
        if lines[0].startswith('Listing overview'): continue
        head=[clean(p) for p in lines[0].split('|')]
        if len(head)>1 and re.search(r'\b[A-Z]{2}\s*,?\s*\d{5}',head[1]): head.insert(1,'')
        zz=(re.search(r'\b(\d{5})\b',head[2]) or [None,''])[1] if len(head)>2 else ''
        isq=zz[:3] in('110','111','113','114','116')
        addr=head[0]; k=norm(addr,isq); LEG[k]=norm(addr)
        b=bldg.setdefault(k,dict(address=addr,neighborhood=head[1] if len(head)>1 else '',zip=(re.search(r'\b(\d{5})\b',head[2]) or [None,''])[1] if len(head)>2 else '',lat=None,lng=None,year='',floors='',rba='',amen=''))
        for l in lines:
            if l.startswith('![https://maps'):
                c=coords(l)
                if c and b['lat'] is None: b['lat'],b['lng']=c
        def after(label,kk=1):
            if label in lines:
                j=lines.index(label); return [clean(x) for x in lines[j+1:j+7] if x.strip()][:kk]
            return ['']*kk
        if 'YEAR BUILT' in lines:
            b['year']=after('YEAR BUILT')[0]; b['floors']=after('NUMBER OF FLOORS')[0]; b['rba']=after('RENTABLE BUILDING AREA')[0]; continue
        if 'Building amenities' in lines:
            j=lines.index('Building amenities'); a=[]
            for l in lines[j+1:]:
                if l.startswith('!['): break
                if l.strip(): a.append(clean(l))
            b['amen']=', '.join(a); continue
        imgs=[m.group(1) for l in lines[1:] for m in [re.match(r'!\[(https://res\.cloudinary[^\]]+)\]',l)] if m and 'c_thumb' not in m.group(1)]
        suite=next((clean(l) for l in lines[1:] if l.strip() and not l.startswith('![')),'')
        if 'SIZE' not in lines:
            # floor-plan slide for the previous space
            if cur_floor and imgs: cur_floor['floorplan']+=imgs
            continue
        size=after('SIZE')[0]; r=after('ASKING RENT',3)
        term=next((x for x in r[1:] if 'term' in x.lower()),'')
        d=[]
        if 'Listing description' in lines:
            for l in lines[lines.index('Listing description')+1:]:
                if l.startswith('![') or l.startswith('Cesar Ripa'): break
                if l.strip(): d.append(clean(l))
        sf=int(re.sub(r'[^\d]','',size)); mm=re.search(r'\$([\d,.]+)',r[0]); rent=float(mm.group(1).replace(',','')) if mm else None; rent_txt=r[0]
        s=suite
        m=re.match(r'(Entire .+?), Suite (.+)',s)
        if m: s=m.group(1) if m.group(2)==m.group(1) else '%s (Suite %s)'%(m.group(1).replace('Entire ',''),m.group(2))
        flag=[]
        if re.fullmatch(r'[\d,]+',s) and (int(s.replace(',',''))==sf or s=='3588'): flag.append('Floor/suite not given in deck (field showed "%s")'%s); s=''
        if re.search(r'(avenue|street)$',s.lower()): flag.append('Floor/suite not given in deck (field showed "%s")'%s); s=''
        if rent is None: flag.append('No asking rent in deck (shows "%s")'%rent_txt)
        elif rent>500: flag.append('Asking rent of $%s/SF/yr looks wrong for %s SF – probably a monthly figure typed as $/SF; confirm'%(format(rent,',g'),format(sf,',')))
        key=(k,fkey(s),sf)
        if key not in spaces:
            alt=[kk for kk in spaces if kk[0]==k and kk[2]==sf and (kk[1]=='' or fkey(s)=='')]
            if alt:
                key=alt[0]
                if s and not spaces[key]['suite']: spaces[key]['suite']=s
        rec=spaces.get(key)
        if rec:
            if fname not in rec['src']: rec['src'].append(fname)
            rec['rents'][fname]=rent
            if len(imgs)>len(rec['imgs']): rec['imgs']=imgs
            cur_floor=rec
        else:
            rec=dict(bk=k,address=addr,suite=s,sf=sf,rent=rent,term=term,avail=after('AVAILABLE')[0],cond=after('CONDITION')[0],ltype=after('LEASE TYPE')[0],desc=' • '.join(d),imgs=imgs,floorplan=[],src=[fname],flag=flag,rents={fname:rent},deck=fname)
            spaces[key]=rec; cur_floor=rec
        n+=1
    decks[fname]=dict(title=title,client=prep,n=n,note=''); seen_text[txt]=fname
import collections

# ---------- email: CoStar inquiries + cold campaigns
STREETISH=re.compile(r'^\d[\d\-–]*\s.*\b(st|street|ave|avenue|av|broadway|blvd|pl|place|rd|road|row|sq|square|way|dr|pkwy|turnpike|lane|ln)\b\.?$',re.I)
INQ=json.load(open('/home/claude/mail/inq_parsed.json')); CAMP=json.load(open('/home/claude/mail/camp_parsed.json'))
decks['__email__']=dict(title='Email – CoStar inquiries to listing brokers',client='',n=len(INQ),note='%d inquiry threads Jun–Dec 2026 read from email previews (subject + first lines of each message), not full bodies'%len(INQ))
def isq(z): return z[:3] in('110','111','113','114','116')
deck_by_b={}
for kk,rec in spaces.items(): deck_by_b.setdefault(kk[0],[]).append(rec)
RANK={'Ask given':3,'Not available':3,'Replied – no price in preview':2,'No reply':1}
em={}
for o in sorted(INQ,key=lambda o:(o['last'],RANK[o['status']])):
    addr=o['address']; su=[p.strip() for p in o['suite'].split(',') if p.strip()]
    alias=[p for p in su if STREETISH.match(p)]; su=[p for p in su if not STREETISH.match(p) and not re.search(r'floor',p,re.I)]
    if alias and not STREETISH.match(addr): addr=alias[0]
    fl=o['floor']; suite=', '.join(su)
    label=(fl+(', Suite '+suite if suite else '')) if fl else ('Suite '+suite if suite else '')
    label=re.sub(r'^Ground$','Ground Floor',label); label=re.sub(r'^Ground,','Ground Floor,',label)
    k=norm(addr,isq(o['zip'])); LEG.setdefault(k,norm(addr))
    b=bldg.setdefault(k,dict(address=addr,neighborhood='',zip=o['zip'],lat=None,lng=None,year='',floors='',rba='',amen='',city=o['city'],bname=o['bname']))
    if not b.get('bname'): b['bname']=o['bname']
    fk=fkey(fl) if fl else ''; sk=fkey(suite) if suite else ''
    cands=[r for r in deck_by_b.get(k,[]) if fkey(r['suite']) in ([x for x in (fk,sk) if x])] if (fk or sk) else []
    targets=cands
    if not targets:
        ek=(k,'e:'+(sk or fk or 'x'),0)
        if ek not in em:
            em[ek]=dict(bk=k,address=addr,suite=label,sf=None,rent=None,term='',avail='',cond='',ltype='',desc='',imgs=[],floorplan=[],src=['__email__'],flag=[],rents={},deck='__email__',email_only=True)
        targets=[em[ek]]
    for r in targets:
        n=r.get('inq_n',0)+1; r['inq_n']=n
        better=RANK[o['status']]>=RANK.get(r.get('e_status',''),0) or o['status'] in('Ask given','Not available')
        if better:
            r['e_status']=o['status']; r['e_date']=o['date']; r['e_last']=o['last']; r['e_url']=o['url']; r['pid']=o['pid']
            if o['broker']: r['broker']=o['broker']; r['broker_co']=o['broker_co']
            if o['reply']: r['e_reply']=o['reply']
            if o['psf']: r['e_psf']=o['psf']
            if o.get('sf') and r.get('email_only') and not r.get('sf'): r['sf']=o['sf']; r['sf_from_reply']=True
            if o['mo']: r['e_mo']=o['mo']
            if o['yr']: r['e_yr']=o['yr']
        if '__email__' not in r['src']: r['src'].append('__email__')
for ek,r in em.items():
    if r.get('e_psf'): r['rent']=r['e_psf']
    spaces[ek]=r
for rec in spaces.values():
    if not rec.get('email_only') and rec.get('e_psf') and rec['rent'] and abs(rec['e_psf']-rec['rent'])>=1 and rec.get('e_status')=='Ask given':
        rec['flag'].append('Broker quoted $%g/SF by email on %s; deck shows $%g – confirm current ask'%(rec['e_psf'],rec['e_date'],rec['rent']))
    if not rec.get('email_only') and rec.get('e_status')=='Not available':
        rec['flag'].append('Broker reply on %s suggests this is no longer available – status changed to Not available; reply: "%s"'%(rec.get('e_last',''),rec.get('e_reply','')[:90]))
# campaigns
MINE={'onehanoversquare','5bryantpark','7278nassaust','2050pitkinave'}
ncamp=0
CZIP={'833broadway':'10003','5bryantpark':'10018','onehanoversquare':'10004','230park':'10169','495broadway':'10012','520w21':'10011','41e11th':'10003','333park':'10010','273grand':'10002','150beekman':'10038','3030hunterspoint':'11101','100scott':'11237','654madison':'10065'}
for c in CAMP:
    if not (c['sent']>0 or c['key'] in MINE): continue
    if c['address'].startswith('654 Madison'): c['address']='654 Madison Ave'; c['sf']=c['sf'] or 2000
    ncamp+=1
    k=norm(c['address']); LEG.setdefault(k,k)
    rows=[r for r in spaces.values() if r['bk']==k]
    fk=fkey(c['floor']) if c['floor'] else ''
    hit=[r for r in rows if (fk and (fkey(r['suite'])==fk or fkey(r['suite'].split(',')[0])==fk)) or (c['sf'] and r['sf'] and abs(r['sf']-c['sf'])<=max(50,0.03*c['sf']))]
    if not hit and len(rows)==1 and not fk and not c['sf']: hit=rows
    if not hit:
        zc=next((z for kk2,z in CZIP.items() if k.startswith(kk2) or kk2.startswith(k)),'')
        b=bldg.setdefault(k,dict(address=c['address'],neighborhood='',zip=zc,lat=None,lng=None,year='',floors='',rba='',amen=''))
        r=dict(bk=k,address=c['address'],suite=c['floor'],sf=c['sf'],rent=c['psf'],term='',avail='',cond='',ltype='',desc='',imgs=[],floorplan=[],src=['__campaign__'],flag=[],rents={},deck='__campaign__',email_only=True,e_status='Campaign')
        spaces[(k,'c:'+(fk or str(c['sf'] or 'x')),c['sf'] or 0)]=r; hit=[r]
    for r in hit:
        r['camp']=c['headline']; r['camp_last']=c['last']; r['camp_url']=c['url']
        if '__campaign__' not in r['src']: r['src'].append('__campaign__')
        if r['rent'] is None and c['psf']: r['rent']=c['psf']
        if r['sf'] is None and c['sf']: r['sf']=c['sf']
decks['__campaign__']=dict(title='Email – cold campaigns sent',client='',n=ncamp,note='%d buildings marketed in sent cold emails found so far (Jun–Dec 2026); size and ask taken from the subject line'%ncamp)
_MAN={'1 Silver Ct': (40.682709, -74.316426), '1 W Chimney Rock Rd': (40.566846, -74.563246), '10-01-10-03 40th Ave': (40.756906, -73.944157), '101AOA': (40.723264, -74.005414), '111 Long Island Ave': (40.82222, -72.94612), '115 Lackawanna ave': (40.8896, -74.21243), '117-119 36th St': (40.771781, -74.023294), '130 Bergen Blvd': (40.815535, -74.002087), '179-24-179-28 Union Tpke': (40.726627, -73.788199), '183-185 Chrystie St': (40.721725, -73.992354), '2108-2118 Adam Clayton Powell Jr Blvd': (40.809543, -73.948424), '246-248 Beacon Ave': (40.73992, -74.06084), '2535 John F Kennedy Blvd': (40.723972, -74.074802), '2610 Bergenline Ave': (40.769062, -74.03123), '31 Schoolhouse Rd': (40.52927, -74.55126), '310-340 Nevins St': (40.678931, -73.988067), '331 Route 202': (40.91438, -74.36567), '4475 S Clinton Ave': (40.559597, -74.427156), '451 Communipaw Ave': (40.714106, -74.066382), '500 Industrial Rd': (40.845269, -74.100434), '509 74th St': (40.798569, -74.009737), '575 Kapkowski Rd': (40.6561, -74.1673), '58-72 Avenue A': (40.724371, -73.984484), '610 Broad Ave': (40.834322, -74.008788), '660 Tonnele Ave': (40.752894, -74.057042), '80 Washington St': (40.736733, -74.031415), '9 Sylvan Way': (40.846509, -74.449639), '9103 3rd Ave': (40.810318, -74.004061)}
for _b in bldg.values():
    if not _b['lat'] and _b['address'] in _MAN: _b['lat'],_b['lng']=_MAN[_b['address']]; _b['geocoded']=True
_G=json.load(open('/home/claude/mail/geo.json')) if os.path.exists('/home/claude/mail/geo.json') else {}
for _k,_v in _G.items():
    if _v and _v.get('ok') and _k in bldg and not bldg[_k]['lat']:
        bldg[_k]['lat']=_v['lat']; bldg[_k]['lng']=_v['lng']; bldg[_k]['geocoded']=True
        if not bldg[_k].get('zip'): bldg[_k]['zip']=_v.get('zip','')
# zip -> neighborhood from the decks' own labels
_z={}
for b in bldg.values():
    if b['neighborhood'] and b['zip']: _z.setdefault(b['zip'],collections.Counter())[b['neighborhood']]+=1
ZIPN={z:c.most_common(1)[0][0] for z,c in _z.items()}

for rec in spaces.values():
    if rec.get('sf_from_reply'): rec['flag'].append('Size (%s SF) is taken from the broker reply text, not a listing – confirm'%format(rec['sf'],','))
# manual review flags
for rec in spaces.values():
    if rec['rent'] is None:
        vals=[v for v in rec['rents'].values() if v is not None]
        if vals: rec['rent']=vals[0]
    if len(set(v for v in rec['rents'].values() if v is not None))>1:
        rec['flag'].append('Asking rent differs between decks: '+', '.join('$%g (%s)'%(v,short(decks[d]['title'])) for d,v in rec['rents'].items() if v is not None)+' – confirm current ask; sheet shows the first')
    if any('vendre' in d.lower() for d in rec['src']): rec['flag'].append('From the "Espace à Vendre" (space for sale) deck – treated as a sale, not a lease; no price shown')
    if 'PRICING TBD' in rec['desc'].upper() and rec['rent']: rec['flag'].append('Description says "PRICING TBD" although $%g is shown; also mentions 2nd Floor at $95/SF (not listed as its own space)'%rec['rent'])
for rec in spaces.values():
    if rec['bk'] in ('2grandcentraltower','140e45th') and rec['sf']==2959:
        rec['flag'].append('2 Grand Central Tower and 140 East 45th St are the same building, and both rows are 2,959 SF on 3 – likely one space listed twice in the Sheumack deck at $72 and $67. Confirm and I will merge')
byb={}
for rec in spaces.values(): byb.setdefault(rec['bk'],[]).append(rec)
for k,v in byb.items():
    if len(v)>1 and k in ('610broadway','568broadway'):
        for rec in v: rec['flag'].append('Another block in this building is also listed – floors may overlap')
AREA={'Times Square South':'Garment District'}
BORO=lambda z:'New Jersey' if z[:2] in('07','08') else {'100':'Manhattan','101':'Manhattan','102':'Manhattan','104':'Bronx','112':'Brooklyn','103':'Staten Island','070':'New Jersey','071':'New Jersey','072':'New Jersey','073':'New Jersey','074':'New Jersey','075':'New Jersey','076':'New Jersey','077':'New Jersey','078':'New Jersey','079':'New Jersey','088':'New Jersey','089':'New Jersey'}.get(z[:3],'Queens' if z[:3] in('110','111','113','114','116') else '')
def area(b):
    n=b['neighborhood'] or ZIPN.get(b['zip'],'')
    return AREA.get(n,n) or BORO(b['zip'])
def stype(r):
    if any('vendre' in d.lower() for d in r['src']): return 'For sale (per deck title)'
    if 'warehouse' in r['deck'].lower(): return 'Warehouse / Industrial'
    if re.search(r'ground',r['suite'].lower()) and (r['sf'] or 0)>=10000 and BORO(bldg[r['bk']]['zip'])!='Manhattan': return 'Warehouse / Large format'
    f=r['suite'].lower()
    if f.startswith('1st floor'): return 'Retail / Ground floor'
    if re.search(r'ground|lower level|first floor|mezzanine|planta calle|basement|grund floor',f) and not re.search(r'\d(st|nd|rd|th)',f.replace('first','')): return 'Retail / Ground floor'
    if 'full building' in f: return 'Whole building'
    if re.search(r'ground',f): return 'Mixed (ground + upper floors)'
    return 'Office / Upper floor'
# ---------- workbook
wb=Workbook(); F='Arial'
hf=Font(name=F,bold=True,color='FFFFFF',size=10); hfill=PatternFill('solid',fgColor='1F2A44')
bf=Font(name=F,size=10); lf=Font(name=F,size=10,color='0563C1',underline='single')
thin=Side(style='thin',color='D9D9D9')
def sheet(ws,headers,widths):
    ws.append(headers)
    for i,(h,w) in enumerate(zip(headers,widths),1):
        c=ws.cell(1,i); c.font=hf; c.fill=hfill; c.alignment=Alignment(vertical='center',wrap_text=True); ws.column_dimensions[L(i)].width=w
    ws.row_dimensions[1].height=30; ws.freeze_panes='D2'
def finish(ws,wrapcols=()):
    for row in ws.iter_rows(min_row=2):
        for c in row:
            if not c.font or not c.font.underline: c.font=bf
            c.alignment=Alignment(vertical='top',wrap_text=(c.column in wrapcols)); c.border=Border(bottom=thin)
    ws.auto_filter.ref=ws.dimensions
ws=wb.active; ws.title='Inventory'
SAME={}
H=['Space ID','Status','Address','Floor / Suite','Search Area','Neighborhood (source)','ZIP','Borough','Size (SF)','Asking Rent ($/SF/yr)','Monthly Rent ($)','Available','Condition','Lease Type','Lease Term','Photos','Main Photo','Floor Plan','Latitude','Longitude','Map','Description','Listing Broker','Source Deck(s)','First Added','Last Seen','To Confirm','Type (inferred)','Broker Company','Asked Broker On','Broker Reply (email preview)','Ask Monthly ($, email)','CoStar PID','Email Thread','Cold Campaign Sent','Campaign Last Sent','Building Name']
sheet(ws,H,[9,10,28,24,18,18,7,11,10,11,12,10,12,10,11,7,11,10,10,10,7,60,16,30,11,11,50,22,20,12,60,12,11,11,46,12,24])
ph=wb.create_sheet('Photos'); sheet(ph,['Space ID','Address','Floor / Suite','Type','#','Link'],[9,28,24,11,5,110])
order=sorted(spaces.values(),key=lambda r:(1 if r.get('email_only') else 0,bldg[r['bk']]['neighborhood'],r['address'],r['sf'] or 0,r['suite']))
REG='/home/claude/work/registry.json'
reg=json.load(open(REG)) if os.path.exists(REG) else {}
reg={k.replace('|plantacalle|','|groundfloor|'):v for k,v in reg.items()}
for r in order:
    kk='|'.join([r['bk'],(('E:'+r['suite'].lower()) if r.get('email_only') else fkey(r['suite'])),str(r['sf'] if not r.get('email_only') else 0)]); lk='|'.join([LEG.get(r['bk'],r['bk']),fkey(r['suite']),str(r['sf'])])
    if kk not in reg and lk in reg: reg[kk]=reg.pop(lk)
    if kk not in reg: reg[kk]=dict(sid='SP-%04d'%(len(reg)+1),first=LOADED)
    r['sid']=reg[kk]['sid']; r['first']=reg[kk]['first']
for r in order:
    if r['sf'] and not r.get('email_only'): SAME.setdefault((r['bk'],r['sf']),[]).append(r)
for v in SAME.values():
    if len(v)>1:
        for r in v: r['flag'].append('Same building and same SF as %s under a different floor/suite label – confirm these are separate spaces'%', '.join(x['sid'] for x in v if x is not r))
for r in order:
    pass
json.dump(reg,open(REG,'w'),indent=1)
order.sort(key=lambda r:r['sid'])
for i,r in enumerate(order,1):
    b=bldg[r['bk']]; sid=r['sid']; row=i+1
    srcs='; '.join(decks[s]['title'] for s in r['src'])
    srcs='; '.join(decks[x]['title'] for x in r['src'])
    es=r.get('e_status','')
    if r.get('email_only'): status={'Ask given':'Available','Not available':'Not available','Campaign':'Available'}.get(es,'Unconfirmed')
    else: status='Not available' if es=='Not available' else 'Available'
    last=max([x for x in (r.get('e_last'),r.get('camp_last')) if x]+([LOADED] if not r.get('email_only') else ['']))
    reply=r.get('e_reply','') or ({'No reply':'(no reply to inquiry)'}.get(es,''))
    ws.append([sid,status,b['address'],r['suite'],area(b),b['neighborhood'] or ('' if not ZIPN.get(b['zip']) else ZIPN[b['zip']]+' (by ZIP)'),b['zip'],BORO(b['zip']),r['sf'],r['rent'],'=IF(OR(I%d="",J%d=""),"",ROUND(I%d*J%d/12,0))'%(row,row,row,row),r['avail'],r['cond'],r['ltype'],r['term'],len(r['imgs']) or None,None,None,b['lat'],b['lng'],None,r['desc'] or r.get('camp',''),r.get('broker',''),srcs,r['first'],last,' | '.join(r['flag']),stype(r),r.get('broker_co',''),r.get('e_date',''),reply,r.get('e_mo') or (round(r['e_yr']/12) if r.get('e_yr') else None),r.get('pid',''),None,r.get('camp',''),r.get('camp_last',''),b.get('bname','')])
    if r.get('e_url'):
        c=ws.cell(row,34); c.value='Open email'; c.hyperlink=r['e_url']; c.font=lf
    ws.cell(row,32).number_format='$#,##0'
    if b.get('geocoded') or not b['lat']:
        c=ws.cell(row,21); c.value='Map'; c.hyperlink='https://www.google.com/maps/search/?api=1&query='+re.sub(r'[^A-Za-z0-9]+','+',b['address']+' '+b.get('city','New York')+' NY '+b['zip']); c.font=lf
    if r['imgs']:
        c=ws.cell(row,17); c.value='Open photo'; c.hyperlink=r['imgs'][0]; c.font=lf
    if r['floorplan']:
        c=ws.cell(row,18); c.value='Open plan'; c.hyperlink=r['floorplan'][0]; c.font=lf
    if b['lat']:
        c=ws.cell(row,21); c.value='Map'; c.hyperlink='https://www.google.com/maps/search/?api=1&query=%s,%s'%(b['lat'],b['lng']); c.font=lf
    ws.cell(row,9).number_format='#,##0'; ws.cell(row,10).number_format='$#,##0.00'; ws.cell(row,11).number_format='$#,##0'
    for t,lst in(('Photo',r['imgs']),('Floor plan',r['floorplan'])):
        for j,u in enumerate(lst,1):
            ph.append([sid,b['address'],r['suite'],t,j,u]); c=ph.cell(ph.max_row,6); c.hyperlink=u; c.font=lf
finish(ws,(22,27,31)); finish(ph)
n=len(order)+1
bs=wb.create_sheet('Buildings'); sheet(bs,['Address','Search Area','Neighborhood (source)','ZIP','Borough','Spaces Available','Total SF Available','Lowest Ask ($/SF)','Highest Ask ($/SF)','Latitude','Longitude','Year Built','Floors','Building Size (SF)','Amenities'],[28,18,18,7,11,10,12,10,10,10,10,8,7,12,60])
used=sorted({r['bk'] for r in order},key=lambda k:bldg[k]['address'])
for i,k in enumerate(used,2):
    b=bldg[k]; rng=lambda col:"Inventory!$%s$2:$%s$%d"%(col,col,n)
    crit='%s,$A%d,%s,"Available"'%(rng('C'),i,rng('B'))
    bs.append([b['address'],area(b),b['neighborhood'],b['zip'],BORO(b['zip']),'=COUNTIFS(%s)'%crit,'=SUMIFS(%s,%s)'%(rng('I'),crit),
        '=IF(F%d=0,"",_xlfn.MINIFS(%s,%s))'%(i,rng('J'),crit),'=IF(F%d=0,"",_xlfn.MAXIFS(%s,%s))'%(i,rng('J'),crit),b['lat'],b['lng'],b['year'],int(b['floors']) if b['floors'] else None,int(re.sub(r'\D','',b['rba'])) if b['rba'] else None,b['amen']])
    bs.cell(i,7).number_format='#,##0'; bs.cell(i,8).number_format='$#,##0.00'; bs.cell(i,9).number_format='$#,##0.00'; bs.cell(i,14).number_format='#,##0'
finish(bs,(15,)); bs.freeze_panes='B2'
ss=wb.create_sheet('Sources'); sheet(ss,['File','Deck Title','Prepared For','Space slides read','Loaded','Note'],[42,30,34,12,11,60])
for fn,d in decks.items(): ss.append([(fn.replace('_',' ')+'.pptx') if not fn.startswith('__') else 'Gmail (cesar@normanbobrow.com)',d['title'],d['client'].replace('PREPARED FOR ','').title(),d['n'],LOADED,d['note']])
r0=ss.max_row+1; ss.append(['Total','','','=SUM(D2:D%d)'%(r0-1),'','Unique spaces in Inventory:']); ss.cell(r0,7).value='=COUNTA(Inventory!A2:A%d)'%n
finish(ss,(6,)); 
for c in ss[r0]: c.font=Font(name=F,size=10,bold=True)
ss.freeze_panes='A2'
tc=wb.create_sheet('To Confirm'); sheet(tc,['Space ID','Address','Floor / Suite','Question'],[9,28,24,110])
for r in order:
    for fl in r['flag']: tc.append([r['sid'],r['address'],r['suite'],fl])
tc.append(['ALL','','','Decks do not name the listing broker/landlord contact – "Listing Broker" column is empty until we pull it from email or CoStar'])
tc.append(['ALL','','','Decks carry no listing date. "First Added"/"Last Seen" = %s, the day these decks were exported and loaded'%LOADED])
tc.append(['ALL','','','"Type (inferred)" is my guess from the floor and the deck (ground / lower level = retail, warehouse deck = warehouse, ground floor of 10,000+ SF outside Manhattan = warehouse / large format, everything else = office). The decks do not state the use'])
tc.append(['ALL','','','Email rows come from message previews (subject line plus the first lines of each message), not full email bodies. "Asking Rent" on those rows is parsed from the broker reply shown in "Broker Reply (email preview)" – check the reply text, or open the thread, before quoting a number. Email rows have no SF unless a campaign subject gave one'])
tc.append(['ALL','','','Status on email rows: Available = broker gave an ask; Not available = broker said leased / lease out / off market; Unconfirmed = no reply, or a reply with no price in the preview. Many inquiries date back to June–July and may be stale'])
tc.append(['ALL','','','"Search Area" relabels the decks\' "Times Square South" (W 35th–39th St) as Garment District so a Garment District search finds them. Original label kept in "Neighborhood (source)"'])
finish(tc,(4,)); tc.freeze_panes='A2'
ns=wb.create_sheet('Ask Known - Not Sent'); sheet(ns,['Space ID','Address','Floor / Suite','Search Area','Borough','Size (SF)','Asking Rent ($/SF/yr)','Ask Monthly ($, email)','Listing Broker','Broker Company','Asked Broker On','Source','Type (inferred)'],[9,28,26,18,11,10,11,12,22,20,12,40,22])
for row in ws.iter_rows(min_row=2,values_only=True):
    if row[1]=='Available' and (row[9] or row[31]) and not row[34]:
        ns.append([row[0],row[2],row[3],row[4],row[7],row[8],row[9],row[31],row[22],row[28],row[29],row[23],row[27]])
        ns.cell(ns.max_row,6).number_format='#,##0'; ns.cell(ns.max_row,7).number_format='$#,##0.00'; ns.cell(ns.max_row,8).number_format='$#,##0'
finish(ns)
wb.move_sheet('Ask Known - Not Sent',offset=-4)
wb.save('/home/claude/work/Space Inventory - Master.xlsx')
import collections
print('reuploads',len(REUP))
print(len(order),'spaces',len(used),'buildings',ph.max_row-1,'photos',tc.max_row-1,'flags')
print(collections.Counter(BORO(bldg[r['bk']]['zip']) for r in order)); print(collections.Counter(stype(r) for r in order)); print(collections.Counter(area(bldg[r['bk']]) for r in order).most_common(60))
print({k:v['n'] for k,v in decks.items()})
