# Reads CoStar's three daily reports and compares them with the Locus inventory.
#   python3 pipeline/costar_daily.py NewSpaces.pdf SpaceRemoval.xlsx SalesReport.pdf db/spaces.csv out.json
import sys, re, json, csv, subprocess
from openpyxl import load_workbook

def text(pdf):
    return subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout

HEAD = re.compile(r'^\s{0,6}(\d{1,3})\s{2,}(\S.*?)\s*$')
LOC = re.compile(r'^\s*(.+?), ([A-Z]{2}) (\d{5}) \((.+?) County\) - (.+?) Submarket\s+(\S.*?)\s*$')
LEASE = ('Direct', 'Sublet', 'Coworking')
OCC = re.compile(r'^(Vacant|\d+ Days|\d\d/\d{4}|TBD|Occupied.*)$')

def space_row(line):
    """One row of a building's space table -> dict, or None. Floors read 'P 1' (part of the floor) or 'E 14' (entire floor)."""
    t = [x for x in re.split(r'\s{2,}', line.strip()) if x]
    i = next((k for k, x in enumerate(t) if x in LEASE), None)
    if i is None or i < 1 or i + 2 >= len(t) or not re.fullmatch(r'\d+', t[-1]): return None
    left, right = t[:i], t[i + 1:]
    use = left[-1]; floor = left[0] if len(left) > 1 else '-'; suite = left[1] if len(left) > 2 else ''
    sf = re.match(r'[\d,]+', right[0])
    r = next((k for k, x in enumerate(right) if x.startswith('Withheld') or x.startswith('$')), None)
    if not sf or r is None: return None
    m = re.match(r'^(Withheld|\$[\d,.]+)\s*(.*)$', right[r]); rest = m.group(2).strip(); tail = right[r + 1:-1]
    service, occ = '', ''
    if rest and OCC.match(rest): occ = rest
    elif rest:
        first, _, more = rest.partition(' ')
        service = first if OCC.match(more) else rest
        if OCC.match(more): occ = more
    if not occ and tail and OCC.match(tail[0]): occ = tail.pop(0)
    term = next((x for x in tail if x != '-'), '')
    partial = floor.startswith('P ') or re.match(r'^P\d', floor) is not None
    return dict(floor=re.sub(r'^[PE]\s*', '', floor) if floor != '-' else '', partial=partial, suite='' if suite == '-' else suite, use=use, lease=t[i],
                sf=sf.group(0).replace(',', ''), rent=None if m.group(1) == 'Withheld' else m.group(1).replace('$', '').replace(',', ''),
                service=service, occupancy=occ, term=term, days=int(t[-1]))

def new_spaces(pdf):
    out, cur, lines = [], None, text(pdf).split('\n')
    for i, l in enumerate(lines):
        m = HEAD.match(l)
        if m and i + 1 < len(lines) and LOC.match(lines[i + 1]):
            loc = LOC.match(lines[i + 1])
            addr, _, name = m.group(2).partition(' - ')
            cur = dict(address=addr.strip(), building=name.strip(), city=loc.group(1), state=loc.group(2), zip=loc.group(3),
                       county=loc.group(4), submarket=loc.group(5), type=loc.group(6), asking='', spaces=[])
            out.append(cur); continue
        if cur is None: continue
        a = re.search(r'Asking Rent\s{2,}(\S.*?)\s*$', l)
        if a: cur['asking'] = a.group(1)
        r = space_row(l)
        if r: cur['spaces'].append(r)
    return out

def sales(pdf):
    out, lines = [], text(pdf).split('\n')
    for i, l in enumerate(lines):
        m = HEAD.match(l)
        if m and i + 1 < len(lines) and '• For Sale •' in lines[i + 1]:
            parts = [p.strip() for p in lines[i + 1].split('•')]
            blk = '\n'.join(lines[i + 2:i + 14])
            price = re.search(r'Asking Price\s{2,}(\S.*?)(?:\s{2,}|$)', blk)
            out.append(dict(address=m.group(2).split(' • ')[0].strip(), size=parts[0], kind=parts[2] if len(parts) > 2 else '',
                            where=' • '.join(parts[3:]), price=price.group(1) if price else ''))
    return out

def removals(xlsx):
    ws = load_workbook(xlsx, read_only=True, data_only=True).worksheets[0]
    rows = list(ws.iter_rows(values_only=True)); h = [str(c) for c in rows[0]]
    return [dict(zip(h, ['' if c is None else str(c) for c in r])) for r in rows[1:] if r and r[0]]

WORDS = {'street': 'st', 'avenue': 'ave', 'boulevard': 'blvd', 'road': 'rd', 'place': 'pl', 'west': 'w', 'east': 'e', 'north': 'n', 'south': 's',
         'first': '1st', 'second': '2nd', 'third': '3rd', 'fourth': '4th', 'fifth': '5th', 'sixth': '6th', 'seventh': '7th', 'eighth': '8th', 'ninth': '9th', 'tenth': '10th'}
def norm(a):
    a = re.sub(r'[.,]', '', a.lower()); a = re.sub(r'\s+', ' ', a).strip()
    t = [WORDS.get(w, w) for w in a.split(' ')]
    t = [re.sub(r'^(\d+)$', lambda m: m.group(1) + ('th' if 10 < int(m.group(1)) % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(int(m.group(1)) % 10, 'th')), w) if i > 0 and i < len(t) - 0 and re.fullmatch(r'\d+', w) and i >= 1 and (i + 1 < len(t) and t[i + 1] in ('st', 'ave')) else w for i, w in enumerate(t)]
    return ' '.join(t)
def key(a):
    n = norm(a); m = re.match(r'^(\d+)(?:-(\d+))?\s+(.*)$', n)
    return (int(m.group(1)), int(m.group(2) or m.group(1)), m.group(3)) if m else (None, None, n)
def floor_no(s):
    m = re.search(r'(\d+)', s or ''); return int(m.group(1)) if m else (1 if re.search(r'ground|grd|street|lobby', (s or '').lower()) else None)

def main(newpdf, remx, salepdf, spaces_csv, out):
    inv = list(csv.DictReader(open(spaces_csv)))
    by_street = {}
    for s in inv:
        lo, hi, st = key(s['address']); by_street.setdefault(st, []).append((lo, hi, s))
    def find(addr):
        lo, hi, st = key(addr); hits = []
        for a, b, s in by_street.get(st, []):
            if lo is None or a is None: 
                if lo is None and a is None: hits.append(s)
            elif not (hi < a - 0 or lo > b + 0) or (abs(lo - a) <= 0): hits.append(s)
        return hits
    ns = new_spaces(newpdf); rm = removals(remx); sl = sales(salepdf)
    new_rows = [(b, s) for b in ns for s in b['spaces']]
    known = sum(1 for b in ns if find(b['address']))
    rem = []
    for r in rm:
        hits = find(r['Address']); fl = floor_no(r['Floor'])
        same = [h for h in hits if fl is not None and floor_no(h['floor']) == fl and h['status'] != 'Not available']
        rem.append(dict(address=r['Address'], floor=r['Floor'], suite=r['Suite'], sf=r['SF Removed'], reason=r['Reason For Removal'], city=r['City'],
                        building_in_locus=bool(hits), space_ids=[h['id'] for h in same]))
    res = dict(new_buildings=len(ns), new_spaces=len(new_rows), new_buildings_already_in_locus=known,
               buildings_without_rows=[b['address'] for b in ns if not b['spaces']],
               new_by_state=dict((k, sum(1 for b, s in new_rows if b['state'] == k)) for k in sorted({b['state'] for b in ns})),
               new_with_rent=sum(1 for b, s in new_rows if s['rent']),
               removals=len(rm), removals_building_in_locus=sum(1 for r in rem if r['building_in_locus']), removals_matching_space=[r for r in rem if r['space_ids']],
               removal_reasons={}, sales=len(sl), new=ns, sale=sl)
    for r in rm:
        k = re.sub(r'^[\d,]+ SF ', '', r['Reason For Removal']); res['removal_reasons'][k] = res['removal_reasons'].get(k, 0) + 1
    json.dump(res, open(out, 'w'), indent=1)
    return res

if __name__ == '__main__':
    r = main(*sys.argv[1:6])
    print({k: v for k, v in r.items() if k not in ('new', 'sale', 'removals_matching_space')})
    for x in r['removals_matching_space']: print('REMOVE', x['address'], x['floor'], x['suite'], x['sf'], x['reason'], '->', x['space_ids'])
