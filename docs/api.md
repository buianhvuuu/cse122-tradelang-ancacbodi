# Mock API (js/api.js)

Các trang không đụng tới `localStorage`. Trang sửa `TL.db`, gọi `TL.save()` hoặc `TL.commit(form)`; `js/store.js` so với lần lưu trước rồi gửi các lệnh dưới đây cho `js/api.js`.

| Lệnh | Khi nào | Ví dụ |
|---|---|---|
| `GET` (hàm `TL.api.load`) | mở một trang | hiện Đang tải, xong thì Thành công, Rỗng hoặc Lỗi |
| `POST /<danh sách>` | thêm một mục | `POST /terms`, `POST /submissions` |
| `PUT /<danh sách>/<id>` | sửa một mục | `PUT /submissions/s-12` khi chấm điểm |
| `DELETE /<danh sách>/<id>` | xóa một mục | `DELETE /dialogs/d-3` |
| `PUT /progress/<id sinh viên>` | học bài, làm kiểm tra, ôn thẻ | `PUT /progress/u-an` |
| `PUT /settings` | quản trị viên đổi cấu hình | |

Danh sách: `users`, `topics`, `terms`, `lessons`, `dialogs`, `assignments`, `submissions`, `kudos` (lời khen), `logs`. Lớp học không có danh sách riêng, tên lớp là trường `group` của từng sinh viên.

## Lưu một biểu mẫu
`TL.commit(form)` khóa các nút trong lúc chờ và trả về Promise. Lưu được thì `true`. Không lưu được thì dữ liệu trở về như trước, lỗi hiện trong biểu mẫu, chữ đang nhập còn nguyên để bấm lại.

## Thử tình huống mạng
Thêm vào địa chỉ trang: `?slow=1` (chờ 1 giây), `?fail=load` (không tải được), `?fail=save` (không lưu được).

## Giới hạn
- "Máy chủ" nằm trong trình duyệt, nên mỗi máy có một bộ dữ liệu riêng, và ai mở DevTools vẫn sửa được.
- Đổi sang máy chủ thật: viết lại `peek`, `load`, `send` trong `js/api.js` bằng `fetch`. Đăng nhập và chấm điểm khi đó phải chuyển lên máy chủ.
