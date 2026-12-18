// 첫 화면의 "주소 복사"와 "홈 화면에 추가" 버튼. 필요한 것: common.js 의 el()
(function () {
  const web = location.protocol.startsWith('http');
  const loopback = /^(localhost|127\.|\[::1\])/.test(location.host);

  // 설치 정보(manifest)는 서버로 열었을 때만 읽을 수 있다
  if (web) {
    const m = el('link'); m.rel = 'manifest'; m.href = siteUrl('app/manifest.webmanifest');
    document.head.append(m);
  }

  // 이 PC나 집 와이파이 주소인지 (아니면 인터넷에 배포한 주소)
  const lan = loopback || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.host);

  // 다른 기기에 알려 줄 주소. 이 PC에서 localhost 로 열었으면 serve.js 가 알려 준 와이파이 주소를 쓴다
  const addresses = () => {
    if (web && loopback && window.LAN_URLS?.length) return window.LAN_URLS;
    return [location.href.split(/[?#]/)[0].replace(/index\.html$/, web ? '' : 'index.html')];
  };

  // http 주소에서는 navigator.clipboard 가 없어서 옛 방식도 쓴다
  async function copy(input) {
    try { await navigator.clipboard.writeText(input.value); return true; } catch (e) {}
    input.focus(); input.select(); input.setSelectionRange(0, input.value.length);
    try { return document.execCommand('copy'); } catch (e) { return false; }
  }

  let prompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });

  const box = document.getElementById('home');
  const button = (text, fn) => { const b = el('button', null, text); b.type = 'button'; b.onclick = fn; return b; };
  const panel = el('div', 'panel'); panel.hidden = true;
  const show = (...nodes) => { panel.replaceChildren(...nodes); panel.hidden = false; };

  const copyButton = button('🔗 사이트 주소 복사', async () => {
    const rows = addresses().map(url => {
      const input = el('input'); input.readOnly = true; input.value = url; input.setAttribute('aria-label', '사이트 주소');
      const state = el('span', 'state'); state.setAttribute('role', 'status');
      const row = el('p', 'addr');
      row.append(input, button('복사', async () => { state.textContent = (await copy(input)) ? '복사했습니다' : '길게 눌러 직접 복사하세요'; }), state);
      return row;
    });
    const nodes = [...rows];
    if (!web) nodes.push(el('p', 'note', '이 주소는 이 PC에서만 열립니다. 휴대폰용 주소는 휴대폰으로보기.cmd 를 실행하면 나옵니다.'));
    else if (lan) nodes.push(el('p', 'note', '같은 와이파이에서, PC의 휴대폰으로보기.cmd 창이 열려 있는 동안 쓸 수 있습니다.'));
    show(...nodes);
    rows[0].querySelector('button').click();
  });

  const installButton = button('📲 홈 화면에 추가', async () => {
    if (prompt) { panel.hidden = true; prompt.prompt(); await prompt.userChoice; prompt = null; return; }
    const ua = navigator.userAgent;
    const steps = !web ? ['휴대폰으로보기.cmd 를 실행합니다.', '휴대폰에서 창에 나온 주소를 연 뒤 이 버튼을 다시 누릅니다.']
      : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
        ? ['Safari 로 이 화면을 엽니다.', '공유 버튼(□↑)을 누릅니다.', '"홈 화면에 추가"를 누릅니다.']
        : /Android/.test(ua)
          ? ['브라우저 오른쪽 위 메뉴(⋮)를 누릅니다. 삼성 인터넷은 아래쪽 ≡ 입니다.', '"홈 화면에 추가"를 누릅니다. 삼성 인터넷은 "현재 페이지 추가 → 홈 화면"입니다.']
          : ['Edge: 메뉴(…) → 앱 → "이 사이트를 앱으로 설치"', 'Chrome: 메뉴(⋮) → 전송, 저장, 공유 → "바로가기 만들기"'];
    const list = el('ol'); steps.forEach(s => list.append(el('li', null, s)));
    show(list);
  });

  // 홈 화면 아이콘으로 연 상태면 추가 버튼은 필요 없다
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  box.append(copyButton, ...(installed ? [] : [installButton]), panel);
})();
