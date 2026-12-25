# Đề xuất đề tài: TradeLang

Môn học: CSE122 - Phát triển ứng dụng Web cơ bản (BTL-15)
Đề tài: Hệ thống hỗ trợ giảng dạy và học tập môn Ngoại ngữ chuyên ngành kinh tế/thương mại

## 1. Vấn đề
Sinh viên học tiếng Anh thương mại cần nhớ nhiều thuật ngữ (invoice, quotation, L/C...) và biết dùng chúng trong tình huống mua bán thật. Giảng viên khó theo dõi sinh viên nào đang yếu ở chủ đề nào, và phải chấm bài tay mất thời gian.

## 2. Mục tiêu
- Giúp sinh viên học thuật ngữ theo chủ đề và level, có nghĩa tiếng Việt, ví dụ và phiên âm.
- Cho sinh viên luyện hội thoại mua bán và làm kiểm tra để mở level tiếp theo.
- Giúp giảng viên soạn nội dung, giao và chấm bài, xem lớp đang yếu ở đâu.
- Giúp quản trị viên quản lý tài khoản và cấu hình chung.

## 3. Đối tượng sử dụng
| Vai trò | Việc chính |
|---|---|
| Khách | Xem trang chủ, xem thử thuật ngữ và hội thoại mẫu |
| Sinh viên | Học bài, tra thuật ngữ, luyện hội thoại, kiểm tra, nộp bài tập, flashcard |
| Giảng viên | Quản lý glossary, bài học, hội thoại; soạn và chấm bài tập; phân tích lớp |
| Quản trị viên | Quản lý người dùng; cấu hình hệ thống |

## 4. Nội dung học
4 chủ đề: Chào hỏi, Hỏi giá và báo giá, Đàm phán hợp đồng, Thanh toán quốc tế.
Mỗi chủ đề có 3 level (Cơ bản, Trung cấp, Nâng cao), mỗi level 2 bài học. Tổng 24 bài học, 12 hội thoại mẫu.
Học hết bài của level rồi đạt từ 70% bài kiểm tra thì mở level tiếp theo (quản trị viên chỉnh được mức điểm này).

## 5. Chức năng chính
- Sinh viên: tổng quan tiến độ, bài học có chú thích thuật ngữ (bấm để xem nghĩa và phiên âm), tra thuật ngữ có lọc, mô phỏng hội thoại, kiểm tra từ vựng, bài tập có lưu nháp và nộp một lần, flashcard ôn lặp lại ngắt quãng.
- Giảng viên: thêm, sửa, xóa thuật ngữ, bài học, hội thoại; soạn bài tập; chấm điểm và gửi phản hồi; báo cáo mức nắm từ của lớp.
- Quản trị viên: tìm, lọc, khóa, mở khóa, duyệt tài khoản; cấu hình điểm qua level và đóng/mở đăng ký.

## 6. Công nghệ và phạm vi
- HTML, CSS, JavaScript thuần, chạy hoàn toàn trên trình duyệt, không cần cài đặt.
- Dữ liệu mẫu lưu trong `localStorage`; chưa có server và cơ sở dữ liệu thật.
- Giao diện thiết kế trên Canva (bản PC 1440x900 và bản mobile 390x844).
- Quản lý mã nguồn bằng GitHub, nhánh `main` và `dev`.

## 7. Ngoài phạm vi (làm sau nếu còn thời gian)
Máy chủ và cơ sở dữ liệu thật, mã hóa mật khẩu, gửi email xác nhận, tính năng AI.
