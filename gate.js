/* Erişim kodu ekranı */
(function () {
  var H = 'b84c162967abcc24ca4ebe5d61c284dbab87c2ab66ec04905d405bac0bfadb51', K = 'astrolia_ok';
  try { if (localStorage.getItem(K) === H) return; } catch (e) { }
  var g = document.createElement('div');
  g.style.cssText = 'position:fixed;inset:0;z-index:99;background:#0d0a24;display:grid;place-items:center;padding:24px;font-family:system-ui,sans-serif;color:#eceaff;text-align:center';
  g.innerHTML = '<div style="max-width:320px;width:100%"><div style="font-size:44px;color:#f4c96a">✦</div><h1 style="letter-spacing:.14em;color:#f4c96a;font-weight:600;margin:6px 0">ASTROLIA</h1><p style="color:#9d98d0;font-size:14px">Bu uygulama davetlilere özeldir. Sana verilen erişim kodunu gir.</p><input id="gc" autocomplete="off" autocapitalize="none" style="width:100%;padding:14px;border-radius:12px;border:1px solid #2e2766;background:#120e34;color:#eceaff;font-size:18px;text-align:center;margin-top:10px" placeholder="Erişim kodu"><button id="gb" style="width:100%;margin-top:12px;padding:14px;border:0;border-radius:14px;background:linear-gradient(90deg,#7c5cff,#c49bff);color:#fff;font-size:16px;font-weight:600">Giriş</button><p id="ge" style="color:#ff7d8d;font-size:13px;min-height:18px"></p></div>';
  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(g);
    var inp = document.getElementById('gc');
    async function go() {
      var v = inp.value.trim().toLowerCase();
      var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
      var h = Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
      if (h === H) { try { localStorage.setItem(K, H); } catch (e) { } g.remove(); }
      else document.getElementById('ge').textContent = 'Kod yanlış, tekrar dene.';
    }
    document.getElementById('gb').onclick = go;
    inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  });
})();
