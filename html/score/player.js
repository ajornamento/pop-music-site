// 책 페이지의 패턴 악보 재생 화면. 소리는 sound/engine.js 가 낸다. (build.js 가 html/score/ 로 복사)
(function () {
  'use strict';
  var data = window.SOUND_DATA || {};

  var css = '.score{margin:.6rem 0 1.2rem;padding:.6rem .8rem;border:1px solid #8886;border-radius:8px;font-size:.9rem}' +
    '.score img{margin:0 auto .5rem;background:#fff;border-radius:4px}' +
    '.score .ctl{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center}' +
    '.score button{font:inherit;cursor:pointer;padding:.15rem .8rem}' +
    '.score label{white-space:nowrap}.score p{margin:.4rem 0 0;font-size:.82rem;opacity:.75}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function play(box, id) {
    return window.Sound.play(id, {
      bpm: function () { return Number(box.querySelector('input[type=range]').value); },
      again: function () { return box.querySelector('input[data-loop]').checked; },
      on: function () { return Array.prototype.map.call(box.querySelectorAll('input[data-track]'), function (c) { return c.checked; }); }
    });
  }

  function el(tag, props, parent) {
    var e = document.createElement(tag);
    for (var k in props) e[k] = props[k];
    if (parent) parent.appendChild(e);
    return e;
  }
  function check(parent, text, attr, on) {
    var l = el('label', {}, parent), c = el('input', { type: 'checkbox', checked: on }, l);
    c.setAttribute(attr, '');
    l.appendChild(document.createTextNode(' ' + text));
  }

  document.querySelectorAll('.score[data-score]').forEach(function (box) {
    var id = box.getAttribute('data-score'), sc = data[id];
    if (!sc) return;
    var ctl = box.querySelector('.ctl');
    el('button', { type: 'button', textContent: '▶ 듣기', onclick: function () { play(box, id); } }, ctl);
    el('button', { type: 'button', textContent: '■ 정지', onclick: window.Sound.stop }, ctl);
    check(ctl, '반복', 'data-loop', false);
    if (sc.tracks.length > 1) sc.tracks.forEach(function (tr) { check(ctl, tr.name, 'data-track', true); });
    var l = el('label', {}, ctl);
    l.appendChild(document.createTextNode('빠르기 '));
    var num = document.createTextNode(' ♩=' + sc.bpm);
    el('input', { type: 'range', min: 40, max: 240, value: sc.bpm, oninput: function () { num.textContent = ' ♩=' + this.value; } }, l);
    l.appendChild(num);
  });

  window.scorePlay = play;
})();
