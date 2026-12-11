/* Quản trị viên: Tổng quan hệ thống (Canva PC trang 17, mobile trang 40)
   Có đủ 4 trạng thái: đang tải, rỗng, lỗi, thành công. */
TL.boot(function (main) {
  var kinds = { active: 'ok', pending: 'warn', locked: 'bad' };

  main.innerHTML = TL.head('Tổng quan hệ thống', 'Số liệu chung về người dùng, vai trò và trạng thái hệ thống.') + '<div id="box"></div>';
  var box = document.getElementById('box');

  // Đang tải: 4 thẻ số liệu + bảng + phân bổ dạng khung xương
  var statSkel = '<div class="card stat skel-card"><div class="skel skel-short"></div><div class="skel skel-big"></div><div class="skel skel-short"></div></div>';
  var skeleton = '<p class="sr" role="status">Đang tải số liệu tổng quan…</p>' +
    '<div class="grid g4">' + statSkel + statSkel + statSkel + statSkel + '</div>' +
    '<div class="split mt"><div class="card">' + TL.skelLines(6) + '</div><div class="card">' + TL.skelLines(4) + '</div></div>' +
    '<p class="muted text-center mt">Đang tải số liệu tổng quan…</p>';

  // Rỗng: hệ thống mới, chưa có sinh viên hay giảng viên nào
  var empty = '<div class="card">' + TL.stateBox('∅', 'Chưa có người dùng nào', 'Hệ thống chưa có tài khoản sinh viên hoặc giảng viên. Thêm người dùng đầu tiên để bắt đầu.',
    '<a class="btn primary" href="users.html">+ Thêm người dùng</a>') + '</div>';

  // Lỗi: không đọc được dữ liệu
  var error = '<div class="card">' + TL.stateBox('!', 'Không thể tải số liệu tổng quan', 'Đã có lỗi khi đọc dữ liệu của trình duyệt. Vui lòng thử lại.',
    '<button class="btn primary" id="retry">Thử lại</button>', 'bad') + '</div>';

  function isEmpty() {
    return !TL.db.users.some(function (u) { return u.role !== 'admin'; });
  }

  // Thành công: số liệu thật
  function render() {
    var us = TL.db.users;
    var count = function (f) { return us.filter(f).length; };
    var stu = count(function (u) { return u.role === 'student'; });
    var tea = count(function (u) { return u.role === 'teacher'; });
    var adm = count(function (u) { return u.role === 'admin'; });
    var locked = count(function (u) { return u.status === 'locked'; });
    var recent = us.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).slice(0, 5).map(function (u) {
      return '<tr><td><strong>' + TL.esc(u.name) + '</strong></td><td>' + TL.roleLabel(u.role) + '</td><td>' + TL.fmtDate(u.created) + '</td><td>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</td></tr>';
    }).join('');
    var dist = [['Sinh viên', stu], ['Giảng viên', tea], ['Quản trị viên', adm]].map(function (r) {
      return '<div class="hbar hbar-wide"><span>' + r[0] + '</span>' + TL.bar(r[1] / us.length * 100) + '<span class="v">' + r[1] + '</span></div>';
    }).join('');
    box.innerHTML = '<div class="grid g4">' +
      '<div class="card stat"><div class="label">Tổng người dùng</div><div class="value">' + us.length + '</div><div class="sub">Tất cả vai trò</div></div>' +
      '<div class="card stat"><div class="label">Sinh viên</div><div class="value">' + stu + '</div><div class="sub">Tổng số sinh viên</div></div>' +
      '<div class="card stat"><div class="label">Giảng viên</div><div class="value">' + tea + '</div><div class="sub">Tổng số giảng viên</div></div>' +
      '<div class="card stat"><div class="label">Tài khoản bị khóa</div><div class="value">' + locked + '</div><div class="sub">Cần xem lại</div></div></div>' +
      '<div class="split mt"><div class="card"><div class="card-head"><h2>Tài khoản đăng ký gần đây</h2><a class="link" href="users.html">Xem tất cả</a></div><div class="table-wrap"><table class="t"><thead><tr><th>Họ tên</th><th>Vai trò</th><th>Ngày đăng ký</th><th>Trạng thái</th></tr></thead><tbody>' + recent + '</tbody></table></div></div>' +
      '<div class="card"><h2>Phân bổ vai trò</h2><div class="mt-s">' + dist + '</div><p class="muted mt-s">Tổng: ' + us.length + ' người dùng</p></div></div>';
  }

  TL.adminLoad({ box: box, skeleton: skeleton, isEmpty: isEmpty, empty: empty, error: error, render: render });
});
