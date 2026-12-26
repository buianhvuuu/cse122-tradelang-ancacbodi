/* ============================================================
   account.js - Menu tài khoản ở góc trên bên phải: Hồ sơ cá nhân, Hướng dẫn sử dụng, Đổi tài khoản, Đăng xuất.
   Nút mở menu viết sẵn trong HTML (<button class="who" data-act="account">), dùng chung cho 3 vai trò.
   File này dựng menu, hai hộp thoại và xử lý lưu hồ sơ. Đăng xuất do page.js lo (data-act="logout").
   Nạp sau page.js, trước file js của trang.
   ============================================================ */
(function () {
  var TL = window.TL;
  var btn = document.querySelector('[data-act="account"]');
  if (!btn) return;
  var root = document.body.dataset.root || '';

  // Hướng dẫn theo vai trò: [việc cần làm, giải thích, trang mở ra]
  function guide(role) {
    var pass = TL.passScore();
    return {
      student: [
        ['Học bài', 'Bấm "Học tiếp" là vào đúng bài đang dở. Đi hết các bước trong bài thì bài được tính là đã học.', 'lessons'],
        ['Ôn từ bằng flashcard', 'Con số cạnh mục Flashcard là số thẻ cần ôn hôm nay. Từ nào hay quên sẽ quay lại sớm hơn.', 'flashcards'],
        ['Luyện hội thoại', 'Đóng vai người mua hoặc người bán. Chọn sai sẽ được giải thích vì sao.', 'dialog'],
        ['Kiểm tra để lên level', 'Học hết bài của level rồi làm kiểm tra. Đạt từ ' + pass + '% thì level tiếp theo mở ra.', 'quiz'],
        ['Nộp bài tập', 'Bài giảng viên giao nằm ở đây. Mỗi bài chỉ nộp được một lần, nên xem lại trước khi nộp.', 'assignments']
      ],
      teacher: [
        ['Xem việc cần làm', 'Trang Tổng quan cho biết hôm nay có bài nào chờ chấm, sinh viên nào cần giúp.', 'overview'],
        ['Soạn bài học', 'Viết văn bản mẫu, rồi bấm "Soạn phần luyện tập" để đặt tình huống và câu hỏi. Xuất bản rồi sinh viên mới thấy.', 'theory'],
        ['Thêm thuật ngữ và hội thoại', 'Từ bạn thêm sẽ có trong flashcard và bài kiểm tra của sinh viên. Có sẵn danh sách trong Excel thì bấm "Nhập từ file CSV".', 'glossary'],
        ['Giao và chấm bài tập', 'Tạo bài tập, giao cho lớp, rồi chấm điểm và gửi nhận xét. Con số cạnh menu là số bài chờ chấm.', 'assignments'],
        ['Xem lớp đang yếu chỗ nào', 'Chọn lớp ở góc trên. Có bảng điểm từng sinh viên để tải về, bấm tên một bạn để xem chi tiết hoặc gửi lời khen.', 'analytics']
      ],
      admin: [
        ['Duyệt tài khoản mới', 'Con số cạnh mục Người dùng là số tài khoản đang chờ duyệt.', 'users'],
        ['Xếp lớp', 'Đánh dấu các sinh viên rồi bấm "Xếp lớp". Gõ tên mới là có lớp mới, giảng viên lọc số liệu theo lớp này.', 'users'],
        ['Khóa hoặc sửa tài khoản', 'Tìm theo tên, email hoặc lớp. Khi khóa hãy ghi lý do, người bị khóa sẽ đọc được lúc đăng nhập.', 'users'],
        ['Đặt điểm đạt và đăng ký', 'Đổi điểm tối thiểu để lên level (đang là ' + pass + '%), mở hoặc đóng đăng ký tài khoản mới.', 'settings']
      ]
    }[role];
  }

  // ---------- Menu ----------
  btn.insertAdjacentHTML('afterend',
    '<div class="account-menu" id="account-menu" hidden>' +
      '<button type="button" data-open="profile"><span class="ico i-users" aria-hidden="true"></span>Hồ sơ cá nhân</button>' +
      '<button type="button" data-open="guide"><span class="ico i-lesson" aria-hidden="true"></span>Hướng dẫn sử dụng</button>' +
      '<a href="' + root + 'login.html"><span class="ico i-swap" aria-hidden="true"></span>Đổi tài khoản</a>' +
      '<button type="button" data-act="logout"><span class="ico i-out" aria-hidden="true"></span>Đăng xuất</button>' +
    '</div>');
  var menu = btn.nextElementSibling;
  btn.setAttribute('aria-controls', 'account-menu');

  function toggle(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () { toggle(menu.hidden); });
  menu.addEventListener('click', function (e) {
    var item = e.target.closest('[data-open]');
    if (!item) return;
    toggle(false);
    btn.focus(); // đóng hộp thoại thì trình duyệt trả con trỏ về đây
    if (item.dataset.open === 'profile') openProfile(); else openGuide();
  });
  document.addEventListener('click', function (e) {
    if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) toggle(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); }
  });
  // Bấm Tab ra khỏi menu thì đóng menu
  menu.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) toggle(false);
  });

  // ---------- Hộp thoại ----------
  // Dựng ở lần mở đầu tiên. Tiêu đề nhận con trỏ trước để điện thoại không bật bàn phím ngay
  function dialog(id, html) {
    var dlg = document.getElementById(id);
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'modal';
      dlg.id = id;
      dlg.setAttribute('aria-labelledby', 'h-' + id);
      document.body.appendChild(dlg);
    }
    dlg.innerHTML = html;
    dlg.showModal();
    return dlg;
  }

  function openGuide() {
    var role = TL.me.role;
    var steps = guide(role).map(function (s) {
      return '<li><a href="' + root + role + '/' + s[2] + '.html">' + TL.esc(s[0]) + '</a><p>' + TL.esc(s[1]) + '</p></li>';
    }).join('');
    dialog('dlg-guide',
      '<h2 id="h-dlg-guide" tabindex="-1" autofocus>Hướng dẫn cho ' + TL.roleLabel(role).toLowerCase() + '</h2>' +
      '<ol class="guide">' + steps + '</ol>' +
      '<p class="muted">Cần giúp thêm thì viết cho ' + TL.esc(TL.db.settings.email) + '.</p>' +
      '<div class="modal-actions"><button type="button" class="btn" data-close>Đóng</button></div>');
  }

  // Vài dòng thông tin lấy từ dữ liệu thật của người đang đăng nhập
  function facts(me) {
    var rows = [['Email', me.email], ['Vai trò', TL.roleLabel(me.role)], ['Ngày tham gia', TL.fmtDate(me.created)]];
    if (me.role === 'student') {
      var lessons = TL.db.topics.reduce(function (n, t) { return n + TL.learnedIn(me.id, t.id).length; }, 0);
      rows.push(['Đã học', lessons + ' bài, thuộc ' + TL.knownTermIds(me.id).length + ' từ']);
      if (me.group) rows.push(['Lớp', me.group]);
      var praise = TL.kudosOf(me.id).map(function (k) { return k.badge; });
      if (praise.length) rows.push(['Lời khen', praise.join(', ')]);
    }
    return rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + TL.esc(r[1]) + '</dd></div>'; }).join('');
  }

  function openProfile() {
    var me = TL.user(TL.me.id) || TL.me;
    var dlg = dialog('dlg-profile',
      '<h2 id="h-dlg-profile" tabindex="-1" autofocus>Hồ sơ cá nhân</h2>' +
      '<dl class="profile-facts">' + facts(me) + '</dl>' +
      '<form novalidate>' +
        '<div class="field"><label for="me-name">Họ và tên</label><input id="me-name" name="name" type="text" autocomplete="name" maxlength="60" value="' + TL.esc(me.name) + '"></div>' +
        '<details><summary>Đổi mật khẩu</summary><div class="stack tight">' +
          '<div class="field"><label for="me-old">Mật khẩu hiện tại</label><input id="me-old" name="old" type="password" autocomplete="current-password"></div>' +
          '<div class="field"><label for="me-new">Mật khẩu mới</label><input id="me-new" name="pass" type="password" autocomplete="new-password" aria-describedby="me-new-hint"><span class="hint" id="me-new-hint">Ít nhất 6 ký tự.</span></div>' +
        '</div></details>' +
        '<p class="err" data-err role="alert"></p>' +
        '<div class="modal-actions"><button type="button" class="btn" data-close>Đóng</button><button type="submit" class="btn primary">Lưu thay đổi</button></div>' +
      '</form>');
    dlg.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      saveProfile(dlg, e.target.elements);
    });
  }

  function saveProfile(dlg, f) {
    var me = TL.user(TL.me.id), name = f.name.value.trim().replace(/\s+/g, ' ');
    function fail(input, msg) { TL.dialogError(dlg, msg); input.focus(); }
    if (!name) return fail(f.name, 'Nhập họ tên của bạn.');
    var newPass = f.old.value || f.pass.value; // có gõ vào một trong hai ô thì coi như muốn đổi mật khẩu
    if (newPass && f.old.value !== me.pass) return fail(f.old, 'Mật khẩu hiện tại chưa đúng.');
    if (newPass && f.pass.value.length < 6) return fail(f.pass, 'Mật khẩu mới cần ít nhất 6 ký tự.');

    me.name = name;
    if (newPass) me.pass = f.pass.value;
    TL.me = me;
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      TL.showUser(me);
      dlg.close();
      TL.toast(newPass ? 'Đã lưu. Lần sau đăng nhập bằng mật khẩu mới' : 'Đã lưu hồ sơ', 'ok');
    });
  }
})();
