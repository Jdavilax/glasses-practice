// Four ideas to try on the glasses. Every number and name is invented; nothing is connected.
const bar = (percent) => { const i = el('i'); i.style.width = `${percent}%`; return el('div', { className: 'bar' }, i); };
const facts = (rows) => el('dl', {}, ...rows.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })]));
const done = new Set();

const ideas = {
  printer: ['3D printer', () => {
    const say = el('p', { textContent: 'Everything is fine.' });
    return [el('p', { textContent: 'Lamp base' }), el('div', { className: 'big', textContent: '63%' }), bar(63),
      facts([['Time left', '1 h 12 min'], ['Color', 'White']]), say,
      button('alarm', 'Show me an alarm', () => { say.className = 'waiting'; say.textContent = '● Stopped: the white roll is empty.'; })];
  }],
  shop: ['Corner café today', () => [el('div', { className: 'big', textContent: '$1,284' }), el('p', { className: 'dim', textContent: 'sold until 2:00 PM' }),
    facts([['Same day last week', '$1,190'], ['Orders', '96'], ['Working now', 'Ana, Leo, Sam'], ['Low on', 'Oat milk']])]],
  list: ['Closing checklist', () => ['Turn off the grill', 'Lock the back door', 'Count the drawer', 'Set the alarm'].map((t, i) => {
    const b = button(`c${i}`, '', () => { done.has(i) ? done.delete(i) : done.add(i); show(); });
    const show = () => { b.textContent = `${done.has(i) ? '✓' : '○'} ${t}`; b.setAttribute('aria-pressed', done.has(i)); };
    show();
    return b;
  })],
  ask: ['One quick question', () => {
    const say = el('p', { className: 'dim', textContent: 'Practice: nothing is sent.' });
    const pick = (t) => () => { say.className = 'done'; say.textContent = `You picked “${t}”. Practice: nothing was sent.`; };
    return [el('p', { className: 'waiting', textContent: '● Bakery - menu photos · Desk 1' }),
      el('div', { className: 'box', textContent: 'May I use the brighter photo of the lemon cake?' }),
      el('div', { className: 'row' }, button('later', 'Later', pick('Later')), button('no', 'No', pick('No')), button('yes', 'Yes', pick('Yes'))), say];
  }],
};

function render() {
  const { idea, focus } = history.state || {};
  if (idea) app.replaceChildren(head(ideas[idea][0]), ...ideas[idea][1]());
  else app.replaceChildren(head('Ideas to try'), ...Object.entries(ideas).map(([id, [name]]) => button(id, name, () => {
    history.replaceState({ focus: id }, '');
    history.pushState({ idea: id }, '');
    render();
  })));
  (document.getElementById(focus) || app.querySelector('button'))?.focus();
}
window.addEventListener('popstate', render);
render();
