/* Sunrise, sunset, Abhijit Muhurat and Rahukaal (NOAA solar position formula). */
(function () {
  const RAD = Math.PI / 180;
  const CITIES = {
    delhi:    { en: 'New Delhi', hi: 'नई दिल्ली', lat: 28.6139, lon: 77.2090 },
    varanasi: { en: 'Varanasi',  hi: 'वाराणसी',   lat: 25.3176, lon: 82.9739 },
    ujjain:   { en: 'Ujjain',    hi: 'उज्जैन',     lat: 23.1765, lon: 75.7885 },
    mumbai:   { en: 'Mumbai',    hi: 'मुम्बई',     lat: 19.0760, lon: 72.8777 },
    kolkata:  { en: 'Kolkata',   hi: 'कोलकाता',   lat: 22.5726, lon: 88.3639 },
    chennai:  { en: 'Chennai',   hi: 'चेन्नई',     lat: 13.0827, lon: 80.2707 }
  };
  const IST = 330; // minutes ahead of UTC
  // Which eighth of the day is Rahukaal, Sunday → Saturday (0-based).
  const RAHU_SEGMENT = [7, 1, 6, 4, 5, 3, 2];

  // Calendar day at the chosen offset, pinned to local noon.
  function localDay(offsetMin, now) {
    const shifted = new Date((now || Date.now()) + offsetMin * 60000);
    const noonUtc = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate(), 12) - offsetMin * 60000;
    return { noon: new Date(noonUtc), weekday: shifted.getUTCDay() };
  }

  function sunMinutesUtc(date, lat, lon) {
    const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0 + 0.0008;
    const meanLon = (280.46 + 0.9856474 * n) % 360;
    const g = ((357.528 + 0.9856003 * n) % 360) * RAD;
    const eclLon = (meanLon + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
    const obl = 23.439 * RAD;
    const decl = Math.asin(Math.sin(obl) * Math.sin(eclLon));
    const cosH = (Math.sin(-0.83 * RAD) - Math.sin(lat * RAD) * Math.sin(decl)) / (Math.cos(lat * RAD) * Math.cos(decl));
    const hourAngle = Math.acos(Math.min(1, Math.max(-1, cosH))) / RAD;
    const y = Math.tan(obl / 2) ** 2;
    const L = meanLon * RAD;
    const eqTime = 4 / RAD * (y * Math.sin(2 * L) - 2 * 0.0167 * Math.sin(g)
      + 4 * 0.0167 * y * Math.sin(g) * Math.cos(2 * L)
      - 0.5 * y * y * Math.sin(4 * L) - 1.25 * 0.0167 * 0.0167 * Math.sin(2 * g));
    const solarNoon = 720 - 4 * lon - eqTime;
    return { rise: solarNoon - 4 * hourAngle, set: solarNoon + 4 * hourAngle };
  }

  function clock(mins) {
    const total = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(total / 60);
    return `${h % 12 || 12}:${String(total % 60).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }

  function compute(lat, lon, offsetMin) {
    const { noon, weekday } = localDay(offsetMin);
    const sun = sunMinutesUtc(noon, lat, lon);
    const rise = sun.rise + offsetMin;
    const set = sun.set + offsetMin;
    const day = set - rise;
    const rahuStart = rise + RAHU_SEGMENT[weekday] * day / 8;
    const mid = (rise + set) / 2;
    return {
      date: noon,
      sunrise: clock(rise),
      sunset: clock(set),
      muhurat: `${clock(mid - day / 30)} – ${clock(mid + day / 30)}`,
      rahukaal: `${clock(rahuStart)} – ${clock(rahuStart + day / 8)}`
    };
  }

  window.Panchang = { CITIES, IST, compute };
})();
