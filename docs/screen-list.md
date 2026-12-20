# Danh sách màn hình theo vai trò

Thiết kế Canva (chỉ xem): https://www.canva.com/design/DAHb5nH_Dps/3aBsNhRv_cvwFh5qqYRRVQ/view
File Canva có 45 trang: trang 1-22 là bản PC (1440x900), trang 23-45 là bản mobile (390x844).

Đường dẫn file HTML tính từ thư mục `pages/`.

## Khách - phụ trách: Vũ
| STT | Màn hình | Canva PC | Canva mobile | File HTML |
|---|---|---|---|---|
| 1 | Trang chủ | 1 | 23 | `index.html` |
| 2 | Xem thử thuật ngữ | 2 | 24 | `guest-terms.html` |
| 3 | Xem thử hội thoại | 3 | 25 | `guest-dialog.html` |
| 4 | Đăng nhập | - | - | `login.html` |
| 5 | Đăng ký | - | - | `register.html` |

Đăng nhập và đăng ký chưa có trang riêng trong Canva; giao diện làm theo phong cách chung.

## Sinh viên - phụ trách: Vũ
| STT | Màn hình | Canva PC | Canva mobile | File HTML |
|---|---|---|---|---|
| 1 | Tổng quan | 4 | 26 | `student/overview.html` |
| 2 | Bài học (lộ trình chủ đề, level) | 5 | 27 | `student/lessons.html` |
| 3 | Thuật ngữ | 6 | 28 | `student/terms.html` |
| 4 | Hội thoại | 7 | 29 | `student/dialog.html` |
| 5 | Kiểm tra từ vựng | 8 | 30 | `student/quiz.html` |
| 6 | Bài tập | 9 | 31 | `student/assignment.html` |
| 7 | Menu điều hướng (mobile) | - | 32 | `student/*` (thanh bên) |
| 8 | Nội dung một bài học | - | - | `student/lesson.html` |
| 9 | Danh sách bài tập | - | - | `student/assignments.html` |
| 10 | Flashcard (làm thêm) | - | - | `student/flashcards.html` |

Các dòng 8-10 chưa vẽ trong Canva, làm thêm để học chạy đủ luồng.

## Giảng viên - phụ trách: Trọng
| STT | Màn hình | Canva PC | Canva mobile | File HTML |
|---|---|---|---|---|
| 1 | Tổng quan lớp học | 10 | 33 | `teacher/overview.html` |
| 2 | Quản lý lý thuyết | 11 | 34 | `teacher/theory.html` |
| 3 | Glossary - tab Thuật ngữ (có hộp sửa thuật ngữ) | 12 | 35 | `teacher/glossary.html` |
| 4 | Soạn và chấm bài tập | 13 | 36 | `teacher/assignments.html` |
| 5 | Phân tích lớp | 14 | 37 | `teacher/analytics.html` |
| 6 | Glossary - tab Hội thoại (có hộp sửa hội thoại) | 15 | 38 | `teacher/glossary.html` |
| 7 | Glossary - tab Bài học (có hộp sửa bài học) | 16 | 39 | `teacher/glossary.html` |

Glossary là một trang có 3 tab nên dòng 3, 6, 7 cùng một file HTML.

Các màn Giảng viên viết theo kiểu **HTML tĩnh**: toàn bộ khung (thanh trên, menu, bảng, biểu mẫu, hộp thoại `<dialog>`, 4 trạng thái) nằm sẵn trong file `.html`; JavaScript chỉ đổ dữ liệu vào các phần tử có `id` và nhân bản các `<template>`. Logic chung (kiểm tra đăng nhập, menu, 4 trạng thái, hộp thoại) ở `js/page.js`.

Mỗi màn có đủ 4 trạng thái, xem riêng bằng tham số `?state=`:

| Trạng thái | Cách xem | Trong HTML |
|---|---|---|
| Thành công | `teacher/overview.html` (không có tham số) | khối `data-state="success"` |
| Đang tải | `teacher/overview.html?state=loading` | khối `data-state="loading"` (khung xương) |
| Rỗng | `teacher/overview.html?state=empty` | khối `data-state="empty"`, có nút hành động tiếp theo |
| Lỗi | `teacher/overview.html?state=error` | khối `data-state="error"`, có nút "Thử lại" |

Thay `overview.html` bằng `theory.html`, `glossary.html`, `assignments.html` hoặc `analytics.html` để xem các màn còn lại.

## Quản trị viên - phụ trách: Dũng
| STT | Màn hình | Canva PC | Canva mobile | File HTML |
|---|---|---|---|---|
| 1 | Tổng quan hệ thống | 17 | 40 | `admin/overview.html` |
| 2 | Người dùng | 18 | 41 | `admin/users.html` |
| 3 | Cấu hình hệ thống | 19 | 42 | `admin/settings.html` |
| 4 | Người dùng - đang tải danh sách | 20 | 43 | `admin/users.html` (trạng thái) |
| 5 | Người dùng - không có kết quả | 21 | 44 | `admin/users.html` (trạng thái) |
| 6 | Người dùng - lỗi tải danh sách | 22 | 45 | `admin/users.html` (trạng thái) |

Mỗi màn Quản trị viên có đủ 4 trạng thái. Xem riêng từng trạng thái bằng tham số `?state=` trên địa chỉ trang:

| Trạng thái | Cách xem | Ghi chú |
|---|---|---|
| Thành công | `admin/overview.html` (không có tham số) | Dữ liệu thật từ `js/data.js` |
| Đang tải | `admin/overview.html?state=loading` | Khung xương (skeleton), giữ nguyên để xem |
| Rỗng | `admin/overview.html?state=empty` | Có nút hành động tiếp theo |
| Lỗi | `admin/overview.html?state=error` | Có nút "Thử lại" |

Thay `overview.html` bằng `users.html` hoặc `settings.html` để xem 3 màn còn lại.

Cả 3 màn viết theo kiểu HTML tĩnh: khung trang và 4 khối `data-state` nằm sẵn trong `pages/admin/*.html`, dòng bảng lặp lại viết bằng `<template>`, hộp thoại dùng `<dialog>`. File `js/pages/admin-*.js` chỉ đổ dữ liệu và gọi `TL.page()` trong `js/page.js` để chạy 4 trạng thái.

## Tổng kết
- Mockup Canva: 22 màn PC và 23 màn mobile.
- Trang HTML chạy được: 22 file (Khách 3, đăng nhập và đăng ký 2, Sinh viên 9, Giảng viên 5, Quản trị viên 3).
