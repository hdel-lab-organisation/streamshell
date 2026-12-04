// 0.7.7 (jsdom): live chat card above new tiles even when a tile's class has "metadata" and the description comes late;
// quality not requested again; the nudge.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const [live, quality, nudge] = [2, 3, 4].map(i => fs.readFileSync(process.argv[i], 'utf8'));
let failures = 0;
const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) failures++; };

// 1. No description yet, only tiles whose class says "metadata": the card goes before the first tile.
const html = `<html><head></head><body><ytm-watch><div class="player-container"><div id="movie_player" class="html5-video-player"><video></video></div></div>
<div id="col"><div id="slot"></div><div id="list"><div id="item1"><yt-lockup-view-model><div class="yt-lockup-metadata-view-model-wiz">first suggestion</div></yt-lockup-view-model></div>
<div id="item2"><yt-lockup-view-model><div class="yt-lockup-metadata-view-model-wiz">second</div></yt-lockup-view-model></div></div></div></ytm-watch></body></html>`;
const dom = new JSDOM(html, { url: 'https://m.youtube.com/watch?v=dQw4w9WgXcQ', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document;
d.getElementById('movie_player').getVideoData = () => ({ isLive: true });
w.eval(live);
const box = () => d.getElementById('streamshell-live-chat');
const firstTile = () => d.querySelector('yt-lockup-view-model');
const above = () => !!(box() && (box().compareDocumentPosition(firstTile()) & 4));
check('no description yet: card before the first suggestion', above());
// 2. The description arrives later, after the card: it stays above the tiles; a card that ended up below a tile moves.
const desc = d.createElement('ytm-slim-video-metadata-section-renderer'); desc.textContent = 'description';
d.getElementById('slot').appendChild(desc);
d.getElementById('list').appendChild(box()); // pushed below the tiles (as YouTube re-renders)
setTimeout(() => {
  check('card below a tile is placed above it again', above());
  check('only one card', d.querySelectorAll('#streamshell-live-chat').length === 1);
  part2();
}, 1700);

function part2() {
  const dm = new JSDOM('<html><body><div id="movie_player"></div></body></html>', { url: 'https://m.youtube.com/watch?v=x', runScripts: 'outside-only' });
  const mp = dm.window.document.getElementById('movie_player');
  let sets = 0; let q = 'hd1080';
  mp.getPlaybackQuality = () => q; mp.setPlaybackQualityRange = () => sets++; mp.setPlaybackQuality = () => sets++;
  check('quality already hd1080: not requested again', dm.window.eval(quality) === 'same' && sets === 0);
  q = 'hd720';
  check('another quality: requested', dm.window.eval(quality) === 'ok' && sets === 2);
  const dn = new JSDOM('<html><body></body></html>', { url: 'https://m.youtube.com/watch?v=x', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() }); // jsdom has no scrolling
  let ev = 0; dn.window.addEventListener('scroll', () => ev++); dn.window.addEventListener('resize', () => ev++);
  check('nudge: scroll and resize given to the page', dn.window.eval(nudge) === 'ok' && ev >= 2);
  if (failures) { console.log(failures + ' failed'); process.exit(1); }
  process.exit(0);
}
