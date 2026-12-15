(() => {
  const translations = window.SBE_AR || {};
  const patterns = (window.SBE_AR_PATTERNS || []).map(({ source, target }) => {
    const placeholders = [];
    const tokenized = source.replace(/\{(\d+)\}/g, (_match, index) => {
      const token = `SBEARG${index}END`;
      placeholders.push({ token, index: Number(index) });
      return token;
    });
    let expression = tokenized.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&');
    placeholders.forEach(({ token }) => {
      expression = expression.replace(token, '([\\s\\S]*?)');
    });
    return { expression: new RegExp('^' + expression + '$', 'u'), target };
  });

  const normalize = (value) => value.replace(/\s+/gu, ' ').trim();

  const translate = (value) => {
    const key = normalize(value);
    if (Object.prototype.hasOwnProperty.call(translations, key)) return translations[key];
    for (const pattern of patterns) {
      const match = key.match(pattern.expression);
      if (!match) continue;
      return pattern.target.replace(/\{(\d+)\}/g, (_placeholder, index) => match[Number(index) + 1] || '');
    }
    return null;
  };

  let language = 'fr';
  const translatableAttributes = ['alt', 'aria-label', 'placeholder', 'title', 'content', 'value'];

  const isSkipped = (node) => node.nodeType === Node.ELEMENT_NODE
    ? Boolean(node.closest('[data-i18n-skip]'))
    : Boolean(node.parentElement?.closest('[data-i18n-skip]'));

  const applyText = (node) => {
    if (isSkipped(node)) return;
    if (!node.__sbeTextState) node.__sbeTextState = { source: node.data, rendered: node.data };
    const state = node.__sbeTextState;
    if (node.data !== state.rendered) { state.source = node.data; state.rendered = node.data; }
    const original = state.source;
    let rendered = original;
    if (language === 'ar') {
      const translated = translate(original);
      if (translated !== null) {
        const leading = original.match(/^\s*/u)?.[0] || '';
        const trailing = original.match(/\s*$/u)?.[0] || '';
        rendered = `${leading}${translated}${trailing}`;
      }
    }
    state.rendered = rendered;
    if (node.data !== rendered) node.data = rendered;
  };

  const applyAttributes = (element) => {
    if (isSkipped(element)) return;
    if (!element.__sbeAttributeState) element.__sbeAttributeState = {};
    const state = element.__sbeAttributeState;
    translatableAttributes.forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      const current = element.getAttribute(attribute);
      const attributeState = state[attribute];
      if (!attributeState || current !== attributeState.rendered) {
        state[attribute] = { source: current, rendered: current };
      }
      const saved = state[attribute];
      const rendered = language === 'ar' ? (translate(saved.source) ?? saved.source) : saved.source;
      saved.rendered = rendered;
      if (current !== rendered) element.setAttribute(attribute, rendered);
    });
  };

  const applyTree = (root) => {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      applyText(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) applyAttributes(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) applyText(node);
    if (root.nodeType === Node.ELEMENT_NODE) {
      root.querySelectorAll('*').forEach(applyAttributes);
    } else {
      root.querySelectorAll('*').forEach(applyAttributes);
    }
  };

  const updateLanguageButton = () => {
    document.querySelectorAll('[data-language-toggle]').forEach((button) => {
      const label = button.querySelector('[data-language-label]');
      if (label) label.textContent = language === 'ar' ? 'Fran\u00e7ais' : '\u0627\u0644\u0639\u0631\u0628\u064a\u0629';
      button.setAttribute('aria-label', language === 'ar' ? '\u0627\u0644\u062a\u0628\u062f\u064a\u0644 \u0625\u0644\u0649 \u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629' : 'Afficher le site en arabe');
    });
  };

  const updateLocalizedMetadata = () => {
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) return;
    const localizedUrl = new URL(canonical.href);
    localizedUrl.searchParams.delete('sbe_lang');
    if (language === 'ar') localizedUrl.searchParams.set('sbe_lang', 'ar');
    canonical.href = localizedUrl.href;

    const socialUrl = document.querySelector('meta[property="og:url"]');
    if (socialUrl) socialUrl.content = localizedUrl.href;
    const socialLocale = document.querySelector('meta[property="og:locale"]');
    if (socialLocale) socialLocale.content = language === 'ar' ? 'ar_TN' : 'fr_TN';
  };

  const setLanguage = (nextLanguage, persist = true) => {
    language = nextLanguage === 'ar' ? 'ar' : 'fr';
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    applyTree(document.documentElement);
    updateLanguageButton();
    updateLocalizedMetadata();
    if (persist) {
      try { localStorage.setItem('sun-buy-language', language); } catch (_error) { /* Local files may block storage. */ }
    }
    const currentUrl = new URL(window.location.href);
    if (language === 'ar') currentUrl.searchParams.set('sbe_lang', 'ar');
    else currentUrl.searchParams.delete('sbe_lang');
    try { window.history.replaceState(null, '', currentUrl); } catch (_error) { /* File URLs may not support history updates. */ }
  };

  document.querySelectorAll('[data-language-toggle]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(language === 'ar' ? 'fr' : 'ar'));
  });

  document.body?.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const targetUrl = new URL(link.href);
    const isLocalFileLink = window.location.protocol === 'file:' && targetUrl.protocol === 'file:';
    const isSameWebOrigin = ['http:', 'https:'].includes(targetUrl.protocol)
      && targetUrl.origin === window.location.origin;
    if (!isLocalFileLink && !isSameWebOrigin) return;
    if (language === 'ar') targetUrl.searchParams.set('sbe_lang', 'ar');
    else targetUrl.searchParams.delete('sbe_lang');
    link.href = targetUrl.href;
    try { localStorage.setItem('sun-buy-language', language); } catch (_error) { /* Local files may block storage. */ }
  });

  if ('MutationObserver' in window && document.body) {
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'characterData') applyText(record.target);
        if (record.type === 'attributes') applyAttributes(record.target);
        record.addedNodes?.forEach((node) => applyTree(node));
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: translatableAttributes,
    });
  }

  window.SBEI18N = {
    t: (value) => language === 'ar' ? (translate(value) ?? value) : value,
    setLanguage,
    get language() { return language; },
  };

  const languageFromUrl = new URLSearchParams(window.location.search).get('sbe_lang');
  let savedLanguage = languageFromUrl || 'fr';
  try { savedLanguage = languageFromUrl || localStorage.getItem('sun-buy-language') || 'fr'; } catch (_error) { /* Local files may block storage. */ }
  setLanguage(savedLanguage, false);
})();
