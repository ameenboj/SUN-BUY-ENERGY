(() => {
  const phone = '21628775400';
  const localized = (value) => window.SBEI18N?.t(value) ?? value;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const icons = {
    sparkle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 14.5 9.5 21.2 12l-6.7 2.5L12 21.2l-2.5-6.7L2.8 12l6.7-2.5L12 2.8Z"/><path d="m19 2 .7 2.3L22 5l-2.3.7L19 8l-.7-2.3L16 5l2.3-.7L19 2Z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7.2 18-3.7-7.1L3 10.2 21 3Z"/><path d="m10.1 13.9 4.3-4.3"/></svg>',
  };

  const root = document.createElement('div');
  root.className = 'solar-chat';
  root.setAttribute('data-chat-assistant', '');
  root.innerHTML = `
    <button class="solar-chat-launcher" type="button" aria-label="Ouvrir l’assistant solaire" aria-expanded="false" aria-controls="solar-chat-panel">
      <span class="solar-chat-launcher-icon">${icons.sparkle}</span>
      <span class="solar-chat-launcher-copy"><strong>Un projet solaire ?</strong><small>On en parle ensemble</small></span>
      <span class="solar-chat-launcher-status" aria-hidden="true"></span>
    </button>
    <section class="solar-chat-panel" id="solar-chat-panel" role="dialog" aria-label="Assistant solaire SUN BUY Energy" aria-modal="false" hidden>
      <header class="solar-chat-header">
        <div class="solar-chat-brandmark" aria-hidden="true">${icons.sparkle}</div>
        <div class="solar-chat-heading"><span>VOTRE ASSISTANT SOLAIRE</span><strong>SUN BUY <i>ENERGY</i></strong><small><b></b> À votre écoute</small></div>
        <button class="solar-chat-close" type="button" aria-label="Fermer l’assistant">${icons.close}</button>
        <div class="solar-chat-header-glow" aria-hidden="true"></div>
      </header>
      <div class="solar-chat-context"><span class="solar-chat-context-icon">${icons.sparkle}</span><span>Un premier échange, en toute simplicité.</span><span class="solar-chat-context-time">GUIDÉ</span></div>
      <div class="solar-chat-hero" aria-label="Énergie solaire, étude personnalisée et accompagnement">
        <div class="solar-chat-hero-sun" aria-hidden="true"></div>
        <div class="solar-chat-hero-copy"><span>LE SOLEIL, À VOTRE RYTHME</span><strong>Votre projet<br /><em>commence ici.</em></strong></div>
        <div class="solar-chat-hero-foot"><span>ÉTUDE SUR MESURE</span><i></i><span>PHOTOVOLTAÏQUE</span><i></i><span>STOCKAGE</span></div>
        <span class="solar-chat-hero-orbit" aria-hidden="true"></span>
      </div>
      <div class="solar-chat-messages" role="log" aria-live="polite" aria-relevant="additions text" tabindex="0"></div>
      <div class="solar-chat-compose-wrap">
        <form class="solar-chat-compose" autocomplete="off">
          <label class="solar-chat-sr-only" for="solar-chat-input">Votre message</label>
          <input id="solar-chat-input" name="message" type="text" maxlength="500" placeholder="Écrivez votre message…" />
          <button type="submit" aria-label="Envoyer le message">${icons.send}</button>
        </form>
        <p>Vos échanges ne sont pas enregistrés sur ce site.</p>
      </div>
    </section>`;
  document.body.append(root);

  const contactForm = document.querySelector('.contact-form');
  if (contactForm && 'IntersectionObserver' in window) {
    const contactFormObserver = new IntersectionObserver((entries) => {
      root.classList.toggle('is-over-contact-form', entries.some((entry) => entry.isIntersecting));
    });
    contactFormObserver.observe(contactForm);
  }

  const launcher = root.querySelector('.solar-chat-launcher');
  const panel = root.querySelector('.solar-chat-panel');
  const closeButton = root.querySelector('.solar-chat-close');
  const messages = root.querySelector('.solar-chat-messages');
  const form = root.querySelector('.solar-chat-compose');
  const input = root.querySelector('#solar-chat-input');
  let busy = false;
  let lead = {};
  let flow = '';

  const scrollToLatest = () => { messages.scrollTop = messages.scrollHeight; };

  const addMessage = (text, kind = 'assistant') => {
    if (kind === 'user') root.classList.add('has-conversation');
    const row = document.createElement('div');
    row.className = `solar-chat-message solar-chat-message-${kind}`;
    if (kind === 'assistant') {
      const avatar = document.createElement('span');
      avatar.className = 'solar-chat-avatar';
      avatar.innerHTML = icons.sparkle;
      avatar.setAttribute('aria-hidden', 'true');
      row.append(avatar);
    }
    const bubble = document.createElement('div');
    bubble.className = 'solar-chat-bubble';
    bubble.textContent = text;
    row.append(bubble);
    messages.append(row);
    scrollToLatest();
    return row;
  };

  const addTyping = () => {
    const row = document.createElement('div');
    row.className = 'solar-chat-message solar-chat-message-assistant solar-chat-typing-row';
    row.setAttribute('aria-label', 'L’assistant écrit');
    row.innerHTML = `<span class="solar-chat-avatar" aria-hidden="true">${icons.sparkle}</span><div class="solar-chat-bubble solar-chat-typing"><i></i><i></i><i></i></div>`;
    messages.append(row);
    scrollToLatest();
    return row;
  };

  const reply = async (text, choices = []) => {
    busy = true;
    form.classList.add('is-busy');
    const typing = addTyping();
    await new Promise((resolve) => window.setTimeout(resolve, reduceMotion ? 0 : 440));
    typing.remove();
    addMessage(text);
    if (choices.length) addChoices(choices);
    busy = false;
    form.classList.remove('is-busy');
    if (flow === 'city') input.focus({ preventScroll: true });
  };

  const addChoices = (choices) => {
    const wrap = document.createElement('div');
    wrap.className = 'solar-chat-choices';
    choices.forEach(({ label, action, value }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'solar-chat-choice';
      button.textContent = label;
      button.addEventListener('click', () => onChoice(action, value, label));
      wrap.append(button);
    });
    messages.append(wrap);
    scrollToLatest();
  };

  const openWhatsApp = (text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  const startProject = async () => {
    flow = 'profile';
    lead = {};
    await reply('Avec plaisir. Pour commencer, quel type de site souhaitez-vous équiper ?', [
      { label: 'Une maison', action: 'profile', value: 'Maison' },
      { label: 'Une entreprise', action: 'profile', value: 'Entreprise' },
      { label: 'Une exploitation agricole', action: 'profile', value: 'Exploitation agricole' },
      { label: 'Un autre site', action: 'profile', value: 'Autre site' },
    ]);
  };

  const goalChoices = [
    { label: 'Nouvelle installation', action: 'goal', value: 'Nouvelle installation solaire' },
    { label: 'Ajouter une batterie', action: 'goal', value: 'Ajout de batterie / stockage' },
    { label: 'Entretien ou dépannage', action: 'goal', value: 'Entretien ou dépannage' },
    { label: 'Comparer les options', action: 'goal', value: 'Découverte et comparaison des options' },
  ];

  const showSummary = async () => {
    flow = '';
    const details = [
      'Bonjour SUN BUY Energy, je souhaite échanger au sujet d’un projet solaire.',
      lead.profile ? localized(`Type de site : ${localized(lead.profile)}`) : '',
      lead.goal ? localized(`Besoin : ${localized(lead.goal)}`) : '',
      lead.city ? localized(`Ville : ${lead.city}`) : '',
      lead.bill ? localized(`Facture STEG indicative : ${localized(lead.bill)}`) : '',
    ].filter(Boolean).join('\n');
    const summary = [lead.profile, lead.goal, lead.city, lead.bill].map((value) => localized(value)).filter(Boolean).join(' \u00b7 ');
    await reply(`Merci, j’ai noté : ${summary}. Chaque installation dépend du site et des habitudes de consommation. Notre équipe pourra étudier votre besoin et vous orienter vers la bonne solution.`, [
      { label: 'Continuer sur WhatsApp ↗', action: 'link', value: openWhatsApp(details) },
      { label: 'Appeler le 28 775 400', action: 'link', value: 'tel:+21628775400' },
      { label: 'Poser une autre question', action: 'restart', value: '' },
    ]);
  };

  const onChoice = async (action, value, label) => {
    if (busy) return;
    if (action === 'link') {
      if (/^https:\/\/wa\.me\//i.test(value) && window.SBELocation?.shareWhatsApp) {
        window.SBELocation.shareWhatsApp(value);
      } else {
        window.open(value, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    addMessage(label, 'user');
    if (action === 'project') return startProject();
    if (action === 'restart') {
      lead = {};
      flow = '';
      return reply('Bien sûr. Que souhaitez-vous savoir ?', defaultChoices);
    }
    if (action === 'faq') return reply(faqAnswers[value], faqFollowups[value] || followupChoices);
    if (action === 'profile') {
      lead.profile = value;
      flow = 'goal';
      return reply('Quel est votre besoin principal aujourd’hui ?', goalChoices);
    }
    if (action === 'goal') {
      lead.goal = value;
      flow = 'city';
      return reply('Dans quelle ville se trouve le site ? Vous pouvez aussi passer cette question.', [
        { label: 'Passer cette étape', action: 'skip-city', value: '' },
      ]);
    }
    if (action === 'skip-city') {
      flow = 'bill';
      return reply('Pour préparer l’échange, avez-vous une idée du montant de votre facture STEG ou de votre consommation en kWh ? C’est facultatif : ne saisissez pas ici votre référence client ni votre numéro de compteur.', billChoices);
    }
    if (action === 'bill') {
      lead.bill = value;
      return showSummary();
    }
  };

  const defaultChoices = [
    { label: 'Découvrir SUN BUY Energy', action: 'faq', value: 'about' },
    { label: 'Nos solutions solaires', action: 'faq', value: 'service' },
    { label: 'Comprendre ma facture STEG', action: 'faq', value: 'steg' },
    { label: 'Panneaux et batteries', action: 'faq', value: 'solar' },
    { label: 'Budget et économies', action: 'faq', value: 'price' },
    { label: 'Parler de mon projet', action: 'project', value: '' },
  ];
  const followupChoices = [
    { label: 'Nos solutions solaires', action: 'faq', value: 'service' },
    { label: 'Ma facture STEG', action: 'faq', value: 'steg' },
    { label: 'Parler de mon projet', action: 'project', value: '' },
    { label: 'Autre question', action: 'restart', value: '' },
  ];
  const billChoices = [
    { label: 'Moins de 100 DT', action: 'bill', value: 'Moins de 100 DT / mois' },
    { label: '100 à 250 DT', action: 'bill', value: '100 à 250 DT / mois' },
    { label: 'Plus de 250 DT', action: 'bill', value: 'Plus de 250 DT / mois' },
    { label: 'Je ne sais pas', action: 'bill', value: 'Non précisée' },
  ];
  const faqAnswers = {
    about: 'SUN BUY Energy est basée à Hammam Lif, dans le gouvernorat de Ben Arous. Le site présente des services d’étude et de dimensionnement, d’installation photovoltaïque, d’autoconsommation, de batteries, ainsi que des demandes de maintenance ou de dépannage. Sa démarche met l’accent sur des explications claires, des options liées au site et aux usages, et un dialogue ouvert. L’équipe commence par comprendre vos priorités avant d’examiner les solutions. La zone d’intervention est à confirmer selon votre ville.',
    process: 'On commence par comprendre votre bâtiment, vos usages et vos objectifs. L’équipe peut ensuite étudier la faisabilité et dimensionner une solution adaptée. Une première facture STEG et la ville du site peuvent aider à préparer l’échange.',
    battery: 'Une batterie stocke une partie de l’énergie solaire pour la restituer plus tard, lorsque la production baisse. Elle ne convient pas automatiquement à tous les projets : son intérêt dépend de vos horaires de consommation, de vos besoins, de l’installation envisagée et du budget. L’équipe peut comparer les options avec et sans stockage.',
    contact: 'SUN BUY Energy est joignable au +216 28 775 400, par WhatsApp ou à sbe.energy01@gmail.com. L’équipe est basée à Hammam Lif, Ben Arous. Indiquez votre ville pour confirmer si votre projet entre dans sa zone d’intervention.',
    roof: 'La faisabilité dépend notamment de la surface, de l’orientation, des ombrages et de l’état de la toiture. Une étude sur le site est nécessaire pour vous répondre précisément.',
    price: 'Le coût varie selon le bâtiment, la configuration, les équipements et les travaux prévus. Les modèles, disponibilités, garanties et prix se confirment dans la proposition pour votre projet. Une facture STEG et quelques détails sur le site aident l’équipe à préparer une première étude; je ne peux pas promettre un prix sans ces éléments.',
    savings: 'Les économies ne sont pas les mêmes pour chaque installation. Elles dépendent de la consommation, des moments où vous utilisez l’électricité, de la production possible sur le site et de la solution retenue. Une facture STEG aide à démarrer, mais une estimation sérieuse demande aussi d’étudier le bâtiment et les usages. Je préfère ne pas annoncer de pourcentage sans cette étude.',
    service: 'Le site présente plusieurs sujets que vous pouvez étudier avec SUN BUY Energy : étude et dimensionnement, installation photovoltaïque, autoconsommation, batteries et demandes de maintenance ou de dépannage. Le besoin, les équipements et les prochaines étapes sont examinés selon le lieu et l’installation. Les modèles, garanties et conditions sont précisés dans la proposition.',
    equipment: 'Les équipements peuvent inclure des panneaux photovoltaïques, un onduleur, les protections adaptées et, selon le besoin, une batterie. Les marques, modèles, compatibilités, disponibilités et garanties ne sont pas identiques pour tous les projets : demandez-les dans la proposition personnalisée.',
    steg: 'Une facture STEG récente peut aider à préparer l’échange. Repérez la période facturée, le montant à payer et, si elle apparaît, la consommation en kWh. Le montant seul ne dit pas à quel moment vous consommez l’électricité; vos horaires et vos équipements comptent aussi. La référence STEG est facultative. Pour protéger vos données, ne saisissez pas ici votre référence complète ni votre numéro de compteur. Vous pouvez joindre une photo JPG ou PNG (10 Mo maximum) au formulaire de contact, ou l’ajouter vous-même dans WhatsApp après ouverture.',
  };

  faqAnswers.solar = 'Les panneaux photovoltaïques transforment la lumière en électricité. Une installation comprend généralement des panneaux, un onduleur et des protections adaptées. La production dépend notamment de la surface, de l’orientation, des ombrages et de vos usages. En autoconsommation, l’électricité produite sert aux équipements du site; l’intérêt d’ajouter une batterie dépend de ce que vous consommez le soir et de vos objectifs. Une étude permet de comparer les options pour votre bâtiment.';
  faqAnswers.journey = 'Le premier échange porte sur votre bâtiment, votre facture et vos objectifs. Ensuite, l’équipe peut étudier le site et comparer une configuration adaptée. La proposition précise les équipements envisagés, le périmètre des travaux, le budget, les garanties applicables et les étapes à organiser. Le calendrier dépend du site et du projet.';
  faqAnswers.prepare = 'Pour préparer la discussion, vous pouvez noter :\n· la ville où se trouve le bâtiment ;\n· maison, entreprise ou exploitation ;\n· votre besoin principal et vos horaires d’utilisation ;\n· le montant ou la consommation en kWh d’une facture STEG récente, si vous l’avez ;\n· une photo de la toiture ou de l’installation existante, si utile.\n\nLa référence STEG est facultative. Pour envoyer une photo, utilisez le formulaire de contact ou joignez-la vous-même dans WhatsApp. Ne partagez ici ni numéro de compteur ni référence client complète.';

  const faqFollowups = {
    steg: [
      { label: 'Ouvrir le formulaire de contact', action: 'link', value: 'contact.html#quote-form' },
      { label: 'Parler de mon projet', action: 'project', value: '' },
      { label: 'Autre question', action: 'restart', value: '' },
    ],
    about: [
      { label: 'Nos solutions solaires', action: 'faq', value: 'service' },
      { label: 'Comprendre ma facture STEG', action: 'faq', value: 'steg' },
      { label: 'Parler de mon projet', action: 'project', value: '' },
    ],
  };

  const normalize = (value) => value.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const answerFreeText = async (text) => {
    const normalized = normalize(text);
    if (flow === 'profile') {
      lead.profile = text.slice(0, 80);
      addMessage(text, 'user');
      flow = 'goal';
      return reply('Merci. Quel est votre besoin principal aujourd’hui ?', goalChoices);
    }
    if (flow === 'goal') {
      lead.goal = text.slice(0, 100);
      addMessage(text, 'user');
      flow = 'city';
      return reply('Dans quelle ville se trouve le site ? Vous pouvez aussi passer cette question.', [
        { label: 'Passer cette étape', action: 'skip-city', value: '' },
      ]);
    }
    if (flow === 'city') {
      lead.city = text.slice(0, 80);
      addMessage(text, 'user');
      flow = 'bill';
      return reply('Pour préparer l’échange, avez-vous une idée du montant de votre facture STEG ou de votre consommation en kWh ? C’est facultatif : ne saisissez pas ici votre référence client ni votre numéro de compteur.', billChoices);
    }
    if (flow === 'bill') {
      lead.bill = text.slice(0, 80);
      addMessage(text, 'user');
      return showSummary();
    }
    addMessage(text, 'user');
    if (/bonjour|salut|bonsoir|salam/.test(normalized)) return reply('Bonjour et bienvenue chez SUN BUY Energy. Je peux répondre à vos premières questions ou vous aider à préparer un projet.', defaultChoices);
    if (/steg|releve|reference|facture|kwh|فاتورة|الستاغ|ستاغ|استهلاك/.test(normalized)) return reply(faqAnswers.steg, faqFollowups.steg);
    if (/qui etes|qui est|a propos|sun buy|votre societe|votre entreprise|votre equipe|hammam lif|ben arous|من انتم|من هي|عن الشركة|الشركة|صن باي/.test(normalized)) return reply(faqAnswers.about, faqFollowups.about);
    if (/equipement|materiel|marque|modele|garantie|equipment|معدات|تجهيزات|علامة|ضمان/.test(normalized)) return reply(faqAnswers.equipment, followupChoices);
    if (/batter|stockage|nuit|بطارية|تخزين/.test(normalized)) return reply(faqAnswers.battery, followupChoices);
    if (/prix|cout|co[uû]t|tarif|budget|devis|سعر|تكلفة|ثمن/.test(normalized)) return reply(faqAnswers.price, followupChoices);
    if (/econom|economie|rentabil|economies|توفير|اقتصاد/.test(normalized)) return reply(faqAnswers.savings, followupChoices);
    if (/toit|maison|orientation|ombre|ombrage/.test(normalized)) return reply(faqAnswers.roof, followupChoices);
    if (/panneau|photovolta|onduleur|production|autoconsom|fonction|ألواح|طاقة شمسية/.test(normalized)) return reply(faqAnswers.solar, followupChoices);
    if (/prepar|document|photo|envoyer|releve steg|تحضير|وثيقة|صورة/.test(normalized)) return reply(faqAnswers.prepare, followupChoices);
    if (/etape|deroule|comment ca marche/.test(normalized)) return reply(faqAnswers.journey, followupChoices);
    if (/contact|telephone|appeler|whatsapp|conseiller|equipe|اتصل|هاتف|واتساب/.test(normalized)) return reply(faqAnswers.contact, [
      { label: 'Écrire sur WhatsApp ↗', action: 'link', value: openWhatsApp('Bonjour SUN BUY Energy, je souhaite échanger au sujet d’un projet solaire.') },
      { label: 'Appeler le 28 775 400', action: 'link', value: 'tel:+21628775400' },
    ]);
    if (/install|service|maintenance|depannage|reparation|صيانة|خدمة/.test(normalized)) return reply(faqAnswers.service, followupChoices);
    if (/projet|commenc|demarr|etude/.test(normalized)) return startProject();
    return reply('Je peux vous présenter SUN BUY Energy, expliquer les solutions, vous aider à repérer les informations utiles sur une facture STEG ou préparer un premier échange. Posez votre question ou choisissez un sujet.', defaultChoices);
  };

  const closePanel = () => {
    panel.hidden = true;
    root.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus({ preventScroll: true });
  };

  launcher.addEventListener('click', () => {
    panel.hidden = false;
    root.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    if (!messages.childElementCount) {
      addMessage('Bonjour ! Je suis l’assistant d’orientation de SUN BUY Energy. Je peux vous parler de l’entreprise et de ses solutions, vous aider à préparer les informations de votre facture STEG, ou commencer à préciser votre projet. Que voulez-vous découvrir ?');
      addChoices(defaultChoices);
    }
    window.setTimeout(() => input.focus({ preventScroll: true }), 50);
  });
  closeButton.addEventListener('click', closePanel);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = '';
    answerFreeText(text);
  });
})();
