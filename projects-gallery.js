(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = [...document.querySelectorAll('[data-album-tab]')];
  const cards = [...document.querySelectorAll('[data-project-card]')];
  const panel = document.querySelector('#project-photo-panel');
  const description = document.querySelector('#project-album-description');
  const count = document.querySelector('#project-album-count');
  const translate = (value) => window.SBEI18N?.t(value) ?? value;
  const albumCopy = {
    all: ['Sept photos de projets : choisissez une cat\u00e9gorie ou parcourez la galerie compl\u00e8te.', '07 photos'],
    roof: ['Trois installations en toiture, vues de pr\u00e8s et en panorama.', '03 photos'],
    raised: ['Quatre photos de panneaux pos\u00e9s sur des structures inclin\u00e9es ou sur\u00e9lev\u00e9es.', '04 photos'],
    specs: ['Cinq photos comportent une indication de puissance ou de garantie.', '05 photos'],
  };
  let currentAlbum = 'all';

  const showAlbum = (album, focusTab = false) => {
    const activeTab = tabs.find((tab) => tab.dataset.albumTab === album) || tabs[0];
    if (!activeTab) return;
    currentAlbum = activeTab.dataset.albumTab;
    tabs.forEach((tab) => {
      const active = tab === activeTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panel?.classList.add('is-changing');
    cards.forEach((card) => {
      const visible = currentAlbum === 'all' || card.dataset.albums.split(/\s+/u).includes(currentAlbum);
      card.hidden = !visible;
      if (visible && !reduceMotion) {
        card.classList.remove('is-revealed');
        requestAnimationFrame(() => card.classList.add('is-revealed'));
      } else if (visible) {
        card.classList.add('is-revealed');
      }
    });
    panel?.setAttribute('aria-labelledby', activeTab.id);
    const [copy, photoCount] = albumCopy[currentAlbum] || albumCopy.all;
    if (description) description.textContent = translate(copy);
    if (count) count.textContent = translate(photoCount);
    window.setTimeout(() => panel?.classList.remove('is-changing'), reduceMotion ? 0 : 220);
    if (focusTab) activeTab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showAlbum(tab.dataset.albumTab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      showAlbum(tabs[nextIndex].dataset.albumTab, true);
    });
  });
  if (tabs.length) showAlbum('all');

  if (!reduceMotion && 'IntersectionObserver' in window && cards.length) {
    document.body.classList.add('projects-reveal-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -25px 0px' });
    cards.forEach((card) => revealObserver.observe(card));
  }

  const heroSlides = [...document.querySelectorAll('[data-hero-slide]')];
  const heroControls = [...document.querySelectorAll('[data-hero-control]')];
  const hero = document.querySelector('[data-project-hero-reel]');
  let activeHero = 0;
  let heroTimer = null;
  let heroVisible = true;
  let heroHovered = false;

  const selectHero = (index) => {
    if (!heroSlides.length) return;
    activeHero = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((slide, slideIndex) => {
      slide.classList.remove('is-active');
      if (slideIndex === activeHero) {
        void slide.offsetWidth;
        slide.classList.add('is-active');
      }
    });
    heroControls.forEach((control, controlIndex) => {
      const active = controlIndex === activeHero;
      control.classList.toggle('is-active', active);
      control.setAttribute('aria-pressed', String(active));
    });
  };

  const stopHeroTimer = () => {
    if (heroTimer) window.clearInterval(heroTimer);
    heroTimer = null;
  };
  const startHeroTimer = () => {
    stopHeroTimer();
    if (reduceMotion || !heroVisible || heroHovered || heroSlides.length < 2 || document.hidden) return;
    heroTimer = window.setInterval(() => selectHero(activeHero + 1), 6800);
  };

  heroControls.forEach((control) => control.addEventListener('click', () => {
    selectHero(Number(control.dataset.heroControl));
    startHeroTimer();
  }));
  hero?.addEventListener('mouseenter', () => { heroHovered = true; stopHeroTimer(); });
  hero?.addEventListener('mouseleave', () => { heroHovered = false; startHeroTimer(); });
  hero?.addEventListener('focusin', stopHeroTimer);
  hero?.addEventListener('focusout', () => window.setTimeout(startHeroTimer, 1200));
  document.addEventListener('visibilitychange', startHeroTimer);
  if (hero && 'IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      startHeroTimer();
    }, { threshold: 0.12 });
    heroObserver.observe(hero);
  }
  startHeroTimer();

  const dialog = document.querySelector('.project-lightbox');
  if (!dialog) return;
  const image = dialog.querySelector('[data-lightbox-image]');
  const title = dialog.querySelector('[data-lightbox-title]');
  const capacity = dialog.querySelector('[data-lightbox-capacity]');
  const projectDescription = dialog.querySelector('[data-lightbox-description]');
  const imageCount = dialog.querySelector('[data-lightbox-image-count]');
  const imageAltLabel = dialog.querySelector('[data-lightbox-image-alt-label]');
  const previous = dialog.querySelector('[data-lightbox-prev]');
  const next = dialog.querySelector('[data-lightbox-next]');
  let albumPhotos = [];
  let activePhoto = 0;

  const renderPhoto = () => {
    const photo = albumPhotos[activePhoto];
    if (!photo) return;
    image.classList.remove('is-changing');
    void image.offsetWidth;
    image.src = photo.dataset.main;
    image.alt = photo.dataset.mainAlt;
    image.classList.add('is-changing');
    title.textContent = photo.dataset.title;
    capacity.textContent = photo.dataset.capacity;
    projectDescription.textContent = photo.dataset.description;
    imageCount.textContent = `${String(activePhoto + 1).padStart(2, '0')} / ${String(albumPhotos.length).padStart(2, '0')}`;
    imageAltLabel.textContent = translate('Photo de l\u2019installation');
    previous.disabled = albumPhotos.length < 2;
    next.disabled = albumPhotos.length < 2;
  };

  const openProject = (button) => {
    const selected = button.closest('[data-project-card]');
    if (!selected) return;
    albumPhotos = cards.filter((card) => !card.hidden);
    activePhoto = Math.max(0, albumPhotos.indexOf(selected));
    renderPhoto();
    if (!dialog.open) dialog.showModal();
  };

  document.querySelectorAll('[data-project-open]').forEach((button) => {
    button.addEventListener('click', () => openProject(button));
  });
  dialog.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());
  previous?.addEventListener('click', () => {
    activePhoto = (activePhoto - 1 + albumPhotos.length) % albumPhotos.length;
    renderPhoto();
  });
  next?.addEventListener('click', () => {
    activePhoto = (activePhoto + 1) % albumPhotos.length;
    renderPhoto();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' && albumPhotos.length > 1) {
      event.preventDefault();
      activePhoto = (activePhoto + 1) % albumPhotos.length;
      renderPhoto();
    }
    if (event.key === 'ArrowLeft' && albumPhotos.length > 1) {
      event.preventDefault();
      activePhoto = (activePhoto - 1 + albumPhotos.length) % albumPhotos.length;
      renderPhoto();
    }
  });
})();
