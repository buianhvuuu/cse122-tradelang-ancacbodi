/* Khách xem thử 4 câu đầu của một hội thoại mẫu (chỉ đọc) */
(function () {
  function sample() { return TL.dialog('d-1') || TL.db.dialogs[0]; }

  TL.page({
    isEmpty: function () { return !sample(); },
    render: function () {
      var d = sample();
      var topic = TL.topic(d.topic);
      document.getElementById('dlg-topic').textContent = topic ? topic.name : '';
      document.getElementById('dlg-title').textContent = d.title || '';
      var rows = d.turns.slice(0, 4).map(function (t) {
        var buyer = t.r === 'B';
        var li = TL.fromTemplate('tpl-turn', { who: buyer ? 'Người mua' : 'Người bán', en: t.en, vi: t.vi });
        if (buyer) li.classList.add('me');
        return li;
      });
      TL.fillList(document.getElementById('chat'), rows);
    }
  });
})();
