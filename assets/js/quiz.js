/* © Mohanad Abdelhay — هذا العمل من صنع مهند عبدالحي، ولن تقدر على أن تأخذه سوى باستئذانه أولًا. */
(function () {
  const L = {}; (window.LECS || []).forEach(l => L[l.id] = l);
  const esc = s => String(s).replace(/</g, '&lt;').replace(/&lt;(\/?(b|sup|sub|br))>/g, '<$1>');
  const tag = q => `<span class="pill ${q.src === 'doc' ? 'doc' : 'ai'}">${q.src === 'doc' ? 'سؤال الدكتور' : 'مولّد بنفس نمط الدكتور'}</span><span class="pill">${L[q.lec] ? (L[q.lec].doc === 'A' ? 'د. أحمد ' : 'د. منار ') + L[q.lec].n : ''}</span><span class="pill">${{ mcq: 'اختياري', tf: 'صح وغلط', comp: 'أكمل', essay: 'مقالي' }[q.t]}</span>`;
  function card(q, i, onScore) {
    const d = document.createElement('div'); d.className = 'q'; d.dataset.id = q.id;
    let h = `<div class="qh"><b style="color:var(--navy)">${i + 1}.</b> ${tag(q)}</div><div class="qt ltr">${esc(q.q)}</div>`;
    if (q.t === 'mcq') h += `<div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${String.fromCharCode(65 + k)}. ${esc(o)}</button>`).join('')}</div><div class="why">${BIDI(esc(q.why || ''))}</div>`;
    if (q.t === 'tf') h += `<div class="opts" style="grid-template-columns:1fr 1fr"><button class="opt" data-k="1">True</button><button class="opt" data-k="0">False</button></div><div class="why">${BIDI(esc(q.why || ''))}</div>`;
    if (q.t === 'comp' || q.t === 'essay') h += `<textarea class="my" placeholder="اكتب إجابتك هنا (بالإنجليزي زي الامتحان)"></textarea><div class="row" style="margin-top:8px"><button class="btn show">وريني الإجابة النموذجية</button></div><div class="model"><div class="blk-t" style="color:var(--ok)">الإجابة النموذجية</div><div class="ans-en">${esc(q.model || q.a)}</div><div class="self"><span style="font-size:13px;color:var(--mut);align-self:center">قيّم نفسك بأمانة:</span><button class="btn" data-s="1">كاملة</button><button class="btn" data-s="0.5">نص</button><button class="btn" data-s="0">غلط</button></div></div>`;
    d.innerHTML = h;
    d.addEventListener('click', e => {
      const b = e.target.closest('.opt');
      if (b && !d.classList.contains('ans')) {
        const k = +b.dataset.k, right = q.t === 'tf' ? (q.a ? 1 : 0) : q.a; d.classList.add('ans');
        d.querySelectorAll('.opt').forEach(o => { if (+o.dataset.k === right) o.classList.add('ok'); });
        if (k !== right) b.classList.add('no');
        onScore && onScore(q, k === right ? 1 : 0);
      }
      if (e.target.closest('.show')) d.classList.add('open');
      const s = e.target.closest('[data-s]');
      if (s) { d.querySelectorAll('[data-s]').forEach(x => x.classList.remove('sel')); s.classList.add('sel'); onScore && onScore(q, +s.dataset.s); }
    });
    return d;
  }
  window.QZ = { card };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ---------- bank page ----------
  const bank = document.getElementById('bank');
  if (bank) {
    const st = { lec: (location.hash || '').slice(1) || 'all', t: 'all', src: 'all' };
    const chips = (k, arr) => `<div class="filters" data-f="${k}">${arr.map(([v, t]) => `<button class="chip" data-v="${v}">${t}</button>`).join('')}</div>`;
    bank.innerHTML = chips('lec', [['all', 'كل المحاضرات']].concat(LECS.map(l => [l.id, (l.doc === 'A' ? 'أحمد ' : 'منار ') + l.n]))) + chips('t', [['all', 'كل الأنواع'], ['mcq', 'اختياري'], ['tf', 'صح وغلط'], ['comp', 'أكمل'], ['essay', 'مقالي']]) + chips('src', [['all', 'الكل'], ['doc', 'أسئلة الدكاترة'], ['ai', 'مولّدة بنفس النمط']]) + '<p id="bn" style="font-size:13px;color:var(--mut);margin:6px 2px"></p><div id="bl"></div><div class="row" style="justify-content:center"><button class="btn" id="bm">اعرض أكتر</button></div>';
    let list = [], shown = 0;
    const render = () => {
      bank.querySelectorAll('.filters').forEach(f => f.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.v === st[f.dataset.f])));
      list = QS.filter(q => (st.lec === 'all' || q.lec === st.lec) && (st.t === 'all' || q.t === st.t) && (st.src === 'all' || q.src === st.src));
      document.getElementById('bn').textContent = `${list.length} سؤال`; document.getElementById('bl').innerHTML = ''; shown = 0; more();
    };
    const more = () => { const bl = document.getElementById('bl'); list.slice(shown, shown + 25).forEach((q, i) => bl.appendChild(card(q, shown + i))); shown += 25; document.getElementById('bm').classList.toggle('hide', shown >= list.length); };
    bank.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { st[c.parentNode.dataset.f] = c.dataset.v; if (c.parentNode.dataset.f === 'lec') history.replaceState(null, '', '#' + c.dataset.v); render(); } });
    document.getElementById('bm').onclick = more;
    render();
  }
  // ---------- exam page ----------
  const ex = document.getElementById('exam');
  if (ex) {
    const setup = () => {
      ex.innerHTML = `<div class="card"><div class="blk-t" style="color:var(--navy);font-size:15px">امتحن على امتحان 50% مقالي و50% اختياري</div><p style="font-size:14.5px;color:var(--mut)">نص الأسئلة اختياري وصح وغلط بيتصحح لوحده، والنص التاني مقالي وأكمل: تكتب إجابتك، وبعدين تفتح الإجابة النموذجية وتقيّم نفسك بأمانة. الأسئلة بتتسحب عشوائي، يعني كل امتحان جديد.</p>
      <div class="field"><label>الجزء</label><select id="es"><option value="all">المنهج كله (الدكتورين)</option><option value="A">د. أحمد صالح بس</option><option value="M">د. منار طلبة بس</option></select></div>
      <div class="field"><label>عدد الأسئلة</label><select id="en"><option>20</option><option selected>30</option><option>40</option><option>60</option></select></div>
      <label style="display:flex;gap:8px;align-items:center;font-size:14px;margin:8px 0"><input type="checkbox" id="ed" style="width:18px;height:18px"> أسئلة الدكاترة بس (من غير المولّدة)</label>
      <button class="btn pri" id="eg" style="width:100%">ابدأ الامتحان</button></div>`;
      document.getElementById('eg').onclick = start;
    };
    const start = () => {
      const scope = document.getElementById('es').value, n = +document.getElementById('en').value, onlyDoc = document.getElementById('ed').checked;
      const pool = QS.filter(q => (scope === 'all' || (L[q.lec] && L[q.lec].doc === scope)) && (!onlyDoc || q.src === 'doc'));
      const obj = shuffle(pool.filter(q => q.t === 'mcq' || q.t === 'tf')).slice(0, n / 2), wr = shuffle(pool.filter(q => q.t === 'essay' || q.t === 'comp')).slice(0, n / 2);
      const qs = shuffle(obj).concat(shuffle(wr)); const sc = {};
      ex.innerHTML = `<div class="card" style="position:sticky;top:62px;z-index:5;padding:10px 14px"><div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;color:var(--navy)"><span>الجزء الأول: اختياري (${obj.length})، والتاني: مقالي (${wr.length})</span><span id="ep">0 / ${qs.length}</span></div></div><div id="eq"></div><button class="btn pri" id="ef" style="width:100%;margin:10px 0">سلّم الامتحان وشوف النتيجة</button>`;
      const eq = document.getElementById('eq');
      qs.forEach((q, i) => { if (i === obj.length) eq.insertAdjacentHTML('beforeend', '<h3 class="sec-h">الجزء التاني: المقالي وأكمل</h3>'); eq.appendChild(card(q, i, (qq, v) => { sc[qq.id] = v; document.getElementById('ep').textContent = Object.keys(sc).length + ' / ' + qs.length; })); });
      document.getElementById('ef').onclick = () => {
        const got = Object.values(sc).reduce((a, b) => a + b, 0), pct = Math.round(100 * got / qs.length);
        const o = obj.reduce((a, q) => a + (sc[q.id] || 0), 0), w = wr.reduce((a, q) => a + (sc[q.id] || 0), 0);
        const weak = {}; qs.forEach(q => { if ((sc[q.id] || 0) < 1) weak[q.lec] = (weak[q.lec] || 0) + 1; });
        const wl = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, k]) => `<a class="btn" href="${L[id].slug}.html">${L[id].doc === 'A' ? 'د. أحمد' : 'د. منار'} ${L[id].n} (${k} غلط)</a>`).join('');
        const S = ST.S; S.exams = S.exams || []; S.exams.push({ d: Date.now(), pct }); ST.save();
        ex.innerHTML = `<div class="card score"><div class="big">${pct}%</div><p>${got} من ${qs.length}</p><p style="margin-top:6px">الاختياري: ${o} / ${obj.length} · المقالي: ${w} / ${wr.length}</p>${Object.keys(sc).length < qs.length ? `<p style="color:var(--bad);font-size:13.5px">فيه ${qs.length - Object.keys(sc).length} سؤال ما جاوبتش عليهم أو ما قيّمتش نفسك فيهم، واتحسبوا صفر.</p>` : ''}</div>${wl ? `<h3 class="sec-h">راجع المحاضرات دي</h3><div class="row">${wl}</div>` : ''}<button class="btn pri" id="er" style="width:100%;margin-top:14px">امتحان جديد</button>`;
        document.getElementById('er').onclick = setup; window.scrollTo(0, 0);
      };
      window.scrollTo(0, 0);
    };
    setup();
  }
})();
