# NOVA – rút HỌ, MÀU LÔNG, THỨC ĂN của các loài từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0) (chủ 23/12: hồ sơ theo cột).
# Chạy: python3 -I ho-hang.py dictionary.db ra.json [sinh-vat.json]
# sinh-vat.json (tùy chọn): tên NOVA đã biết là sinh vật; từ một chữ có nghĩa khác (báo = tờ báo) chỉ nhận khi có trong danh sách này.
# Ra: "Họ của hổ là họ mèo.", "Họ của mèo là họ mèo.", "Hổ có lông màu vàng.", "Thức ăn của hổ là thịt.".
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
SV = set(json.load(open(sys.argv[3]))) if len(sys.argv) > 3 else set()
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary' and d.pos = 'N' order by d.id""").fetchall()
LOAI = re.compile(r'^(?:(?:một\s+)?(?:loài|loại|giống|thứ)\s+)?(?:cây|thú|chim|cá|côn trùng|động vật|bò sát|sâu|bọ|rắn|ếch|nhuyễn thể|giáp xác|thực vật|cỏ|rau|dây leo|tre|nấm|lưỡng cư)\b|^loài\s', re.I)
HO = re.compile(r'(?:cùng|thuộc|gần)\s+họ\s+(?:với\s+)?(?:cây\s+|con\s+|loài\s+)?([a-zà-ỹđ ]+?)(?=\s*(?:[,.;:(]|$|\s(?:có|nhưng|mọc|lá|quả|thân|kích|lông|ăn|sống|hoa|thường|cao|to|nhỏ|rất|và|hay|hoặc|màu|vỏ|rễ|củ|hạt|dùng|trồng|cho|đẻ|bơi|bay|cánh|mình|đầu|mỏ|chân|răng|da)\b))', re.I)
MAU = r'(?:đỏ|vàng|xanh|lục|tím|nâu|đen|trắng|hồng|xám|ghi|cam|vàng hung|vàng nâu|nâu đỏ|đen tuyền|xanh lục|xanh lam)'
LONG = re.compile(r'(?:^|[\s,])lông\s+(?:màu\s+)?(' + MAU + r')(?=[\s,.;]|$)', re.I)
AN = re.compile(r'(?:^|[\s,])ăn\s+(thịt|cỏ|sâu bọ|côn trùng|cá|hạt|quả|lá|tôm|cua|chuột|rắn|giun|kiến|mối|rêu|tảo|mật hoa|phấn hoa|xác chết)(?=[\s,.;]|$)', re.I)
BO_TEN = {'họ', 'con', 'cây', 'loài', 'giống', 'thứ', 'bụt', 'nhà', 'khỉ'}
cau, dem = [], collections.Counter()
def them(x, k):
    if x not in cau: cau.append(x); dem[k] += 1
def ten_ok(t): return re.fullmatch(r'[a-zà-ỹđ]+(?: [a-zà-ỹđ]+){0,2}', t) and t not in BO_TEN
hoTen = collections.Counter()
moi = collections.defaultdict(list)
for w, p, d in rows: moi[w].append(d.strip())
# Từ có nghĩa khác không phải sinh vật ("bài báo", "hồng" = màu): từ một chữ chỉ nhận khi NOVA đã biết là sinh vật; từ nhiều chữ thì bỏ.
mo = lambda w: any(not LOAI.search(d) for d in moi[w])
for w, p, d in rows:
    d = d.strip()
    if not ten_ok(w) or not LOAI.search(d) or re.search(r'nghĩa bóng|\bví\b|thông tục|khẩu ngữ', d, re.I): continue
    if mo(w) and w not in SV: continue
    X = w[0].upper() + w[1:]
    m = HO.search(d)
    if m:
        h = m.group(1).strip().lower()
        h = re.sub(r'^(?:với|cây|con|loài)\s+', '', h)
        if ten_ok(h) and len(h.split()) <= 2 and h != w and not re.search(r'(?:dae|ceae)$', h) and (not mo(h) or h in SV or h not in moi):
            them(f'Họ của {w} là họ {h}.', 'họ'); hoTen[h] += 1
    if re.match(r'^(?:(?:một\s+)?(?:loài|loại|giống)\s+)?(?:thú|chim|cá|côn trùng|động vật|bò sát|sâu|bọ|rắn|nhuyễn thể|lưỡng cư)\b|^loài\s', d, re.I):
        m = LONG.search(d)
        if m: them(f'{X} có lông màu {m.group(1).lower()}.', 'màu lông')
        for m in AN.finditer(d):
            them(f'Thức ăn của {w} là {m.group(1).lower()}.', 'thức ăn')
# Loài đặt tên cho họ ("cùng họ với mèo") cũng thuộc họ đó.
for h, n in hoTen.items():
    if n >= 1: them(f'Họ của {h} là họ {h}.', 'họ gốc')
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), dict(dem), file=sys.stderr)
