// 장 페이지의 "요점" 탭과 "요점 / 본문" 전환. 필요한 것: common.js, sounds.js, data/*.js
// 영상 주소(data/links.js ← 유튜브링크.md)를 감상곡과 요점에 채운다
PARTS.forEach((p, i) => p[1].forEach(s => { s[2] = YT.links[(i + 1) + '|' + s[0] + '|' + s[1]] || ''; }));
for (const [n, secs] of Object.entries(DETAIL)) for (const sc of secs) for (const sb of sc.subs) {
  sb.songs.forEach(x => { if (!x.k) x.v = YT.links[n + '|' + (x.a || '') + '|' + x.t] || ''; });
  sb.songs.push(...(YT.extra[n + '|' + sb.h] || []));
}
const flat = []; PARTS.forEach(p => p[1].forEach(s => flat.push(s)));
const partOf = {}; PARTS.forEach((p, i) => p[1].forEach(s => partOf[s[2] || s[1]] = i));
const byTitle = {}; flat.forEach(s => byTitle[s[1]] = s);
const yt = 'https://www.youtube.com/watch_videos?video_ids=';
const rep = id => yt + Array(50).fill(id).join(',');
const search2 = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);
const search = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const songStart = []; { let n = 0; PARTS.forEach(p => { songStart.push(n); n += p[1].length; }); }

let heard = {};
try { heard = JSON.parse(localStorage.getItem('heard') || '{}'); } catch (e) {}
const saveHeard = () => { try { localStorage.setItem('heard', JSON.stringify(heard)); } catch (e) {} };

function initial(n) {
  if (!n) return '♪';
  const m = n.match(/〈(.)/);
  return (m ? m[1] : n.trim()[0]).toUpperCase();
}

function row(o) { // {key,title,sub,href,go,tag}
  const li = el('li');
  const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!heard[o.key]; cb.setAttribute('aria-label', '들음');
  cb.onchange = () => { if (cb.checked) heard[o.key] = 1; else delete heard[o.key]; saveHeard(); updateProg(); };
  const a = link(o.href, 't');
  const b = el('b'); if (o.tag) b.append(el('span', 'tag ' + o.tag[0], o.tag[1])); b.append(o.title);
  a.append(b, el('span', null, o.sub));
  const unk = !o.av.name; const av = el('span', 'av' + (unk ? ' unk' : ''), unk ? '?' : initial(o.av.name));
  if (unk) av.title = '가수 미상'; else av.style.background = 'hsl(' + (o.av.ch * 30 + 8) + ',42%,42%)';
  av.setAttribute('aria-hidden', 'true');
  li.append(cb, av, a);
  if (o.lyr) li.append(link(search2(o.lyr), 'sc', '가사'));
  if (o.sheet) li.append(link(search2(o.sheet.q), 'sc', '악보'));
  const g = link(o.go || o.href, 'go' + (o.srch ? ' srch' : ''), o.srch ? '🔍' : '▶'); g.title = o.srch ? '유튜브 검색 (영상 미지정)' : '바로 재생';
  if (!o.guide) { li.append(g); return li; }
  li.style.flexWrap = 'wrap';
  const gb = el('button', 'btn line gbtn', '설명'); gb.type = 'button';
  const gd = el('div', 'summ gdesc'); gd.hidden = true;
  gd.append(el('b', null, '교재 p.' + o.guide.p + ' 감상 가이드 요약'), el('br'), o.guide.t);
  if (SNDG[o.title]) gd.append(el('br'), soundToggle(SNDG[o.title]).button, soundToggle.last);
  gb.onclick = () => { gd.hidden = !gd.hidden; if (gd.hidden) stopAud(); gb.textContent = gd.hidden ? '설명' : '설명 닫기'; };
  li.append(gb, g, gd);
  return li;
}

// "소리 듣기" 버튼과 그 아래에 펼쳐지는 패널
function soundToggle(build) {
  const button = el('button', 'btn line', '🎹 소리 듣기'), box = el('div', 'snd');
  let made = false;
  button.type = 'button'; box.hidden = true;
  button.onclick = () => {
    if (!made) { made = true; build(box); }
    box.hidden = !box.hidden;
    if (box.hidden) stopAud();
    button.textContent = box.hidden ? '🎹 소리 듣기' : '🎹 소리 닫기';
  };
  soundToggle.last = box;
  return { button, box };
}

function ol(rows) { const o = el('ol'); rows.forEach(r => o.append(r)); return o; }
function updateProg() {
  const p = document.getElementById('prog'); if (!p) return;
  const boxes = document.querySelectorAll('#review input[type=checkbox]');
  let c = 0; boxes.forEach(b => { if (b.checked) c++; });
  p.textContent = '들음 ' + c + ' / ' + boxes.length;
}

function songRow(s, page, sheet) {
  sheet = sheet || SHEET[s[1]];
  const sub = s[0] + (s[3] ? ' · ' + s[3] : '') + (page ? ' · p.' + page : '') + (sheet ? ' · 교재 p.' + sheet + ' 악보 수록' : '');
  return row({ key: s[2] || s[1], title: s[1], sub, href: s[2] ? rep(s[2]) : search(s[1] + ' ' + s[0]), tag: ['k', '감상곡'], guide: GUIDE[s[1]], av: { ch: partOf[s[2] || s[1]], name: s[0] }, srch: !s[2], lyr: s[1] + ' ' + s[0] + ' lyrics', sheet: sheet ? { q: s[1] + ' ' + s[0] + ' sheet music' } : null });
}

// 리듬·화성·창법·악기
function glance(n) {
  const g = GENRES.find(x => parseInt(x.chapter, 10) === n);
  const items = g ? [['리듬', g.rhythm], ['화성·형식', g.harmony], ['창법', g.vocalStyle]].filter(x => x[1]) : [];
  if (!items.length && !INST[n]) return null;
  const box = el('dl', 'glance');
  items.forEach(([k, v]) => box.append(el('dt', null, k), el('dd', null, v)));
  if (INST[n]) {
    const dd = el('dd', 'inst');
    INST[n].forEach(x => dd.append(el('span', 'chip', x)));
    box.append(el('dt', null, '악기'), dd);
  }
  return box;
}

// 핵심 용어: 사전 원고에서 만든 data/terms.js
function terms(n) {
  const list = TERMS[String(n).padStart(2, '0')] || [];
  const cats = [['M', '이론·리듬·형식'], ['T', '연주·창법'], ['G', '장르·양식'], ['S', '산업·매체·문화']];
  const wrap = el('div');
  cats.forEach(([c, name]) => {
    const hit = list.filter(t => t[1] === c);
    if (!hit.length) return;
    const d = el('details', 'terms');
    d.append(el('summary', null, name + ' ' + hit.length + '개'));
    const dl = el('dl');
    hit.forEach(([term, , def]) => {
      const a = el('a', null, term); a.href = siteUrl('사전.html') + '#' + encodeURIComponent(term);
      const dt = el('dt'); dt.append(a);
      dl.append(dt, el('dd', null, def));
    });
    d.append(dl);
    wrap.append(d);
  });
  return wrap;
}

// 소제목 바로가기. groups: [{id, text, subs: [{id, text}]}]
function toc(groups) {
  const box = el('div', 'toc');
  const a = (x, cls) => { const e = el('a', cls, x.text); e.href = '#' + x.id; return e; };
  groups.forEach(g => {
    const line = el('p');
    if (g.id) line.append(a(g, 'sec'));
    g.subs.forEach(s => line.append(a(s)));
    box.append(line);
  });
  return box;
}

// 본문의 절(h3)과 소제목(굵은 글씨만 있는 문단)에 id 를 붙여 목록을 만든다. 본문 파일은 고치지 않는다
function bookToc(book) {
  const groups = [];
  const text = e => { const c = e.cloneNode(true); c.querySelectorAll('.pg').forEach(x => x.remove()); return c.textContent.trim(); };
  let n = 0;
  book.querySelectorAll(':scope > h3, :scope > p').forEach(e => {
    const isSection = e.tagName === 'H3';
    const strong = !isSection && e.querySelector(':scope > strong');
    if (!isSection && !(strong && strong.textContent.trim() === text(e))) return;
    const item = { id: 'b' + (++n), text: text(e), subs: [] };
    e.id = item.id; e.classList.add('bh');
    if (isSection) groups.push(item);
    else { if (!groups.length) groups.push({ subs: [] }); groups[groups.length - 1].subs.push(item); }
  });
  return toc(groups);
}

function viewChapter(root, n) {
  const [name, songs] = PARTS[n - 1];
  const bar = el('div', 'bar');
  const head = el('h2', null, n + '장. ' + name); head.style.margin = '0';
  bar.append(head, link(yt + songs.map(s => s[2]).filter(Boolean).join(','), 'btn', '▶ 이 장 감상곡 재생'));
  root.append(bar);
  const pr = el('div', 'prog'); pr.id = 'prog'; root.append(pr);
  root.append(toc(DETAIL[n].map((sc, si) => ({ id: 's' + (si + 1), text: sc.sec, subs: sc.subs.map((sb, bi) => ({ id: 's' + (si + 1) + '-' + (bi + 1), text: sb.h })) }))));
  const gl = glance(n); if (gl) root.append(el('h3', null, '한눈에'), gl);

  DETAIL[n].forEach((sc, si) => {
    const ids = [];
    sc.subs.forEach(sb => sb.songs.forEach(x => { const id = x.k ? byTitle[x.k][2] : x.v; if (id) ids.push(id); }));
    const h3 = el('h3'); h3.id = 's' + (si + 1); h3.append(el('span', null, sc.sec));
    if (ids.length) h3.append(link(yt + ids.slice(0, 50).join(','), 'btn line', '▶ 이 절 재생 (' + ids.length + '곡)'));
    root.append(h3);
    sc.subs.forEach((sb, bi) => {
      const h4 = el('h4'); h4.id = 's' + (si + 1) + '-' + (bi + 1); h4.append(el('span', null, sb.h));
      const sids = sb.songs.map(x => x.k ? byTitle[x.k][2] : x.v).filter(Boolean);
      if (sids.length >= 2) h4.append(link(yt + sids.slice(0, 50).join(','), 'btn line', '▶ 재생 (' + sids.length + '곡)'));
      root.append(h4);
      if (sb.s) root.append(el('div', 'summ', sb.s));
      const snd = SND[n + ':' + sb.h];
      if (snd) { const t = soundToggle(snd); h4.append(t.button); root.append(t.box); }
      if (!sb.songs.length) return;
      root.append(ol(sb.songs.map(x => {
        if (x.k) return songRow(byTitle[x.k], x.p, x.sheet);
        const q = (x.a ? x.a + ' ' : '') + x.t;
        return row({ key: 'm:' + x.t, title: x.t, sub: (x.a || '') + (x.a && x.n ? ' · ' : '') + (x.n || '') + (x.p ? ' · p.' + x.p : '') + (x.sheet ? ' · 교재 p.' + x.sheet + ' 악보 수록' : '') + (x.v ? ' · 반복 재생' : ' · 유튜브 검색'), href: x.v ? rep(x.v) : search(q), tag: x.g === '추천' ? ['r', '추천'] : ['m', '본문 언급'], srch: !x.v, av: { ch: n - 1, name: x.a }, lyr: x.nolyr ? null : q + ' lyrics', sheet: x.sheet ? { q: x.t + ' ' + (x.a || '') + ' sheet music' } : null });
      })));
    });
  });

  root.append(el('h3', null, '핵심 용어'), terms(n));
  root.append(el('p', 'note', '본문 언급곡은 유튜브 검색 결과로 연결되며, ‘재생’ 버튼은 영상 주소가 확인된 곡만 이어서 재생합니다. ‘가사’·‘악보’ 버튼은 웹 검색 결과를 엽니다. 들음 표시는 이 브라우저에만 저장됩니다.'));
}

// 장 페이지 시작: 메뉴 + 탭 + 요점. 주소의 #자리가 본문 안이면 본문 탭을 연다
function startChapter() {
  const site = document.getElementById('site'), book = document.getElementById('book');
  const n = +site.dataset.ch;
  const tabs = el('div', 'tabs'), review = el('div'); review.id = 'review';
  const slides = (typeof SLIDES !== 'undefined' && SLIDES[n]) ? slideViewer(n, SLIDES[n]) : null;
  // 요점은 항상, 슬라이드는 있는 장만, 본문은 휴대폰 서버(serve.js)가 빼지 않을 때만
  const views = [['요점', review], ...(slides ? [['슬라이드', slides.root]] : []), ...(window.BOOK_HIDDEN ? [] : [['본문', book]])];
  const buttons = views.map(([t], i) => {
    const b = el('button', null, t); b.type = 'button';
    b.onclick = () => { show(i); scrollTo(0, 0); };
    tabs.append(b); return b;
  });
  function show(i) {
    views.forEach(([, v], k) => { v.hidden = k !== i; });
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (views[i][1] !== review) stopReview();
    if (slides) slides.active(views[i][1] === slides.root);
  }
  const stopReview = () => { if (window.Sound) stopAud(); };
  function followHash() {
    const m = location.hash.match(/^#slide-(\d+)$/);
    if (m && slides) { slides.go(+m[1]); show(views.findIndex(v => v[1] === slides.root)); return; }
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (!target) return;
    const inBook = book.contains(target);
    show(inBook ? views.findIndex(v => v[1] === book) : 0);
    target.scrollIntoView({ block: inBook && !target.classList.contains('bh') ? 'center' : 'start' });
  }
  if (window.BOOK_HIDDEN) book.hidden = true;
  site.append(...(views.length > 1 ? [tabs] : []), review, ...(slides ? [slides.root] : []));
  showMenu(site, n);
  viewChapter(review, n);
  const all = book.querySelector('#all') || book.querySelector('h1');
  if (all) all.after(bookToc(book));
  updateProg();
  show(0);
  addEventListener('hashchange', followHash);
  followHash();
}
// 이 파일의 songRow 등은 감상 화면도 쓴다. 장 페이지에서만 시작한다
if (document.getElementById('book')) startChapter();
