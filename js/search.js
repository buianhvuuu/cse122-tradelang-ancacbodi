/* ============================================================
   search.js - Ô tìm nhanh toàn hệ thống (bấm nút trên thanh trên hoặc Ctrl + K).
   Tìm trong: mục menu, thuật ngữ, bài học, hội thoại, bài tập, người dùng,
   tùy vai trò đang dùng. Gõ không dấu vẫn ra (TL.matches trong store.js).
   Bàn phím: mũi tên lên / xuống để chọn, Enter để mở, Esc để đóng.
   ============================================================ */
(function () {
  var TL = window.TL;
  var PER_GROUP = 5;  // mỗi nhóm hiện tối đa bấy nhiêu kết quả
  var box, input, list, cur = 0;

  function link(page, params) {
    return page + '.html?' + new URLSearchParams(params).toString();
  }
  function place(x) { return TL.topic(x.topic).short + ' · L' + x.level; }

  // Mỗi mục: { name: chữ chính, note: chữ phụ, href, more: chữ chỉ dùng để tìm }
  function menuItems() {
    return Array.from(document.querySelectorAll('#sidebar nav a')).map(function (a) {
      var icon = a.querySelector('.ico');
      return { name: a.childNodes[1].textContent.trim(), href: a.getAttribute('href'), icon: icon.className.split('i-')[1] };
    });
  }
  function groups() {
    var db = TL.db, me = TL.me, area = document.body.dataset.area;
    var out = [{ title: 'Trang', items: menuItems() }];
    function add(title, icon, items) { out.push({ title: title, icon: icon, items: items }); }

    if (area === 'student') {
      var isOpen = function (x) { return x.level <= TL.unlockedLevel(me.id, x.topic); };
      add('Thuật ngữ', 'term', db.terms.filter(isOpen).map(function (t) {
        return { name: t.en, note: t.vi, more: t.vi, href: link('terms', { q: t.en, open: t.id }) };
      }));
      add('Bài học', 'lesson', db.lessons.filter(function (l) { return l.published && isOpen(l); }).map(function (l) {
        return { name: l.title, note: place(l), href: link('lesson', { id: l.id }) };
      }));
      add('Hội thoại', 'chat', db.dialogs.filter(isOpen).map(function (d) {
        return { name: d.name, note: place(d), href: link('dialog', { id: d.id }) };
      }));
      add('Bài tập', 'work', db.assignments.filter(function (a) { return TL.submissionOf(me.id, a.id) || (a.published && isOpen(a)); }).map(function (a) {
        return { name: a.title, note: 'Hạn ' + TL.fmtDate(a.due), href: link('assignment', { id: a.id }) };
      }));
    }
    if (area === 'teacher') {
      add('Thuật ngữ', 'term', db.terms.map(function (t) {
        return { name: t.en, note: t.vi, more: t.vi, href: link('glossary', { tab: 'terms', edit: t.id }) };
      }));
      add('Bài học', 'doc', db.lessons.map(function (l) {
        return { name: l.title, note: place(l) + (l.published ? '' : ' · nháp'), href: link('theory', { id: l.id }) };
      }));
      add('Hội thoại mẫu', 'chat', db.dialogs.map(function (d) {
        return { name: d.name, note: place(d), href: link('glossary', { tab: 'dialogs', edit: d.id }) };
      }));
      add('Bài tập', 'grade', db.assignments.map(function (a) {
        var n = TL.pendingCount(a.id);
        return { name: a.title, note: n ? n + ' chờ chấm' : '', href: link('assignments', { id: a.id }) };
      }));
      add('Sinh viên', 'users', TL.students().map(function (u) {
        return { name: u.name, note: u.email, more: u.email, href: link('analytics', { student: u.id }) };
      }));
    }
    if (area === 'admin') {
      add('Người dùng', 'users', db.users.map(function (u) {
        return { name: u.name, note: TL.roleLabel(u.role) + ' · ' + TL.statusLabel(u.status), more: u.email, href: link('users', { q: u.email }) };
      }));
    }
    return out;
  }

  // Khớp từ đầu tên xếp trước, khớp giữa tên xếp sau, chỉ khớp nghĩa / email xếp cuối
  function rank(item, q) {
    var at = TL.fold(item.name).indexOf(TL.fold(q));
    return at === 0 ? 0 : at > 0 ? 1 : TL.matches(item.more || '', q) ? 2 : -1;
  }

  // Tô đậm phần chữ khớp. Bỏ dấu không làm đổi số ký tự nên dùng được vị trí của bản không dấu.
  function mark(el, text, q) {
    var plain = TL.noAccent(text).toLowerCase(), key = TL.fold(q), at = key ? plain.indexOf(key) : -1;
    if (at < 0 || plain.length !== text.length) { el.textContent = text; return; }
    var b = document.createElement('b');
    b.textContent = text.slice(at, at + key.length);
    el.append(text.slice(0, at), b, text.slice(at + key.length));
  }

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  function draw() {
    var q = input.value.trim(), nodes = [], n = 0;
    groups().forEach(function (g, gi) {
      if (!q && gi > 0) return; // chưa gõ gì: chỉ gợi ý các trang
      var found = g.items.map(function (x) { return { x: x, r: q ? rank(x, q) : 0 }; })
        .filter(function (o) { return o.r >= 0; })
        .sort(function (a, b) { return a.r - b.r; });
      if (!found.length) return;
      var title = make('div', 'finder-group', g.title + (found.length > PER_GROUP && q ? ' (' + PER_GROUP + ' trên ' + found.length + ')' : ''));
      title.setAttribute('role', 'presentation');
      nodes.push(title);
      found.slice(0, q ? PER_GROUP : 20).forEach(function (o) {
        var a = make('a', 'finder-item'), name = make('span', 'finder-name');
        a.id = 'find-' + n++;
        a.href = o.x.href;
        a.tabIndex = -1;
        a.setAttribute('role', 'option');
        mark(name, o.x.name, q);
        a.append(make('span', 'ico i-' + (o.x.icon || g.icon)), name);
        if (o.x.note) a.append(make('span', 'finder-note', o.x.note));
        nodes.push(a);
      });
    });
    if (!n) nodes.push(make('p', 'finder-none', 'Không có gì khớp với "' + q + '". Thử gõ ít chữ hơn, không cần gõ dấu.'));
    TL.fillList(list, nodes);
    list.scrollTop = 0;
    select(0);
  }

  function items() { return list.querySelectorAll('.finder-item'); }
  function select(i) {
    var all = items();
    cur = all.length ? (i + all.length) % all.length : 0;
    all.forEach(function (a, k) { a.setAttribute('aria-selected', k === cur); });
    if (all.length) {
      input.setAttribute('aria-activedescendant', all[cur].id);
      all[cur].scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  function build() {
    box = make('dialog', 'finder');
    box.setAttribute('aria-label', 'Tìm nhanh');
    // Khung cố định, không chứa dữ liệu người dùng
    box.innerHTML =
      '<div class="finder-top"><span class="ico i-search" aria-hidden="true"></span>' +
      '<input type="search" role="combobox" aria-expanded="true" aria-controls="find-list" aria-autocomplete="list" aria-label="Tìm nhanh" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="finder-close" aria-label="Đóng"><span class="ico i-x" aria-hidden="true"></span></button></div>' +
      '<div class="finder-list" id="find-list" role="listbox" aria-label="Kết quả"></div>' +
      '<div class="finder-foot" aria-hidden="true"><span><kbd>↑</kbd> <kbd>↓</kbd> chọn</span><span><kbd>Enter</kbd> mở</span><span><kbd>Esc</kbd> đóng</span></div>';
    document.body.append(box);
    input = box.querySelector('input');
    list = box.querySelector('.finder-list');
    input.placeholder = { student: 'Tìm từ, bài học, hội thoại, bài tập…', teacher: 'Tìm từ, bài học, bài tập, sinh viên…', admin: 'Tìm người dùng hoặc trang…' }[document.body.dataset.area];
    input.addEventListener('input', draw);
    input.addEventListener('keydown', function (e) {
      if (e.isComposing) return; // đang gõ dấu tiếng Việt
      if (e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1); }
      if (e.key === 'Escape') { e.preventDefault(); box.close(); } // mặc định Esc lần đầu chỉ xóa chữ trong ô tìm
      if (e.key === 'Enter') { e.preventDefault(); if (items()[cur]) items()[cur].click(); }
    });
    list.addEventListener('mousemove', function (e) {
      var a = e.target.closest('.finder-item');
      if (a && a.getAttribute('aria-selected') !== 'true') select(Array.from(items()).indexOf(a));
    });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) box.close(); });
    box.querySelector('.finder-close').addEventListener('click', function () { box.close(); });
  }

  function open() {
    if (!TL.me || TL.busyExam || document.querySelector('dialog[open], .modal-back')) return; // đang có hộp thoại khác
    if (!box) build();
    input.value = '';
    box.showModal();
    draw();
    input.focus();
  }

  document.addEventListener('click', function (e) { if (e.target.closest('[data-act="find"]')) open(); });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault(); // Chrome dùng Ctrl + K để nhảy lên thanh địa chỉ
      if (box && box.open) box.close(); else open();
    }
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    document.querySelectorAll('.find-btn kbd').forEach(function (k) { k.textContent = '⌘ K'; });
  }
})();
