# NOVA – rút câu về TRÁI CÂY từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0) (chủ 22/12: "nạp từ điển các loại trái cây").
# Chạy: python3 -I trai-cay.py dictionary.db ra.json
# Ra: "Xoài là trái cây.", "Nhãn có vị ngọt.", "Thanh long có vỏ màu đỏ.", "Thanh long có ruột màu trắng.", "Mít có gai.", "Bưởi có múi.".
# Loài: mọi nghĩa của từ đều phải nói về cây / quả (bỏ "trái đất", "quả báo"…); gom đặc điểm từ MỌI nghĩa của từ (nghĩa cây + nghĩa quả).
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.pos, d.definition from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary' order by d.id""").fetchall()
moi = collections.defaultdict(list)
for w, p, d in rows:
    if p == 'N' and d.strip() not in moi[w]: moi[w].append(d.strip())
# Trái cây quen thuộc (chỉ lấy khi từ điển có nghĩa nói về cây / quả của nó) + mọi từ có nghĩa "cây ăn quả", "một loại trái cây".
QUEN = ['cam', 'quýt', 'bưởi', 'chanh', 'chuối', 'táo', 'táo tây', 'nho', 'dưa hấu', 'dưa lê', 'dưa gang', 'ổi', 'mận', 'đào', 'vải', 'nhãn', 'chôm chôm',
        'sầu riêng', 'mít', 'dứa', 'thơm', 'khóm', 'xoài', 'đu đủ', 'thanh long', 'măng cụt', 'na', 'mãng cầu', 'dừa', 'lê', 'hồng', 'me', 'khế', 'hồng xiêm',
        'sapôchê', 'vú sữa', 'dâu', 'dâu tây', 'lựu', 'bơ', 'roi', 'cóc', 'sấu', 'chà là', 'nhót', 'bòn bon', 'lòn bon', 'bòng', 'trứng gà', 'mơ', 'sim',
        'thị', 'quất', 'tắc', 'kiwi', 'ô liu', 'chay', 'dâu da', 'bình bát', 'gioi', 'mắc mật', 'cherry', 'việt quất', 'mâm xôi', 'hạnh nhân', 'hạt dẻ', 'óc chó']
CAY = re.compile(r'^(?:(?:một\s+)?(?:loài|loại|giống|thứ)\s+)?(?:cây|quả|trái)\b|trái\s+cây|cây\s+ăn\s+(?:quả|trái)', re.I)
LA_QUA = re.compile(r'cây\s+ăn\s+(?:quả|trái)|(?:lấy|để\s+lấy)\s+quả(?:\s+ăn)?|một\s+(?:loại|thứ)\s+trái\s+cây|^(?:quả|trái)\s+(?:của\s+)?(?:loài\s+|cây\s+)?(?:này|trên|nói\s+trên)|quả\s+ăn\s+được', re.I)
BO = re.compile(r'trái\s+đất|trái\s+tim|trái\s+nghĩa|quả\s+báo|quả\s+cầu|quả\s+bóng|quả\s+thận|quả\s+thật|quả\s+đất|nghĩa\s+bóng|\bví\b', re.I)
KHONG = {'hoa quả', 'trái cây', 'quả', 'trái', 'cà chua', 'bầu', 'su su', 'su', 'mướp tây', 'đậu rồng', 'hạt tiêu', 'cau', 'hột', 'hạt', 'trám', 'ô mai', 'mứt', 'óc chó', 'hạt dẻ', 'hạnh nhân'}
VI = r'(ngọt|chua|chát|đắng|cay|bùi|béo|thơm|mát)'
MAU = r'(đỏ|vàng|xanh|lục|tím|nâu|đen|trắng|hồng|cam)'
cau, dem = [], collections.Counter()
def them(x, k):
    if x not in cau: cau.append(x); dem[k] += 1
ds = [w for w in moi if re.fullmatch(r'[a-zà-ỹđ ]+', w) and w not in KHONG and len(w.split()) <= 3]
for w in ds:
    nghia = moi[w]
    quen = w in QUEN
    if not (quen and any(CAY.search(d) for d in nghia)) and not any(LA_QUA.search(d) for d in nghia): continue
    if any(BO.search(d) for d in nghia): continue
    # Từ quen còn nghĩa khác hẳn (thơm = mùi, hồng = màu, roi = cái roi): chỉ nhận khi nghĩa ĐẦU là cây / quả, và gọi "quả X".
    khac = any(not CAY.search(d) for d in nghia)
    if khac and len(w.split()) == 1 and not CAY.search(nghia[0]): continue
    ten = ('quả ' + w) if khac and len(w.split()) == 1 else w
    X = ten[0].upper() + ten[1:]
    them(f'{X} là trái cây.', 'loại')
    for d in nghia:
        if not CAY.search(d) and not LA_QUA.search(d): continue
        t = d.lower()
        for v in [x.strip() for x in re.split(r'[,;.]', t) if x.strip()]:
            for m in re.finditer(r'(?:có\s+)?vị\s+(?:hơi\s+)?' + VI + r'(?:\s+(?:hơi\s+|và\s+)?' + VI + r')?', v):
                for g in (m.group(1), m.group(2)):
                    if g: them(f'{X} có vị {g}.', 'vị')
            if re.search(r'^(?:\w+\s+)?(?:ngọt|chua)(?:\s+(?:và|hơi)\s+(?:ngọt|chua|thơm))?$', v) and re.search(r'(?:thịt|cùi|múi|quả|ruột)', t):
                for g in re.findall(VI, v): them(f'{X} có vị {g}.', 'vị')
            m = re.search(r'\bvỏ\s+(?:quả\s+|ngoài\s+)?(?:thường\s+)?(?:có\s+)?(?:màu\s+)?' + MAU, v)
            if m: them(f'{X} có vỏ màu {m.group(1)}.', 'màu')
            m = re.search(r'\b(?:ruột|thịt(?:\s+quả)?|cùi)\s+(?:quả\s+)?(?:màu\s+)?' + MAU, v)
            if m: them(f'{X} có ruột màu {m.group(1)}.', 'màu')
            m = re.search(r'\bhạt\s+(?:màu\s+)?(đen|nâu|trắng|đỏ)', v)
            if m: them(f'{X} có hạt màu {m.group(1)}.', 'hạt')
            m = re.search(r'\bquả\s+(?:hạch\s+|mọng\s+)?(?:hơi\s+)?(?:hình\s+)?(tròn|dài|bầu dục|cầu|thận|tim|trứng|lê)\b', v)
            if m and m.group(1) != 'lê': them(f'{X} có hình {m.group(1)}.', 'hình')
            if re.search(r'(?:quả|vỏ)[^,;]*?(?:có\s+)?(?:nhiều\s+)?gai|có\s+gai\s+(?:mềm|nhọn)', v) and 'lá' not in v: them(f'{X} có gai.', 'vỏ')
            if re.search(r'\bmúi\b', v): them(f'{X} có múi.', 'ruột')
            if re.search(r'mọng\s+nước|nhiều\s+nước', v): them(f'{X} có nhiều nước.', 'ruột')
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), 'câu;', dict(dem))
