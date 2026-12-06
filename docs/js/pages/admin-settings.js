/* Quản trị viên: cấu hình hệ thống */
TL.boot(function (main) {
  var s = TL.db.settings;
  function draw(saved) {
    main.innerHTML = TL.head('Cấu hình hệ thống', 'Thiết lập chung cho toàn bộ nền tảng ' + s.name + '.', saved ? '<span class="badge ok">Đã lưu</span>' : '') +
      '<form id="f" class="stack" novalidate><div class="card"><h2>Thông tin chung</h2><div class="form-grid mt-s">' +
      '<div class="field"><label for="n">Tên hệ thống</label><input id="n" type="text" value="' + TL.esc(s.name) + '"></div>' +
      '<div class="field"><label for="m">Email hỗ trợ</label><input id="m" type="email" value="' + TL.esc(s.email) + '"></div></div></div>' +
      '<div class="card"><h2>Đăng ký tài khoản</h2><label class="switch"><input id="reg" type="checkbox"' + (s.allowRegister ? ' checked' : '') + '> Cho phép đăng ký tài khoản mới</label>' +
      '<label class="switch"><input id="ap" type="checkbox"' + (s.teacherNeedsApproval ? ' checked' : '') + '> Tài khoản giảng viên cần quản trị viên duyệt</label></div>' +
      '<div class="card"><h2>Kiểm tra và level</h2><div class="field mt-s" style="max-width:340px"><label for="ps">Điểm tối thiểu để mở level tiếp theo (%)</label><input id="ps" type="number" min="1" max="100" value="' + s.passScore + '"><span class="hint">Đạt mức này ở bài kiểm tra level thì mở level tiếp theo (L1 → L2 → L3).</span></div></div>' +
      '<div class="err" id="err" role="alert"></div><div class="row"><button type="button" class="btn" id="cancel">Hủy</button><button type="submit" class="btn primary">Lưu thay đổi</button></div></form>';
    document.getElementById('cancel').onclick = function () { draw(false); };
    document.getElementById('f').onsubmit = function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value; };
      var err = function (t) { document.getElementById('err').textContent = t; };
      var name = v('n').trim(), mail = v('m').trim(), ps = Number(v('ps'));
      if (!name) return err('Nhập tên hệ thống.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return err('Email hỗ trợ chưa đúng định dạng.');
      if (!(ps >= 1 && ps <= 100)) return err('Điểm tối thiểu phải từ 1 đến 100.');
      s.name = name; s.email = mail; s.passScore = Math.round(ps);
      s.allowRegister = document.getElementById('reg').checked; s.teacherNeedsApproval = document.getElementById('ap').checked;
      TL.save();
      var bn = document.querySelector('.brand-name'); if (bn) bn.textContent = s.name;
      draw(true); TL.toast('Đã lưu cấu hình', 'ok');
    };
  }
  draw(false);
});
