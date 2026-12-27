import json,re,html,collections,sys
T=json.load(open('/home/claude/mail/inq_all.json'))
import glob
FULL={}
for f in glob.glob('/home/claude/mail/full/*.txt'):
    d=json.load(open(f)); FULL[d['id']]=d
def clean_reply(s):
    s=html.unescape(s).replace('\ufeff','').strip()
    s=re.split(r'\s(?:From: |On (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w*,? |On \d{1,2} \w+ 20\d\d|On \w{3} \d{1,2}, 20\d\d|Sent from my|Get Outlook|-----Original|El (?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom)\b)',s)[0]
    return s.strip()[:230]
P1=re.compile(r'\$\s?(\d{2,4}(?:\.\d{1,2})?)\s*(?:/|per |a |p)\s*(?:r?sf|psf|ft|foot|sq|sf)',re.I)
P2=re.compile(r'(?<![\d,.$])(\d{2,3}(?:\.\d{1,2})?)\s*(?:psf|/ ?r?sf|a foot|per (?:sq\.? ?ft|r?sf|foot|square foot|ft)|/ft|/foot|\$ ?(?:psf|/sf|per))',re.I)
P3=re.compile(r'ask(?:ing)?(?: rent| price)?(?: here)?(?: is|:| of)?\s*(?:is )?\$?\s?(\d{2,3}(?:\.\d{1,2})?)(?![\d,kK]|\.\d{3})\b',re.I)
P4=re.compile(r'^(?:hi[^,]{0,20},\s*|cesar[,\s–-]*|hey[^,]{0,20},\s*)?\$?\s?(\d{2,3}(?:\.\d{1,2})?)(?![\d,kK%])\b(?!\s*(?:am|pm|th|st|nd|rd|year|month|day|week|sf|rsf|k))',re.I)
P5=re.compile(r'\$\s?(\d{2,3}(?:\.\d{1,2})?)(?![\d,kKmM]|\.\d|\s?(?:k|K|M|MM|million|per month|/mo|a month|/month)\b)')
PK=re.compile(r'\$\s?(\d{1,3}(?:\.\d)?)\s?[kK]\b(?!\s*(?:key|sf|rsf))')
PSF=re.compile(r'(?<![\d$.])(\d{1,3},\d{3}|\d{3,6})\s*(?:\+/-\s*)?(?:RSF|SF|sq\.? ?ft|square f|sf\b)',re.I)
PM=re.compile(r'\$?\s?(\d{1,3}(?:,\d{3})+|\d{4,6}|\d{1,3}(?:\.\d{1,2})?\s?k)\s*(?:/|per |a |p)?\s*(?:mo\b|month|monthly|/m\b)',re.I)
PY=re.compile(r'\$?\s?(\d{1,3}(?:,\d{3})+|\d{5,7}|\d{2,4}\s?k)\s*(?:/|per |a )\s*(?:yr|year|annum)',re.I)
NEG=re.compile(r'no longer avail|not avail|unavailable|leased|lease out|leases? (?:is |are )?(?:out|signed)|off (?:the )?market|rented|been taken|is taken|signed a lease|lease signed|in contract|under contract|deal pending|taking it off|not on the market|withdrawn',re.I)
POS=re.compile(r'still avail|is avail|yes[ ,.!]|it is\b|available',re.I)
def num(x):
    x=x.lower().replace(',','').replace(' ','')
    return float(x[:-1])*1000 if x.endswith('k') else float(x)
out=[]
for t in T:
    ms=sorted(t['messages'],key=lambda m:m['date'])
    subj=re.sub(r'^(?:\s*(?:re|fwd?|fw)\s*:\s*|\[external\]\s*)+','',ms[0]['subject'],flags=re.I).strip()
    m=re.search(r',?\s*PID:\s*(\d+)',subj); pid=m.group(1) if m else ''
    core=subj[:m.start()] if m else subj
    parts=[p.strip() for p in core.split(',') if p.strip()]
    if parts and parts[-1]=='United States': parts=parts[:-1]
    zi=next((i for i,p in enumerate(parts) if re.fullmatch(r'[A-Z]{2}\s+\d{5}(-\d{4})?',p)),None)
    if zi is None or zi<2: continue
    st,zipc=parts[zi].split()[0],parts[zi].split()[1][:5]; city=parts[zi-1]; pre=parts[:zi-1]
    ai=next((i for i,p in enumerate(pre) if re.match(r'\d',p) and re.search(r'[A-Za-z]{2}',p)),0)
    bname=', '.join(pre[:ai]); addr=pre[ai]; rest=pre[ai+1:]
    fl=[p for p in rest if re.search(r'floor|ground|basement|lower level|mezz|penthouse|concourse|cellar|roof',p,re.I)]
    su=[re.sub(r'^Suite\s+','',p) for p in rest if p not in fl]
    names={a['emailAddress'].lower():a.get('displayName','') for mm in ms for a in mm.get('addressDisplayNames',[])}
    asker=names.get(ms[0]['sender'].lower(),'') if 'costarmail' in ms[0]['sender'] else names.get(ms[0]['sender'].lower(),ms[0]['sender'])
    reps=[mm for mm in ms if 'normanbobrow' not in mm['sender'].lower() and 'costarmail' not in mm['sender'].lower()]
    rtxt=[clean_reply(mm['snippet']) for mm in reps]
    full=FULL.get(t['id'])
    if full:
        fr=[mm for mm in full['messages'] if 'normanbobrow' not in mm['sender'].lower() and 'costarmail' not in mm['sender'].lower() and not mm.get('subject','').lower().startswith('automatic reply')]
        if fr: rtxt=[re.sub(r'\s+',' ',re.split(r'\n(?:From: |On .{5,60}wrote:|_{10,}|NOTICE:)',mm.get('plaintextBody','') )[0])[:600] for mm in fr]
    alltxt=' || '.join(rtxt)
    psf=None
    for i,tx in enumerate(rtxt):
        for P in (P1,P2,P3,P4,P5):
            mm=P.search(tx)
            if mm:
                v=float(mm.group(1))
                if 12<=v<=1500: psf=v; break
        if psf: break
    mo=None; mm=PM.search(alltxt)
    if mm:
        try:
            v=num(mm.group(1)); mo=v if 800<=v<=2_000_000 else None
        except: pass
    if mo is None and psf is None:
        mm=PK.search(alltxt)
        if mm:
            v=float(mm.group(1))*1000
            if 1500<=v<=400000 and not re.search(r'key money|sale|purchase',alltxt,re.I): mo=v
    sfv=None; vals={int(x.replace(',','')) for x in PSF.findall(alltxt)}; vals={v for v in vals if 150<=v<=500000}
    if len(vals)==1: sfv=vals.pop()
    if t['id']=='1a2a9f4238073d79': sfv=12981
    yr=None; mm=PY.search(alltxt)
    if mm:
        try:
            v=num(mm.group(1)); yr=v if 10000<=v<=30_000_000 else None
        except: pass
    if NEG.search(alltxt): status='Not available'
    elif psf or mo or yr: status='Ask given'
    elif reps: status='Replied – no price in preview'
    else: status='No reply'
    b=reps[0] if reps else None
    out.append(dict(tid=t['id'],url=t.get('viewUrl',''),date=ms[0]['date'][:10],last=ms[-1]['date'][:10],n=t.get('messageCount',len(ms)),bname=bname,address=addr,suite=', '.join(su),floor=', '.join(fl),city=city,state=st,zip=zipc,pid=pid,asker=asker,
        broker=(names.get(b['sender'].lower(),'') if b else ''),broker_co=(b['sender'].split('@')[-1].lower() if b else ''),reply_date=(b['date'][:10] if b else ''),psf=psf,mo=mo,yr=yr,sf=sfv,full=bool(full),status=status,reply=' || '.join(x for x in rtxt if x)[:500],
        first=clean_reply(ms[0]['snippet'])[:160]))
json.dump(out,open('/home/claude/mail/inq_parsed.json','w'),indent=0)
print(len(out),collections.Counter(o['status'] for o in out)); print(collections.Counter(o['asker'] for o in out).most_common(6)); print(collections.Counter(o['state'] for o in out).most_common(5))
print('sf',sum(1 for o in out if o['sf']));print('psf',sum(1 for o in out if o['psf']),'mo',sum(1 for o in out if o['mo']),'yr',sum(1 for o in out if o['yr']))
for o in out:
    if o['full']: print(o['address'],o['floor'],o['psf'],o['mo'],o['sf'],o['status'],'|',o['reply'][:160])
