const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
const menuLabel = (isOpen) => window.SBEI18N?.t(isOpen ? 'Fermer le menu' : 'Ouvrir le menu') ?? (isOpen ? 'Fermer le menu' : 'Ouvrir le menu');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', menuLabel(!isOpen));
  navigation?.classList.toggle('open', !isOpen);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    navigation?.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', menuLabel(false));
    menuButton.focus();
  }
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', menuLabel(false));
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cinematicVideos = document.querySelectorAll('[data-cinematic-video]');
if (reduceMotion) {
  cinematicVideos.forEach((video) => video.pause());
} else if ('IntersectionObserver' in window && cinematicVideos.length) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.play().catch(() => {});
      else entry.target.pause();
    });
  }, { rootMargin: '100px 0px' });
  cinematicVideos.forEach((video) => videoObserver.observe(video));
}

const revealTargets = document.querySelectorAll(
  '.section-heading, .solution-card, .manifesto-inner, .method-intro, .step, .energy-copy, .energy-diagram, .profile-heading, .profile-selector, .profile-detail, .profile-stage, .faq-intro, .faq-item, .project-card, .quote-content, .contact-copy, .contact-form, .service-card, .service-process-intro, .service-step, .service-fit-grid article, .service-faq-intro, .service-faq-list, .service-cta-inner, .about-intro-grid > *, .about-chapter, .about-for-card, .about-values-list article, .equipment-intro-grid > *, .equipment-card, .equipment-selection-copy, .project-intro-grid > *, .project-story-copy > *, .project-story-footer > *, .project-area-card, .project-approach-heading, .project-steps article, .advice-opening-grid > *, .advice-film-copy, .advice-question, .advice-guide-side, .advice-ready-list article',
);

if (!reduceMotion && 'IntersectionObserver' in window) {
  document.body.classList.add('motion-ready');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  revealTargets.forEach((target) => {
    target.classList.add('reveal');
    revealObserver.observe(target);
  });
}

const projectStoryPhotos = document.querySelectorAll('.project-story-photo');
if (!reduceMotion && 'IntersectionObserver' in window && projectStoryPhotos.length) {
  document.body.classList.add('project-motion-ready');
  const projectPhotoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      if (entry.isIntersecting) entry.target.classList.add('has-entered');
    });
  }, { threshold: 0.16, rootMargin: '-14% 0px -14% 0px' });
  projectStoryPhotos.forEach((photo) => projectPhotoObserver.observe(photo));
}
const projectSections = document.querySelectorAll('.project-story[id]');
const projectIndexLinks = document.querySelectorAll('[data-project-link]');
if (!reduceMotion && 'IntersectionObserver' in window && projectSections.length && projectIndexLinks.length) {
  const projectIndexObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      projectIndexLinks.forEach((link) => {
        const isCurrent = link.dataset.projectLink === entry.target.id;
        link.classList.toggle('is-current', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-43% 0px -43% 0px', threshold: 0 });
  projectSections.forEach((section) => projectIndexObserver.observe(section));
}
// Keep decorative animations paused while their sections are offscreen.
if (!reduceMotion && 'IntersectionObserver' in window) {
  const animatedSections = document.querySelectorAll(
    '.hero, .service-hero, .marquee, .solutions, .manifesto, .method, .energy-flow, .profile-section, .projects, .quote-band, .service-process, .service-cta, .project-film, .advice-film',
  );
  const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('animations-paused', !entry.isIntersecting);
    });
  }, { rootMargin: '120px 0px' });

  animatedSections.forEach((section) => animationObserver.observe(section));
}

const header = document.querySelector('.site-header');
const progressBar = document.querySelector('.scroll-progress span');
let scrollQueued = false;
const projectParallaxTargets = document.querySelectorAll('.project-story-photo img[data-project-parallax]');

const updateScrollEffects = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar?.style.setProperty('transform', `scaleX(${progress})`);
  if (!reduceMotion && projectParallaxTargets.length) {
    const viewportCenter = window.innerHeight * 0.5;
    projectParallaxTargets.forEach((target) => {
      const frame = target.closest('.project-story-photo');
      if (!frame?.classList.contains('is-in-view')) return;
      const bounds = frame.getBoundingClientRect();
      const offset = Math.max(-28, Math.min(28, (bounds.top + bounds.height * 0.5 - viewportCenter) * -0.055));
      target.style.setProperty('--project-parallax-y', `${offset.toFixed(1)}px`);
    });
  }
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
  scrollQueued = false;
};

window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    window.requestAnimationFrame(updateScrollEffects);
  }
}, { passive: true });
updateScrollEffects();

const heroArt = document.querySelector('.hero-art');
if (!reduceMotion && heroArt && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  heroArt.addEventListener('pointermove', (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const offsetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * -8;
    const offsetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * -8;
    heroArt.style.setProperty('--px', `${offsetX}px`);
    heroArt.style.setProperty('--py', `${offsetY}px`);
  });
  heroArt.addEventListener('pointerleave', () => {
    heroArt.style.setProperty('--px', '0px');
    heroArt.style.setProperty('--py', '0px');
  });
}

if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.solution-card, .project-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty('--tilt-y', `${(x - 0.5) * 4}deg`);
      card.style.setProperty('--tilt-x', `${(0.5 - y) * 3}deg`);
      card.style.setProperty('--spot-x', `${x * 100}%`);
      card.style.setProperty('--spot-y', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
      card.style.removeProperty('--spot-x');
      card.style.removeProperty('--spot-y');
    });
  });
}

const energyDiagram = document.querySelector('.energy-diagram');
const energyModeButtons = document.querySelectorAll('[data-energy-mode]');
energyModeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const mode = button.dataset.energyMode;
    const isEvening = mode === 'evening';
    energyDiagram?.setAttribute('data-mode', mode);
    energyModeButtons.forEach((control) => {
      control.setAttribute('aria-pressed', String(control === button));
    });
    document.querySelector('.energy-copy-day')?.toggleAttribute('hidden', isEvening);
    document.querySelector('.energy-copy-evening')?.toggleAttribute('hidden', !isEvening);
    const sunIcon = document.querySelector('.node-sun-icon');
    if (sunIcon) sunIcon.textContent = isEvening ? '☾' : '☼';
  });
});

const profileStage = document.querySelector('.profile-stage');
const profileChoices = document.querySelectorAll('[data-profile-choice]');
const profilePanels = document.querySelectorAll('[data-profile-copy]');
const profileCounter = document.querySelector('.stage-counter');
const profileDescriptions = {
  home: 'Illustration d’un projet solaire résidentiel.',
  business: 'Illustration d’un projet solaire pour entreprise.',
  farm: 'Illustration d’un projet solaire pour exploitation agricole.',
};

profileChoices.forEach((button, index) => {
  button.addEventListener('click', () => {
    const profile = button.dataset.profileChoice;
    profileStage?.setAttribute('data-profile', profile);
    profileChoices.forEach((choice) => {
      choice.setAttribute('aria-pressed', String(choice === button));
    });
    profilePanels.forEach((panel) => {
      panel.hidden = panel.dataset.profileCopy !== profile;
    });
    if (profileCounter?.firstChild) {
      profileCounter.firstChild.textContent = `${String(index + 1).padStart(2, '0')} `;
    }
    if (profileStage) profileStage.setAttribute('aria-label', profileDescriptions[profile]);
  });
});

const form = document.querySelector('#quote-form');
const whatsappButton = document.querySelector('[data-whatsapp-button]');
const equipmentInquiry = new URLSearchParams(window.location.search).get('equipment');
if (form && equipmentInquiry) {
  const needField = form.querySelector('[name="need"]');
  const messageField = form.querySelector('[name="message"]');
  if (needField?.querySelector('option[value="information"]')) {
    needField.value = 'information';
    if (messageField && !messageField.value.trim()) {
      const equipmentLabel = window.SBEI18N?.t(equipmentInquiry) ?? equipmentInquiry;
      const message = `Je souhaite en savoir plus sur : ${equipmentLabel}.`;
      messageField.value = window.SBEI18N?.t(message) ?? message;
    }
  }
}

const projectMessages = new Map([
  ['habitat', 'Je souhaite parler d’un projet résidentiel.'],
  ['entreprise', 'Je souhaite parler d’un projet professionnel.'],
  ['agriculture', 'Je souhaite parler d’un projet agricole.'],
  ['general', 'Je souhaite parler de mon projet solaire.'],
]);
const projectInquiry = new URLSearchParams(window.location.search).get('project');
const projectMessage = projectMessages.get(projectInquiry);
if (form && projectMessage) {
  const needField = form.querySelector('[name="need"]');
  const messageField = form.querySelector('[name="message"]');
  if (needField?.querySelector('option[value="installation"]')) {
    needField.value = 'installation';
    if (messageField && !messageField.value.trim()) {
      messageField.value = window.SBEI18N?.t(projectMessage) ?? projectMessage;
    }
  }
}

const localized = (value) => window.SBEI18N?.t(value) ?? value;
const formLocationField = form?.querySelector('[name="project_location"]');
const locationStatus = form?.querySelector('[data-location-status]');
const setLocationStatus = (message) => {
  if (locationStatus) locationStatus.textContent = message;
};

const locationDialog = document.createElement('dialog');
locationDialog.className = 'location-dialog';
locationDialog.setAttribute('aria-labelledby', 'location-dialog-title');
locationDialog.innerHTML = '<div class="location-dialog-inner">'
  + '<div class="location-dialog-heading"><div><p class="location-dialog-kicker">EMPLACEMENT DU PROJET</p>'
  + '<h2 id="location-dialog-title" tabindex="-1">Choisir le lieu du projet</h2>'
  + '<p class="location-dialog-intro">Cliquez sur la carte &agrave; l&rsquo;emplacement du projet ou utilisez votre position. D&eacute;placez le rep&egrave;re pour ajuster le point exact.</p></div></div>'
  + '<div class="location-map-toolbar"><button type="button" class="location-current-button" data-location-current>Utiliser ma position</button>'
  + '<span class="location-map-hint">Touchez la carte pour placer le rep&egrave;re, puis d&eacute;placez-le si n&eacute;cessaire.</span></div>'
  + '<div class="location-picker-map" data-location-map role="application" aria-label="Carte pour choisir le lieu du projet"></div>'
  + '<p class="location-dialog-status" data-location-dialog-status aria-live="polite">Chargement de la carte&hellip;</p>'
  + '<p class="location-map-note">Carte OpenFreeMap bas&eacute;e sur OpenStreetMap. Le rep&egrave;re ne sera joint qu&rsquo;apr&egrave;s votre confirmation.</p>'
  + '<div class="location-dialog-actions"><button type="button" class="location-continue-button" data-location-continue>Continuer sans position</button>'
  + '<button type="button" class="location-confirm-button" data-location-confirm disabled>Confirmer le lieu</button></div>'
  + '</div>';
document.body.append(locationDialog);
window.SBEI18N?.setLanguage(window.SBEI18N.language, false);

const mapElement = locationDialog.querySelector('[data-location-map]');
const mapStatus = locationDialog.querySelector('[data-location-dialog-status]');
const mapCurrentButton = locationDialog.querySelector('[data-location-current]');
const mapContinueButton = locationDialog.querySelector('[data-location-continue]');
const mapConfirmButton = locationDialog.querySelector('[data-location-confirm]');
let mapLibrePromise = null;
let projectMap = null;
let projectMarker = null;
let projectMapLoaded = false;
let chosenProjectLocation = null;
let pendingLocationAction = '';
let pendingWhatsAppUrl = '';
let pendingSubmitter = null;

const setMapStatus = (message) => {
  if (!mapStatus) return;
  const decoded = document.createElement('textarea');
  decoded.innerHTML = message;
  mapStatus.textContent = decoded.value;
};

const loadMapLibre = () => {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (mapLibrePromise) return mapLibrePromise;

  mapLibrePromise = Promise.all([
    new Promise((resolve, reject) => {
      const stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/maplibre-gl.css';
      stylesheet.integrity = 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK';
      stylesheet.crossOrigin = 'anonymous';
      stylesheet.onload = resolve;
      stylesheet.onerror = reject;
      document.head.append(stylesheet);
    }),
    new Promise((resolve, reject) => {
      const mapLibreScript = document.createElement('script');
      mapLibreScript.src = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/maplibre-gl.js';
      mapLibreScript.integrity = 'sha384-5+cfbwT0iiub6VsQAdn6yz16nr6sDiQoHx6tm4O8OVYXHYOxcffFmCJBL0dgdvGp';
      mapLibreScript.crossOrigin = 'anonymous';
      mapLibreScript.onload = resolve;
      mapLibreScript.onerror = reject;
      document.head.append(mapLibreScript);
    }),
  ]).then(() => {
    if (!window.maplibregl) throw new Error('Map library did not load.');
    return window.maplibregl;
  });
  return mapLibrePromise;
};

const mapUrlFor = (latlng) => {
  const latitude = Number(latlng.lat).toFixed(6);
  const longitude = Number(latlng.lng).toFixed(6);
  return 'https://www.google.com/maps?q=' + latitude + ',' + longitude;
};

const setChosenLocation = (latlng, status) => {
  const point = { lat: Number(latlng.lat), lng: Number(latlng.lng) };
  chosenProjectLocation = { url: mapUrlFor(point), lat: point.lat, lng: point.lng };
  if (!projectMarker) {
    projectMarker = new window.maplibregl.Marker({ draggable: true, color: '#dca447' })
      .setLngLat([point.lng, point.lat])
      .addTo(projectMap);
    projectMarker.on('dragend', () => {
      const movedPoint = projectMarker.getLngLat();
      chosenProjectLocation = {
        url: mapUrlFor(movedPoint),
        lat: movedPoint.lat,
        lng: movedPoint.lng,
      };
      setMapStatus('Rep&egrave;re d&eacute;plac&eacute;. Confirmez pour joindre ce lieu.');
    });
  } else {
    projectMarker.setLngLat([point.lng, point.lat]);
  }
  mapConfirmButton.disabled = false;
  setMapStatus(status);
};

const initializeProjectMap = () => {
  if (projectMap) {
    window.setTimeout(() => projectMap.resize(), 80);
    return;
  }
  projectMapLoaded = false;
  projectMap = new window.maplibregl.Map({
    container: mapElement,
    style: 'https://tiles.openfreemap.org/styles/bright',
    center: [10.3, 36.73],
    zoom: 10,
    scrollZoom: false,
    attributionControl: { compact: true },
  });
  projectMap.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'top-left');
  projectMap.once('load', () => {
    projectMapLoaded = true;
    const attributionControl = mapElement.querySelector('.maplibregl-ctrl-attrib');
    const attributionToggle = mapElement.querySelector('.maplibregl-ctrl-attrib-button');
    if (attributionControl?.classList.contains('maplibregl-compact-show')) attributionToggle?.click();
    setMapStatus('Cliquez sur la carte pour placer un rep&egrave;re.');
  });
  projectMap.on('error', () => {
    if (!projectMapLoaded) {
      setMapStatus('La carte ne peut pas se charger. V&eacute;rifiez votre connexion puis r&eacute;essayez.');
    }
  });
  projectMap.on('click', (event) => {
    setChosenLocation(event.lngLat, 'Rep&egrave;re plac&eacute;. Confirmez pour joindre ce lieu &agrave; votre demande.');
  });
  window.setTimeout(() => projectMap.resize(), 120);
};

const openLocationPicker = (action, whatsappUrl = '', submitter = null) => {
  pendingLocationAction = action;
  pendingWhatsAppUrl = whatsappUrl;
  pendingSubmitter = submitter;
  chosenProjectLocation = null;
  mapConfirmButton.disabled = true;
  mapCurrentButton.disabled = true;
  if (projectMarker && projectMap) {
    projectMarker.remove();
    projectMarker = null;
  }

  if (!locationDialog.open) locationDialog.showModal();
  locationDialog.querySelector('#location-dialog-title')?.focus({ preventScroll: true });
  locationDialog.scrollTop = 0;
  window.SBEI18N?.setLanguage(window.SBEI18N.language, false);
  setMapStatus('Chargement de la carte&hellip;');
  loadMapLibre()
    .then(() => {
      initializeProjectMap();
      mapCurrentButton.disabled = false;
      setMapStatus('Cliquez sur la carte pour placer un rep&egrave;re.');
    })
    .catch(() => {
      setMapStatus('La carte n&rsquo;a pas pu se charger. Vous pouvez continuer sans position.');
    });
};

const clearPendingLocationAction = () => {
  const action = pendingLocationAction;
  const url = pendingWhatsAppUrl;
  const submitter = pendingSubmitter;
  pendingLocationAction = '';
  pendingWhatsAppUrl = '';
  pendingSubmitter = null;
  return { action, url, submitter };
};

const appendLocationToWhatsApp = (url, mapLink = '') => {
  const destination = new URL(url, window.location.href);
  const message = destination.searchParams.get('text')
    || localized('Bonjour SUN BUY Energy, je souhaite parler d\u2019un projet solaire.');
  if (mapLink) {
    destination.searchParams.set('text', message + '\n' + localized('Lieu du projet :') + ' ' + mapLink);
  }
  return destination.toString();
};

const openWhatsAppMessage = (url, mapLink = '') => {
  window.open(appendLocationToWhatsApp(url, mapLink), '_blank', 'noopener,noreferrer');
};

const resumePendingAction = (mapLink = '') => {
  const { action, url, submitter } = clearPendingLocationAction();
  locationDialog.close();
  if (mapLink && formLocationField) formLocationField.value = mapLink;
  setLocationStatus(mapLink
    ? 'Lieu du projet ajout\u00e9 \u00e0 votre demande.'
    : 'Vous pouvez envoyer votre demande sans position.');

  if (action === 'submit' && form) {
    if (!mapLink) form.dataset.skipLocationOnce = 'true';
    if (typeof form.requestSubmit === 'function') {
      if (submitter) form.requestSubmit(submitter);
      else form.requestSubmit();
    } else {
      openWhatsAppMessage(buildWhatsAppUrl(), formLocationField?.value.trim() || '');
    }
  } else if (action === 'whatsapp' && url) {
    openWhatsAppMessage(url, mapLink);
  }
};

mapCurrentButton.addEventListener('click', () => {
  if (!navigator.geolocation) {
    setMapStatus('La position actuelle est indisponible. Cliquez sur la carte pour placer le rep&egrave;re.');
    return;
  }
  mapCurrentButton.disabled = true;
  setMapStatus('Recherche de votre position actuelle&hellip;');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const point = { lat: coords.latitude, lng: coords.longitude };
      projectMap.flyTo({ center: [point.lng, point.lat], zoom: 18, essential: true });
      setChosenLocation(point, 'Position actuelle plac&eacute;e. D&eacute;placez le rep&egrave;re pour confirmer le lieu du projet.');
      mapCurrentButton.disabled = false;
    },
    () => {
      setMapStatus('Position actuelle indisponible. Cliquez sur la carte pour placer le rep&egrave;re.');
      mapCurrentButton.disabled = false;
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
  );
});

mapConfirmButton.addEventListener('click', () => {
  if (!chosenProjectLocation) {
    setMapStatus('Cliquez sur la carte pour placer un rep&egrave;re.');
    return;
  }
  resumePendingAction(chosenProjectLocation.url);
});

mapContinueButton.addEventListener('click', () => resumePendingAction());
locationDialog.addEventListener('cancel', () => {
  pendingLocationAction = '';
  pendingWhatsAppUrl = '';
  pendingSubmitter = null;
});

const shareWhatsApp = (url) => {
  const existingLocation = formLocationField?.value.trim();
  if (existingLocation) {
    openWhatsAppMessage(url, existingLocation);
    return;
  }
  openLocationPicker('whatsapp', url);
};

window.SBELocation = { shareWhatsApp };

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const stegPhoto = form.querySelector('[name="attachment"]')?.files?.[0];
  if (stegPhoto && stegPhoto.size > 10 * 1024 * 1024) {
    setLocationStatus(localized('La photo doit faire 10 Mo maximum. Choisissez une photo plus petite.'));
    form.querySelector('[name="attachment"]')?.focus();
    return;
  }
  const skipLocation = form.dataset.skipLocationOnce === 'true';
  delete form.dataset.skipLocationOnce;
  if (!skipLocation && !formLocationField?.value.trim()) {
    openLocationPicker('submit', '', event.submitter);
    return;
  }
  openWhatsAppMessage(buildWhatsAppUrl(), formLocationField?.value.trim() || '');
  setLocationStatus(localized('WhatsApp s\u2019ouvre avec votre demande pr\u00e9remplie. Appuyez sur Envoyer dans WhatsApp pour la transmettre.'));
});

const buildWhatsAppUrl = () => {
  const values = new FormData(form);
  const consent = form.querySelector('[name="consentement"]')?.checked;
  const stegPhotoSelected = Boolean(form.querySelector('[name="attachment"]')?.files?.length);
  const profileField = form.querySelector('[name="profile"]');
  const needField = form.querySelector('[name="need"]');
  const needLabel = needField?.selectedOptions[0]?.textContent;
  const details = [
    localized('Bonjour SUN BUY Energy, je souhaite parler d\u2019un projet solaire.'),
    consent && values.get('name') ? localized('Nom :') + ' ' + values.get('name') : '',
    consent && values.get('phone') ? localized('T\u00e9l\u00e9phone :') + ' ' + values.get('phone') : '',
    consent && values.get('email') ? localized('E-mail :') + ' ' + values.get('email') : '',
    consent && values.get('city') ? localized('Ville :') + ' ' + values.get('city') : '',
    consent && values.get('steg_reference') ? localized('R\u00e9f\u00e9rence STEG :') + ' ' + values.get('steg_reference') : '',
    consent && stegPhotoSelected ? localized('J\u2019ajouterai la photo de ma r\u00e9f\u00e9rence STEG dans cette conversation.') : '',
    consent && profileField?.value ? localized('Profil :') + ' ' + profileField.selectedOptions[0].textContent : '',
    consent && needField?.value ? localized('Projet :') + ' ' + needLabel : '',
    consent && values.get('message') ? localized('D\u00e9tails :') + ' ' + values.get('message') : '',
  ].filter(Boolean).join('\n');
  const destination = new URL(whatsappButton.href);
  destination.searchParams.set('text', details);
  return destination.toString();
};

whatsappButton?.addEventListener('click', (event) => {
  event.preventDefault();
  if (!form) {
    shareWhatsApp(whatsappButton.href);
    return;
  }
  shareWhatsApp(buildWhatsAppUrl());
});
