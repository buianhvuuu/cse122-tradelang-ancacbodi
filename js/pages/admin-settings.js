/* Quản trị viên: Cấu hình hệ thống (Canva PC 19, mobile 42).
   Form và 4 trạng thái viết sẵn trong pages/admin/settings.html.
   File này chỉ: điền giá trị đã lưu vào form, kiểm tra và lưu khi bấm "Lưu thay đổi". */
(function () {
  var DEFAULTS = { name: 'TradeLang', email: 'hotro@tradelang.com', allowRegister: true, teacherNeedsApproval: true, passScore: 70 };
  var form = document.getElementById('form-settings');
  var f = form.elements;
  var me = {}; // quản trị viên đang dùng trang, để ghi nhật ký
  var badge = document.getElementById('save-state');

  // Nhãn góc phải: "Đã lưu" (xanh) hoặc "Chưa lưu" (vàng)
  function markSaved(saved) {
    badge.hidden = false;
    TL.setBadge(badge, saved ? 'Đã lưu' : 'Chưa lưu', saved ? 'ok' : 'warn');
  }

  // Đổ giá trị đang lưu vào các ô của form
  function fill() {
    var s = TL.db.settings;
    f.name.value = s.name;
    f.email.value = s.email;
    f.allowRegister.checked = !!s.allowRegister;
    f.teacherNeedsApproval.checked = !!s.teacherNeedsApproval;
    f.passScore.value = s.passScore;
    document.getElementById('sys-name').textContent = s.name;
    document.getElementById('settings-err').textContent = '';
    markSaved(true);
  }

  // Sửa bất kỳ ô nào: nhãn chuyển sang "Chưa lưu"
  TL.warnUnsaved(function () { return !badge.hidden && badge.textContent === 'Chưa lưu'; });
  form.addEventListener('input', function () { markSaved(false); });
  form.addEventListener('change', function () { markSaved(false); });

  // Nút Hủy (type="reset"): trả form về giá trị đã lưu
  form.addEventListener('reset', function (e) { e.preventDefault(); fill(); });

  // Lưu: kiểm tra dữ liệu rồi ghi vào TL.db.settings
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('settings-err');
    var name = f.name.value.trim(), mail = f.email.value.trim(), ps = Number(f.passScore.value);
    if (!name) { err.textContent = 'Nhập tên hệ thống.'; f.name.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { err.textContent = 'Email hỗ trợ chưa đúng định dạng.'; f.email.focus(); return; }
    if (!(ps >= 1 && ps <= 100)) { err.textContent = 'Điểm tối thiểu phải từ 1 đến 100.'; f.passScore.focus(); return; }

    ps = Math.round(ps);
    var old = TL.db.settings.passScore;
    if (ps === old) { save(name, mail, ps); return; }
    var n = TL.belowNewPass(ps);
    TL.confirm({
      title: 'Đổi điểm đạt từ ' + old + '% thành ' + ps + '%?',
      message: (n ? n + ' sinh viên có level đạt theo mức cũ nhưng dưới mức mới. ' : '') +
        'Level sinh viên đã mở thì vẫn giữ nguyên. Các bài kiểm tra từ giờ phải đạt ' + ps + '% mới mở level tiếp theo.',
      ok: 'Đổi điểm đạt'
    }).then(function (yes) { if (yes) save(name, mail, ps); });
  });

  function save(name, mail, ps) {
    var s = TL.db.settings, done = [];
    if (s.name !== name) done.push('tên hệ thống: ' + name);
    if (s.email !== mail) done.push('email hỗ trợ: ' + mail);
    if (s.passScore !== ps) done.push('điểm đạt: ' + s.passScore + '% → ' + ps + '%');
    if (!!s.allowRegister !== f.allowRegister.checked) done.push((f.allowRegister.checked ? 'mở' : 'đóng') + ' đăng ký');
    if (!!s.teacherNeedsApproval !== f.teacherNeedsApproval.checked) done.push((f.teacherNeedsApproval.checked ? 'bật' : 'tắt') + ' duyệt giảng viên');
    TL.setPassScore(ps);
    s.name = name; s.email = mail;
    s.allowRegister = f.allowRegister.checked;
    s.teacherNeedsApproval = f.teacherNeedsApproval.checked;
    if (done.length) TL.log(me, 'đổi cấu hình', '', done.join(', '));
    TL.commit(form).then(function (ok) {
      if (!ok) return;
      document.querySelectorAll('.brand-name').forEach(function (el) { el.textContent = s.name; });
      fill();
      TL.toast('Đã lưu cấu hình', 'ok');
    });
  }

  // Nút ở trạng thái Rỗng: tạo cấu hình mặc định rồi mở form
  document.getElementById('btn-default').addEventListener('click', function () {
    if (TL.forcedState()) history.replaceState(null, '', location.pathname);
    if (!TL.db.settings) { TL.db.settings = JSON.parse(JSON.stringify(DEFAULTS)); TL.save(); }
    fill();
    TL.showState('success');
    TL.toast('Đã tạo cấu hình mặc định', 'ok');
  });

  TL.page({
    isEmpty: function () { return !TL.db.settings; },
    render: function (user) { me = user; fill(); }
  });
})();
