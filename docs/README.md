# TradeLang - bản dùng thử (HTML + CSS + JavaScript thuần)

Mở file `index.html` ở thư mục gốc của repo bằng Chrome (bấm đúp là chạy, không cần cài gì, không cần server).

## Tài khoản mẫu (mật khẩu `123456`)
| Vai trò | Email |
|---|---|
| Sinh viên | an.nv@example.com |
| Giảng viên | trong.nd@example.com |
| Quản trị viên | admin@tradelang.com |

Ở trang đăng nhập có sẵn 3 nút ứng với 3 tài khoản trên, bấm một lần là vào luôn.

## Dữ liệu lưu ở đâu?
Toàn bộ dữ liệu (người dùng, bài học, điểm...) lưu trong `localStorage` của trình duyệt, không có server.
Thêm / sửa / xóa đều giữ lại sau khi tải lại trang. Ngày trong dữ liệu mẫu (hạn nộp, ngày nộp, ngày đăng ký) tự dời theo ngày mở web lần đầu, nên lúc nào cũng có bài sắp đến hạn. Muốn về dữ liệu ban đầu (hoặc để nhận ngày mới): trang Đăng nhập, bấm "Đặt lại dữ liệu mẫu".
Mật khẩu để dạng chữ thường trong localStorage vì đây chỉ là bản demo giao diện, không dùng cho hệ thống thật.

Mở nhiều tab: mỗi tab giữ tài khoản riêng (giảng viên một tab, sinh viên một tab) và khi lưu sẽ gộp với thay đổi của tab kia, không ghi đè mất. Tab đang mở không tự vẽ lại, tải lại trang để thấy dữ liệu mới.
Trình duyệt đã mở bản cũ: bài đọc tự đổi sang bản mới; bấm "Đặt lại dữ liệu mẫu" để có thêm bài làm mẫu và số liệu Phân tích đầy đủ.

## Cách tính một số con số
- Từ đã thuộc: tự đánh dấu, hoặc trả lời đúng từ 2 lần và lần gần nhất đúng, hoặc flashcard đã nhớ. Chỉ đọc bài thì chưa tính.
- Bài học chỉ tính là đã học khi trả lời đúng hết phần "Kiểm tra nhanh" cuối bài.
- Kiểm tra level: phải học hết bài của level đó mới được làm. Mỗi từ hỏi 1 lần, từ Level 2 thêm 4 từ của level cũ. Nộp rồi mới biết đúng sai; chưa đạt thì ôn lại từ sai mới được làm lại. Thoát giữa chừng vẫn tính 1 lượt.
- Chủ đề hoàn thành khi qua cả 3 level và học hết bài.
- Sinh viên cần hỗ trợ (Phân tích lớp): bài tập hoặc kiểm tra dưới 60%, quá hạn từ 2 bài, nghỉ từ 14 ngày, có điểm nhưng chưa học bài nào, làm lại một bài kiểm tra hoặc bỏ dở từ 4 lượt.
- Giới hạn: đáp án và điểm nằm trong trình duyệt nên người biết mở DevTools vẫn xem, sửa được. Muốn chặn thật phải chấm ở máy chủ.
- Đổi điểm đạt ở Cấu hình: level sinh viên đã mở giữ nguyên, mức mới áp dụng cho bài kiểm tra sau đó.
- Từ nắm chắc / hay sai: từ 80% lượt trả lời đúng / từ 40% lượt sai, chỉ xét từ có ít nhất 3 lượt trả lời.

- Chưa đăng nhập mà mở trang của Sinh viên, Giảng viên, Quản trị viên thì về trang Đăng nhập, đăng nhập xong quay lại đúng trang đó. Lúc trình bày: bấm một trong ba nút tài khoản mẫu ở trang Đăng nhập để vào từng vai trò, đổi vai bằng mục "Đổi tài khoản" trong menu tài khoản.
- Phần luyện tập của bài học: bước nào giảng viên chưa soạn thì dùng phần có sẵn hoặc phần máy dựng từ thuật ngữ trong bài; bước không có nội dung thì bỏ qua.

## Cấu trúc thư mục
```
index.html                 trang chuyển sang pages/index.html (để mở demo từ thư mục gốc)
pages/index.html, pages/guest-terms.html, pages/guest-dialog.html   Khách
pages/login.html, pages/register.html                                Đăng nhập, đăng ký
pages/student/   overview, lessons, lesson, terms, dialog, quiz, assignments, assignment, flashcards
                (lesson: học theo 5 bước; bài có dưới 2 thuật ngữ thì chỉ đọc văn bản mẫu)
pages/teacher/   overview, glossary (3 tab), theory, assignments, analytics
pages/admin/     overview, users, settings
css/style.css       màu, font và giao diện chung (không viết CSS inline trong HTML/JS)
css/theme.css       phông chữ, biểu tượng, chuyển động, ô tìm nhanh; nạp sau style.css
css/responsive.css  phần responsive (tablet, mobile), nạp cuối cùng
css/port.css        bộ mặt của web: cảng tàu, quy ước màu, chuyển động (nạp sau cùng)
js/scene.js         vẽ con tàu trang trí (trang chủ, đăng nhập, đăng ký, tổng quan sinh viên)
fonts/              phông Archivo (giấy phép OFL), để sẵn nên không cần mạng
js/data.js     dữ liệu mẫu ban đầu
js/guides.js   ghép nội dung 5 bước của một bài: máy tự dựng, nhóm soạn sẵn, giảng viên soạn (cái sau đè cái trước)
js/guides/*.js nội dung soạn sẵn cho 24 bài, mỗi chủ đề một file
js/replies.js  câu trả lời sai trong trang Hội thoại (cả vai mua và vai bán) và lý do sai
js/grade.js    chấm câu tự viết trong bài 5 bước: dò ý, bắt lỗi chính tả
js/api.js      mock API: tải và lưu dữ liệu, hiện cất trong localStorage (xem docs/api.md)
js/store.js    bản dữ liệu trang đang dùng + các hàm tính (mở level, điểm, tiến độ)
js/csv.js      đọc, ghi file CSV (nhập thuật ngữ, xuất bảng điểm)
js/report.js   tính số liệu cả lớp cho trang Tổng quan và Phân tích lớp của giảng viên
js/ui.js       hàm dùng chung (hộp xác nhận, thông báo, phân trang, phiên âm)
js/page.js     kiểm tra đăng nhập, menu, 4 trạng thái (mọi trang đều dùng)
js/account.js  menu tài khoản: hồ sơ, hướng dẫn, đăng xuất (mọi trang có tên người dùng)
js/search.js   ô tìm nhanh Ctrl + K (các trang cần đăng nhập)
js/pages/*.js  mỗi trang một file, tên khớp tên trang
```

## Tìm kiếm, bộ lọc, phím tắt
- `Ctrl + K` (Mac: `Cmd + K`) mở ô tìm nhanh ở mọi trang sau đăng nhập. Gõ không dấu cũng ra. Sinh viên chỉ thấy nội dung ở level đã mở.
- Bộ lọc ở Thuật ngữ, Glossary và Người dùng nằm trên địa chỉ trang (vd `terms.html?topic=quote&known=0`), nên tải lại hay bấm Quay lại vẫn giữ.
- Kiểm tra từ vựng: phím 1-4 để chọn, Enter để kiểm tra và sang câu. Hội thoại: phím 1-3 và Enter.
- Bài 5 bước cho nghe cả cuộc nói chuyện trước, trả lời xong ý chính mới hiện chữ. Trên máy không đọc được thì hiện chữ luôn.
- Nút loa đọc từ bằng giọng có sẵn của trình duyệt. Máy không có giọng tiếng Anh thì hiện thông báo.

## Thêm biểu tượng, chuyển động
- Biểu tượng: `<span class="ico i-home" aria-hidden="true"></span>`, danh sách `.i-...` ở `css/theme.css`. Màu ăn theo màu chữ.
- Chuyển động: dùng biến `--t-fast`, `--t-mid`, `--ease-out`; chỉ đổi `transform`, `opacity`, màu; đặt trong khối `prefers-reduced-motion: no-preference`.

## Luồng chính nên thử
- Sinh viên: Tổng quan -> Bài học -> đi hết các bước của bài -> Kiểm tra từ vựng (đạt từ 70% thì mở level sau) -> Hội thoại (vai mua rồi đổi sang vai bán) -> Bài tập (tự lưu nháp, nộp).
- Giảng viên: Glossary & hội thoại (thêm / sửa / xóa) -> Quản lý lý thuyết (chú thích thuật ngữ, Soạn phần luyện tập) -> Soạn & chấm bài tập (sinh viên vừa nộp sẽ hiện trong danh sách chấm; lưu điểm xong tự mở bài chờ kế tiếp).
- Lớp học: quản trị viên xếp sinh viên vào lớp. Giảng viên chọn lớp ở đầu trang, số liệu và danh sách bài nộp đổi theo. Mọi giảng viên xem được mọi lớp, vì gán lớp cho từng người thì giảng viên mới vào sẽ thấy trang trống
- Hai bài tự luận giống hệt nhau (không kể hoa thường, dấu câu) thì lúc chấm có cảnh báo. Web không tự trừ điểm, và không bắt được bài đã sửa vài chữ
- Lời khen: mỗi loại một lần một ngày cho một sinh viên, để lời khen còn giá trị
- Tài khoản bị khóa hoặc đổi vai trò khi đang mở trang thì bị đưa ra ngay, trang Đăng nhập báo lý do. Web chưa có server nên chỉ có tác dụng trong cùng trình duyệt. Không khóa hay hạ quyền được quản trị viên cuối cùng đang hoạt động.
- Quản trị viên: Người dùng (tìm, lọc, chọn nhiều người để duyệt hoặc khóa, đặt lại mật khẩu, xem nhật ký thao tác) -> Cấu hình hệ thống (đổi điểm qua level, đóng đăng ký).

## Số liệu mẫu khác mockup
Bộ dữ liệu có 72 thuật ngữ, 25 bài học (24 đã xuất bản, 1 bản nháp để thử luồng soạn bài), 12 hội thoại, 8 bài tập (mockup ghi 240 thuật ngữ cho đỡ phải gõ). Các con số trên màn hình, kể cả trang "Phân tích lớp", đều tính từ dữ liệu đang có: chấm thêm bài hay làm thêm bài kiểm tra thì số đổi theo. Bài nộp, điểm và lượt trả lời ban đầu là dữ liệu mẫu sinh ra trong js/data.js.

## Phiên âm IPA
Bấm vào chữ nền vàng trong bài học để mở popup nghĩa + phiên âm IPA. Bảng IPA mặc định nằm ở `TL.IPA` (js/data.js); giảng viên có thể ghi đè bằng ô "Phiên âm IPA" ở màn Glossary.

## Flashcard (sinh viên)
Mở menu "Flashcard" là thấy ngay số thẻ cần ôn hôm nay; chủ đề, level, kiểu học và số thẻ mới mỗi ngày (mặc định 10) nằm trong "Tùy chọn".
- Thẻ hẹn theo ngày đến hạn từ 0 giờ ngày đó. Ôn sớm mà nhớ thì lịch giữ nguyên.
- Từ khó: quên từ 3 lần, luyện riêng được; nhớ đúng hạn 3 lần liên tiếp thì ra khỏi nhóm.
- Trả lời sai trong bài kiểm tra thì từ đó vào lượt ôn hôm nay.
- Trang Thuật ngữ gắn nhãn mức nhớ: Mới, Đang học, Cần ôn, Đã thuộc, Vững (hẹn ôn từ 21 ngày).

Mặc định là gõ từ tiếng Anh theo nghĩa tiếng Việt rồi nhấn Enter để kiểm tra (có thể đổi sang kiểu lật thẻ ở mục "Cách học"), sau đó chọn 1 trong 4 mức nhớ (Quên, Nhớ một phần, Nhớ nhưng khó, Nhớ dễ dàng); mỗi nút hiện sẵn thời gian sẽ ôn lại thẻ. Phím tắt: Space lật thẻ, 1-4 chấm điểm. Thuật toán lặp lại ngắt quãng nằm ở `TL.fc` (js/store.js), tiến độ thẻ lưu trong localStorage (progress.cards), cách học ở progress.fcSet.
