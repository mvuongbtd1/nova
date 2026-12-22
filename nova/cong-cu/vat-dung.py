# NOVA – rút câu kiến thức về VẬT DỤNG trong đời sống từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0)
# (chủ 22/12: "nạp vào các vật dụng trong đời sống bằng từ điển"). Chạy: python3 -I vat-dung.py dictionary.db ra.json
# Ra câu NOVA hiểu sẵn: "Gáo là đồ dùng.", "Gáo dùng để múc chất lỏng.", "Kính viễn vọng là dụng cụ.", "Goòng là xe.".
# Chỉ nghĩa ĐẦU của từ (danh từ). Bỏ đồ thời xưa, vật tưởng tượng, nghĩa nói chung / nói tắt / xem…
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary' order by d.id""").fetchall()
LOAI = {'đồ dùng': 'đồ dùng', 'đồ đựng': 'đồ dùng', 'đồ vật': 'đồ dùng', 'vật dụng': 'đồ dùng', 'đồ đạc': 'đồ dùng', 'đồ chơi': 'đồ chơi',
        'đồ mặc': 'quần áo', 'quần áo': 'quần áo', 'đồ trang sức': 'đồ trang sức', 'dụng cụ': 'dụng cụ', 'khí cụ': 'dụng cụ', 'công cụ': 'dụng cụ', 'nông cụ': 'nông cụ',
        'máy': 'máy', 'thiết bị': 'thiết bị', 'phương tiện': 'phương tiện', 'xe': 'xe', 'thuyền': 'thuyền', 'tàu': 'tàu', 'áo': 'áo', 'quần': 'quần',
        'mũ': 'mũ', 'nón': 'nón', 'giày': 'giày', 'dép': 'dép', 'ghế': 'ghế', 'bàn': 'bàn', 'tủ': 'tủ', 'giường': 'giường', 'túi': 'túi',
        'hộp': 'hộp', 'bình': 'bình', 'nồi': 'nồi', 'chậu': 'chậu', 'giỏ': 'giỏ', 'vật': None}
DAU = re.compile(r'^(?:một\s+)?(?:loại\s+|thứ\s+|cái\s+|chiếc\s+)?(' + '|'.join(sorted(LOAI, key=len, reverse=True)) + r')(?=[\s,.]|$)(?!\s+(?:đảo|tay|chân|thờ|tính|cờ|lễ|họa|uống|ăn|mồ|lót|lòng))', re.I)
BO = re.compile(r'thời xưa|thời trước|ngày xưa|\bcũ\b|tưởng tượng|mê tín|\bxem\b|nói tắt|nói chung|nói khái quát|nghĩa bóng|\bngười chết\b|quân sự|\bxác\b|thờ cúng|\bcúng\b', re.I)
KHONG = {'vác', 'nắm', 'gia thập', 'gia câu', 'phi cơ', 'trà', 'thêu', 'kim khí', 'thị hiệu', 'quí vật', 'quý vật', 'cống phẩm', 'cấp phối', 'truyền hình', 'cầu ao'}
dau = {}
for w, p, d in rows:
    if w not in dau: dau[w] = (p, d.strip())
cau, dem = [], collections.Counter()
def them(x, k):
    if x not in cau: cau.append(x); dem[k] += 1
for w, (p, d) in dau.items():
    if p != 'N' or w in KHONG or not re.fullmatch(r'[a-zà-ỹđ ]+', w) or len(w.split()) > 4 or BO.search(d): continue
    if re.search(r'(?:^|\s)(?:là|có|ở|không|gì|dùng|để)(?:\s|$)', w): continue
    m = DAU.match(d)
    if not m: continue
    X = w[0].upper() + w[1:]
    loai = LOAI[m.group(1).lower()]
    # "dùng để …" / "để …": việc dùng (cụm ngắn, đến dấu phẩy hay "hoặc").
    DUOI = r'(\w+(?:\s+\w+){0,5}?)(?=\s*[,.;(]|\s+(?:hoặc|hay|và|cho|khi|trong|bằng|nhằm|của|ở|vào lúc)\b|\s*$)'
    # Ưu tiên "dùng để …"; "để …" trơn chỉ nhận ở vế đầu ("Đồ dùng để múc chất lỏng").
    s = re.search(r'(?:dùng|sử dụng)\s+để\s+' + DUOI, d) or re.search(r'^[^,;]*?\bđể\s+' + DUOI, d)
    viec = s.group(1).strip() if s else None
    if viec and (re.match(r'^(?:một|những|các|cho|làm|tiện|cầm|căn cứ|cống|ở|tránh khỏi|sau đó)\b', viec) or re.search(r'(?:các thức|một vật gì|bật)$', viec) or w in viec or len(viec) < 2): viec = None
    if loai is None and not viec: continue           # "vật …" mà không nói dùng làm gì: quá chung
    if loai and loai != w and not w.startswith(loai + ' ' if loai in ('máy', 'xe', 'tàu', 'thuyền') else '\0'): them(f'{X} là {loai}.', 'loại')
    elif loai and loai != w: them(f'{X} là {loai}.', 'loại')
    if viec: them(f'{X} dùng để {viec}.', 'dùng để')
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), 'câu;', dict(dem))
