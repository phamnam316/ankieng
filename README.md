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

## Phân tích calo từ hình

- Mở app trên claude.ai: dùng Claude, không cần cài gì.
- Mở ở nơi khác (GitHub Pages): gọi `may-chu/angi/phan-tich.php`, file này giữ key Gemini trên hosting PHP. **Không đưa key vào repo.**
  1. Chép thư mục `may-chu/angi` vào thư mục web của hosting (địa chỉ trong `MAY_CHU` ở `index.html`).
  2. Mở `https://<tên miền>/angi/cai-dat.php`, dán key Gemini, bấm Lưu. Trang tự khóa sau khi lưu.
  3. Đổi key: xóa `angi/du-lieu/cau-hinh.php` trên hosting rồi làm lại bước 2.
- Giới hạn lượt, model và trang được gọi nằm ở đầu `phan-tich.php`.

Lượng dầu, gram từng món và khẩu phần là ước lượng.
