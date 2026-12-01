(() => {
  const filterGroup = document.querySelector('.catalog-filters');
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.catalog-grid .service-card')];
  const count = document.getElementById('catalogCount');

  function filterCards(category) {
    let visible = 0;
    cards.forEach(card => {
      const matches = category === 'all' || card.dataset.category === category;
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    filterButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });
    count.textContent = `${visible}개 프로젝트`;
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => filterCards(button.dataset.filter));
  });
  if (filterGroup) filterGroup.hidden = false;

  // Direct links from the home page always reveal their matching system.
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.service-card') && target.hidden) {
      filterCards('all');
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });

})();
