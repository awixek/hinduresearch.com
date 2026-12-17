/* Homepage: scientist profiles, search, featured articles, Panchang preview. */
(function () {
  HRP.add({
    page_title:  { en: 'Hindu Research Portal: Vedic Science, Ayurveda, Yoga & Panchang', hi: 'हिन्दू रिसर्च पोर्टल: वैदिक विज्ञान, आयुर्वेद, योग और आज का पंचांग' },
    hero_title:  { en: 'Explore Sanatan knowledge', hi: 'सनातन ज्ञान की खोज करें' },
    hero_sub:    { en: 'Ancient Indian science, scripture and heritage, in one place.', hi: 'प्राचीन भारतीय विज्ञान, शास्त्र और विरासत, एक ही स्थान पर।' },
    search_placeholder: { en: 'Search scientists and pages…', hi: 'वैज्ञानिक और पृष्ठ खोजें…' },
    search_clear:{ en: 'Clear search', hi: 'खोज मिटाएँ' },
    ask_rishi:   { en: 'Ask Rishi AI', hi: 'ऋषि AI से पूछें' },
    ask_hint:    { en: '3 questions free, no sign-in', hi: '3 प्रश्न निःशुल्क, बिना लॉगिन' },
    no_results:  { en: 'No results found. Try asking Rishi AI instead.', hi: 'कोई परिणाम नहीं मिला। ऋषि AI से पूछकर देखें।' },
    res_pages:   { en: 'Pages', hi: 'पृष्ठ' },
    res_people:  { en: 'Vedic Scientists', hi: 'वैदिक वैज्ञानिक' },
    features_title: { en: 'Start here', hi: 'यहाँ से आरम्भ करें' },
    f_panchang:  { en: 'Daily Panchang', hi: 'दैनिक पंचांग' },
    f_panchang_d:{ en: 'New Delhi: sunrise {rise}, sunset {set}', hi: 'नई दिल्ली: सूर्योदय {rise}, सूर्यास्त {set}' },
    f_quiz:      { en: 'Daily Quiz', hi: 'दैनिक प्रश्नोत्तरी' },
    f_quiz_d:    { en: '10 questions, one round a day', hi: '10 प्रश्न, प्रतिदिन एक बार' },
    f_ram:       { en: 'Ramanujan AI', hi: 'रामानुजन AI' },
    f_ram_d:     { en: 'Chat with an AI persona of Srinivasa Ramanujan', hi: 'श्रीनिवास रामानुजन के AI रूप से बात करें' },
    f_jap:       { en: 'Jap Mala', hi: 'जाप माला' },
    f_jap_d:     { en: 'Count 108 beads and keep your streak', hi: '108 मनके गिनें और क्रम बनाए रखें' },
    f_chalisa:   { en: 'Chalisa Library', hi: 'चालीसा संग्रह' },
    f_chalisa_d: { en: 'Read and listen to chalisas and stotras', hi: 'चालीसा और स्तोत्र पढ़ें और सुनें' },
    f_ayur:      { en: 'Ayurveda', hi: 'आयुर्वेद' },
    f_ayur_d:    { en: '15 areas of traditional and modern research', hi: 'परम्परा और आधुनिक शोध के 15 क्षेत्र' },
    f_yoga:      { en: 'Yoga & Meditation', hi: 'योग और ध्यान' },
    f_yoga_d:    { en: 'Practices with their research background', hi: 'साधनाएँ और उनसे जुड़ा शोध' },
    people_title:{ en: 'Vedic Scientists', hi: 'वैदिक वैज्ञानिक' },
    people_more: { en: 'See all research →', hi: 'सम्पूर्ण शोध देखें →' },
    articles_title: { en: 'Featured Articles', hi: 'चुनिंदा लेख' },
    articles_more:  { en: 'All articles →', hi: 'सभी लेख →' },
    a_zero:  { en: 'Aryabhata: zero, pi and a rotating Earth', hi: 'आर्यभट: शून्य, पाई और घूमती पृथ्वी' },
    a_surg:  { en: 'Sushruta and the roots of surgery', hi: 'सुश्रुत और शल्य चिकित्सा की नींव' },
    a_neg:   { en: 'Brahmagupta and negative numbers', hi: 'ब्रह्मगुप्त और ऋणात्मक संख्याएँ' },
    a_series:{ en: 'Madhava’s infinite series for pi', hi: 'पाई के लिए माधव की अनन्त श्रेणी' },
    a_geo:   { en: 'Baudhayana’s theorem in the Shulba Sutra', hi: 'शुल्ब सूत्र में बौधायन प्रमेय' },
    a_bin:   { en: 'Pingala and binary patterns', hi: 'पिंगल और द्विआधारी क्रम' },
    read:        { en: 'Read article →', hi: 'लेख पढ़ें →' },
    news_line:   { en: 'Latest research news →', hi: 'नवीनतम शोध समाचार →' }
  });

  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const thumb = s => `assets/thumbs/${s.img}.jpg`;

  const PAGES = [
    ['panchang', 'f_panchang', 'panchang sunrise sunset muhurat rahukaal पंचांग मुहूर्त राहुकाल'],
    ['daily-quiz', 'f_quiz', 'quiz प्रश्नोत्तरी क्विज़'],
    ['ramanujanbot.html', 'f_ram', 'ramanujan ai chat mathematics रामानुजन गणित'],
    ['jap-mala', 'f_jap', 'jap mala mantra जाप माला मंत्र'],
    ['chalisa', 'f_chalisa', 'chalisa stotra hanuman aarti चालीसा स्तोत्र हनुमान'],
    ['ayurveda.html', 'f_ayur', 'ayurveda herbs आयुर्वेद'],
    ['yoga.html', 'f_yoga', 'yoga meditation dhyan योग ध्यान'],
    ['vrat-calendar.html', 'footer_vrat', 'vrat festival ekadashi व्रत त्योहार एकादशी'],
    ['places.html', 'footer_places', 'places temple tirtha मन्दिर तीर्थ स्थान'],
    ['articles.html', 'nav_articles', 'articles लेख'],
    ['news/', 'footer_news', 'news समाचार']
  ];

  /* ----- Scientist grid and profile popup ----- */
  const overlay = $('storyModalOverlay');
  const modal = $('storyModal');
  let openProfile = null;
  let lastFocus = null;

  function renderProfile() {
    const s = openProfile;
    const [name, field, bio] = s[HRP.lang];
    const closeBtn = el('button', 'story-modal-close', '✕');
    closeBtn.setAttribute('aria-label', HRP.t('close'));
    closeBtn.addEventListener('click', closeProfile);
    const img = el('img', 'profile-photo');
    img.src = thumb(s);
    img.alt = name;
    const body = el('div', 'story-modal-body profile-body');
    const link = el('a', 'btn-chat', HRP.t('read'));
    link.href = s.url;
    body.append(img, el('h3', 'story-modal-name', name), el('p', 'profile-field', field), el('p', 'story-block-text', bio), link);
    modal.replaceChildren(closeBtn, body);
    return closeBtn;
  }

  function showProfile(s) {
    openProfile = s;
    lastFocus = document.activeElement;
    const closeBtn = renderProfile();
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeProfile() {
    openProfile = null;
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  overlay.addEventListener('click', e => { if (e.target === overlay) closeProfile(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openProfile) closeProfile(); });

  function personButton(s) {
    const btn = el('button', 'story-item');
    btn.type = 'button';
    const ring = el('div', 'story-ring');
    const avatar = el('div', 'story-avatar');
    avatar.style.backgroundImage = `url('${thumb(s)}')`;
    ring.append(avatar);
    btn.append(ring, el('span', 'story-name', s[HRP.lang][0]));
    btn.addEventListener('click', () => showProfile(s));
    return btn;
  }

  /* ----- Search ----- */
  const input = $('universalSearchInput');
  const clearBtn = $('searchClearBtn');
  const results = $('searchResults');

  function resultGroup(title, cards) {
    const group = el('div', 'results-group');
    const grid = el('div', 'results-grid');
    grid.append(...cards);
    group.append(el('div', 'results-group-title', title), grid);
    return group;
  }

  function runSearch() {
    const q = input.value.trim().toLowerCase();
    clearBtn.classList.toggle('show', q.length > 0);
    results.replaceChildren();
    results.classList.toggle('show', q.length > 0);
    if (!q) return;

    const pages = PAGES.filter(([, key, words]) => (words + ' ' + HRP.t(key)).toLowerCase().includes(q));
    const people = VEDIC_SCIENTISTS.filter(s =>
      [s.en[0], s.en[1], s.hi[0], s.hi[1], s.url.replace(/[-.]/g, ' ')].join(' ').toLowerCase().includes(q));

    if (pages.length) {
      results.append(resultGroup(HRP.t('res_pages'), pages.map(([url, key]) => {
        const a = el('a', 'result-card');
        a.href = url;
        a.append(el('div', 'result-name', HRP.t(key)));
        return a;
      })));
    }
    if (people.length) {
      results.append(resultGroup(HRP.t('res_people'), people.map(personButton)));
    }
    if (!pages.length && !people.length) {
      const empty = el('div', 'search-empty-state show');
      const ask = el('button', 'ask-rishi-link', HRP.t('ask_rishi'));
      ask.type = 'button';
      ask.addEventListener('click', () => window.Rishi && window.Rishi.open(input.value.trim()));
      empty.append(el('p', null, HRP.t('no_results')), ask);
      results.append(empty);
    }
  }

  input.addEventListener('input', runSearch);
  clearBtn.addEventListener('click', () => { input.value = ''; runSearch(); input.focus(); });
  $('askRishiHero').addEventListener('click', () => window.Rishi && window.Rishi.open(input.value.trim()));

  /* ----- Language-dependent content ----- */
  HRP.onLang(lang => {
    $('scientistGrid').replaceChildren(...VEDIC_SCIENTISTS.map(personButton));
    const delhi = Panchang.CITIES.delhi;
    const today = Panchang.compute(delhi.lat, delhi.lon, Panchang.IST);
    $('panchangPreview').textContent = HRP.t('f_panchang_d', { rise: today.sunrise, set: today.sunset });
    if (openProfile) renderProfile();
    runSearch();
  });
})();
