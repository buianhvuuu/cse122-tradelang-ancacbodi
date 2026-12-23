/* Trang chủ cho khách. Khung trang viết sẵn trong pages/index.html,
   file này chỉ điền số chủ đề và link "Vào trang của bạn" khi đã đăng nhập. */
TL.page({
  isEmpty: function () { return TL.db.topics.length === 0; },
  render: function (user) {
    document.getElementById('topic-count').textContent = TL.db.topics.length;
    if (user.role) document.getElementById('go-home').href = TL.home(user.role);
  }
});
