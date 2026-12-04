// 0.8.2 (jsdom): a video without data after the ads is started again, then loaded again; the fullscreen size check.
const fs = require('fs');
const { JSDOM } = require('jsdom');
const [autoplay, size] = [2, 3].map(i => fs.readFileSync(process.argv[i], 'utf8'));
let failures = 0;
const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) failures++; };

// 2. Fullscreen size.
function sized(pw, ph) {
  const dom = new JSDOM('<html><body><div id="fs"><div class="html5-video-player" id="p"></div></div></body></html>', { url: 'https://m.youtube.com/watch?v=x', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  Object.defineProperty(d, 'fullscreenElement', { value: d.getElementById('fs') });
  Object.defineProperty(w, 'innerWidth', { value: 760 }); Object.defineProperty(w, 'innerHeight', { value: 650 });
  d.getElementById('p').getBoundingClientRect = () => ({ width: pw, height: ph });
  let resized = 0; w.addEventListener('resize', () => resized++);
  return { r: w.eval(size), resized };
}
const small = sized(699, 600);
check('fullscreen: player short of the screen -> resize, reported', small.r === 'small|699x600|760x650' && small.resized === 1);
const full = sized(760, 650);
check('fullscreen: player covers the screen -> ok', full.r === 'ok' && full.resized === 0);

// 1. No data after the ads.
const dom = new JSDOM('<html><body><div id="movie_player" class="html5-video-player ad-showing"><video id="v"></video></div></body></html>',
  { url: 'https://m.youtube.com/watch?v=cBAZIYFqsjI', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document, v = d.getElementById('v'), player = d.getElementById('movie_player');
let paused = false, plays = 0, loads = null; const logs = [];
w.__ssDiagLog = m => logs.push(m);
Object.defineProperty(v, 'paused', { get: () => paused });
Object.defineProperty(v, 'ended', { value: false });
Object.defineProperty(v, 'readyState', { value: 0 }); // waiting for data
Object.defineProperty(v, 'currentTime', { get: () => 0, set() {} });
v.play = () => { plays++; paused = false; return Promise.resolve(); };
v.pause = () => { paused = true; v.dispatchEvent(new w.Event('pause')); };
player.playVideo = () => v.play();
player.loadVideoById = o => { loads = o; };
w.eval(autoplay);
setTimeout(() => {
  player.classList.remove('ad-showing'); // ads over, the video waits for data
  setTimeout(() => {
    check('3 s without data: pause + play', logs.includes('autoplay: no data after ad, pause + play') && plays >= 1 && loads === null);
    setTimeout(() => {
      check('6 s without data: loaded again at its place', logs.includes('autoplay: still no data after ad, video loaded again') && loads && loads.videoId === 'cBAZIYFqsjI');
      if (failures) { console.log(failures + ' failed'); process.exit(1); }
      process.exit(0);
    }, 2800);
  }, 4300); // the first round after the ads starts the count (rounds every 0.4 s)
}, 900);
