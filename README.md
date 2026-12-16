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

Phân tích calo từ hình chỉ chạy khi mở app dạng artifact trên claude.ai. Chạy ở nơi khác thì vẫn ghi được món theo số phần hoặc gram, app tự tính kcal.

Lượng dầu, gram từng món và khẩu phần là ước lượng.
