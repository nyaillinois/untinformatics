/* Раздел 9: игры по современным IT. Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ---------- общее для игр раздела ---------- */
K.css('kg-m9-css', `
.kg-m9 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-m9 .ask code,.kg-m9 .kg-opt code,.kg-m9 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-m9 .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:12px auto 0}
.kg-m9 .kg-btns.k4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:600px}
.kg-m9 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-m9 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-m9 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-m9 .xn b{color:var(--ink)}
.kg-m9 .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:540px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-m9 .tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto 8px}
.kg-m9 .tl.t2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:400px}
.kg-m9 .tl.t4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px}
.kg-m9 .tile{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,box-shadow .2s,opacity .25s}
.kg-m9 .tile i{font-style:normal;font-size:28px;line-height:34px}
.kg-m9 .tile b{font-size:13.5px;line-height:1.25;overflow-wrap:anywhere}
.kg-m9 .tile small{font-size:12px;color:var(--mut);line-height:1.25}
.kg-m9 .tile[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-m9 .tile[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-m9 .tile.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-m9 .tile.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-m9 .tile.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-m9 .tile.miss{border-color:#16a34a;border-style:dashed}
.kg-m9 .tile.dim{opacity:.4}
.kg-m9 .tile .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m9 .tile .mk.r{background:#dc2626}
.kg-m9 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m9 .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:560px;margin:8px auto 0}
.kg-m9 .chain .st9{padding:4px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;opacity:.35;transition:opacity .3s,border-color .3s,background .3s}
.kg-m9 .chain .st9.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-m9 .chain .ar9{color:var(--mut);opacity:.35;transition:opacity .3s}
.kg-m9 .chain .ar9.on{opacity:1}
@container (max-width:520px){
  .kg-m9 .kg-btns,.kg-m9 .kg-btns.k4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m9 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-m9 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-m9 .tl.t4,.kg-m9 .tl:not(.t2):not(.m3){grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m9 .tile i{font-size:24px;line-height:30px}
  .kg-m9 .tile b{font-size:12.5px}
  .kg-m9 .tile small{font-size:11px}
  .kg-m9 .exm{font-size:14px}
}
`);
function frame(g){
  const F = {ask:h('div', {class:'ask'}), scene:h('div'), area:h('div'), note:h('div', {class:'xn'}), go:h('div', {class:'go'})};
  g.stage.append(F.ask, F.scene, F.area, F.note, F.go);
  F.clear = () => [F.ask, F.scene, F.area, F.note, F.go].forEach(x => x.replaceChildren());
  return F;
}
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
/* длинные варианты на телефоне — в одну колонку */
const lng = box => { if ([...box.children].some(b => b.textContent.trim().length > 12)) box.classList.add('lng'); return box; };
const choose = (...a) => lng(K.choose(...a));
function fill4(right, cands, more = () => K.rint(0, 30)){
  const r = String(right), o = uniq([r, ...cands.map(String).filter(x => x.trim() !== '')]);
  for (let i = 0; o.length < 4 && i < 60; i++){ const m = String(more()); if (m.trim() !== '' && !o.includes(m)) o.push(m); }
  return shuffle(o.slice(0, 4));
}
/* плитки: [{k, i (значок), b (подпись), s (мелкий текст)}] → {el, T: {k: плитка}} */
function tiles(list, cls = ''){
  const T = {};
  const el = h('div', {class:'tl ' + cls}, ...list.map(x => (T[x.k] = h('div', {class:'tile'}, h('i', {}, x.i), h('b', {}, x.b), x.s ? h('small', {}, x.s) : ''))));
  return {el, T};
}
/* выбор нажатием: list — элементы, right — верный; onPick(ok, el) */
function tapPick(g, st, list, right, onPick){
  for (const el of list){
    el.dataset.tap = ''; K.tt(el, el === right);
    el.addEventListener('click', ev => {
      ev.stopPropagation();
      if (st.busy) return; st.busy = true; g.clock();
      list.forEach(x => { delete x.dataset.tap; });
      onPick(el === right, el);
    });
  }
}
/* отметить несколько и нажать «Проверить»: good — верные элементы; onCheck(ok, picked) */
function multiPick(g, st, F, list, good, onCheck, label = 'Проверить'){
  for (const el of list){
    el.dataset.tap = ''; K.tt(el, good.includes(el));
    el.addEventListener('click', () => { if (st.busy || el.dataset.tap == null) return; el.classList.toggle('sel'); });
  }
  const btn = K.tt(h('button', {class:'btn pri', type:'button'}, label), 'go');
  btn.onclick = () => {
    if (st.busy) return;
    const picked = list.filter(x => x.classList.contains('sel'));
    if (!picked.length){ g.say('Сначала отметьте варианты.'); return; }
    st.busy = true; g.clock(); btn.remove(); list.forEach(x => { delete x.dataset.tap; x.classList.remove('sel'); });
    const ok = picked.length === good.length && picked.every(x => good.includes(x));
    picked.forEach(x => x.classList.add(good.includes(x) ? 'ok' : 'bad'));
    good.filter(x => !picked.includes(x)).forEach(x => x.classList.add('miss'));
    onCheck(ok, picked);
  };
  F.go.append(btn);
}
/* значок с текстом летит от элемента from к элементу to */
async function chipFly(root, from, to, text, o = {}){
  if (!from.isConnected || !to.isConnected) return;
  const c = h('span', {class:'chip7 kg-ghost'}, text);
  if (o.color) c.style.background = o.color;
  K.layer(root).append(c);
  const r = from.getBoundingClientRect(), w = c.offsetWidth, hh = c.offsetHeight;
  Object.assign(c.style, {left:r.left + r.width / 2 - w / 2 + 'px', top:r.top + r.height / 2 - hh / 2 + 'px', width:w + 'px', height:hh + 'px'});
  c._r = c.getBoundingClientRect(); c._root = root;
  await K.fly(null, to, root, {ghost:c, scale:o.scale || 1, duration:o.ms || 560, arc:o.arc != null ? o.arc : 28});
  if (o.pop !== false) K.pop(to);
}
/* цепочка шагов, которые загораются по очереди */
async function chainShow(box, steps, ms = 420){
  const el = h('div', {class:'chain'}), parts = [];
  steps.forEach((s, i) => { if (i) parts.push(el.appendChild(h('span', {class:'ar9'}, '→'))); parts.push(el.appendChild(h('span', {class:'st9'}, s))); });
  box.append(el);
  for (const p of parts){ p.classList.add('on'); if (p.classList.contains('st9')) K.pop(p); await K.wait(p.classList.contains('st9') ? ms : 120); }
  return el;
}
/* число плавно меняется от a до b */
function countTo(el, a, b, ms = 900, fmt = n => n.toLocaleString('ru-RU')){
  return new Promise(res => {
    if (K.calm()){ el.textContent = fmt(b); res(); return; }
    const t0 = performance.now();
    const step = now => {
      if (!el.isConnected){ res(); return; }
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(a + (b - a) * e));
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
/* текст печатается по буквам */
async function typeIn(el, text, ms = 40){
  if (K.calm()){ el.textContent = text; return; }
  el.textContent = '';
  for (const c of Array.from(text)){ if (!el.isConnected) return; el.textContent += c; await K.wait(ms); }
}
/* плавная перестановка: change() меняет порядок элементов, а они «переезжают» на новые места */
function flip(els, change, ms = 320){
  const r0 = new Map(els.map(e => [e, e.getBoundingClientRect()]));
  change();
  for (const e of els){ const a = r0.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) K.anim(e, [{transform:`translate(${dx}px,${dy}px)`}, {transform:'none'}], {duration:ms, easing:'ease-out'}); }
}

/* ===================== 9-1 Как учится машина: ИИ и машинное обучение ===================== */
K.css('kg-ml-css', `
.kg-ml .brn9{display:flex;justify-content:center;align-items:center;gap:6px;min-height:26px;margin:0 auto 4px;font-size:13.5px;color:var(--mut)}
.kg-ml .brn9 i{font-style:normal;font-size:20px}
.kg-ml .brn9 .lv{display:inline-block;width:90px;height:8px;border-radius:4px;background:rgba(148,163,184,.3);overflow:hidden}
.kg-ml .brn9 .lv span{display:block;height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#22c55e);transition:width .5s}
.kg-ml .scn9{position:relative;max-width:460px;margin:6px auto 8px;padding:10px 8px;border-radius:16px;border:2px solid var(--line);background:linear-gradient(180deg,rgba(124,58,237,.09),rgba(124,58,237,.02))}
.kg-ml .plt9{display:block;width:100%;max-width:320px;height:auto;margin:0 auto;overflow:visible}
.kg-ml .plt9 .ax{stroke:var(--mut);stroke-width:1.5}
.kg-ml .plt9 .axl{fill:var(--mut);font:600 9px Arial,Helvetica,sans-serif}
.kg-ml .plt9 .pt{stroke:var(--card);stroke-width:1.5;transition:fill .4s}
.kg-ml .plt9 .ln9{fill:none;stroke:#7c3aed;stroke-width:2.5;stroke-linecap:round}
.kg-ml .plt9 .dl{fill:none;stroke:var(--mut);stroke-width:1.2;stroke-dasharray:4 3}
.kg-ml .plt9 .grp{fill:none;stroke-width:1.8;stroke-dasharray:5 4}
.kg-ml .plt9 .lb{font:800 10.5px Arial,Helvetica,sans-serif}
.kg-ml .lgd9{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 12px;margin-top:4px;font-size:12.5px;color:var(--mut)}
.kg-ml .cap9{text-align:center;margin-top:6px;font-size:13px;line-height:1.35;color:var(--mut)}
.kg-ml .cap9 b{color:var(--ink)}
.kg-ml .grd9{display:grid;grid-template-columns:repeat(5,40px);grid-template-rows:repeat(3,40px);gap:3px;justify-content:center;position:relative}
.kg-ml .grd9 span{display:flex;align-items:center;justify-content:center;border-radius:8px;background:var(--card);border:1px solid var(--line);font-size:20px}
.kg-ml .grd9 span.wl{background:rgba(100,116,139,.35)}
.kg-ml .rb9{position:absolute;left:0;top:0;width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:24px;transition:transform .32s ease-in-out;z-index:1}
.kg-ml .sc9{text-align:center;margin-top:6px;font-size:13.5px}
.kg-ml .sc9 b{font-variant-numeric:tabular-nums}
.kg-ml .bot9{display:flex;flex-direction:column;align-items:center;font-size:11.5px;color:var(--mut)}
.kg-ml .bot9 i{font-style:normal;font-size:36px;line-height:42px}
.kg-ml .cards9{flex:1 1 200px;display:flex;flex-wrap:wrap;justify-content:center;gap:5px;max-width:300px}
.kg-ml .cd9{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:9px;background:var(--card);border:1.5px solid var(--line);font-size:12.5px}
.kg-ml .cd9 em{font-style:normal;padding:0 5px;border-radius:6px;font-weight:800;font-size:11.5px}
.kg-ml .cd9 em.ty9{background:#fee2e2;color:#b91c1c}
.kg-ml .cd9 em.tn9{background:#dcfce7;color:#15803d}
.kg-ml .cd9 em.tq9{background:rgba(148,163,184,.3);color:var(--mut)}
.kg-ml .row9{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px}
.kg-ml .chp9{display:inline-block;padding:6px 12px;border-radius:12px;background:var(--card);border:2px solid #7c3aed;font-weight:700;font-size:15px;box-shadow:0 6px 14px rgba(15,23,42,.12)}
.kg-ml .zn9b{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:440px;margin:8px auto 0}
.kg-ml .zb9{min-height:96px;padding:8px 6px;border:2px dashed var(--line);border-radius:14px;text-align:center;transition:border-color .2s,background .2s}
.kg-ml .zb9 i{display:block;font-style:normal;font-size:24px;line-height:30px}
.kg-ml .zb9 b{display:block;font-size:13.5px;margin-bottom:4px}
.kg-ml .zb9[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-ml .zb9[data-tap]:hover{border-color:#a78bfa;background:rgba(167,139,250,.1)} }
.kg-ml .zb9.ok{border-style:solid;border-color:#16a34a;background:rgba(34,197,94,.12)}
.kg-ml .zb9.bad{border-style:solid;border-color:#dc2626;background:rgba(239,68,68,.12)}
.kg-ml .zb9 .it9{display:inline-block;margin:2px;padding:1px 6px;border-radius:7px;background:var(--card);border:1px solid var(--line);font-size:12px}
.kg-ml .yr9{font:800 40px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-align:center;color:#7c3aed;letter-spacing:2px}
.kg-ml .hall9{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin-top:8px}
.kg-ml .bb9{max-width:220px;padding:5px 9px;border-radius:12px 12px 12px 3px;background:var(--card);border:2px solid var(--line);font-size:13px;line-height:1.35;text-align:left}
.kg-ml .ex9b{width:fit-content;max-width:100%;margin:0 auto;padding:8px 14px;border-radius:12px;background:var(--card);border:2px solid #a78bfa;font-weight:700;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.12)}
.kg-ml .ex9b i{font-style:normal;font-size:26px;margin-right:6px;vertical-align:middle}
@container (max-width:520px){
  .kg-ml .grd9{grid-template-columns:repeat(5,34px);grid-template-rows:repeat(3,34px)}
  .kg-ml .grd9 span{font-size:17px}
  .kg-ml .rb9{width:34px;height:34px;font-size:20px}
  .kg-ml .zb9 b{font-size:12.5px}
  .kg-ml .yr9{font-size:32px}
}
`);
/* ---------- точки на графике ---------- */
const S9 = (tag, a, ...k) => K.s(tag, a, ...k);
function plot9(xl, yl){
  const svg = S9('svg', {class:'plt9', viewBox:'0 0 220 140'});
  svg.append(S9('line', {class:'ax', x1:20, y1:120, x2:212, y2:120}), S9('line', {class:'ax', x1:20, y1:120, x2:20, y2:6}),
    S9('text', {class:'axl', x:212, y:134, 'text-anchor':'end'}, xl), S9('text', {class:'axl', x:24, y:12}, yl));
  return svg;
}
async function dots9(svg, P, fill = '#94a3b8', gap = 45){
  const C = [];
  for (const [x, y] of P){ const c = S9('circle', {class:'pt', cx:x, cy:y, r:5.5, fill}); svg.append(c); C.push(c); K.anim(c, [{opacity:0, transform:'translateY(-10px)'}, {opacity:1, transform:'none'}], {duration:260}); await K.wait(gap); }
  return C;
}
async function draw9(el, ms = 700){
  const L = el.getTotalLength ? el.getTotalLength() : 200;
  el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
  await K.anim(el, [{strokeDashoffset:L}, {strokeDashoffset:0}], {duration:ms, easing:'ease-out'});
  el.style.strokeDashoffset = 0; if (!el.classList.contains('dl') && !el.classList.contains('grp')) el.style.strokeDasharray = 'none'; else el.style.strokeDasharray = '';
}
const jit = (a, d) => a + (Math.random() * 2 - 1) * d;
const TSC9 = {
  async cls(g, sc){
    const svg = plot9('уши →', 'вес ↑'); sc.append(svg, h('div', {class:'lgd9', html:'<span style="color:#f97316">● кошки 🐱</span><span style="color:#3b82f6">● собаки 🐶</span>'}));
    const A = Array.from({length:6}, () => [jit(60, 26), jit(90, 18)]), B = Array.from({length:6}, () => [jit(160, 28), jit(45, 20)]);
    await K.wait(250);
    const all = shuffle([...A.map(p => [p, '#f97316']), ...B.map(p => [p, '#3b82f6'])]);
    for (const [p, c] of all){ if (!sc.isConnected) return; await dots9(svg, [p], c, 40); }
    const ln = S9('path', {class:'dl', d:'M 40 20 L 196 116'}); svg.append(ln); await draw9(ln, 650);
    const q = S9('circle', {class:'pt', cx:150, cy:60, r:7, fill:'#94a3b8'}), t = S9('text', {class:'lb', x:160, y:56, fill:'var(--ink)'}, '?');
    svg.append(q, t); K.anim(q, [{transform:'translateY(-30px)', opacity:0}, {transform:'none', opacity:1}], {duration:380});
    await K.wait(600); if (!sc.isConnected) return;
    q.setAttribute('fill', '#3b82f6'); t.textContent = 'собака 🐶'; t.setAttribute('fill', '#3b82f6');
    sc.append(h('div', {class:'cap9', html:'Обучение на <b>подписанных</b> примерах — новый объект получает <b>категорию</b>.'}));
  },
  async reg(g, sc){
    const svg = plot9('площадь, м² →', 'цена ↑'); sc.append(svg);
    const P = Array.from({length:10}, (_, k) => { const x = 34 + k * 17; return [x, jit(112 - (x - 30) * .5, 7)]; });
    await K.wait(250); await dots9(svg, P, '#7c3aed');
    const ln = S9('path', {class:'ln9', d:'M 30 113 L 206 25'}); svg.append(ln); await draw9(ln, 700);
    if (!sc.isConnected) return;
    const x = 172, y = 113 - (x - 30) * .5;
    const v = S9('path', {class:'dl', d:`M ${x} 120 L ${x} ${y} L 20 ${y}`}); svg.append(v); await draw9(v, 600);
    const t = S9('text', {class:'lb', x:24, y:y - 5, fill:'#7c3aed'}, '≈ 38 млн ₸'); svg.append(t); K.anim(t, [{opacity:0}, {opacity:1}], {duration:300});
    sc.append(h('div', {class:'cap9', html:'По площади квартиры модель предсказывает <b>число</b> — цену.'}));
  },
  async clu(g, sc){
    const svg = plot9('частота покупок →', 'сумма чека ↑'); sc.append(svg);
    const G3 = [[55, 40, '#f97316'], [160, 45, '#22c55e'], [110, 98, '#3b82f6']];
    const P = shuffle(G3.flatMap(([cx, cy], gi) => Array.from({length:5}, () => [jit(cx, 20), jit(cy, 13), gi])));
    await K.wait(250);
    const C = await dots9(svg, P.map(p => [p[0], p[1]]), '#94a3b8', 35);
    await K.wait(350); if (!sc.isConnected) return;
    for (let gi = 0; gi < 3; gi++){
      const [cx, cy, col] = G3[gi];
      C.forEach((c, k) => { if (P[k][2] === gi) c.setAttribute('fill', col); });
      const e = S9('ellipse', {class:'grp', cx, cy, rx:34, ry:24, stroke:col}); svg.append(e); await draw9(e, 420);
    }
    sc.append(h('div', {class:'cap9', html:'Групп <b>заранее не было</b> — алгоритм сам разбил покупателей по похожести.'}));
  },
  async rl(g, sc){
    const W = [[1, 1], [3, 0], [3, 1]], G = [4, 2], cells = [];
    const grd = h('div', {class:'grd9'});
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++){ const wl = W.some(([x, y]) => x === c && y === r); const s = h('span', {class:wl ? 'wl' : ''}, c === G[0] && r === G[1] ? '🏁' : wl ? '🧱' : ''); cells.push(s); grd.append(s); }
    const rb = h('span', {class:'rb9'}, '🤖'); grd.append(rb);
    const sc0 = h('b', {}, '0'), tr = h('b', {}, '1');
    sc.append(grd, h('div', {class:'sc9'}, 'попытка ', tr, ' · награда: ', sc0));
    let score = 0;
    const pos = (c, r) => { const w = rb.offsetWidth + 3; rb.style.transform = `translate(${c * w}px, ${r * w}px)`; };
    const add = (d, el) => { score += d; sc0.textContent = score > 0 ? '+' + score : score < 0 ? '−' + (-score) : '0'; K.pop(sc0, 1.4); chipFly(g.root, el, sc0, d > 0 ? `⭐ +${d}` : `⚡ −${-d}`, {color:d > 0 ? '#16a34a' : '#dc2626', ms:420, pop:false}); };
    pos(0, 0); await K.wait(400);
    const tries = [[[1, 0], [1, 1]], [[1, 0], [2, 0], [3, 0]], [[0, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2]]];
    for (let t = 0; t < tries.length; t++){
      if (!sc.isConnected) return;
      tr.textContent = String(t + 1); pos(0, 0); await K.wait(350);
      for (const [c, r] of tries[t]){
        if (!sc.isConnected) return;
        const wl = W.some(([x, y]) => x === c && y === r);
        if (wl){ add(-1, cells[r * 5 + c]); K.shake(rb); await K.wait(450); break; }
        pos(c, r); await K.wait(330);
        if (c === G[0] && r === G[1]){ add(3, cells[r * 5 + c]); K.burst(rb, 10); }
      }
      await K.wait(250);
    }
    sc.append(h('div', {class:'cap9', html:'Данных нет — робот пробует, получает <b>награду ⭐ или штраф ⚡</b> и учится на них.'}));
  },
};
const TASK9 = [
  {k:'cls', n:'классификация', e:'<b>Классификация</b> (обучение с учителем) — предсказать <b>категорию</b>: кошка или собака, спам или не спам, выдать кредит или нет.'},
  {k:'reg', n:'регрессия', e:'<b>Регрессия</b> (обучение с учителем) — предсказать <b>число</b>: цену квартиры, температуру, баллы ЕНТ. Прямая — линейная регрессия, кривая — полиномиальная.'},
  {k:'clu', n:'кластеризация', e:'<b>Кластеризация</b> (без учителя) — разбить объекты на группы по похожести, когда групп заранее нет.'},
  {k:'rl', n:'обучение с подкреплением', e:'<b>Обучение с подкреплением</b> — данных нет, есть среда: за удачный шаг награда, за неудачный штраф. Так учат игры, роботов, беспилотники.'},
];
/* ---------- виды обучения по данным ---------- */
const KIND9 = [
  {k:'sup', n:'с учителем', cards:[['📧 письмо 1', 'y'], ['📧 письмо 2', 'n'], ['📧 письмо 3', 'y'], ['📧 письмо 4', 'n'], ['📧 письмо 5', 'n']], e:'<b>С учителем</b>: все данные заранее размечены — у каждого примера есть правильный ответ.'},
  {k:'uns', n:'без учителя', cards:[['🛒 покупатель 1', 'q'], ['🛒 покупатель 2', 'q'], ['🛒 покупатель 3', 'q'], ['🛒 покупатель 4', 'q'], ['🛒 покупатель 5', 'q']], e:'<b>Без учителя</b>: данные никак не размечены — алгоритм сам ищет группы и закономерности.'},
  {k:'semi', n:'с частичным привлечением учителя', cards:[['💳 платёж 1', 'n'], ['💳 платёж 2', 'q'], ['💳 платёж 3', 'q'], ['💳 платёж 4', 'y'], ['💳 платёж 5', 'q']], e:'<b>С частичным привлечением учителя</b>: часть данных размечена, часть нет. Например, поиск мошеннических платежей.'},
];
const TAG9 = {y:['спам', 'мошенник'], n:['не спам', 'норма'], q:['?', '?']};
/* ---------- признаки ---------- */
const FEAT9 = [
  ['💰', 'цена: 150 000 ₸', 1], ['💾', 'память: 128 ГБ', 1], ['⚖️', 'вес: 190 г', 1], ['📏', 'рост: 172 см', 1], ['💵', 'доход: 300 000 ₸', 1], ['📅', 'год выпуска: 2023', 1],
  ['🏷️', 'марка: Samsung', 0], ['🎨', 'цвет: чёрный', 0], ['📱', 'модель: Galaxy A54', 0], ['🚗', 'марка авто: Toyota', 0], ['🏙️', 'город: Алматы', 0], ['🧑‍🏫', 'профессия: учитель', 0],
];
/* ---------- направления ИИ ---------- */
const DIR9b = {per:['👁️', 'Распознавание образов и речи'], lrn:['🔎', 'Обучение и самообучение'], rob:['🦾', 'Управление роботами'], art:['🎨', 'Машинное творчество и игры']};
const DEX9 = [
  ['per', '📱', 'Face ID узнаёт лицо владельца'], ['per', '🗣️', 'Голосовой помощник понимает команду «Алиса, включи музыку»'], ['per', '🚓', 'Камера распознаёт номер машины'],
  ['lrn', '📈', 'Система сама находит закономерности в миллионах покупок'], ['lrn', '🏦', 'Программа по истории операций учится замечать подозрительные платежи'],
  ['rob', '🤖', 'Робот-пылесос сам объезжает мебель'], ['rob', '🚗', 'Беспилотный автомобиль едет по городу'], ['rob', '📦', 'Роботы на складе сами развозят коробки'],
  ['art', '🖼️', 'Нейросеть рисует картину по описанию'], ['art', '🎼', 'ИИ сочиняет мелодию'], ['art', '♟️', 'Компьютер играет в шахматы против человека'],
];

ENT.game('mlsort', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-ml', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false;
    st.lv = h('span'); g.stage.append(h('div', {class:'brn9'}, h('i', {}, '🧠'), 'Модель обучена:', h('span', {class:'lv'}, st.lv)));
    F = frame(g); st.go = F.go;
    st.tq = shuffle(TASK9.slice()); st.kq = shuffle(KIND9.slice()); st.fq = shuffle(FEAT9.slice()); st.dq = shuffle(DEX9.slice()); st.hy = K.pick([0, 1]);
    const plan = ['task', 'kind', 'feature', 'task', 'history', 'dir', 'kind', 'task'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({task, kind:kindF, feature, history, dir})[kind](next); },
      () => g.finish({say:'ИИ — моделирование интеллектуальной деятельности человека (термин: Джон Маккарти, 1956). ML: компьютер учится на данных. Составляющие: данные, признаки, алгоритм. С учителем — классификация и регрессия; без учителя — кластеризация; с подкреплением — награды и штрафы.'}));
  }
  function learn(ok){ if (ok){ st.lv.style.width = Math.min(100, (g.done + 1) / 8 * 100) + '%'; } }
  const scene = () => { const sc = h('div', {class:'scn9'}); F.scene.append(sc); return sc; };
  function quiz(done, ask, list, right, play, e, hint){
    F.ask.textContent = ask;
    const box = choose(g, st, list, right, async ok => {
      learn(ok);
      await play; if (!g.alive()) return;
      F.note.innerHTML = e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say(hint);
  }
  function task(done){
    const T = st.tq.pop();
    quiz(done, 'Какую задачу решает машина?', shuffle(TASK9.map(x => x.n)), T.n, TSC9[T.k](g, scene()), T.e, 'Категория, число, группы без подсказок — или награды за действия?');
  }
  function kindF(done){
    const Q = st.kq.pop(), sc = scene(), w = Q.k === 'semi' ? 1 : 0;
    const C = Q.cards.map(([t, tg]) => h('span', {class:'cd9'}, t, h('em', {class:'t' + tg + '9'}, TAG9[tg][w])));
    const bot = h('div', {class:'bot9'}, h('i', {}, '🤖'), 'модель');
    sc.append(h('div', {class:'row9'}, h('div', {class:'cards9'}, ...C), bot));
    const play = (async () => {
      await K.wait(300);
      for (const c of C){ if (!sc.isConnected) return; c.style.visibility = 'hidden'; await K.fly(c, bot, g.root, {scale:.4, duration:420}); c.style.visibility = ''; c.style.opacity = '.45'; K.pop(bot, 1.1); }
      sc.append(h('div', {class:'cap9', html:Q.k === 'sup' ? 'У <b>каждого</b> примера есть ответ.' : Q.k === 'uns' ? 'Ответов нет <b>ни у одного</b> примера.' : 'Ответы есть только у <b>некоторых</b> примеров.'}));
    })();
    quiz(done, 'Модель учится на этих данных. Какой это вид машинного обучения?', shuffle(['с учителем', 'без учителя', 'с частичным привлечением учителя', 'с подкреплением']), Q.n, play, Q.e,
      'Посмотрите на ярлыки: у всех, ни у кого или у части данных есть правильный ответ?');
  }
  /* ---------- признаки: количественный или категориальный ---------- */
  function feature(done){
    F.ask.textContent = 'Отметьте количественные признаки (числа) и нажмите «Проверить».';
    const q = st.fq.filter(x => x[2]).slice(0, 3), c = st.fq.filter(x => !x[2]).slice(0, 3), items = shuffle([...q, ...c]);
    const Z = [h('div', {class:'zb9'}, h('i', {}, '🔢'), h('b', {}, 'Количественные')), h('div', {class:'zb9'}, h('i', {}, '🏷️'), h('b', {}, 'Категориальные'))];
    F.scene.append(h('div', {class:'zn9b', style:'margin-top:0'}, ...Z));
    const T = tiles(items.map(([i, t], n) => ({k:'f' + n, i, b:t})), 't2');
    F.area.append(T.el);
    const els = Object.values(T.T), good = els.filter((x, n) => items[n][2]);
    multiPick(g, st, F, els, good, async ok => {
      learn(ok);
      for (let n = 0; n < items.length; n++){
        if (!g.alive()) return;
        const [i, t, qq] = items[n], z = Z[qq ? 0 : 1];
        await K.fly(els[n], z, g.root, {scale:.5, duration:400});
        els[n].classList.add('dim'); const it = h('span', {class:'it9'}, `${i} ${t}`); z.append(it); K.appear(it);
      }
      F.note.innerHTML = '<b>Количественные</b> признаки — числа (рост в см, доход в тенге, цена). <b>Категориальные</b> — названия и метки (марка автомобиля, модель телефона, цвет).';
      K.after(g, st, ok, 'Верно! Признаки разложены.', 'Зелёным отмечены количественные признаки.', done, 2400);
    });
    g.say('Признаки — характеристики объектов. Число или название?');
  }
  /* ---------- машина времени: 1956 ---------- */
  function history(done){
    const who = st.hy === 0, sc = scene();
    const yr = h('div', {class:'yr9'}, '2026'), sp = h('div', {class:'bb9'}, '…');
    const sci = h('div', {class:'bot9'}, h('i', {}, '👨‍🔬'), who ? '???' : 'Джон Маккарти');
    sc.append(h('div', {class:'cap9', style:'margin:0 0 4px'}, '⏳ машина времени'), yr, h('div', {class:'hall9'}, sci, sp));
    const play = (async () => {
      await K.wait(300);
      if (!who){ await countTo(yr, 2026, 1990, 900, n => String(n)); yr.textContent = '19??'; }
      else await countTo(yr, 2026, 1956, 1300, n => String(n));
      if (!sc.isConnected) return;
      K.pop(yr, 1.2);
      sp.textContent = 'Дартмутский колледж, США. Предлагаю назвать нашу науку «искусственный интеллект»!'; K.appear(sp);
    })();
    const right = who ? 'Джон Маккарти' : '1956';
    const list = who ? ['Джон Маккарти', 'Алан Тьюринг', 'Билл Гейтс', 'Чарльз Бэббидж'] : ['1956', '1945', '1989', '2007'];
    F.ask.textContent = who ? 'Кто впервые использовал термин «искусственный интеллект»?' : 'В каком году впервые прозвучал термин «искусственный интеллект»?';
    const box = choose(g, st, shuffle(list), right, async ok => {
      learn(ok);
      await play; if (!g.alive()) return;
      yr.textContent = '1956'; sci.lastChild.textContent = 'Джон Маккарти'; K.pop(sci, 1.2);
      F.note.innerHTML = 'Термин «искусственный интеллект» впервые использовал <b>Джон Маккарти</b> в <b>1956</b> году на конференции в Дартмутском университете.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Важная дата для ЕНТ.');
  }
  /* ---------- направления ИИ ---------- */
  function dir(done){
    const [k, ic, t] = st.dq.pop();
    F.ask.textContent = 'К какому направлению ИИ это относится? Нажмите на зону.';
    const ex = h('div', {class:'ex9b'}, h('i', {}, ic), t);
    const Z = {}, zs = Object.entries(DIR9b).map(([key, [i, b]]) => (Z[key] = h('div', {class:'zb9'}, h('i', {}, i), h('b', {}, b))));
    F.scene.append(ex, h('div', {class:'zn9b'}, ...zs));
    tapPick(g, st, zs, Z[k], async (ok, z) => {
      z.classList.add(ok ? 'ok' : 'bad'); if (!ok){ Z[k].classList.add('ok'); K.shake(z); }
      learn(ok);
      await K.fly(ex, Z[k], g.root, {scale:.45, duration:560});
      ex.style.visibility = 'hidden'; const it = h('span', {class:'it9'}, `${ic} ${t}`); Z[k].append(it); K.appear(it);
      F.note.innerHTML = 'Направления ИИ: <b>восприятие и распознавание образов и речи</b>, <b>обучение и самообучение</b> (поиск закономерностей в данных), <b>управление интеллектуальными роботами</b>, <b>машинное творчество и компьютерные игры</b>.';
      K.after(g, st, ok, 'Верно!', 'Правильная зона подсвечена зелёным.', done, 2400);
    });
    g.say('Узнаёт, ищет закономерности, управляет роботом или творит?');
  }
  g.start();
}});

/* ===================== 9-4 Умный дом: интернет вещей ===================== */
K.css('kg-io-css', `
.kg-io .sky9{display:flex;justify-content:center;gap:10px;max-width:420px;margin:0 auto 6px}
.kg-io .sky9 .tile{flex:1 1 0;flex-direction:row;gap:6px;padding:5px 6px}
.kg-io .sky9 .tile i{font-size:22px;line-height:26px}
.kg-io .roof9{max-width:420px;height:34px;margin:0 auto;background:#c4b5fd;clip-path:polygon(50% 0,100% 100%,0 100%)}
.kg-io .house9{max-width:420px;margin:0 auto;padding:8px;border:3px solid #c4b5fd;border-top:0;border-radius:0 0 14px 14px;background:rgba(196,181,253,.12)}
.kg-io .house9 .tl{margin:0;max-width:none}
.kg-io .tile.hub{border-color:#7c3aed;background:rgba(124,58,237,.12)}
.kg-io .tile.on{box-shadow:0 0 0 4px rgba(250,204,21,.7),0 0 18px rgba(250,204,21,.6)}
.kg-io .toast9{max-width:300px;margin:8px auto 0;padding:6px 12px;border-radius:12px;background:#111827;color:#fff;font-size:13.5px;text-align:center;min-height:20px}
.kg-io .toast9:empty{visibility:hidden}
.kg-io .zones9{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:460px;margin:8px auto 0}
.kg-io .zn9{min-height:110px;padding:8px 6px;border:2px dashed var(--line);border-radius:14px;text-align:center;transition:border-color .2s,background .2s}
.kg-io .zn9 i{display:block;font-style:normal;font-size:30px;line-height:36px}
.kg-io .zn9 b{display:block;font-size:14px;margin-bottom:4px}
.kg-io .zn9[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-io .zn9[data-tap]:hover{border-color:#a78bfa;background:rgba(167,139,250,.1)} }
.kg-io .zn9.ok{border-style:solid;border-color:#16a34a;background:rgba(34,197,94,.14)}
.kg-io .zn9.bad{border-style:solid;border-color:#dc2626;background:rgba(239,68,68,.14)}
.kg-io .zn9 .it9{font-size:12.5px;padding:3px 6px;margin-top:4px;border-radius:8px;background:var(--card);border:1px solid var(--line)}
.kg-io .ex9{width:fit-content;max-width:100%;margin:0 auto;padding:8px 14px;border-radius:12px;background:var(--card);border:2px solid #a78bfa;font-weight:700;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.12)}
.kg-io .ex9 i{font-style:normal;font-size:26px;margin-right:6px;vertical-align:middle}
.kg-io .flow9{display:flex;justify-content:center;align-items:center;gap:4px;flex-wrap:wrap;margin:6px auto 0;font-size:14px}
.kg-io .flow9 span{padding:3px 9px;border-radius:9px;background:var(--card);border:2px solid var(--line);transition:border-color .25s,background .25s}
.kg-io .flow9 span.on{border-color:#7c3aed;background:rgba(124,58,237,.12)}
.kg-io .flow9 em{font-style:normal;color:var(--mut)}
@container (max-width:520px){
  .kg-io .house9{padding:6px}
  .kg-io .house9 .tl{gap:6px}
  .kg-io .house9 .tile{padding:6px 2px}
  .kg-io .house9 .tile b{font-size:11px}
  .kg-io .zn9 b{font-size:12.5px}
}
`);
const DEV9 = {motion:['🚶', 'Датчик движения'], lamp:['💡', 'Лампа'], thermo:['🌡️', 'Термометр'], heat:['♨️', 'Отопление'], leak:['💧', 'Датчик протечки'], valve:['🚰', 'Кран воды'],
  smoke:['🔥', 'Датчик дыма'], siren:['🚨', 'Сирена'], clock:['⏰', 'Будильник'], curtain:['🪟', 'Шторы']};
const RULES9 = [
  {s:'motion', d:'lamp', q:'Вечером датчик движения заметил человека в коридоре.', p:'🚶 движение', a:'💡 включить', n:'💡 Свет в коридоре включился сам'},
  {s:'thermo', d:'heat', q:'Термометр показывает: дома всего +16 °C.', p:'🌡️ +16 °C', a:'♨️ греть', n:'♨️ Отопление включилось'},
  {s:'leak', d:'valve', q:'Датчик протечки нашёл воду на полу.', p:'💧 вода!', a:'🚰 закрыть', n:'🚰 Протечка! Вода перекрыта'},
  {s:'smoke', d:'siren', q:'Датчик дыма почувствовал дым на кухне.', p:'🔥 дым!', a:'🚨 тревога', n:'🚨 Пожарная тревога!'},
  {s:'clock', d:'curtain', q:'Будильник прозвенел в 7:00.', p:'⏰ 7:00', a:'🪟 открыть', n:'🪟 Доброе утро! Шторы открыты'},
];
const DIR9 = [
  ['пром', '🌬️', 'Контроль износа турбин ветрогенераторов'], ['пром', '🚌', 'Датчики в общественном транспорте'], ['пром', '🏭', 'Станки на заводе сами сообщают о поломке'],
  ['пром', '🛢️', 'Датчики давления на нефтепроводе'], ['польз', '💡', 'Умная лампа, которой управляют со смартфона'], ['польз', '⌚', 'Фитнес-браслет считает шаги'],
  ['польз', '🔊', 'Умная колонка включает музыку голосом'], ['польз', '🤖', 'Робот-пылесос убирает по расписанию'],
];
const TECH9 = [
  {r:'умный счётчик', q:'Показания воды, газа и света сами уходят в облако, и счёт приходит, не заходя в квартиру.', f:['🔢 счётчик', '☁️ облако', '🧾 счёт']},
  {r:'умный завод', q:'Операторы удалённо следят за износом роторов и турбин морских ветрогенераторов.', f:['🌬️ турбина', '📡 датчики', '🖥️ оператор']},
  {r:'спортивный IoT', q:'Датчики в жилете футболиста передают пульс и координаты тренеру.', f:['🦺 жилет', '📶 сигнал', '📋 тренер']},
  {r:'навигатор', q:'Приложение получает скорость машин со смартфонов и само предлагает объезд пробки.', f:['🚗 смартфоны', '☁️ сервер', '🗺️ объезд']},
  {r:'носимый IoT', q:'Датчик на теле пациента круглосуточно передаёт данные врачу.', f:['⌚ датчик', '☁️ облако', '👩‍⚕️ врач']},
  {r:'IoT в сельском хозяйстве', q:'Датчики влажности почвы сами включают полив у растений.', f:['🌱 датчик', '📡 хаб', '💦 полив']},
];
const COND9 = [
  {q:'Если хакер взломает сеть, он узнает о пользователе всё.', r:'безопасность', f:['🕵️ хакер', '📡 взломал хаб', '🔓 знает, когда вы дома']},
  {q:'Нужен «единый язык», чтобы устройства разных фирм понимали друг друга.', r:'единые стандарты', f:['🍏 фирма A', '❓', '🤖 фирма B', '🌐 общий стандарт']},
  {q:'Нужно сложное устройство, которое управляет остальными и собирает данные.', r:'единый центр', f:['💡', '🌡️', '🚰', '→ 📡 хаб']},
  {q:'Питание всех подключённых приборов должно быть бесперебойным.', r:'энергоснабжение', f:['🔋', '🪫 батарея села', '📴 датчик молчит']},
  {q:'Apple, Google и Microsoft развивают свои системы по отдельности.', r:'раздробленность разработок', f:['🍏 своя система', '🤖 своя система', '🪟 своя система']},
  {q:'Сломался «умный» термометр — и «умный» шкаф посоветовал одежду не по погоде.', r:'зависимость элементов друг от друга', f:['🌡️ сбой', '🧥 шкаф ошибся', '🥶 замёрз']},
];

ENT.game('iot', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-io', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.rq = shuffle(RULES9.slice()); st.dq = shuffle(DIR9.slice()); st.tq = shuffle(TECH9.slice()); st.cq = shuffle(COND9.slice());
    const plan = ['chain', 'dir', 'tech', 'chain', 'cond', 'dir', 'tech', 'chain'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({chain, dir, tech, cond})[kind](next); },
      () => g.finish({say:'IoT (Internet of Things) — сеть умных устройств, которые сами обмениваются данными по TCP/IP: межмашинное общение без человека. Направления: промышленный и пользовательский. Условия: единый центр, единые стандарты, безопасность. Проблемы: энергоснабжение, раздробленность разработок, зависимость элементов друг от друга.'}));
  }
  /* ---------- датчик → хаб → устройство ---------- */
  function chain(done){
    const R = st.rq.pop(), rules = [R, ...shuffle(RULES9.filter(x => x !== R)).slice(0, 3)];
    F.ask.innerHTML = `${R.q} Какое устройство хаб включит <b>сам</b>? Нажмите на него.`;
    const keys = shuffle(rules.flatMap(x => [x.s, x.d]));
    const list = [...keys.slice(0, 4).map(k => ({k, i:DEV9[k][0], b:DEV9[k][1]})), {k:'hub', i:'📡', b:'Хаб'}, ...keys.slice(4).map(k => ({k, i:DEV9[k][0], b:DEV9[k][1]}))];
    const T = tiles(list, 'm3'); T.T.hub.classList.add('hub');
    const S = tiles([{k:'cloud', i:'☁️', b:'Облако'}, {k:'phone', i:'📱', b:'Телефон'}]);
    const sky = h('div', {class:'sky9'}, S.T.cloud, S.T.phone), toast = h('div', {class:'toast9'});
    F.scene.append(sky, h('div', {class:'roof9'}), h('div', {class:'house9'}, T.el), toast);
    const right = T.T[R.d], src = T.T[R.s];
    src.classList.add('on');
    const cand = keys.filter(k => k !== R.s).map(k => T.T[k]);
    tapPick(g, st, cand, right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      await chipFly(g.root, src, T.T.hub, R.p, {pop:true});
      src.classList.remove('on'); T.T.hub.classList.add('on'); await K.wait(200);
      await chipFly(g.root, T.T.hub, right, R.a);
      T.T.hub.classList.remove('on'); right.classList.add('on'); K.burst(right, 8);
      await chipFly(g.root, T.T.hub, S.T.phone, '🔔', {ms:480});
      toast.textContent = R.n; K.appear(toast);
      F.note.innerHTML = 'Это <b>межмашинное общение</b>: датчик сам сообщил хабу, хаб сам включил устройство, а человек только получил уведомление.';
      K.after(g, st, ok, 'Верно!', 'Правильное устройство подсвечено зелёным.', done, 2400);
    });
    g.say('Датчики собирают данные, хаб решает, устройства выполняют — всё без человека.');
  }
  /* ---------- промышленный или пользовательский ---------- */
  function dir(done){
    const [r, ic, t] = st.dq.pop();
    F.ask.textContent = 'К какому направлению IoT это относится? Нажмите на зону.';
    const ex = h('div', {class:'ex9'}, h('i', {}, ic), t);
    const Z = {пром:h('div', {class:'zn9'}, h('i', {}, '🏭'), h('b', {}, 'Промышленный')), польз:h('div', {class:'zn9'}, h('i', {}, '🏠'), h('b', {}, 'Пользовательский'))};
    F.scene.append(ex, h('div', {class:'zones9'}, Z.пром, Z.польз));
    tapPick(g, st, [Z.пром, Z.польз], Z[r], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ Z[r].classList.add('ok'); K.shake(el); }
      const it = h('div', {class:'it9'}, `${ic} ${t}`);
      await K.fly(ex, Z[r], g.root, {scale:.5, duration:560});
      ex.style.visibility = 'hidden'; Z[r].append(it); K.appear(it);
      F.note.innerHTML = r === 'пром' ? '<b>Промышленный IoT</b>: заводы, тяжёлое машиностроение, транспорт, энергетика.' : '<b>Пользовательский IoT</b>: смартфоны, бытовые приборы, умный дом, гаджеты.';
      K.after(g, st, ok, 'Верно!', 'Правильная зона подсвечена зелёным.', done, 2200);
    });
    g.say('Промышленный — заводы и транспорт, пользовательский — дом и гаджеты.');
  }
  /* ---------- какая это технология ---------- */
  async function flowRun(box, f){
    const el = h('div', {class:'flow9'}), parts = [];
    f.forEach((s, i) => { if (i) el.append(h('em', {}, '→')); const p = h('span', {}, s); parts.push(p); el.append(p); });
    box.append(el);
    for (const p of parts){ p.classList.add('on'); K.pop(p); await K.wait(330); }
  }
  function tech(done){
    const Q = st.tq.pop();
    F.ask.textContent = 'Как называется эта IoT-технология?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const others = shuffle(TECH9.filter(x => x !== Q).map(x => x.r)).slice(0, 3);
    const box = choose(g, st, shuffle([Q.r, ...others]), Q.r, async ok => {
      await flowRun(F.scene, Q.f);
      F.note.innerHTML = `Это <b>${Q.r}</b>: устройства сами собирают данные и передают их через Интернет.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2300);
    });
    F.area.append(box);
    g.say('Подумайте, где стоят датчики и кто получает данные.');
  }
  /* ---------- условия и проблемы IoT ---------- */
  function cond(done){
    const Q = st.cq.pop();
    F.ask.textContent = 'О каком условии или проблеме IoT речь?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const others = shuffle(COND9.filter(x => x !== Q).map(x => x.r)).slice(0, 3);
    const box = choose(g, st, shuffle([Q.r, ...others]), Q.r, async ok => {
      await flowRun(F.scene, Q.f);
      F.note.innerHTML = 'Условия IoT: <b>единый центр</b>, <b>единые стандарты</b>, <b>безопасность</b>. Проблемы: <b>энергоснабжение</b>, <b>раздробленность разработок</b>, поиск методов программирования; уязвимость — <b>зависимость элементов</b> друг от друга.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Условия нужны, чтобы IoT работал; проблемы мешают его построить.');
  }
  g.start();
}});

/* ===================== 9-5 Две реальности: VR и AR ===================== */
K.css('kg-vr-css', `
.kg-vr .bat9{display:flex;justify-content:center;align-items:center;gap:6px;min-height:26px;margin:0 auto 4px;font-size:13.5px;color:var(--mut)}
.kg-vr .bat9 .cel9{position:relative;width:60px;height:16px;border:2px solid var(--mut);border-radius:4px;padding:1px}
.kg-vr .bat9 .cel9::after{content:'';position:absolute;right:-6px;top:3px;width:3px;height:6px;border-radius:0 2px 2px 0;background:var(--mut)}
.kg-vr .bat9 .cel9 span{display:block;height:100%;width:0;border-radius:2px;background:#22c55e;transition:width .5s}
.kg-vr .bat9 b{color:var(--ink);min-width:36px;font-variant-numeric:tabular-nums}
.kg-vr .view9{position:relative;max-width:340px;height:150px;margin:0 auto;border-radius:14px;overflow:hidden;border:3px solid #334155;background:linear-gradient(180deg,#bae6fd 0 58%,#bbf7d0 58%);box-shadow:0 8px 18px rgba(15,23,42,.18)}
.kg-vr .view9 .real,.kg-vr .view9 .virt{position:absolute;inset:0;transition:opacity .7s}
.kg-vr .view9 .virt{opacity:0;background:radial-gradient(circle at 30% 20%,#7c3aed,#1e1b4b 70%)}
.kg-vr .view9 .ob9{position:absolute;font-size:30px;line-height:1;transform:translate(-50%,-50%)}
.kg-vr .view9 .vv9{filter:drop-shadow(0 0 6px #22d3ee) drop-shadow(0 0 2px #22d3ee)}
.kg-vr .view9 .tg9{position:absolute;padding:1px 6px;border-radius:7px;background:rgba(34,211,238,.9);color:#083344;font:800 10.5px/16px Arial,Helvetica,sans-serif;white-space:nowrap;transform:translateX(-50%)}
.kg-vr .view9 .rec{position:absolute;left:8px;top:6px;padding:0 6px;border-radius:6px;background:rgba(15,23,42,.65);color:#fff;font:700 10.5px/16px Arial,Helvetica,sans-serif}
.kg-vr .view9 .ofs9{position:absolute;top:0;bottom:0;width:3px;background:#facc15;box-shadow:0 0 8px #facc15;transform-origin:top}
.kg-vr .cap9v{text-align:center;margin-top:8px;font-size:13px;line-height:1.35;color:var(--mut)}
.kg-vr .cap9v b{color:var(--ink)}
.kg-vr .scn9v{position:relative;max-width:460px;margin:6px auto 8px;padding:10px 8px;border-radius:16px;border:2px solid var(--line);background:linear-gradient(180deg,rgba(34,211,238,.1),rgba(34,211,238,.02))}
.kg-vr .mk9{display:grid;grid-template-columns:repeat(4,9px);grid-template-rows:repeat(4,9px);gap:1px;padding:3px;background:#fff;border:2px solid #111}
.kg-vr .mk9 span{background:#fff}
.kg-vr .mk9 span.b{background:#111}
.kg-vr .box9{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;width:90px;height:70px;border-radius:6px;background:#fcd34d;border:2px solid #b45309;padding-bottom:6px;position:relative}
.kg-vr .map9{position:relative;width:240px;max-width:100%;height:120px;margin:0 auto;border-radius:10px;background:#ecfccb;border:2px solid #a3e635;overflow:hidden}
.kg-vr .map9 .str9{position:absolute;background:#fff;border:1px solid #d9f99d}
.kg-vr .pin9{position:absolute;font-size:20px;line-height:1;transform:translate(-50%,-100%)}
.kg-vr .lbl9{position:absolute;padding:2px 7px;border-radius:8px;background:#0e7490;color:#fff;font:700 11px/1.3 Arial,Helvetica,sans-serif;white-space:nowrap;transform:translate(-50%,-100%)}
.kg-vr .tbl9{position:relative;width:240px;max-width:100%;height:120px;margin:0 auto}
.kg-vr .tbl9 .ttop9{position:absolute;left:10%;right:10%;bottom:10px;height:52px;border-radius:8px;background:#a16207;transform:perspective(200px) rotateX(35deg)}
.kg-vr .tbl9 .cone{position:absolute;left:50%;top:22px;width:0;height:0;border-left:70px solid transparent;border-right:70px solid transparent;border-top:70px solid rgba(253,224,71,.0);transform:translateX(-50%) rotate(180deg);transition:border-top-color .5s}
.kg-vr .tbl9 .cone.on{border-top-color:rgba(253,224,71,.35)}
.kg-vr .tbl9 .kb9v{position:absolute;left:50%;bottom:22px;display:flex;gap:3px;transform:translateX(-50%);opacity:0;transition:opacity .4s}
.kg-vr .tbl9 .kb9v span{width:18px;height:14px;border-radius:3px;background:rgba(34,211,238,.85);box-shadow:0 0 6px #22d3ee}
.kg-vr .zn9v{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:8px auto 0}
.kg-vr .zv9{min-height:104px;padding:8px 4px;border:2px dashed var(--line);border-radius:14px;text-align:center;transition:border-color .2s,background .2s}
.kg-vr .zv9 i{display:block;font-style:normal;font-size:26px;line-height:32px}
.kg-vr .zv9 b{display:block;font-size:13px;line-height:1.25}
.kg-vr .zv9 small{display:block;font-size:11.5px;color:var(--mut);line-height:1.25}
.kg-vr .zv9[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-vr .zv9[data-tap]:hover{border-color:#22d3ee;background:rgba(34,211,238,.08)} }
.kg-vr .zv9.ok{border-style:solid;border-color:#16a34a;background:rgba(34,197,94,.12)}
.kg-vr .zv9.bad{border-style:solid;border-color:#dc2626;background:rgba(239,68,68,.12)}
.kg-vr .zv9 .it9{display:inline-block;margin-top:4px;padding:1px 6px;border-radius:7px;background:var(--card);border:1px solid var(--line);font-size:11.5px}
.kg-vr .dev9{width:fit-content;max-width:100%;margin:0 auto;padding:8px 14px;border-radius:12px;background:var(--card);border:2px solid #22d3ee;font-weight:800;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.12)}
.kg-vr .dev9 i{font-style:normal;font-size:26px;margin-right:6px;vertical-align:middle}
.kg-vr .tl9{position:relative;max-width:440px;height:74px;margin:8px auto 0}
.kg-vr .tl9::before{content:'';position:absolute;left:4%;right:4%;top:40px;height:4px;border-radius:2px;background:var(--line)}
.kg-vr .yp9{position:absolute;top:8px;display:flex;flex-direction:column;align-items:center;gap:4px;transform:translateX(-50%);padding:2px 6px 4px;border-radius:10px;border:2px dashed transparent;transition:border-color .2s,background .2s}
.kg-vr .yp9 b{font:800 14px/18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-vr .yp9 i{width:14px;height:14px;border-radius:50%;background:var(--card);border:3px solid #0891b2}
.kg-vr .yp9[data-tap]{cursor:pointer;border-color:var(--line)}
@media (hover:hover){ .kg-vr .yp9[data-tap]:hover{border-color:#22d3ee;background:rgba(34,211,238,.08)} }
.kg-vr .yp9.ok{border-style:solid;border-color:#16a34a;background:rgba(34,197,94,.14)}
.kg-vr .yp9.bad{border-style:solid;border-color:#dc2626;background:rgba(239,68,68,.14)}
.kg-vr .ev9{width:fit-content;max-width:100%;margin:0 auto;padding:8px 14px;border-radius:12px;background:var(--card);border:2px solid #0891b2;font-weight:700;font-size:14.5px;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.12)}
.kg-vr .ev9 i{font-style:normal;font-size:24px;margin-right:6px;vertical-align:middle}
@container (max-width:520px){
  .kg-vr .view9{height:136px}
  .kg-vr .view9 .ob9{font-size:26px}
  .kg-vr .zn9v{grid-template-columns:minmax(0,1fr);max-width:300px}
  .kg-vr .zv9{min-height:0;display:grid;grid-template-columns:36px minmax(0,1fr);align-items:center;text-align:left;column-gap:6px;padding:6px 8px}
  .kg-vr .zv9 i{grid-row:span 2}
  .kg-vr .zv9 .it9{grid-column:2}
  .kg-vr .yp9 b{font-size:12px}
}
`);
/* ---------- VR или AR: что видит человек ---------- */
const O9 = (e, x, y, cls = '') => { const o = h('span', {class:'ob9 ' + cls}, e); o.style.left = x + '%'; o.style.top = y + '%'; return o; };
const VRA9 = [
  {t:'ar', ex:'Pokémon GO', cap:'Камера показывает <b>настоящую улицу</b>, а покемон нарисован поверх неё.', real:[['🌳', 12, 40], ['🏠', 82, 38], ['🚗', 30, 78], ['🌳', 62, 42]], virt:[['🐉', 55, 70, 'покемон']]},
  {t:'ar', ex:'примерка мебели через камеру', cap:'Это <b>ваша комната</b> — приложение лишь поставило в неё виртуальный диван.', real:[['🪟', 25, 30], ['🪴', 86, 66], ['🖼️', 70, 26]], virt:[['🛋️', 48, 72, 'диван 3D']]},
  {t:'ar', ex:'линия офсайда в трансляции футбола', cap:'<b>Настоящий матч</b>, а линию офсайда дорисовал компьютер.', real:[['🏃', 30, 60], ['⚽', 44, 78], ['🏃', 72, 52], ['🥅', 90, 40]], line:58},
  {t:'ar', ex:'маска в Instagram', cap:'Это <b>ваше настоящее лицо</b> — ушки и очки добавлены поверх изображения с камеры.', real:[['🙂', 50, 60]], virt:[['🐶', 50, 28, 'маска'], ['🕶️', 50, 55, '']], big:true},
  {t:'ar', ex:'подсказки Google Glass', cap:'Человек видит <b>реальную улицу</b>, а очки выводят поверх неё стрелку и подсказку.', real:[['🏢', 20, 36], ['🏬', 78, 34], ['🚶', 40, 76]], virt:[['➡️', 62, 66, '200 м до кафе']]},
  {t:'vr', ex:'полёт в космос в VR-шлеме', cap:'Реальной комнаты больше не видно — вокруг <b>только искусственный мир</b>.', world:[['🪐', 24, 34], ['🚀', 58, 62], ['🌍', 84, 30], ['✨', 40, 22], ['☄️', 76, 74]]},
  {t:'vr', ex:'виртуальная экскурсия по музею', cap:'Человек «ходит» по музею, но <b>весь зал нарисован</b> компьютером.', world:[['🏛️', 22, 46], ['🖼️', 52, 30], ['🗿', 76, 58], ['🖼️', 86, 26]]},
  {t:'vr', ex:'тренажёр хирурга', cap:'Операционная <b>полностью смоделирована</b>: можно учиться без риска для пациента.', world:[['🩺', 26, 40], ['🫀', 54, 56], ['💉', 78, 36], ['🧑‍⚕️', 84, 70]]},
  {t:'vr', ex:'«Сенсорама» Мортона Хейлига', cap:'Виртуальная <b>поездка на мотоцикле</b>: мир целиком искусственный.', world:[['🏍️', 34, 64], ['🌉', 70, 40], ['🏙️', 20, 30], ['💨', 14, 66]]},
  {t:'vr', ex:'онлайн-мир с аватарами', cap:'Люди встречаются как аватары в <b>полностью виртуальном мире</b>.', world:[['🧝', 24, 60], ['🧙', 50, 52], ['🧛', 76, 62], ['🏰', 52, 24]]},
];
async function viewScene(g, sc, Q){
  const real = h('div', {class:'real'}), virt = h('div', {class:'virt'}), rec = h('span', {class:'rec'}, Q.t === 'ar' ? '● камера' : '● экран');
  const view = h('div', {class:'view9'}, real, virt, rec);
  sc.append(view);
  (Q.real || [['🌳', 14, 42], ['🏠', 76, 40], ['🛋️', 36, 76], ['🪴', 88, 72]]).forEach(([e, x, y]) => real.append(O9(e, x, y)));
  if (Q.big) real.firstChild.style.fontSize = '64px';
  await K.wait(500); if (!sc.isConnected) return;
  if (Q.t === 'ar'){
    if (Q.line != null){
      const l = h('span', {class:'ofs9'}); l.style.left = Q.line + '%'; real.append(l);
      await K.anim(l, [{transform:'scaleY(0)'}, {transform:'scaleY(1)'}], {duration:600, easing:'ease-out'});
      const t = h('span', {class:'tg9'}, 'офсайд'); t.style.left = Q.line + '%'; t.style.top = '4px'; real.append(t);
    }
    for (const [e, x, y, tg] of Q.virt || []){
      const o = O9(e, x, y, 'vv9'); real.append(o);
      await K.anim(o, [{transform:'translate(-50%,-50%) scale(0)', opacity:0}, {transform:'translate(-50%,-50%) scale(1.3)', opacity:1, offset:.7}, {transform:'translate(-50%,-50%) scale(1)'}], {duration:520});
      if (tg){ const t = h('span', {class:'tg9'}, tg); t.style.left = x + '%'; t.style.top = `calc(${y}% + 16px)`; real.append(t); K.appear(t); }
      await K.wait(250);
    }
  } else {
    rec.textContent = '🥽 в шлеме';
    virt.style.opacity = '1'; real.style.opacity = '0';
    await K.wait(500);
    for (const [e, x, y] of Q.world){ const o = O9(e, x, y, 'vv9'); virt.append(o); K.anim(o, [{transform:'translate(-50%,-50%) scale(0)', opacity:0}, {transform:'translate(-50%,-50%) scale(1)', opacity:1}], {duration:420}); await K.wait(180); }
  }
  sc.append(h('div', {class:'cap9v', html:`<b>${esc(Q.ex.charAt(0).toUpperCase() + Q.ex.slice(1))}.</b> ${Q.cap}`}));
}
/* ---------- виды AR-приложений ---------- */
const ART9 = [
  {k:'mark', n:'на основе маркеров', e:'<b>AR на основе маркеров</b>: камера сканирует маркер (рисунок, QR-код) и показывает информацию или 3D-модель.'},
  {k:'gps', n:'позиционная (GPS)', e:'<b>Позиционная AR</b>: что показать, зависит от местоположения — данные GPS.'},
  {k:'proj', n:'на основе проекций', e:'<b>AR на основе проекций</b>: искусственный свет проецируется прямо на физические поверхности.'},
  {k:'sup', n:'на основе суперпозиции', e:'<b>AR на основе суперпозиции</b>: объекты распознаются в реальном времени, виртуальные предметы можно размещать и заменять.'},
];
const ARS9 = {
  async mark(g, sc){
    const cells = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1].map(b => h('span', {class:b ? 'b' : ''}));
    const mk = h('div', {class:'mk9'}, ...cells), box = h('div', {class:'box9'}, mk), ph = h('span', {style:'font-size:34px'}, '📱');
    sc.append(h('div', {style:'display:flex;justify-content:center;align-items:flex-end;gap:26px;min-height:120px'}, box, ph));
    await K.wait(400);
    await chipFly(g.root, ph, mk, '📷 скан', {color:'#0891b2', ms:520});
    K.pop(mk, 1.2); await K.wait(200);
    const m = h('span', {style:'position:absolute;bottom:72px;font-size:38px;filter:drop-shadow(0 0 6px #22d3ee)'}, '🦖'); box.append(m);
    await K.anim(m, [{transform:'scale(0) translateY(20px)', opacity:0}, {transform:'scale(1.2)', opacity:1, offset:.7}, {transform:'scale(1)'}], {duration:520});
    sc.append(h('div', {class:'cap9v', html:'Камера увидела <b>метку на коробке</b> — и над ней появился динозавр.'}));
  },
  async gps(g, sc){
    const map = h('div', {class:'map9'});
    [[0, 40, 100, 10], [0, 80, 100, 10], [30, 0, 9, 100], [70, 0, 9, 100]].forEach(([x, y, w, hh]) => { const s = h('span', {class:'str9'}); Object.assign(s.style, {left:x + '%', top:y + '%', width:w + '%', height:hh + '%'}); map.append(s); });
    const lm = h('span', {class:'pin9', style:'left:84%;top:34%;font-size:24px'}, '🏛️'), me = h('span', {class:'pin9', style:'left:8%;top:88%'}, '📍');
    map.append(lm, me); sc.append(map);
    await K.wait(400);
    const path = [[34, 88], [34, 46], [74, 46], [80, 44]];
    for (const [x, y] of path){ if (!sc.isConnected) return; await K.anim(me, [{left:me.style.left, top:me.style.top}, {left:x + '%', top:y + '%'}], {duration:420, easing:'ease-in-out'}); me.style.left = x + '%'; me.style.top = y + '%'; }
    const lb = h('span', {class:'lbl9', style:'left:70%;top:22%'}, '🏛️ Байтерек · 97 м'); map.append(lb); K.appear(lb);
    sc.append(h('div', {class:'cap9v', html:'Подсказка появилась, <b>когда человек пришёл на место</b> — по данным GPS.'}));
  },
  async proj(g, sc){
    const cone = h('span', {class:'cone'}), kbd = h('div', {class:'kb9v'}, ...Array.from({length:6}, () => h('span')));
    const tb = h('div', {class:'tbl9'}, h('span', {style:'position:absolute;left:50%;top:0;transform:translateX(-50%);font-size:26px'}, '📽️'), cone, h('span', {class:'ttop9'}), kbd);
    sc.append(tb);
    await K.wait(400); cone.classList.add('on'); await K.wait(500);
    kbd.style.opacity = '1'; await K.wait(400);
    const f = h('span', {style:'position:absolute;left:58%;bottom:4px;font-size:22px'}, '👆'); tb.append(f);
    await K.anim(f, [{transform:'translateY(20px)', opacity:0}, {transform:'none', opacity:1}], {duration:400});
    K.pop(kbd.children[3], 1.5);
    sc.append(h('div', {class:'cap9v', html:'Проектор <b>светит на стол</b>, и на нём появляется клавиатура, которой можно пользоваться.'}));
  },
  async sup(g, sc){
    const real = h('div', {class:'real'}), view = h('div', {class:'view9'}, real, h('span', {class:'rec'}, '● камера'));
    sc.append(view);
    const ch = O9('🪑', 50, 64); ch.style.fontSize = '44px';
    real.append(O9('🪟', 20, 30), O9('🪴', 86, 66), ch);
    await K.wait(500);
    const fr = h('span', {style:'position:absolute;left:36%;top:38%;width:28%;height:50%;border:2px solid #22d3ee;border-radius:6px'}), tg = h('span', {class:'tg9', style:'left:50%;top:26%'}, 'стул · 98%');
    real.append(fr, tg); K.appear(fr); await K.wait(650); if (!sc.isConnected) return;
    ch.classList.add('vv9'); ch.textContent = '🛋️'; K.pop(ch, 1.3); tg.textContent = 'заменено на диван';
    sc.append(h('div', {class:'cap9v', html:'Камера <b>распознала стул</b> в реальном времени и заменила его виртуальным диваном.'}));
  },
};
/* ---------- VR-шлемы ---------- */
const HMD9 = {desk:['🖥️', 'Настольный', 'подключается к ПК или консоли'], mob:['📱', 'Мобильный', 'держатель для смартфона'], auto:['🔋', 'Автономный', 'всё внутри шлема']};
const HDEV9 = [['desk', 'HTC Vive'], ['desk', 'Oculus Rift'], ['desk', 'PlayStation VR'], ['mob', 'Samsung Gear VR'], ['mob', 'Google Cardboard'], ['mob', 'YesVR'], ['auto', 'Oculus Go'], ['auto', 'HTC Vive Focus']];
/* ---------- история ---------- */
const HIST9 = [
  ['1901', '💡', 'Фрэнк Баум придумал электронный дисплей поверх реальной жизни'], ['1961', '🪖', 'Philco создала шлем Headsight для пилота'], ['1962', '🏍️', 'Мортон Хейлиг построил «Сенсораму»'],
  ['1967', '🗡️', 'Сазерленд создал «Дамоклов меч»'], ['1989', '🗣️', 'Джарон Ланье ввёл понятие «виртуальная реальность»'], ['1990', '✈️', 'Том Коделл ввёл понятие «дополненная реальность»'],
  ['2014', '👓', 'Вышли очки Google Glass'], ['2016', '🥽', 'Microsoft выпустила HoloLens'], ['2017', '🦺', 'Появился костюм Tesla Suit'],
];

ENT.game('vrar', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-vr', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false;
    st.cell = h('span'); st.pct = h('b', {}, '0%');
    g.stage.append(h('div', {class:'bat9'}, '🥽 Заряд шлема:', h('span', {class:'cel9'}, st.cell), st.pct));
    F = frame(g); st.go = F.go;
    const ar = shuffle(VRA9.filter(x => x.t === 'ar')), vr = shuffle(VRA9.filter(x => x.t === 'vr'));
    st.vq = shuffle([ar[0], vr[0], K.pick([ar[1], vr[1]])]); st.aq = shuffle(ART9.slice()); st.hq = shuffle(HDEV9.slice()); st.yq = shuffle(HIST9.slice());
    const plan = ['vrar', 'artype', 'hmd', 'history', 'vrar', 'artype', 'history', 'vrar'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({vrar, artype, hmd, history})[kind](next); },
      () => g.finish({say:'VR полностью погружает в искусственный мир, AR дополняет реальный мир виртуальными элементами. Виды AR: маркеры, позиционная (GPS), проекции, суперпозиция. VR-шлемы: настольные, мобильные, автономные. Термин VR — Джарон Ланье (1989), AR — Том Коделл (1990).'}));
  }
  function charge(ok){ if (!ok) return; const p = Math.round((g.done + 1) / 8 * 100); st.cell.style.width = p + '%'; st.pct.textContent = p + '%'; K.pop(st.pct, 1.3); }
  const scene = () => { const sc = h('div', {class:'scn9v'}); F.scene.append(sc); return sc; };
  function quiz(done, ask, list, right, play, e, hint){
    F.ask.textContent = ask;
    const box = choose(g, st, list, right, async ok => {
      charge(ok);
      await play; if (!g.alive()) return;
      F.note.innerHTML = e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say(hint);
  }
  function vrar(done){
    const Q = st.vq.pop(), right = Q.t === 'vr' ? '🥽 VR — виртуальная реальность' : '📱 AR — дополненная реальность';
    quiz(done, 'Что видит человек? Это VR или AR?', ['🥽 VR — виртуальная реальность', '📱 AR — дополненная реальность'], right, viewScene(g, scene(), Q),
      Q.t === 'vr' ? '<b>VR</b> (виртуальная реальность) полностью заменяет реальный мир искусственным — человек погружён в него целиком.' : '<b>AR</b> (дополненная реальность) добавляет виртуальные элементы к реальному миру.',
      'Остался ли виден настоящий мир?');
  }
  function artype(done){
    const A = st.aq.pop();
    quiz(done, 'Какой это вид AR-приложения?', shuffle(ART9.map(x => x.n)), A.n, ARS9[A.k](g, scene()), A.e,
      'Метка, место на карте, свет проектора или распознавание предметов?');
  }
  function hmd(done){
    const [k, nm] = st.hq.pop();
    F.ask.textContent = 'К какому типу относится этот VR-шлем? Нажмите на тип.';
    const dev = h('div', {class:'dev9'}, h('i', {}, '🥽'), nm);
    const Z = {}, zs = Object.entries(HMD9).map(([key, [i, b, s]]) => (Z[key] = h('div', {class:'zv9'}, h('i', {}, i), h('b', {}, b), h('small', {}, s))));
    F.scene.append(dev); F.area.append(h('div', {class:'zn9v'}, ...zs));
    tapPick(g, st, zs, Z[k], async (ok, z) => {
      z.classList.add(ok ? 'ok' : 'bad'); if (!ok){ Z[k].classList.add('ok'); K.shake(z); }
      charge(ok);
      await K.fly(dev, Z[k], g.root, {scale:.45, duration:560});
      dev.style.visibility = 'hidden';
      const it = h('span', {class:'it9'}, '🥽 ' + nm); Z[k].append(it); K.appear(it);
      const ic = Z[k].querySelector('i');
      if (k === 'desk') await chipFly(g.root, ic, it, '🔌 кабель', {color:'#0891b2', ms:500});
      else if (k === 'mob') await chipFly(g.root, ic, it, '📱 внутрь', {color:'#0891b2', ms:500});
      else await chipFly(g.root, ic, it, '🧠 процессор внутри', {color:'#0891b2', ms:500});
      F.note.innerHTML = '<b>Настольные</b> подключаются к ПК или консоли (HTC Vive, Oculus Rift, PlayStation VR). <b>Мобильные</b> — держатель для смартфона (Samsung Gear VR, Google Cardboard). <b>Автономные</b> всё обрабатывают сами (Oculus Go, HTC Vive Focus).';
      K.after(g, st, ok, 'Верно!', 'Правильный тип подсвечен зелёным.', done, 2400);
    });
    g.say('Нужен ли шлему компьютер или смартфон — или он работает сам?');
  }
  function history(done){
    const [y, ic, t] = st.yq.pop();
    F.ask.textContent = 'Когда это было? Нажмите на год на ленте времени.';
    const ev = h('div', {class:'ev9'}, h('i', {}, ic), t);
    const years = uniq([y, ...shuffle(HIST9.map(x => x[0]).filter(x => x !== y))]).slice(0, 4).sort();
    const P = years.map((yy, k) => { const p = h('div', {class:'yp9'}, h('b', {}, yy), h('i')); p.style.left = (12 + k * 25.3) + '%'; return p; });
    F.scene.append(ev, h('div', {class:'tl9'}, ...P));
    const right = P[years.indexOf(y)];
    tapPick(g, st, P, right, async (ok, p) => {
      p.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(p); }
      charge(ok);
      await K.fly(ev, right, g.root, {scale:.35, duration:600});
      ev.style.opacity = '.35'; K.pop(right, 1.3); K.burst(right, 8);
      F.note.innerHTML = `<b>${y}</b>: ${esc(t)}. Главное для ЕНТ: понятие VR ввёл <b>Джарон Ланье (1989)</b>, понятие AR — <b>Том Коделл (1990)</b>.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${y}.`, done, 2600);
    });
    g.say('История VR и AR — частый вопрос на ЕНТ.');
  }
  g.start();
}});

/* ===================== 9-6 Шлем-тренер: VR, AR и здоровье ===================== */
K.css('kg-vh-css', `
.kg-vh .clk9{display:block;width:150px;height:150px;margin:0 auto}
.kg-vh .clk9 .face{fill:var(--card);stroke:#94a3b8;stroke-width:3}
.kg-vh .clk9 .tk{stroke:#64748b;stroke-width:2.5;stroke-linecap:round}
.kg-vh .clk9 .arc{fill:rgba(124,58,237,.28)}
.kg-vh .clk9 .hh{stroke:var(--ink);stroke-width:5;stroke-linecap:round}
.kg-vh .clk9 .mh{stroke:#7c3aed;stroke-width:3.5;stroke-linecap:round}
.kg-vh .clk9 .pin{fill:var(--ink)}
.kg-vh .tm9{text-align:center;font:800 22px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;margin:2px 0 4px}
.kg-vh .pop9{width:fit-content;margin:4px auto 0;padding:3px 12px;border-radius:12px;background:#16a34a;color:#fff;font-weight:800}
.kg-vh .lim9{position:relative;display:flex;max-width:420px;height:40px;margin:8px auto 2px;border:2px solid #94a3b8;border-radius:10px;overflow:hidden;background:var(--card)}
.kg-vh .lim9 .fillv{position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(45deg,#a78bfa,#a78bfa 8px,#8b5cf6 8px,#8b5cf6 16px)}
.kg-vh .lim9 .left9{position:absolute;top:0;bottom:0;background:rgba(34,197,94,.35);box-shadow:inset 0 0 0 2px #16a34a}
.kg-vh .lim9 .hr9{position:relative;flex:1;border-right:2px dashed #94a3b8;font:700 12px Arial,Helvetica,sans-serif;color:var(--mut);display:flex;align-items:flex-end;justify-content:flex-end;padding:0 4px 2px}
.kg-vh .lim9 .hr9:last-child{border-right:0}
.kg-vh .limc{text-align:center;font-size:13.5px;color:var(--mut)}
.kg-vh .man9{display:block;width:90px;height:150px;margin:0 auto;transform-origin:50% 100%;overflow:visible}
.kg-vh .man9 .hd{fill:#fde68a;stroke:#b45309;stroke-width:2}
.kg-vh .man9 .vr{fill:#334155}
.kg-vh .man9 .bd{fill:#a78bfa}
.kg-vh .man9 .lg{stroke:#64748b;stroke-width:7;stroke-linecap:round}
.kg-vh .man9 .ey{fill:#7dd3fc}
.kg-vh .spin9{display:block;width:fit-content;margin:0 auto;font-size:28px;line-height:1;visibility:hidden}
.kg-vh .spin9.go{visibility:visible;animation:kg9spin 1s linear infinite}
@keyframes kg9spin{to{transform:rotate(360deg)}}
.kg-vh .bins9{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:460px;margin:10px auto 0}
.kg-vh .bins9>div{min-height:60px;padding:6px;border:2px dashed var(--line);border-radius:12px;text-align:center;font-size:13px}
.kg-vh .bins9>div>b{display:block;margin-bottom:4px}
.kg-vh .bins9 .it9{margin-top:4px;padding:3px 6px;border-radius:8px;background:var(--card);border:1px solid var(--line);font-size:12px;text-align:left}
.kg-vh .tl.cards .tile{justify-content:flex-start;padding:8px 6px}
.kg-vh .tl.cards .tile b{font-weight:600}
.kg-vh .split9{display:flex;justify-content:center;align-items:flex-end;gap:30px;margin:4px auto 6px}
.kg-vh .split9>div{text-align:center;font-size:13px;font-weight:700;transition:opacity .5s,transform .5s}
.kg-vh .split9 i{display:block;font-style:normal;font-size:44px;line-height:52px}
.kg-vh .tags9{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;min-height:28px;margin:4px auto 0;max-width:460px}
.kg-vh .tags9 span{padding:2px 10px;border-radius:10px;background:rgba(239,68,68,.15);border:1px solid #fca5a5;font-size:13px}
@container (max-width:520px){
  .kg-vh .tl.cards{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-vh .lim9{height:34px}
}
`);
const fmtT = t => `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`;
const fmtD = m => m >= 60 ? `${Math.floor(m / 60)} ч${m % 60 ? ' ' + m % 60 + ' мин' : ''}` : `${m} мин`;
function clock9(){
  const svg = K.s('svg', {class:'clk9', viewBox:'0 0 120 120'});
  svg.append(K.s('circle', {cx:60, cy:60, r:56, class:'face'}));
  const arc = K.s('path', {class:'arc', d:''});
  svg.append(arc);
  for (let i = 0; i < 12; i++){ const a = i * Math.PI / 6; svg.append(K.s('line', {x1:60 + 45 * Math.sin(a), y1:60 - 45 * Math.cos(a), x2:60 + 51 * Math.sin(a), y2:60 - 51 * Math.cos(a), class:'tk'})); }
  const hh = K.s('line', {x1:60, y1:60, x2:60, y2:32, class:'hh'}), mh = K.s('line', {x1:60, y1:60, x2:60, y2:17, class:'mh'});
  svg.append(hh, mh, K.s('circle', {cx:60, cy:60, r:4, class:'pin'}));
  const set = t => { mh.setAttribute('transform', `rotate(${(t % 60) * 6} 60 60)`); hh.setAttribute('transform', `rotate(${(t / 60 % 12) * 30} 60 60)`); };
  const sector = (t0, t1) => {
    const P = m => { const a = m * 6 * Math.PI / 180; return `${60 + 50 * Math.sin(a)},${60 - 50 * Math.cos(a)}`; };
    arc.setAttribute('d', t1 > t0 ? `M60,60 L${P(t0)} A50,50 0 ${t1 - t0 > 30 ? 1 : 0} 1 ${P(t1)} Z` : '');
  };
  return {svg, set, sector};
}
function man9(){
  return K.s('svg', {class:'man9', viewBox:'0 0 80 140'},
    K.s('line', {x1:30, y1:96, x2:27, y2:134, class:'lg'}), K.s('line', {x1:50, y1:96, x2:53, y2:134, class:'lg'}),
    K.s('line', {x1:27, y1:60, x2:10, y2:88, class:'lg'}), K.s('line', {x1:53, y1:60, x2:70, y2:88, class:'lg'}),
    K.s('rect', {x:24, y:50, width:32, height:50, rx:11, class:'bd'}),
    K.s('circle', {cx:40, cy:28, r:20, class:'hd'}),
    K.s('rect', {x:19, y:20, width:42, height:15, rx:6, class:'vr'}),
    K.s('circle', {cx:31, cy:27.5, r:3.5, class:'ey'}), K.s('circle', {cx:49, cy:27.5, r:3.5, class:'ey'}));
}
const VRWHO = [['Аскар', ''], ['Дана', 'а'], ['Ерлан', ''], ['Айгерим', 'а'], ['Нурлан', ''], ['Аружан', 'а']];
const VRSIGN = [[1, '🌙', 'Не может остановиться и играет до глубокой ночи'], [1, '🤫', 'Скрывает от родителей, сколько играл'], [1, '📚', 'Из-за игр не сделаны уроки, болит голова'],
  [1, '😠', 'Злится, когда просят снять шлем'], [1, '😶', 'Реальная жизнь кажется ему скучной и ненужной'], [0, '⏱️', 'Делает перерыв каждые 30 минут'],
  [0, '🎮', 'Играет 20 минут в выходные'], [0, '🩺', 'Учится в VR-тренажёре на хирурга'], [0, '🍽️', 'Сам заканчивает игру к ужину'], [0, '⚽', 'Гуляет с друзьями чаще, чем играет']];
const VRPEOPLE = [{k:'preg', i:'🤰', b:'Беременная женщина', ok:1}, {k:'old', i:'👵', b:'Пожилой человек', ok:1}, {k:'heart', i:'🫀', b:'Человек с болезнью сердца', ok:1},
  {k:'dev', i:'👨‍💻', b:'Программист'}, {k:'arch', i:'👷', b:'Архитектор'}, {k:'stud', i:'🧑‍🎓', b:'Школьник на уроке информатики'}];
const VREFF = ['агрессия', 'бессонница', 'низкая самооценка', 'апатия к реальной жизни', 'неврозы'];
const VRNOT = ['улучшение зрения', 'рост физической силы', 'высокая самооценка', 'больше сострадания'];

ENT.game('vrhealth', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-vh', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.who = shuffle(VRWHO.slice()); st.tk = shuffle(['brk', 'left']); st.bk = shuffle(['tap', 'eye']); st.sg = shuffle(VRSIGN.slice());
    const plan = ['timer', 'body', 'sign', 'who', 'timer', 'effect', 'body', 'sign'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({timer, body, sign, who, effect})[kind](next); },
      () => g.finish({say:'VR-шлем — не больше 3 часов в день и перерыв каждые полчаса. Главная опасность — вестибулярный аппарат (укачивание, потеря ориентации), зрению вред минимальный. Признаки виртуальной зависимости: не может контролировать время, скрывает его, страдают дела и здоровье. Беременным, пожилым и людям с больным сердцем от VR лучше воздержаться.'}));
  }
  /* ---------- часы: перерыв каждые 30 минут и 3 часа в день ---------- */
  function timer(done){
    const kind = st.tk.pop(), [who, a] = st.who.pop();
    if (kind === 'brk'){
      const t0 = K.rint(14, 19) * 60 + K.pick([0, 10, 15, 20, 25, 35, 40, 45]), r = fmtT(t0 + 30);
      F.ask.innerHTML = `${who} надел${a} VR-шлем в <b>${fmtT(t0)}</b>. Когда нужен первый перерыв?`;
      const C = clock9(); C.set(t0);
      const tm = h('div', {class:'tm9'}, fmtT(t0)), pop = h('div', {class:'pop9'}, '☕ перерыв!'); pop.style.visibility = 'hidden';
      F.scene.append(C.svg, tm, pop);
      const box = choose(g, st, fill4(r, [fmtT(t0 + 60), fmtT(t0 + 180), fmtT(t0 + 10), fmtT(t0 + 15)]), r, async ok => {
        for (let t = t0; t <= t0 + 30; t++){ C.set(t); C.sector(t0 % 60, t0 % 60 + (t - t0)); tm.textContent = fmtT(t); await K.wait(28); }
        pop.style.visibility = ''; K.pop(pop); K.burst(pop, 8);
        F.note.innerHTML = 'Перерыв нужен <b>каждые полчаса</b>, а всего в VR-шлеме — <b>не больше 3 часов в день</b>.';
        K.after(g, st, ok, 'Верно!', `Правильно: ${r}.`, done, 2300);
      });
      F.area.append(box);
    } else {
      const used = K.pick([50, 70, 90, 100, 120, 135, 150, 160]), left = 180 - used;
      F.ask.innerHTML = `Сегодня ${who} уже ${a ? 'провела' : 'провёл'} в VR <b>${fmtD(used)}</b>. Сколько ещё можно по рекомендации врачей?`;
      const L = h('div', {class:'lim9'}, h('div', {class:'hr9'}, '1 ч'), h('div', {class:'hr9'}, '2 ч'), h('div', {class:'hr9'}, '3 ч')), fill = h('div', {class:'fillv'});
      L.prepend(fill); F.scene.append(L, h('div', {class:'limc'}, 'дневной лимит VR'));
      const r = fmtD(left);
      const box = choose(g, st, fill4(r, [fmtD(used), fmtD(left + 60), fmtD(180), fmtD(Math.abs(left - 30) || 15)]), r, async ok => {
        await K.anim(fill, [{width:'0%'}, {width:used / 180 * 100 + '%'}], {duration:900, easing:'ease-out', fill:'forwards'});
        const lf = h('div', {class:'left9'}); lf.style.left = used / 180 * 100 + '%'; lf.style.width = left / 180 * 100 + '%'; L.append(lf); K.appear(lf);
        F.note.innerHTML = `Рекомендация — <b>не больше 3 часов в день</b>: 3 ч − ${fmtD(used)} = <b>${r}</b>. И перерыв каждые полчаса!`;
        K.after(g, st, ok, 'Верно!', `Правильно: ${r}.`, done, 2300);
      });
      F.area.append(box);
    }
    g.say('Запомните два числа: перерыв каждые 30 минут и не больше 3 часов в день.');
  }
  /* ---------- что страдает от VR-очков ---------- */
  function body(done){
    const kind = st.bk.pop(), M = man9(), spin = h('div', {class:'spin9'}, '🌀');
    F.scene.append(spin, M);
    if (kind === 'tap'){
      F.ask.textContent = 'Что главная опасность VR-очков для здоровья? Нажмите.';
      const T = tiles([{k:'eye', i:'👁️', b:'Зрение'}, {k:'vest', i:'👂', b:'Вестибулярный аппарат'}, {k:'heart', i:'🫀', b:'Сердце'}, {k:'skin', i:'🖐️', b:'Кожа рук'}], 't4');
      F.scene.append(T.el); T.el.style.marginTop = '8px';
      tapPick(g, st, Object.values(T.T), T.T.vest, async (ok, el) => {
        el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T.vest.classList.add('ok'); K.shake(el); }
        spin.classList.add('go');
        await K.anim(M, [{transform:'none'}, {transform:'rotate(-10deg)'}, {transform:'rotate(9deg)'}, {transform:'rotate(-7deg)'}, {transform:'rotate(5deg)'}, {transform:'none'}], {duration:1600, easing:'ease-in-out'});
        F.note.innerHTML = 'Главная опасность — <b>вестибулярный аппарат</b>: человек теряет ориентацию в пространстве, его укачивает («морская болезнь»). Зрению вред минимальный.';
        K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2300);
      });
    } else {
      F.ask.textContent = 'Как VR-очки влияют на зрение?';
      const r = 'почти не вредят: глаза устают даже меньше, чем от монитора';
      const box = choose(g, st, shuffle([r, 'сильно портят зрение за один день', 'улучшают зрение', 'вредят так же, как яркое солнце']), r, async ok => {
        const eyes = [...M.querySelectorAll('.ey')];
        for (const dx of [-5, 5, -5, 0]){ eyes.forEach(e => K.anim(e, [{transform:'none'}, {transform:`translateX(${dx}px)`}], {duration:300, fill:'forwards'})); await K.wait(330); }
        F.note.innerHTML = 'В VR взгляд <b>не фиксирован в одной точке</b> — глаза двигаются, поэтому устают даже меньше, чем от монитора. Главный риск — укачивание.';
        K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2300);
      });
      F.area.append(box);
    }
    g.say('VR обманывает глаза и вестибулярный аппарат по-разному.');
  }
  /* ---------- признаки зависимости ---------- */
  function sign(done){
    const yes = st.sg.filter(x => x[0]).slice(0, 3), no = st.sg.filter(x => !x[0]).slice(0, 3);
    st.sg = st.sg.filter(x => !yes.includes(x) && !no.includes(x)).concat(yes, no);
    const items = shuffle([...yes, ...no]);
    F.ask.innerHTML = 'Отметьте <b>признаки</b> виртуальной зависимости и нажмите «Проверить».';
    const T = tiles(items.map((x, i) => ({k:'s' + i, i:x[1], b:x[2]})), 'cards');
    const B = {y:h('div', {}, h('b', {}, '🚩 тревожные признаки')), n:h('div', {}, h('b', {}, '✅ это нормально'))};
    F.scene.append(T.el);
    const good = items.map((x, i) => x[0] ? T.T['s' + i] : null).filter(Boolean);
    multiPick(g, st, F, Object.values(T.T), good, async ok => {
      await K.wait(400);
      F.scene.append(h('div', {class:'bins9'}, B.y, B.n));
      for (let i = 0; i < items.length; i++){
        const t = T.T['s' + i], dst = items[i][0] ? B.y : B.n, it = h('div', {class:'it9'}, `${items[i][1]} ${items[i][2]}`);
        await chipFly(g.root, t, dst, items[i][1], {ms:420, pop:false}); dst.append(it); K.appear(it);
      }
      F.note.innerHTML = 'Признаки зависимости: человек <b>не контролирует время</b> в игре, <b>скрывает</b> его, страдают дела, сон и здоровье.';
      K.after(g, st, ok, 'Верно!', 'Зелёным отмечены признаки зависимости.', done, 2400);
    });
    g.say('Перерывы и игра для учёбы — это нормально. Тревожно, когда игра управляет человеком.');
  }
  /* ---------- кому VR не рекомендуют ---------- */
  function who(done){
    F.ask.innerHTML = 'Кому лучше <b>воздержаться</b> от VR? Отметьте всех и нажмите «Проверить».';
    const T = tiles(shuffle(VRPEOPLE.slice()));
    F.scene.append(T.el);
    const good = VRPEOPLE.filter(x => x.ok).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, async ok => {
      for (const x of VRPEOPLE){ const t = T.T[x.k]; t.append(h('span', {class:'mk' + (x.ok ? ' r' : '')}, x.ok ? '🚫 VR' : '✅ можно')); K.pop(t); await K.wait(150); }
      F.note.innerHTML = 'От VR стоит воздержаться <b>беременным</b>, <b>пожилым людям</b> и людям с <b>сердечно-сосудистыми заболеваниями</b>. Влияние на психику индивидуально.';
      K.after(g, st, ok, 'Верно!', 'Зелёным отмечены те, кому VR не рекомендуют.', done, 2400);
    });
    g.say('Подумайте, кому нагрузка на сердце и вестибулярный аппарат опасна.');
  }
  /* ---------- «я — реальное» и «я — виртуальное» ---------- */
  function effect(done){
    const r = K.pick(VREFF);
    F.ask.textContent = 'Что может стать последствием виртуальной зависимости?';
    const real = h('div', {}, h('i', {}, '🧍'), 'я — реальное'), virt = h('div', {}, h('i', {}, '🥽'), 'я — виртуальное'), tags = h('div', {class:'tags9'});
    F.scene.append(h('div', {class:'split9'}, real, virt), tags);
    const box = choose(g, st, shuffle([r, ...K.sample(VRNOT, 3)]), r, async ok => {
      real.style.opacity = '.35'; real.style.transform = 'scale(.85)'; virt.style.transform = 'scale(1.15)';
      for (const t of shuffle(VREFF.slice())){ const s = h('span', {}, t); tags.append(s); K.appear(s); await K.wait(180); }
      F.note.innerHTML = 'При зависимости личность делится на «я — реальное» и «я — виртуальное». Последствия: <b>агрессия, бессонница, низкая самооценка, апатия к реальной жизни</b>, неврозы, проблемы со здоровьем.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${r}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Когда виртуальный мир важнее реального, страдает настроение и здоровье.');
  }
  g.start();
}});

/* ===================== 9-7 Фабрика данных: Big Data, облака, современные технологии ===================== */
K.css('kg-bd-css', `
.kg-bd .strm{position:relative;max-width:520px;height:112px;margin:0 auto 4px;border-radius:14px;background:linear-gradient(90deg,#0f172a,#1e293b);overflow:hidden}
.kg-bd .strm .pt{position:absolute;left:0;top:0;font-size:22px;line-height:1;pointer-events:none;will-change:transform}
.kg-bd .strm .srv{position:absolute;right:10px;top:14px;width:62px;text-align:center;color:#e2e8f0;font:700 11px Arial,Helvetica,sans-serif;z-index:2}
.kg-bd .strm .srv i{display:block;font-style:normal;font-size:34px;line-height:40px}
.kg-bd .strm .pile{position:absolute;right:0;bottom:0;width:84px;height:0;background:linear-gradient(0deg,rgba(167,139,250,.7),rgba(167,139,250,.2));transition:height .3s}
.kg-bd .cnt9{text-align:center;font:800 15px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:22px}
.kg-bd .v3p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:460px;margin:8px auto 0}
.kg-bd .v3p>div{padding:6px 4px;border:2px solid var(--line);border-radius:12px;text-align:center;font-size:12.5px;opacity:.5;transition:opacity .3s,border-color .3s,background .3s,transform .3s}
.kg-bd .v3p>div i{display:block;font-style:normal;font-size:24px}
.kg-bd .v3p>div b{display:block;font-size:13.5px}
.kg-bd .v3p>div.on{opacity:1;border-color:#16a34a;background:rgba(34,197,94,.14);transform:scale(1.05)}
.kg-bd .pv9{position:relative;max-width:420px;min-height:120px;margin:8px auto 0;padding:10px;border:2px dashed var(--line);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden}
.kg-bd .pv9 .emp{color:var(--mut);font-size:13px}
.kg-bd .row9{display:flex;justify-content:center;align-items:center;gap:18px;font-size:34px;line-height:1}
.kg-bd .row9 span{display:inline-block}
.kg-bd .face9{position:relative;font-size:64px;line-height:1;padding:4px 10px;border-radius:14px;border:3px solid transparent;transition:border-color .3s}
.kg-bd .face9.ok{border-color:#16a34a}
.kg-bd .face9 .scan{position:absolute;left:0;right:0;top:0;height:3px;background:#22d3ee;box-shadow:0 0 10px #22d3ee}
.kg-bd .prm9{padding:3px 10px;border:1px solid #94a3b8;border-radius:8px;background:#fff;color:#111;font:13px "JetBrains Mono",ui-monospace,monospace;min-width:150px;min-height:22px}
.kg-bd .img9{font-size:46px;line-height:1;padding:8px 14px;border-radius:12px;background:linear-gradient(135deg,#1e1b4b,#4c1d95)}
.kg-bd .road9{position:relative;width:100%;max-width:300px;height:70px;border-radius:10px;background:#475569;overflow:hidden}
.kg-bd .road9::after{content:"";position:absolute;left:0;right:0;top:34px;border-top:3px dashed #e2e8f0}
.kg-bd .road9 span{position:absolute;font-size:28px;line-height:1}
.kg-bd .twin9{display:flex;justify-content:center;gap:24px;text-align:center;font-size:12.5px;font-weight:700}
.kg-bd .twin9 i{display:block;font-style:normal;font-size:44px;line-height:52px}
.kg-bd .twin9 .cp i{opacity:.55;filter:grayscale(1);outline:2px dashed #7c3aed;outline-offset:4px;border-radius:8px}
.kg-bd .prt9{display:flex;flex-direction:column-reverse;align-items:center;gap:2px;height:84px;justify-content:flex-start}
.kg-bd .prt9 div{height:10px;border-radius:3px;background:#a78bfa}
.kg-bd .noz{font-size:22px;line-height:1}
.kg-bd .sync9{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:420px;margin:0 auto;text-align:center}
.kg-bd .sync9 .cl9{grid-column:1/4;font-size:44px;line-height:1}
.kg-bd .sync9 .dv9{padding:6px 2px;border:2px solid var(--line);border-radius:12px;font-size:12px;transition:border-color .3s,background .3s}
.kg-bd .sync9 .dv9 i{display:block;font-style:normal;font-size:28px;line-height:34px}
.kg-bd .sync9 .dv9.on{border-color:#16a34a;background:rgba(34,197,94,.14)}
.kg-bd .tile.fall{transition:transform .6s ease-in,opacity .6s;transform:translateY(40px) rotate(14deg);opacity:0}
@container (max-width:520px){
  .kg-bd .strm{height:100px}
  .kg-bd .strm .srv{width:54px;right:6px}
  .kg-bd .v3p>div{font-size:11px}
  .kg-bd .v3p>div b{font-size:12px}
}
`);
const V3 = {
  vol:{n:'Volume — объём', i:'📦', t:'объём', q:'Каждый день в соцсети загружают миллиарды фотографий.', p:['📷'], rate:150, ms:2300, cnt:k => `хранится: ${(1.2 + k * 0.07).toFixed(1)} ПБ`},
  vel:{n:'Velocity — скорость', i:'⚡', t:'скорость', q:'Банк получает тысячи платежей каждую секунду, и каждый нужно проверить сразу.', p:['💳'], rate:45, ms:750, cnt:k => `платежей в секунду: ${9000 + k * 37}`},
  var:{n:'Variety — разнообразие', i:'🧩', t:'разнообразие', q:'Смартфон отправляет текст, фото, видео, координаты GPS и данные датчиков.', p:['📝', '📷', '🎬', '📍', '🌡️', '🎵', '💬'], rate:170, ms:2000, cnt:() => 'типов данных: 7'},
};
const TECH7 = {cloud:['☁️', 'Облачные вычисления'], vision:['👁️', 'Компьютерное зрение'], gen:['🎨', 'Генеративный ИИ'], auto:['🚗', 'Беспилотный транспорт'], twin:['🏭', 'Цифровой двойник'], print:['🖨️', '3D-печать']};
const TECHQ7 = [
  ['cloud', 'Фото с телефона хранятся на удалённых серверах, и их можно открыть с любого устройства.'], ['cloud', 'Ученики вместе редактируют один документ через Интернет.'],
  ['vision', 'Телефон узнаёт владельца по лицу (Face ID).'], ['vision', 'Камера на парковке сама распознаёт номера машин.'],
  ['gen', 'Программа рисует картинку по описанию «кот в космосе».'], ['gen', 'Чат-бот сам пишет текст и отвечает на вопросы.'],
  ['auto', 'Дрон сам доставляет посылку и облетает препятствия.'], ['auto', 'Автомобиль едет без водителя по данным своих датчиков.'],
  ['twin', 'Инженеры испытывают виртуальную копию завода, прежде чем менять настоящий.'], ['twin', 'Виртуальная копия города показывает, где появятся пробки.'],
  ['print', 'Деталь для робота создают слой за слоем по цифровой модели.'], ['print', 'Протез руки изготовили по 3D-модели слой за слоем.'],
];
const TECHE7 = {cloud:'<b>Облачные вычисления</b> — хранение и обработка данных на удалённых серверах через Интернет (Google Drive, iCloud).',
  vision:'<b>Компьютерное зрение</b> — распознавание объектов на изображениях: лица, номера машин.', gen:'<b>Генеративный ИИ</b> и чат-боты создают текст, картинки и код и ведут диалог.',
  auto:'<b>Беспилотный транспорт</b> — машины и дроны, которыми управляет ИИ по данным датчиков.', twin:'<b>Цифровой двойник</b> — виртуальная копия реального объекта для моделирования.',
  print:'<b>3D-печать</b> — послойное создание физического объекта по цифровой модели.'};
/* мини-сцены для технологий */
const PV7T = {
  async cloud(box, root){
    const a = h('span', {}, '💻'), c = h('span', {}, '☁️'), b = h('span', {}, '📱');
    box.append(h('div', {class:'row9'}, a, c, b));
    await chipFly(root, a, c, '📄 фото', {ms:500}); await chipFly(root, c, b, '📄 фото', {ms:500});
  },
  async vision(box){
    const sc = h('div', {class:'scan'}), f = h('div', {class:'face9'}, '🙂', sc);
    box.append(f);
    await K.anim(sc, [{transform:'translateY(0)'}, {transform:'translateY(66px)'}, {transform:'translateY(0)'}], {duration:1100, easing:'ease-in-out'});
    sc.remove(); f.classList.add('ok'); box.append(h('b', {}, '✓ лицо распознано'));
  },
  async gen(box){
    const pr = h('div', {class:'prm9'}), img = h('div', {class:'img9'}, '🐱🚀');
    box.append(pr); for (const c of 'кот в космосе'){ pr.textContent += c; await K.wait(45); }
    img.style.opacity = 0; box.append(img);
    await K.anim(img, [{filter:'blur(10px)', opacity:.2}, {filter:'blur(0)', opacity:1}], {duration:900, fill:'forwards'});
  },
  async auto(box){
    const road = h('div', {class:'road9'}), car = h('span', {}, '🚗'), cone = h('span', {}, '🚧');
    cone.style.left = '50%'; cone.style.top = '36px'; car.style.top = '36px'; car.style.left = '4px';
    road.append(cone, car); box.append(road);
    const W = road.clientWidth - 40;
    await K.anim(car, [{transform:'translate(0,0)'}, {transform:`translate(${W * .35}px,0)`, offset:.35}, {transform:`translate(${W * .45}px,-30px)`, offset:.48}, {transform:`translate(${W * .62}px,-30px)`, offset:.68}, {transform:`translate(${W * .72}px,0)`, offset:.8}, {transform:`translate(${W}px,0)`}], {duration:1800, easing:'linear', fill:'forwards'});
  },
  async twin(box){
    const real = h('div', {}, h('i', {}, '🏭'), 'настоящий завод'), copy = h('div', {class:'cp'}, h('i', {}, '🏭'), 'цифровой двойник');
    box.append(h('div', {class:'twin9'}, real, copy));
    await K.wait(300); const gear = h('span', {}, ' ⚙️'); copy.querySelector('i').append(gear); K.pop(copy);
    await K.wait(700); real.querySelector('i').append(h('span', {}, ' ⚙️')); K.pop(real);
    box.append(h('small', {}, 'сначала проверили на копии, потом — на заводе'));
  },
  async print(box){
    const noz = h('div', {class:'noz'}, '🔻'), stack = h('div', {class:'prt9'});
    box.append(noz, stack);
    for (const w of [120, 104, 88, 72, 56, 40, 24]){
      const l = h('div'); l.style.width = w + 'px'; stack.append(l); K.appear(l);
      K.anim(noz, [{transform:`translateX(${-w / 2}px)`}, {transform:`translateX(${w / 2}px)`}], {duration:180, direction:'alternate'});
      await K.wait(200);
    }
  },
};

ENT.game('bigdata', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-bd', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.vq = shuffle(Object.keys(V3)); st.tq = shuffle(TECHQ7.slice());
    const plan = ['v3', 'tech', 'cloud', 'v3', 'odd', 'tech', 'mean', 'v3'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({v3, tech, cloud, odd, mean})[kind](next); },
      () => g.finish({say:'Большие данные — огромные, быстро поступающие и разнообразные данные: 3V = Volume (объём), Velocity (скорость), Variety (разнообразие). Облачные вычисления хранят и обрабатывают данные на удалённых серверах. Ещё: компьютерное зрение, генеративный ИИ, беспилотный транспорт, цифровой двойник, 3D-печать.'}));
  }
  function v3panel(on, hide){
    const p = h('div', {class:'v3p'}, ...Object.entries(V3).map(([k, v]) => h('div', {'data-k':k}, h('i', {}, v.i), h('b', {}, v.n.split(' — ')[0]), h('span', {class:'vt'}, hide ? '?' : v.t))));
    if (on) K.wait(50).then(() => { const x = p.querySelector(`[data-k="${on}"]`); x.classList.add('on'); K.pop(x); });
    return p;
  }
  /* ---------- поток данных: объём, скорость или разнообразие ---------- */
  async function stream(box, V, cnt){
    let k = 0;
    const pile = box.querySelector('.pile');
    while (box.isConnected && g.alive()){
      const p = h('span', {class:'pt'}, K.pick(V.p)), y = K.rint(8, box.clientHeight - 34);
      if (V === V3.var) p.style.fontSize = K.pick([18, 22, 28]) + 'px';
      box.append(p);
      K.anim(p, [{transform:`translate(-30px,${y}px)`}, {transform:`translate(${box.clientWidth - 70}px,${y}px)`}], {duration:V.ms, easing:'linear'}).then(() => p.remove(), () => p.remove());
      k++; if (k % 3 === 0){ cnt.textContent = V.cnt(k); if (pile && V === V3.vol) pile.style.height = Math.min(100, k * 0.8) + '%'; }
      await K.wait(V.rate);
    }
  }
  function v3(done){
    const key = st.vq.pop(), V = V3[key];
    F.ask.textContent = 'Какая характеристика больших данных здесь главная?';
    const box = h('div', {class:'strm'}, h('div', {class:'pile'}), h('div', {class:'srv'}, h('i', {}, '🗄️'), 'дата-центр')), cnt = h('div', {class:'cnt9'});
    F.scene.append(h('div', {class:'exm'}, V.q), box, cnt);
    stream(box, V, cnt);
    const right = V.n;
    const opts = choose(g, st, shuffle([...Object.values(V3).map(x => x.n), 'Virtual — виртуальность']), right, ok => {
      F.scene.append(v3panel(key));
      F.note.innerHTML = 'Большие данные описывают тремя V: <b>Volume</b> — огромный объём, <b>Velocity</b> — высокая скорость поступления, <b>Variety</b> — разнообразие видов данных.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(opts);
    g.say('Смотрите на поток: что в нём необычного — количество, скорость или разные виды данных?');
  }
  /* ---------- какая технология ---------- */
  function tech(done){
    const [k, q] = st.tq.pop();
    st.tq = st.tq.filter(x => x[0] !== k);
    F.ask.textContent = 'Какая это технология? Нажмите на неё.';
    const T = tiles(Object.entries(TECH7).map(([key, [i, b]]) => ({k:key, i, b})));
    const pv = h('div', {class:'pv9'}, h('span', {class:'emp'}, 'здесь появится пример'));
    F.scene.append(h('div', {class:'exm'}, q), T.el, pv);
    tapPick(g, st, Object.values(T.T), T.T[k], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T[k].classList.add('ok'); K.shake(el); }
      pv.replaceChildren(); await PV7T[k](pv, g.root);
      F.note.innerHTML = TECHE7[k];
      K.after(g, st, ok, 'Верно!', 'Правильная технология подсвечена зелёным.', done, 2400);
    });
    g.say('Подумайте, что здесь делает компьютер: хранит, видит, создаёт, управляет, моделирует или печатает.');
  }
  /* ---------- облако: синхронизация ---------- */
  function cloud(done){
    const Q = K.pick([
      {q:'Где хранятся файлы в облачном хранилище (Google Drive, iCloud)?', r:'на удалённых серверах в Интернете', o:['только в памяти телефона', 'на флешке в кармане', 'в ПЗУ компьютера']},
      {q:'Что нужно, чтобы открыть файл из облака на другом устройстве?', r:'Интернет и вход в свой аккаунт', o:['тот же самый компьютер', 'флешка с этим файлом', 'кабель USB']},
    ]);
    F.ask.textContent = Q.q;
    const cl = h('div', {class:'cl9'}, '☁️'), D = [['💻', 'ноутбук'], ['📱', 'телефон'], ['🖥️', 'школьный ПК']].map(([i, t]) => h('div', {class:'dv9'}, h('i', {}, i), t));
    F.scene.append(h('div', {class:'sync9'}, cl, ...D));
    const box = choose(g, st, shuffle([Q.r, ...Q.o]), Q.r, async ok => {
      D[0].classList.add('on'); D[0].append(h('div', {}, '✏️ реферат.docx'));
      await chipFly(g.root, D[0], cl, '📄 реферат', {ms:520});
      for (const d of D.slice(1)){ await chipFly(g.root, cl, d, '📄 реферат', {ms:460, pop:false}); d.classList.add('on'); d.append(h('div', {}, '✓ реферат.docx')); K.pop(d); }
      F.note.innerHTML = '<b>Облачные технологии</b>: файл хранится на удалённых серверах, а открыть его можно с любого устройства — нужен только Интернет и свой аккаунт.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2400);
    });
    F.area.append(box);
    g.say('Облако — это чужие мощные компьютеры, к которым вы подключаетесь через Интернет.');
  }
  /* ---------- лишняя V ---------- */
  function odd(done){
    F.ask.innerHTML = 'Что <b>не</b> входит в «3V» больших данных? Нажмите.';
    const T = tiles([{k:'vol', i:'📦', b:'Volume'}, {k:'vir', i:'🕶️', b:'Virtual'}, {k:'vel', i:'⚡', b:'Velocity'}, {k:'var', i:'🧩', b:'Variety'}], 't4');
    F.scene.append(T.el);
    tapPick(g, st, Object.values(T.T), T.T.vir, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T.vir.classList.add('ok'); K.shake(el); }
      await K.wait(400); T.T.vir.classList.add('fall');
      await K.wait(500);
      for (const k of ['vol', 'vel', 'var']){ const t = T.T[k]; t.append(h('small', {}, V3[k].t)); t.classList.add('ok'); K.pop(t); await K.wait(250); }
      F.note.innerHTML = '3V: <b>Volume</b> — объём, <b>Velocity</b> — скорость, <b>Variety</b> — разнообразие. «Virtual» сюда не входит.';
      K.after(g, st, ok, 'Верно!', 'Лишнее слово — Virtual.', done, 2300);
    });
    g.say('Три V — это три свойства самих данных.');
  }
  /* ---------- что означает V ---------- */
  function mean(done){
    const key = K.pick(Object.keys(V3)), w = V3[key].n.split(' — ')[0];
    F.ask.innerHTML = `Что означает <b>${w}</b> в «3V» больших данных?`;
    F.scene.append(v3panel(null, true));
    const right = V3[key].t;
    const box = choose(g, st, shuffle(['объём', 'скорость', 'разнообразие', 'виртуальность']), right, ok => {
      F.scene.querySelectorAll('.v3p [data-k]').forEach(d => { d.querySelector('.vt').textContent = V3[d.dataset.k].t; });
      const x = F.scene.querySelector(`.v3p [data-k="${key}"]`); x.classList.add('on'); K.pop(x);
      F.note.innerHTML = `<b>${w}</b> — ${right}. Все три: Volume — объём, Velocity — скорость, Variety — разнообразие.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2200);
    });
    F.area.append(box);
    g.say('Подсказка: переведите слово с английского.');
  }
  g.start();
}});

/* ===================== 9-2 Нейрон-ученик: взвешенная сумма, активация, слои, задачи сетей ===================== */
K.css('kg-nr-css', `
.kg-nr svg *{transform-box:fill-box;transform-origin:center}
.kg-nr .nr9{width:400px;max-width:100%;display:block;margin:0 auto 6px;overflow:visible}
.kg-nr .nr9 text{font-family:Arial,Helvetica,sans-serif;font-weight:800;text-anchor:middle;fill:var(--ink)}
.kg-nr .nr9 .xin circle{fill:var(--card);stroke:var(--ink);stroke-width:2;transition:fill .25s}
.kg-nr .nr9 .xin.on circle{fill:#7c3aed}
.kg-nr .nr9 .xin.on text{fill:#fff}
.kg-nr .nr9 .syn{stroke-linecap:round;transition:stroke-width .25s,opacity .25s}
.kg-nr .nr9 .wl rect{fill:var(--card);stroke:var(--line);stroke-width:1.5}
.kg-nr .nr9 .wl text{font-size:14.5px}
.kg-nr .nr9 .bd{fill:var(--card);stroke:var(--ink);stroke-width:2.5}
.kg-nr .nr9 .lvl{fill:rgba(124,58,237,.32)}
.kg-nr .nr9 .thl{stroke:#f59e0b;stroke-width:2.5;stroke-dasharray:5 4}
.kg-nr .nr9 .tht{font-size:14px;fill:#d97706;text-anchor:start}
.kg-nr .nr9 .sg{font-size:20px}
.kg-nr .nr9 .nt{font-size:15px}
.kg-nr .nr9 .act rect{fill:rgba(245,158,11,.16);stroke:#f59e0b;stroke-width:2}
.kg-nr .nr9 .act text{font-size:17px}
.kg-nr .nr9 .ol{stroke:var(--line);stroke-width:4;stroke-linecap:round;transition:stroke .25s}
.kg-nr .nr9 .ol.on{stroke:#f59e0b}
.kg-nr .nr9 .lamp{fill:var(--bg);stroke:var(--ink);stroke-width:2;transition:fill .25s}
.kg-nr .nr9 .lamp.on{fill:#fde047;filter:drop-shadow(0 0 8px #facc15)}
.kg-nr .nr9 .dot{fill:#a855f7}
.kg-nr .nr9 .dot.neg{fill:#ef4444}
.kg-nr .nr9 .mul{font-size:14px;fill:#7c3aed}
.kg-nr .nr9 [data-tap]{cursor:pointer}
.kg-nr .nr9 .pt.ok rect,.kg-nr .nr9 .pt.ok circle{stroke:#16a34a;stroke-width:3}
.kg-nr .nr9 .pt.bad rect,.kg-nr .nr9 .pt.bad circle{stroke:#dc2626;stroke-width:3}
.kg-nr .hit{fill:transparent;stroke:none}
.kg-nr .tt9{margin:6px auto 0;border-collapse:collapse;font:700 14px Arial,Helvetica,sans-serif;text-align:center}
.kg-nr .tt9 th,.kg-nr .tt9 td{border:1px solid var(--line);padding:3px 10px;min-width:34px}
.kg-nr .tt9 th{color:var(--mut);font-size:12.5px}
.kg-nr .tt9 tr.cur td{background:rgba(245,158,11,.16)}
.kg-nr .tt9 td.okc{background:rgba(34,197,94,.2);color:#15803d}
.kg-nr .tt9 td.badc{background:rgba(239,68,68,.18);color:#b91c1c}
.kg-nr .sls9{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;margin:0 auto}
.kg-nr .sls9 label{display:grid;justify-items:center;font-size:13.5px;font-weight:700}
.kg-nr .sls9 input{width:130px}
.kg-nr .ly9{width:320px;max-width:100%;display:block;margin:0 auto}
.kg-nr .ly9 .ed{stroke:var(--line);stroke-width:1.5;transition:stroke .3s}
.kg-nr .ly9 .ed.on{stroke:#a855f7}
.kg-nr .ly9 .nd{fill:var(--card);stroke:var(--ink);stroke-width:2;transition:fill .3s}
.kg-nr .ly9 .nd.on{fill:#c4b5fd}
.kg-nr .ly9 .rc{fill:none;stroke:#f59e0b;stroke-width:2.5;stroke-dasharray:6 4}
.kg-nr .ly9 .lb{font:800 11px Arial,Helvetica,sans-serif;fill:var(--mut);text-anchor:middle}
.kg-nr .ly9 .ly{cursor:default}
.kg-nr .ly9 .ly[data-tap]{cursor:pointer}
.kg-nr .ly9 .ly.ok .nd{stroke:#16a34a;stroke-width:3.5}
.kg-nr .ly9 .ly.bad .nd{stroke:#dc2626;stroke-width:3.5}
.kg-nr .scn9{position:relative;height:110px;max-width:400px;margin:0 auto 8px;border-radius:14px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(124,58,237,.07),transparent);overflow:hidden}
.kg-nr .scn9 .e9{position:absolute;transform:translate(-50%,-50%);font-size:30px;line-height:1}
.kg-nr .scn9 .e9.sm{font-size:20px}
.kg-nr .scn9 .tg9{position:absolute;transform:translate(-50%,-50%);padding:1px 7px;border-radius:8px;background:#7c3aed;color:#fff;font:800 11.5px/17px Arial,Helvetica,sans-serif;white-space:nowrap}
.kg-nr .scn9 svg{position:absolute;inset:0;width:100%;height:100%}
.kg-nr .bio9{width:320px;max-width:100%;display:block;margin:0 auto}
.kg-nr .bio9 .cell{fill:rgba(244,114,182,.25);stroke:#db2777;stroke-width:2.5}
.kg-nr .bio9 .br{stroke:#db2777;stroke-width:2.5;fill:none;stroke-linecap:round}
.kg-nr .bio9 .sp{fill:#facc15;filter:drop-shadow(0 0 5px #facc15)}
.kg-nr .bio9 text{font:800 12px Arial,Helvetica,sans-serif;fill:var(--ink);text-anchor:middle}
@container (max-width:520px){
  .kg-nr .sls9 input{width:110px}
  .kg-nr .tt9 th,.kg-nr .tt9 td{padding:2px 7px}
}
`);
const fmt9 = v => String(Math.round(v * 100) / 100).replace('.', ',');
/* плавная смена: f(p) от 0 до 1 */
function tw9(ms, f){
  return new Promise(res => {
    if (K.calm()){ f(1); res(); return; }
    const t0 = performance.now();
    const st = now => { const p = Math.min(1, (now - t0) / ms); f(p); if (p < 1) requestAnimationFrame(st); else res(); };
    requestAnimationFrame(st);
  });
}
let NRID = 0;
/* схема нейрона: входы, синапсы с весами, сумматор с уровнем, порог, функция активации, лампа */
function neuron9(){
  const S = K.s, id = 'nrc' + (++NRID);
  const svg = S('svg', {class:'nr9', viewBox:'0 0 330 170', role:'img', 'aria-label':'Искусственный нейрон'});
  const X = [[30, 42], [30, 128]], BX = 170, BY = 85, R = 38;
  const syn = X.map(([x, y]) => S('line', {class:'syn', x1:x + 20, y1:y, x2:BX - R + 2, y2:BY + (y < BY ? -14 : 14)}));
  const wl = X.map(([x, y], i) => { const g = S('g', {class:'wl pt'}); const yy = y < BY ? 42 : 106;
    g.append(S('rect', {x:62, y:yy, width:72, height:24, rx:6}), S('text', {x:98, y:yy + 17}, '')); return g; });
  const xin = X.map(([x, y], i) => { const g = S('g', {class:'xin pt'}); g.append(S('circle', {cx:x, cy:y, r:22}), S('text', {x, y:y + 5, style:'font-size:13.5px'}, '')); return g; });
  const clip = S('clipPath', {id}, S('circle', {cx:BX, cy:BY, r:R - 2}));
  const lvl = S('rect', {class:'lvl', x:BX - R, width:2 * R, y:BY + R, height:0, 'clip-path':`url(#${id})`});
  const thl = S('line', {class:'thl', x1:BX - R + 2, x2:BX + R - 2, y1:BY, y2:BY}), tht = S('text', {class:'tht', x:BX + R + 4, y:BY - 4}, 'θ');
  const net = S('text', {class:'nt', x:BX, y:BY + 22}, '');
  const body = S('g', {class:'pt bdg'}, S('circle', {class:'bd', cx:BX, cy:BY, r:R}), lvl, thl, S('text', {class:'sg', x:BX, y:BY + 2}, 'Σ'), net);
  const act = S('g', {class:'act pt'}, S('rect', {x:BX + R + 36, y:BY - 15, width:30, height:30, rx:8}), S('text', {x:BX + R + 51, y:BY + 6}, 'φ'));
  const ol1 = S('line', {class:'ol', x1:BX + R, y1:BY, x2:BX + R + 36, y2:BY}), ol2 = S('line', {class:'ol', x1:BX + R + 66, y1:BY, x2:BX + R + 75, y2:BY});
  const lamp = S('circle', {class:'lamp', cx:BX + R + 92, cy:BY, r:17});
  const outg = S('g', {class:'pt outg'}, lamp, S('text', {x:BX + R + 92, y:BY + 40}, 'y'));
  const fx = S('g');
  svg.append(S('defs', {}, clip), ...syn, ...wl, ...xin, body, tht, ol1, act, ol2, outg, fx);
  const N = {svg, syn, wl, xin, body, act, outg, lamp, x:[0, 0], w:[0, 0], th:.5, cur:0};
  const yOf = v => BY + R - Math.max(0, Math.min(1, v / 2)) * 2 * R;
  N.set = (x, w, th, o = {}) => {
    N.x = x.slice(); N.w = w.slice(); N.th = th;
    xin.forEach((g, i) => { g.classList.toggle('on', !!x[i]); g.lastChild.textContent = `x${'₁₂'[i]}=${fmt9(x[i])}`; });
    syn.forEach((l, i) => { l.setAttribute('stroke', w[i] >= 0 ? '#7c3aed' : '#ef4444'); l.style.strokeWidth = 2 + Math.abs(w[i]) * 6; l.style.opacity = x[i] ? 1 : .35; });
    wl.forEach((g, i) => { g.lastChild.textContent = o.hideW ? `w${'₁₂'[i]} = ?` : `w${'₁₂'[i]}=${fmt9(w[i])}`; });
    thl.setAttribute('y1', yOf(th)); thl.setAttribute('y2', yOf(th)); tht.setAttribute('y', yOf(th) - 4); tht.textContent = o.hideT ? '' : 'θ=' + fmt9(th);
    thl.style.display = o.hideT ? 'none' : '';
    N.reset();
  };
  N.reset = () => { N.cur = 0; lvl.setAttribute('y', BY + R); lvl.setAttribute('height', 0); net.textContent = ''; lamp.classList.remove('on'); ol1.classList.remove('on'); ol2.classList.remove('on'); fx.replaceChildren(); };
  /* сигналы бегут по синапсам, сумматор наполняется, выход загорается */
  N.run = async (o = {}) => {
    N.reset();
    const s = N.x[0] * N.w[0] + N.x[1] * N.w[1];
    await Promise.all(syn.map(async (l, i) => {
      if (!N.x[i]) return;
      const d = S('circle', {class:'dot' + (N.w[i] < 0 ? ' neg' : ''), r:4 + Math.abs(N.w[i]) * 4});
      fx.append(d);
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(a => +l.getAttribute(a));
      await tw9(650, p => { d.setAttribute('cx', x1 + (x2 - x1) * p); d.setAttribute('cy', y1 + (y2 - y1) * p); });
      d.remove();
      const m = S('text', {class:'mul', x:98, y:i ? 148 : 34}, `${fmt9(N.x[i])}·${fmt9(N.w[i])}`);
      fx.append(m); K.pop(m);
    }));
    const a = N.cur; N.cur = s;
    await tw9(450, p => { const v = a + (s - a) * p, y = yOf(v); lvl.setAttribute('y', y); lvl.setAttribute('height', BY + R - y); net.textContent = fmt9(v); });
    net.textContent = fmt9(s);
    if (o.noFire) return {s, y:null};
    const y = s >= N.th - 1e-9 ? 1 : 0;
    await K.wait(250);
    ol1.classList.add('on'); K.pop(act);
    await K.wait(250);
    if (y){ ol2.classList.add('on'); lamp.classList.add('on'); K.pop(lamp, 1.3); }
    return {s, y};
  };
  return N;
}
/* схема сети: layers — число нейронов в слоях; rec — обратная связь */
function net9(layers, rec){
  const S = K.s, n = layers.length, W = 320, H = 170;
  const svg = S('svg', {class:'ly9', viewBox:`0 0 ${W} ${H + 18}`});
  const cx = i => 40 + i * (W - 80) / (n - 1), cy = (k, m) => 18 + (k + .5) * (H - 30) / m;
  const ed = [], gr = [];
  for (let i = 0; i + 1 < n; i++){
    const row = [];
    for (let a = 0; a < layers[i]; a++) for (let b = 0; b < layers[i + 1]; b++){ const l = S('line', {class:'ed', x1:cx(i), y1:cy(a, layers[i]), x2:cx(i + 1), y2:cy(b, layers[i + 1])}); svg.append(l); row.push(l); }
    ed.push(row);
  }
  let rc = null;
  if (rec){ rc = S('path', {class:'rc', d:`M${cx(n - 1)} ${cy(0, layers[n - 1]) - 14} C ${cx(n - 1)} -6, ${cx(n - 2)} -6, ${cx(n - 2)} ${cy(0, layers[n - 2]) - 14}`}); svg.append(rc); }
  layers.forEach((m, i) => {
    const g = S('g', {class:'ly'});
    g.append(S('rect', {class:'hit', x:cx(i) - 22, y:4, width:44, height:H - 6}));
    for (let k = 0; k < m; k++) g.append(S('circle', {class:'nd', cx:cx(i), cy:cy(k, m), r:11}));
    svg.append(g); gr.push(g);
  });
  const lab = (i, t) => { const x = S('text', {class:'lb', x:cx(i), y:H + 14}, t); svg.append(x); K.pop(x); };
  const wave = async () => {
    for (let i = 0; i < n; i++){
      if (i) ed[i - 1].forEach(l => l.classList.add('on'));
      gr[i].querySelectorAll('.nd').forEach(c => c.classList.add('on'));
      await K.wait(300);
    }
    if (rc){ for (let t = 0; t < 2; t++){ await K.anim(rc, [{strokeDashoffset:0}, {strokeDashoffset:-40}], {duration:600}); } }
  };
  return {svg, gr, wave, lab, names:() => layers.forEach((m, i) => lab(i, i === 0 ? 'входной' : i === n - 1 ? 'выходной' : 'скрытый'))};
}
const NRPART = [
  {k:'body', q:'Нажмите на сумматор — там входы умножаются на веса и складываются.', e:'<b>Сумматор</b> (Σ) складывает входы, умноженные на веса: получается взвешенная сумма net.'},
  {k:'syn', q:'Нажмите на синапс — связь, вес которой усиливает или ослабляет сигнал.', e:'<b>Синапс</b> — связь между нейронами. Его главный параметр — <b>вес</b>.'},
  {k:'act', q:'Нажмите на функцию активации — она по сумме решает, каким будет выход.', e:'<b>Функция активации</b> φ получает взвешенную сумму и выдаёт выход нейрона: out = φ(net).'},
  {k:'in', q:'Нажмите на вход нейрона.', e:'На <b>входы</b> x подаются сигналы — числа. Каждый вход умножается на свой вес.'},
  {k:'out', q:'Нажмите на выход нейрона.', e:'<b>Выход</b> y = φ(net) — результат работы нейрона; он может стать входом другого нейрона.'},
];
const NRLAY = [
  {t:'tap', L:[3, 4, 2], r:1, q:'Нажмите на скрытый слой — там идут промежуточные вычисления.'},
  {t:'tap', L:[3, 4, 2], r:0, q:'Нажмите на входной слой — он только принимает и распределяет сигналы.'},
  {t:'tap', L:[2, 3, 1], r:2, q:'Нажмите на выходной слой — он выдаёт результат.'},
  {t:'cnt', L:[3, 4, 4, 2], r:'2', o:['2', '4', '1', '3'], q:'Сколько скрытых слоёв у этой сети?'},
  {t:'cnt', L:[2, 4, 3, 4, 2], r:'3', o:['3', '5', '2', '4'], q:'Сколько скрытых слоёв у этой сети?'},
  {t:'type', L:[3, 2], r:'однослойная', o:['однослойная', 'многослойная', 'рекуррентная'], q:'После входного слоя сигнал сразу идёт на выходной. Какая это сеть?'},
  {t:'type', L:[3, 4, 2], r:'многослойная', o:['однослойная', 'многослойная', 'рекуррентная'], q:'Между входным и выходным слоями есть скрытый слой. Какая это сеть?'},
  {t:'type', L:[3, 4, 2], rec:1, r:'рекуррентная', o:['прямого распространения', 'рекуррентная'], q:'Сигнал может идти и назад — есть обратные связи и кратковременная память. Какая это сеть?'},
  {t:'type', L:[3, 4, 2], r:'прямого распространения', o:['прямого распространения', 'рекуррентная'], q:'Сигнал идёт строго от входа к выходу. Какая это сеть по направлению сигнала?'},
];
const NRTASK = [
  {q:'Банк решает, кому выдать кредит, а кому — нет.', r:'классификация', sc:'credit'},
  {q:'Почта сама раскладывает письма: «спам» и «не спам».', r:'классификация', sc:'mail'},
  {q:'Нейросеть предсказывает, вырастут или упадут акции завтра.', r:'прогнозирование', sc:'stock'},
  {q:'Сервис предсказывает погоду на неделю вперёд.', r:'прогнозирование', sc:'weather'},
  {q:'Телефон находит на фото лица и подписывает, кто это.', r:'распознавание образов', sc:'photo'},
  {q:'Голосовой помощник понимает сказанные слова.', r:'распознавание образов', sc:'voice'},
];
const NRBIO = [
  {q:'Как называется связь между двумя нейронами?', r:'синапс', o:['синапс', 'сумматор', 'аксон-сервер', 'выходной слой']},
  {q:'Главный параметр синапса, который усиливает или ослабляет сигнал, —', r:'вес', o:['вес', 'порог', 'слой', 'заряд']},
  {q:'Структурно-функциональная единица мозга, клетка, обрабатывающая информацию, —', r:'нейрон', o:['нейрон', 'синапс', 'байт', 'процессор']},
  {q:'Компьютерная модель сети нейронов, построенная по принципу мозга, —', r:'искусственная нейронная сеть', o:['искусственная нейронная сеть', 'база данных', 'компилятор', 'блокчейн']},
];
const NRPRO = [{k:'fast', i:'⚡', b:'сверхбыстрая параллельная обработка', p:1}, {k:'noise', i:'🔊', b:'устойчивы к шумам в данных', p:1}, {k:'adapt', i:'🔄', b:'адаптируются к изменениям', p:1},
  {k:'unk', i:'🧩', b:'решают задачи с неизвестными закономерностями', p:1}, {k:'fail', i:'🛡️', b:'отказоустойчивость', p:1},
  {k:'box', i:'⬛', b:'«чёрный ящик»: не объясняют причину решения'}, {k:'appr', i:'≈', b:'ответ всегда приблизительный'}, {k:'once', i:'1️⃣', b:'решают задачу в один заход, а не в несколько этапов'}];

ENT.game('neuron', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-nr', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.part = shuffle(NRPART.slice()); st.lay = shuffle(NRLAY.slice()); st.task = shuffle(NRTASK.slice()); st.bio = shuffle(NRBIO.slice());
    const plan = ['sum', 'parts', 'fire', 'train', 'layers', 'task', 'bio', 'pro'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({sum:calc, fire:calc, parts, train, layers, task, bio, pro})[kind](kind, next); },
      () => g.finish({say:'Нейрон умножает каждый вход на вес синапса и складывает: net = x₁·w₁ + x₂·w₂. Функция активации по сумме даёт выход (например, 1, если net ≥ порога). Слои: входной, скрытые, выходной. Задачи сетей: классификация, прогнозирование, распознавание образов.'}));
  }
  const rw = () => K.rint(1, 9) / 10;
  /* ---------- взвешенная сумма и выход ---------- */
  function calc(kind, done){
    const N = neuron9(), sum = kind === 'sum';
    let x, w;
    do { x = [K.rint(0, 1), K.rint(0, 1)]; if (Math.random() < .3) x[K.rint(0, 1)] = 2; w = [rw(), rw()]; } while (!x[0] && !x[1] || w[0] === w[1]);
    const s = x[0] * w[0] + x[1] * w[1], th = sum ? .5 : Math.max(.1, Math.min(1.9, Math.round((s + (Math.random() < .5 ? -.2 : .2) * K.rint(1, 2)) * 10) / 10));
    N.set(x, w, th, {hideT:sum});
    F.scene.append(N.svg);
    let right, opts;
    if (sum){
      F.ask.innerHTML = `Чему равна взвешенная сумма net = x₁·w₁ + x₂·w₂?`;
      right = fmt9(s); opts = fill4(right, [fmt9(w[0] + w[1]), fmt9(x[0] * w[0]), fmt9(x[1] * w[1]), fmt9(w[0] * w[1]), fmt9(s + .1)], () => fmt9(K.rint(1, 25) / 10));
    } else {
      F.ask.innerHTML = `Порог θ = ${fmt9(th)}: если net ≥ θ, выход 1, иначе 0. Загорится ли лампа?`;
      right = s >= th - 1e-9 ? 'да, y = 1' : 'нет, y = 0'; opts = ['да, y = 1', 'нет, y = 0'];
    }
    const box = choose(g, st, opts, right, async ok => {
      const r = await N.run({noFire:sum});
      F.note.innerHTML = sum ? `net = ${fmt9(x[0])}·${fmt9(w[0])} + ${fmt9(x[1])}·${fmt9(w[1])} = <b>${fmt9(s)}</b>. Вход, равный 0, ничего не добавляет к сумме.`
        : `net = <b>${fmt9(s)}</b> ${r.y ? '≥' : '<'} θ = ${fmt9(th)}, поэтому y = <b>${r.y}</b>. Так работает пороговая функция активации.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2400);
    });
    F.area.append(box);
    g.say(sum ? 'Каждый вход умножается на свой вес, потом всё складывается.' : 'Сравните взвешенную сумму с порогом.');
  }
  /* ---------- части нейрона ---------- */
  function parts(kind, done){
    const Q = st.part.pop(), N = neuron9();
    N.set([1, 1], [.6, .3], .7);
    F.ask.textContent = Q.q;
    F.scene.append(N.svg);
    const T = {in:N.xin[0], syn:N.wl[0], body:N.body, act:N.act, out:N.outg};
    const list = Object.values(T);
    tapPick(g, st, list, T[Q.k], async (ok, e) => {
      e.classList.add(ok ? 'ok' : 'bad'); if (!ok) T[Q.k].classList.add('ok');
      K.pop(T[Q.k]);
      await N.run();
      F.note.innerHTML = Q.e;
      K.after(g, st, ok, 'Верно!', 'Нужная часть обведена зелёным.', done, 2300);
    });
    g.say('Входы → синапсы с весами → сумматор → функция активации → выход.');
  }
  /* ---------- обучение: подобрать веса и порог ---------- */
  function train(kind, done){
    const goal = K.pick(['И', 'ИЛИ']), f = goal === 'И' ? (a, b) => a & b : (a, b) => a | b;
    const sol = goal === 'И' ? [.5, .5, .8] : [.6, .6, .5];
    F.ask.innerHTML = `Научите нейрон работать как логическое <b>«${goal}»</b>: подберите веса и порог, затем нажмите «Проверить».`;
    const N = neuron9(), w = [.2, -.3]; let th = .8;
    N.set([1, 1], w, th);
    const rows = [[0, 0], [0, 1], [1, 0], [1, 1]];
    const tb = h('table', {class:'tt9'}, h('tr', {}, ...['x₁', 'x₂', 'нужно', 'нейрон'].map(t => h('th', {}, t))), ...rows.map(r => h('tr', {}, h('td', {}, r[0]), h('td', {}, r[1]), h('td', {}, f(...r)), h('td', {}, '?'))));
    const sl = (lab, get, set, min, max, s) => {
      const r = K.tt(h('input', {type:'range', min, max, step:.1, value:get(), 'aria-label':lab}), 'lab');
      if (window.KGTEST){ r.dataset.sol = s; r.dataset.bad = get(); }
      const v = h('b', {}, fmt9(get()));
      r.addEventListener('input', () => { set(+r.value); v.textContent = fmt9(+r.value); N.set([1, 1], w, th); });
      return h('label', {}, h('span', {}, lab, ' = ', v), r);
    };
    const sls = h('div', {class:'sls9'}, sl('w₁', () => w[0], v => w[0] = v, -1, 1, sol[0]), sl('w₂', () => w[1], v => w[1] = v, -1, 1, sol[1]), sl('порог θ', () => th, v => th = v, -1, 2, sol[2]));
    F.scene.append(N.svg, sls, tb);
    const btn = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    btn.onclick = async () => {
      if (st.busy) return; st.busy = true; g.clock(); btn.remove();
      sls.querySelectorAll('input').forEach(i => { i.disabled = true; });
      let all = true;
      for (const [k, r] of rows.entries()){
        if (!g.alive()) return;
        const tr = tb.rows[k + 1]; tr.classList.add('cur');
        N.set(r, w, th);
        const res = await N.run();
        const c = tr.cells[3], good = res.y === f(...r); all = all && good;
        c.textContent = res.y; c.className = good ? 'okc' : 'badc'; K.pop(c);
        tr.classList.remove('cur');
        await K.wait(350);
      }
      if (all) K.confetti(N.svg, 30);
      F.note.innerHTML = all ? `Нейрон обучен работать как «${goal}». Обучение нейросети — это и есть подбор весов!`
        : `Например, для «${goal}» подойдут w₁ = ${fmt9(sol[0])}, w₂ = ${fmt9(sol[1])}, θ = ${fmt9(sol[2])}. Обучение нейросети — это подбор весов.`;
      K.after(g, st, all, 'Нейрон обучен!', 'Не все строки совпали.', done, 2800);
    };
    F.go.append(btn);
    g.say('Двигайте ползунки: красный синапс — отрицательный вес.');
  }
  /* ---------- слои и виды сетей ---------- */
  function layers(kind, done){
    const Q = st.lay.pop(), Nt = net9(Q.L, Q.rec);
    F.ask.textContent = Q.q;
    F.scene.append(Nt.svg);
    const fin = async ok => {
      await Nt.wave(); Nt.names();
      F.note.innerHTML = 'Входной слой принимает сигналы, <b>скрытые</b> слои считают, выходной выдаёт результат. Однослойная сеть: вход → выход. Многослойная: есть скрытые слои. Рекуррентная: сигнал может идти назад.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.t === 'tap' ? 'отмеченный слой' : Q.r}.`, done, 2600);
    };
    if (Q.t === 'tap'){
      tapPick(g, st, Nt.gr, Nt.gr[Q.r], (ok, e) => { e.classList.add(ok ? 'ok' : 'bad'); if (!ok) Nt.gr[Q.r].classList.add('ok'); fin(ok); });
    } else {
      F.area.append(choose(g, st, Q.t === 'cnt' ? shuffle(Q.o.slice()) : Q.o.slice(), Q.r, fin));
    }
    g.say('Сигнал идёт от слоя к слою.');
  }
  /* ---------- задачи нейросетей ---------- */
  async function task(kind, done){
    const Q = st.task.pop();
    F.ask.textContent = 'Какую задачу решает нейросеть?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const sc = h('div', {class:'scn9'}); F.scene.append(sc);
    const put = (t, x, y, c = '') => { const e = h('span', {class:'e9 ' + c, style:`left:${x}%;top:${y}%`}, t); sc.append(e); return e; };
    const tag = (t, x, y) => { const e = h('span', {class:'tg9', style:`left:${x}%;top:${y}%`}, t); sc.append(e); K.pop(e); return e; };
    if (Q.sc === 'credit' || Q.sc === 'mail'){
      const yes = put(Q.sc === 'mail' ? '📥' : '✅', 82, 28), no = put(Q.sc === 'mail' ? '🗑️' : '❌', 82, 74), nn = put('🧠', 50, 50);
      const items = Q.sc === 'mail' ? ['✉️', '📧', '✉️', '📧'] : ['🧑', '👩', '🧔', '👱'];
      for (const [i, t] of items.entries()){ const e = put(t, 12, 20 + i * 20, 'sm'); await chipFly(g.root, e, nn, t, {ms:380, pop:false, color:'transparent'}); e.remove(); await chipFly(g.root, nn, i % 2 ? no : yes, t, {ms:380, pop:false, color:'transparent'}); K.pop(i % 2 ? no : yes); }
    } else if (Q.sc === 'stock' || Q.sc === 'weather'){
      const S = K.s, sv = S('svg', {viewBox:'0 0 400 110', preserveAspectRatio:'none'});
      const pts = Q.sc === 'stock' ? [[20, 80], [70, 60], [120, 70], [170, 45], [220, 55], [270, 35]] : [[20, 60], [70, 50], [120, 65], [170, 40], [220, 50], [270, 45]];
      const pl = S('polyline', {points:pts.map(p => p.join(',')).join(' '), fill:'none', stroke:'#7c3aed', 'stroke-width':4, 'stroke-linejoin':'round', 'stroke-dasharray':400, 'stroke-dashoffset':400});
      sv.append(pl); sc.append(sv);
      await K.anim(pl, [{strokeDashoffset:400}, {strokeDashoffset:0}], {duration:900, fill:'forwards'});
      const fut = S('polyline', {points:`270,35 330,${Q.sc === 'stock' ? 18 : 30} 380,${Q.sc === 'stock' ? 12 : 42}`, fill:'none', stroke:'#f59e0b', 'stroke-width':4, 'stroke-dasharray':'8 6'});
      sv.append(fut); K.appear(fut);
      tag(Q.sc === 'stock' ? '📈 завтра: рост' : '☀️ 🌧️ ☀️ — на неделю', 72, 80);
    } else if (Q.sc === 'photo'){
      put('🖼️', 30, 50); const f = put('🙂', 70, 46); await K.wait(300);
      f.style.outline = '3px solid #22c55e'; f.style.borderRadius = '8px'; K.pop(f); tag('Аружан 97%', 70, 82);
    } else {
      put('🎤', 18, 50); const w = put('〰️', 42, 50, 'sm'); K.pop(w); await K.wait(300);
      const t = h('span', {class:'tg9', style:'left:72%;top:50%'}, ''); sc.append(t); await typeIn(t, '«Включи музыку»', 50);
    }
    if (!g.alive()) return;
    const box = choose(g, st, ['классификация', 'прогнозирование', 'распознавание образов'], Q.r, ok => {
      F.note.innerHTML = '<b>Классификация</b> — распределить данные по группам (кредит, спам). <b>Прогнозирование</b> — предсказать будущее (акции, погода). <b>Распознавание образов</b> — самая популярная задача: тексты, изображения, звуки.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Нейросети учатся на примерах и решают три главные задачи.');
  }
  /* ---------- биологический и искусственный нейрон ---------- */
  async function bio(kind, done){
    const Q = st.bio.pop(), S = K.s;
    F.ask.textContent = Q.q;
    const sv = S('svg', {class:'bio9', viewBox:'0 0 320 120'});
    const cellA = S('circle', {class:'cell', cx:60, cy:60, r:24}), cellB = S('circle', {class:'cell', cx:262, cy:60, r:24});
    sv.append(S('path', {class:'br', d:'M42 44 L22 24 M40 72 L18 92 M60 36 L58 12 M238 44 L222 26 M240 76 L220 96'}), S('path', {class:'br', d:'M84 60 L196 60 M196 60 L210 50 M196 60 L210 70'}), cellA, cellB);
    const sp = S('circle', {class:'sp', cx:84, cy:60, r:6}); sv.append(sp);
    F.scene.append(sv);
    (async () => { for (let t = 0; t < 2 && sv.isConnected; t++){ await tw9(900, p => sp.setAttribute('cx', 84 + 128 * p)); K.pop(cellB); } })();
    const box = choose(g, st, shuffle(Q.o.slice()), Q.r, async ok => {
      sv.append(S('text', {x:60, y:110}, 'нейрон'), S('text', {x:224, y:40}, 'синапс'), S('text', {x:140, y:50}, 'сигнал →'));
      K.pop(sv);
      F.note.innerHTML = '<b>Нейрон</b> — клетка мозга, обрабатывающая информацию. <b>Синапс</b> — связь между нейронами, его главный параметр — <b>вес</b>. Искусственная нейронная сеть (ИНС) — компьютерная модель сети нейронов.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Искусственный нейрон придумали по образцу клеток мозга.');
  }
  /* ---------- преимущества и недостатки ---------- */
  function pro(kind, done){
    const want = Math.random() < .5;
    F.ask.innerHTML = `Отметьте <b>все ${want ? 'преимущества' : 'недостатки'}</b> нейросетей и нажмите «Проверить».`;
    const pick = shuffle([...K.sample(NRPRO.filter(x => x.p), 3), ...K.sample(NRPRO.filter(x => !x.p), 3)]);
    const T = tiles(pick); F.scene.append(T.el);
    const good = pick.filter(x => !!x.p === want).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, ok => {
      pick.forEach(x => T.T[x.k].append(h('span', {class:'mk' + (x.p ? '' : ' r')}, x.p ? 'плюс' : 'минус')));
      F.note.innerHTML = 'Плюсы: быстрая параллельная обработка, устойчивость к шумам, адаптация, решение задач с неизвестными закономерностями, отказоустойчивость. Минусы: «чёрный ящик», приблизительный ответ, задача решается в один заход.';
      K.after(g, st, ok, 'Верно!', 'Посмотрите на метки «плюс» и «минус».', done, 2800);
    });
    g.say('У нейросетей есть сильные и слабые стороны.');
  }
  g.start();
}});

/* ===================== 9-3 Цепочка блоков: хеши, подделка, майнинг, P2P-сеть ===================== */
K.css('kg-bc-css', `
.kg-bc .chn9{display:flex;align-items:center;justify-content:center;gap:2px;margin:0 auto 8px;flex-wrap:nowrap}
.kg-bc .bk9{position:relative;width:142px;flex:none;padding:6px 7px;border:2.5px solid #16a34a;border-radius:12px;background:rgba(34,197,94,.1);text-align:left;font-size:12px;line-height:1.35;transition:border-color .3s,background .3s}
.kg-bc .bk9.bad{border-color:#dc2626;background:rgba(239,68,68,.1)}
.kg-bc .bk9.hide{border-color:var(--line);background:var(--card)}
.kg-bc .bk9 .bh9{font-weight:800;font-size:12.5px;display:flex;justify-content:space-between}
.kg-bc .bk9 .bd9{font-weight:700;padding:2px 4px;border-radius:6px;background:var(--bg);margin:3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .3s}
.kg-bc .bk9 .bd9.ch{background:#fde68a;color:#92400e}
.kg-bc .bk9 .bf9{font:11.5px/1.4 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:var(--mut);white-space:nowrap}
.kg-bc .bk9 .bf9 b{color:var(--ink)}
.kg-bc .bk9 .bf9 b.z{color:#15803d}
.kg-bc .bk9 .bf9 b.nz{color:#dc2626}
.kg-bc .bk9 .pk9{position:absolute;right:-4px;top:-14px;font-size:20px;line-height:1}
.kg-bc .bk9[data-tap]{cursor:pointer}
.kg-bc .bk9.sel{box-shadow:0 0 0 3px #7c3aed}
.kg-bc .bk9.ok{box-shadow:0 0 0 3px #16a34a}
.kg-bc .bk9.no{box-shadow:0 0 0 3px #dc2626}
.kg-bc .bk9.miss{box-shadow:0 0 0 3px #16a34a;outline:2px dashed #16a34a;outline-offset:3px}
.kg-bc .lk9{flex:none;width:26px;height:26px;display:grid;place-items:center}
.kg-bc .lk9 svg{width:26px;height:20px;overflow:visible}
.kg-bc .lk9 rect{fill:none;stroke:#16a34a;stroke-width:3;transition:stroke .3s,transform .4s;transform-box:fill-box;transform-origin:center}
.kg-bc .lk9.brk rect{stroke:#dc2626}
.kg-bc .lk9.brk .r2{transform:translate(5px,6px) rotate(35deg)}
.kg-bc .hk9{text-align:center;font-size:30px;line-height:1;min-height:32px}
.kg-bc .p2p9{position:relative;height:170px;max-width:380px;margin:0 auto 8px;border-radius:14px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(59,130,246,.07),transparent);overflow:hidden}
.kg-bc .p2p9 svg.ed9{position:absolute;inset:0;width:100%;height:100%}
.kg-bc .p2p9 .ed9 line{stroke:var(--line);stroke-width:2;stroke-dasharray:4 4}
.kg-bc .p2p9 .nd9{position:absolute;transform:translate(-50%,-50%);font-size:26px;line-height:1}
.kg-bc .p2p9 .tg9{position:absolute;transform:translate(-50%,-50%);padding:0 6px;border-radius:8px;background:#7c3aed;color:#fff;font:800 11px/17px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-bc .p2p9 .tg9.g{background:#16a34a}
.kg-bc .p2p9 .tg9.r{background:#dc2626}
.kg-bc .p2p9 .mc9{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);font-size:16px;letter-spacing:-2px;white-space:nowrap}
.kg-bc .p2p9 .cb9{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:30px;line-height:1}
.kg-bc .pts9{display:flex;justify-content:center;margin:0 auto 8px}
.kg-bc .pts9 .bk9{width:170px}
.kg-bc details.sb9{max-width:620px;margin:14px auto 0;border:1px solid var(--line);border-radius:14px;padding:8px 12px;background:var(--card)}
.kg-bc details.sb9>summary{cursor:pointer;font-weight:800;padding:4px 0}
.kg-bc .sb9 .bd9 input{width:100%;border:0;background:transparent;color:var(--ink);font:700 12px Arial,Helvetica,sans-serif;padding:0}
.kg-bc .sb9 .mn9{margin-top:4px;min-height:30px;padding:2px 8px;font-size:12px}
.kg-bc .sb9 .msg9{text-align:center;font-size:14px;margin-top:6px}
@container (max-width:520px){
  .kg-bc .chn9{flex-direction:column}
  .kg-bc .lk9 svg{transform:rotate(90deg)}
  .kg-bc .bk9{width:210px}
  .kg-bc .p2p9{height:160px}
}
`);
/* хеш (FNV-1a в две стороны), 12 шестнадцатеричных знаков */
const bch9 = s => { let a = 0x811c9dc5; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; }
  let b = a ^ 0x5bd1e995; for (let i = s.length - 1; i >= 0; i--){ b ^= s.charCodeAt(i); b = Math.imul(b, 2246822519) >>> 0; }
  return (a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')).slice(0, 12); };
const BCDATA = ['Генезис-блок', 'Арман → Дана: 5', 'Дана → Ерлан: 2', 'Ерлан → Аружан: 1'];
/* модель цепочки */
function ledger9(data){
  const L = {b:data.map(d => ({d, n:0}))};
  L.prev = i => i ? L.hash(i - 1) : '000000000000';
  L.hash = i => bch9(i + '|' + L.prev(i) + '|' + L.b[i].d + '|' + L.b[i].n);
  L.ok = i => L.hash(i).startsWith('00');
  L.mine = i => { let n = 0; L.b[i].n = 0; while (!L.ok(i)) L.b[i].n = ++n; return n; };
  L.b.forEach((_, i) => L.mine(i));
  return L;
}
const linkSvg9 = () => K.s('svg', {viewBox:'0 0 26 20'}, K.s('rect', {x:1, y:5, width:14, height:10, rx:5}), K.s('rect', {class:'r2', x:11, y:5, width:14, height:10, rx:5}));
/* вид цепочки: карточки блоков и звенья между ними */
function chainView9(L, o = {}){
  const row = h('div', {class:'chn9'}), cards = [], links = [];
  L.b.forEach((b, i) => {
    if (i){ const l = h('span', {class:'lk9'}, linkSvg9()); row.append(l); links.push(l); }
    const data = o.edit ? h('input', {type:'text', value:b.d, maxlength:28, 'aria-label':`Данные блока ${i}`}) : h('span', {}, b.d);
    const c = h('div', {class:'bk9'}, h('div', {class:'bh9'}, h('span', {}, `Блок #${i}`), h('span', {class:'st'})), h('div', {class:'bd9'}, data),
      h('div', {class:'bf9'}, 'nonce: ', h('b', {class:'n'})), h('div', {class:'bf9'}, 'пред: ', h('b', {class:'p'})), h('div', {class:'bf9'}, 'хеш: ', h('b', {class:'x'})));
    c._data = data;
    row.append(c); cards.push(c);
  });
  const V = {el:row, cards, links, L};
  V.paint = (i, hide) => {
    const c = cards[i], x = L.hash(i), ok = x.startsWith('00');
    c.classList.toggle('hide', !!hide); c.classList.toggle('bad', !hide && !ok);
    c.querySelector('.n').textContent = L.b[i].n;
    c.querySelector('.p').textContent = hide ? '??????' : L.prev(i).slice(0, 6);
    const xb = c.querySelector('.x'); xb.textContent = hide ? '??????' : x.slice(0, 6); xb.className = 'x ' + (hide ? '' : ok ? 'z' : 'nz');
    c.querySelector('.st').textContent = hide ? '' : ok ? '✓' : '✗';
    if (i) links[i - 1].classList.toggle('brk', !hide && !ok);
  };
  V.all = hide => L.b.forEach((_, i) => V.paint(i, hide));
  /* хеш «пересчитывается»: мелькают знаки */
  V.flick = async i => {
    const xb = cards[i].querySelector('.x'), pb = cards[i].querySelector('.p');
    for (let t = 0; t < 6; t++){ xb.textContent = bch9(String(Math.random())).slice(0, 6); if (i) pb.textContent = bch9(String(Math.random())).slice(0, 6); await K.wait(55); }
    V.paint(i);
    if (!L.ok(i)){ K.shake(cards[i]); if (i) K.pop(links[i - 1]); }
  };
  /* майнинг: перебор nonce, пока хеш не начнётся с 00 */
  V.mineAnim = async i => {
    const c = cards[i], nb = c.querySelector('.n'), xb = c.querySelector('.x'), pk = h('span', {class:'pk9'}, '⛏️');
    c.append(pk);
    const swing = K.anim(pk, [{transform:'rotate(0)'}, {transform:'rotate(-40deg)'}, {transform:'rotate(0)'}], {duration:260, iterations:4});
    const n = L.mine(i), t0 = performance.now();
    await new Promise(res => {
      const f = now => { const p = Math.min(1, (now - t0) / 900); nb.textContent = Math.round(n * p); xb.textContent = bch9(String(Math.random())).slice(0, 6); xb.className = 'x nz'; if (p < 1 && c.isConnected) requestAnimationFrame(f); else res(); };
      requestAnimationFrame(f);
    });
    await swing; pk.remove();
    V.paint(i); K.pop(c); K.burst(c, 8);
    if (i){ links[i - 1].classList.remove('brk'); K.pop(links[i - 1]); }
    return n;
  };
  V.all();
  return V;
}
const BCPARTS = [{k:'data', i:'📝', b:'данные (транзакции)', ok:1}, {k:'time', i:'🕒', b:'временная метка', ok:1}, {k:'own', i:'#️⃣', b:'свой хеш', ok:1},
  {k:'prev', i:'🔗', b:'хеш предыдущего блока', ok:1}, {k:'pass', i:'🔑', b:'пароль владельца'}, {k:'srv', i:'🏢', b:'адрес главного сервера'}, {k:'photo', i:'📷', b:'фото участников'}];
const BCFLOW = ['создаётся транзакция', 'транзакция рассылается по узлам сети', 'узлы проверяют транзакцию', 'транзакции собираются в новый блок', 'блок добавляется в конец цепочки'];
const BCADV = [
  {q:'Главного сервера нет: копия всей цепочки хранится у каждого участника.', r:'децентрализация', sc:'copy'},
  {q:'Любой участник может отследить все переводы в цепочке.', r:'полная прозрачность', sc:'eye'},
  {q:'Хакер изменил свою копию цепочки — остальные участники её отклонили.', r:'надёжность', sc:'reject'},
  {q:'Новый блок проверяют другие участники, пересчитывая хеш.', r:'компромисс (консенсус)', sc:'vote'},
  {q:'Без номера кошелька нельзя узнать, кто отправил деньги.', r:'конфиденциальность', sc:'mask'},
];
const BCUSE = [{k:'coin', i:'🪙', b:'криптовалюты (Bitcoin)', ok:1}, {k:'vote', i:'🗳️', b:'онлайн-голосование', ok:1}, {k:'log', i:'🚚', b:'логистика', ok:1},
  {k:'med', i:'🏥', b:'медицинские записи', ok:1}, {k:'own', i:'🏠', b:'защита права собственности', ok:1}, {k:'ins', i:'📄', b:'страховые полисы', ok:1},
  {k:'paint', i:'🎨', b:'рисование в Paint'}, {k:'calc', i:'🧮', b:'калькулятор'}, {k:'mus', i:'🎵', b:'проигрывание музыки'}, {k:'clock', i:'⏰', b:'будильник'}];
const BCNAME = [
  {q:'block — «блок», chain — «…»?', r:'цепочка', o:['цепочка', 'сервер', 'ключ', 'сеть']},
  {q:'Сеть, где все участники равны и обмениваются данными напрямую, без главного сервера, —', r:'одноранговая (P2P)', o:['одноранговая (P2P)', 'клиент-серверная', 'локальная (LAN)', 'кольцевая']},
  {q:'Математические методы, которые держат данные в секрете и подтверждают личность, —', r:'криптография', o:['криптография', 'кодирование ASCII', 'архивация', 'сортировка']},
  {q:'В какой сфере блокчейн применяют больше всего?', r:'в банковской сфере', o:['в банковской сфере', 'в сельском хозяйстве', 'в спорте', 'в кулинарии']},
  {q:'Самая известная криптовалюта на блокчейне —', r:'Bitcoin', o:['Bitcoin', 'Python', 'Android', 'Wi-Fi']},
];

ENT.game('blockchain', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m9 kg-bc', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.adv = shuffle(BCADV.slice()); st.name = shuffle(BCNAME.slice());
    const plan = ['tamper', 'parts', 'flow', 'fix', 'adv', 'use', 'name', 'adv'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({tamper, parts, flow, fix, adv, use, name})[kind](kind, next); },
      () => g.finish({say:'Каждый блок хранит данные, временную метку, свой хеш и хеш предыдущего блока. Изменили блок — меняется его хеш, и вся цепочка после него «рвётся»: подделку видно сразу. Блок проверяют узлы P2P-сети, а добавляют только в конец цепочки. Плюсы: децентрализация, прозрачность, конфиденциальность, надёжность, консенсус.'}));
  }
  const fake = d => d.replace(/\d+/, m => m + '0');
  /* ---------- подделка: какие блоки станут недействительными ---------- */
  async function tamper(kind, done){
    const L = ledger9(BCDATA), V = chainView9(L), k = K.rint(1, 2), hk = h('div', {class:'hk9'}, '😈');
    F.ask.textContent = `Хакер подделывает перевод в блоке #${k}…`;
    F.scene.append(hk, V.el);
    await K.wait(500);
    await chipFly(g.root, hk, V.cards[k], '✏️', {color:'transparent', pop:false});
    const span = V.cards[k]._data, nd = fake(L.b[k].d);
    await typeIn(span, nd, 45); L.b[k].d = nd;
    span.parentNode.classList.add('ch'); K.pop(span.parentNode);
    for (let i = k; i < L.b.length; i++) V.paint(i, true);
    if (!g.alive()) return;
    F.ask.innerHTML = 'Какие блоки станут <b>недействительными</b>? Отметьте и нажмите «Проверить».';
    const good = V.cards.slice(k);
    multiPick(g, st, F, V.cards.slice(1), good, async (ok, picked) => {
      V.cards.forEach(c => c.classList.remove('ok', 'bad', 'miss'));
      for (let i = k; i < L.b.length && g.alive(); i++){ await V.flick(i); await K.wait(250); }
      V.cards.slice(1).forEach(c => { const p = picked.includes(c), gd = good.includes(c); if (p) c.classList.add(gd ? 'ok' : 'no'); else if (gd) c.classList.add('miss'); });
      F.note.innerHTML = `Данные блока #${k} изменились — изменился и его <b>хеш</b>. Следующий блок хранит старый хеш предыдущего, поэтому «рвутся» все блоки после подделки. Подделку сразу видно!`;
      K.after(g, st, ok, 'Верно!', `Недействительны блоки с #${k} до конца цепочки.`, done, 2800);
    });
    g.say('Блок хранит хеш предыдущего блока — как звено цепи.');
  }
  /* ---------- что хранит блок ---------- */
  function parts(kind, done){
    F.ask.innerHTML = 'Что хранит каждый блок цепочки? Отметьте <b>всё</b> и нажмите «Проверить».';
    const pick = shuffle([...BCPARTS.filter(x => x.ok), ...K.sample(BCPARTS.filter(x => !x.ok), 2)]);
    const T = tiles(pick);
    const L = ledger9(BCDATA.slice(0, 2)), V = chainView9(L), blk = V.cards[1];
    F.scene.append(T.el, h('div', {class:'pts9'}, blk));
    const good = pick.filter(x => x.ok).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, async ok => {
      for (const t of good){ await chipFly(g.root, t, blk, t.querySelector('i').textContent, {ms:420, pop:false, color:'transparent'}); K.pop(blk); }
      pick.filter(x => !x.ok).forEach(x => T.T[x.k].classList.add('dim'));
      F.note.innerHTML = 'Блок содержит <b>данные</b> (транзакции), <b>временную метку</b>, <b>свой хеш</b> и <b>хеш предыдущего блока</b>. Именно хеш предыдущего связывает блоки в цепочку.';
      K.after(g, st, ok, 'Верно!', 'Зелёным отмечено, что хранит блок.', done, 2600);
    });
    g.say('Подумайте, что нужно, чтобы связать блоки в цепочку.');
  }
  /* ---------- P2P-сеть ---------- */
  function p2p(box){
    const P = [[50, 13], [86, 34], [74, 60], [26, 60], [14, 34]], net = h('div', {class:'p2p9'});
    const S = K.s, sv = S('svg', {class:'ed9', viewBox:'0 0 100 100', preserveAspectRatio:'none'});
    P.forEach((a, i) => P.forEach((b, j) => { if (j > i) sv.append(S('line', {x1:a[0], y1:a[1], x2:b[0], y2:b[1], 'vector-effect':'non-scaling-stroke'})); }));
    net.append(sv);
    const nodes = P.map(([x, y]) => { const n = h('span', {class:'nd9', style:`left:${x}%;top:${y}%`}, '💻'); net.append(n); return n; });
    box.append(net);
    const tag = (n, t, c = '') => { const e = h('span', {class:'tg9 ' + c, style:`left:${n.style.left};top:calc(${n.style.top} + 22px)`}, t); net.append(e); K.pop(e); return e; };
    return {net, nodes, tag};
  }
  async function flow(kind, done){
    const upto = K.rint(1, 5), N = p2p(F.scene), [a, ...rest] = N.nodes;
    F.ask.textContent = 'Смотрите, как новая запись попадает в блокчейн…';
    const mc = h('span', {class:'mc9'}, '🧱🔗🧱🔗🧱'); N.net.append(mc);
    const cb = h('span', {class:'cb9'}, ''); N.net.append(cb);
    const stage = async s => {
      if (s === 1){ const t = N.tag(a, '📝 Арман → Дана: 5'); K.pop(a, 1.3); t.style.top = 'calc(13% + 24px)'; }
      if (s === 2) await Promise.all(rest.map((n, i) => K.wait(i * 120).then(() => chipFly(g.root, a, n, '✉️', {ms:520, pop:false, color:'transparent'}))));
      if (s === 3) for (const n of rest){ N.tag(n, '✓', 'g'); await K.wait(160); }
      if (s === 4){ await Promise.all(N.nodes.map(n => chipFly(g.root, n, cb, '✉️', {ms:500, pop:false, color:'transparent'}))); cb.textContent = '🧱'; K.pop(cb, 1.4); }
      if (s === 5){ await chipFly(g.root, cb, mc, '🧱', {ms:600, pop:false, color:'transparent'}); cb.textContent = ''; mc.textContent += '🔗🧱'; K.pop(mc); }
    };
    for (let s = 1; s <= upto && g.alive(); s++){ await stage(s); await K.wait(350); }
    if (!g.alive()) return;
    F.ask.textContent = 'Что сейчас произошло?';
    const right = BCFLOW[upto - 1], opts = shuffle([right, ...K.sample(BCFLOW.filter(x => x !== right), 3)]);
    const box = choose(g, st, opts, right, async ok => {
      for (let s = upto + 1; s <= 5 && g.alive(); s++){ await stage(s); await K.wait(250); }
      await chainShow(F.note, ['транзакция', 'рассылка по узлам', 'проверка', 'новый блок', 'в конец цепочки'], 240);
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Узлы одноранговой (P2P) сети работают напрямую, без главного сервера.');
  }
  /* ---------- починить цепочку майнингом ---------- */
  async function fix(kind, done){
    const L = ledger9(BCDATA), V = chainView9(L), k = K.rint(1, 2);
    L.b[k].d = fake(L.b[k].d); V.cards[k]._data.textContent = L.b[k].d; V.cards[k]._data.parentNode.classList.add('ch');
    V.all();
    F.ask.textContent = `Запись в блоке #${k} изменили — цепочка порвалась. С какого блока нужно начать перемайнивать?`;
    F.scene.append(V.el);
    tapPick(g, st, V.cards, V.cards[k], async (ok, c) => {
      c.classList.add(ok ? 'ok' : 'no'); if (!ok){ V.cards[k].classList.add('ok'); K.shake(c); }
      let tot = 0;
      for (let i = k; i < L.b.length && g.alive(); i++){ tot += await V.mineAnim(i); V.cards.forEach(x => { if (x !== V.cards[i]) V.paint(V.cards.indexOf(x)); }); await K.wait(200); }
      F.note.innerHTML = `Пришлось перемайнить ${L.b.length - k} ${K.plural(L.b.length - k, ['блок', 'блока', 'блоков'])} и перебрать ${tot} вариантов nonce. В настоящей сети это нужно сделать быстрее всех остальных участников — поэтому подделать блокчейн почти невозможно.`;
      K.after(g, st, ok, 'Верно!', `Начинать нужно с блока #${k} — первого испорченного.`, done, 3000);
    });
    g.say('Майнинг — подбор числа nonce, чтобы хеш начинался с «00».');
  }
  /* ---------- преимущества ---------- */
  async function adv(kind, done){
    const Q = st.adv.pop();
    F.ask.textContent = 'Какое преимущество блокчейна здесь видно?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const N = p2p(F.scene);
    if (Q.sc === 'copy') for (const n of N.nodes){ N.tag(n, '📒 копия'); await K.wait(150); }
    else if (Q.sc === 'eye'){ N.nodes.forEach(n => N.tag(n, '📒')); await K.wait(200); for (const n of N.nodes.slice(1, 4)){ n.textContent = '👀'; K.pop(n); await K.wait(180); } }
    else if (Q.sc === 'reject'){ N.nodes.forEach((n, i) => N.tag(n, i ? '📒 ✓' : '📒 ✏️', i ? 'g' : 'r')); N.nodes[0].textContent = '😈'; await K.wait(300); for (const n of N.nodes.slice(1)){ N.tag(n, '❌', 'r').style.top = `calc(${n.style.top} - 22px)`; await K.wait(150); } K.shake(N.nodes[0]); }
    else if (Q.sc === 'vote'){ const cb = h('span', {class:'cb9'}, '🧱'); N.net.append(cb); K.pop(cb, 1.4); for (const n of N.nodes){ await chipFly(g.root, cb, n, '#️⃣', {ms:380, pop:false, color:'transparent'}); N.tag(n, '✓', 'g'); } }
    else { N.nodes[0].textContent = '🎭'; K.pop(N.nodes[0], 1.3); N.tag(N.nodes[0], 'кошелёк 1A9f…'); await chipFly(g.root, N.nodes[0], N.nodes[2], '🪙', {ms:600, pop:false, color:'transparent'}); }
    if (!g.alive()) return;
    const names = ['децентрализация', 'полная прозрачность', 'надёжность', 'компромисс (консенсус)', 'конфиденциальность'];
    const box = choose(g, st, shuffle([Q.r, ...K.sample(names.filter(x => x !== Q.r), 3)]), Q.r, ok => {
      F.note.innerHTML = 'Преимущества блокчейна: <b>децентрализация</b>, <b>полная прозрачность</b>, <b>конфиденциальность</b>, <b>надёжность</b>, <b>компромисс</b> (консенсус): новые данные проверяют другие участники.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('У блокчейна нет главного сервера.');
  }
  /* ---------- где применяют ---------- */
  function use(kind, done){
    F.ask.innerHTML = 'Где применяют блокчейн? Отметьте <b>все</b> подходящие и нажмите «Проверить».';
    const pick = shuffle([...K.sample(BCUSE.filter(x => x.ok), 4), ...K.sample(BCUSE.filter(x => !x.ok), 2)]);
    const T = tiles(pick); F.scene.append(T.el);
    const good = pick.filter(x => x.ok).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, ok => {
      good.forEach((t, i) => K.wait(i * 120).then(() => { t.append(h('span', {class:'mk'}, '⛓️')); K.pop(t); }));
      F.note.innerHTML = 'Больше всего блокчейн применяют в <b>банковской сфере</b>. А ещё: криптовалюты, контракты, покупки, страховые полисы, право собственности, личные данные, архивы, логистика, медицина, онлайн-голосование, интернет вещей, перепись.';
      K.after(g, st, ok, 'Верно!', 'Метка ⛓️ — там, где блокчейн применяют.', done, 2600);
    });
    g.say('Блокчейн нужен там, где важны доверие и защита записей.');
  }
  /* ---------- названия и понятия ---------- */
  function name(kind, done){
    const Q = st.name.pop();
    F.ask.textContent = Q.q;
    const L = ledger9(BCDATA.slice(0, 3)), V = chainView9(L);
    F.scene.append(V.el);
    V.cards.forEach((c, i) => K.appear(c, i * 150));
    const box = choose(g, st, shuffle(Q.o.slice()), Q.r, ok => {
      V.links.forEach((l, i) => K.wait(i * 200).then(() => K.pop(l, 1.5)));
      F.note.innerHTML = '<b>Блокчейн</b> (block — блок, chain — цепочка) — непрерывная цепочка блоков. Участники одноранговой (P2P) сети работают напрямую, данные защищает <b>криптография</b>.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Вспомните, откуда взялось слово «блокчейн».');
  }
  g.start();
  /* ---------- песочница: свои данные и майнинг ---------- */
  const sb = h('details', {class:'sb9'}, h('summary', {}, '⛓️ Песочница: измените данные блока и майните сами'));
  g.root.append(sb);
  sb.addEventListener('toggle', () => {
    if (!sb.open || sb._ok) return; sb._ok = 1;
    const L = ledger9(BCDATA), V = chainView9(L, {edit:true}), msg = h('div', {class:'msg9'});
    const upd = () => {
      V.all(); let bad = -1;
      V.cards.forEach((c, i) => {
        let b = c.querySelector('.mn9');
        if (!L.ok(i)){ if (bad < 0) bad = i; if (!b){ b = h('button', {class:'btn mn9', type:'button'}, '⛏️ Майнить'); b.onclick = async () => { b.disabled = true; await V.mineAnim(i); b.remove(); upd(); }; c.append(b); } }
        else if (b) b.remove();
      });
      msg.innerHTML = bad < 0 ? '<b style="color:var(--ok)">Вся цепочка валидна.</b> Измените сумму в блоке #1.' : `<b style="color:var(--bad)">Цепочка порвана с блока #${bad}.</b> Перемайните блоки по порядку.`;
    };
    V.cards.forEach((c, i) => c._data.addEventListener('input', () => { L.b[i].d = c._data.value; upd(); }));
    sb.append(V.el, msg); upd();
  });
}});

})();
