// Shows on the glasses what the glasses can do. It keeps two small notes on the glasses themselves and sends nothing.
const rows = {};
const lines = el('dl');
function set(name, value) {
  rows[name] ??= lines.appendChild(el('dt', { textContent: name })) && lines.appendChild(el('dd'));
  rows[name].textContent = value;
}
const yes = (v) => (v ? 'yes' : 'no');

// Does it remember? Open the page, turn the glasses off and on, open it again: the number must go up.
function remember() {
  try { const n = +(localStorage.getItem('opened') || 0) + 1; localStorage.setItem('opened', n); set('Times opened (memory)', n); } catch { set('Times opened (memory)', 'cannot save'); }
  const c = +(/opened=(\d+)/.exec(document.cookie)?.[1] || 0) + 1;
  document.cookie = `opened=${c}; max-age=2592000; path=/; secure; samesite=strict`;
  set('Times opened (cookie)', /opened=/.test(document.cookie) ? c : 'cannot save');
}

set('Screen', `${innerWidth} x ${innerHeight}`);
set('Browser', /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] || 'other');
remember();
set('Can speak', yes('speechSynthesis' in window));
set('“Hey Meta” tools', yes(document.modelContext || navigator.modelContext));
set('Alerts from a page', yes('Notification' in window && 'PushManager' in window));
set('Works without internet', yes('serviceWorker' in navigator));

// A gap means the glasses put the page to sleep.
let last = Date.now(), gap = 0;
set('Longest sleep', '0 s');
setInterval(() => { const now = Date.now(); gap = Math.max(gap, now - last - 1000); last = now; set('Longest sleep', `${Math.round(gap / 1000)} s`); }, 1000);

const input = el('input', { id: 'write', type: 'text', placeholder: 'Speak or write here', autocomplete: 'off' });
input.setAttribute('aria-label', 'Speak or write here');
input.oninput = input.onchange = () => set('Letters received', input.value.length);
app.append(head('Test my glasses', 'nothing is sent'), lines,
  button('say', 'Speak to me', () => {
    const u = new SpeechSynthesisUtterance('Hello. The glasses can speak.');
    u.onend = () => set('Can speak', 'yes, finished');
    u.onerror = (e) => set('Can speak', e.error);
    speechSynthesis.speak(u);
  }), input);
app.querySelector('button').focus();
