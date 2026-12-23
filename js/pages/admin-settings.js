/* Quản trị viên: Cấu hình hệ thống (Canva PC 19, mobile 42).
   Form và 4 trạng thái viết sẵn trong pages/admin/settings.html.
   File này chỉ: điền giá trị đã lưu vào form, kiểm tra và lưu khi bấm "Lưu thay đổi". */
(function () {
  var DEFAULTS = { name: 'TradeLang', email: 'hotro@tradelang.com', allowRegister: true, teacherNeedsApproval: true, passScore: 50 };
  var form = document.getElementById('form-settings');
  var f = form.elements;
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

    var s = TL.db.settings;
    s.name = name; s.email = mail; s.passScore = Math.round(ps);
    s.allowRegister = f.allowRegister.checked;
    s.teacherNeedsApproval = f.teacherNeedsApproval.checked;
    TL.save();
    document.querySelectorAll('.brand-name').forEach(function (el) { el.textContent = s.name; });
    fill();
    TL.toast('Đã lưu cấu hình', 'ok');
  });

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
    render: fill
  });
})();
