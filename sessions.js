// PRACTICE VERSION: every session below is invented. This page has no connection to anything and sends nothing.
const STATUS = {
  waiting: '● Waiting for you',
  working: '▶ Working',
  done: '✓ Done',
};
const READY = { yes: 'Yes, go ahead.', no: 'No, do not do that.', stop: 'Stop now and wait for me.' };
const MAX = 200; // the whole answer must be readable on the confirm screen

const sessions = [
  { id: 'a', name: 'Flower shop - price list', pc: 'Desk 2', status: 'waiting',
    about: 'The new price list is ready. 14 prices changed.', needs: 'May I replace the old list with this one?',
    message: 'The new price list is ready. I changed 14 prices and left the wedding packages as they were.\n\nTwo prices looked wrong in the old list: the small rose box was 4 dollars and the big one was 3 dollars. I think they were switched, so I put the big one at 4 and the small one at 3.\n\nI also moved the summer flowers to their own page, because the first page was too long to read on a phone.\n\nMay I replace the old list with this one?' },
  { id: 'b', name: 'Bike club - ride calendar', pc: 'Laptop 1', status: 'waiting',
    message: 'Two rides fall on the same Saturday. Should I move the short ride to Sunday?' },
  { id: 'c', name: 'Bakery - menu photos', pc: 'Desk 1', status: 'working',
    about: '9 of 12 photos are finished.', needs: 'Nothing right now.',
    message: 'I finished 9 of 12 photos. The next one is the lemon cake. Nothing is needed from you.' },
  { id: 'd', name: 'Book club - sign-up page', pc: 'Desk 3', status: 'working',
    message: 'I am checking the page on a small phone screen. I will tell you when it is done.' },
  { id: 'e', name: 'Garden - watering plan', pc: 'Laptop 1', status: 'done',
    message: 'The watering plan is finished. All 6 checks passed.' },
  { id: 'f', name: 'Pet shop - opening hours', pc: 'Desk 2', status: 'done',
    message: 'The holiday hours are on the practice page. Nothing else is open.' },
];

const statusLine = (s) => el('small', { className: s.status, textContent: `${STATUS[s.status]} · ${s.pc}` });

// Back on the glasses is the browser's Back, so every screen is one history entry. The glasses keep at most five:
// start page, list, message, answer, confirm. That is the limit; a sixth screen would break Back.
function open(state) {
  history.replaceState({ ...history.state, focus: document.activeElement.id }, '');
  history.pushState(state, '');
  render();
}

function pages(box, text) {
  const out = [];
  let page = '';
  for (const word of text.split(/(?<=\s)/)) {
    box.textContent = page + word;
    if (page && box.scrollHeight > box.clientHeight) { out.push(page.trim()); page = word; } else page += word;
  }
  return [...out, page.trim()];
}

const screens = {
  list() {
    const order = Object.keys(STATUS);
    const sorted = [...sessions].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
    app.append(head('My sessions'), el('div', { className: 'list' }, ...sorted.map((s) => {
      const b = button(s.id, s.name, () => open({ screen: 'read', id: s.id }));
      b.append(statusLine(s));
      return b;
    })));
  },

  read(state, s) {
    const box = el('div', { className: 'box' });
    const count = el('span', { className: 'dim' });
    const next = button('next', '', () => show(at + 1 < all.length ? at + 1 : 0));
    app.append(head(s.name), el('div', { className: 'head' }, statusLine(s), count), box,
      el('div', { className: 'row' }, next, button('answer', 'Answer', () => open({ screen: 'answer', id: s.id }))));
    // Short version first, when there is one; the whole message follows on the same screen.
    const short = s.about ? [`${s.about}\n\nNeeds from you:\n${s.needs}`] : [];
    const all = [...short, ...pages(box, s.message)];
    let at;
    function show(n) {
      at = n;
      box.textContent = all[n];
      const isShort = n < short.length;
      count.textContent = isShort ? 'Short version' : `Page ${n + 1 - short.length} of ${all.length - short.length}`;
      next.textContent = isShort ? 'Read it all' : n + 1 < all.length ? 'Next page' : short.length ? 'Short version' : 'First page';
      history.replaceState({ ...history.state, page: n }, '');
    }
    next.hidden = all.length === 1;
    show(Math.min(state.page || 0, all.length - 1));
  },

  answer(state, s) {
    const confirm = (text) => open({ screen: 'confirm', id: s.id, text });
    const note = el('p', { className: 'dim' });
    const input = el('input', { id: 'speak', type: 'text', placeholder: 'Speak or write an answer', autocomplete: 'off', value: state.draft || '' });
    input.setAttribute('aria-label', 'Speak or write an answer');
    const check = button('check', 'Check my answer', () => confirm(input.value.trim()));
    function typed() {
      const n = input.value.trim().length;
      check.hidden = !n || n > MAX;
      note.textContent = n > MAX ? `Too long: ${n} letters, the most is ${MAX}. Say it shorter.` : 'Nothing is sent until you say yes on the next screen.';
      history.replaceState({ ...history.state, draft: input.value }, '');
    }
    input.oninput = input.onchange = typed;
    app.append(head('Your answer'), el('p', { textContent: `To: ${s.name}` }),
      el('div', { className: 'row' }, button('yes', 'Yes', () => confirm(READY.yes)), button('no', 'No', () => confirm(READY.no)), button('stop', 'Stop', () => confirm(READY.stop))),
      input, check, note);
    typed();
  },

  confirm(state, s) {
    app.append(head('Send this answer?'), el('p', { textContent: `To: ${s.name} · ${s.pc}` }),
      el('div', { className: 'box', textContent: `“${state.text}”` }),
      // The safe choice comes first, so a second pinch by accident never sends.
      button('back', 'No, go back', () => history.back()),
      button('send', 'Yes, send', () => {
        s.status = 'working';
        s.message = `Practice: your answer was “${state.text}” Nothing was really sent.`;
        toast('Practice only: nothing was really sent.');
        history.go(-3); // confirm -> answer -> read -> list
      }));
  },
};

function render() {
  const state = history.state?.screen ? history.state : { ...history.state, screen: 'list' };
  app.replaceChildren();
  screens[state.screen](state, sessions.find((s) => s.id === state.id));
  const first = [...app.querySelectorAll('button, input')].find((n) => n.offsetParent);
  const target = document.getElementById(state.focus) || first;
  target.focus();
  target.scrollIntoView({ block: 'nearest' });
}

function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 4500);
}

window.addEventListener('popstate', render);
render();
