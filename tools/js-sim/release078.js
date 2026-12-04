// 0.7.8 (jsdom): after an ad the video is started again only when it stands by itself — a pause right after a tap stays.
const fs = require('fs');
const { JSDOM } = require('jsdom');
const autoplay = fs.readFileSync(process.argv[2], 'utf8');
let failures = 0;
const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) failures++; };
const dom = new JSDOM('<html><body><div id="movie_player" class="html5-video-player ad-showing"><video id="v"></video></div><button id="pp">pause</button></body></html>',
  { url: 'https://m.youtube.com/watch?v=AdgGvsdHkDs', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document, v = d.getElementById('v'), player = d.getElementById('movie_player');
let paused = false, plays = 0;
Object.defineProperty(v, 'paused', { get: () => paused });
Object.defineProperty(v, 'ended', { value: false });
Object.defineProperty(v, 'readyState', { value: 4 });
Object.defineProperty(v, 'currentTime', { get: () => 6350, set() {} });
v.play = () => { plays++; paused = false; v.dispatchEvent(new w.Event('playing')); return Promise.resolve(); };
v.pause = () => { paused = true; v.dispatchEvent(new w.Event('pause')); };
player.playVideo = () => v.play();
w.eval(autoplay);
setTimeout(() => {
  player.classList.remove('ad-showing'); // the ad is over
  setTimeout(() => {
    d.getElementById('pp').dispatchEvent(new w.Event('click', { bubbles: true })); v.pause(); // you press pause
    const before = plays;
    setTimeout(() => {
      check('pause right after a tap stays (within 12 s after an ad)', paused && plays === before);
      paused = true; v.dispatchEvent(new w.Event('playing')); paused = false; // you play again
      setTimeout(() => {
        paused = true; v.dispatchEvent(new w.Event('pause')); // it stops by itself (no tap)
        setTimeout(() => {
          check('a video that stops by itself after an ad is started again', !paused && plays > before);
          if (failures) { console.log(failures + ' failed'); process.exit(1); }
          process.exit(0);
        }, 1000);
      }, 1000);
    }, 1200);
  }, 900);
}, 900);
