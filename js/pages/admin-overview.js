/* Quản trị viên: Tổng quan hệ thống (Canva PC trang 17, mobile trang 40).
   Khung trang và 4 trạng thái viết sẵn trong pages/admin/overview.html.
   File này chỉ: kiểm tra rỗng + đổ số liệu vào các id và <template>. */
(function () {
  var KINDS = { active: 'ok', pending: 'warn', locked: 'bad' }; // màu nhãn theo trạng thái tài khoản

  // Đếm số người dùng thỏa một điều kiện
  function count(test) { return TL.db.users.filter(test).length; }

  TL.page({
    // Rỗng khi chưa có ai ngoài quản trị viên
    isEmpty: function () {
      return !TL.db.users.some(function (u) { return u.role !== 'admin'; });
    },

    render: function () {
      var users = TL.db.users;
      var stu = count(function (u) { return u.role === 'student'; });
      var tea = count(function (u) { return u.role === 'teacher'; });
      var adm = count(function (u) { return u.role === 'admin'; });

      // 1. Bốn thẻ số liệu
      document.getElementById('st-total').textContent = users.length;
      document.getElementById('st-students').textContent = stu;
      document.getElementById('st-teachers').textContent = tea;
      document.getElementById('st-locked').textContent = count(function (u) { return u.status === 'locked'; });

      var waiting = count(function (u) { return u.status === 'pending'; });
      document.getElementById('todo-pending').hidden = !waiting;
      document.getElementById('pending-n').textContent = waiting;

      // 2. Bảng 5 tài khoản đăng ký gần nhất
      var recent = users.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).slice(0, 5);
      TL.fillList(document.getElementById('recent-body'), recent.map(function (u) {
        var row = TL.fromTemplate('tpl-recent', {
          name: u.name, role: TL.roleLabel(u.role), created: TL.fmtDate(u.created)
        });
        row.querySelector('time').dateTime = u.created;
        TL.setBadge(row.querySelector('.badge'), TL.statusLabel(u.status), KINDS[u.status]);
        return row;
      }));

      // 3. Phân bổ vai trò: mỗi vai trò một dòng có thanh phần trăm
      TL.fillList(document.getElementById('dist-list'), [['Sinh viên', stu], ['Giảng viên', tea], ['Quản trị viên', adm]].map(function (r) {
        var li = TL.fromTemplate('tpl-dist', { role: r[0], count: r[1] });
        TL.setBar(li.querySelector('.bar'), r[1] / users.length * 100, '', r[0]);
        return li;
      }));
      document.getElementById('dist-total').textContent = users.length;
    }
  });
})();
