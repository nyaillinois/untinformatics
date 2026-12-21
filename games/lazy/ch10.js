/* Раздел 10: игры по IT-стартапам. Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ---------- общее для игр раздела ---------- */
K.css('kg-m10-css', `
.kg-m10 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-m10 .ask code,.kg-m10 .kg-opt code,.kg-m10 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-m10 .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:12px auto 0}
.kg-m10 .kg-btns.k4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:600px}
.kg-m10 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-m10 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-m10 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-m10 .xn b{color:var(--ink)}
.kg-m10 .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:540px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-m10 .tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto 8px}
.kg-m10 .tl.t2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:400px}
.kg-m10 .tl.t4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px}
.kg-m10 .tile{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,box-shadow .2s,opacity .25s}
.kg-m10 .tile i{font-style:normal;font-size:28px;line-height:34px}
.kg-m10 .tile b{font-size:13.5px;line-height:1.25;overflow-wrap:anywhere}
.kg-m10 .tile small{font-size:12px;color:var(--mut);line-height:1.25}
.kg-m10 .tile[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-m10 .tile[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-m10 .tile.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-m10 .tile.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-m10 .tile.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-m10 .tile.miss{border-color:#16a34a;border-style:dashed}
.kg-m10 .tile.dim{opacity:.4}
.kg-m10 .tile .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m10 .tile .mk.r{background:#dc2626}
.kg-m10 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m10 .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:560px;margin:8px auto 0}
.kg-m10 .chain .st9{padding:4px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;opacity:.35;transition:opacity .3s,border-color .3s,background .3s}
.kg-m10 .chain .st9.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-m10 .chain .ar9{color:var(--mut);opacity:.35;transition:opacity .3s}
.kg-m10 .chain .ar9.on{opacity:1}
@container (max-width:520px){
  .kg-m10 .kg-btns,.kg-m10 .kg-btns.k4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m10 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-m10 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-m10 .tl.t4,.kg-m10 .tl:not(.t2):not(.m3){grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m10 .tile i{font-size:24px;line-height:30px}
  .kg-m10 .tile b{font-size:12.5px}
  .kg-m10 .tile small{font-size:11px}
  .kg-m10 .exm{font-size:14px}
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

/* ===================== 10-1 Запуск стартапа: этапы, характеристики, понятия ===================== */
K.css('kg-sg-css', `
.kg-sg .sgw{display:flex;justify-content:center;align-items:flex-end;gap:18px;flex-wrap:wrap;margin:0 auto 6px}
.kg-sg .sgpl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;flex:1 1 280px;max-width:380px;align-content:start}
.kg-sg .sgpc{min-height:46px;padding:6px 8px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:700 13.5px/1.25 inherit;cursor:pointer;overflow-wrap:anywhere}
@media (hover:hover){ .kg-sg .sgpc:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-sg .sgpad{position:relative;width:170px;height:330px;flex:none;border-radius:16px;background:linear-gradient(180deg,#0f172a,#1e3a8a 70%,#334155 70%);overflow:hidden}
.kg-sg .sgpad .sgst{position:absolute;font-size:9px;color:#fff;opacity:.7}
.kg-sg .sgrk{position:absolute;left:50%;bottom:30px;width:116px;margin-left:-58px;display:flex;flex-direction:column;align-items:center}
.kg-sg .sgns{width:76px;height:40px;background:#e2e8f0;clip-path:polygon(50% 0,100% 100%,0 100%);border-bottom:2px solid #94a3b8}
.kg-sg .sgns.on{background:#f472b6}
.kg-sg .sgbd{display:flex;flex-direction:column;width:96px}
.kg-sg .sgsl{height:34px;border:2px dashed #64748b;border-bottom:0;display:grid;place-items:center;color:#94a3b8;font:800 13px Arial,Helvetica,sans-serif;background:rgba(255,255,255,.05);transition:background .3s}
.kg-sg .sgsl:last-child{border-bottom:2px dashed #64748b}
.kg-sg .sgsl.on{border-style:solid;border-color:rgba(255,255,255,.5);color:#fff}
.kg-sg .sgsl b{font-size:11px;line-height:1.1;text-align:center;padding:0 2px}
.kg-sg .sgfn{position:relative;width:96px;height:0}
.kg-sg .sgfn:before,.kg-sg .sgfn:after{content:'';position:absolute;bottom:-2px;width:22px;height:30px;background:#f472b6}
.kg-sg .sgfn:before{left:-20px;clip-path:polygon(100% 0,100% 100%,0 100%)}
.kg-sg .sgfn:after{right:-20px;clip-path:polygon(0 0,100% 100%,0 100%)}
.kg-sg .sgfl{font-size:26px;line-height:1;margin-top:-2px;opacity:0;transform-origin:top center}
.kg-sg .sgfl.on{opacity:1;animation:sgfl .18s infinite alternate}
@keyframes sgfl{from{transform:scale(1,1)}to{transform:scale(.85,1.3)}}
.kg-sg .sgcd{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font:900 44px Arial,Helvetica,sans-serif;color:#fde047;text-shadow:0 2px 10px rgba(0,0,0,.5);pointer-events:none}
.kg-sg .sgsm{position:absolute;bottom:20px;font-size:26px;pointer-events:none}
.kg-sg .sgok{position:absolute;left:8px;right:8px;top:38%;text-align:center;color:#fff;font:800 15px/1.3 Arial,Helvetica,sans-serif}
.kg-sg .sgsc{position:relative;height:110px;max-width:400px;margin:0 auto 8px;border-radius:14px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(236,72,153,.08),transparent);overflow:hidden}
.kg-sg .sgsc .e{position:absolute;transform:translate(-50%,-50%);font-size:32px;line-height:1}
.kg-sg .sgsc .e.sm{font-size:20px}
.kg-sg .sgsc .t{position:absolute;transform:translate(-50%,-50%);padding:1px 8px;border-radius:8px;background:#db2777;color:#fff;font:800 12px/18px Arial,Helvetica,sans-serif;white-space:nowrap}
.kg-sg .sgsc svg{position:absolute;inset:0;width:100%;height:100%}
.kg-sg .sgcard{width:230px;max-width:100%;margin:0 auto 8px;padding:12px;border-radius:14px;border:2px solid #db2777;background:var(--card);text-align:center}
.kg-sg .sgcard .ph{font-size:46px;line-height:1}
.kg-sg .sgcard .nm{font-weight:800;font-size:15px;min-height:20px;margin-top:6px}
.kg-sg .sgcard .qt{font-size:13px;color:var(--mut);min-height:18px}
@container (max-width:520px){
  .kg-sg .sgw{gap:10px}
  .kg-sg .sgpl{flex-basis:100%}
  .kg-sg .sgpc{font-size:12.5px;min-height:42px}
  .kg-sg .sgpad{width:160px;height:300px}
}
`);
const SGSTG = [['Pre-seed', 'есть только чётко сформированная идея', '#a855f7'], ['Seed', 'изучение рынка, подробный план, поиск инвесторов', '#6366f1'], ['Прототип', 'рабочая модель только с основными функциями', '#0ea5e9'],
  ['Альфа-версия', 'тестирование, поиск и устранение недостатков', '#14b8a6'], ['Закрытая бета', 'небольшая группа пользователей тестирует продукт', '#22c55e'], ['Открытая бета', 'выход на рынок: раскрутка, продажи', '#f59e0b']];
const SGSCN = [['💡', '✨', 'идея!'], ['🔍', '📊', 'рынок и план'], ['🛠️', '⚙️', 'первая модель'], ['🐞', '✅', 'баги исправлены'], ['👥', '💬', '10 тестировщиков'], ['📢', '🌍', 'продажи по всему миру']];
const SGTRAIT = [
  {q:'Snapchat вырос от 0 до 100 млн пользователей менее чем за 5 лет.', r:'быстрый рост', sc:'grow'},
  {q:'Поисковики были и до Google, но алгоритм Ларри Пейджа и Сергея Брина учитывал авторитет страницы.', r:'инновационное решение', sc:'innov'},
  {q:'Первая идея не сработала — команда сменила направление на 180° (pivot).', r:'гибкость', sc:'pivot'},
  {q:'Венчурный фонд дал деньги на развитие и стал совладельцем компании.', r:'финансирование для роста', sc:'money'},
];
const SGWHO = [
  {q:'Кто ввёл термин «стартап» и сам создал 8 успешных стартапов?', r:'Стив Бланк', o:['Стив Бланк', 'Пол Грэм', 'Ларри Пейдж', 'Билл Гейтс'], ph:'🧑‍💼', qt:'«Стартап — временная организация»'},
  {q:'Кто сказал «Стартап = рост»? Он сооснователь фонда Y Combinator.', r:'Пол Грэм', o:['Пол Грэм', 'Стив Бланк', 'Сергей Брин', 'Марк Цукерберг'], ph:'🧔', qt:'«Стартап = рост»'},
  {q:'Кто придумал алгоритм поиска Google, учитывающий авторитет страницы?', r:'Ларри Пейдж и Сергей Брин', o:['Ларри Пейдж и Сергей Брин', 'Стив Бланк и Пол Грэм', 'Билл Гейтс и Пол Аллен', 'Стив Джобс и Стив Возняк'], ph:'👨‍💻👨‍💻', qt:'поиск с учётом авторитета страницы'},
];
const SGTERM = [
  {q:'Самая простая версия продукта, которую уже можно показать пользователям, чтобы проверить идею.', r:'MVP'},
  {q:'Смена направления стартапа, если первая идея не сработала.', r:'pivot'},
  {q:'Программа, которая помогает молодым стартапам быстро вырасти.', r:'акселератор'},
  {q:'Технопарк в Казахстане, который поддерживает стартапы.', r:'Astana Hub'},
  {q:'Рисковый капитал, который вкладывают в стартапы.', r:'венчурный капитал'},
  {q:'Временная организация, которая ищет свою рентабельную бизнес-модель.', r:'стартап'},
  {q:'Тот, кто вкладывает деньги в стартап и становится его совладельцем.', r:'инвестор'},
];
const SGFAM = [{k:'wiki', i:'📚', b:'Википедия', ok:1}, {k:'yt', i:'▶️', b:'YouTube', ok:1}, {k:'ig', i:'📸', b:'Instagram', ok:1}, {k:'tw', i:'🐦', b:'Twitter', ok:1},
  {k:'gg', i:'🔎', b:'Google', ok:1}, {k:'sc', i:'👻', b:'Snapchat', ok:1}, {k:'ms', i:'🪟', b:'Microsoft', ok:1},
  {k:'can', i:'🍽️', b:'школьная столовая'}, {k:'park', i:'🌳', b:'городской парк'}, {k:'kiosk', i:'🗞️', b:'газетный киоск'}];

ENT.game('stages', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m10 kg-sg', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.mode = g.round % 2 ? 'name' : 'desc';
    st.trait = shuffle(SGTRAIT.slice()); st.who = shuffle(SGWHO.slice()); st.term = shuffle(SGTERM.slice()); st.stg = shuffle(SGSTG.map((_, i) => i));
    const plan = ['rocket', 'desc', 'trait', 'who', 'term', 'famous', 'trait', 'term'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({rocket, desc, trait, who, term, famous})[kind](kind, next); },
      () => g.finish({say:'Этапы стартапа: Pre-seed (идея) → Seed (рынок и план) → Прототип → Альфа-версия → Закрытая бета → Открытая бета (выход на рынок). Характеристики: быстрый рост, инновационное решение, гибкость, финансирование для роста. Термин ввёл Стив Бланк, «Стартап = рост» — Пол Грэм.'}));
  }
  /* ---------- ракета из шести ступеней ---------- */
  function rocket(kind, done){
    const byName = st.mode === 'name';
    F.ask.innerHTML = `Соберите ракету стартапа: нажимайте на ${byName ? 'этапы' : 'описания этапов'} <b>по порядку</b> — от идеи до выхода на рынок.`;
    const pool = h('div', {class:'sgpl'}), pad = h('div', {class:'sgpad'}), rk = h('div', {class:'sgrk'});
    for (let i = 0; i < 14; i++) pad.append(h('span', {class:'sgst', style:`left:${K.rint(4, 94)}%;top:${K.rint(3, 62)}%`}, '✦'));
    const nose = h('div', {class:'sgns'}), slots = SGSTG.map((s, i) => h('div', {class:'sgsl'}, String(i + 1)));
    const fl = h('div', {class:'sgfl'}, '🔥');
    rk.append(nose, h('div', {class:'sgbd'}, ...slots.slice().reverse()), h('div', {class:'sgfn'}), fl);
    pad.append(rk);
    F.scene.append(h('div', {class:'sgw'}, pool, pad));
    const order = shuffle(SGSTG.map((_, i) => i));
    let next = 0;
    const draw = () => pool.replaceChildren(...order.filter(i => i >= next).map(i => {
      const c = K.tt(h('button', {class:'sgpc', type:'button'}, byName ? SGSTG[i][0] : SGSTG[i][1]), i === next);
      c.onclick = () => pick(i, c);
      return c;
    }));
    const pick = async (i, c) => {
      if (st.busy) return; g.clock();
      if (i !== next){
        K.shake(c); g.bad(`Сначала другой этап. Подсказка: ${byName ? SGSTG[next][1] : '«' + SGSTG[next][0] + '»'}.`, false);
        await K.wait(420); if (g.alive()) draw(); return;
      }
      st.busy = true;
      await chipFly(g.root, c, slots[i], SGSTG[i][0], {pop:false, color:SGSTG[i][2]});
      slots[i].classList.add('on'); slots[i].style.background = SGSTG[i][2]; slots[i].replaceChildren(h('b', {}, SGSTG[i][0])); K.pop(slots[i]);
      next++;
      if (next < SGSTG.length){ g.say(`✓ ${SGSTG[i][0]} — ${SGSTG[i][1]}.`, 'ok'); st.busy = false; draw(); return; }
      pool.replaceChildren();
      nose.classList.add('on'); K.pop(nose);
      fl.classList.add('on');
      const cd = h('div', {class:'sgcd'}); pad.append(cd);
      for (const t of ['3', '2', '1']){ cd.textContent = t; K.pop(cd, 1.4); await K.wait(420); }
      cd.remove();
      for (let k = 0; k < 5; k++){ const s = h('span', {class:'sgsm', style:`left:${20 + k * 15}%`}, '💨'); pad.append(s); K.anim(s, [{transform:'translate(-50%,0) scale(.6)', opacity:1}, {transform:`translate(${(k - 2) * 14 - 50}%,-10px) scale(1.6)`, opacity:0}], {duration:1200, fill:'forwards'}); }
      await K.anim(rk, [{transform:'translateY(0)'}, {transform:'translateY(5px)', offset:.12}, {transform:'translateY(-430px)'}], {duration:1500, easing:'cubic-bezier(.5,0,.8,.2)', fill:'forwards'});
      pad.append(h('div', {class:'sgok'}, '🚀 Стартап вышел на рынок!'));
      K.confetti(pad, 36);
      F.note.innerHTML = 'Pre-seed → Seed → Прототип → Альфа-версия → Закрытая бета → Открытая бета. Пропускать этапы не рекомендуется: можно допустить ошибки, ведущие к финансовым потерям.';
      K.after(g, st, true, 'Ракета стартапа взлетела!', '', done, 2800);
    };
    draw();
    g.say('Ракета собирается снизу вверх: первая ступень — самый первый этап.');
  }
  /* ---------- этап по описанию ---------- */
  async function desc(kind, done){
    const i = st.stg.pop(), [nm, ds] = SGSTG[i], [a, b, cap] = SGSCN[i];
    F.ask.textContent = 'Какой это этап развития стартапа?';
    F.scene.append(h('div', {class:'exm'}, ds[0].toUpperCase() + ds.slice(1) + '.'));
    const sc = h('div', {class:'sgsc'}), A = h('span', {class:'e', style:'left:30%;top:46%'}, a), B = h('span', {class:'e', style:'left:70%;top:46%'}, b);
    sc.append(A, B); F.scene.append(sc);
    await K.wait(200); K.pop(A, 1.3); await K.wait(250);
    await chipFly(g.root, A, B, a, {color:'transparent', pop:false, ms:500}); K.pop(B, 1.4);
    const t = h('span', {class:'t', style:'left:50%;top:84%'}, cap); sc.append(t); K.appear(t);
    if (!g.alive()) return;
    const opts = shuffle([nm, ...K.sample(SGSTG.filter(x => x[0] !== nm).map(x => x[0]), 3)]);
    const box = choose(g, st, opts, nm, ok => {
      F.note.innerHTML = `<b>${nm}</b> — ${ds}. ${i ? `Перед ним идёт этап «${SGSTG[i - 1][0]}»` : 'Это самый первый этап'}${i < 5 ? `, после него — «${SGSTG[i + 1][0]}».` : ', это выход на рынок.'}`;
      K.after(g, st, ok, 'Верно!', `Это ${nm}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Вспомните ракету: шесть ступеней по порядку.');
  }
  /* ---------- характеристики стартапа ---------- */
  async function trait(kind, done){
    const Q = st.trait.pop() || K.pick(SGTRAIT);
    F.ask.textContent = 'Какая характеристика стартапа здесь видна?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const sc = h('div', {class:'sgsc'}); F.scene.append(sc);
    const put = (t, x, y, c = '') => { const e = h('span', {class:'e ' + c, style:`left:${x}%;top:${y}%`}, t); sc.append(e); return e; };
    const tag = (t, x, y) => { const e = h('span', {class:'t', style:`left:${x}%;top:${y}%`}, t); sc.append(e); K.pop(e); return e; };
    if (Q.sc === 'grow'){
      const S = K.s, sv = S('svg', {viewBox:'0 0 400 110', preserveAspectRatio:'none'});
      const pl = S('polyline', {points:'20,100 120,96 200,88 260,70 310,40 360,12', fill:'none', stroke:'#db2777', 'stroke-width':5, 'stroke-linejoin':'round', 'stroke-dasharray':420, 'stroke-dashoffset':420});
      sv.append(pl); sc.append(sv);
      const t = tag('0 пользователей', 28, 22);
      await Promise.all([K.anim(pl, [{strokeDashoffset:420}, {strokeDashoffset:0}], {duration:1200, fill:'forwards'}), countTo(t, 0, 100, 1200, n => n + ' млн пользователей')]);
    } else if (Q.sc === 'innov'){
      put('🔎', 18, 50); const pages = ['📄', '📄', '📄'].map((p, i) => put(p, 50 + i * 16, 50, 'sm'));
      await K.wait(300);
      for (const [i, p] of pages.entries()){ p.textContent = ['⭐', '📄', '⭐⭐'][i]; K.pop(p, 1.4); await K.wait(200); }
      tag('важные страницы — выше', 66, 84);
    } else if (Q.sc === 'pivot'){
      const a = put('➡️', 40, 50); put('🧱', 62, 50); await K.wait(400);
      await K.anim(a, [{transform:'translate(-50%,-50%) rotate(0)'}, {transform:'translate(-50%,-50%) rotate(180deg)'}], {duration:700, fill:'forwards'});
      tag('новое направление', 40, 84);
    } else {
      const inv = put('🏦', 18, 46), sp = put('🚀', 78, 46);
      for (let k = 0; k < 3; k++) await chipFly(g.root, inv, sp, '💰', {color:'transparent', ms:450, pop:false});
      K.pop(sp, 1.3); tag('инвестор = совладелец', 50, 84);
    }
    if (!g.alive()) return;
    const box = choose(g, st, shuffle(['быстрый рост', 'инновационное решение', 'гибкость', 'финансирование для роста']), Q.r, ok => {
      F.note.innerHTML = 'Характеристики стартапа: <b>быстрый рост</b> (масштабируемая бизнес-модель), <b>инновационное решение</b>, <b>гибкость</b> (pivot — смена направления), <b>финансирование для роста</b> (венчурные фонды, бизнес-ангелы).';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Пол Грэм говорил: «Стартап = рост».');
  }
  /* ---------- кто есть кто ---------- */
  function who(kind, done){
    const Q = st.who.pop();
    F.ask.textContent = Q.q;
    const card = h('div', {class:'sgcard'}, h('div', {class:'ph'}, '❓'), h('div', {class:'nm'}, ''), h('div', {class:'qt'}, ''));
    F.scene.append(card);
    const box = choose(g, st, shuffle(Q.o.slice()), Q.r, async ok => {
      await K.anim(card, [{transform:'rotateY(0)'}, {transform:'rotateY(90deg)'}], {duration:220, fill:'forwards'});
      card.querySelector('.ph').textContent = Q.ph; card.querySelector('.nm').textContent = Q.r; card.querySelector('.qt').textContent = Q.qt;
      await K.anim(card, [{transform:'rotateY(90deg)'}, {transform:'rotateY(0)'}], {duration:260, fill:'forwards'});
      K.burst(card, 10);
      F.note.innerHTML = 'Термин «стартап» ввёл <b>Стив Бланк</b>. <b>Пол Грэм</b> (Y Combinator): «Стартап = рост». Google создали <b>Ларри Пейдж и Сергей Брин</b>.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Зал славы стартапов.');
  }
  /* ---------- понятия ---------- */
  function term(kind, done){
    const Q = st.term.pop();
    F.ask.textContent = 'Как это называется?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const names = SGTERM.map(x => x.r);
    const box = choose(g, st, shuffle([Q.r, ...K.sample(names.filter(x => x !== Q.r), 3)]), Q.r, ok => {
      F.note.innerHTML = '<b>MVP</b> — минимально жизнеспособный продукт. <b>Pivot</b> — смена направления. <b>Акселератор</b> и инкубатор помогают молодым стартапам. В Казахстане стартапы поддерживает <b>Astana Hub</b>. Венчурный капитал — рисковый.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Словарик стартапера.');
  }
  /* ---------- известные стартапы ---------- */
  function famous(kind, done){
    F.ask.innerHTML = 'Какие из них начинались как IT-стартапы? Отметьте <b>все</b> и нажмите «Проверить».';
    const pick = shuffle([...K.sample(SGFAM.filter(x => x.ok), 4), ...K.sample(SGFAM.filter(x => !x.ok), 2)]);
    const T = tiles(pick); F.scene.append(T.el);
    const good = pick.filter(x => x.ok).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, ok => {
      good.forEach((t, i) => K.wait(i * 130).then(() => { t.append(h('span', {class:'mk'}, '🚀')); K.pop(t); }));
      F.note.innerHTML = 'Самые известные IT-стартапы: Википедия, YouTube, Instagram, Twitter, Microsoft, Google, Snapchat. Большинство стартапов — в сфере IT.';
      K.after(g, st, ok, 'Верно!', 'Ракетой отмечены IT-стартапы.', done, 2500);
    });
    g.say('Многие гиганты начинали с маленькой команды.');
  }
  g.start();
}});

/* ===================== 10-2 Народная копилка: краудфандинг ===================== */
K.css('kg-cw-css', `
.kg-cw .pig10{display:flex;justify-content:center;align-items:center;gap:4px;min-height:26px;margin:0 auto 4px;font-size:13.5px;color:var(--mut)}
.kg-cw .pig10 i{font-style:normal;font-size:20px}
.kg-cw .pig10 .sls10{display:inline-flex;gap:2px}
.kg-cw .pig10 .sls10 span{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;border:2px dashed var(--line);font-size:11px;line-height:1}
.kg-cw .pig10 .sls10 span.on{border:0}
.kg-cw .cmp10{max-width:420px;margin:0 auto;padding:8px 10px;border-radius:14px;background:var(--card);border:2px solid var(--line);text-align:left;box-shadow:0 6px 16px rgba(15,23,42,.1)}
.kg-cw .cmp10 .ttl10{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14.5px;line-height:1.25}
.kg-cw .cmp10 .ttl10 i{font-style:normal;font-size:28px}
.kg-cw .pr10{height:12px;margin-top:8px;border-radius:6px;background:rgba(148,163,184,.3);overflow:hidden}
.kg-cw .pr10 span{display:block;width:0;height:100%;border-radius:6px;background:linear-gradient(90deg,#22c55e,#16a34a)}
.kg-cw .inf10{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;margin-top:4px;font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums}
.kg-cw .inf10 b{color:var(--ink)}
.kg-cw .bk10{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:300px;margin:10px auto 0}
.kg-cw .bk10 span{position:relative;display:flex;flex-direction:column;align-items:center;font-size:22px;line-height:28px}
.kg-cw .bk10 span em{min-height:18px;font-style:normal;font-size:14px;line-height:18px}
.kg-cw .cap10b{text-align:center;margin-top:8px;font-size:13px;line-height:1.35;color:var(--mut)}
.kg-cw .cap10b b{color:var(--ink)}
.kg-cw .won10{width:fit-content;margin:6px auto 0;padding:1px 10px;border-radius:9px;background:#16a34a;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif}
.kg-cw .rc10{width:fit-content;max-width:100%;margin:0 auto;padding:8px 14px;border-radius:12px;background:var(--card);border:2px solid #16a34a;font-weight:700;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.12)}
.kg-cw .rc10 i{font-style:normal;font-size:24px;margin-right:6px;vertical-align:middle}
.kg-cw .zw10{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:460px;margin:8px auto 0}
.kg-cw .zc10{min-height:110px;padding:8px 6px;border:2px dashed var(--line);border-radius:14px;text-align:center;transition:border-color .2s,background .2s}
.kg-cw .zc10 i{display:block;font-style:normal;font-size:28px;line-height:34px}
.kg-cw .zc10 b{display:block;font-size:14px}
.kg-cw .zc10 small{display:block;font-size:12px;line-height:1.3;color:var(--mut)}
.kg-cw .zc10[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-cw .zc10[data-tap]:hover{border-color:#86efac;background:rgba(34,197,94,.08)} }
.kg-cw .zc10.ok{border-style:solid;border-color:#16a34a;background:rgba(34,197,94,.12)}
.kg-cw .zc10.bad{border-style:solid;border-color:#dc2626;background:rgba(239,68,68,.12)}
.kg-cw .zc10 .it10{display:inline-block;margin-top:4px;padding:1px 6px;border-radius:7px;background:var(--card);border:1px solid var(--line);font-size:11.5px}
.kg-cw .brw10{max-width:360px;margin:0 auto;border:2px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card);text-align:left}
.kg-cw .brw10 .adr10{display:flex;align-items:center;gap:6px;padding:5px 8px;background:rgba(148,163,184,.16);font:600 12.5px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-cw .brw10 .adr10 span{flex:1;min-height:18px;padding:1px 8px;border-radius:9px;background:var(--card);border:1px solid var(--line)}
.kg-cw .brw10 .bdy10{display:flex;gap:10px;align-items:center;padding:10px 12px;font-size:14px;line-height:1.4}
.kg-cw .brw10 .bdy10 i{flex:none;font-style:normal;font-size:30px}
.kg-cw .wd10{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px;min-height:50px}
.kg-cw .wc10{padding:6px 14px;border-radius:12px;background:var(--card);border:2px solid #16a34a;font:800 18px/1.2 Arial,Helvetica,sans-serif;box-shadow:0 6px 14px rgba(15,23,42,.12)}
.kg-cw .wc10 small{display:block;font:600 12px/1.2 Arial,Helvetica,sans-serif;color:var(--mut);text-align:center}
.kg-cw .fl10b{display:flex;justify-content:space-around;align-items:flex-start;max-width:360px;margin:0 auto}
.kg-cw .nd10b{display:flex;flex-direction:column;align-items:center;width:90px;text-align:center;font-size:11.5px;line-height:1.2;color:var(--mut)}
.kg-cw .nd10b i{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;background:var(--card);border:2px solid var(--line);font-style:normal;font-size:28px}
@container (max-width:520px){
  .kg-cw .bk10 span{font-size:19px;line-height:24px}
  .kg-cw .zc10 b{font-size:13px}
  .kg-cw .zc10{padding:8px 4px}
  .kg-cw .zc10 small{font-size:11.5px}
  .kg-cw .nd10b{width:72px}
  .kg-cw .nd10b i{width:46px;height:46px;font-size:24px}
}
`);
const CRM10 = [
  {k:'char', n:'благотворительность', e:'<b>Благотворительность (пожертвование)</b>: вкладчик ничего не получает — помогает добровольно, из альтруизма.',
    p:[['🐾', 'Корм и лечение для собак из приюта', 1000000], ['🌳', 'Посадить парк у школы', 600000]], back:null, cap:'Вкладчики <b>ничего не получили</b> взамен — просто помогли.'},
  {k:'gift', n:'нефинансовое вознаграждение', e:'<b>Нефинансовое вознаграждение</b>: вкладчик получает сувенир, благодарность, имя в титрах.',
    p:[['🎬', 'Мультфильм на казахском языке', 3000000], ['📚', 'Комикс о Великом шёлковом пути', 800000]], back:['👕', 'футболка'], cap:'Каждый получил <b>сувенир и имя в титрах</b>, но не деньги.'},
  {k:'pre', n:'предварительный заказ', e:'<b>Предварительный заказ (предпродажа)</b>: вкладчик получает продукт раньше всех и дешевле.',
    p:[['🎮', 'Игра про батыров', 2000000], ['⌚', 'Умные часы для школьников', 5000000]], back:['📦', 'раньше и −30%'], cap:'Вкладчики <b>первыми получили продукт</b> со скидкой.'},
  {k:'loan', n:'привлечение заёмного капитала', e:'<b>Заёмный капитал</b>: вкладчик даёт деньги в долг и получает их обратно с процентами.',
    p:[['☕', 'Кофейня рядом со школой', 4000000], ['🚲', 'Прокат велосипедов в парке', 2500000]], back:['💵', '+10%'], cap:'Через год вкладчикам <b>вернули деньги с процентами</b>.'},
  {k:'eq', n:'привлечение акционерного капитала', e:'<b>Акционерный капитал</b>: вкладчик получает долю (акции) компании.',
    p:[['🚀', 'Стартап доставки еды', 10000000], ['🤖', 'Школа робототехники', 6000000]], back:['📜', 'доля'], cap:'Вкладчики стали <b>совладельцами</b>: у каждого доля компании.'},
];
const BK10 = ['👩', '👨', '👧', '👦', '🧑', '👵', '👴', '🧒', '👱', '🧔'];
async function campaign10(g, sc, M){
  const [ic, nm, goal] = K.pick(M.p);
  const fill = h('span'), sum = h('b', {}, '0 ₸'), days = h('b', {}, '30');
  const card = h('div', {class:'cmp10'}, h('div', {class:'ttl10'}, h('i', {}, ic), nm), h('div', {class:'pr10'}, fill),
    h('div', {class:'inf10'}, h('span', {}, 'собрано ', sum, ' из ' + tg(goal)), h('span', {}, '📅 осталось ', days, ' дн.')));
  const B = shuffle(BK10.slice()).map(x => h('span', {}, x, h('em')));
  sc.append(card, h('div', {class:'bk10'}, ...B));
  await K.wait(350);
  let got = 0;
  for (let k = 0; k < B.length; k++){
    if (!sc.isConnected) return;
    chipFly(g.root, B[k], card, '🪙', {color:'#f59e0b', ms:440, pop:false}).then(() => {
      const g0 = got; got = Math.round(goal * (k + 1) / B.length);
      fill.style.width = (got / goal * 100) + '%'; countTo(sum, g0, got, 250, tg); days.textContent = String(30 - (k + 1) * 3);
    });
    await K.wait(150);
  }
  await K.wait(700); if (!sc.isConnected) return;
  sum.textContent = tg(goal); fill.style.width = '100%';
  const won = h('div', {class:'won10'}, '✅ Цель достигнута!'); card.append(won); K.pop(won, 1.3);
  await K.wait(400);
  if (M.back){
    await Promise.all(B.map((b, k) => K.wait(k * 70).then(() => chipFly(g.root, card, b, M.back[0], {color:'#16a34a', ms:460, pop:false})).then(() => { b.lastChild.textContent = M.back[0]; K.pop(b, 1.3); })));
  } else {
    B.forEach((b, k) => K.wait(k * 60).then(() => { b.lastChild.textContent = '❤️'; K.pop(b, 1.2); }));
    await K.wait(B.length * 60 + 200);
  }
  sc.append(h('div', {class:'cap10b', html:M.cap}));
}
const PLAT10 = [
  {n:'Kickstarter', u:'kickstarter.com', i:'🎨', d:'Одна из крупнейших мировых площадок для креативных проектов: игры, приложения, технологии, дизайн — с предзаказами.'},
  {n:'IndieGoGo', u:'indiegogo.com', i:'🌍', d:'Площадка для любых идей без ограничения по категории; требования к стране мягкие — нужен только банковский счёт.'},
  {n:'Crowdrise', u:'crowdrise.com', i:'🤲', d:'Площадка для сбора средств на благотворительность.'},
  {n:'OpenIDEO', u:'openideo.com', i:'💡', d:'Площадка для разработки новых идей и концепций.'},
  {n:'BariBirge.kz', u:'baribirge.kz', i:'🇰🇿', d:'Первая краудфандинговая платформа в Казахстане: 23 проекта за первый год.'},
  {n:'Starttime.kz', u:'starttime.kz', i:'⏱️', d:'Казахстанская платформа: пользователей называют «вкладчиками», они покупают продукт-вознаграждение.'},
];
const WORD10 = [
  {q:'Что означает английское слово «crowd»?', r:'толпа', o:['финансирование', 'облако', 'компания']},
  {q:'Что означает английское слово «funding»?', r:'финансирование', o:['толпа', 'развлечение', 'фундамент']},
  {q:'Как называют людей, которые вкладывают деньги в проект на краудфандинге?', r:'бэккеры', o:['хакеры', 'блогеры', 'брокеры']},
];

ENT.game('crowd', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m10 kg-cw', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false;
    st.slots = Array.from({length:8}, () => h('span'));
    g.stage.append(h('div', {class:'pig10'}, h('i', {}, '🐷'), 'Копилка класса:', h('span', {class:'sls10'}, ...st.slots)));
    F = frame(g); st.go = F.go;
    st.mq = shuffle(CRM10.slice()); st.pq = shuffle(PLAT10.slice()); st.wq = K.pick(WORD10); st.bf = K.pick([0, 1]);
    st.gq = shuffle(CRM10.slice());
    const plan = ['campaign', 'group', 'platform', 'word', 'campaign', 'platform', 'before', 'campaign'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({campaign, group, platform, word, before})[kind](next); },
      () => g.finish({say:'Краудфандинг (crowd — толпа, funding — финансирование) — сбор небольших сумм с большого числа людей через Интернет. Вкладчиков называют бэккерами. 5 моделей Брэдфорда: благотворительность, нефинансовое вознаграждение, предзаказ (1–3 — патронажные), заёмный и акционерный капитал (4–5 — краудинвестинг).'}));
  }
  function coin(from, ok){
    if (!ok) return;
    const s = st.slots[Math.min(7, g.done)];
    chipFly(g.root, from, s, '🪙', {color:'#f59e0b', ms:600}).then(() => { s.textContent = '🪙'; s.classList.add('on'); K.pop(s, 1.6); });
  }
  const scene = () => { const sc = h('div', {class:'scn10'}); F.scene.append(sc); return sc; };
  function quiz(done, ask, list, right, play, e, hint, after){
    F.ask.textContent = ask;
    const box = choose(g, st, list, right, async (ok, b) => {
      coin(b, ok);
      await play; if (!g.alive()) return;
      if (after) await after();
      F.note.innerHTML = e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say(hint);
  }
  function campaign(done){
    const M = st.mq.pop();
    quiz(done, 'Сбор удался! Что получили вкладчики? Какая это модель краудфандинга?', shuffle(CRM10.map(x => x.n)), M.n, campaign10(g, scene(), M), M.e,
      'Смотрите, что прилетело вкладчикам обратно: ничего, сувенир, сам продукт, деньги с процентами или доля компании?');
  }
  function group(done){
    const M = st.gq.pop();
    F.ask.textContent = 'Это патронажный краудфандинг или инвестиционный? Нажмите на зону.';
    const card = h('div', {class:'rc10'}, h('i', {}, M.back ? M.back[0] : '❤️'), M.n);
    const pat = M.k === 'char' || M.k === 'gift' || M.k === 'pre';
    const Z = [h('div', {class:'zc10'}, h('i', {}, '🤲'), h('b', {}, 'Патро\u00adнажный'), h('small', {}, 'вкладчик почти ничего не получает финансово')),
      h('div', {class:'zc10'}, h('i', {}, '📈'), h('b', {}, 'Инвести\u00adционный'), h('small', {}, 'краудинвестинг: есть финансовое вознаграждение'))];
    F.scene.append(card, h('div', {class:'zw10'}, ...Z));
    const right = Z[pat ? 0 : 1];
    tapPick(g, st, Z, right, async (ok, z) => {
      z.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(z); }
      coin(z, ok);
      await K.fly(card, right, g.root, {scale:.45, duration:560});
      card.style.visibility = 'hidden';
      const it = h('span', {class:'it10'}, M.n); right.append(it); K.appear(it);
      F.note.innerHTML = 'Модели 1–3 (благотворительность, нефинансовое вознаграждение, предзаказ) — <b>патронажный</b> краудфандинг. Модели 4–5 (заёмный и акционерный капитал) — <b>инвестиционный</b>, или <b>краудинвестинг</b>.';
      K.after(g, st, ok, 'Верно!', 'Правильная зона подсвечена зелёным.', done, 2400);
    });
    g.say('Получает ли вкладчик деньги или долю — или нет?');
  }
  function platform(done){
    const P = st.pq.pop(), sc = scene();
    const ad = h('span', {}, ''), brw = h('div', {class:'brw10'}, h('div', {class:'adr10'}, '🔒', ad), h('div', {class:'bdy10'}, h('i', {}, P.i), h('span', {}, P.d)));
    sc.append(brw);
    const others = shuffle(PLAT10.filter(x => x !== P).map(x => x.n)).slice(0, 3);
    quiz(done, 'Какая это краудфандинговая платформа?', shuffle([P.n, ...others]), P.n, K.wait(200), `<b>${esc(P.n)}</b>. ${esc(P.d)}`,
      'Мировые: Kickstarter, IndieGoGo, Crowdrise, OpenIDEO. Казахстанские: BariBirge.kz, Starttime.kz.',
      async () => { await typeIn(ad, P.u, 45); K.pop(brw, 1.04); });
  }
  function word(done){
    const W = st.wq, sc = scene();
    const a = h('div', {class:'wc10'}, '👥 crowd', h('small', {}, '?')), b = h('div', {class:'wc10'}, '💰 funding', h('small', {}, '?'));
    const box = h('div', {class:'wd10'}, a, h('b', {}, '+'), b);
    sc.append(box);
    quiz(done, W.q, shuffle([W.r, ...W.o]), W.r, K.wait(200),
      '<b>Краудфандинг</b> (crowd — «толпа», funding — «финансирование») — народное финансирование: небольшие суммы от большого числа людей через Интернет. Вкладчиков называют <b>бэккерами</b> (спонсорами, донорами).',
      'Краудфандинг — это когда «скидывается» много людей.',
      async () => {
        a.lastChild.textContent = 'толпа'; b.lastChild.textContent = 'финансирование'; K.pop(a); K.pop(b);
        await K.wait(500);
        const m = h('div', {class:'wc10', style:'border-color:#f59e0b'}, '🤝 краудфандинг', h('small', {}, 'народное финансирование'));
        await Promise.all([K.fly(a, box, g.root, {scale:.6, duration:500}), K.fly(b, box, g.root, {scale:.6, duration:500})]);
        box.replaceChildren(m); K.pop(m, 1.2); K.burst(m, 10);
      });
  }
  function before(done){
    const rd = st.bf === 0, sc = scene();
    const N = rd ? [['🏢', 'компания'], ['🔬', 'своя лаборатория'], ['💡', 'новый продукт']] : [['💼', 'венчурный инвестор'], ['🚀', 'стартап'], ['💡', 'новый продукт']];
    const E = N.map(([i, t]) => h('div', {class:'nd10b'}, h('i', {}, i), t));
    sc.append(h('div', {class:'fl10b'}, ...E));
    const play = (async () => {
      await K.wait(400);
      await chipFly(g.root, E[0], E[1], rd ? '💰 свои деньги' : '💰 рисковый капитал', {color:'#f59e0b', ms:620});
      if (!rd) await chipFly(g.root, E[1], E[0], '📜 доля в компании', {color:'#7c3aed', ms:620});
      await chipFly(g.root, E[1], E[2], '⚙️', {color:'#16a34a', ms:500});
      sc.append(h('div', {class:'cap10b', html:rd ? 'Компания вкладывает <b>собственные или заёмные средства</b> в свои исследования и разработки.' : 'Инвестор рискует деньгами и получает <b>долю в компании</b>.'}));
    })();
    const right = rd ? 'собственные средства компании (R&D)' : 'венчурные инвесторы';
    quiz(done, 'Так финансировали инновации до краудфандинга. Какой это способ?', shuffle(['собственные средства компании (R&D)', 'венчурные инвесторы', 'краудфандинг', 'благотворительный фонд']), right, play,
      'Раньше было два способа: компания вкладывала свои или заёмные деньги в <b>R&amp;D</b> (research and development), или <b>венчурные инвесторы</b> давали рисковый капитал за долю в компании.',
      'Чьи это деньги — самой компании или внешнего инвестора?');
  }
  g.start();
}});

/* ===================== 10-3 Продвижение и продажи ===================== */
K.css('kg-pm-css', `
.kg-pm .cash10{display:flex;justify-content:center;align-items:center;gap:6px;margin:0 auto 4px;font-size:13.5px;color:var(--mut)}
.kg-pm .cash10 i{font-style:normal;font-size:20px;line-height:24px}
.kg-pm .cash10 b{color:#16a34a;font-size:15px;font-variant-numeric:tabular-nums}
.kg-m10 .scn10{position:relative;max-width:480px;margin:14px auto 8px;padding:16px 8px 10px;border-radius:16px;border:2px solid var(--line);background:linear-gradient(180deg,rgba(56,189,248,.14),rgba(56,189,248,.03))}
.kg-m10 .lab10{position:absolute;left:50%;top:-13px;transform:translateX(-50%);max-width:94%;overflow:hidden;text-overflow:ellipsis;padding:0 10px;border-radius:10px;background:#0284c7;color:#fff;font:800 12.5px/22px Arial,Helvetica,sans-serif;white-space:nowrap;box-shadow:0 3px 8px rgba(2,132,199,.35);z-index:1}
.kg-m10 .ac10{display:inline-flex;flex-direction:column;align-items:center;min-width:0}
.kg-m10 .ac10 i{font-style:normal;font-size:30px;line-height:36px}
.kg-m10 .ac10 small{font-size:11px;color:var(--mut);line-height:1.2;text-align:center}
.kg-m10 .row10{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px}
.kg-m10 .row10+.row10{margin-top:8px}
.kg-m10 .ppl10{display:grid;grid-template-columns:repeat(5,26px);gap:3px;justify-content:center}
.kg-m10 .ppl10 span{font-size:21px;line-height:26px;text-align:center;opacity:.4;transition:opacity .3s}
.kg-m10 .ppl10 span.on{opacity:1}
.kg-m10 .ppl10 span.off{opacity:.15}
.kg-pm .tv10{width:120px;padding:6px 4px;border:3px solid #334155;border-radius:10px;background:#0f172a;color:#fde047;text-align:center;font:700 12px/1.3 Arial,Helvetica,sans-serif}
.kg-pm .tv10 i{display:block;font-style:normal;font-size:28px;line-height:34px}
.kg-m10 .cnt10{text-align:center;margin-top:8px;font-size:13px;color:var(--mut);line-height:1.35}
.kg-m10 .cnt10 b{color:var(--ink);font-size:14.5px;font-variant-numeric:tabular-nums}
.kg-m10 .cnt10 b.r10{color:#dc2626}
.kg-m10 .x10{color:#dc2626;font:900 22px/1 Arial,Helvetica,sans-serif}
.kg-pm .shop10{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;gap:6px;align-items:end}
.kg-pm .dlg10{display:flex;flex-direction:column;gap:5px;min-height:64px;justify-content:flex-end}
.kg-m10 .bb10{max-width:92%;padding:5px 9px;border-radius:12px 12px 12px 3px;border:2px solid var(--line);background:var(--card);font-size:13px;line-height:1.3;align-self:flex-start;text-align:left}
.kg-m10 .bb10.r{align-self:flex-end;border-radius:12px 12px 3px 12px;background:rgba(14,165,233,.14);border-color:rgba(14,165,233,.45)}
.kg-m10 .row10 .bb10{max-width:170px}
.kg-pm .shelf10{display:flex;justify-content:space-between;align-items:flex-end;margin-top:8px;padding:2px 6px 0;border-bottom:4px solid #a16207}
.kg-pm .its10{display:flex;gap:3px;font-size:21px;line-height:28px}
.kg-pm .its10 span{transition:opacity .25s}
.kg-pm .its10 span.gone{opacity:.12}
.kg-pm .reg10{font-size:23px;line-height:28px}
.kg-pm .cal10{width:fit-content;margin:0 auto 6px;padding:1px 10px;border-radius:9px;background:var(--card);border:2px solid #f59e0b;font-size:13px;font-weight:700}
.kg-pm .spec10{width:fit-content;margin:8px auto 0;padding:4px 12px;border-radius:10px;border:2px solid #0ea5e9;background:rgba(14,165,233,.1);font-size:13.5px}
.kg-pm .rcp10{width:fit-content;margin:8px auto 0;padding:6px 12px;border-radius:4px;background:#fff;color:#111827;border:1px dashed #94a3b8;font:12.5px/1.45 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-align:center;box-shadow:0 3px 8px rgba(15,23,42,.12)}
.kg-pm .rcp10 span{display:block}
.kg-pm .rcp10 .pd10{color:#15803d;font-weight:700}
.kg-pm .np10{width:150px;padding:6px 8px 8px;border-radius:4px;background:#fffbeb;color:#1f2937;border:1px solid #e7dcae;box-shadow:0 4px 10px rgba(15,23,42,.14);font-family:Georgia,"Times New Roman",serif;text-align:left}
.kg-pm .nph{display:flex;justify-content:space-between;font:800 10px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-bottom:2px solid #1f2937;padding-bottom:3px;margin-bottom:4px}
.kg-pm .nphl{font-weight:700;font-size:13.5px;line-height:1.25;min-height:34px}
.kg-pm .npl{height:5px;border-radius:3px;background:#d6d3c4;margin-top:5px}
.kg-pm .tag10{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 8px;padding:6px 10px;border-radius:12px;background:var(--card);border:2px solid var(--line);font-size:15px;font-variant-numeric:tabular-nums}
.kg-pm .tag10 i{font-style:normal;font-size:26px;line-height:30px}
.kg-pm .old10{position:relative;color:var(--mut);white-space:nowrap}
.kg-pm .sl10{position:absolute;left:-3px;right:-3px;top:50%;height:2px;margin-top:-1px;background:#dc2626;transform:scaleX(0);transform-origin:left}
.kg-pm .new10{color:#dc2626;font-weight:800;white-space:nowrap}
.kg-pm .bdg10{padding:0 6px;border-radius:8px;background:#dc2626;color:#fff;font:800 12px/18px Arial,Helvetica,sans-serif;white-space:nowrap}
.kg-pm .cpn10{padding:3px 10px;border:2px dashed #f59e0b;border-radius:10px;background:rgba(245,158,11,.12);font-weight:700;font-size:13px}
.kg-pm .tmr10{font-size:13px;color:var(--mut)}
.kg-pm .tmr10 b{color:var(--ink)}
.kg-pm .chart10{display:flex;align-items:flex-end;justify-content:center;gap:6px;height:54px;margin-top:4px;border-bottom:2px solid var(--line)}
.kg-pm .chart10 span{width:16px;height:0;border-radius:4px 4px 0 0;background:#94a3b8}
.kg-pm .chart10 span.hot10{background:#f97316}
.kg-pm .chain10{display:flex;justify-content:center;align-items:flex-start;gap:3px}
.kg-pm .ar10{align-self:center;margin-top:-14px;color:var(--mut);font-weight:800}
.kg-pm .ph10{width:196px;margin:0 auto;border:6px solid #111827;border-radius:22px;background:var(--card);overflow:hidden;box-shadow:0 8px 18px rgba(15,23,42,.18);text-align:left}
.kg-pm .phb10{height:14px;background:#111827;display:flex;justify-content:center}
.kg-pm .phb10::after{content:'';width:46px;height:6px;border-radius:3px;background:#374151;margin-top:2px}
.kg-pm .phc10{display:flex;flex-direction:column;gap:5px;min-height:150px;padding:6px;font-size:12px;line-height:1.3}
.kg-pm .srch10{display:flex;align-items:center;gap:5px;min-height:26px;padding:3px 8px;border-radius:14px;border:1.5px solid var(--line)}
.kg-pm .qt10{font-weight:600}
.kg-pm .res10{display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:8px;background:rgba(148,163,184,.14);border:1.5px solid transparent}
.kg-pm .res10 em{width:12px;font-style:normal;font-weight:800;color:var(--mut)}
.kg-pm .res10.me10{background:rgba(34,197,94,.16);border-color:#16a34a}
.kg-pm .res10.adv10{flex-wrap:wrap;gap:2px 6px;background:rgba(250,204,21,.2);border-color:#eab308}
.kg-pm .res10.nw10{background:rgba(14,165,233,.14);border-color:#0ea5e9}
.kg-pm .adt10{padding:0 4px;border-radius:4px;background:#eab308;color:#1f2937;font:800 10px/15px Arial,Helvetica,sans-serif}
.kg-pm .acc10{display:flex;align-items:center;gap:6px;line-height:1.2}
.kg-pm .av10{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#f472b6,#f59e0b);font-size:15px;flex:none}
.kg-pm .acc10 small{color:var(--mut)}
.kg-pm .pic10{position:relative;overflow:hidden;height:84px;display:flex;align-items:center;justify-content:center;font-size:44px;border-radius:8px;background:linear-gradient(135deg,rgba(244,114,182,.35),rgba(96,165,250,.35))}
.kg-pm .fl10{position:absolute;bottom:2px;font-size:17px;pointer-events:none}
.kg-pm .pbar10{display:flex;gap:10px;font-variant-numeric:tabular-nums}
.kg-pm .tags10{color:#0284c7;font-weight:600}
.kg-pm .inb10{display:flex;align-items:center;gap:6px;font-weight:700}
.kg-pm .vid10{position:relative;height:74px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#0f172a;font-size:34px}
.kg-pm .vid10 em{position:absolute;right:8px;bottom:4px;font-style:normal;font-size:14px;color:#fff}
.kg-pm .pb10{height:4px;border-radius:2px;background:rgba(148,163,184,.3);overflow:hidden}
.kg-pm .pb10 i{display:block;width:0;height:100%;background:#ef4444}
.kg-pm .lv10{display:flex;justify-content:center;gap:4px;margin:3px 0}
.kg-pm .lv10 span{font-size:20px;line-height:26px;opacity:.22;transition:opacity .3s}
.kg-pm .lv10 span.on{opacity:1}
.kg-pm .rls10{display:grid;gap:8px;max-width:460px;margin:10px auto 0}
.kg-pm .tile.rl10{flex-direction:row;justify-content:flex-start;text-align:left;padding:8px 10px}
.kg-pm .tile.rl10 b{font-weight:600;font-size:14px;line-height:1.35}
@container (max-width:520px){
  .kg-m10 .scn10{padding:16px 5px 8px}
  .kg-pm .np10{width:128px}
  .kg-m10 .ac10 small{font-size:10.5px}
  .kg-m10 .bb10{font-size:12.5px;padding:4px 7px}
  .kg-pm .tag10{font-size:14px}
  .kg-pm .lv10{gap:2px}
  .kg-pm .tile.rl10 b{font-size:13px}
}
`);
const P10 = [
  {i:'🎒', n:'рюкзак «Light»', N:'Новый рюкзак «Light»!', w:'рюкзак', t:'рюкзак', s:'light-bag.kz', f:'лёгкий, с отделением для ноутбука', q:'А учебники поместятся?', a:'Да, тут три отделения. Давайте покажу!', p:12000},
  {i:'👟', n:'кроссовки «Jet»', N:'Новые кроссовки «Jet»!', w:'кроссовки', t:'кроссовки', s:'jet-run.kz', f:'лёгкие, для бега', q:'А мой размер есть?', a:'Есть! Примерьте, я принесу 38-й.', p:24000},
  {i:'🎧', n:'наушники «Bass»', N:'Новые наушники «Bass»!', w:'наушники', t:'наушники', s:'bass-sound.kz', f:'с шумоподавлением', q:'А заряд долго держат?', a:'30 часов! Послушайте сами.', p:16000},
  {i:'⌚', n:'часы «Fit»', N:'Новые часы «Fit»!', w:'умные часы', t:'умныечасы', s:'fit-watch.kz', f:'считают шаги и пульс', q:'А в бассейне можно?', a:'Можно, они водонепроницаемые. Примерьте!', p:20000},
];
const PPL10 = ['👩', '👨', '👧', '👦', '🧑', '👵', '👴', '🧒', '👱', '🧔'];
const SITES10 = ['shop.kz', 'market.kz', 'sale-24.kz', 'best-price.kz'];
const tg = n => n.toLocaleString('ru-RU') + ' ₸';
const act10 = (i, s) => h('span', {class:'ac10'}, h('i', {}, i), h('small', {}, s));
function crowd10(n, cols){
  const el = h('div', {class:'ppl10'}); if (cols) el.style.gridTemplateColumns = `repeat(${cols},26px)`;
  const P = shuffle(PPL10.slice()).slice(0, n).map(x => h('span', {}, x)); el.append(...P);
  return {el, P};
}
function stamp10(sc, text){
  const l = h('div', {class:'lab10'}, text); sc.append(l);
  K.anim(l, [{transform:'translateX(-50%) scale(1.7)', opacity:0}, {transform:'translateX(-50%) scale(1)', opacity:1}], {duration:380, easing:'cubic-bezier(.3,1.4,.6,1)'});
  return l;
}
/* значки разлетаются от from к каждому из list */
function rain10(root, from, list, text, gap = 80, o = {}){
  return Promise.all(list.map((p, i) => K.wait(i * gap).then(() => chipFly(root, from, p, text, {ms:460, arc:22, pop:false, ...o})).then(() => { p.classList.add('on'); K.pop(p, 1.25); })));
}
function floatUp10(box, ch){
  if (!box.isConnected) return;
  const s = h('span', {class:'fl10'}, ch); s.style.left = K.rint(8, 82) + '%'; box.append(s);
  K.anim(s, [{transform:'translateY(0) scale(.6)', opacity:0}, {transform:'translateY(-18px) scale(1)', opacity:1, offset:.3}, {transform:'translateY(-62px) scale(1.1)', opacity:0}], {duration:1100, easing:'ease-out'}).then(() => s.remove());
}
/* магазин: продавец, реплики, покупатель (+ полка с товаром и касса) */
function shop10(sc, shelf = true){
  const sel = act10('🧑‍💼', 'продавец'), cus = act10('🙋', 'покупатель'), dlg = h('div', {class:'dlg10'});
  sc.append(h('div', {class:'shop10'}, sel, dlg, cus));
  const S = {sc, sel, cus, dlg};
  if (shelf){
    S.items = ['💻', '💻', '📱', '📱', '🎧', '⌚'].map(x => h('span', {}, x)); S.reg = h('span', {class:'reg10'}, '🧮');
    sc.append(h('div', {class:'shelf10'}, h('span', {class:'its10'}, ...S.items), S.reg));
  }
  return S;
}
async function talk10(S, lines, ms = 650){
  for (const [side, t] of lines){
    await K.wait(ms); if (!S.sc.isConnected) return;
    const b = h('div', {class:'bb10 ' + side}, t); S.dlg.append(b); K.appear(b); K.pop(side === 'l' ? S.sel : S.cus, 1.1);
  }
}
const phone10 = box => { const c = h('div', {class:'phc10'}); box.append(h('div', {class:'ph10'}, h('div', {class:'phb10'}), c)); return c; };

/* ---------- традиционные методы продвижения ---------- */
const MET10 = [
  {k:'ad', n:'реклама', minus:'nofb', e:'<b>Реклама</b> — платные сообщения через СМИ: огромный охват и дешёвый контакт, но <b>нет обратной связи</b> и её трудно сделать личной.'},
  {k:'sell', n:'личная продажа', minus:'cost', e:'<b>Личная продажа</b> — продавец сам рассказывает о товаре и убеждает в беседе. Недостаток — <b>высокие издержки</b>.'},
  {k:'pr', n:'общественные связи (PR)', minus:'talk', e:'<b>Общественные связи (PR)</b> — важные новости о компании через СМИ, напрямую за них не платят. Недостаток — <b>нет прямого общения с целью продажи</b>.'},
  {k:'promo', n:'стимулирование сбыта', minus:'short', e:'<b>Стимулирование сбыта</b> — скидки, купоны, «2 по цене 1». Недостаток — <b>кратковременность</b>: акция кончилась — покупатели ушли.'},
  {k:'dealer', n:'стимулирование торговых посредников', e:'<b>Стимулирование торговых посредников</b> — бонусы и призы оптовикам и магазинам на пути товара от производителя к покупателю.'},
];
const MINUS10 = {nofb:['🔇', 'нет обратной связи'], cost:['💸', 'высокие издержки'], talk:['🤐', 'нет прямого общения с целью продажи'], short:['⏳', 'кратко\u00adвремен\u00adность']};
const MSC10 = {
  async ad(g, sc, P){
    const tv = h('div', {class:'tv10'}, h('i', {}, '📺'), `${P.i} ${P.N}`), C = crowd10(10), b = h('b', {}, '0');
    sc.append(h('div', {class:'row10'}, tv, C.el), h('div', {class:'cnt10'}, '👁 ', b, ' просмотров'));
    await K.wait(350); K.pop(tv);
    countTo(b, 0, 1000000, 1500);
    await rain10(g.root, tv, C.P, P.i, 90);
    return {tv, C};
  },
  async sell(g, sc, P){
    const S = shop10(sc, false);
    await talk10(S, [['l', `Посмотрите: ${P.n} — ${P.f}.`], ['r', P.q], ['l', P.a], ['r', 'Беру! 👍']]);
    return S;
  },
  async pr(g, sc, P){
    const hl = h('div', {class:'nphl'}), C = crowd10(6, 3);
    const np = h('div', {class:'np10'}, h('div', {class:'nph'}, h('span', {}, 'Новости'), h('span', {}, '№ 42')), hl, h('div', {class:'npl'}), h('div', {class:'npl', style:'width:72%'}), h('div', {class:'npl', style:'width:86%'}));
    sc.append(h('div', {class:'row10'}, np, C.el));
    await K.wait(300); await typeIn(hl, `Школьники создали ${P.n}`, 32);
    await rain10(g.root, np, C.P, '📰', 110);
    return {np, C};
  },
  async promo(g, sc, P){
    const sl = h('span', {class:'sl10'}), old = h('span', {class:'old10'}, tg(P.p), sl), nw = h('b', {class:'new10'}, tg(P.p / 2)), bd = h('span', {class:'bdg10'}, '−50%');
    const cpn = h('div', {class:'cpn10'}, '🎟️ 2 по цене 1'), dd = h('b', {}, '3'), tm = h('div', {class:'tmr10'}, '⏳ акция: ещё ', dd, ' дн.'), C = crowd10(8, 4);
    nw.style.visibility = bd.style.visibility = cpn.style.visibility = 'hidden';
    sc.append(h('div', {class:'row10'}, h('div', {class:'tag10'}, h('i', {}, P.i), old, nw, bd)), h('div', {class:'row10'}, cpn, tm), h('div', {class:'row10'}, C.el));
    await K.wait(400);
    await K.anim(sl, [{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:360}); sl.style.transform = 'scaleX(1)';
    nw.style.visibility = ''; K.pop(nw, 1.35); await K.wait(250);
    bd.style.visibility = ''; bd.style.transform = 'rotate(-8deg)';
    K.anim(bd, [{transform:'rotate(-30deg) scale(2)', opacity:0}, {transform:'rotate(-8deg) scale(1)', opacity:1}], {duration:380});
    await K.wait(250); cpn.style.visibility = ''; K.appear(cpn);
    C.P.forEach((p, i) => K.wait(i * 90).then(() => { p.classList.add('on'); K.anim(p, [{transform:'none'}, {transform:'translateY(-9px)'}, {transform:'none'}], {duration:320}); }));
    await K.wait(C.P.length * 90 + 350);
    return {sl, nw, bd, tm, dd, C};
  },
  async dealer(g, sc){
    const A = [act10('🏭', 'завод'), act10('🚚', 'оптовик'), act10('🏪', 'магазин'), act10('🙋', 'покупатель')], row = h('div', {class:'chain10'}), note = h('div', {class:'cnt10'});
    A.forEach((a, i) => { if (i) row.append(h('span', {class:'ar10'}, '→')); row.append(a); });
    sc.append(row, note);
    await K.wait(300);
    for (let i = 0; i < 3; i++) await chipFly(g.root, A[i], A[i + 1], '📦', {ms:430, arc:18});
    if (!sc.isConnected) return {A};
    note.textContent = '🎁 бонус за план продаж — оптовику, 🏆 приз — лучшему магазину'; K.appear(note);
    await Promise.all([chipFly(g.root, A[0], A[1], '🎁', {color:'#f59e0b'}), K.wait(250).then(() => chipFly(g.root, A[0], A[2], '🏆', {color:'#f59e0b'}))]);
    return {A};
  },
};
/* анимации недостатков */
const MFX10 = {
  async nofb(g, sc, S, P){
    const q = h('div', {class:'bb10 r'}, P.q), x = h('span', {class:'x10'}, '✖');
    x.style.visibility = 'hidden';
    const row = h('div', {class:'row10'}, act10(S.C.P[0].textContent, 'зритель'), q, x);
    sc.append(row); K.appear(row); await K.wait(450);
    await chipFly(g.root, q, S.tv, '❓', {color:'#dc2626'});
    K.shake(S.tv); x.style.visibility = ''; K.pop(x, 1.7);
    const t = h('div', {class:'cnt10'}, 'Телевизор не ответит зрителю — разговора нет.'); sc.append(t); K.appear(t);
    await K.wait(500);
  },
  async cost(g, sc, S){
    const b = h('b', {class:'r10'}, tg(0)), t1 = h('div', {class:'cnt10'}, '💸 расходы на одного покупателя: ', b);
    sc.append(t1); K.appear(t1);
    for (let i = 0; i < 4; i++) K.wait(i * 170).then(() => chipFly(g.root, S.sel, t1, '🪙', {color:'#f59e0b', ms:520, pop:false}));
    await countTo(b, 0, 3000, 1300, tg);
    const t2 = h('div', {class:'cnt10'}, '📺 у рекламы — около ', h('b', {}, '5 ₸'), ' за один контакт'); sc.append(t2); K.appear(t2);
    await K.wait(500);
  },
  async talk(g, sc, S){
    const q = h('div', {class:'bb10 r'}, 'Интересно! А где это купить?'), x = h('span', {class:'ac10'}, h('i', {}, '🤷'), h('small', {}, 'никто не продаёт'));
    x.style.visibility = 'hidden';
    const row = h('div', {class:'row10'}, act10(S.C.P[0].textContent, 'читатель'), q, x);
    sc.append(row); K.appear(row); await K.wait(600);
    x.style.visibility = ''; K.pop(x, 1.4); K.shake(S.np);
    await K.wait(600);
  },
  async short(g, sc, S){
    const vals = [9, 10, 8, 2, 2, 1, 2], bars = vals.map(() => h('span')), cap = h('div', {class:'cnt10'}, '📈 продажи по дням');
    sc.append(cap, h('div', {class:'chart10'}, ...bars)); K.appear(cap);
    for (let i = 0; i < vals.length; i++){
      if (!sc.isConnected) return;
      const b = bars[i], hh = vals[i] * 5 + 'px'; if (i < 3) b.classList.add('hot10');
      await K.anim(b, [{height:'0px'}, {height:hh}], {duration:280, easing:'ease-out'}); b.style.height = hh;
      if (i < 2){ S.dd.textContent = String(2 - i); K.pop(S.dd, 1.5); }
      if (i === 2){
        S.tm.replaceChildren('⌛ акция закончилась'); K.shake(S.tm);
        S.nw.style.visibility = S.bd.style.visibility = 'hidden'; S.sl.style.transform = 'scaleX(0)';
        S.C.P.forEach((p, k) => K.wait(k * 60).then(() => { p.classList.remove('on'); p.classList.add('off'); }));
        await K.wait(450);
      }
    }
    await K.wait(300);
  },
};

/* ---------- четыре способа продаж ---------- */
const SALE10 = [
  {k:'consult', n:'консультативный', say:'Подскажу, какой ноутбук подойдёт для программирования: нужны 16 ГБ памяти и SSD.', e:'<b>Консультативный</b> способ: продавец помогает клиенту решить технический вопрос.'},
  {k:'close', n:'завершающий', say:'Отлично, оформляю заказ — вот ваш чек!', e:'<b>Завершающий</b> способ: успешное получение заказа — завершающий этап продажи.'},
  {k:'rel', n:'установление взаимоотношений', say:'Рады видеть вас снова! Вы наш постоянный клиент — вот бонусная карта.', e:'<b>Продажа путём установления взаимоотношений</b>: продавец строит долгие отношения между компанией и клиентом.'},
  {k:'shelf', n:'расположение на витрине', say:'Товар на витрине закончился — сейчас пополню полку.', e:'<b>Расположение продуктов на витрине</b>: продавец следит за запасом товара на витрине, заменяет и пополняет его.'},
];
const STORY10 = {
  async consult(g, S){
    await talk10(S, [['r', 'Какой ноутбук взять для программирования?'], ['l', 'Нужны 16 ГБ памяти и SSD — программы будут летать.']]);
    if (!S.sc.isConnected) return;
    const card = h('div', {class:'spec10'}, '💻 ', h('b', {}, '16 ГБ'), ' · ', h('b', {}, 'SSD'), ' · ', h('b', {}, 'Core i5'));
    S.sc.append(card); K.appear(card);
    await chipFly(g.root, S.items[0], card, '💻', {ms:500});
    await talk10(S, [['r', 'Спасибо, теперь понятно! 👍']], 450);
  },
  async close(g, S){
    await talk10(S, [['r', 'Решено: беру этот ноутбук!'], ['l', 'Отлично! Оформляю заказ.']]);
    if (!S.sc.isConnected) return;
    const rc = h('div', {class:'rcp10'}, h('b', {}, '🧾 Заказ № 1024'), h('span', {}, 'ноутбук — 350 000 ₸'), h('span', {class:'pd10'}, 'оплачено ✅'));
    S.sc.append(rc); await K.anim(rc, [{clipPath:'inset(0 0 100% 0)'}, {clipPath:'inset(0 0 0 0)'}], {duration:800});
    await chipFly(g.root, S.cus, S.reg, '🪙', {color:'#f59e0b'});
    K.burst(S.reg, 8); await K.wait(300);
  },
  async rel(g, S){
    const cal = h('div', {class:'cal10'}, '📅 январь'); S.sc.prepend(cal);
    for (const [m, t] of [['январь', 'Здравствуйте! Я Асель, обращайтесь в любое время.'], ['март', 'С возвращением! Как вам ноутбук?'], ['май', 'Вы наш постоянный клиент — вот бонусная карта 💳']]){
      if (!S.sc.isConnected) return;
      cal.textContent = '📅 ' + m; K.pop(cal, 1.2);
      S.dlg.replaceChildren(); K.appear(S.cus);
      await talk10(S, [['l', t]], 350);
      await K.wait(800);
    }
    await talk10(S, [['r', 'Спасибо! Буду покупать только у вас 😊']], 250);
    K.burst(S.cus, 10); await K.wait(300);
  },
  async shelf(g, S){
    await K.wait(300);
    for (const i of [0, 2, 4]){ await chipFly(g.root, S.items[i], S.cus, S.items[i].textContent, {ms:420}); S.items[i].classList.add('gone'); }
    await talk10(S, [['l', 'Полка пустеет — сейчас пополню!']], 300);
    await chipFly(g.root, S.sel, S.items[2], '📦', {color:'#a16207'});
    [0, 2, 4].forEach((i, k) => K.wait(k * 140).then(() => { S.items[i].classList.remove('gone'); K.pop(S.items[i], 1.45); }));
    await K.wait(550);
    await talk10(S, [['l', 'Готово: весь товар на виду.']], 200);
  },
};

/* ---------- цифровое продвижение ---------- */
const DIG10 = [
  {k:'seo', n:'SEO', e:'<b>SEO</b> (поисковая оптимизация) — сайт улучшают, чтобы он поднимался выше в поисковой выдаче.'},
  {k:'smm', n:'SMM', e:'<b>SMM</b> — продвижение в социальных сетях: посты, лайки, комментарии (Instagram, TikTok).'},
  {k:'ctx', n:'контекстная реклама', e:'<b>Контекстная реклама</b> — объявление показывается по поисковому запросу (Google Ads), а платят за переход.'},
  {k:'mail', n:'e-mail-маркетинг', e:'<b>E-mail-маркетинг</b> — письма с новостями и скидками тем, кто подписался на рассылку.'},
  {k:'blog', n:'инфлюенсер (блогер)', e:'<b>Инфлюенсер-маркетинг</b> — о товаре рассказывает популярный блогер своим подписчикам.'},
  {k:'viral', n:'вирусный маркетинг', e:'<b>Вирусный маркетинг</b> — люди сами пересылают друг другу интересный ролик, и он разлетается, как вирус.'},
];
const DSC10 = {
  async seo(g, sc, P){
    const c = phone10(sc), q = h('span', {class:'qt10'});
    c.append(h('div', {class:'srch10'}, '🔍', q));
    await K.wait(250); await typeIn(q, P.w + ' купить', 45);
    const rows = [...shuffle(SITES10.slice()), P.s].map((s, i) => h('div', {class:'res10' + (s === P.s ? ' me10' : '')}, h('em', {}, String(i + 1)), h('span', {}, s === P.s ? `${P.i} ${s}` : s)));
    c.append(...rows); rows.forEach((r, i) => K.appear(r, i * 70));
    await K.wait(700); if (!sc.isConnected) return;
    const me = rows[4], gear = h('div', {class:'cnt10'}, '⚙️ ключевые слова ✓ · быстрая загрузка ✓ · ссылки ✓');
    sc.append(gear); K.appear(gear);
    for (let k = 4; k > 0; k--){
      await K.wait(430); if (!sc.isConnected) return;
      const cur = [...c.querySelectorAll('.res10')];
      flip(cur, () => c.insertBefore(me, cur[k - 1]));
      [...c.querySelectorAll('.res10')].forEach((r, i) => { r.firstChild.textContent = String(i + 1); });
    }
    await K.wait(300); K.burst(me, 10);
  },
  async smm(g, sc, P){
    const c = phone10(sc), lk = h('b', {}, '0'), cm = h('b', {}, '0'), pic = h('div', {class:'pic10'}, P.i);
    c.append(h('div', {class:'acc10'}, h('span', {class:'av10'}, P.i), h('b', {}, '@' + P.s.replace('.kz', ''))), pic,
      h('div', {class:'pbar10'}, h('span', {}, '❤️ ', lk), h('span', {}, '💬 ', cm), h('span', {}, '↗️')), h('div', {class:'tags10'}, `#${P.t} #новинка #школа`));
    await K.wait(400);
    countTo(lk, 0, 1240, 1800); countTo(cm, 0, 87, 1800);
    for (let i = 0; i < 10; i++) K.wait(i * 150).then(() => floatUp10(pic, i % 3 ? '❤️' : '👍'));
    await K.wait(1000); if (!sc.isConnected) return;
    const cms = h('div', {class:'row10'}, h('div', {class:'bb10'}, 'Хочу себе! 😍'), h('div', {class:'bb10 r'}, 'Где купить?'));
    sc.append(cms); K.appear(cms);
    await K.wait(800);
  },
  async ctx(g, sc, P){
    const c = phone10(sc), q = h('span', {class:'qt10'});
    c.append(h('div', {class:'srch10'}, '🔍', q));
    await K.wait(250); await typeIn(q, 'купить ' + P.w, 45);
    const rows = shuffle(SITES10.slice()).slice(0, 3).map(s => h('div', {class:'res10'}, h('span', {}, s)));
    c.append(...rows); rows.forEach((r, i) => K.appear(r, i * 60));
    await K.wait(550); if (!sc.isConnected) return;
    const ad = h('div', {class:'res10 adv10'}, h('span', {class:'adt10'}, 'Реклама'), h('span', {html:`${P.i} ${esc(P.s)}: <b>${esc(P.w)}</b> со скидкой`}));
    c.insertBefore(ad, rows[0]);
    await K.anim(ad, [{transform:'translateY(-14px)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.3,.6,1)'});
    K.pop(ad, 1.06);
    const t = h('div', {class:'cnt10'}, '🎯 объявление показано по запросу «купить ', h('b', {}, P.w), '»'); sc.append(t); K.appear(t);
    await K.wait(600);
  },
  async mail(g, sc, P){
    const sent = h('b', {}, '0'), top = h('div', {class:'cnt10', style:'margin:0 0 8px'}, '📤 ', P.s, ': письмо ушло ', sent, ' подписчикам');
    sc.append(top);
    const c = phone10(sc), n = h('span', {class:'bdg10'}, '0');
    const rows = [['🏫', 'Школа: расписание'], ['👧', 'Дана: Привет!']].map(([i, t]) => h('div', {class:'res10'}, h('span', {}, i), h('span', {}, t)));
    c.append(h('div', {class:'inb10'}, '📥 Входящие', n), ...rows);
    await K.wait(400);
    countTo(sent, 0, 5000, 1200);
    await chipFly(g.root, top, c, '✉️', {ms:650, arc:30});
    if (!sc.isConnected) return;
    const nw = h('div', {class:'res10 nw10'}, h('span', {}, '🎁'), h('span', {html:`<b>${esc(P.s)}</b>: −20% для подписчиков!`}));
    c.insertBefore(nw, rows[0]); K.appear(nw); n.textContent = '1'; K.pop(n, 1.6);
    await K.wait(700);
  },
  async blog(g, sc, P){
    const c = phone10(sc), bar = h('i');
    c.append(h('div', {class:'acc10'}, h('span', {class:'av10'}, '🤳'), h('span', {}, h('b', {}, '@aru_vlog'), h('br'), h('small', {}, '1,2 млн подписчиков'))),
      h('div', {class:'vid10'}, h('span', {}, P.i), h('em', {}, '▶')), h('div', {class:'pb10'}, bar), h('div', {}, h('b', {}, 'Обзор: '), P.n));
    await K.wait(300);
    await K.anim(bar, [{width:'0%'}, {width:'100%'}], {duration:1300}); bar.style.width = '100%';
    if (!sc.isConnected) return;
    const C = crowd10(8, 4), b = h('b', {}, '0');
    sc.append(h('div', {class:'row10', style:'margin-top:8px'}, C.el), h('div', {class:'cnt10'}, '🛒 перешли в магазин: ', b));
    countTo(b, 0, 15000, 1400);
    await rain10(g.root, c, C.P, '❤️', 70);
  },
  async viral(g, sc, P){
    const lv = [1, 2, 4, 8].map(n => h('div', {class:'lv10'}, ...Array.from({length:n}, () => h('span', {}, '📱')))), b = h('b', {}, '1');
    sc.append(...lv, h('div', {class:'cnt10'}, '😂 смешное видео про ', P.n, ' · посмотрели: ', b));
    lv[0].firstChild.classList.add('on');
    let tot = 1;
    for (let k = 1; k < 4; k++){
      await K.wait(200); if (!sc.isConnected) return;
      const par = [...lv[k - 1].children], kids = [...lv[k].children];
      await Promise.all(kids.map((x, i) => chipFly(g.root, par[i >> 1], x, '😂', {ms:420, arc:10, pop:false}).then(() => { x.classList.add('on'); K.pop(x, 1.3); })));
      countTo(b, tot, tot + kids.length, 300); tot += kids.length;
    }
    await K.wait(400); await countTo(b, tot, 1000000, 1300);
  },
};

ENT.game('promo', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m10 kg-pm', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false;
    const b = h('b', {}, tg(0));
    st.cash = {el:h('div', {class:'cash10'}, h('i', {}, '💰'), 'Выручка магазина:', b), b, v:0};
    g.stage.append(st.cash.el);
    F = frame(g); st.go = F.go;
    st.mq = shuffle(MET10.slice()); st.nq = shuffle(MET10.filter(m => m.minus)); st.sq = shuffle(SALE10.slice()); st.dq = shuffle(DIG10.slice()); st.pq = [];
    const plan = ['method', 'sale', 'digital', 'minus', 'role', 'method', 'digital', 'sale'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({method, sale, digital, minus, role})[kind](next); },
      () => g.finish({say:`Выручка за раунд: <b>${tg(st.cash.v)}</b>. Методы продвижения: реклама, личная продажа, PR, стимулирование сбыта и торговых посредников. Способы продаж: консультативный, завершающий, установление взаимоотношений, витрина.`}));
  }
  const prod = () => { if (!st.pq.length) st.pq = shuffle(P10.slice()); return st.pq.pop(); };
  const scene = () => { const sc = h('div', {class:'scn10'}); F.scene.append(sc); return sc; };
  /* верный ответ приносит выручку: монетка летит в кассу */
  function earn(from, ok){
    if (!ok) return;
    const C = st.cash, v0 = C.v, add = K.pick([3000, 4000, 5000, 6000]); C.v += add;
    chipFly(g.root, from, C.el, '+' + tg(add), {color:'#16a34a', ms:650}).then(() => countTo(C.b, v0, C.v, 500, tg));
  }
  /* сценка + варианты: после ответа сценка доигрывает и получает табличку с названием */
  function guess(done, ask, list, right, play, sc, e, hint){
    F.ask.textContent = ask;
    const box = choose(g, st, list, right, async (ok, b) => {
      earn(b, ok);
      await play; if (!g.alive()) return;
      stamp10(sc, right); F.note.innerHTML = e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say(hint);
  }
  const others = (arr, x) => shuffle(arr.filter(y => y !== x).map(y => y.n)).slice(0, 3);
  function method(done){
    const M = st.mq.pop(), sc = scene();
    guess(done, 'Какой метод продвижения показан в сценке?', shuffle([M.n, ...others(MET10, M)]), M.n, MSC10[M.k](g, sc, prod()), sc, M.e,
      'Смотрите, кто платит, кто говорит с покупателем и долго ли длится эффект.');
  }
  function sale(done){
    const S0 = st.sq.pop(), sc = scene();
    guess(done, 'Какой способ продажи использует продавец?', shuffle(SALE10.map(x => x.n)), S0.n, STORY10[S0.k](g, shop10(sc)), sc, S0.e,
      'Продавец советует, оформляет заказ, дружит с клиентом или следит за полкой?');
  }
  function digital(done){
    const D = st.dq.pop(), sc = scene();
    guess(done, 'Какой способ цифрового продвижения на экране?', shuffle([D.n, ...others(DIG10, D)]), D.n, DSC10[D.k](g, sc, prod()), sc, D.e,
      'Поиск, соцсети, почта, блогеры или ролик, который пересылают друзьям?');
  }
  /* ---------- недостаток метода ---------- */
  function minus(done){
    const M = st.nq.pop(), P = prod(), sc = scene();
    F.ask.innerHTML = `Это <b>${M.n}</b>. Какой у этого метода недостаток? Нажмите.`;
    stamp10(sc, M.n);
    const play = MSC10[M.k](g, sc, P);
    const T = tiles(shuffle(Object.entries(MINUS10)).map(([k, [i, b]]) => ({k, i, b})), 't2');
    F.area.append(T.el);
    const right = T.T[M.minus];
    tapPick(g, st, Object.values(T.T), right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      earn(el, ok);
      const S = await play; if (!g.alive() || !S) return;
      await MFX10[M.minus](g, sc, S, P); if (!g.alive()) return;
      F.note.innerHTML = M.e;
      K.after(g, st, ok, 'Верно!', `Недостаток: ${MINUS10[M.minus][1]}.`, done, 2800);
    });
    g.say('У каждого метода есть слабое место. Смотрите сценку.');
  }
  /* ---------- вы — продавец ---------- */
  function role(done){
    const S0 = st.sq.pop(), sc = scene(), S = shop10(sc);
    F.ask.innerHTML = `Способ продажи — <b>${S0.n}</b>. Что скажет продавец? Нажмите на реплику.`;
    const L = shuffle(SALE10.slice()).map(x => ({x, el:h('div', {class:'tile rl10'}, h('b', {}, '🧑‍💼 ' + x.say))}));
    F.area.append(h('div', {class:'rls10'}, ...L.map(o => o.el)));
    const right = L.find(o => o.x === S0).el;
    tapPick(g, st, L.map(o => o.el), right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      L.forEach(o => { if (o.el !== el && o.el !== right) o.el.classList.add('dim'); });
      earn(el, ok);
      await STORY10[S0.k](g, S); if (!g.alive()) return;
      stamp10(sc, S0.n); F.note.innerHTML = S0.e;
      K.after(g, st, ok, 'Верно!', 'Правильная реплика подсвечена зелёным.', done, 2600);
    });
    g.say('Представьте, что вы продавец в магазине техники.');
  }
  g.start();
}});

/* ===================== 10-4 Бизнес-модель и бизнес-план ===================== */
K.css('kg-bm-css', `
.kg-bm .grow10{display:flex;justify-content:center;align-items:center;gap:6px;margin:0 auto 4px;font-size:13.5px;color:var(--mut)}
.kg-bm .grow10 i{display:inline-block;font-style:normal;font-size:22px;line-height:26px}
.kg-bm .grow10 b{color:var(--ink)}
.kg-bm .mf10{position:relative;display:flex;justify-content:space-between;align-items:flex-start;max-width:380px;margin:0 auto}
.kg-bm .mf10.two{justify-content:space-around}
.kg-bm .mf10::before{content:'';position:absolute;left:46px;right:46px;top:29px;border-top:2px dashed var(--line)}
.kg-bm .nd10{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;width:92px;text-align:center}
.kg-bm .nd10>i{display:flex;align-items:center;justify-content:center;width:58px;height:58px;border-radius:50%;background:var(--card);border:2px solid var(--line);font-style:normal;font-size:30px}
.kg-bm .nd10.co>i{border-color:#f59e0b;box-shadow:0 0 0 4px rgba(245,158,11,.18)}
.kg-bm .nd10 small{margin-top:3px;font-size:12px;line-height:1.2;color:var(--mut)}
.kg-bm .nd10 b{min-height:17px;font-size:12.5px;line-height:17px;font-variant-numeric:tabular-nums;color:#16a34a}
.kg-bm .nd10 b.mu{color:var(--mut);font-weight:600}
.kg-bm .nd10>i.grp10{display:grid;grid-template-columns:repeat(3,21px);justify-content:center;align-content:center;gap:0 1px;width:auto;padding:2px 6px;border-radius:18px}
.kg-bm .grp10 span{position:relative;font-size:16px;line-height:24px;text-align:center}
.kg-bm .grp10 span.pro::after{content:'⭐';position:absolute;right:-6px;top:-7px;font-size:11px}
.kg-bm .co10{width:fit-content;max-width:100%;margin:0 auto 8px;padding:8px 14px;border-radius:14px;background:var(--card);border:2px solid #f59e0b;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.12)}
.kg-bm .co10 i{font-style:normal;font-size:28px;line-height:34px}
.kg-bm .co10 b{display:block;font-size:16px}
.kg-bm .co10 small{display:block;max-width:300px;margin:2px auto 0;font-size:13px;line-height:1.35;color:var(--mut)}
.kg-bm .tile .it10{margin-top:3px;padding:1px 6px;border-radius:7px;background:rgba(245,158,11,.18);font-size:11.5px;line-height:1.3}
.kg-bm .bnd10{position:relative;width:170px;margin:0 auto 8px;padding:9px 10px 8px 24px;border-radius:6px 12px 12px 6px;background:linear-gradient(90deg,#b45309 0 14px,#f59e0b 14px);color:#fff;text-align:center;box-shadow:0 6px 14px rgba(180,83,9,.3)}
.kg-bm .bnd10 b{display:block;font-size:14.5px}
.kg-bm .bnd10 small{font-size:12px}
.kg-bm .pgs10{display:flex;flex-direction:column;gap:2px;margin-top:5px}
.kg-bm .pgs10 span{display:block;height:4px;border-radius:2px;background:#fff7ed}
.kg-bm .scr10{display:flex;align-items:center;justify-content:center;width:min(100%,260px);min-height:54px;margin:0 auto 8px;padding:6px 10px;border-radius:8px;border:3px solid #334155;background:#0f172a;color:#e2e8f0;font-size:13px;line-height:1.35;text-align:center}
.kg-bm .tm10{font:800 14px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:var(--ink)}
.kg-bm .inv10{display:flex;flex-direction:column;align-items:center}
.kg-bm .inv10 span{font-size:24px;line-height:30px;letter-spacing:2px}
.kg-bm .inv10 small{font-size:11px;color:var(--mut)}
.kg-bm .trk10{position:relative;max-width:300px;height:54px;margin:10px auto 0}
.kg-bm .ln10,.kg-bm .fil10{position:absolute;left:14px;top:32px;height:4px;border-radius:2px}
.kg-bm .ln10{right:14px;background:var(--line)}
.kg-bm .fil10{width:0;background:#f59e0b}
.kg-bm .cp10{position:absolute;top:40px;font-size:11px;color:var(--mut);transform:translateX(-50%);white-space:nowrap}
.kg-bm .cp10::before{content:'';position:absolute;left:50%;top:-10px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--card);border:2px solid var(--line)}
.kg-bm .cp10.on::before{border-color:#f59e0b;background:#f59e0b}
.kg-bm .rk10{position:absolute;left:0;top:2px;font-size:24px;line-height:28px}
.kg-bm .lg10{text-align:center;font-size:12.5px;color:var(--mut);margin-bottom:6px}
.kg-bm .cmp10{display:grid;grid-template-columns:minmax(0,1fr) 44px 44px;max-width:320px;margin:0 auto;border:2px solid var(--line);border-radius:12px;overflow:hidden;font-size:12.5px;background:var(--card)}
.kg-bm .cmp10>span{padding:5px 6px;border-top:1px solid var(--line);text-align:center;line-height:1.3}
.kg-bm .cmp10>span.fe10{text-align:left}
.kg-bm .cmp10>span.hd{border-top:0;background:rgba(148,163,184,.14);font-size:17px;line-height:20px}
.kg-bm .cmp10>span.st10{background:rgba(250,204,21,.28)}
@container (max-width:520px){
  .kg-bm .nd10{width:72px}
  .kg-bm .nd10>i{width:50px;height:50px;font-size:26px}
  .kg-bm .nd10 small{font-size:10.5px}
  .kg-bm .mf10::before{left:36px;right:36px;top:25px}
  .kg-bm .grp10 span{font-size:15px;line-height:21px}
  .kg-bm .co10 small{font-size:12.5px}
}
`);
const BM10 = [
  {k:'ads', n:'реклама', i:'📣', e:'<b>Реклама</b>: пользователю сервис бесплатен, а платят рекламодатели (YouTube, Google Поиск).'},
  {k:'sub', n:'подписка', i:'🔁', e:'<b>Подписка</b>: регулярная оплата — каждый месяц или год (Netflix, Яндекс Плюс).'},
  {k:'frm', n:'freemium', i:'⭐', e:'<b>Freemium</b> (free + premium): базово бесплатно, расширенные функции — за деньги (Spotify, Duolingo).'},
  {k:'mkt', n:'маркетплейс (комиссия)', i:'🛒', e:'<b>Маркетплейс</b>: площадка берёт процент (комиссию) с каждой сделки продавца и покупателя (Kaspi Магазин, Uber).'},
  {k:'one', n:'продажа продукта', i:'💿', e:'<b>Продажа продукта</b>: разовая покупка — заплатил один раз и пользуешься (игры, программы).'},
];
const CO10 = [
  ['ads', '▶️', 'YouTube', 'Видео смотрят бесплатно, а перед роликом показывают ролик спонсора.'],
  ['ads', '🔍', 'Google Поиск', 'Искать можно бесплатно, а компании платят, чтобы их объявления были сверху.'],
  ['sub', '🎬', 'Netflix', 'Фильмы и сериалы за плату каждый месяц.'],
  ['sub', '➕', 'Яндекс Плюс', 'Музыка, кино и кешбэк на такси — платёж каждый месяц.'],
  ['frm', '🎧', 'Spotify', 'Слушать музыку можно бесплатно, а без пауз и офлайн — за деньги.'],
  ['frm', '🦉', 'Duolingo', 'Уроки бесплатно, а Super без ограничений — за деньги.'],
  ['frm', '🎨', 'Canva', 'Рисовать открытки бесплатно, а Pro-шаблоны — за деньги.'],
  ['mkt', '🛒', 'Kaspi Магазин', 'Тысячи продавцов на одной площадке, которая берёт процент с каждой продажи.'],
  ['mkt', '🚕', 'Uber', 'Водитель везёт пассажира, а сервис берёт процент с каждой поездки.'],
  ['one', '⛏️', 'Minecraft', 'Купил игру один раз — и играешь сколько хочешь.'],
  ['one', '📄', 'Microsoft Office 2021', 'Программу покупают один раз, без ежемесячной платы.'],
];
const BPL10 = [['📝', 'резюме проекта'], ['📦', 'описание продукта'], ['📊', 'анализ рынка и конкурентов'], ['📣', 'маркетинговый план'], ['🏭', 'план производства'], ['💰', 'финансовый план'], ['⚠️', 'оценка рисков']];
const BPX10 = [['🔢', 'таблица истинности'], ['🌐', 'IP-адрес сервера'], ['🗓️', 'расписание уроков'], ['🌦️', 'прогноз погоды'], ['🎮', 'рекорды в играх'], ['🍕', 'рецепт пиццы']];
const TERM10 = [
  {k:'pitch', n:'инвестиционный питч', e:'<b>Инвестиционный питч</b> — короткая презентация стартапа инвесторам: проблема, решение, рынок, сколько денег нужно.'},
  {k:'angel', n:'бизнес-ангел', e:'<b>Бизнес-ангел</b> — частный инвестор, который вкладывает свои деньги в стартап на ранних этапах.'},
  {k:'accel', n:'акселератор', e:'<b>Акселератор</b> — программа быстрого развития стартапа с наставниками (Y Combinator, Astana Hub).'},
  {k:'ta', n:'целевая аудитория', e:'<b>Целевая аудитория</b> — группа людей, для которых создан продукт.'},
  {k:'edge', n:'конкурентное преимущество', e:'<b>Конкурентное преимущество</b> — то, чем продукт лучше аналогов.'},
];
const GROW10 = ['🌰', '🌱', '🌱', '🌿', '🌿', '🪴', '🪴', '🌳', '🌳'];
function nd10(icon, label, cls = ''){
  const i = h('i', {}, icon), b = h('b'), el = h('div', {class:'nd10 ' + cls}, i, h('small', {html:label}), b);
  return {el, i, b, v:0};
}
const stage10 = (sc, nodes, cls = '') => sc.appendChild(h('div', {class:'mf10 ' + cls}, ...nodes.map(n => n.el)));
/* деньги (жёлтые) и товар/услуга (голубые) летят между узлами */
async function pay10(g, a, b, t, n = 1, add = 0){
  for (let k = 0; k < n; k++){
    await chipFly(g.root, a.i, b.i, t, {color:'#f59e0b', ms:480, arc:22});
    if (add){ b.v += add; b.b.textContent = '+' + tg(b.v); K.pop(b.b, 1.2); }
  }
}
const give10 = (g, a, b, t, o = {}) => chipFly(g.root, a.i || a, b.i || b, t, {color:'#0ea5e9', ms:460, arc:22, ...o});
const cap10 = (sc, html) => { const c = h('div', {class:'cnt10', html}); sc.append(c); K.appear(c); return c; };

/* ---------- денежные потоки бизнес-моделей ---------- */
const FSC10 = {
  async ads(g, sc){
    const U = nd10('👥', 'зрители'), C = nd10('▶️', 'видео\u00adсервис', 'co'), A = nd10('🏢', 'рекламо\u00adдатель');
    stage10(sc, [U, C, A]);
    await K.wait(300);
    for (let k = 0; k < 3; k++) await give10(g, C, U, '▶ видео');
    U.b.textContent = '0 ₸'; U.b.className = 'mu'; K.pop(U.b, 1.3);
    await give10(g, A, C, '📣 ролик', {color:'#a855f7'});
    await pay10(g, A, C, '🪙', 3, 50000);
    cap10(sc, 'Зрители не платят ничего — деньги приносят компании-рекламодатели.');
  },
  async sub(g, sc){
    const U = nd10('🙋', 'зритель'), C = nd10('🎬', 'кино\u00adсервис', 'co'), M = nd10('📅', 'месяц');
    stage10(sc, [U, C, M]);
    await K.wait(300);
    for (const m of ['январь', 'февраль', 'март']){
      if (!sc.isConnected) return;
      M.b.textContent = m; M.b.className = 'mu'; K.pop(M.i, 1.3);
      await pay10(g, U, C, '2 990 ₸', 1, 2990);
      await give10(g, C, U, '🎬', {ms:380});
    }
    cap10(sc, 'Платёж повторяется <b>каждый месяц</b>, пока пользователь не отпишется.');
  },
  async frm(g, sc){
    const us = Array.from({length:6}, (_, k) => h('span', {}, ['🧑', '👩', '👦', '👧', '👨', '🧒'][k]));
    const U = {el:h('div', {class:'nd10'}, h('i', {class:'grp10'}, ...us), h('small', {}, 'пользователи'), h('b'))};
    const C = nd10('🦉', 'приложение', 'co'), P = nd10('⭐', 'Premium');
    stage10(sc, [U, C, P]);
    await K.wait(300);
    await Promise.all(us.map((u, k) => K.wait(k * 90).then(() => give10(g, C, u, '🆓', {ms:420, pop:false}))));
    U.el.querySelector('b').textContent = 'бесплатно'; U.el.querySelector('b').className = 'mu';
    await K.wait(250);
    for (const u of [us[1], us[4]]){
      if (!sc.isConnected) return;
      await chipFly(g.root, u, C.i, '🪙', {color:'#f59e0b', ms:480}); C.v += 1500; C.b.textContent = '+' + tg(C.v); K.pop(C.b, 1.2);
      await give10(g, P, u, '⭐', {ms:420}); u.classList.add('pro');
    }
    cap10(sc, 'Основные функции бесплатно для всех, а за ⭐ расширенные платят только некоторые.');
  },
  async mkt(g, sc){
    const S = nd10('🧑‍🌾', 'продавец'), C = nd10('🛒', 'площадка', 'co'), B = nd10('🙋', 'покупатель');
    stage10(sc, [S, C, B]);
    await K.wait(300);
    await give10(g, S, C, '📦'); await give10(g, C, B, '📦');
    await pay10(g, B, C, '10 000 ₸');
    K.pop(C.i, 1.25); await K.wait(200);
    await chipFly(g.root, C.i, S.i, '9 000 ₸', {color:'#f59e0b', ms:520});
    S.b.textContent = '+' + tg(9000); K.pop(S.b);
    C.b.textContent = '+1 000 ₸'; K.pop(C.b, 1.4);
    cap10(sc, 'С каждой сделки площадка оставляет себе <b>комиссию</b> — здесь 10%.');
  },
  async one(g, sc){
    const U = nd10('🙋', 'покупатель'), C = nd10('⛏️', 'разработчик игры', 'co');
    stage10(sc, [U, C], 'two');
    await K.wait(300);
    await pay10(g, U, C, '5 000 ₸', 1, 5000);
    await give10(g, C, U, '💿 игра');
    U.b.textContent = 'играет годами'; U.b.className = 'mu'; K.pop(U.b);
    cap10(sc, 'Заплатил <b>один раз</b> — и продукт твой, больше платить не нужно.');
  },
};

/* ---------- термины стартапа ---------- */
const TSC10 = {
  async pitch(g, sc){
    const scr = h('div', {class:'scr10'}, '📽️'), tm = h('span', {class:'tm10'}, '3:00'), inv = h('div', {class:'inv10'}, h('span', {}, '🤵🤵🤵'), h('small', {}, 'инвесторы'));
    sc.append(scr, h('div', {class:'row10'}, act10('🧑‍💻', 'основатель'), h('span', {}, '⏱ ', tm), inv));
    const sl = ['😩 Проблема: к ЕНТ трудно готовиться', '💡 Решение: приложение-тренер', '📊 Рынок: 150 000 выпускников в год', '💰 Нужно 10 млн ₸ на запуск'];
    for (let k = 0; k < sl.length; k++){
      await K.wait(k ? 750 : 300); if (!sc.isConnected) return;
      scr.textContent = sl[k]; K.anim(scr, [{opacity:.2}, {opacity:1}], {duration:260});
      const s = 180 - (k + 1) * 45; tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; K.pop(tm);
    }
    await K.wait(500);
    inv.firstChild.textContent = '👍👍👍'; K.pop(inv, 1.25);
    cap10(sc, 'Всего <b>3 минуты</b>, чтобы убедить инвесторов вложить деньги.');
  },
  async angel(g, sc){
    const A = act10('😇', 'частный инвестор'), S = act10('🌱', 'стартап: только идея');
    sc.append(h('div', {class:'row10', style:'gap:44px'}, A, S));
    await K.wait(350);
    await chipFly(g.root, A, S, '💰 свои деньги', {color:'#16a34a', ms:700});
    const i = S.querySelector('i');
    for (const e of ['🌿', '🪴', '🌳']){ await K.wait(380); if (!sc.isConnected) return; i.textContent = e; K.pop(i, 1.4); }
    S.querySelector('small').textContent = 'стартап вырос';
    cap10(sc, 'Он рискует <b>своими</b> деньгами на самом раннем этапе, когда есть только идея и команда.');
  },
  async accel(g, sc){
    const M = [act10('🧑‍🏫', 'наставник'), act10('👩‍💼', 'эксперт'), act10('👨‍💻', 'инженер')];
    const rk = h('span', {class:'rk10'}, '🚀'), fil = h('span', {class:'fil10'});
    const cps = ['1 мес', '2 мес', '3 мес', '🎤 Demo Day'].map((t, k) => h('span', {class:'cp10', style:`left:calc(14px + (100% - 28px) * ${(k + 1) / 4})`}, t));
    cps[3].style.transform = 'translateX(-90%)';
    const trk = h('div', {class:'trk10'}, h('span', {class:'ln10'}), fil, ...cps, rk);
    sc.append(h('div', {class:'row10', style:'gap:18px'}, ...M), trk);
    await K.wait(350);
    for (let k = 0; k < 4; k++){
      if (!sc.isConnected) return;
      if (k < 3) await chipFly(g.root, M[k], rk, '💡', {color:'#f59e0b', ms:460});
      const W = trk.clientWidth - 28, x = W * (k + 1) / 4;
      K.anim(fil, [{width:fil.style.width || '0px'}, {width:x + 'px'}], {duration:420}); fil.style.width = x + 'px';
      await K.anim(rk, [{transform:rk.style.transform || 'none'}, {transform:`translateX(${x - 10}px)`}], {duration:420, easing:'ease-in-out'}); rk.style.transform = `translateX(${x - 10}px)`;
      cps[k].classList.add('on');
    }
    K.burst(rk, 10);
    cap10(sc, 'За <b>3 месяца</b> с наставниками стартап проходит путь, на который ушли бы годы.');
  },
  async ta(g, sc){
    const list = ['🧑‍🎓', '👴', '🧑‍🎓', '👶', '👩‍🍳', '🧑‍🎓', '👮', '👵', '🧑‍🎓', '👨‍🔧'];
    const card = h('div', {class:'co10'}, h('i', {}, '📱'), h('b', {}, 'Приложение «ЕНТ-тренер»'));
    const P = list.map(x => h('span', {}, x)), C = h('div', {class:'ppl10'}, ...P);
    sc.append(card, C);
    await K.wait(400);
    const st = P.filter((p, k) => list[k] === '🧑‍🎓');
    await Promise.all(st.map((p, k) => K.wait(k * 160).then(() => chipFly(g.root, card, p, '🎯', {color:'#dc2626', ms:500, pop:false})).then(() => { p.classList.add('on'); K.pop(p, 1.35); })));
    P.filter(p => !st.includes(p)).forEach(p => p.classList.add('off'));
    cap10(sc, 'Для кого продукт? Для <b>выпускников</b>, которые сдают ЕНТ, — остальным он не нужен.');
  },
  async edge(g, sc){
    const rows = [['тесты в формате ЕНТ', '✅', '✅'], ['объяснения ответов', '✅', '✅'], ['работает без Интернета', '✅', '❌']];
    const T = h('div', {class:'cmp10'}, h('span', {class:'hd fe10'}, ''), h('span', {class:'hd'}, '🦉'), h('span', {class:'hd'}, '🐢'));
    sc.append(h('div', {class:'lg10'}, '🦉 наше приложение · 🐢 конкурент'), T);
    for (let k = 0; k < rows.length; k++){
      await K.wait(450); if (!sc.isConnected) return;
      const c = rows[k].map((t, j) => h('span', {class:j ? '' : 'fe10'}, t));
      T.append(...c); c.forEach(x => K.appear(x));
      if (k === 2){ await K.wait(400); c.forEach(x => x.classList.add('st10')); K.pop(c[1], 1.5); c[0].textContent = '⭐ работает без Интернета'; }
    }
    cap10(sc, 'Тесты и объяснения есть у обоих, а <b>офлайн-режим</b> — только у нас.');
  },
};

ENT.game('bizmodel', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m10 kg-bm', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false;
    st.gi = h('i', {}, GROW10[0]); st.gs = h('b', {}, 'идея');
    g.stage.append(h('div', {class:'grow10'}, 'Ваш стартап:', st.gi, st.gs));
    F = frame(g); st.go = F.go;
    st.fq = shuffle(BM10.slice()); st.eq = shuffle(CO10.slice()); st.tq = shuffle(TERM10.slice()); st.pl = 0;
    const plan = ['flow', 'example', 'plan', 'term', 'flow', 'example', 'term', 'flow'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({flow, example, plan:bplan, term})[kind](next); },
      () => g.finish({say:'Бизнес-модель — как компания зарабатывает: реклама, подписка, freemium, маркетплейс (комиссия), продажа продукта. Бизнес-план — документ с целями и путём к ним. Питч, бизнес-ангел, акселератор, целевая аудитория, конкурентное преимущество — главные слова стартапа.'}));
  }
  /* верные ответы растят стартап: 🌰 → 🌳 */
  function grow(ok){
    if (!ok) return;
    const n = Math.min(GROW10.length - 1, g.done + 1);
    st.gi.textContent = GROW10[n]; st.gs.textContent = n >= 7 ? 'компания' : n >= 5 ? 'растёт' : n >= 3 ? 'первые клиенты' : 'прототип';
    K.pop(st.gi, 1.6);
  }
  const scene = () => { const sc = h('div', {class:'scn10'}); F.scene.append(sc); return sc; };
  function quiz(done, ask, list, right, play, sc, e, hint){
    F.ask.textContent = ask;
    const box = choose(g, st, list, right, async ok => {
      grow(ok);
      await play; if (!g.alive()) return;
      stamp10(sc, right); F.note.innerHTML = e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say(hint);
  }
  const others = (arr, x) => shuffle(arr.filter(y => y !== x).map(y => y.n)).slice(0, 3);
  /* ---------- куда текут деньги ---------- */
  function flow(done){
    const M = st.fq.pop(), sc = scene();
    quiz(done, 'Посмотрите, куда текут деньги. Какая это бизнес-модель?', shuffle([M.n, ...others(BM10, M)]), M.n, FSC10[M.k](g, sc), sc, M.e,
      'Жёлтые значки — деньги, голубые — товар или услуга.');
  }
  /* ---------- компания → модель ---------- */
  function example(done){
    const [k, ic, nm, ds] = st.eq.pop();
    F.ask.textContent = 'Какая бизнес-модель у этой компании? Нажмите на модель.';
    const card = h('div', {class:'co10'}, h('i', {}, ic), h('b', {}, nm), h('small', {}, ds));
    F.scene.append(card);
    const T = tiles(BM10.map(m => ({k:m.k, i:m.i, b:m.n})));
    F.area.append(T.el);
    const right = T.T[k];
    tapPick(g, st, Object.values(T.T), right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      grow(ok);
      await K.fly(card, right, g.root, {scale:.4, duration:600});
      card.style.visibility = 'hidden';
      const it = h('span', {class:'it10'}, `${ic} ${nm}`); right.append(it); K.appear(it); K.pop(right);
      F.note.innerHTML = BM10.find(m => m.k === k).e;
      K.after(g, st, ok, 'Верно!', 'Правильная модель подсвечена зелёным.', done, 2400);
    });
    g.say('Подумайте: кто платит — пользователь, рекламодатель или продавец, — и как часто.');
  }
  /* ---------- собрать бизнес-план ---------- */
  function bplan(done){
    F.ask.textContent = 'Соберите бизнес-план: отметьте разделы, которые в него входят, и нажмите «Сшить».';
    const good = K.sample(BPL10, 4), bad = K.sample(BPX10, 2);
    const cnt = h('small', {}, 'листов: 0'), pgs = h('div', {class:'pgs10'});
    const bnd = h('div', {class:'bnd10'}, h('b', {}, '📒 Бизнес-план'), cnt, pgs);
    F.scene.append(bnd);
    const T = tiles(shuffle([...good, ...bad]).map(([i, b], n) => ({k:'s' + n, i, b, g:good.some(x => x[1] === b)})));
    const items = Object.values(T.T), goodEls = items.filter(el => good.some(x => x[1] === el.querySelector('b').textContent));
    F.area.append(T.el);
    multiPick(g, st, F, items, goodEls, async (ok, picked) => {
      grow(ok);
      let n = 0;
      for (const el of picked.filter(x => goodEls.includes(x))){
        await chipFly(g.root, el, bnd, el.querySelector('i').textContent, {color:'#b45309', ms:480});
        n++; cnt.textContent = 'листов: ' + n; pgs.append(h('span')); K.pop(bnd, 1.05);
      }
      for (const el of picked.filter(x => !goodEls.includes(x))) K.anim(el, [{transform:'none'}, {transform:'translateY(6px) rotate(-4deg)'}, {transform:'none'}], {duration:420});
      F.note.innerHTML = 'Разделы бизнес-плана: <b>резюме проекта</b>, <b>описание продукта</b>, <b>анализ рынка и конкурентов</b>, <b>маркетинговый план</b>, <b>план производства</b>, <b>финансовый план</b>, <b>оценка рисков</b>.';
      K.after(g, st, ok, 'Верно! Бизнес-план сшит.', 'Зелёным отмечены разделы бизнес-плана.', done, 2600);
    }, 'Сшить');
    g.say('Бизнес-план — документ о целях проекта и пути к ним.');
  }
  /* ---------- слова стартапа ---------- */
  function term(done){
    const T = st.tq.pop(), sc = scene();
    quiz(done, 'Какое понятие показано в сценке?', shuffle([T.n, ...others(TERM10, T)]), T.n, TSC10[T.k](g, sc), sc, T.e,
      'Это главные слова из мира стартапов.');
  }
  g.start();
}});

})();
