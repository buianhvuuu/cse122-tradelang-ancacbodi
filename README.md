# TradeLang

Hệ thống hỗ trợ giảng dạy và học tập môn Ngoại ngữ chuyên ngành kinh tế/thương mại (tiếng Anh thương mại).

Bài tập lớn BTL-15, môn CSE122 - Phát triển ứng dụng Web cơ bản.

## Liên kết nhanh
- Thiết kế Canva (45 trang: 22 PC, 23 mobile): https://www.canva.com/design/DAHb5nH_Dps/3aBsNhRv_cvwFh5qqYRRVQ/view
- Bản chạy thử (GitHub Pages, deploy từ fork của Trọng): https://trongngdinh-cpu.github.io/cse122-tradelang-ancacbodi/
- Danh sách màn hình theo vai trò và người phụ trách: [docs/screen-list.md](docs/screen-list.md)
- Đề xuất đề tài: [docs/project-proposal.md](docs/project-proposal.md)
- Phân công nhóm: [docs/team-assignment.md](docs/team-assignment.md)

## Nhóm thực hiện
| Thành viên | GitHub | Phụ trách |
|---|---|---|
| Vũ | buianhvuuu | Khách, Sinh viên |
| Nguyễn Tiến Dũng | dungnt200907-rgb | Quản trị viên |
| Nguyễn Đình Trọng | trongngdinh-cpu | Giảng viên |

## Hệ thống làm gì
Có 3 vai trò đăng nhập (Sinh viên, Giảng viên, Quản trị viên) và khách chưa đăng nhập.
- Khách: xem trang chủ, xem thử vài thuật ngữ và một đoạn hội thoại mẫu.
- Sinh viên: học theo 4 chủ đề, mỗi chủ đề 3 level; tra thuật ngữ, luyện hội thoại, làm kiểm tra từ vựng (đạt từ 50% thì mở level sau), làm bài tập, ôn bằng flashcard.
- Giảng viên: quản lý glossary, bài học, hội thoại; soạn và chấm bài tập; xem phân tích lớp.
- Quản trị viên: quản lý người dùng, cấu hình hệ thống.

## Công nghệ
HTML, CSS và JavaScript thuần. Không có server: dữ liệu mẫu lưu trong `localStorage` của trình duyệt.

## Chạy thử
Mở file `index.html` (ở thư mục gốc, tự chuyển sang `pages/index.html`) bằng Chrome (bấm đúp là chạy, không cần cài gì).

Tài khoản mẫu (mật khẩu `123456`):
| Vai trò | Email |
|---|---|
| Sinh viên | an.nv@example.com |
| Giảng viên | trong.nd@example.com |
| Quản trị viên | admin@tradelang.com |

Trang Đăng nhập có sẵn 3 nút, bấm một lần là vào luôn đúng vai. Chi tiết cấu trúc thư mục và các luồng thử nằm trong [docs/README.md](docs/README.md).

## Nhánh làm việc
- `main`: bản ổn định, dùng để nộp và deploy.
- `dev`: nhánh làm việc chung; sửa xong mở pull request vào `main`.
