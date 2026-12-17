# Ăn gì ta?

Web app chọn món và ghi nhật ký calo, dùng trên điện thoại. HTML, CSS, JS thuần, không cần cài gì.

- Chạy: mở `index.html`.
- Test: `node test.js`
- Cập nhật số liệu thực phẩm: sửa file trong `sources/` và danh sách `CHON` trong `trich-so-lieu.js`, rồi chạy `node trich-so-lieu.js`.

| File | Việc |
|---|---|
| `index.html` | Giao diện |
| `data.js` | Thực phẩm (tự sinh), cách nấu, món ăn |
| `calc.js` | Tính toán |
| `sources/` | Số liệu gốc: Viện Dinh dưỡng (viendinhduong.vn), USDA SR Legacy |

## Danh sách quay

- Món nấu có công thức: thêm dòng vào `MON` trong `data.js`.
- Món ăn ngoài tính theo phần: lấy tự động từ bảng của Viện. Xếp nhóm bằng `LOAI_PHAN`, bỏ món bằng `KHONG_QUAY` trong `calc.js`.

## Ghi món đã ăn

- Gõ cả bữa: `200gr sữa chua, 100gr táo`. Đặt tên luôn: `sữa chua táo = 200gr sữa chua, 100gr táo`. Lần sau gõ `sữa chua táo`.
- Kho tra cứu gồm toàn bộ bảng nguyên liệu và món ăn của Viện Dinh dưỡng. Tên miền Bắc được đổi sang miền Nam bằng bảng `DOI` trong `trich-so-lieu.js`.

## Hình trong lịch

- Chọn hình là lưu ngay vào ngày đang ghi, không cần key AI. Xem lại ở Lịch, bấm vào ngày.
- Hình nằm trong IndexedDB `quay-mon-hinh` của trình duyệt, không gửi lên GitHub.

## Phân tích calo từ hình

- Mở trên claude.ai: dùng Claude.
- Mở ở nơi khác (GitHub Pages): bấm nút +, chọn "Bật chụp hình tính calo", dán key Gemini. Key chỉ lưu trong trình duyệt của máy đó. **Không đưa key vào repo.**
- Máy khác: bấm "Copy link cài sẵn cho máy khác" rồi gửi riêng link đó. Link chứa key nên không đăng công khai.
- Đổi model: hằng số `GEMINI` trong `index.html`.

Lượng dầu, gram từng món và khẩu phần là ước lượng.
