// 0.8.1 (jsdom): closing the mini player stops YouTube's next-video countdown — only for a video at its end.
const fs = require('fs');
const { JSDOM } = require('jsdom');
const stop = fs.readFileSync(process.argv[2], 'utf8');
let failures = 0;
const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) failures++; };
function run(ended) {
  const dom = new JSDOM('<html><body><div id="movie_player" class="html5-video-player"><video></video><button class="ytm-autonav-cancel-button" id="c">Cancel</button></div></body></html>', { url: 'https://m.youtube.com/watch?v=aaaaaaaaaaa', runScripts: 'outside-only' });
  const w = dom.window, d = w.document;
  Object.defineProperty(d.querySelector('video'), 'ended', { value: ended });
  let stopped = 0, cancelled = 0;
  d.getElementById('movie_player').stopVideo = () => stopped++;
  d.getElementById('c').addEventListener('click', () => cancelled++);
  return { r: w.eval(stop), stopped, cancelled };
}
const e = run(true);
check('ended video: countdown cancelled and player stopped', e.r === 'stopped' && e.stopped === 1 && e.cancelled === 1);
const p = run(false);
check('video not at its end: left alone', p.r === 'playing' && p.stopped === 0 && p.cancelled === 0);
if (failures) { console.log(failures + ' failed'); process.exit(1); }
process.exit(0);
