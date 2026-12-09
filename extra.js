/* Astrolia – kayıtlı kişiler, analizler (transit, progres, dönüşler, sinastri...), takvim, gezegen saatleri */
(function () {
  const $ = id => document.getElementById(id);
  const A = window.Astro, H = window.__astrolia, TXT = '︎';
  const { drawWheel, fmtDeg, signOf, gl, sg } = H;
  const norm = A.norm;
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const TC = { soft: '#6fe0a6', hard: '#ff7d8d', neutral: '#f4c96a' };
  const pn = k => PLANETS[k].n, pg = k => PLANETS[k].g + TXT;
  const mid = (a, b) => { let d = norm(b - a); if (d > 180) d -= 360; return norm(a + d / 2); };

  // ================= KAYITLI KİŞİLER =================
  let people = lsGet('astrolia_people') || [];
  const old = lsGet('astrolia_profile');
  if (!people.length && old && old.date) people.push(old);
  const label = p => (p.name || 'İsimsiz') + ' · ' + p.date.split('-').reverse().join('.');
  const pkey = p => [p.name, p.date, p.time, p.lat, p.lon].join('|');
  const natalOf = p => { const [y, m, d] = p.date.split('-').map(Number), [h, mi] = (p.time || '12:00').split(':').map(Number); return A.natal(y, m, d, h, mi, p.lat, p.lon, p.tz); };

  const fPeople = $('fPeople');
  function refreshPeople(selectKey) {
    fPeople.innerHTML = ''; fPeople.add(new Option('— Yeni kişi —', ''));
    people.forEach((p, i) => fPeople.add(new Option(label(p), i)));
    ['aP', 'aP2'].forEach(id => { const s = $(id), v = s.value; s.innerHTML = ''; people.forEach((p, i) => s.add(new Option(label(p), i))); if (v !== '' && +v < people.length) s.value = v; });
    if (people.length > 1 && $('aP2').value === $('aP').value) $('aP2').value = String((+$('aP').value + 1) % people.length);
    if (selectKey) { const i = people.findIndex(p => pkey(p) === selectKey); if (i >= 0) { fPeople.value = i; $('aP').value = i; } }
    $('btnDelPerson').style.display = fPeople.value === '' ? 'none' : 'inline-block';
  }
  fPeople.onchange = () => {
    $('btnDelPerson').style.display = fPeople.value === '' ? 'none' : 'inline-block';
    if (fPeople.value === '') return;
    const p = people[+fPeople.value];
    $('fName').value = p.name || ''; $('fDate').value = p.date; $('fTime').value = p.time;
    $('fCity').value = p.city; $('fCity').onchange();
    if (p.city === 'x') { $('fLat').value = p.lat; $('fLon').value = p.lon; $('fTz').value = p.tz; }
    $('btnChart').click();
  };
  $('btnDelPerson').onclick = () => {
    if (fPeople.value === '') return;
    people.splice(+fPeople.value, 1); lsSet('astrolia_people', people); refreshPeople();
  };
  $('btnChart').addEventListener('click', () => {
    const p = lsGet('astrolia_profile'); if (!p || !p.date) return;
    const k = pkey(p), i = people.findIndex(x => pkey(x) === k);
    if (i >= 0) people[i] = p; else people.push(p);
    lsSet('astrolia_people', people); refreshPeople(k);
  });

  // ================= ORTAK GÖSTERİM =================
  const planetRows = (pl, ch) => H_KEYS.map(k => `<tr><td class="g">${pg(k)}</td><td>${pn(k)}${pl[k].retro ? ' ℞' : ''}</td><td>${gl(signOf(pl[k].lon))} ${sg(signOf(pl[k].lon)).n}</td><td>${fmtDeg(pl[k].lon)}</td>${ch ? `<td>${pl[k].house}. ev</td>` : ''}</tr>`).join('');
  const H_KEYS = A.KEYS;
  const posTable = (title, pl, ch, extraRows) => `<div class="card"><h2>${title}</h2><table><tr><th></th><th>Gezegen</th><th>Burç</th><th>Derece</th>${ch ? '<th>Ev</th>' : ''}</tr>${planetRows(pl, ch)}${extraRows || ''}</table></div>`;
  const ascRows = ch => `<tr><td class="g">AC</td><td>Yükselen</td><td>${gl(signOf(ch.asc))} ${sg(signOf(ch.asc)).n}</td><td>${fmtDeg(ch.asc)}</td><td>1. ev</td></tr><tr><td class="g">MC</td><td>Gökyüzü Ortası</td><td>${gl(signOf(ch.mc))} ${sg(signOf(ch.mc)).n}</td><td>${fmtDeg(ch.mc)}</td><td>–</td></tr>`;
  const wheelCard = (ch, title) => `<div class="card" style="grid-column:1/-1"><h2>${title}</h2>${drawWheel(ch)}</div>`;
  const TONE = { soft: 'akıcı bir destek ve fırsat getirir', hard: 'gerilim ve sınav getirebilir, sabırlı ol', neutral: 'bu alana yoğun odak ve güçlü bir başlangıç enerjisi katar' };

  function cross(plA, plB, keysA, keysB, orbMax) {
    const out = [];
    keysA.forEach(a => keysB.forEach(b => {
      let diff = Math.abs(plA[a].lon - plB[b].lon); if (diff > 180) diff = 360 - diff;
      for (const t of A.ASPECTS) { const orb = Math.abs(diff - t.angle); if (orb <= orbMax(t)) { out.push({ a, b, type: t, orb }); break; } }
    }));
    return out.sort((x, y) => x.orb - y.orb);
  }
  const aspTable = (title, list, la, lb, withText, max) => `<div class="card"><h2>${title}</h2>${list.length ? `<table><tr><th></th><th>${la} · ${lb}</th><th>Açı</th><th>Orb</th></tr>${list.slice(0, max || 16).map(x => `<tr><td class="g">${pg(x.a)}</td><td>${pn(x.a)} · ${pn(x.b)}</td><td style="color:${TC[x.type.tone]}">${x.type.name}</td><td>${x.orb.toFixed(1)}°</td></tr>`).join('')}</table>` : '<p class="note">Bu tarihte belirgin açı yok.</p>'}${withText ? list.slice(0, 5).map(x => `<p style="font-size:13.5px;margin:8px 0 0"><b style="color:${TC[x.type.tone]}">${pn(x.a)} ${x.type.name.toLowerCase()} ${pn(x.b)}:</b> ${PLANETS[x.a].d} ile ${PLANETS[x.b].d.toLowerCase()} arasındaki bağ ${TONE[x.type.tone]}.</p>`).join('') : ''}</div>`;
  const fmtDT = (ms, tz) => new Date(ms).toLocaleString('tr-TR', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const noPeople = '<div class="card"><p>Önce <b>Harita</b> sekmesinde bir doğum haritası çıkar; kişi otomatik kaydedilir. Sinastri için iki kişi gerekir.</p></div>';

  // ================= ANALİZ =================
  const MODES = [['transit', 'Transit'], ['prog', 'Progres'], ['sark', 'Solar Ark'], ['solar', 'Solar Dönüş'], ['lunar', 'Ay Dönüşü'], ['syn', 'Sinastri'], ['comp', 'Kompozit'], ['dav', 'Davison'], ['harm', 'Harmonik'], ['astro', 'Astrokartografi'], ['rect', 'Saat Düzeltme']];
  let mode = 'transit';
  const pad = n => String(n).padStart(2, '0');
  const dtLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $('aDate').value = dtLocal(new Date());
  MODES.forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.m = k; b.onclick = () => { mode = k; run(); }; $('aTabs').appendChild(b); });

  function run() {
    [...$('aTabs').children].forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    $('aBWrap').style.display = ['syn', 'comp', 'dav'].includes(mode) ? 'block' : 'none';
    $('aDWrap').style.display = ['syn', 'comp', 'dav', 'harm', 'astro', 'rect'].includes(mode) ? 'none' : 'block';
    const out = $('aOut');
    if (!people.length) { out.innerHTML = noPeople; return; }
    if (['syn', 'comp', 'dav'].includes(mode) && people.length < 2) { out.innerHTML = '<div class="card"><p>Bu analiz için <b>iki kişi</b> gerekir. Harita sekmesinde ikinci bir kişinin doğum bilgisini girip haritasını çıkar, sonra buraya dön.</p></div>'; return; }
    const pA = people[+$('aP').value] || people[0], nA = natalOf(pA), when = new Date($('aDate').value).getTime() || Date.now();
    const keys10 = A.KEYS.filter(k => k !== 'Node');
    let h = '';
    if (window.AdvModes && window.AdvModes[mode]) { window.AdvModes[mode]({ out, pA, nA, when, rerun: run }); return; }
    if (mode === 'transit') {
      const pl = A.planetsAt(when); for (const k of A.KEYS) pl[k].house = A.houseOf(pl[k].lon, nA.cusps);
      const asp = cross(pl, nA.planets, keys10, [...keys10, 'Node'], () => 3);
      h = `<div class="card"><h2>Transit – ${label(pA)}</h2><p class="note" style="margin:0">${new Date(when).toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short' })} anındaki gökyüzü ve senin doğum haritan.</p></div>` + posTable('Transit Gezegenler (natal evlerinde)', pl, true) + aspTable('Transit – Natal Açılar', asp, 'Transit', 'Natal', true) + (window.AdvModes && window.AdvModes.transitExtra ? window.AdvModes.transitExtra(nA, when) : '');
    } else if (mode === 'prog' || mode === 'sark') {
      const age = (when - nA.ms) / (365.2422 * 86400000);
      let pl, arc = 0;
      if (mode === 'prog') { pl = A.planetsAt(nA.ms + age * 86400000); }
      else { arc = norm(A.planetsAt(nA.ms + age * 86400000).Sun.lon - nA.planets.Sun.lon); pl = {}; A.KEYS.forEach(k => { pl[k] = { lon: norm(nA.planets[k].lon + arc), retro: false }; }); }
      const asp = cross(pl, nA.planets, keys10, [...keys10, 'Node'], () => 1.5);
      h = `<div class="card"><h2>${mode === 'prog' ? 'Sekonder Progres' : 'Solar Ark'} – ${label(pA)}</h2><p class="note" style="margin:0">Yaş: ${age.toFixed(1)}${mode === 'sark' ? ` · Güneş yayı: ${arc.toFixed(1)}°` : ''}. ${mode === 'prog' ? 'Bir gün = bir yıl yöntemi.' : 'Tüm gezegenler Güneş\'in ilerlediği yay kadar kaydırılır.'}</p></div>` + posTable(mode === 'prog' ? 'Progres Konumlar' : 'Solar Ark Konumlar', pl, false) + aspTable('Progres – Natal Açılar', asp, 'Progres', 'Natal', true);
    } else if (mode === 'solar' || mode === 'lunar') {
      const isSun = mode === 'solar', body = isSun ? 'Sun' : 'Moon', speed = isSun ? 0.9856 : 13.176, target = nA.planets[body].lon;
      const lonAt = t => A.planetsAt(t)[body].lon;
      let t;
      if (isSun) { const bd = new Date(nA.ms); t = Date.UTC(new Date(when).getFullYear(), bd.getUTCMonth(), bd.getUTCDate(), 12); }
      else t = when;
      const iter = () => { for (let i = 0; i < 8; i++) { let d = norm(lonAt(t) - target + 180) - 180; t -= d / speed * 86400000; } };
      iter(); if (!isSun && t < when) { t += 27.32 * 86400000; iter(); }
      const ch = A.chartAt(t, pA.lat, pA.lon);
      h = `<div class="card"><h2>${isSun ? 'Solar Dönüş (Güneş Dönüşü)' : 'Lunar Dönüş (Ay Dönüşü)'} – ${label(pA)}</h2><p style="margin:0">${fmtDT(t, pA.tz)}</p><p class="note">${isSun ? 'Güneş doğum konumuna döndüğü an; önümüzdeki yılın temasını gösterir.' : 'Ay doğum konumuna döndüğü an; bir aylık duygusal temayı gösterir.'} Harita doğum yerine göre kurulmuştur.</p></div>` + wheelCard(ch, 'Dönüş Haritası') + posTable('Dönüş Gezegenleri', ch.planets, true, ascRows(ch)) + aspTable('Dönüş – Natal Açılar', cross(ch.planets, nA.planets, keys10, keys10, () => 3), 'Dönüş', 'Natal', false, 10);
    } else {
      const pB = people[+$('aP2').value] || people[1], nB = natalOf(pB);
      if (mode === 'syn') {
        const asp = cross(nA.planets, nB.planets, keys10, keys10, t => t.key === 'conj' ? 6 : 5);
        const soft = asp.filter(x => x.type.tone === 'soft').length, hard = asp.filter(x => x.type.tone === 'hard').length, conj = asp.filter(x => x.type.tone === 'neutral').length;
        const sc = Math.max(20, Math.min(98, Math.round(50 + soft * 4 + conj * 2.5 - hard * 3)));
        const col = sc >= 75 ? '#6fe0a6' : sc >= 55 ? '#f4c96a' : '#ff9d7d';
        h = `<div class="card hero"><h2>Sinastri</h2><p class="sub">${label(pA)} &amp; ${label(pB)}</p><div class="ring" style="background:conic-gradient(${col} ${sc * 3.6}deg,#2a2360 0)"><div style="color:${col}">%${sc}</div></div><p class="sub">${soft} uyumlu · ${hard} gerilimli · ${conj} kavuşum</p></div>` + aspTable('İlişki Haritası Açıları', asp, pA.name || 'A', pB.name || 'B', true, 24);
      } else if (mode === 'comp') {
        const pl = {}; A.KEYS.forEach(k => { pl[k] = { lon: mid(nA.planets[k].lon, nB.planets[k].lon), retro: false }; });
        const asc = mid(nA.asc, nB.asc), mc = mid(nA.mc, nB.mc), cusps = nA.cusps.map((c, i) => mid(c, nB.cusps[i]));
        A.KEYS.forEach(k => pl[k].house = A.houseOf(pl[k].lon, cusps));
        const ch = { planets: pl, asc, mc, cusps, aspects: A.findAspects(pl) };
        const s = sg(signOf(pl.Sun.lon)), m = sg(signOf(pl.Moon.lon)), v = sg(signOf(pl.Venus.lon));
        h = `<div class="card"><h2>Kompozit Harita</h2><p class="note" style="margin:0">${label(pA)} &amp; ${label(pB)} – iki haritanın orta noktalarından oluşan ilişki haritası.</p><p>İlişkinin özü <b>${s.n}</b>: ${s.style} bir ortak amaç. Duygusal ortak dilin <b>${m.n}</b> (${m.style}); sevgi biçiminiz <b>${v.n}</b> burcunun tarzında.</p></div>` + wheelCard(ch, 'Kompozit Harita') + posTable('Kompozit Gezegenler', pl, true, ascRows(ch));
      } else {
        const ms = (nA.ms + nB.ms) / 2, lat = (pA.lat + pB.lat) / 2, lon = (pA.lon + pB.lon) / 2, ch = A.chartAt(ms, lat, lon);
        h = `<div class="card"><h2>Davison Haritası</h2><p class="note" style="margin:0">İki doğum anının ve yerinin orta noktası için kurulan gerçek bir harita: ${new Date(ms).toLocaleString('tr-TR', { timeZone: pA.tz, dateStyle: 'long', timeStyle: 'short' })}, enlem ${lat.toFixed(2)}, boylam ${lon.toFixed(2)}.</p></div>` + wheelCard(ch, 'Davison Haritası') + posTable('Davison Gezegenler', ch.planets, true, ascRows(ch));
      }
    }
    out.innerHTML = h;
  }
  $('aP').onchange = $('aP2').onchange = $('aDate').onchange = run;

  // ================= TAKVİM =================
  let cmode = 'moon';
  [['moon', 'Ay Takvimi'], ['hours', 'Gezegen Saatleri']].forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.m = k; b.onclick = () => { cmode = k; runCal(); }; $('cTabs').appendChild(b); });
  cityOrder().forEach(i => $('cCity').add(new Option(CITIES[i][0], i)));
  const sp = lsGet('astrolia_profile'); $('cCity').value = sp && sp.city !== 'x' && sp.city !== undefined ? sp.city : '0';
  $('cDate').value = dtLocal(new Date()).slice(0, 10);
  const MPH = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
  const HOURMEAN = { Sun: 'liderlik, yeni başlangıç, resmi işler', Moon: 'ev, aile, duygusal konular', Mars: 'spor, cesaret isteyen işler, rekabet', Mercury: 'iletişim, ticaret, sözleşme, öğrenme', Jupiter: 'büyüme, hukuk, eğitim, şans', Venus: 'aşk, güzellik, sanat, para', Saturn: 'disiplin, uzun vadeli işler, borçlar' };
  const CHALD = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'], DAYRULER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

  function sunTimes(y, m, d, lat, lon) {
    const noon0 = Date.UTC(y, m - 1, d, 12) - lon / 15 * 3600000;
    const N = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000), B = 2 * Math.PI * (N - 81) / 365;
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const noon = noon0 - eot * 60000, lam = A.planetsAt(noon).Sun.lon * Math.PI / 180, eps = 23.4393 * Math.PI / 180;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam)), phi = lat * Math.PI / 180;
    const c = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    const ha = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
    return { rise: noon - ha / 15 * 3600000, set: noon + ha / 15 * 3600000 };
  }

  function runCal() {
    [...$('cTabs').children].forEach(b => b.classList.toggle('on', b.dataset.m === cmode));
    $('cCityWrap').style.display = cmode === 'hours' ? 'block' : 'none';
    const [y, m, d] = $('cDate').value.split('-').map(Number); if (!y) return;
    let h = '';
    if (cmode === 'moon') {
      const rows = []; let prev = A.moonPhase(new Date(y, m - 1, d, 12).getTime());
      for (let i = 0; i < 30; i++) {
        const dt = new Date(y, m - 1, d + i, 12), ph = A.moonPhase(dt.getTime()), nx = A.moonPhase(new Date(y, m - 1, d + i + 1, 12).getTime());
        let tag = ''; if (nx.elongation < ph.elongation) tag = 'Yeni Ay'; else if (ph.elongation < 180 && nx.elongation >= 180) tag = 'Dolunay';
        const ms = signOf(ph.moonLon);
        rows.push(`<tr${tag ? ' style="background:rgba(155,123,255,.15)"' : ''}><td>${dt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', weekday: 'short' })}</td><td style="font-size:20px">${MPH[Math.round(ph.elongation / 45) % 8]}</td><td>${gl(ms)} ${sg(ms).n}</td><td>%${Math.round(ph.illum * 100)}</td><td style="color:var(--gold)">${tag}</td></tr>`);
      }
      h = `<div class="card"><h2>30 Günlük Ay Takvimi</h2><table><tr><th>Gün</th><th></th><th>Ay burcu</th><th>Aydınlık</th><th></th></tr>${rows.join('')}</table><p class="note">Ay burcu her gün öğlen saatine göredir. Yeni Ay ve Dolunay günleri vurgulanmıştır.</p></div>`;
    } else {
      const c = CITIES[+$('cCity').value] || CITIES[0], [, lat, lon, tz] = c;
      const t0 = sunTimes(y, m, d, lat, lon), t1 = sunTimes(y, m, d + 1, lat, lon);
      const wd = new Date(y, m - 1, d).getDay(), start = CHALD.indexOf(DAYRULER[wd]), now = Date.now();
      const tf = ms => new Date(ms).toLocaleTimeString('tr-TR', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
      const dayLen = (t0.set - t0.rise) / 12, nightLen = (t1.rise - t0.set) / 12, rows = [];
      for (let i = 0; i < 24; i++) {
        const s = i < 12 ? t0.rise + i * dayLen : t0.set + (i - 12) * nightLen, e = i < 12 ? s + dayLen : s + nightLen, k = CHALD[(start + i) % 7], cur = now >= s && now < e;
        rows.push(`<tr${cur ? ' style="background:rgba(244,201,106,.18)"' : ''}><td>${i < 12 ? '☀︎' : '☾︎'} ${tf(s)}–${tf(e)}</td><td>${pg(k)} ${pn(k)}</td><td style="font-size:12px;color:var(--mut)">${HOURMEAN[k]}</td></tr>`);
      }
      h = `<div class="card"><h2>Gezegen Saatleri – ${c[0]}</h2><p class="note" style="margin:0">Gün yöneticisi: <b style="color:var(--gold)">${pn(DAYRULER[wd])}</b> · Gün doğumu ${tf(t0.rise)} · Gün batımı ${tf(t0.set)}</p><table style="margin-top:8px"><tr><th>Saat</th><th>Yönetici</th><th>Uygun alan</th></tr>${rows.join('')}</table><p class="note">Şu anki saat vurgulanır. Gün doğumu/batımı yaklaşık hesaplanır (±birkaç dakika).</p></div>`;
    }
    $('cOut').innerHTML = h;
  }
  $('cDate').onchange = $('cCity').onchange = runCal;

  // ================= SEKME BAĞLAMA =================
  document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => { if (b.dataset.t === 'analiz') { refreshPeople(); run(); } if (b.dataset.t === 'cal') runCal(); }));
  $('btnPrint').onclick = () => window.print(); if (window.top !== window) $('btnPrint').style.display = 'none';
  refreshPeople();
})();
