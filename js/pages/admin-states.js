/* Quản trị viên: 4 trạng thái dùng chung cho các màn Admin
   Rỗng / Đang tải / Thành công / Lỗi.
   Xem riêng từng trạng thái bằng tham số ?state= trên địa chỉ trang:
   ?state=loading, ?state=empty, ?state=error (không có tham số = chạy thật). */
(function () {
  var TL = (window.TL = window.TL || {});
  var DELAY = 350; // thời gian giả lập tải dữ liệu (ms)

  // Đọc trạng thái muốn xem từ địa chỉ trang
  TL.forcedState = function () {
    var m = /[?&]state=(loading|empty|error)(&|$)/.exec(location.search);
    return m ? m[1] : '';
  };

  // Khung xương (skeleton) cho lúc đang tải
  TL.skelLines = function (n) {
    var out = '';
    for (var i = 0; i < n; i++) out += '<div class="skel"></div>';
    return out;
  };

  /* Chạy 4 trạng thái cho một vùng nội dung.
     opt.box       : phần tử chứa nội dung
     opt.skeleton  : HTML lúc đang tải
     opt.isEmpty   : hàm trả về true khi không có dữ liệu
     opt.empty     : HTML trạng thái rỗng
     opt.error     : HTML trạng thái lỗi (phải có nút #retry)
     opt.render    : hàm vẽ trạng thái thành công */
  TL.adminLoad = function (opt) {
    var box = opt.box, forced = TL.forcedState();
    box.setAttribute('aria-busy', 'true');
    box.innerHTML = opt.skeleton;
    if (forced === 'loading') return; // giữ nguyên màn đang tải để xem

    setTimeout(function () {
      box.removeAttribute('aria-busy');
      if (forced === 'error' || TL.loadError) {
        box.innerHTML = opt.error;
        var retry = box.querySelector('#retry');
        if (retry) retry.onclick = function () {
          if (forced) history.replaceState(null, '', location.pathname);
          TL.load();
          TL.adminLoad(opt);
        };
        return;
      }
      if (forced === 'empty' || opt.isEmpty()) { box.innerHTML = opt.empty; return; }
      opt.render();
    }, DELAY);
  };
})();
