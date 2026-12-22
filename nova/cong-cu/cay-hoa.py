# NOVA – rút câu kiến thức về CÂY và HOA từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0) (chủ 22/12: "tất cả các loại cây
# và hoa, từ hình dạng và mùi hương của hoa"). Chạy: python3 -I cay-hoa.py dictionary.db ra.json
# Ra câu NOVA hiểu sẵn: "Huệ là cây.", "Huệ có hoa màu trắng.", "Huệ có hoa thơm.", "Thông có lá hình kim.", "Huệ có hoa mọc thành chùm.".
# Chỉ nghĩa ĐẦU của danh từ tả một loài cây. Chữ một tiếng còn nghĩa khác ("sữa", "thị", "đại") thì gọi "cây X" và không nói "là cây".
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary' order by d.id""").fetchall()
LOP = {'cây': 'cây', 'hoa': 'hoa', 'cỏ': 'cỏ', 'rau': 'rau', 'dây leo': 'cây leo', 'tre': 'tre', 'lúa': 'lúa', 'nấm': 'nấm', 'thực vật': 'cây',
       'lan': 'lan', 'cúc': 'cúc', 'hồng': 'hoa hồng', 'sen': 'sen'}
DAU = re.compile(r'^(?:(?:một\s+)?(?:loài|loại|giống|thứ)\s+)?(' + '|'.join(sorted(LOP, key=len, reverse=True)) + r')\b', re.I)
BO = re.compile(r'tưởng tượng|truyền thuyết|\bxem\b|nói tắt|nghĩa bóng|\bví\b|quê hương|\bngười\b|tên khoa học chưa', re.I)
KHONG = {'cafe', 'phần', 'ngò', 'trái cây', 'hoa quả', 'rau cỏ', 'lúa má', 'cây nhỡ', 'cây cối', 'cây cỏ', 'hoa lá', 'hoa quả', 'rau quả', 'rau màu', 'cỏ cây', 'hoa', 'cây', 'rau', 'cỏ', 'nấm', 'thực vật'}
MAU = r'(trắng ngà|trắng|vàng lục|vàng|đỏ tía|đỏ|tím|hồng|xanh lục|xanh|lục|cam|tía|nâu|đen)'
HINH = r'(kim|tim|bầu dục|trái xoan|mũi mác|mác|thìa|quạt|móng ngựa|bàn tay|dải|tròn|trứng|tam giác|thuôn|lông chim|giáo|lưỡi liềm|sao)'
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
    m = DAU.match(d)
    if not m: continue
    lop = LOP[m.group(1).lower()]
    # Còn nghĩa khác không phải cây → gọi "cây X" (hoa / rau / nấm thì theo lớp), không nói "là cây".
    nhap = any(not DAU.match(x) for x in moi[w][1:])
    ten = w if not nhap else (('cây ' if lop in ('cây', 'cây leo', 'tre', 'lúa') else lop + ' ') + w if not w.startswith(lop) else w)
    X = ten[0].upper() + ten[1:]
    if not nhap and lop != w: them(f'{X} là {lop}.', 'loại')
    if re.search(r'trồng\s+(?:để\s+)?lấy\s+quả|cây\s+ăn\s+quả|để\s+lấy\s+quả\s+ăn', d): them(f'{X} là cây ăn quả.', 'loại')
    if re.search(r'(?:cây|trồng)\s+(?:làm\s+)?cảnh|trồng\s+làm\s+cảnh', d): them(f'{X} là cây cảnh.', 'loại')
    if re.search(r'dùng\s+làm\s+rau|làm\s+rau\s+ăn|rau\s+thơm', d) and lop != 'rau': them(f'{X} là rau.', 'loại')
    for v in [x.strip() for x in re.split(r'[,;.]', d) if x.strip()]:
        hoa = re.search(r'\bhoa\b', v) and not re.search(r'\bhoa\s+quả\b', v)
        if hoa:
            for mm in re.finditer(r'\bhoa\b[^,;]*?(?:màu\s+)?' + MAU + r'\b', v):
                them(f'{X} có hoa màu {mm.group(1)}.', 'màu')
            if re.search(r'(?:có\s+)?màu\s+' + MAU, v) and not re.search(r'\bhoa\b[^,;]*?' + MAU, v):
                pass
            if re.search(r'thơm|hương', v) and not re.search(r'không\s+thơm', v): them(f'{X} có hoa thơm.', 'mùi')
            if re.search(r'mùi\s+(?:thối|hôi|khó chịu)', v): them(f'{X} có hoa mùi hôi.', 'mùi')
            mm = re.search(r'hoa\s+(?:\w+\s+)?(?:xếp|mọc|họp)\s+thành\s+(chùm|bông|tán|cụm|xim|đầu)', v)
            if mm: them(f'{X} có hoa mọc thành {mm.group(1)}.', 'dáng')
            mm = re.search(r'\bhoa\s+(to|lớn|nhỏ|đơn độc|lưỡng tính|đẹp)\b', v)
            if mm: them(f'{X} có hoa {mm.group(1)}.', 'dáng')
            mm = re.search(r'\bhoa\s+hình\s+(phễu|chuông|ống|sao|cầu|bướm|môi|chén|đĩa|kèn)\b', v)
            if mm: them(f'{X} có hoa hình {mm.group(1)}.', 'dáng')
        elif re.search(r'^(?:có\s+)?(?:màu|hương|mùi)\b', v) and re.search(r'\bhoa\b', d[:d.find(v)][-60:] if v in d else ''):
            # "hoa xếp thành chùm dài, có màu trắng ngà hương thơm dịu": vế ngay sau vế nói về hoa.
            mm = re.search(r'màu\s+' + MAU, v)
            if mm: them(f'{X} có hoa màu {mm.group(1)}.', 'màu')
            if re.search(r'thơm', v): them(f'{X} có hoa thơm.', 'mùi')
        if re.search(r'\blá\b', v):
            mm = re.search(r'\blá\b[^,;]*?hình\s+' + HINH, v)
            if mm: them(f'{X} có lá hình {mm.group(1)}.', 'lá')
            mm = re.search(r'\blá\s+(kép|to|nhỏ|dài|rộng|hẹp|dày|mềm|nhọn)\b', v)
            if mm: them(f'{X} có lá {mm.group(1)}.', 'lá')
            if re.search(r'\blá\b[^,;]*?(?:thơm|mùi thơm|dầu thơm)', v): them(f'{X} có lá thơm.', 'mùi')
        mm = re.search(r'^(?:cây\s+)?thân\s+(gỗ|cỏ|leo|bò|thảo|ngầm|rỗng|thẳng|cao|nhỏ|to)\b', v)
        if mm: them(f'{X} có thân {mm.group(1)}.', 'thân')
        if re.search(r'(?:có|nhiều)\s+gai\b', v): them(f'{X} có gai.', 'thân')
        mm = re.search(r'mọc\s+(?:hoang\s+)?(?:ở|trên|dưới)\s+(?:các\s+)?(rừng|đồi|núi|ao|đầm|ruộng|nước|bờ nước|sông|biển|bãi cát|vùng núi)', v)
        if mm: them(f'{X} ở {mm.group(1)}.', 'nơi')
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), 'câu;', dict(dem))
