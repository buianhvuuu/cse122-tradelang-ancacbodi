/* Trang chủ cho khách. Khung trang viết sẵn trong pages/index.html,
   file này chỉ điền số chủ đề và link "Vào trang của bạn" khi đã đăng nhập. */
TL.page({
  isEmpty: function () { return TL.db.topics.length === 0; },
  render: function (user) {
    document.getElementById('topic-count').textContent = TL.db.topics.length;
    var letter = document.getElementById('letter');
    var notes = TL.db.terms.filter(function (t) { return TL.hasWord(letter.textContent, t.en); })
      .map(function (t) { return { term: t.en, note: t.vi }; });
    letter.innerHTML = TL.annotate(letter.textContent, notes); // TL.annotate tự escape chữ, chỉ thêm thẻ <mark>
    if (user.role) document.getElementById('go-home').href = TL.home(user.role);
  }
});
