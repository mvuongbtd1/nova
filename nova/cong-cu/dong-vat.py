# NOVA – rút câu kiến thức về ĐỘNG VẬT từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0) (chủ 22/12:
# "huấn luyện bằng từ điển về các loại động vật, đặc điểm, tay chân"). Chạy: python3 -I dong-vat.py dictionary.db ra.json
# Ra câu NOVA hiểu sẵn: "Dế là côn trùng.", "Bọ cạp có 8 chân.", "Hươu có sừng.", "Soạt không có vảy.", "Đại bàng ở núi cao.".
# Chỉ lấy nghĩa ĐẦU của từ khi nó tả một con vật; bỏ con vật tưởng tượng, nghĩa bóng, "xem…".
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition, d.id from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary' order by d.id""").fetchall()
LOP = {'chim': 'chim', 'cá': 'cá', 'thú': 'thú', 'động vật': 'động vật', 'sâu bọ': 'côn trùng', 'côn trùng': 'côn trùng', 'bọ': 'côn trùng',
       'bò sát': 'bò sát', 'lưỡng cư': 'lưỡng cư', 'nhuyễn thể': 'nhuyễn thể', 'giáp xác': 'giáp xác', 'nhện': 'nhện', 'rắn': 'rắn', 'khỉ': 'khỉ',
       'rùa': 'rùa', 'cua': 'cua', 'tôm': 'tôm', 'ốc': 'ốc', 'ếch': 'ếch', 'ong': 'ong', 'bướm': 'bướm', 'kiến': 'kiến', 'muỗi': 'muỗi', 'ruồi': 'ruồi'}
DAU = re.compile(r'^(?:(?:một\s+)?(?:loài|loại|giống|con)\s+)?(' + '|'.join(sorted(LOP, key=len, reverse=True)) + r')\b', re.I)
BO = re.compile(r'tưởng tượng|truyền thuyết|thần thoại|\bxem\b|nói tắt|nghĩa bóng|ví\b|ngày xưa|\bngười\b', re.I)
KHONG = {'thú', 'cá', 'chim', 'động vật', 'trai', 'hà', 'gia quan', 'con cá', 'rồng', 'phượng', 'phượng hoàng', 'cá hộp', 'cá trứng', 'chúa sơn lâm', 'sinh thú', 'nhã thú', 'dã thú', 'dã cầm', 'kì lân', 'ngựa trời'}
SO = {'hai': 2, 'bốn': 4, 'sáu': 6, 'tám': 8, 'mười': 10, 'mười hai': 12}
PHAN = ['nọc độc', 'móng vuốt', 'cánh', 'vây', 'vảy', 'mai', 'vòi', 'sừng', 'ngà', 'râu', 'mỏ', 'càng', 'túi', 'bờm', 'mào', 'đuôi', 'vỏ', 'mang', 'guốc', 'cựa', 'ngạnh', 'lông']
PR = '|'.join(PHAN)
NOI = [('nước ngọt', 'nước ngọt'), ('nước lợ', 'nước lợ'), ('ven biển', 'ven biển'), ('bãi biển', 'bãi biển'), ('biển', 'biển'), ('núi cao', 'núi cao'),
       ('rừng', 'rừng'), ('sông', 'sông'), ('ao hồ', 'ao hồ'), ('hang', 'hang'), ('dưới đất', 'dưới đất'), ('dưới nước', 'dưới nước'), ('trong nước', 'dưới nước'),
       ('ở nước', 'dưới nước'), ('đồng ruộng', 'đồng ruộng'), ('ruộng', 'ruộng'), ('trên cây', 'trên cây'), ('sa mạc', 'sa mạc'), ('thảo nguyên', 'thảo nguyên')]
dau, moi = {}, collections.defaultdict(list)
for w, p, d, i in rows:
    if w not in dau: dau[w] = (p, d.strip())
    moi[w].append(d.strip())
# Tên sai loài quen gọi (cá heo là thú…): không nói "là".
SAI_LOAI = {'cá heo', 'cá voi', 'cá sấu', 'cá ông', 'cá nhà táng', 'cá cóc', 'dơi', 'mực', 'bạch tuộc', 'sứa'}
cau, dem = [], collections.Counter()
def them(x, loai):
    if x not in cau: cau.append(x); dem[loai] += 1
for w, (p, d) in dau.items():
    if p != 'N' or w in KHONG or not re.fullmatch(r'[a-zà-ỹđ ]+', w) or len(w.split()) > 3 or BO.search(d): continue
    m = DAU.match(d)
    if not m: continue
    # Chữ một tiếng còn nghĩa khác không phải con vật ("khách", "trả", "hét"): bỏ, kẻo hiểu lầm.
    if any(not DAU.match(x) for x in moi[w][1:]): continue
    if re.search(r'^cá\s+(?:nhân|thể|tính|biệt|cược)', d, re.I) or re.search(r'(?:^|\s)(?:là|có|ở|không|gì)(?:\s|$)', w): continue
    X = w[0].upper() + w[1:]
    lop = LOP[m.group(1).lower()]
    if lop != w and w not in SAI_LOAI: them(f'{X} là {lop}.', 'loại')
    phan = [x.strip() for x in re.split(r'[,;.]', d) if x.strip()]
    # Số chân: "có sáu chân", "có 8 chân" (không lấy "đi hai chân", "chân sau").
    for s in re.finditer(r'\bcó\s+(mười hai|hai|bốn|sáu|tám|mười|\d+)\s+chân\b', d):
        n = SO.get(s.group(1), s.group(1)); them(f'{X} có {n} chân.', 'chân')
    # Bộ phận có / không có.
    for s in re.finditer(r'\b(không có|có)\s+(?:một(?:\s+hay\s+hai)?\s+|hai\s+|nhiều\s+|bộ\s+)?(' + PR + r')\b(?!\s+(?:thể|khi))', d):
        if s.group(1) == 'không có': them(f'{X} không có {s.group(2)}.', 'không có')
        else: them(f'{X} có {s.group(2)}.', 'có')
    for k, x in enumerate(phan):
        if k == 0: continue
        s = re.match(r'^(?:hai\s+|bộ\s+)?(' + PR + r')\s+(?!không)(\w+)', x)
        if s and s.group(2) not in ('của', 'và', 'như', 'thì'): them(f'{X} có {s.group(1)}.', 'có')
    # Nơi sống.
    s = re.search(r'sống\s+(?:chủ yếu\s+)?(?:ở|trong|dưới|trên)\s+([^,;.]+)', d) or re.search(r'\bở\s+(biển|rừng|sông)\b', d)
    if s and not re.search(r'ấu trùng|bọ gậy|con non|khi đẻ|lên cạn', d):
        t = s.group(0)
        for k, v in NOI:
            if k in t: them(f'{X} ở {v}.', 'nơi'); break
# Bỏ câu mâu thuẫn trong cùng con vật ("có vảy" và "không có vảy").
co = {x.replace(' không có ', ' có ') for x in cau if ' không có ' in x}
cau = [x for x in cau if x not in co]
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), 'câu;', dict(dem))
