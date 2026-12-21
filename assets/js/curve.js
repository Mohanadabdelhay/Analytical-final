/* © Mohanad Abdelhay — هذا العمل من صنع مهند عبدالحي. Live titration curve: exact charge-balance solution at every point. */
(function () {
  const host = document.getElementById('curve'); if (!host) return;
  const Kw = 1e-14;
  const CASES = {
    sasb: { t: 'حمض قوي (HCl) ≠ قاعدة قوية (NaOH)', s: 'HCl', ti: 'NaOH', acid: true, ka: null },
    wasb: { t: 'حمض ضعيف (CH₃COOH) ≠ قاعدة قوية (NaOH)', s: 'CH₃COOH', ti: 'NaOH', acid: true, ka: [4.74], slider: 'pKa' },
    wbsa: { t: 'قاعدة ضعيفة (NH₄OH) ≠ حمض قوي (HCl)', s: 'NH₄OH', ti: 'HCl', acid: false, kb: 4.76, slider: 'pKb' },
    sbsa: { t: 'قاعدة قوية (NaOH) ≠ حمض قوي (HCl)', s: 'NaOH', ti: 'HCl', acid: false },
    wawb: { t: 'حمض ضعيف (CH₃COOH) ≠ قاعدة ضعيفة (NH₄OH)', s: 'CH₃COOH', ti: 'NH₄OH', acid: true, ka: [4.74], wbTitrant: 4.76 },
    carb: { t: 'Na₂CO₃ ≠ HCl (خطوتين)', s: 'Na₂CO₃', ti: 'HCl', acid: false, carb: true, eqv: 2 },
    h3po4: { t: 'H₃PO₄ ≠ NaOH (أول بروتونين)', s: 'H₃PO₄', ti: 'NaOH', acid: true, ka: [1.96, 7.12, 12.32], eqv: 3 }
  };
  const IND = [{ k: 'mo', t: 'M.O.', lo: 3.0, hi: 4.5, c: '#f08a24' }, { k: 'btb', t: 'Bromothymol blue', lo: 6.0, hi: 7.6, c: '#4a90d9' }, { k: 'php', t: 'ph.ph.', lo: 8.5, hi: 10, c: '#e05aa8' }];
  // fraction-weighted negative charge of a polyprotic acid system at [H+] = h
  function acidCharge(C, pkas, h) {
    const K = pkas.map(p => 10 ** -p); let terms = [1], prod = 1;
    for (let i = 0; i < K.length; i++) { prod *= K[i] / h; terms.push(prod); }
    const D = terms.reduce((a, b) => a + b, 0); let q = 0; for (let i = 1; i < terms.length; i++) q += i * terms[i] / D; return C * q;
  }
  function solve(st) { // st: {Na, Cl, acids:[{C,pk:[]}], bases:[{C,pkb}]}
    const f = pH => { const h = 10 ** -pH, oh = Kw / h; let pos = h + st.Na, neg = oh + st.Cl;
      st.acids.forEach(a => neg += acidCharge(a.C, a.pk, h));
      st.bases.forEach(b => { const Kb = 10 ** -b.pkb; pos += b.C * (Kb / oh) / (1 + Kb / oh); });
      return pos - neg; };
    let lo = -1, hi = 15; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  let S = { c: 'wasb', C0: 0.1, Ct: 0.1, pk: 4.74, V0: 25 };
  function state(v) {
    const c = CASES[S.c], Vt = S.V0 + v, ns = S.C0 * S.V0 / Vt, nt = S.Ct * v / Vt;
    const st = { Na: 0, Cl: 0, acids: [], bases: [] };
    if (S.c === 'sasb') { st.Cl = ns; st.Na = nt; }
    if (S.c === 'wasb') { st.acids.push({ C: ns, pk: [S.pk] }); st.Na = nt; }
    if (S.c === 'wbsa') { st.bases.push({ C: ns, pkb: S.pk }); st.Cl = nt; }
    if (S.c === 'sbsa') { st.Na = ns; st.Cl = nt; }
    if (S.c === 'wawb') { st.acids.push({ C: ns, pk: [S.pk] }); st.bases.push({ C: nt, pkb: 4.76 }); }
    if (S.c === 'carb') { st.Na = 2 * ns; st.acids.push({ C: ns, pk: [6.35, 10.33] }); st.Cl = nt; }
    if (S.c === 'h3po4') { st.acids.push({ C: ns, pk: [1.96, 7.12, 12.32] }); st.Na = nt; }
    return solve(st);
  }
  function veq() { const c = CASES[S.c], ve = S.C0 * S.V0 / S.Ct; if (S.c === 'carb') return [ve, 2 * ve]; if (S.c === 'h3po4') return [ve, 2 * ve]; return [ve]; }
  const W = 360, H = 250, L = 36, B = H - 30, Rr = W - 10, T = 12;
  host.innerHTML = `<div class="field"><label>نوع المعايرة</label><select id="cv-c">${Object.entries(CASES).map(([k, v]) => `<option value="${k}">${v.t}</option>`).join('')}</select></div>
  <figure class="fig"><svg id="cv-s" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Plex,Arial" direction="ltr"></svg><figcaption id="cv-cap"></figcaption></figure>
  <div class="legend">${IND.map(i => `<span><i style="background:${i.c}"></i>${i.t} (${i.lo}–${i.hi})</span>`).join('')}</div>
  <div class="field"><label>تركيز العينة والـ <bdi>titrant</bdi>: <b id="cv-cl" dir="ltr"></b></label><input type="range" id="cv-C" min="-3" max="0" step="0.1" value="-1"></div>
  <div class="field" id="cv-pkw"><label id="cv-pkl" dir="auto">pKa: <b id="cv-pkv" dir="ltr"></b></label><input type="range" id="cv-pk" min="2" max="10" step="0.1" value="4.74"></div>
  <div class="field"><label>حجم الـ <bdi>titrant</bdi> المضاف: <b id="cv-vl" dir="ltr"></b></label><input type="range" id="cv-v" min="0" max="60" step="0.1" value="0"></div>
  <div class="out" id="cv-o"></div>`;
  const $ = id => document.getElementById(id);
  function draw() {
    const c = CASES[S.c], ve = veq(), xmax = Math.max(50, ve[ve.length - 1] * 1.6);
    const X = x => L + x / xmax * (Rr - L), Y = y => B - Math.max(0, Math.min(14, y)) / 14 * (B - T);
    let s = '';
    IND.forEach(i => { s += `<rect x="${L}" y="${Y(i.hi)}" width="${Rr - L}" height="${Y(i.lo) - Y(i.hi)}" fill="${i.c}" opacity=".22"/>`; });
    s += `<line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="#14202e"/><line x1="${L}" y1="${B}" x2="${Rr}" y2="${B}" stroke="#14202e"/><line x1="${L}" x2="${Rr}" y1="${Y(7)}" y2="${Y(7)}" stroke="#c9d3e0" stroke-dasharray="4 4"/>`;
    [0, 2, 4, 6, 7, 8, 10, 12, 14].forEach(v => s += `<text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="#5a6878">${v}</text>`);
    const pts = []; for (let i = 0; i <= 240; i++) { const v = xmax * i / 240; pts.push([v, state(v)]); }
    s += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ')}" fill="none" stroke="#0e2a47" stroke-width="2.4"/>`;
    const shown = S.c === 'h3po4' ? ve.slice(0, 2) : ve;
    if (S.c !== 'wawb') shown.forEach((e, i) => { const p = state(e); s += `<line x1="${X(e)}" x2="${X(e)}" y1="${Y(p)}" y2="${B}" stroke="#b4362b" stroke-dasharray="3 3"/><circle cx="${X(e)}" cy="${Y(p)}" r="4" fill="#b4362b"/><text x="${X(e)}" y="${B + 13}" text-anchor="middle" font-size="10" fill="#b4362b">E.P.${shown.length > 1 ? i + 1 : ''}</text>`; });
    const v = +$('cv-v').value; const pv = state(v);
    s += `<circle cx="${X(Math.min(v, xmax))}" cy="${Y(pv)}" r="6" fill="#a86a12" stroke="#fff" stroke-width="2"/>`;
    s += `<text x="${Rr}" y="${H - 4}" text-anchor="end" font-size="10.5" fill="#5a6878">mL ${c.ti} added</text><text x="${L - 24}" y="${T + 4}" font-size="11" fill="#14202e" font-weight="700">pH</text>`;
    $('cv-s').innerHTML = s; $('cv-v').max = xmax.toFixed(0);
    // indicator verdict at each equivalence point
    let msg = `<div style="direction:ltr;text-align:left;font-weight:700;color:var(--navy)">V = ${v.toFixed(1)} mL → pH = ${pv.toFixed(2)}</div>`;
    // verdict exactly as on Dr. Manar's slides (Lec 6, 7–8)
    const VERDICT = {
      sasb: S.C0 <= 0.002 ? 'المحلول مخفف جدًا، فالجزء الرأسي قصر واختيار الكاشف ضاق: <b>Bromothymol blue بس</b> (محاضرة 6).' : 'أي كاشف تقريبًا: M.O. أو BTB أو ph.ph. (محاضرة 6). وأقل خطأ مع BTB لأن مداه حوالين 7.',
      sbsa: S.C0 <= 0.002 ? 'المحلول مخفف جدًا: <b>Bromothymol blue بس</b>.' : 'الـ OH⁻ كله بيتقدّر بـ ph.ph. أو M.O. (محاضرة 7–8)، وأي كاشف تقريبًا ينفع.',
      wasb: '<b>ph.ph.</b> مناسب، وBTB مش مُرضي (unsatisfactory)، وM.O. مش مناسب خالص (محاضرة 6).',
      wbsa: '<b>M.O.</b> مناسب، وBTB مش مُرضي (unsatisfactory)، وph.ph. مش مناسب خالص (محاضرة 6).',
      wawb: 'مفيش قفزة حادة في الـ pH، يعني <b>مفيش كاشف مناسب</b>، والمعايرة دي بنتجنبها (محاضرة 6).',
      carb: 'E.P.₁ (نص تعادل، pH ≈ 8.3) بـ <b>ph.ph.</b>، وE.P.₂ (تعادل كامل، pH ≈ 3.8) بـ <b>M.O.</b>، يعني E.P.M.O. = 2 E.P.ph.ph. (محاضرة 7–8).',
      h3po4: 'البروتون الأول بـ <b>M.O.</b>، والتاني بـ <b>ph.ph.</b>، والتالت ضعيف جدًا (pKa₃ = 12.32) ومحتاج CaCl₂ (محاضرة 6).'
    };
    msg += `<div style="margin-top:6px">${VERDICT[S.c]}</div>`;
    if (S.c !== 'wawb') {
      // computed titration error for each indicator (volume where pH crosses the middle of its range)
      const cross = (target, a, b) => { const up = state(b) > state(a); for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if ((state(m) < target) === up) a = m; else b = m; } return (a + b) / 2; };
      shown.forEach((e, i) => {
        const a = i === 0 ? e * 0.5 : (shown[i - 1] + e) / 2, b = i === shown.length - 1 ? e * 1.5 : (e + shown[i + 1]) / 2;
        const pa = state(a), pb = state(b), rows = IND.map(x => { const mid = (x.lo + x.hi) / 2; if (mid < Math.min(pa, pb) || mid > Math.max(pa, pb)) return `<tr><td>${x.t}</td><td colspan="2">ما بيتغيرش لونه حوالين النقطة دي</td></tr>`; const v = cross(mid, a, b), er = 100 * (v - e) / e; return `<tr><td>${x.t}</td><td>${v.toFixed(2)} mL</td><td>${er > 0 ? '+' : ''}${er.toFixed(2)}%</td></tr>`; }).join('');
        msg += `<div style="margin-top:8px;font-size:13.5px"><b>E.P.${shown.length > 1 ? i + 1 : ''}</b> النظري عند ${e.toFixed(2)} mL (pH ${state(e).toFixed(2)}). وده خطأ المعايرة المحسوب لو استخدمت كل كاشف (زيادة للفهم، مش من السلايدات):</div><div class="tw"><table class="t"><tr><th>Indicator</th><th>End point</th><th>Titration error</th></tr>${rows}</table></div>`;
      });
    }
    $('cv-o').innerHTML = BIDI(msg);
    $('cv-cap').innerHTML = BIDI(c.t + ` — عينة ${S.V0} mL بتركيز ${S.C0} M والـ titrant بتركيز ${S.Ct} M`);
    $('cv-cl').textContent = S.C0 + ' M'; $('cv-vl').textContent = v.toFixed(1) + ' mL'; $('cv-pkv').textContent = S.pk;
  }
  function setCase() { const c = CASES[S.c]; const w = $('cv-pkw'); if (c.slider) { w.classList.remove('hide'); $('cv-pkl').firstChild.textContent = c.slider + ': '; S.pk = c.slider === 'pKa' ? 4.74 : 4.76; $('cv-pk').value = S.pk; } else { w.classList.add('hide'); if (S.c === 'wawb') S.pk = 4.74; } $('cv-v').value = 0; draw(); }
  $('cv-c').value = S.c;
  $('cv-c').onchange = e => { S.c = e.target.value; setCase(); };
  $('cv-C').oninput = e => { S.C0 = S.Ct = +(10 ** +e.target.value).toPrecision(2); draw(); };
  $('cv-pk').oninput = e => { S.pk = +e.target.value; draw(); };
  $('cv-v').oninput = draw;
  { const h = location.hash.slice(1); if (CASES[h]) { S.c = h; $('cv-c').value = h; } }
  setCase();
})();
