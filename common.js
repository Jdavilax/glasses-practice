// Shared by both pages. Every arrow moves the highlight one step, so it works with the Neural Band and with the one-way swipe on the frame.
const app = document.getElementById('app');

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.repeat) return e.preventDefault(); // a long pinch must not press the next screen too
  const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const items = [...app.querySelectorAll('button, input')].filter((n) => n.offsetParent);
  const at = items.indexOf(document.activeElement);
  const next = items[at < 0 ? 0 : at + step];
  if (next) { next.focus(); next.scrollIntoView({ block: 'nearest' }); }
});
