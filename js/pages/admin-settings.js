/* Quản trị viên: Cấu hình hệ thống (Canva PC trang 19, mobile trang 42)
   Có đủ 4 trạng thái: đang tải, rỗng, lỗi, thành công. */
TL.boot(function (main) {
  var DEFAULTS = { name: 'TradeLang', email: 'hotro@tradelang.com', allowRegister: true, teacherNeedsApproval: true, passScore: 50 };

  main.innerHTML = '<div id="head"></div><div id="box"></div>';
  var head = document.getElementById('head'), box = document.getElementById('box');

  // Nhãn trạng thái lưu ở góc phải tiêu đề (mockup trang 19): Đã lưu / Chưa lưu
  function setHead(state) {
    var name = (TL.db.settings && TL.db.settings.name) || DEFAULTS.name;
    var badge = state === 'saved' ? '<span class="badge ok" id="save-state">Đã lưu</span>' : state === 'dirty' ? '<span class="badge warn" id="save-state">Chưa lưu</span>' : '';
    head.innerHTML = TL.head('Cấu hình hệ thống', 'Thiết lập chung cho toàn bộ nền tảng ' + name + '.', badge);
  }

  // Đang tải: 3 thẻ khung xương giống bố cục form
  var skeleton = '<p class="sr" role="status">Đang tải cấu hình hệ thống…</p><div class="stack">' +
    '<div class="card">' + TL.skelLines(3) + '</div><div class="card">' + TL.skelLines(2) + '</div><div class="card">' + TL.skelLines(2) + '</div></div>' +
    '<p class="muted text-center mt">Đang tải cấu hình hệ thống…</p>';

  // Rỗng: chưa có bản cấu hình nào được lưu
  var empty = '<div class="card">' + TL.stateBox('○', 'Chưa có cấu hình hệ thống', 'Hệ thống chưa lưu bản cấu hình nào. Tạo cấu hình mặc định rồi chỉnh lại theo nhu cầu.',
    '<button class="btn primary" id="make-default">Tạo cấu hình mặc định</button>', 'info') + '</div>';

  // Lỗi: không đọc được cấu hình
  var error = '<div class="card">' + TL.stateBox('!', 'Không thể tải cấu hình hệ thống', 'Đã có lỗi khi kết nối tới máy chủ. Vui lòng thử lại.',
    '<button class="btn primary" id="retry">Thử lại</button>', 'bad') + '</div>';

  function isEmpty() { return !TL.db.settings; }

  // Thành công: form cấu hình
  function render() {
    var s = TL.db.settings;
    setHead('saved');
    box.innerHTML = '<form id="f" class="stack" novalidate><div class="card"><h2>Thông tin chung</h2><div class="form-grid mt-s">' +
      '<div class="field"><label for="n">Tên hệ thống</label><input id="n" type="text" value="' + TL.esc(s.name) + '"></div>' +
      '<div class="field"><label for="m">Email hỗ trợ</label><input id="m" type="email" value="' + TL.esc(s.email) + '"></div></div></div>' +
      '<div class="card"><h2>Đăng ký tài khoản</h2><div class="mt-s"><label class="switch toggle"><input id="reg" type="checkbox" role="switch"' + (s.allowRegister ? ' checked' : '') + '> Cho phép đăng ký tài khoản mới</label>' +
      '<label class="switch toggle"><input id="ap" type="checkbox" role="switch"' + (s.teacherNeedsApproval ? ' checked' : '') + '> Tài khoản giảng viên cần quản trị viên duyệt</label></div></div>' +
      '<div class="card"><h2>Kiểm tra và level</h2><div class="field mt-s field-inline"><label for="ps">Điểm tối thiểu để mở level tiếp theo (%)</label><div class="inline-row"><input id="ps" type="number" min="1" max="100" value="' + s.passScore + '" aria-describedby="ps-hint"><span class="hint" id="ps-hint">Đạt mức này ở bài kiểm tra level thì mở level tiếp theo (L1 → L2 → L3).</span></div></div></div>' +
      '<div class="err" id="err" role="alert"></div><div class="row form-actions"><button type="button" class="btn" id="cancel">Hủy</button><button type="submit" class="btn primary">Lưu thay đổi</button></div></form>';

    document.getElementById('cancel').onclick = function () { render(); };
    // Sửa bất kỳ ô nào thì nhãn chuyển sang "Chưa lưu"
    document.getElementById('f').addEventListener('input', function () { setHead('dirty'); });
    document.getElementById('f').addEventListener('change', function () { setHead('dirty'); });
    document.getElementById('f').onsubmit = function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value; };
      var err = function (t) { document.getElementById('err').textContent = t; };
      var name = v('n').trim(), mail = v('m').trim(), ps = Number(v('ps'));
      if (!name) return err('Nhập tên hệ thống.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return err('Email hỗ trợ chưa đúng định dạng.');
      if (!(ps >= 1 && ps <= 100)) return err('Điểm tối thiểu phải từ 1 đến 100.');
      s.name = name; s.email = mail; s.passScore = Math.round(ps);
      s.allowRegister = document.getElementById('reg').checked;
      s.teacherNeedsApproval = document.getElementById('ap').checked;
      TL.save();
      var bn = document.querySelector('.brand-name'); if (bn) bn.textContent = s.name;
      render(); TL.toast('Đã lưu cấu hình', 'ok');
    };
  }

  // Nút ở trạng thái rỗng: tạo cấu hình mặc định rồi mở form
  box.addEventListener('click', function (e) {
    if (e.target.closest('#make-default')) {
      if (TL.forcedState()) history.replaceState(null, '', location.pathname);
      if (!TL.db.settings) { TL.db.settings = JSON.parse(JSON.stringify(DEFAULTS)); TL.save(); }
      render(); TL.toast('Đã tạo cấu hình mặc định', 'ok');
    }
  });

  setHead('');
  TL.adminLoad({ box: box, skeleton: skeleton, isEmpty: isEmpty, empty: empty, error: error, render: render });
});
