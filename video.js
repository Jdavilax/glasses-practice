// Two tests: YouTube's own embedded player, and a plain video file made for this page. Nothing is downloaded from YouTube.
const YOUTUBE_ID = 'aqz-KE-bpKQ'; // "Big Buck Bunny", published by Blender, free to show
const ERRORS = { 2: 'wrong video number', 5: 'the player cannot run here', 100: 'video not found', 101: 'the owner does not allow it here', 150: 'the owner does not allow it here', 153: 'YouTube could not tell which page is asking' };
const button = (id, text, onclick) => el('button', { id, textContent: text, onclick });
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let timer;

function menu() {
  clearInterval(timer);
  app.replaceChildren(el('h1', { textContent: 'Video test' }),
    button('yt', 'Test 1: YouTube video', () => { history.pushState('youtube', ''); render(); }),
    button('file', 'Test 2: plain video', () => { history.pushState('file', ''); render(); }),
    el('p', { className: 'dim', textContent: 'In each test: do you see it move, and do you hear it?' }));
  app.querySelector('button').focus();
}

// The buttons sit under the player: YouTube does not allow anything on top of it.
function test(make) {
  const say = el('p', { textContent: 'Loading…' });
  say.setAttribute('role', 'status');
  const holder = el('div', { id: 'player' }, el('div'));
  const play = button('play', 'Play', () => p?.toggle());
  app.replaceChildren(holder, say, el('div', { className: 'row' }, button('rew', '− 10 s', () => p?.skip(-10)), play, button('fwd', '+ 10 s', () => p?.skip(10))));
  play.focus();
  let error = '';
  const p = make(holder, (text) => { error = text; say.textContent = text; });
  clearInterval(timer);
  timer = setInterval(() => {
    const now = p.now();
    if (error || !now) return;
    play.textContent = now.playing ? 'Pause' : 'Play';
    say.textContent = `${now.playing ? 'Playing' : 'Ready'} ${clock(now.at)} · sound ${now.muted ? 'OFF' : 'on'}`;
  }, 500);
}

function file(holder, fail) {
  const v = el('video', { src: 'clip.mp4', playsInline: true, preload: 'metadata' });
  v.onerror = () => fail('Did not work: this video file cannot play here.');
  holder.replaceChildren(v);
  return {
    toggle: () => (v.paused ? v.play().catch((e) => fail(`Did not start: ${e.name}`)) : v.pause()),
    skip: (s) => { v.currentTime = Math.max(0, v.currentTime + s); },
    now: () => ({ playing: !v.paused, at: v.currentTime, muted: v.muted }),
  };
}

function youtube(holder, fail) {
  let yt;
  const start = () => {
    if (!holder.isConnected) return; // he went back before it loaded
    const player = new YT.Player(holder.firstChild, {
      width: '100%', height: '100%', videoId: YOUTUBE_ID,
      playerVars: { playsinline: 1, origin: location.origin },
      events: {
        onReady: () => { yt = player; player.getIframe().tabIndex = -1; },
        onError: (e) => fail(`Did not work: ${ERRORS[e.data] || 'unknown reason'} (${e.data}).`),
      },
    });
  };
  if (window.YT?.Player) start();
  else {
    window.onYouTubeIframeAPIReady = start;
    document.head.append(el('script', { src: 'https://www.youtube.com/iframe_api', onerror: () => fail('Did not work: YouTube could not be reached.') }));
  }
  return {
    toggle: () => yt && (yt.getPlayerState() === 1 ? yt.pauseVideo() : yt.playVideo()),
    skip: (s) => yt?.seekTo(Math.max(0, yt.getCurrentTime() + s), true),
    now: () => yt && { playing: yt.getPlayerState() === 1, at: yt.getCurrentTime() || 0, muted: yt.isMuted() },
  };
}

function render() {
  if (history.state === 'youtube') test(youtube);
  else if (history.state === 'file') test(file);
  else menu();
}
window.addEventListener('popstate', render);
render();
