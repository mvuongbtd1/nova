# NOVA – rút câu kiến thức địa lý từ từ điển mở (Wiktionary tiếng Việt, CC BY-SA 4.0) (chủ 22/12).
# Chạy: python3 -I dia-ly.py dictionary.db ra.json
# Ra các câu NOVA hiểu sẵn: "Sóc Trăng là tỉnh.", "Rạch Giá ở Kiên Giang.", "Hà Nội là thủ đô của Việt Nam.",
# "Paraguay ở Nam Mỹ.". Bỏ xã / phường / thị trấn / làng (hàng nghìn tên nhỏ, dễ trùng chữ thường),
# bỏ nơi "cũ / đã bãi bỏ", tích xưa văn học, và tên còn nghĩa thường khác ("cửa lớn", "biển hồ").
import sqlite3, re, sys, json, collections
db, ra = sys.argv[1:3]
c = sqlite3.connect(db)
rows = c.execute("""select w.word, d.definition from words w join word_definitions wd on wd.word_id = w.id
  join definitions d on d.id = wd.definition_id join sources s on s.id = wd.source_id
  where w.lang_code = 'vi' and d.definition_lang = 'vi' and s.name = 'Wiktionary'""").fetchall()
LOAI = {'tỉnh': 'tỉnh', 'thành phố': 'thành phố', 'thủ đô': 'thủ đô', 'quốc gia': 'quốc gia', 'sông': 'sông', 'con sông': 'sông',
        'dòng sông': 'sông', 'núi': 'núi', 'ngọn núi': 'núi', 'dãy núi': 'dãy núi', 'đảo': 'đảo', 'quần đảo': 'quần đảo',
        'huyện': 'huyện', 'quận': 'quận', 'thị xã': 'thị xã', 'biển': 'biển', 'hồ': 'hồ', 'vịnh': 'vịnh', 'bán đảo': 'bán đảo',
        'cao nguyên': 'cao nguyên', 'đại dương': 'đại dương'}
NHO = r'xã|phường|thị trấn|làng'
R = re.compile(r'^(?:một |là )?(' + '|'.join(sorted(LOAI, key=len, reverse=True)) + r'|' + NHO + r')\b(.*)$', re.I)
BO = re.compile(r'\bcũ\b|bãi bỏ|giải thể|\bxem\b|\btức\b|tương truyền|nói tắt|nghĩa bóng|\bchỉ\b|\bnơi\b|Tên gọi các|thời |người xưa|\bcó tiên\b|"', re.I)
TEN = r'((?:[A-ZĐÂĂÊÔƠƯÁÀẢÃẠ-Ỹ][\wÀ-ỹ\']*)(?:[ -](?:[A-ZĐÂĂÊÔƠƯÁÀẢÃẠ-Ỹ][\wÀ-ỹ\']*))*)'
CHAU = r'(Đông Nam Á|Nam Á|Tây Á|Trung Á|Đông Á|Trung Đông|Bắc Phi|Nam Phi|Tây Phi|Đông Phi|Trung Phi|Nam Mỹ|Bắc Mỹ|Trung Mỹ|Caribe|Bắc Âu|Nam Âu|Đông Âu|Tây Âu|Trung Âu|châu Âu|châu Á|châu Phi|châu Mỹ|châu Úc|châu Đại Dương)'
# Tên Trung Quốc đặt cho quần đảo của Việt Nam, và tên dễ hiểu lầm: không nạp.
KHONG = {'Mường', 'Tam Sa', 'Tây Sa', 'Nam Sa', 'Trung Sa', 'Vạn Lí Trường Sa'}
theoTu = collections.defaultdict(list)
for w, d in rows: theoTu[w].append(d.strip())
def hoa(w): return ' '.join(p[:1].upper() + p[1:] for p in w.split(' '))
cau, dem = [], collections.Counter()
for w, ds in theoTu.items():
    if not re.fullmatch(r'[a-zà-ỹđ\' ]+', w) or len(w.split()) > 4: continue
    ms = [R.match(d) for d in ds]
    # Còn nghĩa thường khác (không nêu tên riêng, như "đảo lộn") → bỏ cả từ. Nghĩa riêng lạ ("Thủ phủ của tỉnh Thanh Hải")
    # thì chỉ bỏ nghĩa đó, giữ các nghĩa địa lý (chủ 22/12: Tây Ninh bị sót).
    if any(not m and not re.search(r'\s[A-ZĐÂĂÊÔƠƯÁÀẢÃẠ-Ỹ]', d) for m, d in zip(ms, ds)): continue
    ms, ds = [m for m in ms if m], [d for m, d in zip(ms, ds) if m]
    if not ms: continue
    # Tên vừa là tỉnh / thành phố / nước vừa là sông, vịnh…: chỉ giữ nghĩa hành chính ("Đà Nẵng là vịnh" gây hiểu lầm).
    lon = {LOAI.get(m.group(1).lower()) for m in ms} & {'tỉnh', 'thành phố', 'quốc gia', 'thủ đô'}
    if lon: ms, ds = [m for m in ms if LOAI.get(m.group(1).lower()) in lon | {'huyện', 'quận', 'thị xã'} or re.fullmatch(NHO, m.group(1).lower())], [d for m, d in zip(ms, ds) if LOAI.get(m.group(1).lower()) in lon | {'huyện', 'quận', 'thị xã'} or re.fullmatch(NHO, m.group(1).lower())]
    ten = hoa(w)
    if ten in KHONG: continue
    for m, d in zip(ms, ds):
        loai = m.group(1).lower()
        if re.fullmatch(NHO, loai) or BO.search(d): continue
        loai = LOAI[loai]; sau = m.group(2)
        # Định nghĩa phải nêu một tên riêng ("Đảo lộn lung tung", "Quốc gia nằm trên đảo" là nghĩa thường).
        if not re.search(r'\s[A-ZĐÂĂÊÔƠƯÁÀẢÃẠ-Ỹ]', sau) or re.search(r'\bđã\b|\btừng\b|trước đây', d): continue
        ra_ = []
        if loai == 'thủ đô':
            t = re.search(r'của (?:nước )?' + TEN, d)
            if t: ra_.append(f'{ten} là thủ đô của {t.group(1)}.')
        else:
            ra_.append(f'{ten} là {loai}.')
        noi = re.search(r'thuộc (?:huyện |quận |thị xã |thành phố |tp\. |tỉnh |T\. |h\. )?' + TEN, sau) if loai in ('huyện', 'quận', 'thị xã', 'thành phố', 'đảo', 'núi', 'sông') else None
        if not noi and loai in ('sông', 'núi', 'đảo', 'hồ', 'thành phố', 'huyện'):
            noi = re.search(r'(?:ở|tại) (?:phía \w+ )?(?:tỉnh |thành phố |huyện )?' + TEN, sau)
        if noi and noi.group(1) not in (ten, 'Trường Sơn Nam', 'Thành', 'Thành Phố', 'Tỉnh') and len(noi.group(1)) > 2: ra_.append(f'{ten} ở {noi.group(1)}.')
        if loai == 'quốc gia' and re.search(r'triều|nhà |thế kỷ|cổ đại|xưa|phong kiến', d): continue
        if loai == 'quốc gia' or ten == 'Việt Nam': pass
        elif re.search(r'\bViệt Nam\b', d) and loai not in ('bán đảo', 'biển', 'đại dương') and not re.search(r'Trung Quốc|Trung Hoa', d) and (not noi or noi.group(1) != 'Việt Nam'): ra_.append(f'{ten} ở Việt Nam.')
        elif re.search(r'\bTrung Quốc\b|Trung Hoa', d) and loai in ('tỉnh', 'thành phố') and not any('Việt Nam' in x for x in ds): ra_.append(f'{ten} ở Trung Quốc.')
        if loai == 'quốc gia':
            ch = re.search(CHAU, d)
            if ch: ra_.append(f'{ten} ở {ch.group(1)}.')
        for x in ra_:
            if x not in cau: cau.append(x); dem[loai] += 1
json.dump(cau, open(ra, 'w'), ensure_ascii=False, indent=0)
print(len(cau), 'câu;', dict(dem))
