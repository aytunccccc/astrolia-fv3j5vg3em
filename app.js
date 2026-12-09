(function () {
  const $ = id => document.getElementById(id);
  const A = window.Astro;
  const TXT = '︎';
  const sg = i => SIGNS[i];
  const gl = i => SIGNS[i].g + TXT;
  const norm = A.norm;

  // ---------- yardımcılar ----------
  function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; }
  function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
  const fmtDeg = lon => { const d = norm(lon) % 30, m = Math.floor((d % 1) * 60); return Math.floor(d) + '°' + String(m).padStart(2, '0') + '′'; };
  const signOf = lon => Math.floor(norm(lon) / 30);
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  function toast(t) { let e = $('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#f4c96a;color:#1a1440;padding:10px 16px;border-radius:12px;z-index:20;font-size:14px'; document.body.appendChild(e); } e.textContent = t; e.style.display = 'block'; setTimeout(() => e.style.display = 'none', 2500); }
  // ---------- sekmeler ----------
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => show(b.dataset.t));
  function show(t) {
    document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.t === t));
    document.querySelectorAll('main section').forEach(s => s.classList.toggle('on', s.id === 's-' + t));
    window.scrollTo(0, 0);
  }

  // ---------- BUGÜN ----------
  let curSign = 0;
  const chips = $('chips');
  SIGNS.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.innerHTML = `<b>${gl(i)}</b><span>${s.n}</span>`;
    b.onclick = () => { curSign = i; lsSet('astrolia_sign', i); renderToday(); };
    chips.appendChild(b);
  });

  function phaseOf(el) { return MOON_PHASES.find(p => el < p.max); }

  function renderToday() {
    [...chips.children].forEach((c, i) => c.classList.toggle('on', i === curSign));
    const s = sg(curSign), now = new Date();
    const dayKey = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    const r = rng(hash(dayKey + '|' + curSign));
    const sc = () => 45 + Math.floor(r() * 54);
    const sky = A.planetsAt(now.getTime());
    const moonSign = signOf(sky.Moon.lon);
    const ph = A.moonPhase(now.getTime()), phase = phaseOf(ph.elongation);
    const dist = ((moonSign - curSign) % 12 + 12) % 12;
    const dateStr = now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });

    $('todayHero').innerHTML = `<div class="sub">${dateStr}</div><div class="big" style="color:${SIGN_COLORS[s.el]}">${gl(curSign)}</div>
      <h2 style="margin:0">${s.n} Burcu</h2><div class="sub">${s.dates} · ${s.el} · Yöneticisi ${s.ruler}</div>
      <p style="margin:12px 0 0;font-size:15px">${pick(DAILY.tip, r)}</p>`;

    const rows = [['Aşk', 'love'], ['Kariyer', 'career'], ['Sağlık', 'health']].map(([l, k]) => {
      const v = sc(); return `<div class="row"><label>${l}</label><div class="bar"><i style="width:${v}%"></i></div><span>%${v}</span></div><p>${pick(DAILY[k], r)}</p>`;
    }).join('');
    const num = 1 + Math.floor(r() * 99), col = pick(LUCKY_COLORS, r);
    $('todayBars').innerHTML = `<h2>Günlük Yorum</h2>${rows}<span class="pill">Şanslı sayı <b>${num}</b></span><span class="pill">Şanslı renk <b>${col}</b></span><span class="pill">Enerji <b>%${sc()}</b></span>`;

    $('todaySky').innerHTML = `<h2>Bugünün Gökyüzü</h2>
      <p style="margin:0 0 8px">☽${TXT} <b>${phase.n}</b> · aydınlık %${Math.round(ph.illum * 100)}<br><span style="color:var(--mut);font-size:13px">${phase.t}</span></p>
      <p style="margin:0 0 8px">Ay şu an <b>${gl(moonSign)} ${sg(moonSign).n}</b> burcunda, ${fmtDeg(sky.Moon.lon)}.<br><span style="color:var(--mut);font-size:13px">${MOON_TRANSIT[dist]}</span></p>
      <div>${['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map(k => `<span class="pill">${PLANETS[k].g + TXT} ${PLANETS[k].n} <b>${sg(signOf(sky[k].lon)).n}${sky[k].retro ? ' ℞' : ''}</b></span>`).join('')}</div>
      ${['Mercury', 'Venus', 'Mars'].some(k => sky[k].retro) ? `<p class="note">℞ = gezegen şu an geri hareketli görünüyor; o alanda acele etmemek iyi olur.</p>` : ''}`;
  }

  // ---------- HARİTA ----------
  const fCity = $('fCity');
  cityOrder().forEach(i => fCity.add(new Option(CITIES[i][0], i)));
  fCity.add(new Option('Diğer (elle gir)', 'x'));
  fCity.value = '0';
  fCity.onchange = () => { $('manual').style.display = fCity.value === 'x' ? 'block' : 'none'; };

  function drawWheel(ch) {
    const S = 420, c = S / 2, R1 = 200, R2 = 166, R3 = 108;
    const pt = (lon, r) => { const a = (180 + (lon - ch.asc)) * Math.PI / 180; return [c + r * Math.cos(a), c - r * Math.sin(a)]; };
    let o = `<svg class="wheel" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">`;
    o += `<defs><radialGradient id="rg"><stop offset="0" stop-color="#241c5a"/><stop offset="1" stop-color="#120e34"/></radialGradient></defs>`;
    o += `<circle cx="${c}" cy="${c}" r="${R1}" fill="url(#rg)" stroke="#4a3fa0" stroke-width="1.5"/><circle cx="${c}" cy="${c}" r="${R2}" fill="none" stroke="#4a3fa0"/><circle cx="${c}" cy="${c}" r="${R3}" fill="#120e34" stroke="#4a3fa0"/>`;
    for (let i = 0; i < 12; i++) {
      const a = i * 30, [x1, y1] = pt(a, R1), [x2, y2] = pt(a, R2), [gx, gy] = pt(a + 15, (R1 + R2) / 2);
      o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4a3fa0"/>`;
      o += `<text x="${gx}" y="${gy}" fill="${SIGN_COLORS[SIGNS[i].el]}" font-size="20" text-anchor="middle" dominant-baseline="central">${gl(i)}</text>`;
    }
    for (let h = 0; h < 12; h++) {
      const a = ch.cusps[h], [x1, y1] = pt(a, R3), [x2, y2] = pt(a, R2), [nx, ny] = pt(a + norm(ch.cusps[(h + 1) % 12] - a) / 2, R3 - 12);
      o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${h % 3 === 0 ? '#f4c96a' : '#352d78'}" stroke-width="${h % 3 === 0 ? 1.6 : 1}"/>`;
      o += `<text x="${nx}" y="${ny}" fill="#6f68b0" font-size="10" text-anchor="middle" dominant-baseline="central">${h + 1}</text>`;
    }
    const col = { soft: '#6fe0a6', hard: '#ff7d8d', neutral: '#f4c96a' };
    ch.aspects.forEach(a => {
      const [x1, y1] = pt(ch.planets[a.a].lon, R3 - 22), [x2, y2] = pt(ch.planets[a.b].lon, R3 - 22);
      o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col[a.type.tone]}" stroke-opacity=".55" stroke-width="1"/>`;
    });
    // gezegen yerleşimi (çakışmayı önle)
    const items = A.KEYS.map(k => ({ k, lon: ch.planets[k].lon, disp: ch.planets[k].lon })).sort((x, y) => x.lon - y.lon);
    for (let it = 0; it < 40; it++) {
      for (let i = 0; i < items.length; i++) {
        const n = items[(i + 1) % items.length];
        let gap = norm(n.disp - items[i].disp); if (items.length > 1 && gap > 180) continue;
        if (gap < 9) { const push = (9 - gap) / 2; items[i].disp -= push; n.disp += push; }
      }
    }
    items.forEach(p => {
      const [tx, ty] = pt(p.lon, R2), [tx2, ty2] = pt(p.lon, R2 - 7), [gx, gy] = pt(p.disp, R2 - 20);
      o += `<line x1="${tx}" y1="${ty}" x2="${tx2}" y2="${ty2}" stroke="#f4c96a"/>`;
      o += `<text x="${gx}" y="${gy}" fill="#fff" font-size="17" text-anchor="middle" dominant-baseline="central">${PLANETS[p.k].g + TXT}</text>`;
    });
    const [ax, ay] = pt(ch.asc, R1 + 0), [mx, my] = pt(ch.mc, R1);
    o += `<text x="${c - R1 - 2}" y="${c - 8}" fill="#f4c96a" font-size="11" text-anchor="start" font-weight="700">AC</text>`;
    o += `<text x="${mx}" y="${my + (my < c ? 12 : -4)}" fill="#f4c96a" font-size="11" text-anchor="middle" font-weight="700">MC</text></svg>`;
    return o;
  }

  function interpret(ch) {
    const P = ch.planets, out = [];
    const si = signOf(P.Sun.lon), mi = signOf(P.Moon.lon), ai = signOf(ch.asc);
    out.push(`<h3>${gl(si)} Güneş burcun: ${sg(si).n}</h3><p>${sg(si).sun}</p>`);
    out.push(`<h3>${gl(mi)} Ay burcun: ${sg(mi).n}</h3><p>${sg(mi).moon}</p>`);
    out.push(`<h3>${gl(ai)} Yükselen burcun: ${sg(ai).n}</h3><p>${sg(ai).asc}</p>`);
    ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].forEach(k => {
      const i = signOf(P[k].lon);
      out.push(`<h3>${PLANETS[k].g + TXT} ${PLANETS[k].n} – ${sg(i).n}${P[k].retro ? ' ℞' : ''}</h3><p>${PLANETS[k].d} ${sg(i).style} bir yapıda; bu enerji ${P[k].house}. evde (${HOUSES[P[k].house - 1]}) kendini gösteriyor.${P[k].retro ? ' Geri hareketli olduğu için bu alanı içe dönük ve derin yaşarsın.' : ''}</p>`);
    });
    const el = { 'Ateş': 0, 'Toprak': 0, 'Hava': 0, 'Su': 0 }; ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars'].forEach(k => el[sg(signOf(P[k].lon)).el]++); el[sg(ai).el]++;
    const top = Object.entries(el).sort((a, b) => b[1] - a[1])[0][0];
    const elTxt = { 'Ateş': 'Haritanda ateş elementi baskın: enerjik, girişken ve ilham vericisin.', 'Toprak': 'Haritanda toprak elementi baskın: pratik, sabırlı ve gerçekçisin.', 'Hava': 'Haritanda hava elementi baskın: zihinsel, sosyal ve iletişim odaklısın.', 'Su': 'Haritanda su elementi baskın: duygusal, sezgisel ve empatiksin.' };
    out.push(`<h3>Element dengen</h3><p>${elTxt[top]}</p><div>${Object.entries(el).map(([k, v]) => `<span class="pill">${k} <b>${v}</b></span>`).join('')}</div>`);
    return out.join('');
  }

  // ---------- ek bölümler: sanal noktalar, Chiron/asteroidler, açılar, sabit yıldızlar, orta noktalar ----------
  const PT = window.Points, MC_ = { soft: '#6fe0a6', hard: '#ff7d8d', neutral: '#f4c96a', minor: '#9d98d0' };
  const pRow = (k, o, withHouse) => `<tr><td class="g" style="font-size:${PT.glyphOf(k).length > 1 ? 12 : 18}px">${PT.glyphOf(k) + (PT.glyphOf(k).length > 1 ? '' : TXT)}</td><td>${PT.nameOf(k)}${o.retro ? ' ℞' : ''}</td><td>${gl(signOf(o.lon))} ${sg(signOf(o.lon)).n}</td><td>${fmtDeg(o.lon)}</td><td>${withHouse ? o.house + '. ev' : ''}</td></tr>`;
  const tbl = (title, rows, note) => `<div class="card"><h2>${title}</h2><table><tr><th></th><th>Nokta</th><th>Burç</th><th>Derece</th><th>Ev</th></tr>${rows}</table>${note ? `<p class="note">${note}</p>` : ''}</div>`;

  function extraCards(ch) {
    const X = ch.extra, has = k => X[k];
    const bodies = PT.BODY_ORDER.filter(has).concat(['Lilith']).map(k => pRow(k, X[k], true)).join('');
    const sens = ['SNode', 'Fortune', 'Spirit', 'Vertex', 'East'].map(k => pRow(k, X[k], true)).join('');
    const cusps = ch.cusps.map((c, i) => `<tr><td></td><td>${i + 1}. ev</td><td>${gl(signOf(c))} ${sg(signOf(c)).n}</td><td>${fmtDeg(c)}</td><td></td></tr>`).join('');
    const asp = PT.aspectsAll(ch);
    const aRow = a => `<tr><td class="g" style="font-size:14px">${PT.glyphOf(a.a)}${TXT}</td><td>${PT.nameOf(a.a)} · ${PT.nameOf(a.b)}</td><td colspan="2" style="color:${MC_[a.type.tone]}">${a.type.name}</td><td>${a.orb.toFixed(1)}°</td></tr>`;
    const major = asp.filter(a => a.type.major), minor = asp.filter(a => !a.type.major);
    const stars = PT.starHits(ch).map(s => `<tr><td class="g">★</td><td>${s.star}</td><td colspan="2">${PT.nameOf(s.key)} ile kavuşum</td><td>${s.orb.toFixed(1)}°</td></tr>`).join('');
    const starTxt = PT.starHits(ch).slice(0, 6).map(s => `<p style="margin:6px 0"><b>${PT.nameOf(s.key)} – ${s.star}:</b> ${s.text}.</p>`).join('');
    const mp = PT.midpoints(ch);
    const mpRows = mp.hits.slice(0, 20).map(h => `<tr><td class="g" style="font-size:14px">${PT.glyphOf(h.k)}${TXT}</td><td>${PT.nameOf(h.k)}</td><td colspan="2">${PT.nameOf(h.a)}/${PT.nameOf(h.b)} ${h.opp ? 'karşı noktası' : 'orta noktası'}</td><td>${h.orb.toFixed(1)}°</td></tr>`).join('');
    const mpAll = mp.mids.map(m => `<tr><td></td><td>${PT.nameOf(m.a)}/${PT.nameOf(m.b)}</td><td>${gl(signOf(m.lon))} ${sg(signOf(m.lon)).n}</td><td>${fmtDeg(m.lon)}</td><td></td></tr>`).join('');
    return tbl('Chiron ve Asteroidler', bodies, (has('Chiron') ? '' : 'Bu doğum tarihi için Chiron ve asteroid verisi yok (1920–2060 arası desteklenir). ') + 'Konumlar NASA/JPL verisine dayanır. Lilith, ortalama Kara Ay’dır.')
      + tbl('Sanal Noktalar', sens, 'Şans ve Ruh noktaları gündüz/gece doğumuna göre hesaplanır.')
      + `<div class="card"><h2>Ev Başlangıçları (${A.HOUSE_SYSTEMS[A.getHouseSystem()]})</h2><table><tr><th></th><th>Ev</th><th>Burç</th><th>Derece</th><th></th></tr>${cusps}</table></div>`
      + `<div class="card"><h2>Açılar</h2><table><tr><th></th><th>Noktalar</th><th colspan="2">Açı</th><th>Orb</th></tr>${major.map(aRow).join('') || '<tr><td colspan="5">Belirgin açı yok</td></tr>'}</table>`
      + `<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--acc)">Küçük açılar (${minor.length})</summary><table>${minor.map(aRow).join('') || '<tr><td>Yok</td></tr>'}</table></details>`
      + `<p class="note">Yeşil uyumlu, kırmızı gerilimli, sarı kavuşum, gri küçük açılardır. Chiron, asteroid ve Lilith açılarında orb daha dardır.</p></div>`
      + `<div class="card"><h2>Sabit Yıldızlar</h2>${stars ? `<table><tr><th></th><th>Yıldız</th><th colspan="2">Temas</th><th>Orb</th></tr>${stars}</table><h3>Anlamları</h3>${starTxt}` : '<p style="margin:0">Bu haritada 1° içinde yakın temas eden belirgin sabit yıldız yok.</p>'}<p class="note">Yaklaşık konumlar; 1° orb ile ana gezegenler, Yükselen, Orta Gök ve Düğüm taranır.</p></div>`
      + `<div class="card"><h2>Orta Noktalar</h2>${mpRows ? `<table><tr><th></th><th>Nokta</th><th colspan="2">Orta nokta</th><th>Orb</th></tr>${mpRows}</table>` : '<p style="margin:0">1° içinde belirgin orta nokta teması yok.</p>'}`
      + `<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--acc)">Tüm orta noktalar (${mp.mids.length})</summary><table>${mpAll}</table></details></div>`;
  }

  function interpretExtra(ch) {
    const X = ch.extra, out = [];
    ['Chiron', 'Lilith', 'Ceres', 'Pallas', 'Juno', 'Vesta', 'SNode', 'Fortune', 'Vertex'].forEach(k => {
      const o = X[k]; if (!o) return; const i = signOf(o.lon), m = PT.META[k];
      out.push(`<h3>${m.g + (m.g.length > 1 ? '' : TXT)} ${m.n} – ${sg(i).n}${o.retro ? ' ℞' : ''}</h3><p>${m.d}. ${sg(i).style} bir yapıda; bu enerji ${o.house}. evde (${HOUSES[o.house - 1]}) kendini gösteriyor.</p>`);
    });
    return out.join('');
  }

  // ---------- yapay zeka yorumu (isteğe bağlı; kullanıcının kendi API anahtarı gerekir) ----------
  function chartSummary(ch, name) {
    const L = k => { const o = k in ch.planets ? ch.planets[k] : ch.extra[k]; return `${PT.nameOf(k)}: ${sg(signOf(o.lon)).n} ${fmtDeg(o.lon)}, ${o.house}. ev${o.retro ? ', geri' : ''}`; };
    const keys = [...PT.MAIN, 'Node', ...PT.BODY_ORDER.filter(k => ch.extra[k]), 'Lilith', 'Fortune'];
    const asp = PT.aspectsAll(ch).filter(a => a.type.major).slice(0, 18).map(a => `${PT.nameOf(a.a)} ${a.type.name} ${PT.nameOf(a.b)} (${a.orb.toFixed(1)}°)`);
    return `Kişi: ${name || 'İsimsiz'}\nEv sistemi: ${A.HOUSE_SYSTEMS[A.getHouseSystem()]}\nYükselen: ${sg(signOf(ch.asc)).n} ${fmtDeg(ch.asc)}\nOrta Gök: ${sg(signOf(ch.mc)).n} ${fmtDeg(ch.mc)}\n` + keys.map(L).join('\n') + '\nAçılar: ' + asp.join('; ');
  }
  async function aiReadChart(ch, name, box) {
    const key = (lsGet('astrolia_settings') || {}).aiKey;
    if (!key) { box.textContent = 'Yapay zeka yorumu için Ayarlar sekmesinden API anahtarını girmelisin.'; return; }
    box.textContent = 'Yorum yazılıyor… (yarım dakika kadar sürebilir)';
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({
          model: 'claude-sonnet-5-5', max_tokens: 2500,
          system: 'Sen deneyimli, sıcak bir astroloğusun. Verilen doğum haritasını Türkçe, sade ve anlaşılır dille yorumla. Başlıklar: Genel karakter, Duygusal dünya, Aşk ve ilişkiler, Kariyer ve para, Chiron ve gölge yanlar, Dikkat edilecek açılar, Tavsiye. Yaklaşık 700 kelime yaz. Kesin kehanet verme, tıbbi/hukuki/finansal tavsiye verme, korkutucu ifadelerden kaçın. Markdown işareti kullanma, sadece düz metin ve boş satırla ayrılmış paragraflar yaz.',
          messages: [{ role: 'user', content: chartSummary(ch, name) }]
        })
      });
      const j = await r.json();
      if (!r.ok) { box.textContent = 'Hata: ' + ((j.error && j.error.message) || r.status); return; }
      const text = (j.content || []).map(c => c.text || '').join('');
      box.innerHTML = ''; text.split(/\n{2,}/).forEach(p => { const e = document.createElement('p'); e.textContent = p.replace(/[#*]/g, '').trim(); if (e.textContent) box.appendChild(e); });
    } catch (e) { box.textContent = 'Bağlantı hatası: internet bağlantını ve API anahtarını kontrol et.'; }
  }

  function renderChart(ch, name) {
    PT.enrich(ch);
    const P = ch.planets, si = signOf(P.Sun.lon), mi = signOf(P.Moon.lon), ai = signOf(ch.asc);
    const rows = A.KEYS.map(k => `<tr><td class="g">${PLANETS[k].g + TXT}</td><td>${PLANETS[k].n}${P[k].retro ? ' ℞' : ''}</td><td>${gl(signOf(P[k].lon))} ${sg(signOf(P[k].lon)).n}</td><td>${fmtDeg(P[k].lon)}</td><td>${P[k].house}. ev</td></tr>`).join('');
    const extra = `<tr><td class="g">AC</td><td>Yükselen</td><td>${gl(ai)} ${sg(ai).n}</td><td>${fmtDeg(ch.asc)}</td><td>1. ev</td></tr><tr><td class="g">MC</td><td>Gökyüzü Ortası</td><td>${gl(signOf(ch.mc))} ${sg(signOf(ch.mc)).n}</td><td>${fmtDeg(ch.mc)}</td><td>–</td></tr>`;
    const asp = ch.aspects.slice(0, 14).map(a => `<tr><td class="g">${PLANETS[a.a].g + TXT}</td><td>${PLANETS[a.a].n} · ${PLANETS[a.b].n}</td><td colspan="2" style="color:${{ soft: '#6fe0a6', hard: '#ff7d8d', neutral: '#f4c96a' }[a.type.tone]}">${a.type.name}</td><td>${a.orb.toFixed(1)}°</td></tr>`).join('');
    $('chartOut').innerHTML = `
      <div class="card"><h2>${name ? name + ' – ' : ''}Büyük Üçlü</h2>
        <div class="big3"><div><small>Güneş</small><em>${gl(si)}</em><b>${sg(si).n}</b></div><div><small>Ay</small><em>${gl(mi)}</em><b>${sg(mi).n}</b></div><div><small>Yükselen</small><em>${gl(ai)}</em><b>${sg(ai).n}</b></div></div></div>
      <div class="card">${drawWheel(ch)}<p class="note" style="text-align:center">Yeşil çizgi uyumlu, kırmızı gerilimli, sarı kavuşum açılarıdır.</p></div>
      <div class="card"><h2>Gezegen Konumları</h2><table><tr><th></th><th>Gezegen</th><th>Burç</th><th>Derece</th><th>Ev</th></tr>${rows}${extra}</table></div>
      ${extraCards(ch)}
      <div class="card"><h2>Yorumun</h2>${interpret(ch)}${interpretExtra(ch)}</div>
      <div class="card noprint"><h2>Yapay Zeka Yorumu ✦</h2><p class="note" style="margin-top:0">Haritanı yapay zeka sana özel yazılmış bir yorumla anlatır. Kullanmak için Ayarlar'da API anahtarı gerekir.</p><button class="go" id="btnAI" style="margin-top:8px">Yapay zeka yorumu yaz</button><div id="aiOut" style="margin-top:12px"></div></div>
      <div class="card"><p class="note" style="margin:0">Hesaplar tropikal zodyak ve ${A.HOUSE_SYSTEMS[A.getHouseSystem()]} ev sistemine göre yapılır (Ayarlar'dan değiştirilebilir). Gezegen konumları yaklaşık (birkaç yay dakikası) doğruluktadır.</p></div>`;
    $('btnAI').onclick = () => aiReadChart(ch, name, $('aiOut'));
  }

  $('btnChart').onclick = () => {
    const date = $('fDate').value, time = $('fTime').value || '12:00';
    if (!date) { toast('Lütfen doğum tarihini gir.'); return; }
    const [y, m, d] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number);
    let lat, lon, tz;
    if (fCity.value === 'x') { lat = parseFloat($('fLat').value); lon = parseFloat($('fLon').value); tz = $('fTz').value; if (isNaN(lat) || isNaN(lon)) { toast('Enlem ve boylamı gir.'); return; } }
    else { const c = CITIES[+fCity.value]; lat = c[1]; lon = c[2]; tz = c[3]; }
    const name = $('fName').value.trim();
    const ch = A.natal(y, m, d, h, mi, lat, lon, tz);
    renderChart(ch, name);
    lsSet('astrolia_profile', { name, date, time, city: fCity.value, lat, lon, tz });
    const sIdx = signOf(ch.planets.Sun.lon); curSign = sIdx; lsSet('astrolia_sign', sIdx); renderToday();
    if (!window.__noScroll) $('chartOut').scrollIntoView({ behavior: 'smooth' });
  };

  // ---------- AYARLAR ----------
  const hsSel = $('setHouse');
  Object.entries(A.HOUSE_SYSTEMS).forEach(([k, n]) => hsSel.add(new Option(n, k)));
  const HS_INFO = {
    placidus: 'Astro Master ve çoğu astroloji programının varsayılanı. Evler zamana göre bölünür, genişlikleri farklıdır.',
    koch: 'Placidus\'a benzer, doğum yeri sistemi olarak da bilinir. Özellikle Almanya\'da yaygındır.',
    regiomontanus: 'Gök ekvatorunu 30°\'lik dilimlere böler. Geleneksel/horary astrolojide yaygındır.',
    porphyry: 'Yükselen ile Orta Gök arasındaki yayı üçe böler. Basit ve hızlı bir sistemdir.',
    equal: 'Her ev tam 30°dir ve Yükselen derecesinden başlar.',
    whole: 'Yükselen burcun tamamı 1. evdir; her burç bir ev olur. Kadim astrolojide kullanılır.'
  };
  const settings = lsGet('astrolia_settings') || {};
  if (settings.house) A.setHouseSystem(settings.house);
  hsSel.value = A.getHouseSystem();
  const showInfo = () => { $('setHouseInfo').textContent = HS_INFO[hsSel.value]; };
  showInfo();
  $('setAIKey').value = settings.aiKey || '';
  $('setAIKey').onchange = () => { settings.aiKey = $('setAIKey').value.trim(); lsSet('astrolia_settings', settings); toast(settings.aiKey ? 'Anahtar bu cihaza kaydedildi' : 'Anahtar silindi'); };
  hsSel.onchange = () => {
    A.setHouseSystem(hsSel.value); settings.house = hsSel.value; lsSet('astrolia_settings', settings); showInfo();
    window.__noScroll = true;
    if ($('chartOut').innerHTML.trim()) $('btnChart').onclick();
    const on = document.querySelector('#aTabs button.on'); if (on) on.click();
    window.__noScroll = false;
    toast('Ev sistemi: ' + A.HOUSE_SYSTEMS[hsSel.value]);
  };

  // ---------- UYUM ----------
  const cA = $('cA'), cB = $('cB');
  SIGNS.forEach((s, i) => { cA.add(new Option(s.g + TXT + ' ' + s.n, i)); cB.add(new Option(s.g + TXT + ' ' + s.n, i)); });
  cB.value = '4';
  const BASE = [72, 52, 80, 58, 92, 46, 74];
  $('btnCompat').onclick = () => {
    const a = +cA.value, b = +cB.value, diff = Math.abs(a - b), d = Math.min(diff, 12 - diff);
    const r = rng(hash('c' + Math.min(a, b) + '-' + Math.max(a, b)));
    const j = () => Math.max(25, Math.min(99, BASE[d] + Math.round((r() - 0.5) * 16)));
    const total = Math.round((BASE[d] * 2 + (SIGNS[a].el === SIGNS[b].el ? 8 : 0) + (SIGNS[a].mod === SIGNS[b].mod ? 0 : 3)) / 2);
    const cats = [['Aşk', j()], ['Dostluk', j()], ['İletişim', j()], ['Güven', j()]];
    const t = Math.min(99, total);
    const color = t >= 80 ? '#6fe0a6' : t >= 60 ? '#f4c96a' : '#ff9d7d';
    $('compatOut').innerHTML = `<div class="card hero"><div class="big" style="font-size:36px">${gl(a)} ♥︎ ${gl(b)}</div>
      <div class="ring" style="background:conic-gradient(${color} ${t * 3.6}deg,#2a2360 0)"><div style="color:${color}">%${t}</div></div>
      <h2>${SIGNS[a].n} & ${SIGNS[b].n}</h2><p>${COMPAT[d]}</p>
      <p class="sub">${SIGNS[a].n} (${SIGNS[a].el}) ile ${SIGNS[b].n} (${SIGNS[b].el})${SIGNS[a].el === SIGNS[b].el ? ' aynı elementi paylaşıyor.' : ' farklı elementlerden; farklılıklar zenginlik katabilir.'}</p></div>
      <div class="card bars">${cats.map(([l, v]) => `<div class="row"><label>${l}</label><div class="bar"><i style="width:${v}%"></i></div><span>%${v}</span></div>`).join('')}</div>`;
  };

  // ---------- BURÇLAR ----------
  const grid = $('signGrid');
  SIGNS.forEach((s, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<b>${gl(i)}</b> ${s.n}<span>${s.dates}</span>`;
    b.onclick = () => {
      $('signDetail').innerHTML = `<div class="card"><h2 style="color:${SIGN_COLORS[s.el]}">${gl(i)} ${s.n}</h2>
        <span class="pill">Element <b>${s.el}</b></span><span class="pill">Nitelik <b>${s.mod}</b></span><span class="pill">Yönetici <b>${s.ruler}</b></span>
        <p>${s.sun}</p><div>${s.keys.map(k => `<span class="pill"><b>${k}</b></span>`).join('')}</div>
        <button class="ghost" style="margin-top:12px" id="seeToday">Günlük yorumunu gör</button></div>`;
      $('seeToday').onclick = () => { curSign = i; renderToday(); show('today'); };
      $('signDetail').scrollIntoView({ behavior: 'smooth' });
    };
    grid.appendChild(b);
  });

  // ---------- yıldızlı arka plan ----------
  (function stars() {
    const cv = $('stars'), cx = cv.getContext('2d');
    function fit() { cv.width = innerWidth; cv.height = innerHeight; const r = rng(7); for (let i = 0; i < 90; i++) { cx.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.7})`; cx.beginPath(); cx.arc(r() * cv.width, r() * cv.height, r() * 1.3 + 0.2, 0, 7); cx.fill(); } }
    fit(); addEventListener('resize', fit);
  })();

  // ---------- başlangıç ----------
  const saved = lsGet('astrolia_profile');
  if (saved) {
    $('fName').value = saved.name || ''; $('fDate').value = saved.date; $('fTime').value = saved.time; fCity.value = saved.city;
    if (saved.city === 'x') { $('manual').style.display = 'block'; $('fLat').value = saved.lat; $('fLon').value = saved.lon; $('fTz').value = saved.tz; }
  }
  const sv = lsGet('astrolia_sign'); if (typeof sv === 'number') curSign = sv;
  cA.value = String(curSign);
  renderToday();
  window.__astrolia = { renderToday, drawWheel, fmtDeg, signOf, gl, sg, hash, rng };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
