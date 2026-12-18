// 감상 화면(artifact)과 책 페이지가 함께 쓰는 소리 엔진 (Web Audio 합성).
// 음 데이터는 data.js (window.SOUND_DATA) 에 있고 document/악보/build.js 가 만든다.
// 음표: [시작, 길이, 음, 세기, 옵션]  시작·길이는 4분음표 단위, 음은 MIDI 번호 또는 화음 배열(타악기는 GM 번호)
(function () {
  'use strict';
  var ctx = null, out = null, timer = null, token = 0, noiseBuf = null;

  function freq(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function audio() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function env(t, dur, vol, attack) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    g.connect(out);
    return g;
  }
  function shaper(dest) {
    var w = ctx.createWaveShaper(), curve = new Float32Array(256);
    for (var i = 0; i < 256; i++) curve[i] = Math.tanh((i / 128 - 1) * 8);
    w.curve = curve;
    w.connect(dest);
    return w;
  }
  function osc(type, f1, f2, t, dur, vol, dest) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(dest || env(t, dur, vol));
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function noise(t, dur, type, f, vol) {
    if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource(), flt = ctx.createBiquadFilter();
    s.buffer = noiseBuf;
    flt.type = type;
    flt.frequency.value = f;
    s.connect(flt);
    flt.connect(env(t, dur, vol));
    s.start(t);
    s.stop(t + dur + 0.03);
  }

  // 타악기 (GM 번호)
  function drum(k, t, v) {
    if (k === 36) osc('sine', 140, 45, t, 0.25, 0.9 * v);                                   // 큰북
    else if (k === 41) osc('sine', 90, 55, t, 0.4, 0.9 * v);                                // 수르도
    else if (k === 38) { noise(t, 0.16, 'bandpass', 1800, 0.7 * v); osc('triangle', 200, 150, t, 0.1, 0.3 * v); } // 스네어
    else if (k === 37) { osc('square', 900, 0, t, 0.05, 0.25 * v); noise(t, 0.04, 'bandpass', 2500, 0.5 * v); }   // 림샷
    else if (k === 42) noise(t, 0.05, 'highpass', 7000, 0.3 * v);                           // 하이햇
    else if (k === 46) noise(t, 0.2, 'highpass', 7000, 0.25 * v);                           // 열린 하이햇
    else if (k === 44) noise(t, 0.08, 'highpass', 5000, 0.35 * v);                          // 발 하이햇
    else if (k === 49) noise(t, 0.7, 'highpass', 4000, 0.4 * v);                            // 크래시
    else if (k === 51) noise(t, 0.25, 'bandpass', 6500, 0.2 * v);                           // 라이드
    else if (k === 82) noise(t, 0.06, 'highpass', 5000, 0.22 * v);                          // 셰이커
    else if (k === 56) osc('square', 800, 0, t, 0.14, 0.18 * v);                            // 카우벨
    else if (k === 75) osc('sine', 2400, 0, t, 0.09, 0.6 * v);                              // 클라베
  }

  var VOICE = { piano: ['triangle', 0.3], guitar: ['sawtooth', 0.09], bass: ['triangle', 0.55], brass: ['sawtooth', 0.11], fuzz: ['sawtooth', 0.16] };

  function tone(inst, n, t, dur, v) {
    var voice = VOICE[inst] || VOICE.piano;
    var g = env(t, Math.max(dur, 0.08) + 0.05, voice[1] * v);
    osc(voice[0], freq(n), 0, t, Math.max(dur, 0.08), 0, inst === 'fuzz' ? shaper(g) : g);
  }
  // 설명용 예시의 화음: 파형을 고를 수 있고 디스토션을 걸 수 있다
  function chord(ns, t, dur, v, opt) {
    var d = Math.max(dur, 0.06), g = env(t, d, v * 1.4 / ns.length, 0.01), dest = opt.x ? shaper(g) : g;
    ns.forEach(function (n) { osc(opt.w || 'triangle', freq(n), 0, t, d, 0, dest); });
  }
  // 길게 끄는 선율음. opt.to 가 있으면 그 음까지 밀어올리거나 끌어내린다
  function lead(n, t, dur, opt) {
    var o = ctx.createOscillator(), g = ctx.createGain(), f = freq(n);
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, t);
    if (opt.to !== undefined && opt.to !== n) {
      o.frequency.setValueAtTime(f, t + 0.02);
      o.frequency.linearRampToValueAtTime(freq(opt.to), t + (opt.sl || dur * 0.8));
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.35, t + 0.03);
    g.gain.setValueAtTime(0.35, t + dur - 0.12);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function length(p) { return p.bars * p.sig[0] * 4 / p.sig[1]; }

  function schedule(p, t0, spb, on) {
    var count = 0;
    p.tracks.forEach(function (tr, i) {
      if (on && on.length && !on[i]) return;
      tr.notes.forEach(function (nt) {
        var t = t0 + nt[0] * spb, d = nt[1] * spb, v = nt[3] === undefined ? 0.7 : nt[3], opt = nt[4] || {};
        var ns = [].concat(nt[2]);
        if (tr.inst === 'chd') chord(ns, t, d, v, opt);
        else ns.forEach(function (n) {
          if (tr.inst === 'drum') drum(n, t, v);
          else if (tr.inst === 'lead') lead(n, t, d, opt);
          else tone(tr.inst, n, t, d, v);
        });
        count += ns.length;
      });
    });
    return count;
  }

  function stop() {
    token++;
    clearTimeout(timer);
    timer = null;
    if (out) { out.disconnect(); out = null; }
  }

  // ids: 패턴 이름 또는 이름 배열(이어서 재생)
  // opt: bpm(수 또는 함수), loops, again(한 번 끝날 때마다 반복 여부를 묻는 함수), on(성부 켜짐 배열),
  //      labels([{b}]), onLabel(i), onEnd(), gain(음량 배수, 기본 1)
  function play(ids, opt) {
    opt = opt || {};
    stop();
    var list = [].concat(ids).map(function (id) { return window.SOUND_DATA[id]; });
    if (!audio() || list.some(function (p) { return !p; })) return 0;
    out = ctx.createGain();
    out.gain.value = 0.9 * (opt.gain || 1);
    out.connect(ctx.destination);
    var my = token, count = 0, loops = opt.again ? 1 : opt.loops || 1;
    function bpm() { return (typeof opt.bpm === 'function' ? opt.bpm() : opt.bpm) || list[0].bpm; }
    function pass(t0) {
      var spb = 60 / bpm(), t = t0, offset = 0;
      for (var l = 0; l < loops; l++) {
        list.forEach(function (p) { count += schedule(p, t, spb, opt.on && opt.on()); t += length(p) * spb; });
      }
      var total = list.reduce(function (s, p) { return s + length(p); }, 0);
      (opt.labels || []).forEach(function (lb, i) {
        for (var l = 0; l < loops; l++) {
          setTimeout(function () { if (token === my && opt.onLabel) opt.onLabel(i); }, (t0 - ctx.currentTime + (l * total + lb.b) * spb) * 1000);
        }
      });
      offset = (t - ctx.currentTime) * 1000;
      if (opt.again) {
        timer = setTimeout(function () {
          if (opt.again()) pass(Math.max(t, ctx.currentTime));
          else setTimeout(end, 750);
        }, Math.max(0, offset - 150));
      } else setTimeout(end, offset + 300);
    }
    function end() { if (token === my && opt.onEnd) opt.onEnd(); }
    pass(ctx.currentTime + 0.1);
    return count;
  }

  window.Sound = { play: play, stop: stop, audio: audio };
})();
