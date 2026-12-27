# All photos per deck space -> packed photo sheets /home/claude/g/NNN.jpg (cell height 480) + /home/claude/map/gal.json {id:[[sheet,row,w,n,W],...]}
import zipfile,glob,io,json,os
from openpyxl import load_workbook
from PIL import Image
H=480;MAXW=960;PER=8;CAP=11
wb=load_workbook('/home/claude/work/Space Inventory - Master.xlsx',data_only=True)
want={}
for r in wb['Photos'].iter_rows(min_row=2,values_only=True):
    if r[3]=='Photo' and r[5]:
        l=want.setdefault(r[0],[]);i=r[5].rstrip('/').split('/')[-1]
        if i not in l and len(l)<PER: l.append(i)
ids={i for l in want.values() for i in l};found={};zs={}
for f in glob.glob('/mnt/user-data/uploads/*.pptx'):
    try: z=zipfile.ZipFile(f)
    except Exception: continue
    zs[f]=z
    for n in z.namelist():
        if 'ppt/media/' in n and '.' in n:
            i=n.rsplit('.',1)[-1]
            if i in ids and i not in found: found[i]=(f,n)
def load(i):
    f,n=found[i];im=Image.open(io.BytesIO(zs[f].read(n))).convert('RGB')
    w=round(im.width*H/im.height);im=im.resize((w,H),Image.LANCZOS)
    if w>MAXW: x=(w-MAXW)//2;im=im.crop((x,0,x+MAXW,H))
    return im
gal={};cur=[];sheets=0
def flush():
    global cur,sheets
    if not cur: return
    W=max(im.width for _,im in cur);sh=Image.new('RGB',(W,H*len(cur)),(236,235,230))
    for r,(sid,im) in enumerate(cur):
        sh.paste(im,(0,H*r));gal.setdefault(sid,[]).append([sheets,r,im.width,len(cur),W])
    sh.save('/home/claude/g/%03d.jpg'%sheets,'JPEG',quality=76);sheets+=1;cur=[]
for sid in sorted(want):
    ims=[]
    for i in want[sid]:
        if i in found:
            try: ims.append(load(i))
            except Exception: pass
    if not ims: continue
    if cur and len(cur)+len(ims)>CAP: flush()
    cur+= [(sid,im) for im in ims]
flush()
json.dump(gal,open('/home/claude/map/gal.json','w'),separators=(',',':'))
tot=sum(os.path.getsize('/home/claude/g/'+f) for f in os.listdir('/home/claude/g'))
print(len(gal),'spaces',sum(len(v) for v in gal.values()),'photos',sheets,'sheets',round(tot/1e6,1),'MB')
