# NOVA – trí tuệ tự học bằng tiếng Việt, chạy ngay trên máy

*NOVA is a symbolic (non-neural) AI that learns from controlled Vietnamese sentences, runs offline in the browser, explains every answer, and is taught by an AI teacher every 15 minutes. MIT licensed.*

- **Dùng thử:** https://nova.mvuongweb.online
- **Góp AI cho NOVA (có bảng vinh danh):** https://nova.mvuongweb.online/gop.html

## NOVA là gì
- Trí tuệ **biểu tượng**: không có mạng nơ-ron. NOVA hiểu câu tiếng Việt theo mẫu ("Chim có cánh.", "Sẻ là chim.", "Nếu trời mưa thì đường ướt."), tự suy luận ("Sẻ có cánh không?" → "Có", kèm **Vì sao?** từng bước).
- **Chạy trên máy** người dùng (trình duyệt, cài như app, dùng được khi mất mạng). Bộ não nằm trong IndexedDB.
- Mỗi điều NOVA biết có **độ tin** (chân trị NARS) và **nguồn**. Hai nguồn độc lập cùng nói mới là "đã xác minh".
- Có **bộ tính toán** (phép tính, phân số, đổi đơn vị, chẵn lẻ, nguyên tố…) và **tò mò** (tự hỏi điều chưa biết).
- **Thầy AI** (Cloudflare Workers AI) soạn bài mỗi 15 phút: một AI soạn, AI thứ hai chấm, chỉ câu cả hai đồng ý mới vào não. Não mới nhất được chụp lên mây, máy mới mở link là có ngay.

## Góp cho NOVA
1. **Góp AI** (không cần biết lập trình): tạo mã khóa Cloudflare miễn phí CHỈ có quyền Workers AI rồi dán vào https://nova.mvuongweb.online/gop.html. Thầy của NOVA dùng phần AI miễn phí của tài khoản bạn để soạn thêm bài. **Bạn không dạy trực tiếp được**: đề bài, bộ lọc và 2 AI giám khảo vẫn là của thầy chính, nên không ai đưa được điều sai vào não NOVA. Tên bạn lên bảng vinh danh. Muốn thôi: xóa mã trong Cloudflare.
2. **Góp mã**: mở Issue hoặc Pull Request. Mọi thay đổi được kiểm thử tự động (`npm test`) và người giữ kho duyệt trước khi gộp.

Bạn cũng được lấy mã về chạy NOVA riêng và tự dạy bản của mình (giấy phép MIT). Bản đó không ảnh hưởng tới bộ não chung.

## Thư mục
- `nova/public/` – app (HTML + JS thuần, không cần build). Lõi ở `nova/public/loi/`: `ngon-ngu.js` (hiểu câu), `kho.js` (kho tri thức, nhật ký chỉ-thêm), `suy-luan.js` (suy luận + giải thích), `chan-tri.js` (độ tin), `to-mo.js` (tò mò), `tinh-toan.js` (tính toán), `doan-y.js` (đoán ý câu nói tự nhiên), `thay-ai.js` (học từ thầy), `lab.js` (bài thử tự chấm).
- `nova/cong-cu/xay-nao-may.mjs` – dựng ảnh chụp bộ não trên mây.
- `nova-thay/` – thầy AI (Cloudflare Worker): soạn bài, lọc, chấm, nhận người góp AI, bảng vinh danh.

## Chạy thử trên máy tính
```bash
cd nova && npm test                 # chạy toàn bộ bài thử tự chấm
cd public && python3 -m http.server 8080   # mở http://localhost:8080
cd ../../nova-thay && node test/kiem-thu.mjs   # thử thầy AI (AI giả, không tốn hạn mức)
```
Tự chạy thầy AI riêng: sửa `nova-thay/wrangler.jsonc` (Account ID, KV của bạn), đặt secret `MA_CHAY` và `KHOA_GOP` (32 byte base64) rồi `npx wrangler deploy`; đổi `THAY_URL` trong `nova/public/loi/thay-ai.js`.

## Giấy phép
MIT – xem [LICENSE](LICENSE).
