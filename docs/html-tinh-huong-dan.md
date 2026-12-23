# Hướng dẫn chuyển một màn sang kiểu "HTML tĩnh"

Tất cả 22 trang (Khách, Sinh viên, Giảng viên, Quản trị viên) đều viết theo cách này. Làm màn mới thì theo các bước dưới đây.

## Ý tưởng
- **Trước:** file `.html` gần như trống, JavaScript ghép cả giao diện bằng chuỗi `'<div>' + ... + '</div>'`.
- **Sau:** toàn bộ khung giao diện viết sẵn trong file `.html` bằng thẻ ngữ nghĩa (`header`, `nav`, `aside`, `main`, `section`, `article`, `table`, `form`, `label`, `dialog`). JavaScript chỉ đổ dữ liệu vào.

Lợi ích: mở file HTML ra là thấy cấu trúc trang, dễ giảng giải khi quay video, dễ sửa nhanh khi bảo vệ.

## Các bước cho một màn
1. Copy khung trang từ `pages/teacher/overview.html` (phần `<header class="topbar">`, `<aside class="sidebar">`, `<main id="main">`). Sửa `data-area` trong `<body>` thành `student`, `admin` hoặc `guest`, và sửa menu trái cho đúng vai trò.
2. Trong `<main>` viết 4 khối trạng thái:
   ```html
   <section data-state="loading">...khung xương .skel...</section>
   <section data-state="empty" hidden>...</section>
   <section data-state="error" hidden>... <button data-retry>Thử lại</button></section>
   <div data-state="success" hidden>...nội dung thật...</div>
   ```
3. Những phần lặp lại (dòng bảng, thẻ, mục danh sách) viết thành `<template id="tpl-...">`, ô cần điền chữ gắn `data-f="ten-truong"`.
4. File JS của màn gọi:
   ```js
   TL.page({
     isEmpty: function () { return TL.db.terms.length === 0; },
     render: function () {
       document.getElementById('st-total').textContent = TL.db.terms.length;
       var rows = TL.db.terms.map(function (t) { return TL.fromTemplate('tpl-row', { en: t.en, vi: t.vi }); });
       TL.fillList(document.getElementById('body'), rows);
     }
   });
   ```
5. Thứ tự nạp script: `data.js`, `store.js`, `ui.js`, `page.js`, rồi file JS của màn.
6. Hộp thoại: viết `<dialog class="modal">` có `<form>` sẵn trong HTML, mở bằng `TL.openDialog('id')`, nút `data-close` để đóng, báo lỗi bằng `TL.dialogError(dialog, 'nội dung')`.
7. Bảng trên điện thoại hiện dạng thẻ: thêm class `t-cards` cho `<table>` và `data-label="Tên cột"` cho từng `<td>`.

## Hàm có sẵn trong `js/page.js`
| Hàm | Làm gì |
|---|---|
| `TL.page({ isEmpty, render })` | Kiểm tra đăng nhập, gắn menu, chạy 4 trạng thái (đọc `?state=`) |
| `TL.showState('success')` | Hiện 1 khối trạng thái, ẩn 3 khối còn lại |
| `TL.fromTemplate(id, data)` | Nhân bản `<template>`, điền chữ vào ô `data-f` (dùng `textContent`, không bị chèn mã) |
| `TL.fillList(box, nodes)` | Thay toàn bộ nội dung của `box` bằng danh sách phần tử mới |
| `TL.setBar(bar, pct, kind)` | Đặt độ dài thanh tiến độ |
| `TL.setBadge(el, text, kind)` | Đổi chữ và màu nhãn |
| `TL.confirmDiscard(dirty)` / `TL.warnUnsaved(fn)` | Hỏi trước khi bỏ dữ liệu đang nhập dở (chuyển mục trong trang / đóng tab) |
| `TL.openDialog(id)` / `TL.dialogError(dlg, msg)` | Mở hộp thoại, hiện lỗi kiểm tra dữ liệu |
