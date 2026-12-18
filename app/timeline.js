// 첫 화면: 장 목차 + 12장르 타임라인
(function () {
  const HUE = { pop: 340, country: 30, blues: 215, jazz: 265, musical: 305, black: 12, rock: 0, folk: 95, dance: 185, latin: 45, africa: 140, world: 235 };
  const genre = Object.fromEntries(GENRES.map(g => [g.id, { ...g, n: parseInt(g.chapter, 10) }]));
  const byId = new Map(MILESTONES.map(m => [m.id, m]));
  const plain = s => s.toLowerCase().replace(/[\s·\-]/g, '');
  const color = (node, id) => { node.style.setProperty('--g', HUE[id]); return node; };
  const short = m => m.yearLabel + ' ' + m.title;
  const chapterUrl = (n, ref) => siteUrl('html/대음이해' + CHAPTERS[n - 1][0] + '.html') + (ref ? '#s' + ref : '');
  const go = (href, cls, text) => { const a = el('a', cls, text); a.href = href; return a; };

  // 마디 글에 나오는 사전 용어 (뜻은 사전에만 둔다)
  function termsIn(m) {
    const text = [m.title, m.artists, m.characteristics].join(' ');
    const list = TERMS[String(genre[m.genreId].n).padStart(2, '0')] || [];
    return [...new Set(list.map(t => t[0]))].filter(t => t.length > 1 && text.includes(t)).slice(0, 8);
  }

  let only = '';
  const cards = new Map();

  function jump(id) {
    const card = cards.get(id);
    if (card.hidden) { search.value = ''; pick(''); }
    card.open = true;
    card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    card.querySelector('summary').focus({ preventScroll: true });
  }

  function lineage(label, list) {
    const row = el('p', 'rel');
    row.append(el('b', null, label));
    for (const m of list) {
      const b = color(el('button', null, short(m)), m.genreId);
      b.type = 'button';
      b.onclick = () => jump(m.id);
      row.append(b);
    }
    return row;
  }

  function card(m) {
    const g = genre[m.genreId];
    const d = color(el('details', 'ms'), m.genreId);
    d.id = m.id;
    const s = el('summary');
    s.append(el('span', 'yr', m.yearLabel), el('span', 'gn', m.out ? '흐름' : g.name), el('b', null, m.title));
    if (m.out) s.append(el('span', 'out', '교재 밖'));
    d.append(s);

    const body = el('div', 'body');
    if (m.artists) body.append(el('p', 'who', m.artists));
    body.append(el('p', null, m.characteristics));
    if (m.instruments) body.append(el('p', 'inst', '악기: ' + m.instruments));
    if (m.outside) body.append(el('p', 'inst', '교재 밖: ' + m.outside));
    if (m.note) body.append(el('p', 'inst', '참고: ' + m.note));
    const terms = termsIn(m);
    if (terms.length) {
      const row = el('p', 'words');
      for (const t of terms) row.append(go(siteUrl('사전.html') + '#' + encodeURIComponent(t), null, t));
      body.append(row);
    }
    const from = m.roots.map(r => byId.get(r));
    const to = MILESTONES.filter(x => x.roots.includes(m.id));
    if (from.length) body.append(lineage('영향 받음', from));
    if (to.length) body.append(lineage('영향 줌', to));
    if (!m.out) body.append(go(chapterUrl(g.n, m.ref), 'btn', g.n + '장에서 보기 ›'));
    d.append(body);
    return d;
  }

  const search = el('input');
  search.type = 'search';
  search.placeholder = '연도·인물·용어 찾기';
  search.setAttribute('aria-label', '타임라인 검색');
  const count = el('span', 'prog');
  const chips = el('div', 'chips');
  const eras = [];

  function apply() {
    const q = plain(search.value);
    let shown = 0;
    for (const m of MILESTONES) {
      const c = cards.get(m.id);
      const text = [m.yearLabel, m.title, m.artists, m.characteristics, m.instruments, m.outside || '', m.note || '', genre[m.genreId].name].join(' ');
      c.hidden = !!(only && (m.out || m.genreId !== only)) || !!(q && !plain(text).includes(q));
      if (!c.hidden) shown++;
    }
    for (const e of eras) e.hidden = !e.querySelector('.ms:not([hidden])');
    count.textContent = shown + ' / ' + MILESTONES.length;
  }

  function pick(id) {
    only = id;
    for (const b of chips.children) b.setAttribute('aria-pressed', String(b.dataset.g === id));
    apply();
  }

  startPage('home', root => {
    const nav = el('nav', 'chapters');
    nav.setAttribute('aria-label', '장 목차');
    for (const g of Object.values(genre).sort((a, b) => a.n - b.n)) {
      const a = color(go(chapterUrl(g.n), null), g.id);
      a.append(el('small', null, g.n + '장'), el('b', null, CHAPTERS[g.n - 1][1]));
      nav.append(a);
    }
    root.append(nav);

    root.append(el('h2', null, '타임라인'));
    for (const g of [{ id: '', name: '전체' }, ...GENRES]) {
      const b = el('button', null, g.name);
      b.type = 'button';
      b.dataset.g = g.id;
      if (g.id) color(b, g.id);
      b.onclick = () => pick(g.id);
      chips.append(b);
    }
    const tools = el('div', 'bar');
    tools.append(search, count);
    root.append(chips, tools);
    search.oninput = apply;

    for (const era of ERAS) {
      const box = el('section', 'era');
      box.append(el('h3', null, era.label + ' · ' + era.sub));
      for (const m of MILESTONES.filter(x => x.eraId === era.id)) {
        const c = card(m);
        cards.set(m.id, c);
        box.append(c);
      }
      eras.push(box);
      root.append(box);
    }
    root.append(el('p', 'note', '마디를 누르면 설명과 영향 관계, 장 요점으로 가는 링크가 나옵니다. ‘교재 밖’은 교재에 없는 내용입니다.'));
    pick('');
    const hash = location.hash.slice(1);
    if (cards.has(hash)) jump(hash);
  });
})();
