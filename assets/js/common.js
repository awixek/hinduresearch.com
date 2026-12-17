/* Shared header behaviour: EN / हिं language, theme, mobile menu, footer text. */
(function () {
  const strings = {
    skip:            { en: 'Skip to content', hi: 'मुख्य सामग्री पर जाएँ' },
    brand:           { en: 'Hindu Research Portal', hi: 'हिन्दू रिसर्च पोर्टल' },
    nav_home:        { en: 'Home', hi: 'होम' },
    nav_research:    { en: 'Research', hi: 'शोध' },
    nav_articles:    { en: 'Articles', hi: 'लेख' },
    nav_yoga:        { en: 'Yoga', hi: 'योग' },
    nav_meditation:  { en: 'Meditation', hi: 'ध्यान' },
    nav_ayurveda:    { en: 'Ayurveda', hi: 'आयुर्वेद' },
    menu:            { en: 'Toggle menu', hi: 'मेनू खोलें या बंद करें' },
    theme:           { en: 'Toggle day and night mode', hi: 'दिन और रात मोड बदलें' },
    close:           { en: 'Close', hi: 'बंद करें' },
    footer_rights:   { en: '© 2026 Hindu Research. All rights reserved.', hi: '© 2026 हिन्दू रिसर्च। सर्वाधिकार सुरक्षित।' },
    footer_places:   { en: 'Sacred Places', hi: 'पवित्र तीर्थ' },
    footer_vrat:     { en: 'Vrat Calendar', hi: 'व्रत कैलेंडर' },
    footer_news:     { en: 'Research News', hi: 'शोध समाचार' },
    footer_modern:   { en: 'Modern Scientists', hi: 'आधुनिक वैज्ञानिक' },
    footer_phil:     { en: 'Philosophers', hi: 'दार्शनिक' },
    footer_ramanujan:{ en: 'Ramanujan AI', hi: 'रामानुजन AI' },
    footer_quiz:     { en: 'Daily Quiz', hi: 'दैनिक प्रश्नोत्तरी' },
    footer_about:    { en: 'About Us', hi: 'हमारे बारे में' },
    footer_privacy:  { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
    footer_terms:    { en: 'Terms & Conditions', hi: 'नियम और शर्तें' },
    footer_contact:  { en: 'Contact Us', hi: 'सम्पर्क करें' },
    footer_editorial:{ en: 'Editorial Policy', hi: 'सम्पादकीय नीति' }
  };

  const listeners = [];
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  };
  let lang = store.get('rishiSiteLang') === 'hi' ? 'hi' : 'en';

  function t(key, vars) {
    const entry = strings[key];
    let out = entry ? entry[lang] : key;
    Object.keys(vars || {}).forEach(k => { out = out.split('{' + k + '}').join(vars[k]); });
    return out;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('#langSwitch button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
    if (document.body.dataset.titleKey) document.title = t(document.body.dataset.titleKey);
    listeners.forEach(fn => fn(lang));
  }

  window.HRP = {
    store,
    t,
    get lang() { return lang; },
    add(more) { Object.assign(strings, more); },
    onLang(fn) { listeners.push(fn); },
    apply
  };

  document.querySelectorAll('#langSwitch button').forEach(btn => {
    btn.addEventListener('click', () => {
      lang = btn.dataset.lang;
      store.set('rishiSiteLang', lang);
      apply();
    });
  });

  const themeBtn = document.getElementById('themeToggle');
  const setTheme = theme => document.body.classList.toggle('green-mode', theme === 'green');
  setTheme(store.get('rishiSiteTheme'));
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const theme = document.body.classList.contains('green-mode') ? 'light' : 'green';
      store.set('rishiSiteTheme', theme);
      setTheme(theme);
    });
  }

  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Page scripts register their strings synchronously; translate once they have all run.
  document.addEventListener('DOMContentLoaded', apply);
})();
