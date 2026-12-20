/* © Mohanad Abdelhay — هذا العمل من صنع مهند عبدالحي، ولن تقدر على أن تأخذه سوى باستئذانه أولًا.
   Calculation trainer: generators follow the exact methods on Dr. Ahmed's & Dr. Manar's slides. */
(function () {
  const R = (a, b, s = 1) => Math.round((a + Math.random() * (b - a)) / s) * s;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const lg = Math.log10;
  const f = (x, d = 3) => { if (x === 0) return '0'; const a = Math.abs(x); if (a >= 1e4 || a < 1e-3) { const e = Math.floor(lg(a)); const m = x / 10 ** e; return `${m.toFixed(2)} × 10<sup>${e}</sup>`; } return (+x.toFixed(d)).toString(); };
  const sci = (m, e) => m * 10 ** e;
  const G = {};
  // 1 strong acid / base pH
  G.strong = () => {
    const sp = pick([['HCl', 1, 'a'], ['HNO₃', 1, 'a'], ['NaOH', 1, 'b'], ['KOH', 1, 'b'], ['Ba(OH)₂', 2, 'b'], ['Ca(OH)₂', 2, 'b']]);
    const c = sci(R(1, 9), -R(2, 4));
    const ion = c * sp[1];
    if (sp[2] === 'a') { const pH = -lg(ion); return { q: `احسب الـ pH لمحلول <b class="m">${f(c)} M ${sp[0]}</b>.`, ans: pH, unit: 'pH', steps: [`${sp[0]} حمض قوي، يعني متأين بالكامل، فـ [H⁺] = ${f(ion)} M.`, `pH = −log[H⁺] = −log(${f(ion)}) = <b>${pH.toFixed(2)}</b>`], src: 'د. أحمد محاضرة 4–5 (مسائل 1 و6)' }; }
    const pOH = -lg(ion), pH = 14 - pOH;
    return { q: `احسب الـ pH لمحلول <b class="m">${f(c)} M ${sp[0]}</b>.`, ans: pH, unit: 'pH', steps: [`${sp[0]} قاعدة قوية، يعني متأينة بالكامل${sp[1] === 2 ? `، وكل جزيء بيطلّع <b>2</b> OH⁻` : ''}، فـ [OH⁻] = ${sp[1] === 2 ? `2 × ${f(c)} = ` : ''}${f(ion)} M.`, `pOH = −log(${f(ion)}) = ${pOH.toFixed(2)}`, `pH = 14 − pOH = <b>${pH.toFixed(2)}</b>`], src: sp[1] === 2 ? 'د. أحمد محاضرة 6 (مسألة Ba(OH)₂)' : 'د. أحمد محاضرة 4–5 (مسألة 2)' };
  };
  // 2 concentration from pH
  G.fromph = () => {
    const pH = R(2, 12, 0.01); const h = 10 ** -pH, oh = 1e-14 / h;
    return { q: `محلول الـ pH بتاعه <b class="m">${pH.toFixed(2)}</b>. احسب [OH⁻].`, ans: oh, unit: 'M', steps: [`[H⁺] = antilog(−${pH.toFixed(2)}) = ${f(h)} M`, `[H⁺][OH⁻] = 10⁻¹⁴، فـ [OH⁻] = 10⁻¹⁴ / ${f(h)} = <b>${f(oh)} M</b>`], src: 'د. أحمد محاضرة 4–5 (مسائل 3، 4، 5)', sci: true };
  };
  // 3 weak acid / base
  G.weak = () => {
    const isA = Math.random() < .5; const pk = isA ? pick([4.74, 3.75, 4.2, 4.87]) : 4.76; const c = pick([0.1, 0.05, 0.2, 0.01, 0.02]); const pc = -lg(c);
    if (isA) { const pH = 0.5 * (pk + pc); return { q: `احسب الـ pH لمحلول <b class="m">${c} M</b> حمض ضعيف، الـ pKa بتاعه <b class="m">${pk}</b>.`, ans: pH, unit: 'pH', steps: [`pCa = −log(${c}) = ${pc.toFixed(2)}`, `pH = ½ (pKa + pCa) = ½ (${pk} + ${pc.toFixed(2)}) = <b>${pH.toFixed(2)}</b>`], src: 'د. منار محاضرة 4 (pH of a weak acid)' }; }
    const pOH = 0.5 * (pk + pc), pH = 14 - pOH;
    return { q: `احسب الـ pH لمحلول <b class="m">${c} M NH₄OH</b> (pKb = ${pk}).`, ans: pH, unit: 'pH', steps: [`pCb = −log(${c}) = ${pc.toFixed(2)}`, `pOH = ½ (pKb + pCb) = ½ (${pk} + ${pc.toFixed(2)}) = ${pOH.toFixed(2)}`, `pH = 14 − pOH = <b>${pH.toFixed(2)}</b>`], src: 'د. منار محاضرة 4 (pH of a weak base)' };
  };
  // 4 buffer
  G.buffer = () => {
    const isA = Math.random() < .6; const s = pick([0.05, 0.1, 0.2, 0.3, 0.4]), a = pick([0.05, 0.1, 0.2, 0.3]);
    if (isA) { const pH = 4.74 + lg(s / a); return { q: `بفر أسيتات فيه <b class="m">${s} M</b> CH₃COONa و<b class="m">${a} M</b> CH₃COOH (pKa = 4.74). احسب الـ pH.`, ans: pH, unit: 'pH', steps: ['Henderson-Hasselbalch للبفر الحمضي: pH = pKa + log [salt]/[acid]', `pH = 4.74 + log(${s}/${a}) = 4.74 + (${lg(s / a).toFixed(2)}) = <b>${pH.toFixed(2)}</b>`, `هل جوه المدى الفعال (3.74–5.74)؟ ${pH >= 3.74 && pH <= 5.74 ? 'أيوه' : 'لأ، بره المدى'}.`], src: 'د. منار محاضرة 5' }; }
    const pOH = 4.76 + lg(s / a), pH = 14 - pOH;
    return { q: `بفر أمونيا فيه <b class="m">${s} M</b> NH₄Cl و<b class="m">${a} M</b> NH₄OH (pKb = 4.76). احسب الـ pH.`, ans: pH, unit: 'pH', steps: ['للبفر القاعدي: pOH = pKb + log [salt]/[base]', `pOH = 4.76 + log(${s}/${a}) = ${pOH.toFixed(2)}`, `pH = 14 − pOH = <b>${pH.toFixed(2)}</b>`], src: 'د. منار محاضرة 5' };
  };
  // 5 Ksp
  G.ksp = () => {
    const salts = [['AgCl', 'Ag⁺ + Cl⁻', 1, 1, 143.3], ['AgBr', 'Ag⁺ + Br⁻', 1, 1, 187.8], ['BaSO₄', 'Ba²⁺ + SO₄²⁻', 1, 1, 233.4], ['CaF₂', 'Ca²⁺ + 2F⁻', 1, 2, 78.1], ['Zn(OH)₂', 'Zn²⁺ + 2OH⁻', 1, 2, 99.4], ['Mg(OH)₂', 'Mg²⁺ + 2OH⁻', 1, 2, 58.3], ['PbI₂', 'Pb²⁺ + 2I⁻', 1, 2, 461]];
    const [n, eq, a, b, mw] = pick(salts); const k = a * b === 1 ? 1 : 4; const expr = k === 1 ? 'X²' : '4X³';
    if (Math.random() < .5) { const s = sci(R(1, 9.9, 0.1), -R(3, 6)); const ksp = k === 1 ? s * s : 4 * s ** 3; return { q: `الذوبانية المولارية لـ <b class="m">${n}</b> = <b class="m">${f(s)} M</b>. احسب Ksp.`, ans: ksp, unit: '', steps: [`${n} ⇌ ${eq}`, `تحت كل أيون: X${b === 2 ? ' و 2X' : ' و X'}، يعني Ksp = ${expr}`, `Ksp = ${k === 1 ? `(${f(s)})²` : `4 × (${f(s)})³`} = <b>${f(ksp)}</b>`], src: 'د. أحمد محاضرة 7 (مسائل 1 و2)', sci: true }; }
    const ksp = sci(R(1, 9.9, 0.1), -(k === 1 ? R(8, 13) : R(9, 17))); const x = k === 1 ? Math.sqrt(ksp) : Math.cbrt(ksp / 4); const gl = x * mw;
    return { q: `Ksp لـ <b class="m">${n}</b> = <b class="m">${f(ksp)}</b> (M.wt = ${mw}). احسب الذوبانية بالـ g/L.`, ans: gl, unit: 'g/L', steps: [`${n} ⇌ ${eq}، يعني Ksp = ${expr}`, `X = ${k === 1 ? `√(${f(ksp)})` : `∛(${f(ksp)} / 4)`} = ${f(x)} M (molar solubility)`, `g/L = Molar × M.wt = ${f(x)} × ${mw} = <b>${f(gl)} g/L</b>`], src: 'د. أحمد محاضرة 7 (مسائل 3 و4)', sci: true };
  };
  // 6 moles / grams / particles
  const MOL = [['H₂O', 18, [['H', 2], ['O', 1]]], ['CO₂', 44, [['C', 1], ['O', 2]]], ['NH₃', 17, [['N', 1], ['H', 3]]], ['H₂SO₄', 98, [['H', 2], ['S', 1], ['O', 4]]], ['NaOH', 40, [['Na', 1], ['O', 1], ['H', 1]]], ['HNO₃', 63, [['H', 1], ['N', 1], ['O', 3]]], ['CH₄', 16, [['C', 1], ['H', 4]]]];
  G.mole = () => {
    const [n, mw, at] = pick(MOL); const t = pick(['g2m', 'm2g', 'atoms']);
    if (t === 'g2m') { const w = R(10, 500); const m = w / mw; return { q: `كام مول في <b class="m">${w} g ${n}</b>؟ (H=1, C=12, N=14, O=16, Na=23, S=32)`, ans: m, unit: 'mol', steps: [`M.wt لـ ${n} = ${mw} g/mol`, `n = wt / M.wt = ${w} / ${mw} = <b>${f(m)} mol</b>`], src: 'د. أحمد محاضرة 8' }; }
    if (t === 'm2g') { const m = R(1, 12, 0.5); const w = m * mw; return { q: `كام جرام في <b class="m">${m} mol ${n}</b>؟`, ans: w, unit: 'g', steps: [`1 mol ${n} = ${mw} g (conversion factor)`, `${m} mol ↔ X g، فـ X = ${m} × ${mw} = <b>${f(w)} g</b>`], src: 'د. أحمد محاضرة 8' }; }
    const m = R(2, 20); const el = pick(at.concat([['all', at.reduce((s, x) => s + x[1], 0)]])); const mol = m * 6.022e23; const atoms = mol * el[1];
    return { q: `كام ${el[0] === 'all' ? 'ذرة (كل الذرات)' : `ذرة ${el[0]}`} في <b class="m">${m} mol ${n}</b>؟`, ans: atoms, unit: 'atoms', steps: [`Step 1: moles ← molecules: ${m} × 6.022×10²³ = ${f(mol)} جزيء`, `Step 2: كل جزيء ${n} فيه ${el[1]} ${el[0] === 'all' ? 'ذرات (كل الذرات)' : `ذرة ${el[0]}`}`, `${el[1]} × ${f(mol)} = <b>${f(atoms)}</b>`], src: 'د. أحمد محاضرة 9', sci: true };
  };
  // 7 molarity prep
  G.molarity = () => {
    const [n, mw] = pick([['AgNO₃', 170], ['KOH', 56.1], ['NaOH', 40], ['NaCl', 58.5], ['Na₂CO₃', 106], ['KMnO₄', 158]]); const v = pick([100, 150, 250, 500, 1000]); const M = pick([0.05, 0.1, 0.2, 0.3, 0.5]);
    const mol = M * v / 1000, w = mol * mw;
    return { q: `كام جرام <b class="m">${n}</b> (M.wt = ${mw}) تحضّر بيهم <b class="m">${v} mL</b> من <b class="m">${M} M</b>؟`, ans: w, unit: 'g', steps: [`V = ${v}/1000 = ${v / 1000} L`, `moles = M × V = ${M} × ${v / 1000} = ${f(mol, 4)} mol`, `weight = moles × M.wt = ${f(mol, 4)} × ${mw} = <b>${f(w)} g</b>`, `Procedure: دوّب الوزن في مية أقل من ${v} mL، وبعدين كمّل لـ ${v} mL.`], src: 'د. أحمد محاضرة 10' };
  };
  // 8 normality & eq wt
  G.normal = () => {
    const [n, mw, k, kind] = pick([['H₂SO₄', 98, 2, 'H⁺'], ['H₃PO₄ (3 protons)', 98, 3, 'H⁺'], ['HCl', 36.5, 1, 'H⁺'], ['Ba(OH)₂', 171.3, 2, 'OH⁻'], ['NaOH', 40, 1, 'OH⁻'], ['CaCO₃', 100, 2, 'H⁺ equivalent'], ['Na₂CO₃', 106, 2, 'H⁺ equivalent']]);
    if (Math.random() < .5) { const ew = mw / k; return { q: `احسب الوزن المكافئ لـ <b class="m">${n}</b> في تفاعلات الأحماض والقواعد (M.wt = ${mw}).`, ans: ew, unit: 'g', steps: [`عدد الـ ${kind} = ${k}`, `Eq. wt = M.wt / ${k} = ${mw} / ${k} = <b>${f(ew)} g</b>`], src: 'د. منار محاضرة 2' }; }
    const M = pick([0.05, 0.1, 0.25, 0.5, 1]); const N = M * k;
    return { q: `احسب عيارية <b class="m">${M} M ${n}</b>.`, ans: N, unit: 'N', steps: [`N = M × number، والـ number هنا = ${k}`, `N = ${M} × ${k} = <b>${f(N)} N</b>`], src: 'د. منار محاضرة 2' };
  };
  // 9 two solutions
  G.titr = () => {
    if (Math.random() < .5) { const N1 = pick([0.1, 0.2, 0.25, 0.5]), V1 = pick([10, 20, 25]), N2 = pick([0.1, 0.2, 0.5]); const V2 = N1 * V1 / N2; return { q: `حجم <b class="m">${N2} N NaOH</b> اللازم لمعادلة <b class="m">${V1} mL ${N1} N HCl</b>؟`, ans: V2, unit: 'mL', steps: ['محلولين بيتفاعلوا: N₁V₁ = N₂V₂', `${N1} × ${V1} = ${N2} × V₂`, `V₂ = <b>${f(V2)} mL</b>`], src: 'د. منار محاضرة 2' }; }
    const M1 = pick([0.05, 0.1, 0.2]), V1 = pick([10, 20, 25]), M2 = pick([0.1, 0.2]); const V2 = M1 * V1 * 2 / M2;
    return { q: `حجم <b class="m">${M2} M NaOH</b> اللازم لمعادلة <b class="m">${V1} mL ${M1} M H₂SO₄</b> تمامًا؟ (H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O)`, ans: V2, unit: 'mL', steps: ['بالمولارية: M₁V₁/n₁ = M₂V₂/n₂، وn من المعادلة الموزونة: H₂SO₄ = 1 وNaOH = 2', `${M1} × ${V1} / 1 = ${M2} × V₂ / 2`, `V₂ = ${M1} × ${V1} × 2 / ${M2} = <b>${f(V2)} mL</b>`], src: 'د. منار محاضرة 2 (MCQ practice)' };
  };
  // 10 dilution
  G.dil = () => {
    if (Math.random() < .5) { const C1 = pick([96, 99.9, 95, 90]), C2 = pick([70, 50, 60, 75]), V2 = pick([100, 250, 500]); const V1 = C2 * V2 / C1; return { q: `قد إيه محتاج من كحول <b class="m">${C1}%</b> عشان تحضّر <b class="m">${V2} mL</b> من كحول <b class="m">${C2}%</b>؟`, ans: V1, unit: 'mL', steps: ['تخفيف محلول واحد: C V = C′ V′ (نفس الوحدة في الناحيتين)', `${C1} × V = ${C2} × ${V2}`, `V = <b>${f(V1, 2)} mL</b>`], src: 'د. منار محاضرة 2 + بنك الأسئلة (E)' }; }
    const Mi = pick([12, 6, 2, 1]), Vi = pick([5, 10, 25]), Mf = pick([0.5, 1, 2, 3].filter(x => x < Mi)); const Vf = Mi * Vi / Mf;
    return { q: `حجم <b class="m">${Mf} M HCl</b> اللي يتعمل من <b class="m">${Vi} mL</b> من <b class="m">${Mi} M HCl</b>؟`, ans: Vf, unit: 'mL', steps: ['Mᵢ × Vᵢ = M_f × V_f', `${Mi} × ${Vi} = ${Mf} × V_f`, `V_f = <b>${f(Vf)} mL</b>`], src: 'د. أحمد محاضرة 10' };
  };
  // 11 back titration
  G.back = () => {
    const ex = pick([25, 30, 50]), ep = R(4, ex - 6, 0.5); const r = ex - ep;
    return { q: `عينة اتضاف عليها <b class="m">${ex} mL</b> من 1 N NaOH (known excess)، والباقي اتعاير بـ 1 N HCl وكانت الـ E.P. = <b class="m">${ep} mL</b>. العينة تكافئ كام mL من الـ NaOH؟`, ans: r, unit: 'mL', steps: ['Back titration: Sample ≡ reacted part ≡ (known excess − E.P.)', `${ex} − ${ep} = <b>${f(r)} mL</b> 1 N NaOH`, 'ولاحظ: كل ما E.P. يكبر، تركيز العينة يقل.'], src: 'د. منار محاضرة 3' };
  };
  // 12 mixtures (double indicator)
  G.mix = () => {
    const t = pick(['oh', 'bic', 'acid']);
    if (t === 'oh') { const oh = R(3, 12), co = R(4, 14, 2); const php = oh + co / 2, mo = oh + co; return { q: `خليط NaOH وNa₂CO₃ اتعاير بـ HCl قياسي في دورقين: <b class="m">E.P.(ph.ph.) = ${php} mL</b> و<b class="m">E.P.(M.O.) = ${mo} mL</b>. احسب الحجم المكافئ لـ CO₃²⁻.`, ans: co, unit: 'mL', steps: ['E.P.(ph.ph.) ≡ OH⁻ + ½ CO₃²⁻ ، E.P.(M.O.) ≡ OH⁻ + CO₃²⁻', `CO₃²⁻ ≡ 2 (M.O. − ph.ph.) = 2 (${mo} − ${php}) = <b>${co} mL</b>`, `OH⁻ ≡ M.O. − CO₃²⁻ = ${mo} − ${co} = ${oh} mL`], src: 'د. منار محاضرة 9' }; }
    if (t === 'bic') { const co = R(4, 14, 2), hc = R(3, 12); const php = co / 2, mo = co + hc; return { q: `خليط Na₂CO₃ وNaHCO₃ اتعاير بـ HCl قياسي: <b class="m">E.P.(ph.ph.) = ${php} mL</b> و<b class="m">E.P.(M.O.) = ${mo} mL</b>. احسب الحجم المكافئ لـ HCO₃⁻.`, ans: hc, unit: 'mL', steps: ['E.P.(ph.ph.) ≡ ½ CO₃²⁻ ، E.P.(M.O.) ≡ CO₃²⁻ + HCO₃⁻', `CO₃²⁻ ≡ 2 × ph.ph. = 2 × ${php} = ${co} mL`, `HCO₃⁻ ≡ M.O. − 2 ph.ph. = ${mo} − ${co} = <b>${hc} mL</b>`], src: 'د. منار محاضرة 9' }; }
    const s = R(3, 12), w = R(3, 12); return { q: `خليط HCl وCH₃COOH اتعاير بـ NaOH قياسي: <b class="m">E.P.(M.O.) = ${s} mL</b> و<b class="m">E.P.(ph.ph.) = ${s + w} mL</b>. احسب الحجم المكافئ للأسيتيك.`, ans: w, unit: 'mL', steps: ['E.P.(M.O.) ≡ HCl only ، E.P.(ph.ph.) ≡ HCl + CH₃COOH', `CH₃COOH ≡ ph.ph. − M.O. = ${s + w} − ${s} = <b>${w} mL</b>`], src: 'د. منار محاضرة 9' };
  };
  // 13 units
  G.units = () => {
    const c = pick([['µL', 'mL', 1e-3], ['mL', 'µL', 1e3], ['mg', 'µg', 1e3], ['g', 'mg', 1e3], ['µg', 'mg', 1e-3], ['ng', 'µg', 1e-3], ['mL', 'L', 1e-3], ['kg', 'g', 1e3]]); const v = pick([0.5, 2.5, 10, 25, 100, 250, 5.67, 750]); const a = v * c[2];
    return { q: `حوّل <b class="m">${v} ${c[0]}</b> إلى <b class="m">${c[1]}</b>.`, ans: a, unit: c[1], steps: [`${c[2] > 1 ? 'الوحدة الجديدة أصغر، فاضرب' : 'الوحدة الجديدة أكبر، فاقسم'} على 1000`, `${v} ${c[0]} = <b>${f(a, 6)} ${c[1]}</b>`], src: 'د. أحمد محاضرة 1' };
  };
  // 14 borax
  G.borax = () => {
    const e1 = R(5, 15, 0.5); return { q: `بوراكس اتعاير بـ 0.1 M HCl (M.O.) وكانت <b class="m">E.P.₁ = ${e1} mL</b>. بعد إضافة الجليسرول اتعاير بـ 0.1 M NaOH (ph.ph.). E.P.₂ = ؟`, ans: 2 * e1, unit: 'mL', steps: ['Na₂B₄O₇ + 7H₂O → 2NaOH + 4H₃BO₃', 'Borax ≡ 2 HCl (E.P.₁) و ≡ 4 NaOH (E.P.₂)', `نفس التركيز، فـ E.P.₂ = 2 E.P.₁ = <b>${2 * e1} mL</b>`], src: 'د. منار محاضرة 10' };
  };
  const TYPES = [['strong', 'pH حمض/قاعدة قوية'], ['fromph', 'تركيز من الـ pH'], ['weak', 'pH حمض/قاعدة ضعيفة'], ['buffer', 'pH البفر'], ['ksp', 'Ksp والذوبانية'], ['mole', 'مولات وجرامات وذرات'], ['molarity', 'تحضير مولارية'], ['normal', 'العيارية والوزن المكافئ'], ['titr', 'محلولين: N₁V₁ = N₂V₂'], ['dil', 'التخفيف'], ['back', 'Back titration'], ['mix', 'المخاليط (كاشفين)'], ['borax', 'البوراكس'], ['units', 'تحويل الوحدات']];
  window.CALC = { G, TYPES, f };
  const host = document.getElementById('calc'); if (!host) return;
  let cur = null, type = (location.hash || '').slice(1) || 'strong';
  host.innerHTML = `<div class="filters" id="ct">${TYPES.map(([k, t]) => `<button class="chip" data-k="${k}">${t}</button>`).join('')}</div>
  <div class="card"><div id="cq" class="qt" style="font-size:16.5px"></div><div class="field"><label>إجابتك</label><input id="ca" inputmode="decimal" placeholder="e.g. 2.7  or  6.3e-11"></div>
  <div class="row"><button class="btn pri" id="cc">صحّح</button><button class="btn" id="cs">وريني الحل</button><button class="btn" id="cn">مسألة جديدة</button></div>
  <div class="out hide" id="co"></div></div>
  <p style="font-size:13px;color:var(--mut)">الإجابة بتتقبل لو قريبة من الصح بفرق 2% (عشان التقريب). والأرقام العلمية تكتبها كده: <span class="m">6.3e-11</span> يعني 6.3 × 10⁻¹¹.</p>`;
  const $ = id => document.getElementById(id);
  function gen() { cur = G[type](); $('cq').innerHTML = BIDI(cur.q) + `<div class="src" style="text-align:right;direction:rtl">على طريقة ${BIDI(cur.src)}</div>`; $('ca').value = ''; $('co').classList.add('hide'); document.querySelectorAll('#ct .chip').forEach(c => c.classList.toggle('on', c.dataset.k === type)); }
  function show(ok) { const o = $('co'); o.classList.remove('hide'); o.innerHTML = (ok === undefined ? '' : `<div style="font-weight:700;color:${ok ? 'var(--ok)' : 'var(--bad)'};margin-bottom:6px">${ok ? 'صح، برافو' : 'لأ، راجع الخطوات'}</div>`) + `<ol class="steps">${cur.steps.map(s => `<li>${BIDI(s)}</li>`).join('')}</ol><div class="res">= ${f(cur.ans, 4)} ${cur.unit}</div>`; }
  $('cc').onclick = () => { const v = parseFloat(($('ca').value || '').replace(/[×x]\s*10\^?/i, 'e').replace(/\s/g, '')); if (isNaN(v)) { $('ca').focus(); return; } const ok = Math.abs(v - cur.ans) <= Math.abs(cur.ans) * 0.02 + (cur.unit === 'pH' ? 0.02 : 0); const S = ST.S; S.calc = S.calc || {}; S.calc[type] = S.calc[type] || [0, 0]; S.calc[type][1]++; if (ok) S.calc[type][0]++; ST.save(); show(ok); };
  $('cs').onclick = () => show();
  $('cn').onclick = gen;
  $('ct').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; type = b.dataset.k; history.replaceState(null, '', '#' + type); gen(); };
  gen();
})();
