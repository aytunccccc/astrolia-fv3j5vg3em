/* Astrolia – ileri analizler: harmonik haritalar, astrokartografi, doğum saati düzeltme, Chiron/asteroid transitleri */
(function () {
  const $ = id => document.getElementById(id);
  const A = window.Astro, P = window.Points, H = window.__astrolia, TXT = '︎';
  const { drawWheel, fmtDeg, signOf, gl, sg } = H;
  const norm = A.norm, rad = Math.PI / 180, deg = 180 / Math.PI;
  const nm = k => P.nameOf(k), gy = k => P.glyphOf(k) + (P.glyphOf(k).length > 1 ? '' : TXT);
  const TC = { soft: '#6fe0a6', hard: '#ff7d8d', neutral: '#f4c96a', minor: '#9d98d0' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const wrap180 = x => ((x + 540) % 360) - 180;
  const AdvModes = (window.AdvModes = {});

  // =====================================================================
  // 1) HARMONİK HARİTALAR
  // =====================================================================
  const HARM_INFO = {
    1: 'Doğum haritasının kendisi.',
    2: 'İkili ilişkiler, eşleşme ve işbirliği temaları.',
    3: 'Uyum, neşe ve işlerin kolay akması.',
    4: 'Zorluklar, engeller ve harekete geçme baskısı; sınanarak güçlenme.',
    5: 'Yaratıcılık, yetenek ve sanatsal güç. Üretkenliğin nerede olduğunu gösterir.',
    6: 'Rahatlık, keyif ve hafif akan uyum.',
    7: 'İlham, mistik ilgi, içsel arayış ve ruhsal sezgi.',
    8: 'Gerilim, dönüştürücü baskı ve yoğun krizlerden çıkış gücü.',
    9: 'Ruhsal olgunlaşma, uyum ve evlilik/ortaklık potansiyeli (Navamsa’ya benzer bir bakış).',
    10: 'Toplumsal başarı, ün ve itibar potansiyeli.',
    11: 'Alışılmışın dışı yetenekler ve sıradışı bağlar.',
    12: 'Karmik dersler, geçmişten gelen bağlar ve ince sezgi.'
  };
  let harmN = 5;
  function harmChart(nA, n) {
    const pl = {};
    A.KEYS.forEach(k => { pl[k] = { lon: norm(nA.planets[k].lon * n), retro: nA.planets[k].retro }; });
    const asc = norm(nA.asc * n), mc = norm(nA.mc * n), cusps = Array.from({ length: 12 }, (_, i) => norm(asc + i * 30));
    A.KEYS.forEach(k => { pl[k].house = A.houseOf(pl[k].lon, cusps); });
    return { planets: pl, asc, mc, cusps, aspects: A.findAspects(pl) };
  }
  AdvModes.harm = ctx => {
    const { out, nA, pA } = ctx, n = Math.max(1, Math.min(180, Math.round(harmN) || 1)), ch = harmChart(nA, n);
    const chips = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => `<button data-h="${i}" class="${i === n ? 'on' : ''}">${i}</button>`).join('');
    const rows = A.KEYS.map(k => `<tr><td class="g">${PLANETS[k].g + TXT}</td><td>${PLANETS[k].n}</td><td>${gl(signOf(ch.planets[k].lon))} ${sg(signOf(ch.planets[k].lon)).n}</td><td>${fmtDeg(ch.planets[k].lon)}</td></tr>`).join('');
    const conj = ch.aspects.filter(a => a.type.key === 'conj').slice(0, 10);
    const others = ch.aspects.filter(a => a.type.key !== 'conj').slice(0, 10);
    const arow = a => `<tr><td class="g">${PLANETS[a.a].g + TXT}</td><td>${PLANETS[a.a].n} · ${PLANETS[a.b].n}</td><td style="color:${TC[a.type.tone]}">${a.type.name}</td><td>${a.orb.toFixed(1)}°</td></tr>`;
    out.innerHTML = `<div class="card" style="grid-column:1/-1"><h2>Harmonik Harita – ${n}. harmonik</h2>
      <p class="note" style="margin-top:0">Her gezegenin boylamı ${n} ile çarpılıp 360°’ye indirilir. ${esc(HARM_INFO[n] || n + '. harmonik, haritandaki ' + n + 'li bölünme ilişkilerini öne çıkarır.')}</p>
      <div class="tabs" id="hChips">${chips}</div>
      <label class="f">Başka bir harmonik (1–180)</label><input id="hN" type="number" min="1" max="180" value="${n}"></div>`
      + `<div class="card" style="grid-column:1/-1">${drawWheel(ch)}<p class="note" style="text-align:center">Harmonik haritada kavuşan gezegenler o harmoniğin temasını birlikte taşır.</p></div>`
      + `<div class="card"><h2>Harmonik Konumlar</h2><table><tr><th></th><th>Gezegen</th><th>Burç</th><th>Derece</th></tr>${rows}</table></div>`
      + `<div class="card"><h2>Harmonik Kavuşumlar</h2>${conj.length ? `<table>${conj.map(arow).join('')}</table>` : '<p class="note">Bu harmonikte belirgin kavuşum yok.</p>'}<h3>Diğer açılar</h3>${others.length ? `<table>${others.map(arow).join('')}</table>` : '<p class="note">Yok.</p>'}<p class="note">${esc(pA.name || 'Kişi')} için hesaplandı. Kavuşumlar (orb ≤ 8°) ve açılar harmonik boylamlar üzerinden bulunur.</p></div>`;
    out.querySelectorAll('#hChips button').forEach(b => b.onclick = () => { harmN = +b.dataset.h; ctx.rerun(); });
    $('hN').onchange = () => { harmN = +$('hN').value; ctx.rerun(); };
  };

  // =====================================================================
  // 2) ASTROKARTOGRAFİ
  // =====================================================================
  const ACOL = { Sun: '#f4c96a', Moon: '#d6d6f0', Mercury: '#7fd1ff', Venus: '#ff9bd2', Mars: '#ff6b6b', Jupiter: '#ffb04d', Saturn: '#a78bfa', Uranus: '#4de0c8', Neptune: '#5b9bff', Pluto: '#c06bff', Chiron: '#9be86f' };
  const ANGLE_TXT = { ASC: 'kimliğini, görünüşünü ve çevreye ilk izlenimini', DSC: 'ilişkilerini ve ortaklıklarını', MC: 'kariyerini ve toplumsal konumunu', IC: 'yuvanı, ailen ve iç huzurunu' };
  const ANGLE_N = { ASC: 'Yükselen (ASC)', DSC: 'Alçalan (DSC)', MC: 'Gök Ortası (MC)', IC: 'Gök Dibi (IC)' };
  const PL_TXT = {
    Sun: 'canlılık, görünürlük ve özgüven', Moon: 'duygusal rahatlık ve aidiyet', Mercury: 'iletişim, ticaret ve öğrenme', Venus: 'aşk, uyum, güzellik ve para',
    Mars: 'enerji, rekabet ve gerginlik (dikkat gerekir)', Jupiter: 'şans, büyüme ve bolluk', Saturn: 'sorumluluk, ağırlık ve sınav', Uranus: 'ani değişim, özgürlük ve sürprizler',
    Neptune: 'hayal gücü, sezgi ve belirsizlik', Pluto: 'dönüşüm, yoğunluk ve güç mücadelesi', Chiron: 'eski yaraların şifası ve geçmişle yüzleşme'
  };
  function gmstOf(ms) { const T = ms / 86400000 + 2440587.5 - 2451545.0; return norm(280.46061837 + 360.98564736629 * T); }
  function eq(lon) { const e = 23.4393 * rad, l = lon * rad; return { ra: norm(Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)) * deg), dec: Math.asin(Math.sin(e) * Math.sin(l)) * deg }; }
  function astroBodies(nA) {
    P.enrich(nA);
    const b = {}; ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].forEach(k => b[k] = nA.planets[k].lon);
    if (nA.extra.Chiron) b.Chiron = nA.extra.Chiron.lon;
    return b;
  }
  function lineLon(lon, ms, ang, lat) { // bir çizginin verilen enlemdeki boylamı (yoksa null)
    const g = gmstOf(ms), e = eq(lon);
    if (ang === 'MC') return wrap180(e.ra - g);
    if (ang === 'IC') return wrap180(e.ra + 180 - g);
    const x = -Math.tan(lat * rad) * Math.tan(e.dec * rad); if (Math.abs(x) >= 1) return null;
    const hh = Math.acos(x) * deg;
    return wrap180(ang === 'ASC' ? e.ra - hh - g : e.ra + hh - g);
  }
  function linesNear(bodies, ms, lat, lon, orb) {
    const out = [];
    Object.keys(bodies).forEach(k => ['ASC', 'DSC', 'MC', 'IC'].forEach(ang => {
      const l = lineLon(bodies[k], ms, ang, lat); if (l == null) return;
      const d = Math.abs(wrap180(lon - l)) * Math.cos(lat * rad);
      if (d <= orb) out.push({ k, ang, d });
    }));
    return out.sort((a, b) => a.d - b.d);
  }
  const lineText = (k, ang) => `${nm(k)} ${ang} hattı: ${ANGLE_TXT[ang]} etkileyen bir hat; ${PL_TXT[k]} temalı.`;
  let acCity = null, acLine = 'Jupiter|MC';
  AdvModes.astro = ctx => {
    const { out, nA, pA } = ctx, ms = nA.ms, bodies = astroBodies(nA);
    const X = lon => ((lon + 180) * 2).toFixed(1), Y = lat => ((90 - lat) * 2).toFixed(1);
    let svg = `<svg viewBox="0 0 720 360" style="width:100%;height:auto;background:#0f0b2e;border-radius:12px" xmlns="http://www.w3.org/2000/svg">`;
    for (let lo = -150; lo <= 150; lo += 30) svg += `<line x1="${X(lo)}" y1="0" x2="${X(lo)}" y2="360" stroke="#241d5c" stroke-width=".5"/>`;
    for (let la = -60; la <= 60; la += 30) svg += `<line x1="0" y1="${Y(la)}" x2="720" y2="${Y(la)}" stroke="#241d5c" stroke-width=".5"/>`;
    svg += `<path d="${window.WORLD_PATH || ''}" fill="#2b2570" stroke="none" opacity=".9"/>`;
    Object.keys(bodies).forEach(k => {
      const c = ACOL[k] || '#fff';
      ['MC', 'IC'].forEach(ang => { const x = X(lineLon(bodies[k], ms, ang, 0)); svg += `<line x1="${x}" y1="0" x2="${x}" y2="360" stroke="${c}" stroke-width="1" ${ang === 'IC' ? 'stroke-dasharray="4 3"' : ''} opacity=".8"/>`; });
      ['ASC', 'DSC'].forEach(ang => {
        let d = '', prev = null;
        for (let la = -75; la <= 75; la += 2) {
          const l = lineLon(bodies[k], ms, ang, la); if (l == null) { prev = null; continue; }
          d += (prev == null || Math.abs(l - prev) > 90 ? 'M' : 'L') + X(l) + ' ' + Y(la); prev = l;
        }
        svg += `<path d="${d}" fill="none" stroke="${c}" stroke-width="1" ${ang === 'DSC' ? 'stroke-dasharray="4 3"' : ''} opacity=".8"/>`;
      });
      const mx = X(lineLon(bodies[k], ms, 'MC', 0));
      svg += `<text x="${mx}" y="10" fill="${c}" font-size="10" text-anchor="middle">${P.glyphOf(k)}${TXT}</text>`;
    });
    svg += `<circle cx="${X(pA.lon)}" cy="${Y(pA.lat)}" r="3" fill="#fff" stroke="#f4c96a"/></svg>`;
    const legend = Object.keys(bodies).map(k => `<span class="pill" style="color:${ACOL[k] || '#fff'}">${gy(k)} ${nm(k)}</span>`).join('');
    // şehir analizi
    const order = cityOrder(); if (acCity == null) acCity = String(order[0]);
    const cOpts = order.map(i => `<option value="${i}" ${String(i) === acCity ? 'selected' : ''}>${esc(CITIES[i][0])}</option>`).join('');
    const c = CITIES[+acCity], near = linesNear(bodies, ms, c[1], c[2], 6);
    const cityHtml = near.length ? `<table><tr><th></th><th>Hat</th><th>Uzaklık</th></tr>${near.map(x => `<tr><td class="g">${gy(x.k)}</td><td>${nm(x.k)} ${x.ang}</td><td>~${Math.round(x.d * 111)} km</td></tr>`).join('')}</table>`
      + near.slice(0, 6).map(x => `<p style="font-size:13.5px;margin:8px 0 0"><b style="color:${ACOL[x.k] || '#fff'}">${esc(lineText(x.k, x.ang))}</b></p>`).join('')
      : '<p class="note">Bu şehir hiçbir gezegen hattına 6° (yaklaşık 670 km) içinde değil; bölge nötr sayılır.</p>';
    // hat → şehirler
    const lOpts = Object.keys(bodies).flatMap(k => ['ASC', 'DSC', 'MC', 'IC'].map(a => `<option value="${k}|${a}" ${acLine === k + '|' + a ? 'selected' : ''}>${nm(k)} ${a}</option>`)).join('');
    const [lk, la] = acLine.split('|');
    const hits = CITIES.map((cc, i) => { const l = lineLon(bodies[lk], ms, la, cc[1]); return l == null ? null : { n: cc[0], d: Math.abs(wrap180(cc[2] - l)) * Math.cos(cc[1] * rad) }; }).filter(x => x && x.d <= 6).sort((a, b) => a.d - b.d);
    out.innerHTML = `<div class="card" style="grid-column:1/-1"><h2>Astrokartografi – ${esc(pA.name || 'Kişi')}</h2>
      <p class="note" style="margin-top:0">Doğum anında her gezegenin Yükselen (ASC), Alçalan (DSC), Gök Ortası (MC) ve Gök Dibi (IC) noktasında olduğu yerleri gösterir. Düz çizgi ASC/MC, kesikli çizgi DSC/IC. Beyaz nokta doğum yeridir.</p>${svg}<div style="margin-top:8px">${legend}</div></div>`
      + `<div class="card"><h2>Şehir Analizi</h2><label class="f">Şehir</label><select id="acCity">${cOpts}</select><div style="margin-top:10px">${cityHtml}</div><p class="note">Uzaklık hatta en yakın nokta için yaklaşıktır. Ay hattı yaklaşık hesaplanır.</p></div>`
      + `<div class="card"><h2>Hat Hangi Şehirlerden Geçiyor?</h2><label class="f">Gezegen hattı</label><select id="acLine">${lOpts}</select><div style="margin-top:10px">${hits.length ? `<table><tr><th>Şehir</th><th>Uzaklık</th></tr>${hits.map(h => `<tr><td>${esc(h.n)}</td><td>~${Math.round(h.d * 111)} km</td></tr>`).join('')}</table>` : '<p class="note">Listedeki şehirlerden hiçbiri bu hatta 6° içinde değil.</p>'}</div><p class="note">${esc(lineText(lk, la))}</p></div>`;
    $('acCity').onchange = () => { acCity = $('acCity').value; ctx.rerun(); };
    $('acLine').onchange = () => { acLine = $('acLine').value; ctx.rerun(); };
  };

  // =====================================================================
  // 3) DOĞUM SAATİ DÜZELTME (RECTIFICATION)
  // =====================================================================
  const EV = {
    marriage: { n: 'Evlilik / ciddi ilişkinin başlaması', pl: ['Venus', 'Moon', 'Sun', 'Mars'], tr: ['Jupiter', 'Saturn', 'Uranus'] },
    child: { n: 'Çocuğun doğumu', pl: ['Moon', 'Jupiter', 'Venus', 'Sun'], tr: ['Jupiter', 'Saturn'] },
    career: { n: 'Kariyerde önemli adım / terfi / yeni iş', pl: ['Sun', 'Saturn', 'Jupiter', 'Mars'], tr: ['Jupiter', 'Saturn', 'Pluto'] },
    move: { n: 'Taşınma / yurt dışına gitme', pl: ['Moon', 'Uranus', 'Jupiter', 'Mercury'], tr: ['Uranus', 'Jupiter'] },
    accident: { n: 'Kaza / ameliyat / ani olay', pl: ['Mars', 'Uranus', 'Pluto', 'Saturn'], tr: ['Uranus', 'Pluto', 'Saturn'] },
    loss: { n: 'Yakın kaybı / ayrılık', pl: ['Saturn', 'Pluto', 'Moon', 'Neptune'], tr: ['Saturn', 'Pluto'] },
    study: { n: 'Okul / eğitim başlangıcı veya bitişi', pl: ['Mercury', 'Jupiter', 'Saturn', 'Sun'], tr: ['Jupiter', 'Saturn'] }
  };
  const SLOW = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const evKey = p => 'astrolia_events|' + [p.name, p.date, p.lat, p.lon].join('|');
  let rectRes = null, rectWin = '120';

  function rectify(pA, nA, events, winMin) {
    const [y, m, d] = pA.date.split('-').map(Number), tz = pA.tz;
    let start, count;
    if (winMin === 'all') { start = A.localToUtcMs(y, m, d, 0, 0, tz); count = 720; } else { const w = +winMin; start = nA.ms - w * 60000; count = Math.round(w) + 1; }
    const step = winMin === 'all' ? 120000 : 120000; // 2 dk
    if (winMin !== 'all') count = Math.round(2 * +winMin / 2) + 1;
    const sunN = nA.planets.Sun.lon;
    const ev = events.map(e => {
      const [ey, em, ed] = e.date.split('-').map(Number), ems = A.localToUtcMs(ey, em, ed, 12, 0, tz);
      const age = (ems - nA.ms) / (365.2422 * 86400000);
      const arc = norm(A.planetsAt(nA.ms + age * 86400000).Sun.lon - sunN);
      return { e, arc, tp: A.planetsAt(ems), T: EV[e.type] };
    });
    const res = [];
    for (let i = 0; i < count; i++) {
      const ms = start + i * step, an = A.angles(ms, pA.lat, pA.lon), pl = A.planetsAt(ms);
      const angles = { Yükselen: an.asc, Alçalan: norm(an.asc + 180), 'Orta Gök': an.mc, 'Gök Dibi': norm(an.mc + 180) };
      let score = 0; const notes = [];
      const hit = (a, b) => { const dd = Math.abs(norm(a - b + 180) - 180); return dd <= 1 ? 1 - dd : 0; };
      ev.forEach(x => {
        const lab = x.T.n.split(' /')[0] + ' ' + x.e.date.slice(0, 4);
        Object.entries(angles).forEach(([an_, al]) => {
          x.T.pl.forEach(pk => {
            const dir = norm(al + x.arc), h1 = hit(dir, pl[pk].lon);          // yönlendirilmiş açı → natal gezegen
            if (h1) { score += h1; notes.push(`${lab}: yönlendirilmiş ${an_} ↔ ${PLANETS[pk].n}`); }
            const h2 = hit(norm(pl[pk].lon + x.arc), al);                      // yönlendirilmiş gezegen → natal açı
            if (h2) { score += h2 * 0.8; notes.push(`${lab}: yönlendirilmiş ${PLANETS[pk].n} ↔ ${an_}`); }
          });
          SLOW.forEach(tk => {
            const h3 = hit(x.tp[tk].lon, al); if (h3) { const w = x.T.tr.includes(tk) ? 1 : 0.4; score += h3 * w; notes.push(`${lab}: transit ${PLANETS[tk].n} ↔ ${an_}`); }
          });
        });
      });
      res.push({ ms, score: score / Math.max(1, ev.length), notes, asc: an.asc, mc: an.mc });
    }
    // birbirine 10 dk'dan yakın adayları ele
    const sorted = res.slice().sort((a, b) => b.score - a.score), pick = [];
    sorted.forEach(r => { if (pick.length < 6 && !pick.some(p => Math.abs(p.ms - r.ms) < 10 * 60000)) pick.push(r); });
    return { pick, max: sorted[0] ? sorted[0].score : 0 };
  }

  AdvModes.rect = ctx => {
    const { out, nA, pA } = ctx, key = evKey(pA), events = lsGet(key) || [];
    const tOpts = Object.entries(EV).map(([k, v]) => `<option value="${k}">${esc(v.n)}</option>`).join('');
    const list = events.map((e, i) => `<tr><td>${e.date.split('-').reverse().join('.')}</td><td>${esc(EV[e.type].n)}</td><td><button class="ghost" data-del="${i}">Sil</button></td></tr>`).join('');
    const hhmm = ms => new Date(ms).toLocaleTimeString('tr-TR', { timeZone: pA.tz, hour: '2-digit', minute: '2-digit' });
    let resHtml = '';
    if (rectRes && rectRes.key === key) {
      const mx = Math.max(rectRes.max, 0.01);
      resHtml = `<div class="card" style="grid-column:1/-1"><h2>Olası Doğum Saatleri</h2>`
        + rectRes.pick.map((r, i) => `<div style="margin:10px 0;padding:10px;border:1px solid var(--line);border-radius:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">${hhmm(r.ms)}</b><span class="note" style="margin:0">Yükselen ${gl(signOf(r.asc))} ${sg(signOf(r.asc)).n} ${fmtDeg(r.asc)} · MC ${sg(signOf(r.mc)).n} ${fmtDeg(r.mc)}</span></div>`
          + `<div class="bar" style="margin:6px 0"><i style="width:${Math.round(r.score / mx * 100)}%"></i></div><div class="note" style="margin:0">Puan: ${r.score.toFixed(2)}${i === 0 ? ' (en yüksek)' : ''} · Kayıtlı saat: ${hhmm(nA.ms)}</div>`
          + (r.notes.length ? `<details><summary style="cursor:pointer;color:var(--acc);font-size:13px">Neden bu saat? (${r.notes.length} eşleşme)</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:13px">${[...new Set(r.notes)].slice(0, 14).map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>` : '') + '</div>').join('')
        + `<p class="note">Bu yöntem (Güneş yayı yönlendirmesi + yavaş gezegen transitleri) bir ipucu verir, kesin sonuç değildir. Ne kadar çok ve kesin tarihli olay girersen sonuç o kadar güvenilir olur; en az 4–5 olay önerilir. Yakın puanlı saatler arasında kalırsan hayat olaylarını en iyi anlatan Yükselen burcunu seç.</p></div>`;
    }
    out.innerHTML = `<div class="card" style="grid-column:1/-1"><h2>Doğum Saati Düzeltme</h2>
      <p class="note" style="margin-top:0">Doğum saatin tam kesin değilse hayatındaki önemli olayların tarihlerini gir; Astrolia bu olaylarla en iyi uyuşan saati arar. <b>${esc(pA.name || 'Kişi')}</b> için kayıtlı saat: ${hhmm(nA.ms)}.</p>
      <div class="two"><div><label class="f">Olay tarihi</label><input id="rDate" type="date"></div><div><label class="f">Olay türü</label><select id="rType">${tOpts}</select></div></div>
      <button class="ghost" id="rAdd" style="margin-top:10px">Olay ekle</button>
      ${events.length ? `<table style="margin-top:10px">${list}</table>` : '<p class="note">Henüz olay eklenmedi.</p>'}
      <label class="f">Arama aralığı</label><select id="rWin"><option value="30">Kayıtlı saatin ±30 dakikası</option><option value="60">±1 saat</option><option value="120">±2 saat</option><option value="240">±4 saat</option><option value="all">Tüm gün (saati hiç bilmiyorum)</option></select>
      <button class="go" id="rGo">Saati Ara ✦</button></div>` + resHtml;
    $('rWin').value = rectWin;
    $('rAdd').onclick = () => { const d = $('rDate').value; if (!d) return; events.push({ date: d, type: $('rType').value }); lsSet(key, events); ctx.rerun(); };
    out.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { events.splice(+b.dataset.del, 1); lsSet(key, events); rectRes = null; ctx.rerun(); });
    $('rGo').onclick = () => {
      rectWin = $('rWin').value;
      if (!events.length) { out.querySelector('.note').textContent = 'Önce en az bir olay ekle.'; return; }
      rectRes = Object.assign({ key }, rectify(pA, nA, events, rectWin)); ctx.rerun();
    };
  };

  // =====================================================================
  // 4) CHİRON / ASTEROİD TRANSİT YORUMLARI
  // =====================================================================
  const BT = {
    Chiron: 'eski yaraların ve hassas konuların yüzeye çıktığı, ama şifa bulabileceğin bir dönem',
    Ceres: 'bakım, beslenme, aile ve sevgiyi nasıl verip aldığınla ilgili temaların öne çıktığı bir süreç',
    Pallas: 'strateji, akıllıca çözümler ve adalet duygunun öne çıktığı bir süreç',
    Juno: 'bağlılık, ortaklık ve ilişkilerdeki sözler ile beklentilerin gündeme geldiği bir süreç',
    Vesta: 'odaklanma, adanmışlık ve kendine ayırdığın kutsal zamanın öne çıktığı bir süreç',
    Lilith: 'bastırılmış duyguların ve sınır koyma ihtiyacının ortaya çıktığı yoğun bir çekim'
  };
  const TT = { soft: 'akıcı bir destek ve fırsat getirir', hard: 'gerilim ve sınav getirebilir; sabırlı ve bilinçli ol', neutral: 'yoğun bir odak ve güçlü bir başlangıç enerjisi katar' };
  const TARGET_D = k => k === 'Asc' ? 'kimliğin ve dış görünüşün' : k === 'MC' ? 'kariyerin ve toplumsal konumun' : (PLANETS[k] ? PLANETS[k].d.toLowerCase() : (P.META[k] ? P.META[k].d.toLowerCase() : nm(k)));
  const MAJ = P.ASP.filter(t => t.major);
  AdvModes.transitExtra = (nA, when) => {
    P.enrich(nA);
    const sky = A.planetsAt(when), tx = P.extraBodies(when, sky.Node.lon), keys = [...P.BODY_ORDER, 'Lilith'].filter(k => tx[k]);
    if (!keys.length) return '';
    const rows = keys.map(k => { const hh = A.houseOf(tx[k].lon, nA.cusps); return `<tr><td class="g">${gy(k)}</td><td>${nm(k)}${tx[k].retro ? ' ℞' : ''}</td><td>${gl(signOf(tx[k].lon))} ${sg(signOf(tx[k].lon)).n}</td><td>${fmtDeg(tx[k].lon)}</td><td>${hh}. ev</td></tr>`; }).join('');
    const targets = { Asc: nA.asc, MC: nA.mc };
    [...P.MAIN, 'Node'].forEach(k => targets[k] = nA.planets[k].lon);
    [...P.BODY_ORDER, 'Lilith'].forEach(k => { if (nA.extra[k]) targets[k] = nA.extra[k].lon; });
    const hits = [];
    keys.forEach(t => Object.keys(targets).forEach(g => {
      let diff = Math.abs(tx[t].lon - targets[g]); if (diff > 180) diff = 360 - diff;
      for (const a of MAJ) { const orb = Math.abs(diff - a.angle); if (orb <= a.orb * 0.4) { hits.push({ t, g, a, orb }); break; } }
    }));
    hits.sort((x, y) => x.orb - y.orb);
    const hrow = h => `<tr><td class="g">${gy(h.t)}</td><td>${nm(h.t)} → natal ${nm(h.g)}</td><td style="color:${TC[h.a.tone]}">${h.a.name}</td><td>${h.orb.toFixed(1)}°</td></tr>`;
    const txt = hits.slice(0, 8).map(h => `<p style="font-size:13.5px;margin:8px 0 0"><b style="color:${TC[h.a.tone]}">Transit ${nm(h.t)} ${h.a.name.toLowerCase()} natal ${nm(h.g)}:</b> ${BT[h.t]}. ${TARGET_D(h.g).charAt(0).toUpperCase() + TARGET_D(h.g).slice(1)} alanında bu etki ${TT[h.a.tone]}.</p>`).join('');
    return `<div class="card"><h2>Chiron ve Asteroid Transitleri</h2><table><tr><th></th><th>Nokta</th><th>Burç</th><th>Derece</th><th>Natal ev</th></tr>${rows}</table></div>`
      + `<div class="card"><h2>Chiron/Asteroid Transit Açıları</h2>${hits.length ? `<table><tr><th></th><th>Transit → natal</th><th>Açı</th><th>Orb</th></tr>${hits.slice(0, 14).map(hrow).join('')}</table>${txt}` : '<p class="note">Bu tarihte Chiron, asteroid veya Lilith için belirgin transit açı yok.</p>'}<p class="note">Orb: kavuşum/karşıt ≈3°, kare/üçgen ≈2.8°, altmışlık 2°.</p></div>`;
  };
})();
