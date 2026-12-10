# Phân công nhóm

Nhóm 3 thành viên. Mỗi người phụ trách trọn một nhóm màn hình, từ thiết kế Canva đến giao diện chạy được.

| Thành viên | GitHub | Phụ trách | Số màn hình (mockup PC) |
|---|---|---|---|
| Vũ | buianhvuuu | Khách, Sinh viên | 3 + 6 |
| Nguyễn Tiến Dũng | dungnt200907-rgb | Quản trị viên | 3 màn + 3 trạng thái (đang tải, rỗng, lỗi) |
| Nguyễn Đình Trọng | trongngdinh-cpu | Giảng viên | 7 |

Danh sách màn hình chi tiết (trang Canva, file HTML) nằm ở [screen-list.md](screen-list.md).

## Việc chung
- Thống nhất thiết kế: bản PC khung 1440x900, bản mobile khung 390x844. Màu và font chung nằm ở đầu file `css/style.css`; phần responsive nằm ở `css/responsive.css`.
- Số liệu và nhãn trên màn hình theo mockup Giảng viên; ai khác thì sửa lại cho khớp.
- Dữ liệu mẫu và hàm dùng chung ở `js/data.js`, `js/store.js`, `js/ui.js`; sửa file chung phải báo cả nhóm.

## Quy tắc làm việc trên GitHub
- Không commit thẳng vào `main`. Làm trên `dev` hoặc nhánh riêng, xong mở pull request vào `main`.
- Một pull request nên nhỏ, mô tả rõ làm màn hình nào.
- Người khác xem qua rồi mới merge.

## Việc của từng người
**Vũ - Khách và Sinh viên**
- Trang chủ, xem thử thuật ngữ, xem thử hội thoại.
- Tổng quan, bài học, thuật ngữ, hội thoại, kiểm tra từ vựng, bài tập (sinh viên).

**Dũng - Quản trị viên**
- Tổng quan hệ thống, quản lý người dùng, cấu hình hệ thống.
- Các trạng thái của trang người dùng: đang tải, danh sách rỗng, lỗi.

**Trọng - Giảng viên**
- Tổng quan lớp học, quản lý lý thuyết, glossary, hội thoại và bài học, soạn và chấm bài tập, phân tích lớp.
- Phần mở rộng: flashcard và phiên âm IPA cho sinh viên.
