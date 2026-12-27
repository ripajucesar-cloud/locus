import json,glob,re,collections,html,sys
rows={}
for f in glob.glob('/home/claude/mail/camp/*.txt'):
    for t in json.load(open(f)).get('threads',[]):
        m=t['messages'][0]; rows[t['id']]=(m['date'][:10],m['subject'],'SENT' in m.get('labelIds',[]) or 'normanbobrow' in m['sender'],html.unescape(m.get('snippet','')),t.get('viewUrl',''))
ADDR=re.compile(r'(\d+[–\-\d]*\s(?:[NSEW]\.?\s|West\s|East\s)?(?:\d+(?:st|nd|rd|th)|[A-Z][\w.]*)(?:\s[A-Z][\w.]*){0,3}?(?:\sSt(?:reet)?|\sAve(?:nue)?|\sBroadway|\sRow|\sPark(?: Ave(?:nue)?)?(?: South)?|\sPl(?:ace)?|\sSquare|\sBlvd)\b\.?|\d+\sBroadway|\d+ Scott|One Hanover Square)',re.I)
C=collections.OrderedDict()
for tid,(d,s,sent,snip,url) in rows.items():
    s0=re.sub(r'^((re|fwd?|fw|undeliverable|automatic reply|r[ée]ponse automatique\s?|out of office[^:]*|non recapitabile)\s*:\s*|\[[^\]]*\]\s*)+','',s,flags=re.I).strip()
    m=ADDR.search(s0)
    if not m or re.search(r'PID:|Delivery Status|^For Sale|Now Leasing|New Listing|New to Market|WANTED',s0,re.I): continue
    a=re.sub(r'\s+',' ',m.group(1)).strip()
    k=re.sub(r'[^a-z0-9]','',a.lower().replace('street','st').replace('avenue','ave').replace('west ','w ').replace('east ','e '))
    c=C.setdefault(k,dict(address=a,subjects=collections.Counter(),n=0,sent=0,first=d,last=d,url=url,snip=''))
    head=re.split(r'\s[|–-]\s(?=[^|–-]*$)',s0)[0] if (s0.count('|')+s0.count('–')+s0.count(' - '))>=2 else s0
    c['subjects'][head]+=1; c['n']+=1; c['sent']+=1 if sent else 0; c['first']=min(c['first'],d); c['last']=max(c['last'],d)
    if sent and len(snip)>len(c['snip']): c['snip']=snip; c['url']=url
out=[]
for k,c in C.items():
    subj=c['subjects'].most_common(1)[0][0]; allsub=' ; '.join(c['subjects'])
    sf=re.search(r'([\d,]{3,7})\s*(?:\+\s*)?(?:RSF|SF)\b',allsub,re.I) or re.search(r'([\d,]{4,7}) Sq',c['snip'])
    psf=re.search(r'\$\s?([\d.]{2,6})\s*(?:/|\s)?\s*(?:PSF|RSF|SF)',allsub,re.I) or re.search(r'at \$([\d.]{2,6})',allsub)
    fl=re.search(r'((?:Entire |Partial )?\d{1,2}(?:st|nd|rd|th)(?: (?:&|and) \d{1,2}(?:st|nd|rd|th))? Floors?|Ground[- ]Floor|Penthouse)',allsub,re.I)
    out.append(dict(key=k,address=c['address'],headline=subj,sf=int(sf.group(1).replace(',','')) if sf and sf.group(1).replace(',','').isdigit() else None,psf=float(psf.group(1)) if psf else None,floor=fl.group(1) if fl else '',first=c['first'],last=c['last'],seen=c['n'],sent=c['sent'],url=c['url'],snip=c['snip'][:300]))
out.sort(key=lambda o:o['last'],reverse=True)
json.dump(out,open('/home/claude/mail/camp_parsed.json','w'),indent=0)
print(len(out))
for o in out: print(f"{o['last']}|{o['sent']:>3}/{o['seen']:<3}|{o['address'][:24]:24}|{o['floor'][:14]:14}|{o['sf']}|{o['psf']}| {o['headline'][:88]}")
