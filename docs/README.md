# TradeLang - bản dùng thử (HTML + CSS + JavaScript thuần)

Mở file `index.html` ở thư mục gốc của repo bằng Chrome (bấm đúp là chạy, không cần cài gì, không cần server).

## Tài khoản mẫu (mật khẩu `123456`)
| Vai trò | Email |
|---|---|
| Sinh viên | an.nv@example.com |
| Giảng viên | trong.nd@example.com |
| Quản trị viên | admin@tradelang.com |

Ở trang đăng nhập có sẵn 3 nút điền nhanh các tài khoản trên.

## Dữ liệu lưu ở đâu?
Toàn bộ dữ liệu (người dùng, bài học, điểm...) lưu trong `localStorage` của trình duyệt, không có server.
Thêm / sửa / xóa đều giữ lại sau khi tải lại trang. Ngày trong dữ liệu mẫu (hạn nộp, ngày nộp, ngày đăng ký) tự dời theo ngày mở web lần đầu, nên lúc nào cũng có bài sắp đến hạn. Muốn về dữ liệu ban đầu (hoặc để nhận ngày mới): trang Đăng nhập, bấm "Đặt lại dữ liệu mẫu".
Mật khẩu để dạng chữ thường trong localStorage vì đây chỉ là bản demo giao diện, không dùng cho hệ thống thật.

## Cấu trúc thư mục
```
index.html                 trang chuyển sang pages/index.html (để mở demo từ thư mục gốc)
pages/index.html, pages/guest-terms.html, pages/guest-dialog.html   Khách
pages/login.html, pages/register.html                                Đăng nhập, đăng ký
pages/student/   overview, lessons, lesson, terms, dialog, quiz, assignments, assignment, flashcards
pages/teacher/   overview, glossary (3 tab), theory, assignments, analytics
pages/admin/     overview, users, settings
css/style.css       màu, font và giao diện chung (không viết CSS inline trong HTML/JS)
css/responsive.css  phần responsive (tablet, mobile), nạp sau style.css
js/data.js     dữ liệu mẫu ban đầu
js/store.js    đọc/ghi localStorage + các hàm tính (mở level, điểm, tiến độ)
js/ui.js       hàm dùng chung (hộp xác nhận, thông báo, phân trang, phiên âm)
js/page.js     kiểm tra đăng nhập, menu, 4 trạng thái (mọi trang đều dùng)
js/pages/*.js  mỗi trang một file, tên khớp tên trang
```

## Luồng chính nên thử
- Sinh viên: Tổng quan -> Bài học -> đọc bài (bấm vào chữ vàng) -> Kiểm tra từ vựng (đạt từ 50% thì mở level sau) -> Hội thoại -> Bài tập (tự lưu nháp, nộp).
- Giảng viên: Glossary & hội thoại (thêm / sửa / xóa) -> Quản lý lý thuyết (chú thích thuật ngữ) -> Soạn & chấm bài tập (sinh viên vừa nộp sẽ hiện trong danh sách chấm; lưu điểm xong tự mở bài chờ kế tiếp).
- Quản trị viên: Người dùng (tìm, lọc, khóa, duyệt giảng viên, đặt lại mật khẩu) -> Cấu hình hệ thống (đổi điểm qua level, đóng đăng ký).

## Số liệu mẫu khác mockup
Bộ dữ liệu có 72 thuật ngữ, 24 bài học, 12 hội thoại, 8 bài tập (mockup ghi 240 thuật ngữ cho đỡ phải gõ). Các con số trên màn hình đều tính từ dữ liệu thật, trừ trang "Phân tích lớp" và "Tiến độ lớp theo chủ đề" là số liệu mẫu cố định.

## Phiên âm IPA
Bấm vào chữ nền vàng trong bài học để mở popup nghĩa + phiên âm IPA. Bảng IPA mặc định nằm ở `TL.IPA` (js/data.js); giảng viên có thể ghi đè bằng ô "Phiên âm IPA" ở màn Glossary.

## Flashcard (sinh viên)
Menu "Flashcard": chọn chủ đề / level / kiểu học (cần ôn, chưa vững, tất cả). Mặc định là gõ từ tiếng Anh theo nghĩa tiếng Việt rồi nhấn Enter để kiểm tra (có thể đổi sang kiểu lật thẻ ở mục "Cách học"), sau đó chọn 1 trong 4 mức nhớ (Quên, Nhớ một phần, Nhớ nhưng khó, Nhớ dễ dàng); mỗi nút hiện sẵn thời gian sẽ ôn lại thẻ. Phím tắt: Space lật thẻ, 1-4 chấm điểm. Thuật toán lặp lại ngắt quãng nằm ở `TL.fc` (js/store.js), tiến độ thẻ lưu trong localStorage (progress.cards).
