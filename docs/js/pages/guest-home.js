/* Trang chủ cho khách (chưa đăng nhập) */
TL.boot(function (main, user) {
  var n = TL.db.topics.length;
  var cta = user
    ? '<a class="btn primary" href="' + TL.home(user.role) + '">Vào trang của bạn</a>'
    : '<a class="btn primary" href="register.html">Đăng ký miễn phí</a><a class="btn" href="guest-terms.html">Xem không cần đăng nhập</a>';
  var features = [
    ['▤', 'Thuật ngữ thương mại', 'Tra cứu từ vựng theo chủ đề và level, có nghĩa tiếng Việt và câu ví dụ.'],
    ['□', 'Mô phỏng hội thoại', 'Luyện trả lời các tình huống mua bán như hỏi giá, báo giá, đàm phán.'],
    ['✓', 'Kiểm tra và bài tập', 'Làm bài kiểm tra từng level để mở level tiếp theo, nộp bài tập cho giảng viên chấm.']
  ].map(function (f) {
    return '<div class="card feature"><div class="icon" aria-hidden="true">' + f[0] + '</div><h3>' + f[1] + '</h3><p class="muted mt-s">' + f[2] + '</p></div>';
  }).join('');
  main.innerHTML =
    '<section class="hero"><span class="badge info">Dành cho sinh viên học tiếng Anh thương mại</span>' +
    '<h1>Học tiếng Anh thương mại theo từng tình huống thực tế</h1>' +
    '<p class="muted">Học theo ' + n + ' chủ đề, mỗi chủ đề 3 level từ Cơ bản đến Nâng cao. Tra thuật ngữ, luyện hội thoại và làm kiểm tra ngay trên trình duyệt.</p>' +
    '<div class="row">' + cta + '</div></section>' +
    '<div class="grid g3 mt">' + features + '</div>' +
    '<div class="grid g2 mt">' +
    '<a class="card" style="text-decoration:none;color:inherit" href="guest-terms.html"><h3>Xem thử thuật ngữ</h3><p class="muted mt-s">Đọc vài thuật ngữ mẫu của hệ thống.</p></a>' +
    '<a class="card" style="text-decoration:none;color:inherit" href="guest-dialog.html"><h3>Xem thử hội thoại</h3><p class="muted mt-s">Xem một đoạn hội thoại mẫu.</p></a></div>';
});
