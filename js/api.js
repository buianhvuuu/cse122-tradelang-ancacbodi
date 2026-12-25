/* ============================================================
   api.js - Mock API: cửa duy nhất giữa web và nơi cất dữ liệu.
   Hiện "máy chủ" là localStorage của trình duyệt, nên demo chạy được khi không có mạng.
   Muốn đổi sang máy chủ thật thì sửa file này, các trang giữ nguyên.

   Các hàm trả Promise giống hệt lúc gọi mạng:
     TL.api.load()        GET toàn bộ dữ liệu khi mở trang
     TL.api.send(calls)   gửi các thay đổi, mỗi thay đổi là một lệnh POST / PUT / DELETE
   Danh sách đường dẫn và ý nghĩa: docs/api.md

   Thử các tình huống mạng bằng tham số trên địa chỉ trang:
     ?slow=1      máy chủ trả lời chậm 1 giây (thấy trạng thái Đang tải, nút bị khóa lúc chờ)
     ?fail=load   không tải được dữ liệu (thấy trạng thái Lỗi)
     ?fail=save   không lưu được (chữ đang nhập vẫn còn, bấm lưu lại được)
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var KEY = 'tradelang.db.v1';
  var params = new URLSearchParams(location.search);
  var WAIT = params.get('slow') ? 1000 : 0; // không bắt người dùng chờ giả khi không cần
  var FAIL = params.get('fail');

  // ---------- Trả lời chậm, trả lời lỗi ----------
  function reply(value, error) {
    return new Promise(function (resolve, reject) {
      function done() { if (error) reject(error); else resolve(value); }
      if (WAIT) setTimeout(done, WAIT); else done();
    });
  }
  function apiError(status, message) {
    var e = new Error(message);
    e.status = status;
    return e;
  }

  // ---------- So dữ liệu trước và sau để biết cần gửi gì ----------
  // Danh sách có id (users, terms...): mỗi phần tử một lệnh. progress: mỗi sinh viên một lệnh. Còn lại: cả mục một lệnh.
  function text(x) { return JSON.stringify(x); }
  function isRecords(list) { return Array.isArray(list) && list.every(function (x) { return x && x.id !== undefined; }); }
  function diffList(name, old, now, calls) {
    var before = {}, after = {};
    old.forEach(function (x) { before[x.id] = x; });
    now.forEach(function (x, i) {
      after[x.id] = true;
      if (!before[x.id]) calls.push({ method: 'POST', path: '/' + name, body: x, at: i }); // at: vị trí trong danh sách
      else if (text(before[x.id]) !== text(x)) calls.push({ method: 'PUT', path: '/' + name + '/' + x.id, body: x });
    });
    old.forEach(function (x) { if (!after[x.id]) calls.push({ method: 'DELETE', path: '/' + name + '/' + x.id }); });
  }
  function diffMap(name, old, now, calls) {
    Object.keys(now).forEach(function (id) {
      if (text(old[id]) !== text(now[id])) calls.push({ method: 'PUT', path: '/' + name + '/' + id, body: now[id] });
    });
    Object.keys(old).forEach(function (id) { if (!(id in now)) calls.push({ method: 'DELETE', path: '/' + name + '/' + id }); });
  }
  function diff(old, now) {
    var calls = [];
    Object.keys(now).forEach(function (name) {
      if (isRecords(now[name])) diffList(name, old[name] || [], now[name], calls);
      else if (name === 'progress') diffMap(name, old[name] || {}, now[name], calls);
      else if (text(old[name]) !== text(now[name])) calls.push({ method: 'PUT', path: '/' + name, body: now[name] });
    });
    return calls;
  }

  // ---------- "Máy chủ": nhận từng lệnh và sửa bản lưu của nó ----------
  function run(db, call) {
    var parts = call.path.slice(1).split('/'), name = parts[0], id = parts.slice(1).join('/'), box = db[name];
    if (call.method === 'POST') {
      if (!box) box = db[name] = [];
      box.splice(call.at, 0, call.body);
    } else if (!id) {
      db[name] = call.body;
    } else if (!Array.isArray(box)) {
      if (call.method === 'DELETE') delete box[id]; else box[id] = call.body;
    } else {
      var i = box.findIndex(function (x) { return x.id === id; });
      if (i < 0) throw apiError(404, 'Không tìm thấy ' + call.path);
      if (call.method === 'DELETE') box.splice(i, 1); else box[i] = call.body;
    }
  }

  TL.api = {
    KEY: KEY,
    diff: diff,
    // Bản đang có sẵn trong máy, đọc ngay không chờ: page.js cần nó để biết ai đang đăng nhập
    peek: function () { return window.localStorage.getItem(KEY); },
    load: function () {
      return FAIL === 'load' ? reply(null, apiError(500, 'Không tải được dữ liệu')) : reply(true);
    },
    // Máy chủ xử lý ngay khi nhận lệnh, chỉ câu trả lời là về sau. Nhờ vậy bấm lưu rồi chuyển trang luôn vẫn không mất dữ liệu.
    // Một lệnh hỏng thì bỏ cả nhóm, không để dữ liệu lưu dở dang.
    send: function (calls) {
      if (FAIL === 'save' && calls.some(function (c) { return c.path !== '/session'; })) return reply(null, apiError(500, 'Không lưu được'));
      try {
        var db = JSON.parse(window.localStorage.getItem(KEY)) || {};
        calls.forEach(function (c) { run(db, c); });
        window.localStorage.setItem(KEY, JSON.stringify(db));
      } catch (e) {
        return reply(null, e);
      }
      return reply(true);
    },
    // Lần đầu mở web hoặc bấm "Đặt lại dữ liệu mẫu": ghi cả bộ dữ liệu mẫu
    seed: function (db) { window.localStorage.setItem(KEY, JSON.stringify(db)); },
    clear: function () { window.localStorage.removeItem(KEY); }
  };
})();
