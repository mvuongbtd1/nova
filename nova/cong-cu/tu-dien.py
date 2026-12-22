#!/usr/bin/env python3
# NOVA – rút từ điển mở (chủ 22/12). Nguồn: cơ sở dữ liệu dictionary.db của dự án minhqnd/dictionary
# (giấy phép CC BY-SA 4.0), CHỈ lấy các định nghĩa có nguồn Wiktionary tiếng Việt (CC BY-SA).
# Cách chạy: python3 tu-dien.py <dictionary.db> <thư mục public> <tệp câu kiến thức .json>
# Ra: public/tu-dien.json = { từ: [[từ loại, định nghĩa], …] } (≤ 2 nghĩa / từ) và các câu "X là Y."
# rút từ định nghĩa dễ ("Loài chim nuôi …" → "Gà là chim."), chỉ từ có MỘT nghĩa danh từ.
import sqlite3, re, json, sys, collections
db, pub, ra_cau = sys.argv[1:4]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition from words w join word_definitions wd on wd.word_id=w.id
  join definitions d on d.id=wd.definition_id
  where w.lang_code='vi' and d.definition_lang='vi' and wd.source_id=(select id from sources where name='Wiktionary')
  order by w.word, wd.id""").fetchall()
TU = re.compile(r"[^\W\d_]+(?:[ \-][^\W\d_]+)*$")
dd = collections.OrderedDict()
for w, p, d in rows:
    w = w.strip(); d = re.sub(r'\s+', ' ', d or '').strip()
    if len(w.split()) > 4 or not TU.match(w) or w[0].isupper() or len(d) < 3: continue
    v = dd.setdefault(w, [])
    if (p or '', d) not in [tuple(x) for x in v]: v.append([p or '', d[:180]])
out = {w: v[:2] for w, v in dd.items()}
json.dump(out, open(pub + '/tu-dien.json', 'w'), ensure_ascii=False, separators=(',', ':'))
LOAI = ['chim', 'thú', 'cá', 'cây', 'côn trùng', 'bò sát', 'lưỡng cư', 'rau', 'hoa', 'động vật', 'thực vật', 'sâu bọ',
        'nhuyễn thể', 'giáp xác', 'nấm', 'cỏ', 'tre', 'dây leo', 'gia cầm', 'gia súc']
RE = re.compile(r'^(?:loài|loại|giống|một loài|con)?\s*(' + '|'.join(sorted(LOAI, key=len, reverse=True)) + r')(?=[\s,.;(]|$)', re.I)
BO = re.compile(r'nói chung|hàm ý|mỉa mai|chê|ví|như|thông tục|khẩu ngữ|cũ', re.I)
# Từ đã biết là sai hoặc dễ lẫn (cá heo là thú, không phải cá).
KHONG = {'cá heo', 'cá voi', 'cá sấu', 'cá ông', 'cá nhà táng', 'cây cân bằng', 'hàng rào', 'cá hộp', 'cá trứng', 'dơi', 'chúa sơn lâm'}
cau = []
for w, v in dd.items():
    n = [d for p, d in v if p == 'N']
    # Chỉ từ có đúng MỘT nghĩa và nghĩa đó là danh từ ("xấu hổ", "mỡ" nhiều nghĩa → bỏ).
    if len(v) != 1 or len(n) != 1 or len(w.split()) > 3 or re.search(r'[fjwz]|dg|^gie$', w): continue
    if re.search(r'dữ liệu|đồ thị|máy tính|toán học|thuật toán|biểu tượng|quốc', n[0] + ' ' + w, re.I): continue
    m = RE.match(n[0])
    if not m or BO.search(n[0][:40]): continue
    loai = m.group(1).lower()
    d = n[0]
    # Định nghĩa phải tả sinh vật thật (lông, lá, mỏ, vây, sống, mọc…), không nói về người, không nghĩa bóng.
    if not re.search(r'(?:^|\s)(?:loài|họ|lông|lá|thân|hoa|quả|cánh|mỏ|vây|vảy|chân|sống|mọc|trồng|nuôi|gỗ|củ|rễ|hạt|đuôi|mai|vỏ|mình)(?=[\s,.;]|$)', d, re.I): continue
    if re.search(r'người|kẻ|tình|vui|thích|nghĩa bóng|lóng', d, re.I) or w in KHONG: continue
    if loai == w or w.endswith(' ' + loai) and False: continue
    cau.append(w[0].upper() + w[1:] + ' là ' + loai + '.')
json.dump(cau, open(ra_cau, 'w'), ensure_ascii=False, indent=0)
print(len(out), 'từ;', len(cau), 'câu kiến thức')
