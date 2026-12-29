#!/usr/bin/env python3
# NOVA – dựng LƯỚI TỪ (chủ 29/12: "nạp thêm từ điển và tạo mối liên hệ giữa các từ").
# Nguồn (đều CC BY-SA 4.0): dictionary.db của minhqnd/dictionary, CHỈ phần Wiktionary tiếng Việt (+ quan hệ của từ tiếng Việt
# trong Wiktionary tiếng Anh), và tùy chọn ConceptNet 5.7 (cạnh vi–vi). KHÔNG dùng TVTD / tudientv.com (không rõ bản quyền).
# Chạy: python3 -I luoi-tu.py <dictionary.db> <thư mục public> [conceptnet-vi.tsv.gz]
# Ra:  public/tu-dien.json  = { từ: [[loại từ, định nghĩa], …] }  (đủ nghĩa, tối đa 5 nghĩa / từ)
#      public/luoi-tu.json  = { từ: { l: [loại], c: [loại con], d: [đồng nghĩa], t: [trái nghĩa], g: [liên quan], n: [chữ trong nghĩa] } }
# Lưới từ KHÔNG phải điều NOVA biết: chỉ để hiểu câu và gợi ý; thầy chấm dần mối "loại" thành câu "X là Y.".
import sqlite3, re, json, sys, gzip, collections
db, pub = sys.argv[1:3]
cn = sys.argv[3] if len(sys.argv) > 3 else None
c = sqlite3.connect(db)
WIKT = c.execute("select id from sources where name='Wiktionary'").fetchone()[0]
WEN = (c.execute("select id from sources where name='Wiktionary EN'").fetchone() or [None])[0]
TU = re.compile(r"[^\W\d_]+(?:[ \-][^\W\d_]+)*$")
# Chữ tục / chửi: không bao giờ vào lưới (Wiktionary ghi cả tiếng lóng: "chim" = …).
TUC = {'buồi', 'cặc', 'lồn', 'địt', 'đụ', 'đéo', 'đếch', 'dái', 'óc chó', 'ngu như bò', 'mẹ kiếp', 'đồ chó', 'chim to', 'đĩ', 'điếm', 'cave', 'cu'}
def tot(w):
    return bool(w) and len(w.split()) <= 4 and TU.match(w) and not w[0].isupper() and not re.search(r'[\u2e80-\u9fff\uac00-\ud7af\U00020000-\U0003ffff\uf900-\ufaff]', w)

# ---- A1: đủ nghĩa ----
rows = c.execute("""select w.word, d.pos, d.definition, d.links from words w join word_definitions wd on wd.word_id=w.id
  join definitions d on d.id=wd.definition_id where w.lang_code='vi' and d.definition_lang='vi' and wd.source_id=?
  order by w.word, wd.id""", (WIKT,)).fetchall()
td = collections.OrderedDict(); links = collections.defaultdict(list)
for w, p, d, lk in rows:
    w = w.strip(); d = re.sub(r'\s+', ' ', d or '').strip()
    if not tot(w) or len(d) < 3: continue
    v = td.setdefault(w, [])
    if (p or '', d[:180]) in [tuple(x) for x in v]: continue
    if len(v) < 5: v.append([p or '', d[:180]])
    try: links[w] += [x.strip().lower() for x in json.loads(lk or '[]') if isinstance(x, str)]
    except Exception: pass
W = set(td)
# Từ chỉ có nghĩa tục / lóng / mỉa mai: không làm đích của mối đồng / trái / liên quan.
DAU_TUC = re.compile(r'thô tục|tục tĩu|thông tục|tiếng lóng|lóng|chửi|mỉa mai|khinh miệt|chê bai', re.I)
tuc = {w for w, v in td.items() if v and all(DAU_TUC.search(d) for _, d in v)} | TUC
la_n = lambda w: any(p == 'N' for p, _ in td.get(w, []))

# Chữ rỗng: không phải "loại" của từ nào, không làm mối liên quan.
RONG = set('''một những các cái con chiếc sự việc cuộc nỗi niềm điều thứ loại loài giống tên tên gọi từ chữ là của và với hoặc hay
  có không được bị cho để mà thì làm dùng chỉ phần dạng kiểu cách chỗ nơi lúc khi người ta mình nó ấy đó này kia rất hơi khá
  nhiều ít mọi mỗi vài trong ngoài trên dưới về theo như bằng tại từ đến cũng đã đang sẽ vẫn còn nói gọi tương tự viết tắt
  khác nhau giống nhau thường hay thuộc gồm có thể ví dụ nghĩa tiếng việt tính từ động từ danh từ ngữ tức chung tổng từng'''.split()) | {'toàn thể', 'toàn bộ'} | {'tên gọi', 'viết tắt', 'tiếng việt', 'có thể', 'ví dụ', 'tương tự', 'danh từ', 'động từ', 'tính từ'}
BO_DAU = {'một', 'loài', 'loại', 'giống', 'thứ', 'những', 'các', 'tên gọi', 'tên', 'dạng', 'kiểu', 'cái', 'chiếc', 'con'}

# ---- B1: chữ đầu định nghĩa = loại ----
loai = collections.defaultdict(list)
def them(d, a, b):
    if a != b and b not in d[a] and b not in TUC and (a not in TUC or a == 'cu'): d[a].append(b)
for w, v in td.items():
    for p, d in v[:2]:
        if p != 'N': continue
        t = re.sub(r'^\([^)]*\)\s*', '', d.lower())
        t = re.split(r'[,.;:(]', t)[0].split()
        i = 0
        while i < len(t) and (t[i] in BO_DAU or ' '.join(t[i:i + 2]) in BO_DAU):
            i += 2 if ' '.join(t[i:i + 2]) in BO_DAU else 1
        for n in (3, 2, 1):
            h = ' '.join(t[i:i + n])
            if len(t) >= i + n and h in W and h not in RONG and h != w and la_n(h):
                them(loai, w, h); break
        break
# ---- B2: từ ghép, chữ đầu là loại lớn (chỉ nhận khi định nghĩa có nhắc tới, hoặc B1 đã ra đúng chữ đó) ----
for w, v in td.items():
    s = w.split()
    if len(s) < 2 or not la_n(w): continue
    for n in range(len(s) - 1, 0, -1):
        h = ' '.join(s[:n])
        if h in W and h not in RONG and la_n(h):
            dn = ' '.join(d.lower() for _, d in v)
            if re.search(r'(^|\s)' + re.escape(h) + r'(\s|$|[,.;])', dn): them(loai, w, h)
            break
con = collections.defaultdict(list)
for a, ds in loai.items():
    for b in ds: them(con, b, a)

# ---- B3: đồng / trái / liên quan ----
dong, trai, gan = (collections.defaultdict(list) for _ in range(3))
q = "select w.word, r.related_word, r.relation_type from word_relations r join words w on w.id=r.word_id where w.lang_code='vi' and w.source_id in (%s)" % ','.join(str(x) for x in [WIKT, WEN] if x)
for a, b, t in c.execute(q):
    a = (a or '').strip().lower(); b = (b or '').strip().lower()
    if not (tot(a) and tot(b)) or a == b or a in tuc or b in tuc: continue
    if t == 's': them(dong, a, b); them(dong, b, a)
    elif t == 'a': them(trai, a, b); them(trai, b, a)
    elif t == 'r' and (a in W or b in W): them(gan, a, b); them(gan, b, a)
if cn:
    for line in gzip.open(cn, 'rt', encoding='utf-8'):
        f = line.split('\t')
        if len(f) < 4 or not (f[2].startswith('/c/vi/') and f[3].startswith('/c/vi/')): continue
        a = f[2].split('/')[3].replace('_', ' '); b = f[3].split('/')[3].replace('_', ' ')
        if not (tot(a) and tot(b)) or a == b or a in tuc or b in tuc: continue
        r = f[1]
        if r == '/r/Synonym': them(dong, a, b); them(dong, b, a)
        elif r == '/r/Antonym': them(trai, a, b); them(trai, b, a)
        elif r in ('/r/RelatedTo', '/r/SimilarTo') and (a in W or b in W): them(gan, a, b); them(gan, b, a)
# Chữ trong nghĩa (link của Wiktionary): mối gần nghĩa yếu, tối đa 6, bỏ chữ rỗng và chính từ đó.
nghia = {}
for w, ls in links.items():
    ds = []
    for x in ls:
        if x in W and x not in RONG and x != w and x not in ds and x not in loai.get(w, []): ds.append(x)
    if ds: nghia[w] = ds[:6]

luoi = {}
for w in set(loai) | set(con) | set(dong) | set(trai) | set(gan) | set(nghia):
    o = {}
    for k, d in (('l', loai), ('c', con), ('d', dong), ('t', trai), ('g', gan)):
        if d.get(w): o[k] = d[w][:12 if k == 'c' else 8]
    if nghia.get(w): o['n'] = nghia[w]
    if o and w not in TUC: luoi[w] = o
json.dump(td, open(pub + '/tu-dien.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(luoi, open(pub + '/luoi-tu.json', 'w'), ensure_ascii=False, separators=(',', ':'))
dem = collections.Counter(k for o in luoi.values() for k, v in o.items() for _ in v)
print(f'từ điển: {len(td)} từ, {sum(len(v) for v in td.values())} nghĩa; lưới từ: {len(luoi)} từ, mối: {dict(dem)}')
