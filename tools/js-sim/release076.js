// 0.7.6 (jsdom): the live chat card goes above new-style recommendations; the watch page "ready" check.
const fs = require('fs');
const { JSDOM } = require('jsdom');
const [live, ready] = [2, 3].map(i => fs.readFileSync(process.argv[i], 'utf8'));
let failures = 0;
const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) failures++; };

// 1. Live chat: description, then the new tiles (yt-lockup-view-model) in the same column.
{
  const html = `<html><head></head><body><ytm-watch><div class="player-container"><div id="movie_player" class="html5-video-player"><video></video></div></div>
<ytm-single-column-watch-next-results-renderer><div id="col"><div id="meta" class="slim-video-metadata">description</div>
<div id="rec"><yt-lockup-view-model>suggested</yt-lockup-view-model></div></div></ytm-single-column-watch-next-results-renderer></ytm-watch></body></html>`;
  const dom = new JSDOM(html, { url: 'https://m.youtube.com/watch?v=dQw4w9WgXcQ', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  d.getElementById('movie_player').getVideoData = () => ({ isLive: true });
  w.eval(live);
  const box = d.getElementById('streamshell-live-chat');
  check('live chat card made', !!box);
  check('live chat card right under the description, above the suggested video', !!box && box.previousElementSibling && box.previousElementSibling.id === 'meta' && box.nextElementSibling && box.nextElementSibling.id === 'rec');
}

// 2. Watch page ready: the right video and something of the watch page under the player.
function readyOn(url, hit) {
  const dom = new JSDOM('<html><body><ytm-watch><div class="player-container" id="pc"></div><div id="title">t</div></ytm-watch><ytm-browse><div id="feed">f</div></ytm-browse></body></html>', { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  d.getElementById('pc').getBoundingClientRect = () => ({ bottom: 230 });
  Object.defineProperty(w, 'innerHeight', { value: 800 });
  d.elementFromPoint = () => d.getElementById(hit) || d.querySelector(hit);
  return w.eval(ready);
}
check('ready: title drawn under the player', readyOn('https://m.youtube.com/watch?v=aaaaaaaaaaa', 'title') === 'ready');
check('empty: only the watch page background', readyOn('https://m.youtube.com/watch?v=aaaaaaaaaaa', 'ytm-watch') === 'empty');
check('empty: still the home feed (prepared player)', readyOn('https://m.youtube.com/watch?v=aaaaaaaaaaa', 'feed') === 'empty');
check('empty: another video', readyOn('https://m.youtube.com/watch?v=bbbbbbbbbbb', 'title') === 'empty');
// 0.7.8: the previous video's page still standing: YouTube has not named the page after this video yet.
function readyTitled(docTitle, videoTitle) {
  const dom = new JSDOM('<html><head><title></title></head><body><ytm-watch><div class="player-container" id="pc"></div><div id="title">t</div></ytm-watch></body></html>', { url: 'https://m.youtube.com/watch?v=aaaaaaaaaaa', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  d.title = docTitle;
  d.getElementById('pc').getBoundingClientRect = () => ({ bottom: 230 });
  Object.defineProperty(w, 'innerHeight', { value: 800 });
  d.elementFromPoint = () => d.getElementById('title');
  const mp = d.createElement('div'); mp.id = 'movie_player'; mp.getVideoData = () => ({ title: videoTitle }); d.body.appendChild(mp);
  return w.eval(ready);
}
check('empty: page still named after the previous video', readyTitled('Old video about cats - YouTube', 'New video: how to cook rice') === 'empty');
check('ready: page named after this video', readyTitled('New video: how to cook rice - YouTube', 'New video: how to cook rice') === 'ready');
if (failures) { console.log(failures + ' failed'); process.exit(1); }
process.exit(0);
