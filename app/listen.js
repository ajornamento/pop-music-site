// 감상곡 화면: 장별 감상곡을 한자리에서 듣고 체크한다. songRow 등은 review.js 에 있다.
function viewListen(root) {
  const play = songs => yt + songs.map(s => s[2]).filter(Boolean).join(',');
  const bar = el('div', 'bar');
  const pr = el('span', 'prog'); pr.id = 'prog';
  bar.append(link(play(flat), 'btn', '▶ 감상곡 ' + flat.length + '곡 처음부터 끝까지'), pr);
  root.append(bar);
  PARTS.forEach(([name, songs], i) => {
    const h = el('h3'), a = el('a', 'ch', (i + 1) + '장. ' + name);
    a.href = siteUrl('html/대음이해' + CHAPTERS[i][0] + '.html');
    h.append(a, link(play(songs), 'btn line', '이 장만 재생'));
    root.append(h, ol(songs.map(s => songRow(s))));
  });
  root.append(el('p', 'note', '곡을 누르면 그 곡 하나가 반복 재생됩니다(같은 영상을 이어 붙인 임시 재생목록). 체크 표시는 이 브라우저에만 저장됩니다.'));
}
startPage('songs', root => { viewListen(root); updateProg(); });
