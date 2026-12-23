// 모든 화면이 함께 쓰는 것: 상단 메뉴와 작은 DOM 도우미
const SITE_ROOT = new URL('..', document.currentScript.src).href;
const CHAPTERS = [
  ['01팝', '팝'], ['02컨트리', '컨트리 음악'], ['03블루스', '블루스'], ['04재즈', '재즈'],
  ['05뮤지컬', '뮤지컬'], ['06흑인음악', '흑인음악'], ['07록', '록'], ['08포크', '포크'],
  ['09댄스음악', '댄스 음악'], ['10월드뮤직1', '월드뮤직 Ⅰ - 라틴 아메리카'],
  ['11월드뮤직2_20261128', '월드뮤직 Ⅱ - 아프리카'], ['12월드뮤직3', '월드뮤직 Ⅲ - 유럽'],
];
const siteUrl = p => SITE_ROOT + encodeURI(p);

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function link(href, cls, text) { const a = el('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }

// current: 장 번호(1~12) 또는 'home' | 'songs' | 'compare' | 'dict'
function topMenu(current) {
  const bar = el('div', 'topbar');
  bar.setAttribute('role', 'navigation');
  const add = (text, path, on, title) => {
    const a = el('a', on ? 'on' : null, text);
    a.href = siteUrl(path);
    if (title) a.title = title;
    if (on) a.setAttribute('aria-current', 'page');
    bar.append(a);
  };
  add('타임라인', 'index.html', current === 'home');
  CHAPTERS.forEach(([file, name], i) => add(i + 1 + '장', 'html/대음이해' + file + '.html', current === i + 1, name));
  add('감상곡', '감상.html', current === 'songs');
  add('비교·체험', '비교.html', current === 'compare');
  add('사전', '사전.html', current === 'dict');
  add('퀴즈', '퀴즈.html', current === 'quiz');
  return bar;
}

// 메뉴를 넣고, 좁은 화면에서 지금 화면이 메뉴에 보이게 민다
function showMenu(parent, current) {
  const menu = topMenu(current);
  parent.prepend(menu);
  const on = menu.querySelector('.on');
  if (on) menu.scrollLeft = on.offsetLeft - menu.offsetLeft - menu.clientWidth / 2;
}

function startPage(current, build) {
  showMenu(document.body, current);
  build(document.getElementById('review'));
}
