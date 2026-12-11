/* Quản trị viên: Tổng quan hệ thống (Canva PC trang 17, mobile trang 40)
   Có đủ 4 trạng thái: đang tải, rỗng, lỗi, thành công. */
TL.boot(function (main) {
  var kinds = { active: 'ok', pending: 'warn', locked: 'bad' };

  // Biểu tượng nhỏ trong thẻ số liệu (SVG nét, màu lấy theo lớp tone-...)
  var ICONS = {
    users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg>',
    student: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>',
    teacher: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.5"/><path d="M5 20c0-4 3-7 7-7s7 3 7 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };
  function stat(icon, tone, label, value, sub, valueTone) {
    return '<div class="card stat stat-ico"><span class="stat-icon tone-' + tone + '">' + ICONS[icon] + '</span>' +
      '<div><div class="label">' + label + '</div><div class="value' + (valueTone ? ' tone-' + valueTone : '') + '">' + value + '</div><div class="sub">' + sub + '</div></div></div>';
  }

  main.innerHTML = TL.head('Tổng quan hệ thống', 'Số liệu chung về người dùng, vai trò và trạng thái hệ thống.') + '<div id="box"></div>';
  var box = document.getElementById('box');

  // Đang tải: 4 thẻ số liệu + bảng + phân bổ dạng khung xương
  var statSkel = '<div class="card stat skel-card"><div class="skel skel-short"></div><div class="skel skel-big"></div><div class="skel skel-short"></div></div>';
  var skeleton = '<p class="sr" role="status">Đang tải số liệu tổng quan…</p>' +
    '<div class="grid g4">' + statSkel + statSkel + statSkel + statSkel + '</div>' +
    '<div class="split mt"><div class="card">' + TL.skelLines(6) + '</div><div class="card">' + TL.skelLines(4) + '</div></div>' +
    '<p class="muted text-center mt">Đang tải số liệu tổng quan…</p>';

  // Rỗng: hệ thống mới, chưa có sinh viên hay giảng viên nào
  var empty = '<div class="card">' + TL.stateBox('○', 'Chưa có người dùng nào', 'Hệ thống chưa có tài khoản sinh viên hoặc giảng viên. Thêm người dùng đầu tiên để bắt đầu.',
    '<a class="btn primary" href="users.html">+ Thêm người dùng</a>', 'info') + '</div>';

  // Lỗi: không đọc được dữ liệu
  var error = '<div class="card">' + TL.stateBox('!', 'Không thể tải số liệu tổng quan', 'Đã có lỗi khi kết nối tới máy chủ. Vui lòng thử lại.',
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
    var recentUsers = us.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).slice(0, 5);

    // Máy tính: bảng 4 cột
    var rows = recentUsers.map(function (u) {
      return '<tr><td><strong>' + TL.esc(u.name) + '</strong></td><td>' + TL.roleLabel(u.role) + '</td><td>' + TL.fmtDate(u.created) + '</td><td>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</td></tr>';
    }).join('');
    // Điện thoại: danh sách gọn (tên, vai trò · ngày, nhãn trạng thái) theo mockup trang 40
    var items = recentUsers.map(function (u) {
      return '<li class="m-item"><div class="cell-user"><strong>' + TL.esc(u.name) + '</strong><small>' + TL.roleLabel(u.role) + ' · ' + TL.fmtDate(u.created) + '</small></div>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</li>';
    }).join('');
    // Phân bổ vai trò: nhãn và số ở trên, thanh ở dưới
    var dist = [['Sinh viên', stu], ['Giảng viên', tea], ['Quản trị viên', adm]].map(function (r) {
      return '<div class="dist-row"><div class="dist-top"><span>' + r[0] + '</span><strong>' + r[1] + '</strong></div>' + TL.bar(r[1] / us.length * 100) + '</div>';
    }).join('');

    box.innerHTML = '<div class="grid g4">' +
      stat('users', 'blue', 'Tổng người dùng', us.length, 'Tất cả vai trò') +
      stat('student', 'green', 'Sinh viên', stu, 'Tổng số sinh viên', 'primary') +
      stat('teacher', 'purple', 'Giảng viên', tea, 'Tổng số giảng viên', 'primary') +
      stat('lock', 'red', 'Tài khoản bị khóa', locked, 'Cần xem lại', 'danger') + '</div>' +
      '<div class="split mt"><div class="card"><div class="card-head"><h2>Tài khoản đăng ký gần đây</h2><a class="btn sm" href="users.html">Xem tất cả</a></div>' +
      '<div class="table-wrap desk-only"><table class="t"><thead><tr><th>Họ tên</th><th>Vai trò</th><th>Ngày đăng ký</th><th>Trạng thái</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<ul class="m-list mob-only">' + items + '</ul></div>' +
      '<div class="card"><h2>Phân bổ vai trò</h2><div class="mt-s">' + dist + '</div><p class="muted small mt">Tổng: ' + us.length + ' người dùng</p></div></div>';
  }

  TL.adminLoad({ box: box, skeleton: skeleton, isEmpty: isEmpty, empty: empty, error: error, render: render });
});
