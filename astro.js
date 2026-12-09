/* Astrolia – gezegen hesap motoru (Schlyter yaklaşık yöntemi, tropikal zodyak) */
(function (root) {
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const norm = x => ((x % 360) + 360) % 360;
  const sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad);

  function kepler(M, e) {
    M = norm(M);
    let E = M + e * deg * sin(M) * (1 + e * cos(M));
    for (let i = 0; i < 12; i++) {
      const dE = (E - e * deg * sin(E) - M) / (1 - e * cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-7) break;
    }
    return E;
  }

  const ELEMENTS = {
    Sun: d => ({ N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.0470 + 0.9856002585 * d }),
    Moon: d => ({ N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d }),
    Mercury: d => ({ N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d }),
    Venus: d => ({ N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d }),
    Mars: d => ({ N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }),
    Jupiter: d => ({ N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d }),
    Saturn: d => ({ N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d }),
    Uranus: d => ({ N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d }),
    Neptune: d => ({ N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d })
  };

  function orbit(o) {
    const E = kepler(o.M, o.e);
    const xv = o.a * (cos(E) - o.e), yv = o.a * Math.sqrt(1 - o.e * o.e) * sin(E);
    const v = Math.atan2(yv, xv) * deg, r = Math.hypot(xv, yv), vw = v + o.w;
    return {
      r, vw,
      x: r * (cos(o.N) * cos(vw) - sin(o.N) * sin(vw) * cos(o.i)),
      y: r * (sin(o.N) * cos(vw) + cos(o.N) * sin(vw) * cos(o.i))
    };
  }

  // d: 1999-12-31 00:00 UT'den beri gün
  function longitudes(d) {
    const out = {};
    const sunEl = ELEMENTS.Sun(d), s = orbit(sunEl);
    const sunLon = norm(s.vw);
    const xs = s.r * cos(sunLon), ys = s.r * sin(sunLon);
    out.Sun = sunLon;
    const Ms = sunEl.M, Ls = norm(sunEl.M + sunEl.w);

    // Ay
    const mEl = ELEMENTS.Moon(d), m = orbit(mEl);
    const Mm = mEl.M, Lm = Mm + mEl.w + mEl.N, D = Lm - Ls, F = Lm - mEl.N;
    let moon = Math.atan2(m.y, m.x) * deg;
    moon += -1.274 * sin(Mm - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms) - 0.059 * sin(2 * Mm - 2 * D)
      - 0.057 * sin(Mm - 2 * D + Ms) + 0.053 * sin(Mm + 2 * D) + 0.046 * sin(2 * D - Ms) + 0.041 * sin(Mm - Ms)
      - 0.035 * sin(D) - 0.031 * sin(Mm + Ms) - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(Mm - 4 * D);
    out.Moon = norm(moon);
    out.Node = norm(mEl.N);

    const Mj = ELEMENTS.Jupiter(d).M, Msat = ELEMENTS.Saturn(d).M, Mu = ELEMENTS.Uranus(d).M;
    for (const k of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
      const p = orbit(ELEMENTS[k](d));
      let lon = Math.atan2(p.y + ys, p.x + xs) * deg;
      if (k === 'Jupiter') lon += -0.332 * sin(2 * Mj - 5 * Msat - 67.6) - 0.056 * sin(2 * Mj - 2 * Msat + 21) + 0.042 * sin(3 * Mj - 5 * Msat + 21) - 0.036 * sin(Mj - 2 * Msat) + 0.022 * cos(Mj - Msat) + 0.023 * sin(2 * Mj - 3 * Msat + 52) - 0.016 * sin(Mj - 5 * Msat - 69);
      if (k === 'Saturn') lon += 0.812 * sin(2 * Mj - 5 * Msat - 67.6) - 0.229 * cos(2 * Mj - 4 * Msat - 2) + 0.119 * sin(Mj - 2 * Msat - 3) + 0.046 * sin(2 * Mj - 6 * Msat - 69) + 0.014 * sin(Mj - 3 * Msat + 32);
      if (k === 'Uranus') lon += 0.04 * sin(Msat - 2 * Mu + 6) + 0.035 * sin(Msat - 3 * Mu + 33) - 0.015 * sin(Mj - Mu + 20);
      out[k] = norm(lon);
    }
    // Plüton (yaklaşık, 1885–2099)
    const S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
    out.Pluto = norm(238.9508 + 0.00400703 * d - 19.799 * sin(P) + 19.848 * cos(P) + 0.897 * sin(2 * P) - 4.956 * cos(2 * P)
      + 0.61 * sin(3 * P) + 1.211 * cos(3 * P) - 0.341 * sin(4 * P) - 0.19 * cos(4 * P) + 0.128 * sin(5 * P) - 0.034 * cos(5 * P)
      - 0.038 * sin(6 * P) + 0.031 * cos(6 * P) + 0.02 * sin(S - P) - 0.01 * cos(S - P));
    return out;
  }

  const jdFromMs = ms => ms / 86400000 + 2440587.5;
  const dayFromMs = ms => jdFromMs(ms) - 2451543.5;

  // Yerel duvar saatini (IANA saat dilimi) UTC ms'ye çevir
  function localToUtcMs(y, mo, da, h, mi, tz) {
    const target = Date.UTC(y, mo - 1, da, h, mi);
    let t = target;
    let dtf;
    try { dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }); }
    catch (e) { return target - 3 * 3600000; }
    for (let i = 0; i < 3; i++) {
      const p = {};
      dtf.formatToParts(new Date(t)).forEach(x => { p[x.type] = +x.value; });
      const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute);
      t -= (wall - target);
    }
    return t;
  }

  function angles(ms, lat, lon) {
    const T = jdFromMs(ms) - 2451545.0;
    const eps = 23.4393 - 3.563e-7 * T;
    const theta = norm(280.46061837 + 360.98564736629 * T + lon);
    const asc = norm(Math.atan2(cos(theta), -(sin(theta) * cos(eps) + Math.tan(lat * rad) * sin(eps))) * deg);
    const mc = norm(Math.atan2(sin(theta), cos(theta) * cos(eps)) * deg);
    return { asc, mc, cusps: houses(theta, eps, lat, asc, mc) };
  }

  // ---------- ev sistemleri (Astro Master ile aynı seçenekler) ----------
  let HOUSE_SYSTEM = 'placidus';
  const HOUSE_SYSTEMS = {
    placidus: 'Placidus', koch: 'Koch', regiomontanus: 'Regiomontanus',
    porphyry: 'Porphyry', equal: 'Eşit Ev', whole: 'Tüm Burç (Whole Sign)'
  };
  function setHouseSystem(s) { if (HOUSE_SYSTEMS[s]) HOUSE_SYSTEM = s; }
  function getHouseSystem() { return HOUSE_SYSTEM; }

  function houses(ramc, eps, lat, asc, mc) {
    const se = sin(eps), ce = cos(eps);
    const eq = () => Array.from({ length: 12 }, (_, i) => norm(asc + i * 30));
    // Verilen yıldız zamanında doğan ekliptik derece (enlem phi)
    const ascAt = (st, phi) => norm(Math.atan2(cos(st), -(sin(st) * ce + Math.tan(phi * rad) * se)) * deg);
    const finish = (c11, c12, c2, c3) => [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
    if (HOUSE_SYSTEM === 'equal') return eq();
    if (HOUSE_SYSTEM === 'whole') { const s = Math.floor(asc / 30) * 30; return Array.from({ length: 12 }, (_, i) => norm(s + i * 30)); }
    if (HOUSE_SYSTEM === 'porphyry') {
      const d1 = norm(asc - mc), d2 = norm(mc + 180 - asc);
      return finish(norm(mc + d1 / 3), norm(mc + 2 * d1 / 3), norm(asc + d2 / 3), norm(asc + 2 * d2 / 3));
    }
    if (Math.abs(lat) > 66) return eq(); // kutup bölgelerinde bu sistemler tanımsız → Eşit Ev
    if (HOUSE_SYSTEM === 'regiomontanus') {
      const f = off => ascAt(ramc + off - 90, Math.atan(Math.tan(lat * rad) * sin(off)) * deg);
      return finish(f(30), f(60), f(120), f(150));
    }
    if (HOUSE_SYSTEM === 'koch') {
      const dMc = Math.asin(se * sin(mc)), x = Math.tan(lat * rad) * Math.tan(dMc);
      if (Math.abs(x) >= 1) return eq();
      const ad3 = Math.asin(x) * deg / 3;
      const f = off => ascAt(ramc + off - 90, lat);
      return finish(f(30 - 2 * ad3), f(60 - ad3), f(120 + ad3), f(150 + 2 * ad3));
    }
    // Placidus
    const tl = Math.tan(lat * rad);
    const calc = k => {
      let ra = ramc + [30, 60, 120, 150][k];
      for (let i = 0; i < 60; i++) {
        const lam = Math.atan2(sin(ra), cos(ra) * ce);
        const x = -tl * Math.tan(Math.asin(se * Math.sin(lam)));
        if (Math.abs(x) >= 1) return NaN;
        const dsa = Math.acos(x) * deg, nsa = 180 - dsa;
        const nra = [ramc + dsa / 3, ramc + 2 * dsa / 3, ramc + 180 - 2 * nsa / 3, ramc + 180 - nsa / 3][k];
        const done = Math.abs(norm(nra - ra + 180) - 180) < 1e-9;
        ra = nra; if (done) break;
      }
      return norm(Math.atan2(sin(ra), cos(ra) * ce) * deg);
    };
    const c = [calc(0), calc(1), calc(2), calc(3)];
    return c.some(isNaN) ? eq() : finish(...c);
  }

  function houseOf(lon, cusps) {
    for (let i = 0; i < 12; i++) {
      if (norm(lon - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
    }
    return 1;
  }

  const KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Node'];

  function planetsAt(ms) {
    const d = dayFromMs(ms);
    const a = longitudes(d), b = longitudes(d - 0.5), c = longitudes(d + 0.5);
    const res = {};
    for (const k of KEYS) {
      let diff = c[k] - b[k]; if (diff > 180) diff -= 360; if (diff < -180) diff += 360;
      res[k] = { lon: a[k], retro: !['Sun', 'Moon', 'Node'].includes(k) && diff < 0 };
    }
    return res;
  }

  const ASPECTS = [
    { key: 'conj', name: 'Kavuşum', angle: 0, orb: 8, tone: 'neutral' },
    { key: 'sext', name: 'Altmışlık', angle: 60, orb: 5, tone: 'soft' },
    { key: 'sq', name: 'Kare', angle: 90, orb: 7, tone: 'hard' },
    { key: 'tri', name: 'Üçgen', angle: 120, orb: 7, tone: 'soft' },
    { key: 'opp', name: 'Karşıt', angle: 180, orb: 8, tone: 'hard' }
  ];

  function findAspects(pl) {
    const keys = KEYS.filter(k => k !== 'Node');
    const list = [];
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      let diff = Math.abs(pl[keys[i]].lon - pl[keys[j]].lon); if (diff > 180) diff = 360 - diff;
      for (const a of ASPECTS) {
        const orb = Math.abs(diff - a.angle);
        if (orb <= a.orb) { list.push({ a: keys[i], b: keys[j], type: a, orb }); break; }
      }
    }
    return list.sort((x, y) => x.orb - y.orb);
  }

  function natal(y, mo, da, h, mi, lat, lon, tz) {
    const ms = localToUtcMs(y, mo, da, h, mi, tz);
    const pl = planetsAt(ms);
    const { asc, mc, cusps } = angles(ms, lat, lon);
    for (const k of KEYS) pl[k].house = houseOf(pl[k].lon, cusps);
    return { ms, lat, lon, planets: pl, asc, mc, cusps, aspects: findAspects(pl) };
  }

  function moonPhase(ms) {
    const p = planetsAt(ms);
    const el = norm(p.Moon.lon - p.Sun.lon);
    return { elongation: el, illum: (1 - cos(el)) / 2, moonLon: p.Moon.lon, sunLon: p.Sun.lon };
  }

  function chartAt(ms, lat, lon) {
    const pl = planetsAt(ms);
    const { asc, mc, cusps } = angles(ms, lat, lon);
    for (const k of KEYS) pl[k].house = houseOf(pl[k].lon, cusps);
    return { ms, lat, lon, planets: pl, asc, mc, cusps, aspects: findAspects(pl) };
  }

  const api = { houseOf, setHouseSystem, getHouseSystem, HOUSE_SYSTEMS, chartAt, norm, planetsAt, natal, moonPhase, localToUtcMs, angles, findAspects, KEYS, ASPECTS, signIndex: lon => Math.floor(norm(lon) / 30) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Astro = api;
})(typeof window !== 'undefined' ? window : globalThis);
