(() => {
  const strip = document.querySelector('.principle-strip');
  const cards = [...strip.children];
  let pinned = null;

  function show(current) {
    cards.forEach(card => {
      const open = card === current;
      card.classList.toggle('expanded', open);
      card.querySelector('button').setAttribute('aria-expanded', open);
      card.querySelector('div').setAttribute('aria-hidden', !open);
    });
  }

  cards.forEach(card => {
    const button = card.querySelector('button');
    card.addEventListener('pointerenter', event => {
      if (!pinned && event.pointerType === 'mouse') show(card);
    });
    button.addEventListener('click', () => {
      pinned = pinned === card ? null : card;
      show(pinned);
    });
  });
  strip.addEventListener('pointerleave', () => show(pinned));
  function reset() {
    pinned = null;
    show(null);
  }
  window.addEventListener('hashchange', reset);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !strip.closest('[hidden]')) reset();
  });
})();
