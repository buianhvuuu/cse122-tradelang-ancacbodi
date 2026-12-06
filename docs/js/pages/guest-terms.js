/* Khách xem thử vài thuật ngữ mẫu, phần còn lại bị khóa */
TL.boot(function (main) {
  var open = ['invoice', 'quotation', 'shipment'].map(TL.term).filter(Boolean);
  var cards = open.map(function (t) {
    return '<div class="card term-card"><div class="en">' + TL.esc(t.en) + '</div><div>' + TL.ipaHtml(t.en) + '</div><div>' + TL.esc(t.vi) + '</div><div class="ex">' + TL.esc(t.ex) + '</div></div>';
  }).join('');
  var locks = [1, 2, 3].map(function () {
    return '<div class="lock-card"><span aria-hidden="true">▣</span> Đăng nhập để xem thuật ngữ này</div>';
  }).join('');
  main.innerHTML = TL.head('Xem thử thuật ngữ', 'Khách chỉ được xem một vài thuật ngữ mẫu.') +
    '<div class="grid g3">' + cards + '</div><div class="grid g3 mt">' + locks + '</div>' +
    '<div class="card mt"><div class="card-head" style="margin:0"><div><h2>Muốn xem đủ ' + TL.db.terms.length + ' thuật ngữ?</h2>' +
    '<p class="muted mt-s">Đăng ký tài khoản miễn phí để tra cứu, lọc theo chủ đề và làm bài kiểm tra.</p></div>' +
    '<div class="row"><a class="btn primary" href="register.html">Đăng ký miễn phí</a><a class="btn" href="login.html">Đăng nhập</a></div></div></div>';
});
