/* Astrolia – ek noktalar: Chiron, asteroidler, Lilith, sanal noktalar, sabit yıldızlar, orta noktalar, açılar */
(function (root) {
  const A = root.Astro, rad = Math.PI / 180, deg = 180 / Math.PI, norm = A.norm;
  const sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad);

  // ---------- efemeris (NASA/JPL Horizons tablosu, 1920–2060) ----------
  const series = {};
  function load(name) {
    if (series[name]) return series[name];
    const E = root.EPHEM && root.EPHEM.series[name]; if (!E) return null;
    const v = []; let cur = 0;
    E.d.split(',').forEach((t, i) => { const x = +t; if (i === 0) cur = x; else cur += x; v.push(cur / 100); });
    return (series[name] = { step: E.step, v });
  }
  function lonOf(name, jd) {
    const s = load(name); if (!s) return null;
    const f = (jd - root.EPHEM.start) / s.step, i = Math.floor(f), t = f - i;
    if (i < 1 || i + 2 >= s.v.length) return null;
    const p0 = s.v[i - 1], p1 = s.v[i], p2 = s.v[i + 1], p3 = s.v[i + 2];
    // Catmull-Rom (kübik) interpolasyon; v zaten sürekli (sarmasız) tutulur
    return norm(p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))));
  }
  const jdOf = ms => ms / 86400000 + 2440587.5;

  const META = {
    Chiron: { n: 'Chiron', g: '⚷', d: 'Yaran ve şifacı yanın; geçmişten gelen hassas nokta' },
    Ceres: { n: 'Ceres', g: '⚳', d: 'Besleme, şefkat ve karşılıksız bakım biçimin' },
    Pallas: { n: 'Pallas', g: '⚴', d: 'Strateji, bilgelik ve problem çözme tarzın' },
    Juno: { n: 'Juno', g: '⚵', d: 'Bağlılık, evlilik ve ilişkilerden beklentin' },
    Vesta: { n: 'Vesta', g: '⚶', d: 'Adanmışlık, odaklanma ve kutsal bulduğun alan' },
    Lilith: { n: 'Lilith (Kara Ay)', g: '⚸', d: 'Bastırılmış, ham ve gölge yanın' },
    SNode: { n: 'Güney Düğüm', g: '☋', d: 'Geçmişten getirdiğin alışkanlıklar ve konfor alanın' },
    Fortune: { n: 'Şans Noktası', g: '⊗', d: 'Doğal şansın ve rahat aktığın alan' },
    Spirit: { n: 'Ruh Noktası', g: '⊕', d: 'Ruhsal amacın ve bilinçli iradenin yönü' },
    Vertex: { n: 'Vertex', g: 'Vx', d: 'Kader buluşmaları ve kaçınılmaz karşılaşmalar' },
    East: { n: 'Doğu Noktası', g: 'Ea', d: 'Dünyaya ilk izlenimin ve kendini sunuş biçimin' }
  };
  const BODY_ORDER = ['Chiron', 'Ceres', 'Pallas', 'Juno', 'Vesta'];

  // ---------- ek cisimler ----------
  function extraBodies(ms, nodeLon) {
    const jd = jdOf(ms), out = {}, T = (jd - 2451545.0) / 36525;
    BODY_ORDER.forEach(k => {
      const l = lonOf(k, jd), l2 = lonOf(k, jd + 1), l0 = lonOf(k, jd - 1);
      if (l == null || l2 == null || l0 == null) return;
      let diff = l2 - l0; if (diff > 180) diff -= 360; if (diff < -180) diff += 360;
      out[k] = { lon: l, retro: diff < 0 };
    });
    out.Lilith = { lon: norm(83.3532465 + 4069.0137287 * T - 0.01032 * T * T + 180), retro: false };
    out.SNode = { lon: norm(nodeLon + 180), retro: false };
    return out;
  }

  // ---------- sanal noktalar ----------
  function sensitive(ch) {
    const T = jdOf(ch.ms) - 2451545.0, eps = 23.4393 - 3.563e-7 * T;
    const ramc = norm(280.46061837 + 360.98564736629 * T + ch.lon);
    const ang = (st, phi) => norm(Math.atan2(cos(st), -(sin(st) * cos(eps) + Math.tan(phi * rad) * sin(eps))) * deg);
    const out = {};
    // Şans noktası: gündüz Asc+Ay-Güneş, gece tersi
    const day = A.houseOf(ch.planets.Sun.lon, ch.cusps) >= 7;
    const S = ch.planets.Sun.lon, M = ch.planets.Moon.lon;
    out.Fortune = { lon: norm(day ? ch.asc + M - S : ch.asc + S - M) };
    out.Spirit = { lon: norm(day ? ch.asc + S - M : ch.asc + M - S) };
    let vx = ang(ramc + 180, 90 - Math.abs(ch.lat)); // Vertex: Batı yarısında
    if (ch.lat < 0) vx = ang(ramc + 180, -(90 - Math.abs(ch.lat)));
    // Vertex Batı'dadır (yaklaşık 5.–8. evler): Yükselen'e göre 90°–270° arasında olmalı
    if (Math.abs(norm(vx - ch.asc) - 180) > 90) vx = norm(vx + 180);
    out.Vertex = { lon: vx };
    out.East = { lon: ang(ramc, 0) };
    for (const k in out) out[k].retro = false;
    return out;
  }

  // ---------- açılar ----------
  const ASP = [
    { key: 'conj', name: 'Kavuşum', angle: 0, orb: 8, tone: 'neutral', major: true },
    { key: 'opp', name: 'Karşıt', angle: 180, orb: 8, tone: 'hard', major: true },
    { key: 'tri', name: 'Üçgen', angle: 120, orb: 7, tone: 'soft', major: true },
    { key: 'sq', name: 'Kare', angle: 90, orb: 7, tone: 'hard', major: true },
    { key: 'sext', name: 'Altmışlık', angle: 60, orb: 5, tone: 'soft', major: true },
    { key: 'qnx', name: 'Kuenkans (150°)', angle: 150, orb: 2.5, tone: 'minor', major: false },
    { key: 'ssq', name: 'Yarım kare (45°)', angle: 45, orb: 2, tone: 'minor', major: false },
    { key: 'sqq', name: 'Bir buçuk kare (135°)', angle: 135, orb: 2, tone: 'minor', major: false },
    { key: 'ssx', name: 'Yarım altmışlık (30°)', angle: 30, orb: 2, tone: 'minor', major: false },
    { key: 'qui', name: 'Kentil (72°)', angle: 72, orb: 1.5, tone: 'minor', major: false },
    { key: 'biq', name: 'Bi-kentil (144°)', angle: 144, orb: 1.5, tone: 'minor', major: false }
  ];
  const MAIN = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const nameOf = k => (root.PLANETS && root.PLANETS[k] && root.PLANETS[k].n) || (META[k] && META[k].n) || (k === 'Asc' ? 'Yükselen' : k === 'MC' ? 'Orta Gök' : k);
  const glyphOf = k => (root.PLANETS && root.PLANETS[k] && root.PLANETS[k].g) || (META[k] && META[k].g) || (k === 'Asc' ? 'AC' : k === 'MC' ? 'MC' : '');

  function allPoints(ch) {
    const pts = {};
    for (const k of MAIN) pts[k] = ch.planets[k].lon;
    pts.Node = ch.planets.Node.lon;
    pts.Asc = ch.asc; pts.MC = ch.mc;
    for (const k in ch.extra) pts[k] = ch.extra[k].lon;
    return pts;
  }

  function aspectsAll(ch) {
    const pts = allPoints(ch), keys = Object.keys(pts).filter(k => !['Fortune', 'Spirit', 'Vertex', 'East', 'SNode'].includes(k));
    const strong = k => MAIN.includes(k) || k === 'Asc' || k === 'MC';
    const list = [];
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i], b = keys[j];
      if ((a === 'Asc' && b === 'MC') || (a === 'Node' && b === 'SNode')) continue;
      let diff = Math.abs(pts[a] - pts[b]); if (diff > 180) diff = 360 - diff;
      const f = strong(a) && strong(b) ? 1 : 0.6;
      for (const t of ASP) {
        const orb = Math.abs(diff - t.angle);
        if (orb <= t.orb * f) { list.push({ a, b, type: t, orb }); break; }
      }
    }
    return list.sort((x, y) => x.orb - y.orb);
  }

  // ---------- sabit yıldızlar (J2000 ekliptik boylam, tarihe presesyonla taşınır) ----------
  const STARS = [
    ['Algol', 56.17, 'şiddetli ve sarsıcı; öfke kontrolü gerektirir'],
    ['Alcyone (Ülker)', 59.93, 'etkileyici gözler, sezgi ve hassasiyet'],
    ['Aldebaran', 69.78, 'onur, cesaret ve başarı; dürüst kalmak şartıyla'],
    ['Rigel', 76.83, 'eğitim, yetenek ve kalıcı başarı'],
    ['Capella', 81.86, 'merak, öğrenme ve toplumsal ilgi'],
    ['Betelgeuse', 88.77, 'ün, başarı ve güçlü savaşçı enerjisi'],
    ['Sirius', 104.07, 'ün, hırs ve parlama; yakıcı da olabilir'],
    ['Canopus', 104.98, 'yolculuk, rehberlik ve bilgelik'],
    ['Pollux', 113.22, 'cesaret, mücadele ve tartışmacı yan'],
    ['Procyon', 115.78, 'hızlı yükseliş, ani başarı ve ani düşüş'],
    ['Regulus', 149.83, 'asillik, liderlik ve ün; gurura dikkat'],
    ['Spica', 203.83, 'yetenek, koruma ve büyük şans'],
    ['Arcturus', 204.23, 'yol açıcı, bağımsız ve girişimci ruh'],
    ['Antares', 249.77, 'tutku, yoğunluk ve sınanma'],
    ['Galaktik Merkez', 266.86, 'derin dönüşüm ve kolektif bağlantı'],
    ['Vega', 285.32, 'karizma, sanat ve idealizm'],
    ['Altair', 301.8, 'cesaret, atılganlık ve ani yükseliş'],
    ['Fomalhaut', 333.87, 'idealizm, ilham ve sıradışı yol']
  ];
  function starHits(ch) {
    const prec = 0.013969713 * (new Date(ch.ms).getUTCFullYear() + 0.5 - 2000);
    const pts = allPoints(ch), keys = [...MAIN, 'Asc', 'MC', 'Node'], out = [];
    STARS.forEach(([n, l, t]) => {
      const sl = norm(l + prec);
      keys.forEach(k => {
        const o = Math.abs(norm(pts[k] - sl + 180) - 180);
        if (o <= 1.2) out.push({ star: n, lon: sl, key: k, orb: o, text: t });
      });
    });
    return out.sort((a, b) => a.orb - b.orb);
  }

  // ---------- orta noktalar ----------
  function midpoints(ch) {
    const pts = allPoints(ch), keys = [...MAIN, 'Asc', 'MC', 'Node'], mids = [], hits = [];
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i], b = keys[j];
      let m = norm(pts[a] + norm(pts[b] - pts[a]) / 2); // kısa yay üzerindeki orta nokta
      if (norm(pts[b] - pts[a]) > 180) m = norm(m + 180);
      mids.push({ a, b, lon: m });
      keys.forEach(k => {
        if (k === a || k === b) return;
        const direct = Math.abs(norm(pts[k] - m + 180) - 180), opp = Math.abs(norm(pts[k] - (m + 180) + 180) - 180);
        const orb = Math.min(direct, opp);
        if (orb <= 1.2) hits.push({ a, b, k, orb, opp: opp < direct });
      });
    }
    return { mids, hits: hits.sort((x, y) => x.orb - y.orb) };
  }

  // ---------- harita zenginleştirme ----------
  function enrich(ch) {
    if (ch.extra) return ch;
    ch.extra = Object.assign(extraBodies(ch.ms, ch.planets.Node.lon), {});
    if (ch.lat != null) Object.assign(ch.extra, sensitive(ch));
    for (const k in ch.extra) ch.extra[k].house = A.houseOf(ch.extra[k].lon, ch.cusps);
    return ch;
  }

  root.Points = { extraBodies, META, BODY_ORDER, ASP, STARS, enrich, aspectsAll, starHits, midpoints, allPoints, nameOf, glyphOf, MAIN };
})(typeof window !== 'undefined' ? window : globalThis);
