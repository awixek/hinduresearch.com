/* Panchang page: shows New Delhi immediately; other cities or device location on request. */
(function () {
  HRP.add({
    p_title:   { en: 'Today’s Sanatan Panchang', hi: 'आज का सनातन पंचांग' },
    p_doc:     { en: 'Aaj Ka Panchang: Today Panchang, Rahu Kaal & Abhijit Muhurat', hi: 'आज का पंचांग: राहुकाल, अभिजीत मुहूर्त, सूर्योदय और सूर्यास्त का समय' },
    p_city:    { en: 'City', hi: 'नगर' },
    p_locate:  { en: 'Use my location', hi: 'मेरा स्थान उपयोग करें' },
    p_mine:    { en: 'My location', hi: 'मेरा स्थान' },
    p_showing: { en: 'Timings for {place}', hi: '{place} के लिए समय' },
    p_locating:{ en: 'Finding your location…', hi: 'आपका स्थान खोजा जा रहा है…' },
    p_denied:  { en: 'Location was not available. Showing {place}.', hi: 'स्थान उपलब्ध नहीं हुआ। {place} का समय दिखाया जा रहा है।' },
    p_sunrise: { en: 'Sunrise', hi: 'सूर्योदय' },
    p_sunset:  { en: 'Sunset', hi: 'सूर्यास्त' },
    p_muhurat: { en: 'Shubh Muhurat (Abhijit)', hi: 'शुभ मुहूर्त (अभिजित)' },
    p_rahu:    { en: 'Rahukaal', hi: 'राहुकाल' },
    p_note:    { en: 'Timings are calculated astronomically for the selected place. They can differ by a few minutes from a local almanac.', hi: 'समय चुने हुए स्थान के लिए खगोलीय गणना से निकाले गए हैं। स्थानीय पंचांग से कुछ मिनट का अन्तर हो सकता है।' },
    p_share:   { en: 'Share on WhatsApp', hi: 'WhatsApp पर साझा करें' },
    p_vrat:    { en: 'See upcoming vrats and festivals →', hi: 'आगामी व्रत और त्योहार देखें →' }
  });

  const $ = id => document.getElementById(id);
  const select = $('pCity');
  const saved = HRP.store.get('panchangCity');
  let city = Panchang.CITIES[saved] ? saved : 'delhi';
  let position = null;
  let status = 'showing';
  let current = null;

  const placeName = () => (position ? HRP.t('p_mine') : Panchang.CITIES[city][HRP.lang]);

  function render() {
    const place = position || Panchang.CITIES[city];
    const offset = position ? -new Date().getTimezoneOffset() : Panchang.IST;
    current = Panchang.compute(place.lat, place.lon, offset);

    select.replaceChildren(...Object.entries(Panchang.CITIES).map(([key, c]) => new Option(c[HRP.lang], key, false, key === city)));
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    if (!position) options.timeZone = 'Asia/Kolkata';
    $('pDate').textContent = current.date.toLocaleDateString(HRP.lang === 'hi' ? 'hi-IN' : 'en-IN', options);
    $('pSunrise').textContent = current.sunrise;
    $('pSunset').textContent = current.sunset;
    $('pMuhurat').textContent = current.muhurat;
    $('pRahu').textContent = current.rahukaal;
    $('pStatus').textContent = HRP.t('p_' + status, { place: placeName() });
  }

  select.addEventListener('change', () => {
    city = select.value;
    position = null;
    status = 'showing';
    HRP.store.set('panchangCity', city);
    render();
  });

  $('pLocate').addEventListener('click', () => {
    const failed = () => { status = 'denied'; render(); };
    if (!navigator.geolocation) { failed(); return; }
    status = 'locating';
    render();
    navigator.geolocation.getCurrentPosition(
      p => { position = { lat: p.coords.latitude, lon: p.coords.longitude }; status = 'showing'; render(); },
      failed, { timeout: 10000 });
  });

  $('pShare').addEventListener('click', () => {
    const lines = [
      `🌅 ${HRP.t('p_title')} 🌅`, `📅 ${$('pDate').textContent}`, `📍 ${placeName()}`, '',
      `🌅 ${HRP.t('p_sunrise')}: ${current.sunrise}`, `🌇 ${HRP.t('p_sunset')}: ${current.sunset}`,
      `✨ ${HRP.t('p_muhurat')}: ${current.muhurat}`, `⚠️ ${HRP.t('p_rahu')}: ${current.rahukaal}`, '',
      'https://hinduresearch.com/panchang'
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });

  HRP.onLang(render);
  setInterval(render, 15 * 60 * 1000); // roll over to the new day in long-open tabs
})();
