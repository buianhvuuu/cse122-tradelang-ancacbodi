/* Khách xem thử vài thuật ngữ mẫu, phần còn lại bị khóa (khối khóa viết sẵn trong HTML) */
(function () {
  var SAMPLE = ['invoice', 'quotation', 'shipment'];
  function samples() { return SAMPLE.map(TL.term).filter(Boolean); }

  TL.page({
    isEmpty: function () { return samples().length === 0; },
    render: function () {
      var cards = samples().map(function (t) {
        var card = TL.fromTemplate('tpl-term', { en: t.en, ipa: TL.ipa(t.en), vi: t.vi, ex: t.ex });
        card.querySelector('[data-say]').dataset.say = t.en;
        return card;
      });
      TL.fillList(document.getElementById('term-list'), cards);
      document.getElementById('term-total').textContent = TL.db.terms.length;
    }
  });
})();
