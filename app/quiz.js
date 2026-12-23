// 용어 퀴즈: 뜻풀이를 보고 용어를 고르는 4지선다. 필요한 것: common.js, data/terms.js
// 틀린 용어는 이 브라우저(localStorage 'quizWrong')에 저장해 "오답만 다시" 풀 수 있다.
(function () {
  // 용어 목록 [{t 용어, c 분류, d 뜻풀이, ch 장}]. 같은 용어는 한 번만
  const all = [], seen = new Set();
  for (const [k, list] of Object.entries(TERMS)) for (const [t, c, d] of list) {
    if (seen.has(t)) continue;
    seen.add(t); all.push({ t, c, d, ch: +k });
  }
  const byTerm = new Map(all.map(q => [q.t, q]));
  const CAT = { G: '장르·양식', I: '악기·장비', T: '연주·창법', M: '이론·리듬·형식', S: '산업·매체·문화', P: '인물', B: '그룹' };
  // 출제 범위: 핵심 용어(기본) · 인물과 그룹 · 전체
  const SCOPES = [['core', '핵심 용어', 'GITMS'], ['people', '인물·그룹', 'PB'], ['every', '전체', 'GITMSPB']];
  let scope = SCOPES[0], pool = all;

  let wrong = {};
  try { wrong = JSON.parse(localStorage.getItem('quizWrong') || '{}'); } catch (e) {}
  const saveWrong = () => { try { localStorage.setItem('quizWrong', JSON.stringify(wrong)); } catch (e) {} };

  const rand = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n, skip) => shuffle(a.filter(x => !skip.has(x.t))).slice(0, n);

  // 정답과 비슷한 오답을 고른다: 같은 장·같은 분류 → 같은 분류 → 같은 장 → 아무거나
  function choices(q) {
    const skip = new Set([q.t]), out = [];
    const take = list => { for (const x of pick(list, 3 - out.length, skip)) { out.push(x); skip.add(x.t); } };
    take(pool.filter(x => x.ch === q.ch && x.c === q.c));
    if (out.length < 3) take(pool.filter(x => x.c === q.c));
    if (out.length < 3) take(pool.filter(x => x.ch === q.ch));
    if (out.length < 3) take(pool);
    return shuffle([q, ...out]);
  }

  // 뜻풀이에 용어가 그대로 나오면 가린다
  const mask = q => q.d.split(q.t).join('○○');

  const inScope = () => all.filter(q => scope[2].includes(q.c));
  let mode = 'all', deck = [], cur = null, locked = false, right = 0, total = 0;
  const root = document.getElementById('review');
  const bar = el('div', 'quizbar'), card = el('div', 'quizcard'), foot = el('div', 'quizfoot');
  root.append(bar, card, foot);

  const wrongCount = () => Object.keys(wrong).filter(t => byTerm.has(t)).length;

  function drawBar() {
    bar.textContent = '';
    const modes = [['all', '출제'], ['wrong', '오답만 ' + wrongCount() + '개']];
    const chips = el('div', 'chips'), scopes = el('div', 'chips');
    SCOPES.forEach(s => {
      const b = el('button', null, s[1] + ' ' + all.filter(q => s[2].includes(q.c)).length); b.type = 'button'; b.dataset.g = '';
      b.setAttribute('aria-pressed', String(s === scope));
      b.onclick = () => { scope = s; pool = inScope(); mode = 'all'; deck = []; right = total = 0; next(); };
      scopes.append(b);
    });
    modes.forEach(([m, label]) => {
      const b = el('button', null, label); b.type = 'button'; b.dataset.g = '';
      b.setAttribute('aria-pressed', String(m === mode));
      b.disabled = m === 'wrong' && !wrongCount();
      b.onclick = () => { mode = m; deck = []; right = total = 0; next(); };
      chips.append(b);
    });
    bar.append(scopes, chips, el('span', 'prog', total ? '이번 판 ' + right + ' / ' + total : ''));
  }

  function next() {
    if (mode === 'wrong' && !deck.length) {
      deck = shuffle(Object.keys(wrong).map(t => byTerm.get(t)).filter(Boolean));
      if (!deck.length) { mode = 'all'; }
    }
    cur = mode === 'wrong' ? deck.pop() : pool[rand(pool.length)];
    locked = false;
    drawBar(); drawCard();
  }

  function drawCard() {
    card.textContent = ''; foot.textContent = '';
    card.append(el('div', 'qmeta', mode === 'wrong' ? '오답 다시 풀기' : '이 뜻풀이에 맞는 용어는?'), el('p', 'qtext', mask(cur)));
    const list = el('div', 'qchoices');
    choices(cur).forEach((x, i) => {
      const b = el('button', 'qc', (i + 1) + '. ' + x.t); b.type = 'button'; b.dataset.t = x.t;
      b.onclick = () => answer(b, x);
      list.append(b);
    });
    card.append(list);
  }

  function answer(btn, x) {
    if (locked) return;
    locked = true; total++;
    const ok = x.t === cur.t;
    if (ok) { right++; delete wrong[cur.t]; } else { wrong[cur.t] = (wrong[cur.t] || 0) + 1; }
    saveWrong();
    card.querySelectorAll('.qc').forEach(b => {
      b.disabled = true;
      if (b.dataset.t === cur.t) b.classList.add('ok');
      else if (b === btn) b.classList.add('bad');
    });
    const info = el('div', 'qinfo ' + (ok ? 'ok' : 'bad'));
    const a = el('a', null, cur.t); a.href = siteUrl('사전.html') + '#' + encodeURIComponent(cur.t);
    info.append(el('b', null, ok ? '정답! ' : '오답. '), '정답은 ', a, ' · ' + cur.ch + '장 · ' + CAT[cur.c] + (ok ? '' : ' (오답에 저장했습니다)'));
    const nx = el('button', 'btn', mode === 'wrong' && !deck.length && ok ? '마무리' : '다음 문제 ›'); nx.type = 'button';
    nx.onclick = next;
    foot.append(info, nx);
    drawBar();
    nx.focus();
  }

  // 1~4 로 고르고 Enter 로 넘긴다
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^[1-4]$/.test(e.key) && !locked) { const b = card.querySelectorAll('.qc')[+e.key - 1]; if (b) b.click(); }
    else if (e.key === 'Enter' && locked && document.activeElement.tagName !== 'BUTTON') next();
  });

  pool = inScope();
  next();
})();


