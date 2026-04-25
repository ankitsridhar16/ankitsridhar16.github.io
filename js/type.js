(function () {
  const el = document.querySelector('.site-title');
  if (!el) return;

  const text = el.textContent;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  el.textContent = '';
  const typed = document.createElement('span');
  typed.className = 'typed';
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.textContent = '▌';
  el.appendChild(typed);
  el.appendChild(cursor);

  if (reduced) {
    typed.textContent = text;
    return;
  }

  let i = 0;
  const speed = 70;
  const tick = () => {
    if (i >= text.length) return;
    typed.textContent += text[i++];
    setTimeout(tick, speed);
  };
  tick();
})();
