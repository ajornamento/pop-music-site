// 장 페이지의 "슬라이드" 탭. data/slides.js(장 → 쪽 수)와 slide/NN/pMM.jpg 를 쓴다. 필요한 것: common.js
// 돌려주는 것: { root, go(쪽), active(보이는지) }
function slideViewer(n, total) {
  const dir = String(n).padStart(2, '0');
  const src = p => siteUrl('slide/' + dir + '/p' + String(p).padStart(2, '0') + '.jpg');
  const root = el('div'); root.id = 'slides';
  const stage = el('div', 'stage'), img = el('img'), count = el('span', 'count');
  const prev = el('button', 'btn line', '‹ 이전'), next = el('button', 'btn line', '다음 ›');
  prev.type = next.type = 'button';
  img.alt = ''; img.draggable = false;
  stage.append(img);
  const bar = el('div', 'nav'); bar.append(prev, count, next);
  root.append(stage, bar);

  let page = 1, shown = false;
  const preload = p => { if (p >= 1 && p <= total) new Image().src = src(p); };
  function go(p) {
    page = Math.min(total, Math.max(1, p));
    img.src = src(page);
    img.alt = n + '장 슬라이드 ' + page + '쪽';
    count.textContent = page + ' / ' + total;
    prev.disabled = page === 1; next.disabled = page === total;
    preload(page + 1); preload(page - 1);
    if (shown) try { history.replaceState(null, '', '#slide-' + page); } catch (e) {}
  }
  prev.onclick = () => go(page - 1);
  next.onclick = () => go(page + 1);
  stage.onclick = e => { if (e.clientX > stage.getBoundingClientRect().left + stage.clientWidth / 2) go(page + 1); else go(page - 1); };

  // 좌우 스와이프
  let x0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { stage.dataset.swiped = '1'; go(page + (dx < 0 ? 1 : -1)); }
  });
  // 스와이프 뒤에 따라오는 클릭은 무시한다
  stage.addEventListener('click', e => { if (stage.dataset.swiped) { delete stage.dataset.swiped; e.stopImmediatePropagation(); } }, true);

  addEventListener('keydown', e => {
    if (!shown || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { go(page + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(page - 1); e.preventDefault(); }
  });

  go(1);
  return {
    root, go,
    active(on) { shown = on; if (on) go(page); }
  };
}
