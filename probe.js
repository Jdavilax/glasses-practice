// Shows on the glasses what the glasses can do. It keeps two small notes on the glasses themselves and sends nothing.
const yes = (v) => (v ? 'yes' : 'no');
const values = new Map();
let last = Date.now(), gap = 0, reading = null;

function set(name, value) {
  values.set(name, value);
  const cell = document.querySelector(`[data-name="${name}"]`);
  if (cell) cell.textContent = value;
}
const table = (...names) => el('dl', {}, ...names.flatMap((name) => {
  const cell = el('dd', { textContent: values.get(name) ?? '' });
  cell.dataset.name = name;
  return [el('dt', { textContent: name }), cell];
}));

// Does it remember? Open the page, turn the glasses off and on, open it again: the number must go up.
function remember() {
  try { const n = +(localStorage.getItem('opened') || 0) + 1; localStorage.setItem('opened', n); set('Times opened (memory)', n); } catch { set('Times opened (memory)', 'cannot save'); }
  const c = +(/opened=(\d+)/.exec(document.cookie)?.[1] || 0) + 1;
  document.cookie = `opened=${c}; max-age=2592000; path=/; secure; samesite=strict`;
  set('Times opened (cookie)', /opened=/.test(document.cookie) ? c : 'cannot save');
}

// The real reader speaks only with a voice kept on the glasses, one per language, so show exactly that.
const voiceFor = (lang) => {
  const all = (window.speechSynthesis?.getVoices() || []).filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  return all.find((v) => v.localService) || all[0];
};
function voices() {
  for (const [name, lang] of [['English voice', 'en'], ['Spanish voice', 'es']]) {
    const v = voiceFor(lang);
    set(name, !v ? 'none' : v.localService ? 'on the glasses' : 'from the internet');
  }
  set('Voices in total', (window.speechSynthesis?.getVoices() || []).length);
}
function speak(lang, text) {
  if (!window.speechSynthesis) return set('Last reading', 'cannot speak');
  const start = Date.now(), secs = () => `${Math.round((Date.now() - start) / 1000)} s`;
  const u = reading = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.voice = voiceFor(lang.slice(0, 2)) || null;
  const mine = (f) => () => { if (reading === u) f(); }; // a newer reading replaces this one
  u.onstart = mine(() => set('Last reading', 'reading…'));
  u.onend = mine(() => set('Last reading', `ended after ${secs()}`));
  u.onerror = (e) => mine(() => set('Last reading', `${e.error}, ${secs()}`))();
  set('Last reading', 'waiting to start');
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
const LONG = Array.from({ length: 10 }, (_, i) => `Sentence number ${i + 1}. The small boat goes past the green island and comes back before dinner.`).join(' ');

const screens = {
  main: () => [head('Test my glasses', 'nothing is sent'),
    table('Screen', 'Browser', 'Times opened (memory)', 'Times opened (cookie)', 'Voices in total', '“Hey Meta” tools', 'Alerts from a page', 'Works without internet', 'Longest sleep'),
    button('next', 'Voice and writing test', () => { history.pushState('voice', ''); render(); })],
  voice: () => {
    const input = el('input', { id: 'write', type: 'text', placeholder: 'Speak or write here', autocomplete: 'off' });
    input.setAttribute('aria-label', 'Speak or write here, invented words only');
    input.oninput = input.onchange = () => set('Letters received', input.value.length);
    return [head('Voice and writing', 'nothing is sent'),
      table('English voice', 'Spanish voice', 'Last reading', 'Letters received'),
      el('div', { className: 'row' },
        button('en', 'English', () => speak('en-US', 'Hello. This is the English voice.')),
        button('es', 'Español', () => speak('es-US', 'Hola. Esta es la voz en español. El barco pequeño vuelve mañana.'))),
      button('long', 'Read ten sentences', () => speak('en-US', LONG)),
      input, el('p', { className: 'waiting', textContent: 'Invented words only. No real names.' })];
  },
};
function render() {
  window.speechSynthesis?.cancel();
  app.replaceChildren(...screens[history.state === 'voice' ? 'voice' : 'main']());
  app.querySelector('button').focus();
}

set('Screen', `${innerWidth} x ${innerHeight}`);
set('Browser', /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] || 'other');
remember();
set('“Hey Meta” tools', yes(document.modelContext || navigator.modelContext));
set('Alerts from a page', yes('Notification' in window && 'PushManager' in window));
set('Works without internet', yes('serviceWorker' in navigator));
set('Letters received', 0);
set('Last reading', '-');
set('Longest sleep', '0 s');
voices();
window.speechSynthesis?.addEventListener?.('voiceschanged', voices); // voices can arrive late
// A gap means the glasses put the page to sleep.
setInterval(() => { const now = Date.now(); gap = Math.max(gap, now - last - 1000); last = now; set('Longest sleep', `${Math.round(gap / 1000)} s`); }, 1000);
window.addEventListener('popstate', render);
render();
