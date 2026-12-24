(() => {
  const grids = '#providerGrid, #furnitureGrid, .product-cards';
  const observed = new WeakSet();
  function animateCards(grid) {
    [...grid.children].forEach((card,index) => {
      if (!card.matches('article,.provider-card,.furniture-card') || card.classList.contains('listing-arrival')) return;
      card.style.setProperty('--listing-order', Math.min(index,8));
      card.classList.add('listing-arrival');
    });
  }
  function connectGrids() {
    for (const grid of document.querySelectorAll(grids)) {
      if (observed.has(grid)) continue;
      observed.add(grid);
      animateCards(grid);
      new MutationObserver(() => animateCards(grid)).observe(grid,{childList:true});
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    connectGrids();
    const home = document.querySelector('body.site-experience #main');
    if (home) new MutationObserver(connectGrids).observe(home,{childList:true});
  });
})();
