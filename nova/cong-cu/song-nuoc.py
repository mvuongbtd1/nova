# NOVA – rút câu về các loài SỐNG DƯỚI NƯỚC từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0)
# (chủ 22/12: "thêm từ điển các loại sống dưới nước"). Chạy: python3 -I song-nuoc.py dictionary.db ra.json
# Ra: "Cá chép ở dưới nước.", "Cá chép ở nước ngọt.", "Sứa ở biển.", "Sen ở ao.", "Cá voi là động vật." (khi cần).
# Lấy nghĩa ĐẦU của danh từ tả một con vật / cây; bỏ chữ một tiếng còn nghĩa khác không phải sinh vật.
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary' order by d.id""").fetchall()
SV = re.compile(r'^(?:(?:một\s+)?(?:loài|loại|giống|con|họ)\s+)?(cá|tôm|cua|ốc|sò|hến|trai|nghêu|ngao|mực|bạch tuộc|sứa|san hô|rong|tảo|bèo|sen|súng|cây|cỏ|thú|chim|động vật|thực vật|nhuyễn thể|giáp xác|lưỡng cư|bò sát|rắn|rùa|ếch|côn trùng|sâu bọ|bọ|ba ba|giun|đỉa)\b', re.I)
LOP = {'cá': 'cá', 'tôm': 'tôm', 'cua': 'cua', 'ốc': 'ốc', 'rong': 'rong', 'tảo': 'tảo', 'rùa': 'rùa', 'rắn': 'rắn', 'ếch': 'ếch', 'nhuyễn thể': 'nhuyễn thể', 'giáp xác': 'giáp xác', 'thú': 'thú', 'chim': 'chim', 'lưỡng cư': 'lưỡng cư', 'bò sát': 'bò sát', 'sò': 'động vật', 'hến': 'động vật', 'ngao': 'động vật', 'nghêu': 'động vật', 'mực': 'động vật', 'sứa': 'động vật', 'san hô': 'động vật', 'đỉa': 'động vật', 'động vật': 'động vật', 'bèo': 'cây', 'sen': 'cây', 'súng': 'cây', 'cây': 'cây', 'cỏ': 'cỏ', 'thực vật': 'cây'}
BO = re.compile(r'tưởng tượng|truyền thuyết|\bxem\b|nói tắt|nghĩa bóng|\bví\b|ngày xưa|\bngười\b|món ăn|nấu|kho\b|chế biến|mắm\b|khô\b', re.I)
SAI_LOAI = {'cá heo', 'cá voi', 'cá sấu', 'cá ông', 'cá nhà táng', 'cá cóc', 'cá ngựa', 'mực', 'bạch tuộc', 'sứa', 'san hô', 'cá mực'}
KHONG = {'cá', 'tôm', 'cua', 'ốc', 'trai', 'con cá', 'thuỷ sản', 'thủy sản', 'hải sản', 'cá mú', 'cá hộp', 'cá khô', 'tôm khô', 'rồng', 'thuồng luồng', 'nàng tiên cá', 'hà bá', 'cá trứng', 'cá cược', 'cá nhân', 'cá thể', 'cá tính', 'cá biệt'}
NOI = [(r'nước\s+ngọt', 'nước ngọt'), (r'nước\s+lợ', 'nước lợ'), (r'nước\s+mặn|\bbiển\b|đại dương|ven\s+bờ|vùng\s+triều|bãi\s+biển', 'biển'), (r'\bsông\b|suối', 'sông'),
       (r'\bao\b|\bhồ\b|đầm|ruộng\s+nước|ruộng', 'ao hồ')]
NUOC = re.compile(r'(?:sống|mọc|ở|bơi|có)\s+(?:chủ\s+yếu\s+)?(?:ở\s+|trong\s+|dưới\s+|trên\s+mặt\s+|ven\s+)?(?:các\s+|vùng\s+)?(?:nước|biển|sông|suối|ao|hồ|đầm|ruộng|đại dương|bãi|vùng triều)|thở bằng mang|bơi bằng vây|nước\s+(?:ngọt|lợ|mặn)|cá\s+(?:biển|sông|nước)', re.I)
dau, moi = {}, collections.defaultdict(list)
for w, p, d in rows:
    if w not in dau: dau[w] = (p, d.strip())
    moi[w].append(d.strip())
cau, dem = [], collections.Counter()
def them(x, k):
    if x not in cau: cau.append(x); dem[k] += 1
for w, (p, d) in dau.items():
    if p != 'N' or w in KHONG or not re.fullmatch(r'[a-zà-ỹđ ]+', w) or len(w.split()) > 3 or BO.search(d): continue
    if re.search(r'(?:^|\s)(?:là|có|ở|không|gì)(?:\s|$)', w): continue
    m = SV.match(d)
    if not m: continue
    lop0 = LOP.get(m.group(1).lower(), 'động vật')
    nuocLop = lop0 in ('cá', 'tôm', 'cua', 'ốc', 'rong', 'tảo', 'nhuyễn thể', 'giáp xác')
    if not NUOC.search(d) and not nuocLop: continue
    # Cây phải mọc trong nước; chim phải bơi / lặn (không phải chỉ "ven biển", "bãi cát").
    if lop0 in ('cây', 'cỏ') and not re.search(r'mọc\s+(?:ở\s+|trong\s+|dưới\s+)?(?:nước|ao|hồ|đầm|ruộng\s+nước)|nổi\s+trên\s+mặt\s+nước|thủy\s+sinh|thuỷ\s+sinh', d): continue
    if lop0 == 'chim' and not re.search(r'bơi|lặn|trên\s+mặt\s+nước', d): continue
    if re.search(r'lên\s+cạn|trên\s+cạn|ấu\s+trùng|bọ\s+gậy|con\s+non|khi\s+đẻ', d) and not re.search(r'chủ\s+yếu\s+(?:sống\s+)?dưới\s+nước', d): continue
    if any(not SV.match(x) for x in moi[w][1:]) or re.match(r'^cá\s+(?:nhân|thể|tính|biệt|cược)', d, re.I) or w in ('sên', 'rồng rồng'): continue
    X = w[0].upper() + w[1:]
    lop = LOP.get(m.group(1).lower(), 'động vật')
    if lop != w and w not in SAI_LOAI and not w.startswith(lop + ' '): them(f'{X} là {lop}.', 'loại')
    them(f'{X} ở dưới nước.', 'dưới nước')
    for k, v in NOI:
        if re.search(k, d): them(f'{X} ở {v}.', 'nơi'); break
# Lớp chung: mọi cá, tôm, cua… ở dưới nước (con lai kế thừa).
for x in ['Cá', 'Tôm', 'Cua', 'Ốc', 'Sò', 'Hến', 'Rong', 'Tảo', 'Sứa', 'San hô', 'Cá voi', 'Cá heo', 'Mực', 'Bạch tuộc', 'Sen', 'Súng', 'Bèo']:
    them(f'{x} ở dưới nước.', 'lớp')
for x in ['Cá voi', 'Cá heo', 'Cá mập', 'Sứa', 'San hô', 'Mực', 'Bạch tuộc']: them(f'{x} ở biển.', 'lớp')
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), 'câu;', dict(dem))
