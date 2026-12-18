// 비교·체험 화면: 12장 비교표(data/timeline.js, data/review.js)와 청각 체험실.
// 체험실은 요점의 소리 패널(app/sounds.js)과 본문의 악보(sound/data.js, html/score/player.js)를 주제별로 모은다.
function compareTable() {
  const cols = ['리듬', '화성·형식', '창법', '악기'];
  const table = el('table', 'compare'), head = el('tr');
  ['장', ...cols].forEach(t => head.append(el('th', null, t)));
  const body = el('tbody');
  CHAPTERS.forEach(([file, name], i) => {
    const n = i + 1, g = GENRES.find(x => parseInt(x.chapter, 10) === n) || {};
    const tr = el('tr'), th = el('th'), a = el('a', null, n + '장 ' + name);
    a.href = siteUrl('html/대음이해' + file + '.html');
    th.append(a); tr.append(th);
    [g.rhythm, g.harmony, g.vocalStyle, (INST[n] || []).join(', ')].forEach((v, k) => {
      const td = el('td', v ? null : 'none', v || '—'); td.dataset.label = cols[k]; tr.append(td);
    });
    body.append(tr);
  });
  const thead = el('thead'); thead.append(head);
  table.append(thead, body);
  return table;
}

// 항목: t 제목, ch 장, p 요점 패널(SND 키), g 곡 패널(SNDG 키), s 본문 악보, b 따로 둔 버튼 [이름, 패턴, 반복], d 설명
const LAB = [
  ['리듬', [
    { t: '8비트와 스트러밍', ch: 2, s: ['strum', 'beat8'] },
    { t: '백비트 (2·4박 강세)', ch: 2, b: [['🎹 백비트', 'ex-backbeat', 4]], d: '약박인 2·4박에 강세를 둔다. 컨트리·소울·록에 나온다. (설명용 예시)' },
    { t: '셔플', ch: 3, s: ['shuffle'], d: '셋잇단음표를 이어 치는 리듬. 리듬 앤 블루스의 특징이다.' },
    { t: '스윙과 스트레이트', ch: 4, p: '4:스윙의 유행' },
    { t: '16비트 (알앤비)', ch: 6, s: ['beat16rnb'], d: '한 박을 넷으로 나눈다. 블루스는 3연음, 록은 8비트, 알앤비는 16비트.' },
    { t: '펑크(Funk) 그루브', ch: 9, p: '9:제임스 브라운', s: ['funk'] },
    { t: '4비트와 16비트', ch: 9, s: ['beat4-16'], d: '디스코의 4비트와 펑크에 많은 16비트를 이어서 비교한다.' },
    { t: '디스코: 포 온 더 플로어', ch: 9, p: '9:파티 음악', s: ['hotstuff'] },
    { t: '레게', ch: 10, p: '10:레게', s: ['reggae'] },
    { t: '클라베 (3-2 · 2-3 · 룸바)', ch: 10, p: '10:클라베', s: ['clave', 'clave-reverse', 'clave-rumba'] },
    { t: '차차차: <Oye Como Va>', ch: 10, s: ['oye', 'chacha'] },
    { t: '하바네라 (탱고)', ch: 10, p: '10:탱고의 탄생' },
    { t: '삼바', ch: 10, p: '10:삼바의 탄생', s: ['samba', 'samba-snare'] },
    { t: '아프리카: <Kazet>', ch: 11, s: ['kazet'] },
  ]],
  ['화성·형식', [
    { t: '기본 진행 Ⅰ–Ⅳ–Ⅴ–Ⅰ', ch: 1, b: [['🎹 C–F–G–C', 'ex-triad', 2]], d: '3화음만으로 이루어진 기본 진행. 안정적이고 따라 부르기 쉽다.' },
    { t: '블루스 화성: 3화음과 7화음', ch: 3, p: '3:블루스 화성' },
    { t: '12마디 블루스', ch: 3, p: '3:블루스의 형식', s: ['downhearted'] },
    { t: '7화음에서 9화음으로 (텍사스 블루스)', ch: 3, g: 'Stormy Monday', s: ['c-c7-c9', 'stormy'] },
    { t: '두왑 진행 Ⅰ–ⅵ–ⅱ–Ⅴ', ch: 6, p: '6:두왑 스타일', s: ['doowop'] },
    { t: '알앤비 화성: maj9 · sus4', ch: 6, p: '6:컨템퍼러리 알앤비' },
  ]],
  ['음계', [
    { t: '블루스 음계와 블루 노트', ch: 3, p: '3:블루스 음계', s: ['blues-scale', 'blue-note'] },
    { t: '도리아 선법 (모달 재즈)', ch: 4, p: '4:쿨 재즈', s: ['dorian', 'eb-dorian'] },
  ]],
  ['선율·창법·음색', [
    { t: '래그타임: <Maple Leaf Rag>', ch: 4, s: ['maple'] },
    { t: '멜리스마', ch: 6, p: '6:알앤비 창법', s: ['melisma1', 'melisma2'] },
    { t: "피아노 리프: <What'd I Say>", ch: 6, s: ['whatd'] },
    { t: '기타 리프: <Satisfaction>', ch: 7, s: ['satisfaction'] },
    { t: '디스토션 (헤비메탈)', ch: 7, p: '7:하드록 또는 헤비메탈' },
  ]],
];

const chapterUrl = (n, hash) => siteUrl('html/대음이해' + CHAPTERS[n - 1][0] + '.html') + '#' + hash;
function goLink(href, text) { const a = el('a', null, text); a.href = href; return a; }

// 요점 패널이 붙어 있는 절의 위치
function summaryAnchor(n, match) {
  for (const [si, sec] of DETAIL[n].entries())
    for (const [bi, sub] of sec.subs.entries()) if (match(sub)) return 's' + (si + 1) + '-' + (bi + 1);
  return '';
}

// 본문의 악보 블록과 같은 모양. 재생 버튼은 html/score/player.js 가 붙인다
function scoreBox(id) {
  const sc = SOUND_DATA[id], box = el('div', 'score');
  box.dataset.score = id;
  if (sc.img) {
    const img = el('img');
    img.src = siteUrl('html/score/img/' + sc.img + '.jpg'); img.alt = '교재 ' + sc.page + '쪽 악보: ' + sc.title; img.loading = 'lazy';
    box.append(img);
  }
  const name = el('div'); name.append(el('b', null, sc.title));
  box.append(name, el('div', 'ctl'), el('p', null, sc.note));
  return box;
}

function card(item) {
  const d = el('details', 'item');
  d.dataset.ch = item.ch;
  const s = el('summary');
  s.append(el('span', 'ch', item.ch + '장'), el('b', null, item.t));
  d.append(s);
  if (item.d) d.append(el('p', null, item.d));
  const panel = item.p ? SND[item.p] : item.g ? SNDG[item.g] : null;
  if (panel) { const box = el('div', 'snd'); panel(box); d.append(box); }
  if (item.b) {
    const row = el('p');
    for (const [text, id, loops] of item.b) {
      const b = el('button', 'btn line', text); b.type = 'button';
      b.onclick = () => Sound.play(id, { loops });
      row.append(b);
    }
    d.append(row);
  }
  for (const id of item.s || []) d.append(scoreBox(id));

  const links = el('p', 'links');
  const at = item.p ? summaryAnchor(item.ch, u => item.ch + ':' + u.h === item.p)
    : item.g ? summaryAnchor(item.ch, u => u.songs.some(x => x.k === item.g)) : '';
  if (at) links.append(goLink(chapterUrl(item.ch, at), item.ch + '장 요점에서 보기 ›'));
  if (item.s && !window.BOOK_HIDDEN) {
    const page = SOUND_DATA[item.s[0]].page;
    links.append(goLink(chapterUrl(item.ch, 'p' + page), item.ch + '장 본문 ' + page + '쪽 ›'));
  }
  if (links.children.length) d.append(links);
  return d;
}

function lab(root) {
  const chips = el('div', 'chips');
  const stop = el('button', 'btn line', '■ 소리 정지'); stop.type = 'button'; stop.onclick = stopAud;
  const bar = el('div', 'bar'); bar.append(chips, stop);
  root.append(bar);

  const groups = LAB.map(([name, items]) => {
    const box = el('section');
    box.append(el('h3', null, name), ...items.map(card));
    root.append(box);
    return box;
  });

  function pick(n) {
    for (const b of chips.children) b.setAttribute('aria-pressed', String(b.dataset.ch === n));
    for (const box of groups) {
      const cards = [...box.querySelectorAll('.item')];
      cards.forEach(c => c.hidden = !!n && c.dataset.ch !== n);
      box.hidden = cards.every(c => c.hidden);
    }
  }
  const chapters = [...new Set(LAB.flatMap(g => g[1].map(x => x.ch)))].sort((a, b) => a - b);
  for (const n of ['', ...chapters.map(String)]) {
    const b = el('button', null, n ? n + '장' : '전체'); b.type = 'button'; b.dataset.ch = n;
    b.onclick = () => { stopAud(); pick(n); };
    chips.append(b);
  }
  pick('');
  const none = CHAPTERS.map((c, i) => i + 1).filter(n => !chapters.includes(n));
  root.append(el('p', 'note', none.join('·') + '장은 교재에 악보나 소리 예시가 없습니다.'));
}

startPage('compare', root => {
  const tabs = el('div', 'tabs'), table = el('div'), sound = el('div');
  table.append(el('h2', null, '12장 비교표'), compareTable(), el('p', 'note', '비교표의 빈칸(—)은 절별 요약에 근거가 없는 항목입니다.'));
  sound.append(el('h2', null, '청각 체험실'));
  lab(sound);
  const views = [['비교표', table, ''], ['청각 체험실', sound, '#lab']];
  const show = i => views.forEach(([, view], k) => { view.hidden = k !== i; tabs.children[k].setAttribute('aria-pressed', String(k === i)); });
  views.forEach(([name, , hash], i) => {
    const b = el('button', null, name); b.type = 'button';
    b.onclick = () => { stopAud(); history.replaceState(null, '', hash || location.pathname); show(i); };
    tabs.append(b);
  });
  root.append(tabs, table, sound);
  show(location.hash === '#lab' ? 1 : 0);
});
