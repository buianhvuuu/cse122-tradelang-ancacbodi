/* Khách xem thử một đoạn hội thoại mẫu (chỉ đọc) */
TL.boot(function (main) {
  var d = TL.dialog('d-1') || TL.db.dialogs[0];
  var shown = d.turns.slice(0, 4).map(function (t) {
    var me = t.r === 'B';
    return '<div class="bubble-row' + (me ? ' me' : '') + '"><span class="who-l">' + (me ? 'Người mua' : 'Người bán') + '</span>' +
      '<div class="bubble">' + TL.esc(t.en) + '<span class="vi">' + TL.esc(t.vi) + '</span></div></div>';
  }).join('');
  main.innerHTML = TL.head('Xem thử hội thoại', 'Một đoạn hội thoại mẫu về chủ đề ' + TL.topic(d.topic).name + '. Khách chỉ đọc, chưa thể luyện tập.') +
    '<div class="card"><div class="chat">' + shown + '</div>' +
    '<div class="lockrow mt"><span aria-hidden="true">▣</span> Đăng nhập để chọn câu trả lời và luyện hết cuộc hội thoại.</div></div>' +
    '<div class="card mt"><div class="card-head" style="margin:0"><div><h2>Muốn luyện hội thoại?</h2>' +
    '<p class="muted mt-s">Đăng ký tài khoản miễn phí để trả lời, nhận gợi ý và theo dõi tiến độ.</p></div>' +
    '<div class="row"><a class="btn primary" href="register.html">Đăng ký miễn phí</a><a class="btn" href="login.html">Đăng nhập</a></div></div></div>';
});
