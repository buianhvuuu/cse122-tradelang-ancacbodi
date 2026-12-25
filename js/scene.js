/* ============================================================
   scene.js - Con tàu chở container, hình ở trang chủ của TradeLang.
   File này chỉ dựng phần tử HTML; hình dáng và chuyển động nằm ở css/port.css.

   Tàu chỉ là hình trang trí ở trang chủ, đăng nhập, đăng ký và Tổng quan của sinh viên.
   Không ghi chữ, tên chủ đề hay tiến độ lên tàu: những thứ đó nằm trong danh sách.

   TL.drawShip(hộp, danhSáchKhoang)
     khoang = { boxes: [thùng, ...], landing: true nếu hàng vừa được thả xuống }
     thùng  = { state: 'on' đã chất | 'off' còn trống | 'next' đang treo }
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var MAX_ROWS = 4; // xếp cao nhất 4 thùng, nhiều hơn thì thêm cột

  function make(tag, cls) {
    var el = document.createElement(tag);
    el.className = cls;
    return el;
  }

  function drawBox(c, order) {
    var el = make('span', 'box ' + c.state);
    el.style.setProperty('--k', order); // thứ tự thả xuống trong khoang
    return el;
  }

  TL.drawShip = function (host, bays) {
    // Mọi khoang dùng chung số cột và số hàng, tính theo khoang đông thùng nhất
    var most = Math.max.apply(null, bays.map(function (b) { return b.boxes.length; }).concat(1));
    var cols = Math.ceil(most / MAX_ROWS), rows = Math.max(2, Math.ceil(most / cols));

    var ship = make('div', 'ship'), cargo = make('div', 'cargo'), hull = make('div', 'hull');
    cargo.style.setProperty('--rows', rows);
    cargo.style.setProperty('--cols', cols);

    bays.forEach(function (bay) {
      var stack = make('div', bay.landing ? 'bay landing' : 'bay');
      bay.boxes.forEach(function (c, i) {
        var box = drawBox(c, i);
        if (c.state === 'next') { // chừa ô trống dưới sàn, thùng thật treo phía trên cả chồng
          var slot = make('div', 'box off');
          box.style.setProperty('--above', rows - 1 - Math.floor(i / cols));
          slot.append(box);
          box = slot;
        }
        stack.append(box);
      });
      cargo.append(stack);
    });
    ship.append(make('div', 'bridge'), cargo, hull);
    host.replaceChildren(ship);
  };

  // Tàu chở đầy hàng, chỉ để trang trí
  TL.drawFullShip = function (host) {
    var box = { state: 'on' }, bay = { boxes: [box, box, box, box, box, box] };
    TL.drawShip(host, [bay, bay, bay, bay]);
  };
})();
