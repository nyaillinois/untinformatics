/* Раздел 7: игры по базам данных и SQL; «Сито запросов» (7-5) — в конце файла. Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ---------- общее для игр раздела: таблица БД, код SQL, варианты ---------- */
K.css('kg-d7-css', `
.kg-d7 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-d7 .ask code,.kg-d7 .kg-opt code,.kg-d7 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-d7 pre.sq7{max-width:560px;margin:0 auto 10px;text-align:left;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.kg-d7 pre.sq7 .ln{display:block;padding:0 6px;margin:0 -6px;border-radius:5px;transition:background .25s,box-shadow .25s;min-height:1.6em}
.kg-d7 pre.sq7 .ln.cur{background:rgba(250,204,21,.22);box-shadow:inset 3px 0 0 #facc15}
.kg-d7 pre.sq7 .tk{border-radius:4px;cursor:pointer;transition:background .2s,box-shadow .2s}
@media (hover:hover){ .kg-d7 pre.sq7 .tk:hover{background:rgba(255,255,255,.14)} }
.kg-d7 pre.sq7 .tk.ok{background:rgba(34,197,94,.35);box-shadow:0 0 0 2px #22c55e}
.kg-d7 pre.sq7 .tk.no{background:rgba(239,68,68,.35);box-shadow:0 0 0 2px #ef4444}
.kg-d7 .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:600px;margin:12px auto 0}
.kg-d7 .kg-btns.k2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px}
.kg-d7 .kg-btns.k3{grid-template-columns:repeat(3,minmax(0,1fr));max-width:560px}
.kg-d7 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-d7 .mono .kg-opt{font-family:"JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-d7 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-d7 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-d7 .xn b{color:var(--ink)}
.kg-d7 .dbw{position:relative;max-width:100%;margin:0 auto 6px;overflow-x:auto;padding:4px 2px 8px;text-align:center}
.kg-d7 table.dbt{display:inline-table;border-collapse:separate;border-spacing:0;font:14px/1.3 Arial,Helvetica,sans-serif;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:10px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,.08);text-align:left;vertical-align:top}
.kg-d7 .dbt caption{caption-side:top;padding:0 0 5px 4px;font:800 13px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);text-align:left;font-variant-ligatures:none}
.kg-d7 .dbt th{position:relative;background:#e2e8f0;color:#0f172a;padding:6px 10px;font-weight:700;white-space:nowrap;border-bottom:2px solid #cbd5e1;transition:background .3s,color .3s}
.kg-d7 .dbt td{position:relative;padding:6px 10px;border-top:1px solid var(--line);white-space:nowrap;transition:background .3s,color .3s,opacity .3s}
.kg-d7 .dbt tbody tr:first-child td{border-top:0}
.kg-d7 .dbt th.pk::before{content:"🔑 "}
.kg-d7 .dbt th.fk::before{content:"🔗 "}
.kg-d7 .dbt .hl,.kg-d7 .dbt tr.hl td{background:#fef9c3;color:#111}
.kg-d7 .dbt .okr,.kg-d7 .dbt tr.okr td{background:#dcfce7;color:#111}
.kg-d7 .dbt .bad,.kg-d7 .dbt tr.bad td{background:#fee2e2;color:#111}
.kg-d7 .dbt .dim,.kg-d7 .dbt tr.dim td{opacity:.35}
.kg-d7 .dbt [data-tap]{cursor:pointer}
@media (hover:hover){ .kg-d7 .dbt th[data-tap]:hover,.kg-d7 .dbt td[data-tap]:hover,.kg-d7 .dbt tr[data-tap]:hover td{background:#e0f2fe;color:#111} }
.kg-d7 .dbt .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#7c3aed;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;z-index:2;pointer-events:none}
.kg-d7 .dbt .mk.r{background:#dc2626}
.kg-d7 .dbt .mk.g{background:#16a34a}
.kg-d7 svg.wr{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:3}
:root[data-theme=dark] .kg-d7 .dbt th{background:#334155;color:#e2e8f0;border-bottom-color:#475569}
.kg-d7 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap;pointer-events:none}
.kg-d7 .mb7{max-width:320px;margin:8px auto 0;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#111;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,.1);text-align:left}
.kg-d7 .mb7t{display:flex;align-items:center;gap:4px;padding:5px 8px;background:#e2e8f0;color:#475569;font:12px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-d7 .mb7t i{width:8px;height:8px;border-radius:50%;background:#f87171;flex:none}
.kg-d7 .mb7t i+i{background:#fbbf24}
.kg-d7 .mb7t i+i+i{background:#4ade80}
.kg-d7 .mb7t span{min-width:0;margin-left:6px;padding:1px 8px;border-radius:7px;background:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kg-d7 .mb7b{padding:8px 12px;min-height:46px;font:15px/1.5 "Times New Roman",Times,serif}
.kg-d7 .mb7b .emp{color:#94a3b8;font:italic 13px Arial,Helvetica,sans-serif}
.kg-d7 .frm7{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:14px Arial,Helvetica,sans-serif}
.kg-d7 .fld{flex:1 1 110px;min-width:0;min-height:26px;border:1px solid #94a3b8;border-radius:4px;padding:3px 6px;background:#fff;color:#111;font:14px/18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:pre}
.kg-d7 .frm7 .sbm{border:1px solid #94a3b8;border-radius:4px;padding:3px 10px;background:#f1f5f9;color:#111}
.kg-d7 .cap7{text-align:center;font-size:13px;color:var(--mut);margin:6px 0 2px}
@container (max-width:520px){
  .kg-d7 .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-d7 .kg-btns.k3,.kg-d7 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-d7 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-d7 pre.sq7{font-size:12.5px}
  .kg-d7 table.dbt{font-size:12px}
  .kg-d7 .dbt th,.kg-d7 .dbt td{padding:5px 4px}
  .kg-d7 .dbw{padding:4px 0 8px}
}
`);
function sqlCode(src){
  const pre = h('pre', {class:'code sq7'});
  pre.innerHTML = src.replace(/^\n/, '').split('\n').map(ln => `<span class="ln">${ENT.highlight(ln, 'sql') || ' '}</span>`).join('');
  return pre;
}
const markLn = (pre, i) => [...pre.children].forEach((x, k) => x.classList.toggle('cur', k === i));
function frame(g){
  const F = {ask:h('div', {class:'ask'}), scene:h('div'), area:h('div'), note:h('div', {class:'xn'}), go:h('div', {class:'go'})};
  g.stage.append(F.ask, F.scene, F.area, F.note, F.go);
  F.clear = () => [F.ask, F.scene, F.area, F.note, F.go].forEach(x => x.replaceChildren());
  return F;
}
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
/* длинные варианты на телефоне — в одну колонку */
const lng = box => { if ([...box.children].some(b => b.textContent.trim().length > (b.querySelector('code') ? 10 : 14))) box.classList.add('lng'); return box; };
const choose = (...a) => lng(K.choose(...a));
function fill4(right, cands, more = () => K.rint(0, 30)){
  const r = String(right), o = uniq([r, ...cands.map(String).filter(x => x.trim() !== '')]);
  for (let i = 0; o.length < 4 && i < 60; i++){ const m = String(more()); if (m.trim() !== '' && !o.includes(m)) o.push(m); }
  return shuffle(o.slice(0, 4));
}
/* таблица БД: cols — имена полей или {n, pk, fk}; rows — массивы значений */
function dbTable(name, cols, rows){
  const t = h('table', {class:'dbt'});
  const th = cols.map(c => h('th', {class:c.pk ? 'pk' : c.fk ? 'fk' : ''}, c.n || c));
  const trs = rows.map(r => h('tr', {}, ...r.map(v => h('td', {}, v == null ? 'NULL' : String(v)))));
  if (name) t.append(h('caption', {}, name));
  t.append(h('thead', {}, h('tr', {}, ...th)), h('tbody', {}, ...trs));
  return {el:h('div', {class:'dbw'}, t), t, th, trs, td:(r, c) => trs[r].children[c], body:t.tBodies[0]};
}
/* метка над ячейкой */
const mark = (el, text, cls = '') => { const m = h('span', {class:'mk ' + cls}, text); el.append(m); K.anim(m, [{transform:'scale(0)'}, {transform:'scale(1.25)'}, {transform:'none'}], {duration:280}); return m; };
/* линия-связь между элементами a и b внутри box (position:relative) */
function wire(box, a, b, o = {}){
  let svg = box.querySelector(':scope > svg.wr');
  if (!svg){ svg = K.s('svg', {class:'wr'}); box.append(svg); }
  const R = box.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const X = v => v - R.left + (box.scrollLeft || 0), Y = v => v - R.top + (box.scrollTop || 0);
  let d;
  if (rb.left >= ra.right - 4 || ra.left >= rb.right - 4){
    const right = rb.left >= ra.right - 4;
    const x1 = X(right ? ra.right : ra.left), y1 = Y(ra.top + ra.height / 2), x2 = X(right ? rb.left : rb.right), y2 = Y(rb.top + rb.height / 2);
    const bend = Math.max(30, Math.abs(x2 - x1) / 2) * (right ? 1 : -1);
    d = `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
  } else {
    /* одна под другой: от нижнего края к верхнему */
    const down = rb.top >= ra.top;
    const x1 = X(ra.left + ra.width / 2), y1 = Y(down ? ra.bottom : ra.top), x2 = X(rb.left + rb.width / 2), y2 = Y(down ? rb.top : rb.bottom);
    const bend = Math.max(24, Math.abs(y2 - y1) / 2) * (down ? 1 : -1);
    d = `M${x1},${y1} C${x1},${y1 + bend} ${x2},${y2 - bend} ${x2},${y2}`;
  }
  const p = K.s('path', {d, stroke:o.color || '#7c3aed', 'stroke-width':o.w || 3, fill:'none', 'stroke-linecap':'round', 'stroke-dasharray':o.dash || null});
  svg.append(p);
  if (!o.dash){ const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; K.anim(p, [{strokeDashoffset:L}, {strokeDashoffset:0}], {duration:o.ms || 520, easing:'ease-in-out', fill:'forwards'}); }
  return p;
}
const clearWires = box => { const s = box.querySelector(':scope > svg.wr'); if (s) s.replaceChildren(); };
/* значок с текстом летит от элемента from к элементу to */
async function chipFly(root, from, to, text, o = {}){
  const c = h('span', {class:'chip7 kg-ghost'}, text);
  if (o.color) c.style.background = o.color;
  K.layer(root).append(c);
  const r = from.getBoundingClientRect(), w = c.offsetWidth, hh = c.offsetHeight;
  Object.assign(c.style, {left:r.left + r.width / 2 - w / 2 + 'px', top:r.top + r.height / 2 - hh / 2 + 'px', width:w + 'px', height:hh + 'px'});
  c._r = c.getBoundingClientRect(); c._root = root;
  await K.fly(null, to, root, {ghost:c, scale:1, duration:o.ms || 560, arc:o.arc != null ? o.arc : 28});
  if (o.pop !== false) K.pop(to);
}
/* маленькое окно браузера: адрес и содержимое */
function mini(url){
  const body = h('div', {class:'mb7b'});
  return {el:h('div', {class:'mb7'}, h('div', {class:'mb7t'}, h('i'), h('i'), h('i'), h('span', {}, url)), body), body};
}
const NAMES7 = ['Алтынай', 'Арман', 'Жанель', 'Аскар', 'Аружан', 'Мадияр', 'Дана', 'Ерлан', 'Айгерим', 'Нурлан'];
/* выбор нажатием по элементам таблицы: list — элементы, right — верный; onPick(ok, el) */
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

/* ===================== 7-1 Картотека: запись, поле, ключ, индекс, модели БД ===================== */
K.css('kg-rd-css', `
.kg-rd .dbt tr{transition:transform .35s cubic-bezier(.3,1.3,.6,1),box-shadow .35s}
.kg-rd .dbt tr.out{transform:translateX(14px);box-shadow:0 6px 16px rgba(15,23,42,.18)}
.kg-rd .lens{position:absolute;left:0;top:0;font-size:22px;z-index:4;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}
.kg-rd .cnt{display:inline-block;min-width:34px;margin-left:8px;padding:2px 8px;border-radius:9px;background:#111827;color:#fde68a;font:800 14px "JetBrains Mono",ui-monospace,monospace}
.kg-rd .idxw{display:flex;justify-content:center;align-items:flex-start;gap:16px;flex-wrap:wrap}
.kg-rd .idx{display:inline-table}
.kg-rd .idx th{background:#ede9fe;color:#4c1d95}
.kg-rd .mdl{display:block;max-width:360px;width:100%;height:auto;margin:0 auto 4px}
.kg-rd .mdl .nd{fill:#ede9fe;stroke:#7c3aed;stroke-width:2}
.kg-rd .mdl .ln7{stroke:#7c3aed;stroke-width:2.5;fill:none}
.kg-rd .mdl text{font:700 12px Arial,Helvetica,sans-serif;fill:#1f2937}
.kg-rd .mdl .tb{fill:#fff;stroke:#64748b;stroke-width:1.5}
.kg-rd .mdl .tbh{fill:#e2e8f0;stroke:#64748b;stroke-width:1.5}
.kg-rd .exm{text-align:center;font-size:15px;margin:2px auto 8px;max-width:520px;color:var(--ink)}
.kg-rd .apps{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin:6px auto 4px;min-height:60px}
.kg-rd .app{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:28px}
.kg-rd .app small{font:700 12px Arial,Helvetica,sans-serif;color:var(--mut)}
.kg-rd .cyl{position:relative;width:54px;height:62px;margin:0 auto}
.kg-rd .cyl i{position:absolute;left:0;right:0;border-radius:50%/9px;background:#7c3aed}
`);
const RD = {
  stu:{name:'Ученики', cols:['ИИН', 'Имя', 'Город'], key:0, rows:[
    ['080314600123', 'Алтынай', 'Алматы'], ['071102500456', 'Арман', 'Астана'], ['080725600789', 'Жанель', 'Алматы'],
    ['081209500321', 'Арман', 'Актау'], ['070618600654', 'Аружан', 'Алматы'], ['080101500987', 'Мадияр', 'Шымкент']]},
  book:{name:'Книги', cols:['Инв. №', 'Книга', 'Автор', 'Полка'], key:0, rows:[
    [1041, 'Путь Абая', 'Ауэзов', 3], [1042, 'Путь Абая', 'Ауэзов', 3], [1043, 'Кочевники', 'Есенберлин', 5], [1044, 'Абай', 'Ауэзов', 5], [1045, 'Стихи', 'Абай', 3]]},
  car:{name:'Автомобили', cols:['Марка', 'Госномер', 'Цвет', 'Город'], key:1, rows:[
    ['Toyota', '123ABC02', 'белый', 'Алматы'], ['Hyundai', '777KZA01', 'чёрный', 'Астана'], ['Toyota', '505AAA02', 'серый', 'Алматы'], ['Kia', '909BBB13', 'белый', 'Шымкент'], ['Hyundai', '321CCC01', 'белый', 'Астана']]},
  shop:{name:'Товары', cols:['Товар', 'Цена', 'Артикул', 'Склад'], key:2, rows:[
    ['Тетрадь', 150, 'A-17', 'Алматы'], ['Ручка', 120, 'A-18', 'Алматы'], ['Тетрадь', 180, 'B-02', 'Астана'], ['Линейка', 150, 'B-07', 'Астана'], ['Ручка', 120, 'C-11', 'Алматы']]},
};
const MODELS = [
  {m:'Иерархическая', ex:'Папки и файлы на диске: в каждой папке лежат свои папки и файлы.', why:'Иерархическая модель — дерево: у каждого элемента ровно один «родитель» (как папки на диске или генеалогическое дерево).'},
  {m:'Иерархическая', ex:'Генеалогическое дерево семьи: дедушка → его дети → внуки.', why:'Иерархическая модель — дерево: один главный объект, остальные подчинены ему по уровням.'},
  {m:'Сетевая', ex:'Сайты в интернете: любая страница может ссылаться на любую другую.', why:'Сетевая модель: каждый объект может быть связан с любым другим, связи образуют сеть.'},
  {m:'Реляционная', ex:'Школьная база: таблица «Ученики» и таблица «Классы», связанные по номеру класса.', why:'Реляционная модель — данные в связанных таблицах (relation — отношение, таблица). Её предложил Эдгар Кодд.'},
];
if (window.KGTEST) K._d7 = {dbTable, RD};
const DBMS = ['MySQL', 'PostgreSQL', 'MS Access', 'Oracle', 'SQLite', 'MariaDB'];
const NOTDB = [['MS Excel', '📊'], ['MS Word', '📝'], ['Photoshop', '🎨'], ['Google Chrome', '🌐'], ['Paint', '🖌️'], ['PowerPoint', '📽️']];

ENT.game('reldb', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-rd', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go; st.who = [];
    st.fq = shuffle(['row', 'col', 'cell', K.pick(['row', 'col', 'cell'])]); st.kq = shuffle(['book', 'car', 'shop', 'stu']); st.mq = shuffle(MODELS.map((_, i) => i));
    const plan = ['find', 'key', 'model', 'find', 'index', 'key', 'dbms', 'find'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({find, key, model, index, dbms})[kind](next); },
      () => g.finish({say:'Запись — строка таблицы, поле — столбец, значение — ячейка. Первичный ключ уникален и не пуст (ИИН, номер). Индекс ускоряет поиск, как указатель в книге. СУБД — программа для работы с БД: MySQL, Access, Oracle…'}));
  }
  /* ---------- найти запись, поле или значение ---------- */
  function find(done){
    const kind = st.fq.pop(), T = RD.stu, D = dbTable('Ученики', T.cols, T.rows);
    const uniqNames = T.rows.map((r, i) => i).filter(i => T.rows.filter(x => x[1] === T.rows[i][1]).length === 1);
    st.who = st.who || [];
    const ri = K.pick(uniqNames.filter(i => !st.who.includes(i)).length ? uniqNames.filter(i => !st.who.includes(i)) : uniqNames), ci = K.rint(1, T.cols.length - 1), who = T.rows[ri][1];
    st.who.push(ri);
    F.scene.append(D.el);
    let list, right;
    if (kind === 'row'){ F.ask.innerHTML = `Нажмите на <b>запись</b>, в которой Имя — ${who}`; list = D.trs; right = D.trs[ri]; }
    else if (kind === 'col'){ F.ask.innerHTML = `Нажмите на <b>поле</b> «${T.cols[ci]}» (на его заголовок)`; list = D.th; right = D.th[ci]; }
    else { F.ask.innerHTML = `Нажмите на <b>значение</b> поля «${T.cols[ci]}» в записи, где Имя — ${who}`; list = D.trs.flatMap(r => [...r.children]); right = D.td(ri, ci); }
    tapPick(g, st, list, right, async (ok, el) => {
      if (!ok){ el.classList.add('bad'); K.shake(el); await K.wait(350); }
      if (kind === 'row'){
        right.classList.add('okr', 'out'); await K.wait(450);
        for (const td of right.children){ K.pop(td, 1.06); await K.wait(70); }
        mark(right.children[right.children.length - 1], 'запись');
      } else if (kind === 'col'){
        right.classList.add('okr'); mark(right, 'поле');
        for (let r = 0; r < D.trs.length; r++){ D.td(r, ci).classList.add('okr'); await K.wait(90); }
      } else {
        D.trs[ri].classList.add('hl'); D.th[ci].classList.add('hl'); await K.wait(300);
        right.classList.remove('hl'); right.classList.add('okr'); K.pop(right, 1.15); mark(right, 'значение');
      }
      F.note.innerHTML = kind === 'row' ? '<b>Запись</b> — строка таблицы: все данные об одном объекте.' : kind === 'col' ? '<b>Поле</b> — столбец таблицы: одна характеристика у всех объектов. У поля есть имя и тип.' : '<b>Значение</b> — содержимое одной ячейки: пересечение записи и поля.';
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2300);
    });
    g.say('Запись — строка, поле — столбец, значение — ячейка.');
  }
  /* ---------- какое поле годится в первичный ключ ---------- */
  function key(done){
    const T = RD[st.kq.pop()], D = dbTable(T.name, T.cols, T.rows);
    F.ask.textContent = `Какое поле таблицы «${T.name}» подойдёт для первичного ключа?`;
    F.scene.append(D.el);
    const box = choose(g, st, T.cols.slice(), T.cols[T.key], async (ok, b) => {
      const ci = T.cols.indexOf(b.textContent.trim());
      const scan = async c => {
        D.th[c].classList.add('hl');
        const seen = {}; let dup = false;
        for (let r = 0; r < T.rows.length; r++){
          const v = String(T.rows[r][c]), td = D.td(r, c);
          td.classList.add('hl'); await K.wait(170);
          if (v in seen){ dup = true; td.classList.add('bad'); D.td(seen[v], c).classList.add('bad'); mark(td, 'повтор!', 'r'); K.shake(td); await K.wait(250); }
          else { seen[v] = r; td.classList.remove('hl'); td.classList.add('okr'); }
        }
        return dup;
      };
      if (!ok){
        await scan(ci);
        await K.wait(600);
        D.th[ci].classList.remove('hl'); for (let r = 0; r < T.rows.length; r++) D.td(r, ci).classList.remove('okr');
      }
      await scan(T.key);
      D.th[T.key].classList.remove('hl'); D.th[T.key].classList.add('pk', 'okr'); K.pop(D.th[T.key], 1.12); K.burst(D.th[T.key], 8);
      F.note.innerHTML = `Значения первичного ключа не повторяются и не бывают пустыми: <b>${T.cols[T.key]}</b> у каждой записи свой. Имена, города, цены могут совпадать.`;
      K.after(g, st, ok, 'Верно!', `Ключ — ${T.cols[T.key]}.`, done, 2600);
    });
    if (T.cols.length === 3) box.classList.add('k3');
    F.area.append(box);
    g.say('Первичный ключ однозначно определяет запись: его значения уникальны и не пусты.');
  }
  /* ---------- модели данных ---------- */
  function model(done){
    const M = MODELS[st.mq.pop()];
    F.ask.textContent = 'Какая модель базы данных описана?';
    F.scene.append(h('div', {class:'exm'}, M.ex));
    const box = choose(g, st, ['Иерархическая', 'Сетевая', 'Реляционная'], M.m, async ok => {
      const svg = drawModel(M.m); F.scene.append(svg);
      await grow(svg);
      F.note.innerHTML = M.why;
      K.after(g, st, ok, 'Верно!', `Это ${M.m.toLowerCase()} модель.`, done, 2600);
    });
    box.classList.add('k3');
    F.area.append(box);
    g.say('Дерево — иерархическая, сеть связей — сетевая, связанные таблицы — реляционная.');
  }
  function drawModel(m){
    const svg = K.s('svg', {class:'mdl', viewBox:'0 0 360 170'});
    const node = (x, y, t) => [K.s('rect', {class:'nd', x:x - 34, y:y - 13, width:68, height:26, rx:8}), K.s('text', {x, y:y + 4, 'text-anchor':'middle'}, t)];
    const line = (x1, y1, x2, y2) => K.s('line', {class:'ln7', x1, y1, x2, y2});
    const parts = [];
    if (m === 'Иерархическая'){
      const L1 = [[180, 22, 'Корень']], L2 = [[95, 82, 'Папка A'], [265, 82, 'Папка B']], L3 = [[45, 145, 'файл'], [145, 145, 'файл'], [225, 145, 'файл'], [310, 145, 'файл']];
      L2.forEach(([x, y]) => parts.push([line(180, 35, x, y - 13)]));
      L3.forEach(([x, y], i) => parts.push([line(L2[i < 2 ? 0 : 1][0], 95, x, y - 13)]));
      [...L1, ...L2, ...L3].forEach(([x, y, t]) => parts.push(node(x, y, t)));
    } else if (m === 'Сетевая'){
      const P = [[60, 40, 'Сайт 1'], [180, 25, 'Сайт 2'], [300, 45, 'Сайт 3'], [100, 135, 'Сайт 4'], [250, 138, 'Сайт 5']];
      [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [0, 4], [1, 3]].forEach(([a, b]) => parts.push([line(P[a][0], P[a][1], P[b][0], P[b][1])]));
      P.forEach(([x, y, t]) => parts.push(node(x, y, t)));
    } else {
      const tb = (x, title, rows) => { const g2 = [K.s('rect', {class:'tbh', x, y:30, width:120, height:24, rx:4}), K.s('text', {x:x + 60, y:46, 'text-anchor':'middle'}, title)]; rows.forEach((r, i) => g2.push(K.s('rect', {class:'tb', x, y:54 + i * 22, width:120, height:22}), K.s('text', {x:x + 8, y:69 + i * 22}, r))); return g2; };
      parts.push(tb(20, 'Ученики', ['Алтынай | 11А', 'Арман | 10Б', 'Жанель | 11А']), tb(220, 'Классы', ['11А | 2 этаж', '10Б | 3 этаж']));
      parts.push([K.s('path', {class:'ln7', d:'M140,65 C180,65 180,65 220,65'})], [K.s('path', {class:'ln7', d:'M140,109 C180,109 180,65 220,65'})], [K.s('path', {class:'ln7', d:'M140,87 C180,87 180,87 220,87'})]);
    }
    svg._parts = parts;
    return svg;
  }
  async function grow(svg){
    for (const p of svg._parts){ svg.append(...p); p.forEach(e => K.anim(e, [{opacity:0}, {opacity:1}], {duration:260})); await K.wait(110); }
  }
  /* ---------- индекс ускоряет поиск ---------- */
  function index(done){
    const T = RD.stu, D = dbTable('Ученики', T.cols, T.rows);
    const cand = T.rows.map((r, i) => i).filter(i => i >= 2 && T.rows.filter(x => x[1] === T.rows[i][1]).length === 1);
    const ri = K.pick(cand), who = T.rows[ri][1];
    F.ask.innerHTML = `Индекса нет: СУБД проверяет записи по порядку. Сколько записей она просмотрит, чтобы найти ${who}?`;
    F.scene.append(D.el);
    const box = choose(g, st, fill4(ri + 1, [ri, ri + 2, T.rows.length, 1], () => K.rint(1, T.rows.length)), String(ri + 1), async ok => {
      const lens = h('span', {class:'lens'}, '🔍'), cnt = h('span', {class:'cnt'}, '0');
      D.el.append(lens); F.ask.append(cnt);
      const at = r => { const a = D.el.getBoundingClientRect(), b = D.trs[r].getBoundingClientRect(); return `translate(${b.right - a.left - 6}px, ${b.top - a.top}px)`; };
      lens.style.transform = at(0);
      for (let r = 0; r <= ri; r++){
        await K.anim(lens, [{transform:lens.style.transform}, {transform:at(r)}], {duration:240}); lens.style.transform = at(r);
        cnt.textContent = r + 1; D.trs[r].classList.add(r === ri ? 'okr' : 'dim'); await K.wait(180);
      }
      K.burst(D.trs[ri], 8); lens.remove();
      const order = T.rows.map((r, i) => i).sort((a, b) => T.rows[a][1].localeCompare(T.rows[b][1], 'ru'));
      const I = dbTable('Индекс по имени', ['Имя', '→ запись'], order.map(i => [T.rows[i][1], i + 1]));
      I.t.classList.add('idx');
      const wrap = h('div', {class:'idxw'}); D.el.before(wrap); wrap.append(I.el, D.el); K.appear(I.el);
      const k = order.indexOf(ri);
      await K.wait(300); I.trs[k].classList.add('okr'); K.pop(I.trs[k].children[0], 1.15);
      F.note.innerHTML = `Без индекса — ${ri + 1} ${K.plural(ri + 1, ['проверка', 'проверки', 'проверок'])} по порядку. Индекс — отсортированный указатель (как в конце книги): по нему СУБД сразу находит нужную запись.`;
      K.after(g, st, ok, 'Верно!', `Нужно ${ri + 1}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Индекс — как предметный указатель в книге: ускоряет поиск записи.');
  }
  /* ---------- что из этого СУБД ---------- */
  function dbms(done){
    const right = K.pick(DBMS), others = K.sample(NOTDB, 3), list = shuffle([right, ...others.map(x => x[0])]);
    F.ask.textContent = 'Какая из этих программ — СУБД (система управления базами данных)?';
    const apps = h('div', {class:'apps'}, ...list.map(() => h('div', {class:'app'}, '❔', h('small', {}, '?'))));
    F.scene.append(apps);
    const box = choose(g, st, list, right, async ok => {
      const i = list.indexOf(right);
      for (let k = 0; k < list.length; k++){
        const o = NOTDB.find(x => x[0] === list[k]), a = apps.children[k];
        a.firstChild.textContent = o ? o[1] : '🗄️'; a.querySelector('small').textContent = list[k]; a.style.opacity = k === i ? 1 : .35;
        K.pop(a, 1.1); await K.wait(120);
      }
      K.pop(apps.children[i], 1.25); K.burst(apps.children[i], 10);
      F.note.innerHTML = `<b>${right}</b> — СУБД. Популярные реляционные СУБД: MySQL, PostgreSQL, Oracle, MS SQL Server, MS Access, SQLite. Excel — электронные таблицы, а не СУБД.`;
      K.after(g, st, ok, 'Верно!', `СУБД — ${right}.`, done, 2400);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('СУБД создаёт базу, хранит данные и выполняет запросы к ним.');
  }
  g.start();
}});

/* ===================== 7-2 Формочки для данных: типы полей ===================== */
K.css('kg-dt-css', `
.kg-dt .tray{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:2px auto 10px;min-height:36px;max-width:560px}
.kg-dt .chip{max-width:220px;padding:7px 11px;border-radius:10px;background:#e0e7ff;color:#312e81;font:700 13.5px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kg-dt .chip.gone{visibility:hidden}
.kg-dt .ty{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:7px;background:#111827;color:#fde68a;font:700 12px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;vertical-align:1px}
.kg-dt .dbt td.v{min-width:150px;max-width:190px;overflow:hidden;text-overflow:ellipsis}
.kg-dt .dbt td.wn{background:#fef3c7;color:#111}
.kg-dt .dbt td a{color:#1d4ed8;text-decoration:underline}
.kg-dt .verdict{display:block;width:max-content;max-width:100%;margin:2px auto 6px;padding:4px 10px;border-radius:8px;font-size:13.5px;font-weight:700}
.kg-dt .verdict.bad{background:var(--badbg);color:var(--bad)}
.kg-dt .verdict.wn{background:var(--warnbg);color:var(--warn)}
.kg-dt .verdict.ok{background:var(--okbg);color:var(--ok)}
.kg-dt .sorter{display:flex;flex-direction:column;align-items:center;gap:8px;margin:6px auto 4px}
.kg-dt .slot{position:relative;min-width:170px;padding:16px 18px 12px;border-radius:16px;border:3px dashed #94a3b8;background:var(--bg2);text-align:center;transition:border-color .3s,background .3s,box-shadow .3s}
.kg-dt .slot .sl{font:800 18px "JetBrains Mono",ui-monospace,monospace;color:var(--ink);font-variant-ligatures:none}
.kg-dt .slot .in{min-height:34px;margin-top:8px;display:flex;justify-content:center;align-items:center}
.kg-dt .slot.ok{border-color:var(--ok);border-style:solid;background:var(--okbg);box-shadow:0 0 0 4px rgba(34,197,94,.18)}
.kg-dt .slot.no{border-color:var(--bad);border-style:solid;background:var(--badbg)}
@container (max-width:520px){ .kg-dt .dbt td.v{min-width:120px;max-width:150px} .kg-dt .chip{font-size:12.5px;max-width:150px} }
`);
const ABOUT = ['Люблю программировать на Python, участвую в олимпиадах по информатике, играю в шахматы и на домбре, читаю книги о космосе и мечтаю создать собственный стартап, который поможет школьникам готовиться к ЕНТ. В свободное время делаю сайты и снимаю короткие видео о науке для своего канала.',
  'Занимаюсь робототехникой третий год: собираю роботов из конструктора, программирую их движения и датчики, а прошлой весной наша команда заняла призовое место на городском турнире. Ещё увлекаюсь фотографией, хожу в походы в горы Заилийского Алатау и учу английский и китайский языки.'];
const FSQL = [
  {f:'age', vk:'int', vals:[17, 16, 18], r:'INT', w:['VARCHAR(20)', 'DATE', 'BOOLEAN'], why:'Возраст — целое число, с ним считают и сравнивают: <b>INT</b>.'},
  {f:'price', vk:'dec', vals:['1990.50', '250.00', '74.90'], r:'DECIMAL(8,2)', w:['INT', 'DATE', 'CHAR(12)'], why:'Цена с тиынами — <b>DECIMAL(8,2)</b>: точное число, 2 знака после точки (для денег).'},
  {f:'birthday', vk:'date', vals:['2008-03-14', '2007-11-02', '2008-07-25'], r:'DATE', w:['INT', 'VARCHAR(20)', 'BOOLEAN'], why:"Дату хранят в <b>DATE</b> (формат 'ГГГГ-ММ-ДД'): даты можно сравнивать и сортировать."},
  {f:'phone', vk:'phone', vals:['+7 701 555 12 34', '8 727 250 00 01', '+7 777 000 11 22'], r:'VARCHAR(20)', w:['INT', 'FLOAT', 'DATE'], why:'Телефон — это текст (<b>VARCHAR</b>): в нём +, пробелы и ведущие нули, а считать с ним нечего.'},
  {f:'iin', vk:'iin', vals:['080314600123', '071102500456', '080725600789'], r:'CHAR(12)', w:['INT', 'FLOAT', 'BOOLEAN'], why:'ИИН — ровно 12 цифр, но не число для вычислений: <b>CHAR(12)</b> сохранит ведущий ноль.'},
  {f:'is_member', vk:'bool', vals:['Да', 'Нет', 'Да'], r:'BOOLEAN', w:['INT', 'DATE', 'BLOB'], why:'Всего два значения, истина или ложь: <b>BOOLEAN</b>.'},
  {f:'photo', vk:'file', vals:['aru.jpg', 'arman.png', 'zhanel.jpg'], r:'BLOB', w:['INT', 'DATE', 'BOOLEAN'], why:'Рисунки и файлы — двоичные данные: <b>BLOB</b>.'},
  {f:'id', vk:'id', vals:[1, 2, 3], r:'INT AUTO_INCREMENT', w:['VARCHAR(20)', 'DATE', 'BOOLEAN'], why:'<b>AUTO_INCREMENT</b> сам ставит номер 1, 2, 3… каждой новой записи.'},
  {f:'about', vk:'long', vals:ABOUT, r:'TEXT', w:['CHAR(12)', 'INT', 'DATE'], why:'Длинный текст — <b>TEXT</b>. В CHAR(12) поместится всего 12 символов.'},
  {f:'height', vk:'flt', vals:[1.72, 1.65, 1.8], r:'FLOAT', w:['INT', 'DATE', 'BOOLEAN'], why:'Рост в метрах — дробное число: <b>FLOAT</b>. INT отбросит дробную часть.'},
];
const FACC = [
  {f:'Код', vk:'id', vals:[1, 2, 3], r:'Счётчик', w:['Короткий текст', 'Дата/время', 'Логический'], why:'<b>Счётчик</b> сам нумерует записи 1, 2, 3… — обычно это ключевое поле.'},
  {f:'Цена', vk:'dec', vals:['1990.50', '250.00', '74.90'], r:'Денежный', w:['Логический', 'Дата/время', 'Гиперссылка'], why:'Денежные суммы — тип <b>Денежный</b>.'},
  {f:'Дата рождения', vk:'date', vals:['2008-03-14', '2007-11-02', '2008-07-25'], r:'Дата/время', w:['Числовой', 'Логический', 'Поле объекта OLE'], why:'Даты — тип <b>Дата/время</b>.'},
  {f:'Телефон', vk:'phone', vals:['+7 701 555 12 34', '8 727 250 00 01', '+7 777 000 11 22'], r:'Короткий текст', w:['Числовой', 'Денежный', 'Дата/время'], why:'Телефон хранят как <b>Короткий текст</b> (до 255 символов): с ним не считают.'},
  {f:'Член клуба', vk:'bool', vals:['Да', 'Нет', 'Да'], r:'Логический', w:['Числовой', 'Дата/время', 'Гиперссылка'], why:'Да/Нет — тип <b>Логический</b>.'},
  {f:'Фото', vk:'file', vals:['aru.jpg', 'arman.png', 'zhanel.jpg'], r:'Поле объекта OLE', w:['Короткий текст', 'Денежный', 'Логический'], why:'Рисунки и документы — <b>Поле объекта OLE</b> (или Вложение).'},
  {f:'О себе', vk:'long', vals:ABOUT, r:'Длинный текст', w:['Короткий текст', 'Числовой', 'Счётчик'], why:'Большой текст — <b>Длинный текст</b> (поле MEMO). В короткий помещается только 255 символов.'},
  {f:'Сайт', vk:'url', vals:['https://bilimland.kz', 'https://edu.gov.kz', 'mailto:info@school.kz'], r:'Гиперссылка', w:['Числовой', 'Дата/время', 'Логический'], why:'Адреса сайтов и e-mail — тип <b>Гиперссылка</b>.'},
  {f:'Возраст', vk:'int', vals:[17, 16, 18], r:'Числовой', w:['Короткий текст', 'Дата/время', 'Логический'], why:'Числа для вычислений — тип <b>Числовой</b>.'},
];
const FITS = [
  {t:'DATE', r:"'2008-03-14'", w:["'14 марта'", "'вчера'", 'TRUE'], why:"Дата в SQL пишется в кавычках в формате <code>'ГГГГ-ММ-ДД'</code>."},
  {t:'INT', r:'17', w:['17.5', "'семнадцать'", "'2008-03-14'"], why:'INT — только целые числа, без кавычек.'},
  {t:'BOOLEAN', r:'TRUE', w:["'может быть'", '2.5', "'2008-03-14'"], why:'BOOLEAN хранит только истину или ложь: TRUE или FALSE.'},
  {t:'CHAR(3)', r:"'KZT'", w:["'тенге'", "'доллар'", "'Казахстан'"], why:'CHAR(3) — строка ровно из 3 символов: код валюты KZT помещается, длинные слова — нет.'},
  {t:'DECIMAL(5,2)', r:'125.50', w:['12345.678', "'сто'", "'2008-03-14'"], why:'DECIMAL(5,2): всего 5 цифр, из них 2 после точки, то есть не больше 999.99.'},
];
const tcat = t => /AUTO_INCREMENT|Счётчик/.test(t) ? 'ctr' : /^INT|Числовой/.test(t) ? 'int' : /DECIMAL|Денежный/.test(t) ? 'dec' : /FLOAT/.test(t) ? 'flt'
  : /^CHAR/.test(t) ? 'char' : /VARCHAR|Короткий/.test(t) ? 'str' : /TEXT|Длинный/.test(t) ? 'txt' : /DATE|Дата/.test(t) ? 'date' : /BOOLEAN|Логический/.test(t) ? 'bool' : /BLOB|OLE/.test(t) ? 'blob' : /Гиперссылка/.test(t) ? 'link' : 'str';
const cut = (s, n = 20) => s.length > n ? s.slice(0, n) + '…' : s;
/* как значение выглядит в поле выбранного типа: t — текст, s — ok / wn / bad, m — пояснение */
function shown(type, vk, v){
  const c = tcat(type), s = String(v), num = ['int', 'id', 'dec', 'flt'].includes(vk);
  if (c === 'ctr') return vk === 'id' ? {t:s, s:'ok'} : {t:'✕', s:'bad', m:'счётчик сам ставит номера 1, 2, 3…'};
  if (c === 'int'){
    if (vk === 'int') return {t:s, s:'ok'};
    if (vk === 'id') return {t:s, s:'wn', m:'номера придётся вводить вручную'};
    if (vk === 'dec' || vk === 'flt') return type === 'Числовой' ? {t:s, s:'wn', m:'для денег есть тип «Денежный»'} : {t:String(Math.trunc(+v)), s:'bad', m:'дробная часть пропала'};
    if (vk === 'iin') return {t:String(+v), s:'bad', m:'ведущий 0 потерян'};
    if (vk === 'date') return {t:s.slice(0, 4), s:'bad', m:'от даты остался только год'};
    return {t:'✕', s:'bad', m:'это не число'};
  }
  if (c === 'dec' || c === 'flt'){
    if (num) return {t:type === 'Денежный' ? (+v).toLocaleString('ru-RU', {minimumFractionDigits:2}) + ' ₸' : s, s:vk === 'int' || vk === 'id' ? 'wn' : 'ok', m:vk === 'int' || vk === 'id' ? 'хватило бы целого типа' : ''};
    if (vk === 'iin') return {t:(+v).toExponential(2), s:'bad', m:'ведущий 0 потерян'};
    return {t:'✕', s:'bad', m:'это не число'};
  }
  if (c === 'char' || c === 'str'){
    const n = c === 'char' || /\d/.test(type) ? +(type.match(/\d+/) || [255])[0] : 255;
    if (s.length > n) return {t:s.slice(0, Math.min(n, 14)) + '…', s:'bad', m:`не влезло: больше ${n} символов`};
    if (num) return {t:`'${s}'`, s:'wn', m:'число стало текстом: его не посчитать'};
    if (vk === 'date') return {t:`'${s}'`, s:'wn', m:'дата стала текстом: не сравнить по времени'};
    if (vk === 'bool') return {t:`'${s}'`, s:'wn', m:'для да/нет есть логический тип'};
    if (vk === 'file') return {t:`'${s}'`, s:'wn', m:'сохранится только имя файла'};
    if (vk === 'url') return {t:s, s:'wn', m:'адрес не станет ссылкой'};
    if (vk === 'long') return {t:cut(s), s:'wn', m:'для длинного текста есть отдельный тип'};
    return {t:`'${s}'`, s:'ok'};
  }
  if (c === 'txt') return vk === 'long' ? {t:cut(s), s:'ok'} : {t:cut(s), s:'wn', m:'это тип для длинных текстов'};
  if (c === 'date') return vk === 'date' ? {t:'📅 ' + s.split('-').reverse().join('.'), s:'ok'} : {t:'✕', s:'bad', m:'это не дата'};
  if (c === 'bool') return vk === 'bool' ? {t:v === 'Да' ? '☑ да' : '☐ нет', s:'ok'} : {t:'✕', s:'bad', m:'тут только да или нет'};
  if (c === 'blob') return vk === 'file' ? {t:'🖼 ' + s, s:'ok'} : {t:'0101…', s:'bad', m:'BLOB хранит файлы, а не ' + (num ? 'числа' : 'текст')};
  return vk === 'url' ? {t:s, s:'ok', a:true} : {t:cut(s), s:'wn', m:'это не адрес'};
}

ENT.game('dtypes', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-dt', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.sq = shuffle(FSQL.map((_, i) => i)); st.aq = shuffle(FACC.map((_, i) => i)); st.tq = shuffle(FITS.map((_, i) => i));
    const plan = ['sql', 'acc', 'fit', 'sql', 'acc', 'fit', 'sql', 'acc'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); (kind === 'fit' ? fit : field)(kind, next); },
      () => g.finish({say:'Тип поля решает, что в нём можно хранить: INT — целые, DECIMAL — деньги, VARCHAR/CHAR — текст (телефон, ИИН), DATE — даты, BOOLEAN — да/нет, BLOB — файлы. В Access: Счётчик, Числовой, Денежный, Короткий и Длинный текст, Дата/время, Логический, Поле объекта OLE, Гиперссылка.'}));
  }
  /* ---------- какой тип у поля ---------- */
  function field(kind, done){
    const acc = kind === 'acc', Q = acc ? FACC[st.aq.pop()] : FSQL[st.sq.pop()];
    F.ask.innerHTML = `Какой тип данных выбрать для поля <code>${esc(Q.f)}</code>${acc ? ' в MS Access' : ''}?`;
    const tray = h('div', {class:'tray'}, ...Q.vals.map(v => h('span', {class:'chip'}, cut(String(v), 24))));
    const ty = h('span', {class:'ty'}, '?');
    const D = dbTable(acc ? 'Таблица Ученики (Access)' : 'CREATE TABLE Students', [acc ? 'Имя' : 'name', Q.f], ['Алтынай', 'Арман', 'Жанель'].slice(0, Q.vals.length).map(n => [n, '']));
    D.th[1].append(ty);
    D.trs.forEach(tr => tr.children[1].classList.add('v'));
    const verdict = h('span', {class:'verdict', style:'visibility:hidden'}, '.');
    F.scene.append(tray, D.el, verdict);
    const pour = async type => {
      ty.textContent = type; K.pop(ty, 1.2);
      let worst = null;
      for (let i = 0; i < Q.vals.length; i++){
        const chip = tray.children[i], td = D.td(i, 1), r = shown(type, Q.vk, Q.vals[i]);
        await K.fly(chip, td, g.root, {scale:.8, duration:420}); chip.classList.add('gone');
        td.replaceChildren(r.a ? h('a', {}, r.t) : r.t); td.classList.add(r.s === 'ok' ? 'okr' : r.s === 'wn' ? 'wn' : 'bad'); K.pop(td, 1.06);
        if (r.s !== 'ok' && (!worst || r.s === 'bad')) worst = r;
        await K.wait(120);
      }
      verdict.className = 'verdict ' + (worst ? worst.s : 'ok'); verdict.style.visibility = '';
      verdict.textContent = worst ? `${type}: ${worst.m}` : `${type}: все значения на месте`;
      K.appear(verdict);
      return !worst;
    };
    const box = choose(g, st, shuffle([Q.r, ...Q.w]), Q.r, async (ok, b) => {
      const pick = b.textContent.trim();
      await pour(pick);
      if (!ok){
        await K.wait(1500);
        D.trs.forEach(tr => { const td = tr.children[1]; td.replaceChildren(); td.classList.remove('okr', 'wn', 'bad'); });
        [...tray.children].forEach(c => c.classList.remove('gone'));
        verdict.style.visibility = 'hidden';
        await K.wait(250);
        await pour(Q.r);
      }
      K.burst(D.th[1], 8);
      F.note.innerHTML = Q.why;
      K.after(g, st, ok, 'Верно!', `Нужен тип ${esc(Q.r)}.`, done, 2600);
    }, o => acc ? esc(o) : `<code>${esc(o)}</code>`);
    if (!acc) box.classList.add('mono');
    box.classList.add('k2');
    F.area.append(box);
    g.say('Выберите тип — и значения «польются» в столбец. Посмотрите, что с ними станет.');
  }
  /* ---------- какое значение пролезет в поле ---------- */
  function fit(kind, done){
    const Q = FITS[st.tq.pop()];
    F.ask.innerHTML = `Какое значение можно записать в поле типа <code>${esc(Q.t)}</code>?`;
    const inn = h('div', {class:'in'}), slot = h('div', {class:'slot'}, h('div', {class:'sl'}, Q.t), inn);
    F.scene.append(h('div', {class:'sorter'}, slot));
    const list = shuffle([Q.r, ...Q.w]);
    const box = choose(g, st, list, Q.r, async (ok, b) => {
      const put = async (btn, v, good) => {
        await K.fly(btn, slot, g.root, {scale:.8, duration:480});
        if (good){ inn.replaceChildren(h('span', {class:'chip'}, v)); slot.classList.remove('no'); slot.classList.add('ok'); K.pop(slot, 1.06); K.burst(slot, 10); }
        else { slot.classList.add('no'); K.shake(slot); inn.replaceChildren(h('span', {style:'color:var(--bad);font-weight:800'}, '✕ не подходит')); }
      };
      await put(b, b.textContent.trim(), ok);
      if (!ok){ await K.wait(900); await put(box.children[list.indexOf(Q.r)], Q.r, true); }
      F.note.innerHTML = Q.why;
      K.after(g, st, ok, 'Подошло!', `Подходит ${esc(Q.r)}.`, done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono', 'k2');
    F.area.append(box);
    g.say('Значение должно «пролезть» в форму поля, как фигурка в сортер.');
  }
  g.start();
}});

/* ===================== 7-3 Строитель таблиц: CREATE, INSERT, ALTER, DROP ===================== */
K.css('kg-dd-css', `
.kg-dd .site{position:relative;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0 auto 6px}
.kg-dd .empty6{color:var(--mut);font-size:14px;font-style:italic;padding:18px 0}
.kg-dd .dbcyl{display:flex;flex-direction:column;align-items:center;gap:4px;font:800 14px "JetBrains Mono",ui-monospace,monospace;color:var(--ink)}
.kg-dd .dbcyl svg{width:70px;height:80px}
.kg-dd .replay{border:0;background:none;color:var(--acc);font-weight:700;cursor:pointer;font-size:14px;margin:2px auto 0;display:block}
.kg-dd .bins{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:520px;margin:10px auto 0}
.kg-dd .bin{min-height:96px;padding:10px;border-radius:14px;border:2px dashed var(--line);background:var(--bg2);text-align:center;transition:border-color .3s,background .3s}
.kg-dd .bin b{display:block;margin-bottom:6px}
.kg-dd .bin .lst{font:700 12.5px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);min-height:18px}
.kg-dd .bin.on{border-style:solid;border-color:var(--ok);background:var(--okbg)}
.kg-dd .cmdc{display:block;width:max-content;max-width:100%;margin:0 auto;padding:8px 12px;border-radius:10px;background:var(--code);color:var(--codeink);font:700 14px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:normal}
.kg-dd .fix{display:block;width:max-content;max-width:100%;margin:6px auto 0;padding:4px 10px;border-radius:8px;background:var(--okbg);color:var(--ink);font:700 13.5px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
`);
const DDCMD = [
  {k:'create', sql:'CREATE TABLE Students (\n  id INT,\n  name VARCHAR(30),\n  age INT\n);', short:'CREATE TABLE Students (…);', d:'создаст новую пустую таблицу'},
  {k:'insert', sql:"INSERT INTO Students VALUES (4, 'Аскар', 16);", short:"INSERT INTO Students VALUES (…);", d:'добавит в таблицу новую запись'},
  {k:'alter', sql:'ALTER TABLE Students ADD city VARCHAR(30);', short:'ALTER TABLE Students ADD city …;', d:'добавит в таблицу новое поле'},
  {k:'delete', sql:'DELETE FROM Students;', short:'DELETE FROM Students;', d:'удалит все записи, а поля останутся'},
  {k:'drop', sql:'DROP TABLE Students;', short:'DROP TABLE Students;', d:'удалит таблицу целиком'},
  {k:'db', sql:'CREATE DATABASE school;', short:'CREATE DATABASE school;', d:'создаст новую базу данных'},
];
const DDBUG = [
  {src:'INSERT INTO Students VALUES (5, Аружан, 17);', bug:'Аружан', fix:"'Аружан'", why:'Текст в SQL берут в кавычки: <code>\'Аружан\'</code>. Числа пишут без кавычек.'},
  {src:"INSERT INTO Students VALUES (5, 'Аружан', 'семнадцать');", bug:"'семнадцать'", fix:'17', why:'Поле age имеет тип INT — в него записывают число <code>17</code>, а не слово.'},
  {src:"INSERT INTO Students (name, age) VALUES ('Аружан', 17, 'Алматы');", bug:"'Алматы'", fix:"('Аружан', 17)", why:'Указано два поля (name, age) — значит, и значений должно быть ровно два.'},
  {src:'ALTER TABLE Students DELETE city;', bug:'DELETE', fix:'ALTER TABLE Students DROP COLUMN city;', why:'Поле удаляют так: <code>ALTER TABLE … DROP COLUMN city</code>. DELETE удаляет записи, а не поля.'},
  {src:"ADD INTO Students VALUES (5, 'Аружан', 17);", bug:'ADD', fix:"INSERT INTO Students VALUES (…);", why:'Запись добавляет команда <code>INSERT INTO</code>. ADD бывает только внутри ALTER TABLE.'},
];
const DDL = [['CREATE TABLE Clubs (id INT, name VARCHAR(30));', 1], ['ALTER TABLE Students ADD email VARCHAR(50);', 1], ['DROP TABLE Clubs;', 1],
  ["INSERT INTO Students VALUES (6, 'Мадияр', 16);", 0], ['UPDATE Students SET age = 18 WHERE id = 2;', 0], ['DELETE FROM Students WHERE age < 16;', 0], ["SELECT name FROM Students WHERE age = 17;", 0]];
const START = [[1, 'Алтынай', 18], [2, 'Арман', 17], [3, 'Жанель', 16]];
const PETS = ['Барсик', 'Шарик', 'Мурка', 'Тузик', 'Рыжик', 'Снежок', 'Пушок'];
/* таблица, которая меняется на глазах */
function liveTable(name, cols, rows){
  const D = dbTable(name, cols, rows), L = {D, cols:cols.slice(), n:rows.length};
  L.addRow = async r => { const tr = h('tr', {}, ...r.map(v => h('td', {}, v == null ? 'NULL' : String(v)))); D.body.append(tr); L.n++; await K.anim(tr, [{transform:'translateY(-22px)', opacity:0}, {transform:'none', opacity:1}], {duration:340, easing:'cubic-bezier(.3,1.4,.6,1)'}); };
  L.delRow = async tr => { tr.classList.add('bad'); await K.anim(tr, [{transform:'none', opacity:1}, {transform:'translateY(18px) rotate(2deg)', opacity:0}], {duration:360}); tr.remove(); L.n--; };
  L.addCol = async n => { const th = h('th', {}, n); D.t.tHead.rows[0].append(th); K.appear(th); L.cols.push(n); for (const tr of [...D.body.children]){ const td = h('td', {}, 'NULL'); tr.append(td); K.appear(td); await K.wait(70); } };
  L.delCol = async n => { const i = L.cols.indexOf(n); const cells = [D.t.tHead.rows[0].children[i], ...[...D.body.children].map(tr => tr.children[i])]; cells.forEach(c => c.classList.add('bad')); await Promise.all(cells.map(c => K.anim(c, [{opacity:1}, {opacity:0}], {duration:380}))); cells.forEach(c => c.remove()); L.cols.splice(i, 1); };
  return L;
}
const CYL = '<svg viewBox="0 0 70 80"><ellipse cx="35" cy="14" rx="30" ry="10" fill="#a78bfa"/><path d="M5 14v50c0 6 13 11 30 11s30-5 30-11V14c0 6-13 11-30 11S5 20 5 14z" fill="#7c3aed"/><path d="M5 36c0 6 13 11 30 11s30-5 30-11M5 52c0 6 13 11 30 11s30-5 30-11" stroke="#c4b5fd" stroke-width="2" fill="none"/></svg>';
/* показать действие команды на площадке */
async function ddPlay(k, site){
  site.replaceChildren();
  if (k === 'db'){ const c = h('div', {class:'dbcyl', html:CYL}); c.append(h('span', {}, 'school')); site.append(c); await K.anim(c, [{transform:'translateY(-30px) scale(.6)', opacity:0}, {transform:'none', opacity:1}], {duration:520, easing:'cubic-bezier(.3,1.4,.6,1)'}); return; }
  if (k === 'create'){
    const L = liveTable('Students', [], []); site.append(L.D.el);
    for (const c of ['id', 'name', 'age']){ const th = h('th', {}, c); L.D.t.tHead.rows[0].append(th); await K.anim(th, [{transform:'translateY(-16px)', opacity:0}, {transform:'none', opacity:1}], {duration:300}); await K.wait(120); }
    site.append(h('div', {class:'empty6'}, 'записей пока нет')); return;
  }
  const L = liveTable('Students', ['id', 'name', 'age'], START); site.append(L.D.el);
  await K.wait(450);
  if (k === 'insert') await L.addRow([4, 'Аскар', 16]);
  else if (k === 'alter') await L.addCol('city');
  else if (k === 'delete'){ for (const tr of [...L.D.body.children]){ await L.delRow(tr); } site.append(h('div', {class:'empty6'}, 'записей нет, поля остались')); }
  else if (k === 'drop'){ await K.shake(L.D.t); await K.anim(L.D.el, [{transform:'none', opacity:1}, {transform:'translateY(30px) rotate(-10deg) scale(.5)', opacity:0}], {duration:600, easing:'ease-in'}); L.D.el.remove(); site.append(h('div', {class:'empty6'}, 'таблицы Students больше нет')); }
}
function tokens(src){
  return src.match(/'[^']*'|\d+|[A-Za-zА-Яа-яЁё_][\wА-Яа-яЁё]*|\s+|./g).map(t => ({t, tap:/\S/.test(t) && !/^[(),;*=<>.]$/.test(t)}));
}

ENT.game('ddl', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-dd', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.cq = shuffle(DDCMD.map((_, i) => i)); st.bq = shuffle(DDBUG.map((_, i) => i)); st.lq = shuffle(DDL.map((_, i) => i)); st.mq = shuffle(['rows', 'cols', K.pick(['rows', 'cols'])]);
    const plan = ['what', 'count', 'bug', 'which', 'ddl', 'what', 'bug', 'count'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({what, count, bug, which, ddl})[kind](next); },
      () => g.finish({say:'CREATE TABLE — создать таблицу, INSERT INTO … VALUES — добавить запись, ALTER TABLE … ADD — добавить поле, DELETE FROM — удалить записи, DROP TABLE — удалить таблицу. Текст и даты — в кавычках, числа — без.'}));
  }
  /* ---------- что сделает команда ---------- */
  function what(done){
    const C = DDCMD[st.cq.pop()], site = h('div', {class:'site'});
    F.ask.textContent = 'Что сделает эта команда?';
    F.scene.append(sqlCode(C.sql), site);
    if (C.k !== 'create' && C.k !== 'db'){ const L = liveTable('Students', ['id', 'name', 'age'], START); site.append(L.D.el); }
    else site.append(h('div', {class:'empty6'}, C.k === 'db' ? 'сервер MySQL: баз пока нет' : 'база school: таблиц пока нет'));
    const others = K.sample(DDCMD.filter(x => x !== C && x.d !== C.d), 3).map(x => x.d);
    const box = choose(g, st, shuffle([C.d, ...others]), C.d, async ok => {
      await ddPlay(C.k, site);
      F.note.innerHTML = `<code>${esc(C.short)}</code> — ${C.d}.`;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2500);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Нажмите на вариант — и команда выполнится на площадке.');
  }
  /* ---------- какая команда это сделала ---------- */
  function which(done){
    const C = DDCMD[st.cq.pop()], site = h('div', {class:'site'});
    F.ask.textContent = 'Какая команда SQL это сделала?';
    const replay = h('button', {class:'replay', type:'button', onclick:() => ddPlay(C.k, site)}, '↻ показать ещё раз');
    F.scene.append(site, replay);
    ddPlay(C.k, site);
    const others = K.sample(DDCMD.filter(x => x !== C), 3).map(x => x.short);
    const box = choose(g, st, shuffle([C.short, ...others]), C.short, async ok => {
      replay.remove();
      F.scene.prepend(sqlCode(C.sql));
      F.note.innerHTML = `<code>${esc(C.short)}</code> ${C.d}.`;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('k2', 'mono');
    F.area.append(box);
    g.say('Посмотрите, что случилось с таблицей, и найдите команду.');
  }
  /* ---------- найдите ошибку в команде ---------- */
  function bug(done){
    const B = DDBUG[st.bq.pop()], pre = h('pre', {class:'code sq7'}), line = h('span', {class:'ln'});
    pre.append(line);
    const tk = tokens(B.src), taps = [];
    for (const t of tk){
      const s = h('span', {html:ENT.highlight(t.t, 'sql') || esc(t.t)});
      if (t.tap){ s.classList.add('tk'); taps.push(s); s._t = t.t; }
      line.append(s);
    }
    F.ask.textContent = 'В команде ошибка. Нажмите на неправильное слово или значение.';
    F.scene.append(pre);
    const right = taps.find(s => s._t === B.bug);
    for (const s of taps){
      K.tt(s, s === right);
      s.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = s === right;
        s.classList.add(ok ? 'ok' : 'no'); if (!ok){ K.shake(s); await K.wait(300); right.classList.add('ok'); }
        K.pop(right, 1.15);
        const fx = h('span', {class:'fix'}, '✓ ' + B.fix); F.scene.append(fx); K.appear(fx);
        F.note.innerHTML = B.why;
        K.after(g, st, ok, 'Ошибка найдена!', 'Ошибка подсвечена зелёным.', done, 2600);
      });
    }
    g.say('Проверьте кавычки у текста, типы значений, их количество и названия команд.');
  }
  /* ---------- сколько записей или полей получится ---------- */
  function count(done){
    const mode = st.mq.pop(), names = shuffle(PETS), lines = [], ops = [];
    if (mode === 'rows'){
      lines.push('CREATE TABLE Pets (id INT, name VARCHAR(20));'); ops.push(null);
      let id = 0; const alive = [];
      const ins = () => { id++; const n = names.pop(); lines.push(`INSERT INTO Pets VALUES (${id}, '${n}');`); ops.push(['ins', [id, n]]); alive.push(id); };
      for (let i = K.rint(3, 4); i > 0; i--) ins();
      if (K.rint(0, 2)){ const d = K.pick(alive); lines.push(`DELETE FROM Pets WHERE id = ${d};`); ops.push(['del', d]); alive.splice(alive.indexOf(d), 1); }
      else { lines.push('DELETE FROM Pets;'); ops.push(['all']); alive.length = 0; }
      for (let i = K.rint(1, 2); i > 0; i--) ins();
      st.ans = alive.length;
    } else {
      const cols = ['id', 'name', 'age'];
      lines.push('CREATE TABLE Pets (id INT, name VARCHAR(20), age INT);'); ops.push(null);
      const adds = shuffle([['color', 'VARCHAR(20)'], ['owner', 'VARCHAR(30)'], ['weight', 'FLOAT']]).slice(0, K.rint(1, 3));
      for (const [c, t] of adds){ lines.push(`ALTER TABLE Pets ADD ${c} ${t};`); ops.push(['add', c]); cols.push(c); }
      if (K.rint(0, 2)){ const d = K.pick(cols.slice(1)); lines.push(`ALTER TABLE Pets DROP COLUMN ${d};`); ops.push(['drop', d]); cols.splice(cols.indexOf(d), 1); }
      st.ans = cols.length;
    }
    const ans = st.ans, pre = sqlCode(lines.join('\n')), site = h('div', {class:'site'});
    F.ask.textContent = mode === 'rows' ? 'Сколько записей будет в таблице Pets после всех команд?' : 'Сколько полей будет в таблице Pets после всех команд?';
    F.scene.append(pre, site);
    const box = choose(g, st, fill4(ans, [ans + 1, ans - 1, ans + 2, lines.length - 1], () => K.rint(0, 7)), String(ans), async ok => {
      markLn(pre, 0);
      const L = liveTable('Pets', mode === 'rows' ? ['id', 'name'] : ['id', 'name', 'age'], []); site.append(L.D.el); K.appear(L.D.el);
      await K.wait(450);
      for (let i = 1; i < ops.length; i++){
        markLn(pre, i); const [o, a] = ops[i];
        if (o === 'ins') await L.addRow(a);
        else if (o === 'del'){ const tr = [...L.D.body.children].find(r => r.firstChild.textContent === String(a)); if (tr) await L.delRow(tr); }
        else if (o === 'all'){ for (const tr of [...L.D.body.children]) await L.delRow(tr); }
        else if (o === 'add') await L.addCol(a);
        else await L.delCol(a);
        await K.wait(200);
      }
      markLn(pre, -1); K.pop(L.D.t, 1.04);
      F.note.innerHTML = mode === 'rows' ? `В таблице ${ans} ${K.plural(ans, ['запись', 'записи', 'записей'])}. <code>DELETE FROM Pets;</code> без WHERE удаляет все записи, а с WHERE — только подходящие.`
        : `В таблице ${ans} ${K.plural(ans, ['поле', 'поля', 'полей'])}. <code>ALTER TABLE … ADD</code> добавляет поле, <code>DROP COLUMN</code> — удаляет.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${ans}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Выполните команды по порядку в уме, а потом посмотрите на таблицу.');
  }
  /* ---------- структура или данные ---------- */
  function ddl(done){
    const [sql, isDdl] = DDL[st.lq.pop()];
    F.ask.textContent = 'Что меняет эта команда?';
    const cmd = h('code', {class:'cmdc'}, sql);
    const b1 = h('div', {class:'bin'}, h('b', {}, '🏗 Структура (DDL)'), h('div', {class:'lst'})), b2 = h('div', {class:'bin'}, h('b', {}, '📄 Данные (DML)'), h('div', {class:'lst'}));
    F.scene.append(cmd, h('div', {class:'bins'}, b1, b2));
    const R = isDdl ? 'структуру таблицы (DDL)' : 'данные в таблице (DML)';
    const box = choose(g, st, ['структуру таблицы (DDL)', 'данные в таблице (DML)'], R, async ok => {
      const bin = isDdl ? b1 : b2;
      await K.fly(cmd, bin, g.root, {scale:.45, duration:560}); cmd.style.visibility = 'hidden';
      bin.classList.add('on'); K.pop(bin, 1.05);
      b1.querySelector('.lst').textContent = 'CREATE, ALTER, DROP'; b2.querySelector('.lst').textContent = 'SELECT, INSERT, UPDATE, DELETE';
      F.note.innerHTML = 'DDL-команды меняют <b>структуру</b> (таблицы и поля): CREATE, ALTER, DROP. DML-команды работают с <b>данными</b> (записями): SELECT, INSERT, UPDATE, DELETE.';
      K.after(g, st, ok, 'Верно!', `Это ${isDdl ? 'DDL' : 'DML'}.`, done, 2400);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Структура — это таблицы и поля, данные — это записи в них.');
  }
  g.start();
}});

/* ===================== 7-4 Связи таблиц: внешний ключ, типы связей, целостность ===================== */
K.css('kg-rl-css', `
.kg-rl .two7{position:relative;display:flex;justify-content:center;align-items:flex-start;gap:12px 40px;flex-wrap:wrap;margin:0 auto 6px}
.kg-rl .two7 .dbw{margin:0;overflow:visible;padding:4px 0}
.kg-rl .ents{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px 80px;max-width:430px;margin:4px auto 6px;align-items:center}
.kg-rl .ents .hd{font-weight:800;color:var(--mut);text-align:center;font-size:13.5px}
.kg-rl .ent{justify-self:center;padding:6px 12px;border-radius:10px;background:var(--card);border:2px solid var(--line);font-weight:700;font-size:14px;white-space:nowrap;position:relative;z-index:4}
.kg-rl .ent.l{justify-self:end}
.kg-rl .ent.r{justify-self:start}
.kg-rl .jn{grid-column:1 / -1;justify-self:center;padding:5px 10px;border-radius:9px;background:#fef3c7;color:#713f12;border:2px dashed #f59e0b;font:700 12.5px "JetBrains Mono",ui-monospace,monospace;z-index:4}
.kg-rl .spark{position:absolute;left:0;top:0;font-size:24px;z-index:6;pointer-events:none}
@container (max-width:520px){ .kg-rl .ents{gap:8px 34px} .kg-rl .ent{font-size:12.5px;padding:5px 8px} }
`);
const RLSETS = [
  {A:{name:'Заказчики', cols:['id', 'Имя', 'id_города'], rows:[[1, 'Алтынай', 2], [2, 'Аскар', 5], [3, 'Жанель', 2], [4, 'Мадияр', 1], [5, 'Аружан', 5]]},
    B:{name:'Города', cols:['id', 'Город'], rows:[[1, 'Алматы'], [2, 'Кызылорда'], [5, 'Актау']]},
    q1:n => `В каком городе живёт ${n}? Нажмите на этот город в таблице «Города».`, q2:n => `Кто из заказчиков живёт в городе ${n}? Нажмите на его запись.`},
  {A:{name:'Ученики', cols:['id', 'Имя', 'id_класса'], rows:[[1, 'Алтынай', 3], [2, 'Арман', 1], [3, 'Жанель', 3], [4, 'Аскар', 2]]},
    B:{name:'Классы', cols:['id', 'Класс'], rows:[[1, '9А'], [2, '10Б'], [3, '11А']]},
    q1:n => `В каком классе учится ${n}? Нажмите на этот класс в таблице «Классы».`, q2:n => `Кто учится в классе ${n}? Нажмите на запись ученика.`},
  {A:{name:'Книги', cols:['id', 'Книга', 'id_автора'], rows:[[1, 'Путь Абая', 2], [2, 'Кочевники', 3], [3, 'Стихи', 1], [4, 'Абай', 2]]},
    B:{name:'Авторы', cols:['id', 'Автор'], rows:[[1, 'Абай'], [2, 'Ауэзов'], [3, 'Есенберлин']]},
    q1:n => `Кто автор книги «${n}»? Нажмите на автора в таблице «Авторы».`, q2:n => `Какую книгу в таблице написал ${n}? Нажмите на её запись.`},
];
const RLT = ['1:1 (один к одному)', '1:М (один ко многим)', 'М:1 (многие к одному)', 'М:М (многие ко многим)'];
const RELS = [
  {a:'Класс', b:'Ученики', r:1, A:['11А', '10Б'], B:['Алтынай', 'Арман', 'Жанель', 'Аскар'], links:[[0, 0], [1, 1], [0, 2], [1, 3]], why:'В одном классе много учеников, а у ученика один класс: <b>один ко многим</b> — самая частая связь.'},
  {a:'Ученик', b:'Удостоверение', r:0, A:['Алтынай', 'Арман', 'Жанель'], B:['№ 041…', '№ 052…', '№ 067…'], links:[[0, 0], [1, 1], [2, 2]], why:'У каждого ученика одно удостоверение, и у удостоверения один владелец: <b>один к одному</b>.'},
  {a:'Ученики', b:'Кружки', r:3, A:['Алтынай', 'Арман', 'Жанель'], B:['Шахматы', 'Роботы', 'Домбра'], links:[[0, 0], [0, 1], [1, 1], [2, 0], [2, 2]], jn:'Ученики_Кружки', why:'Ученик ходит в несколько кружков, в кружке много учеников: <b>многие ко многим</b>. Такую связь делают через промежуточную таблицу.'},
  {a:'Город', b:'Заказчики', r:1, A:['Алматы', 'Актау'], B:['Алтынай', 'Аскар', 'Жанель', 'Мадияр'], links:[[0, 0], [1, 1], [0, 2], [0, 3]], why:'В одном городе много заказчиков, у заказчика один город: <b>один ко многим</b>.'},
  {a:'Авторы', b:'Книги', r:3, A:['Абай', 'Ауэзов', 'Есенберлин'], B:['Сборник', 'Путь Абая', 'Кочевники'], links:[[0, 0], [1, 0], [1, 1], [2, 2]], jn:'Авторы_Книги', why:'У книги может быть несколько авторов, а автор пишет много книг: <b>многие ко многим</b>.'},
  {a:'Ученики', b:'Класс', r:2, A:['Алтынай', 'Арман', 'Жанель', 'Аскар'], B:['11А', '10Б'], links:[[0, 0], [1, 1], [2, 0], [3, 1]], why:'Много учеников — в одном классе: <b>многие к одному</b> (это та же связь 1:М, только с другой стороны).'},
  {a:'Страна', b:'Столица', r:0, A:['Казахстан', 'Узбекистан', 'Кыргызстан'], B:['Астана', 'Ташкент', 'Бишкек'], links:[[0, 0], [1, 1], [2, 2]], why:'У страны одна столица, и столица у одной страны: <b>один к одному</b>.'},
];
const INTEG = [
  {q:'Целостность данных включена. Можно ли добавить заказчика с id_города = 7?', r:'Нет: города с id = 7 нет', w:['Да: подойдёт любое число', 'Да: город 7 появится сам', 'Нет: такое имя уже есть'], act:'insbad',
    why:'Целостность данных не даёт сослаться на запись, которой нет в главной таблице.'},
  {q:'Целостность данных включена. Можно ли добавить заказчика с id_города = 1?', r:'Да: город с id = 1 есть', w:['Нет: в Алматы уже есть заказчик', 'Нет: id_города не может повторяться', 'Нет: сначала нужен новый город'], act:'insok',
    why:'Ссылка ведёт на существующий город, поэтому запись добавится. Внешний ключ может повторяться: в одном городе много заказчиков.'},
  {q:'Целостность включена, каскадного удаления нет. Можно ли удалить город Актау (id = 5)?', r:'Нет: на него ссылаются заказчики', w:['Да: удалится только город', 'Да: вместе с заказчиками', 'Нет: города удалять нельзя никогда'], act:'delblock',
    why:'Пока на главную запись ссылаются записи подчинённой таблицы, удалить её нельзя — иначе ссылки «повиснут».'},
  {q:'Включено каскадное удаление. Удаляем город Кызылорда (id = 2). Что будет с заказчиками из Кызылорды?', r:'Они тоже удалятся', w:['Останутся, а id_города станет 0', 'Останутся без изменений', 'Удаление будет запрещено'], act:'cascade',
    why:'Каскадное удаление: вместе с главной записью удаляются все связанные с ней записи подчинённой таблицы.'},
];

ENT.game('rels', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-rl', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.rq = shuffle(RELS.map((_, i) => i)); st.iq = shuffle(INTEG.map((_, i) => i)); st.fq = shuffle([0, 1, 2, K.rint(0, 2)]); st.kq = shuffle(['fk', 'pk']);
    const plan = ['follow', 'rel', 'fk', 'follow', 'integ', 'rel', 'integ', 'follow'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({follow, rel, fk, integ})[kind](next); },
      () => g.finish({say:'Таблицы связывают полями одного типа: внешний ключ подчинённой таблицы ссылается на первичный ключ главной. Связи: 1:1, 1:М (самая частая), М:1, М:М (через промежуточную таблицу). Целостность данных не даёт ссылаться на несуществующие записи.'}));
  }
  function pair(S){
    const A = dbTable(S.A.name, S.A.cols.map((c, i) => i === 0 ? {n:c, pk:true} : i === 2 ? {n:c, fk:true} : c), S.A.rows);
    const B = dbTable(S.B.name, S.B.cols.map((c, i) => i === 0 ? {n:c, pk:true} : c), S.B.rows);
    const box = h('div', {class:'two7'}, A.el, B.el);
    return {A, B, box};
  }
  /* ---------- пройти по ссылке внешнего ключа ---------- */
  function follow(done){
    const S = RLSETS[st.fq.pop()], P = pair(S);
    F.scene.append(P.box);
    const refs = id => S.A.rows.map((r, i) => i).filter(i => S.A.rows[i][2] === id);
    const single = S.B.rows.map((r, i) => i).filter(j => refs(S.B.rows[j][0]).length === 1);
    const rev = single.length && K.rint(0, 2) === 0;
    let list, right, ai, bj;
    if (rev){ bj = K.pick(single); ai = refs(S.B.rows[bj][0])[0]; F.ask.textContent = S.q2(S.B.rows[bj][1]); list = P.A.trs; right = P.A.trs[ai]; }
    else { ai = K.rint(0, S.A.rows.length - 1); bj = S.B.rows.findIndex(r => r[0] === S.A.rows[ai][2]); F.ask.textContent = S.q1(S.A.rows[ai][1]); list = P.B.trs; right = P.B.trs[bj]; }
    tapPick(g, st, list, right, async (ok, el) => {
      if (!ok){ el.classList.add('bad'); K.shake(el); await K.wait(400); }
      const fkc = P.A.td(ai, 2), idc = P.B.td(bj, 0);
      P.A.trs[ai].classList.add('hl'); fkc.classList.add('okr'); K.pop(fkc, 1.2); await K.wait(300);
      wire(P.box, fkc, idc); await K.wait(560);
      P.B.trs[bj].classList.add('okr'); P.A.trs[ai].classList.remove('hl'); P.A.trs[ai].classList.add('okr'); K.pop(idc, 1.2);
      F.note.innerHTML = `Поле <b>${S.A.cols[2]}</b> — внешний ключ: в нём записан <b>id</b> из таблицы «${S.B.name}». ${S.A.rows[ai][1]} → ${S.A.cols[2]} = ${S.A.rows[ai][2]} → ${S.B.rows[bj][1]}.`;
      K.after(g, st, ok, 'Верно!', 'Правильная запись подсвечена зелёным.', done, 2600);
    });
    g.say('Внешний ключ хранит id записи из другой таблицы — по нему и находят связь.');
  }
  /* ---------- тип связи ---------- */
  function rel(done){
    const R = RELS[st.rq.pop()];
    F.ask.innerHTML = `Какая связь между таблицами «${R.a}» и «${R.b}»?`;
    const ents = h('div', {class:'ents'}, h('div', {class:'hd'}, R.a), h('div', {class:'hd'}, R.b));
    const n = Math.max(R.A.length, R.B.length), LA = [], LB = [];
    for (let i = 0; i < n; i++){
      const a = R.A[i] ? h('span', {class:'ent l'}, R.A[i]) : h('span'), b = R.B[i] ? h('span', {class:'ent r'}, R.B[i]) : h('span');
      if (R.A[i]) LA.push(a); if (R.B[i]) LB.push(b);
      ents.append(a, b);
    }
    F.scene.append(ents);
    const box = choose(g, st, RLT.slice(), RLT[R.r], async ok => {
      for (const [i, j] of R.links){ wire(ents, LA[i], LB[j], {ms:380}); await K.wait(230); }
      if (R.jn){ const jn = h('div', {class:'jn'}, `промежуточная таблица ${R.jn}`); ents.append(jn); K.appear(jn); }
      F.note.innerHTML = R.why;
      K.after(g, st, ok, 'Верно!', `Связь ${RLT[R.r]}.`, done, 2700);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Подумайте: сколько записей одной таблицы может относиться к одной записи другой?');
  }
  /* ---------- найти ключи ---------- */
  function fk(done){
    const S = RLSETS[K.rint(0, 2)], P = pair(S), kind = st.kq.pop();
    P.A.th[0].classList.remove('pk'); P.A.th[2].classList.remove('fk'); P.B.th[0].classList.remove('pk');
    F.scene.append(P.box);
    const right = kind === 'fk' ? P.A.th[2] : P.B.th[0];
    F.ask.innerHTML = kind === 'fk' ? `Нажмите на <b>внешний ключ</b> таблицы «${S.A.name}» — поле, которое ссылается на таблицу «${S.B.name}».` : `Нажмите на <b>первичный ключ</b> таблицы «${S.B.name}».`;
    tapPick(g, st, [...P.A.th, ...P.B.th], right, async (ok, el) => {
      if (!ok){ el.classList.add('bad'); K.shake(el); await K.wait(400); el.classList.remove('bad'); }
      P.A.th[2].classList.add('fk'); P.B.th[0].classList.add('pk'); P.A.th[0].classList.add('pk');
      right.classList.add('okr'); mark(right, kind === 'fk' ? 'внешний ключ' : 'первичный ключ', 'g'); K.pop(right, 1.1);
      await K.wait(300); wire(P.box, P.A.th[2], P.B.th[0]); await K.wait(600);
      for (let i = 0; i < S.A.rows.length; i++){ P.A.td(i, 2).classList.add('hl'); await K.wait(80); }
      F.note.innerHTML = `<b>Первичный ключ</b> (🔑) — уникальное поле записи, обычно id. <b>Внешний ключ</b> (🔗) — поле подчинённой таблицы (${S.A.cols[2]}), которое хранит первичный ключ главной таблицы. Связываемые поля должны быть одного типа.`;
      K.after(g, st, ok, 'Верно!', 'Нужное поле подсвечено зелёным.', done, 2600);
    });
    g.say(kind === 'fk' ? 'Внешний ключ — «ссылка» на другую таблицу: его имя часто начинается с id_.' : 'Первичный ключ уникален для каждой записи.');
  }
  /* ---------- целостность данных ---------- */
  function integ(done){
    const Q = INTEG[st.iq.pop()], S = RLSETS[0], P = pair(S);
    F.ask.textContent = Q.q;
    F.scene.append(P.box);
    const box = choose(g, st, shuffle([Q.r, ...Q.w]), Q.r, async ok => {
      const rowOf = id => P.B.trs[S.B.rows.findIndex(r => r[0] === id)];
      const linked = id => P.A.trs.filter((tr, i) => S.A.rows[i][2] === id);
      if (Q.act === 'insbad' || Q.act === 'insok'){
        const v = Q.act === 'insok' ? 1 : 7, tr = h('tr', {class:'hl'}, h('td', {}, '6'), h('td', {}, 'Айдана'), h('td', {}, String(v)));
        P.A.body.append(tr); await K.anim(tr, [{transform:'translateY(-18px)', opacity:0}, {transform:'none', opacity:1}], {duration:340}); await K.wait(300);
        if (v === 1){ wire(P.box, tr.children[2], rowOf(1).children[0], {color:'#16a34a'}); await K.wait(560); tr.classList.remove('hl'); tr.classList.add('okr'); rowOf(1).classList.add('okr'); }
        else {
          const last = P.B.trs[P.B.trs.length - 1], a = P.box.getBoundingClientRect(), r = last.getBoundingClientRect();
          const ghost = h('span', {style:`position:absolute;left:${r.left - a.left}px;top:${r.bottom - a.top + 6}px;width:${r.width}px;height:1px`});
          P.box.append(ghost);
          wire(P.box, tr.children[2], ghost, {color:'#dc2626', dash:'6 5'});
          const sp = h('span', {class:'spark'}, '⚡'); sp.style.transform = `translate(${r.left - a.left - 6}px, ${r.bottom - a.top - 8}px)`; P.box.append(sp); K.pop(sp, 1.6);
          await K.wait(700); tr.classList.remove('hl'); tr.classList.add('bad'); K.shake(tr); await K.wait(450);
          await K.anim(tr, [{opacity:1}, {opacity:0, transform:'translateX(30px)'}], {duration:400}); tr.remove(); clearWires(P.box); sp.remove();
        }
      } else {
        const id = Q.act === 'cascade' ? 2 : 5, row = rowOf(id), kids = linked(id);
        row.classList.add('bad'); await K.wait(300);
        for (const k of kids){ wire(P.box, k.children[2], row.children[0], {color:'#dc2626'}); k.classList.add('hl'); await K.wait(300); }
        await K.wait(400);
        if (Q.act === 'delblock'){ K.shake(row); mark(row.children[1], 'есть ссылки', 'r'); await K.wait(500); row.classList.remove('bad'); row.classList.add('okr'); }
        else {
          await K.anim(row, [{opacity:1}, {opacity:0, transform:'translateY(14px)'}], {duration:420}); row.style.visibility = 'hidden';
          clearWires(P.box);
          for (const k of kids){ k.classList.remove('hl'); k.classList.add('bad'); await K.anim(k, [{opacity:1}, {opacity:0, transform:'translateY(14px)'}], {duration:380}); k.style.visibility = 'hidden'; }
        }
      }
      F.note.innerHTML = Q.why;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2600);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Связь «Города → Заказчики»: один город, много заказчиков. id_города ссылается на id в таблице «Города».');
  }
  g.start();
}});


/* ===================== 7-6 Ремонт таблицы: UPDATE, DELETE, JOIN, вложенные запросы ===================== */
K.css('kg-sm-css', `
.kg-sm .dbt tr.sel td{background:#ede9fe;color:#111}
.kg-sm .dbt tr.miss td{background:#dcfce7;color:#111}
.kg-sm .dbt tr.miss td:first-child{box-shadow:inset 4px 0 0 #16a34a}
.kg-sm .two7{position:relative;display:flex;justify-content:center;align-items:flex-start;gap:12px 40px;flex-wrap:wrap;margin:0 auto 6px}
.kg-sm .two7 .dbw{margin:0;overflow:visible;padding:4px 0}
.kg-sm .res7{margin-top:6px}
.kg-sm .res7 .dbt th{background:#ede9fe;color:#4c1d95}
.kg-sm .bub{display:inline-block;padding:2px 9px;border-radius:9px;background:#fde68a;color:#713f12;font:800 14px "JetBrains Mono",ui-monospace,monospace}
`);
const SMCOLS = ['id', 'name', 'age', 'city'];
const SMROWS = [[1, 'Алтынай', 18, 'Алматы'], [2, 'Арман', 17, 'Астана'], [3, 'Жанель', 16, 'Алматы'], [4, 'Аскар', 17, 'Актау'], [5, 'Аружан', 18, 'Алматы'], [6, 'Мадияр', 16, 'Шымкент']];
const SMWHERE = ["city = 'Алматы'", 'age > 16', "age = 17 AND city = 'Астана'", "name LIKE 'А%'", 'id IN (2, 4)', 'age BETWEEN 16 AND 17', "city <> 'Алматы'", 'age < 17', "city = 'Алматы' OR age = 16"];
const SMSET = [['age', 19], ['city', 'Астана'], ['age', 20]];
const smMatch = cond => {
  const r = ENT.sqlRun(`SELECT id FROM Students WHERE ${cond}`, {Students:{cols:SMCOLS, rows:SMROWS}});
  return r.rows.map(x => x[0]);
};
const sqlv = v => typeof v === 'number' ? String(v) : `'${v}'`;

ENT.game('sqlmod', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-sm', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.wq = shuffle(SMWHERE.slice()); st.jq = shuffle(['INNER', 'LEFT', K.pick(['INNER', 'LEFT', 'RIGHT']), 'RIGHT']);
    const plan = ['upd', 'join', 'del', 'sub', 'upd', 'join', 'all', 'del'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({upd:change, del:change, join, sub, all})[kind](kind, next); },
      () => g.finish({say:'UPDATE … SET … WHERE — изменить записи, DELETE FROM … WHERE — удалить. Без WHERE команда затронет все записи! INNER JOIN — только пары с совпадением, LEFT JOIN — все записи левой таблицы (без пары — NULL). Вложенный запрос в скобках выполняется первым.'}));
  }
  /* ---------- какие записи изменит UPDATE или удалит DELETE ---------- */
  function change(kind, done){
    let cond, hit;
    for (let i = 0; i < 20; i++){ cond = st.wq.pop() || K.pick(SMWHERE); hit = smMatch(cond); if (hit.length && hit.length < SMROWS.length) break; }
    const [col, val] = K.pick(SMSET), ci = SMCOLS.indexOf(col);
    const sql = kind === 'upd' ? `UPDATE Students SET ${col} = ${sqlv(val)}\nWHERE ${cond};` : `DELETE FROM Students\nWHERE ${cond};`;
    F.ask.innerHTML = kind === 'upd' ? 'Отметьте записи, которые <b>изменит</b> команда, и нажмите «Проверить».' : 'Отметьте записи, которые <b>удалит</b> команда, и нажмите «Проверить».';
    const D = dbTable('Students', SMCOLS, SMROWS);
    F.scene.append(sqlCode(sql), D.el);
    D.trs.forEach((tr, i) => {
      tr.dataset.tap = ''; K.tt(tr, hit.includes(SMROWS[i][0]));
      tr.addEventListener('click', () => { if (st.busy) return; tr.classList.toggle('sel'); });
    });
    const btn = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    btn.onclick = async () => {
      if (st.busy) return;
      const picked = D.trs.filter(tr => tr.classList.contains('sel'));
      if (!picked.length){ g.say('Сначала отметьте записи в таблице.'); return; }
      st.busy = true; g.clock(); btn.disabled = true; D.trs.forEach(tr => { delete tr.dataset.tap; });
      const good = D.trs.filter((tr, i) => hit.includes(SMROWS[i][0]));
      const ok = picked.length === good.length && picked.every(tr => good.includes(tr));
      D.trs.forEach(tr => tr.classList.remove('sel'));
      picked.filter(tr => !good.includes(tr)).forEach(tr => { tr.classList.add('bad'); K.shake(tr); });
      good.filter(tr => !picked.includes(tr)).forEach(tr => tr.classList.add('miss'));
      await K.wait(500);
      for (const tr of D.trs){
        const on = good.includes(tr);
        if (!on){ tr.classList.add('dim'); continue; }
        tr.classList.remove('miss', 'bad');
        if (kind === 'upd'){
          const td = tr.children[ci];
          tr.classList.add('okr');
          await K.anim(td, [{transform:'rotateX(0)'}, {transform:'rotateX(90deg)'}], {duration:160});
          td.textContent = String(val);
          await K.anim(td, [{transform:'rotateX(90deg)'}, {transform:'rotateX(0)'}], {duration:160});
        } else {
          tr.classList.add('bad');
          await K.anim(tr, [{transform:'none', opacity:1}, {transform:'translateY(16px) rotate(2deg)', opacity:0}], {duration:320});
          tr.style.visibility = 'hidden';
        }
        await K.wait(90);
      }
      if (kind === 'del'){ await K.wait(200); good.forEach(tr => tr.remove()); }
      D.trs.forEach(tr => tr.classList.remove('dim'));
      F.note.innerHTML = `Условие <code>WHERE ${esc(cond)}</code> выполнено для ${hit.length} ${K.plural(hit.length, ['записи', 'записей', 'записей'])} — ${kind === 'upd' ? 'только они изменились' : 'только они удалены'}.`;
      K.after(g, st, ok, 'Верно!', 'Зелёные — нужные записи, красные — лишние.', done, 2600);
    };
    F.go.append(btn);
    g.say('Проверьте условие WHERE для каждой записи.');
  }
  /* ---------- команда без WHERE ---------- */
  function all(kind, done){
    const del = K.rint(0, 1) === 1, n = SMROWS.length, ans = del ? 0 : n;
    const sql = del ? 'DELETE FROM Students;' : "UPDATE Students SET city = 'Астана';";
    F.ask.textContent = del ? 'Сколько записей останется в таблице после команды?' : 'Сколько записей изменит команда?';
    const D = dbTable('Students', SMCOLS, SMROWS);
    F.scene.append(sqlCode(sql), D.el);
    const box = choose(g, st, fill4(ans, del ? [n, n - 1, 1] : [0, 1, n - 1]), String(ans), async ok => {
      for (const tr of D.trs){
        if (del){ tr.classList.add('bad'); await K.anim(tr, [{transform:'none', opacity:1}, {transform:'translateY(16px)', opacity:0}], {duration:260}); tr.style.visibility = 'hidden'; }
        else { const td = tr.children[3]; tr.classList.add('okr'); await K.anim(td, [{transform:'rotateX(0)'}, {transform:'rotateX(90deg)'}], {duration:130}); td.textContent = 'Астана'; await K.anim(td, [{transform:'rotateX(90deg)'}, {transform:'rotateX(0)'}], {duration:130}); }
      }
      if (del){ D.trs.forEach(tr => tr.remove()); }
      F.note.innerHTML = del ? '<code>DELETE FROM Students;</code> без WHERE удаляет <b>все</b> записи. Сама таблица и её поля остаются (а DROP TABLE удалил бы и таблицу).' : 'UPDATE без WHERE меняет <b>все</b> записи таблицы — легко испортить данные!';
      K.after(g, st, ok, 'Верно!', `Правильно: ${ans}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Внимание: у команды нет условия WHERE.');
  }
  /* ---------- объединение таблиц JOIN ---------- */
  function join(kind, done){
    const type = st.jq.pop(), cities = [[1, 'Алматы'], [2, 'Кызылорда'], [5, 'Актау']];
    const names = ['Алтынай', 'Аскар', 'Жанель', 'Мадияр'];
    let ids;
    for (;;){ ids = names.map(() => K.pick([1, 2, 5, 9])); if (ids.includes(9) || cities.some(c => !ids.includes(c[0]))) break; }
    const cust = names.map((n, i) => [i + 1, n, ids[i]]);
    const has = id => cities.some(c => c[0] === id);
    const pairs = cust.filter(c => has(c[2])).length;
    const ans = type === 'INNER' ? pairs : type === 'LEFT' ? cust.length : pairs + cities.filter(c => !ids.includes(c[0])).length;
    const sql = `SELECT c.name, g.city\nFROM Customers c ${type} JOIN Cities g\nON c.city_id = g.id;`;
    F.ask.textContent = 'Сколько строк будет в результате запроса?';
    const A = dbTable('Customers', ['id', 'name', 'city_id'], cust), B = dbTable('Cities', ['id', 'city'], cities);
    const two = h('div', {class:'two7'}, A.el, B.el);
    F.scene.append(sqlCode(sql), two);
    const box = choose(g, st, fill4(ans, [pairs, cust.length, cust.length + 1, pairs + 1, cities.length], () => K.rint(1, 6)), String(ans), async ok => {
      const out = [];
      for (let i = 0; i < cust.length; i++){
        const j = cities.findIndex(c => c[0] === cust[i][2]);
        A.trs[i].classList.add('hl'); await K.wait(200);
        if (j >= 0){
          const ra = A.el.getBoundingClientRect(), rb = B.el.getBoundingClientRect();
          if (rb.left >= ra.right - 4){ wire(two, A.td(i, 2), B.td(j, 0), {ms:360}); await K.wait(380); }
          else await chipFly(g.root, A.td(i, 2), B.td(j, 0), String(cust[i][2]));
          A.trs[i].classList.replace('hl', 'okr'); B.trs[j].classList.add('okr'); out.push([cust[i][1], cities[j][1]]); }
        else { A.td(i, 2).classList.add('bad'); mark(A.td(i, 2), 'нет пары', 'r'); await K.wait(350); A.trs[i].classList.remove('hl'); if (type === 'LEFT'){ out.push([cust[i][1], null]); A.trs[i].classList.add('okr'); } else A.trs[i].classList.add('dim'); }
      }
      if (type === 'RIGHT') cities.forEach((c, j) => { if (!ids.includes(c[0])){ out.push([null, c[1]]); B.trs[j].classList.add('okr'); mark(B.td(j, 1), 'без пары', 'r'); } });
      if (type !== 'RIGHT') cities.forEach((c, j) => { if (!ids.includes(c[0])) B.trs[j].classList.add('dim'); });
      const R = dbTable(`Результат: ${out.length} ${K.plural(out.length, ['строка', 'строки', 'строк'])}`, ['name', 'city'], out);
      R.el.classList.add('res7'); F.scene.append(R.el);
      for (const tr of R.trs){ K.appear(tr); await K.wait(110); }
      F.note.innerHTML = type === 'INNER' ? '<b>INNER JOIN</b> берёт только записи, у которых есть пара в другой таблице.' : type === 'LEFT' ? '<b>LEFT JOIN</b> берёт все записи левой таблицы; если пары нет — в правых полях NULL.' : '<b>RIGHT JOIN</b> берёт все записи правой таблицы; если пары нет — в левых полях NULL.';
      K.after(g, st, ok, 'Верно!', `Строк: ${ans}.`, done, 2800);
    });
    F.area.append(box);
    g.say('JOIN соединяет записи, у которых c.city_id совпадает с g.id.');
  }
  /* ---------- вложенный запрос ---------- */
  function sub(kind, done){
    const f = K.pick(['MAX', 'MIN', 'AVG']), ages = SMROWS.map(r => r[2]);
    const v = f === 'MAX' ? Math.max(...ages) : f === 'MIN' ? Math.min(...ages) : Math.round(ages.reduce((a, b) => a + b, 0) / ages.length * 100) / 100;
    const op = f === 'AVG' ? '>' : '=';
    const res = SMROWS.filter(r => op === '=' ? r[2] === v : r[2] > v).map(r => r[1]);
    const sql = `SELECT name FROM Students\nWHERE age ${op} (SELECT ${f}(age) FROM Students);`;
    F.ask.textContent = 'Кого выведет запрос?';
    const D = dbTable('Students', SMCOLS, SMROWS);
    const pre = sqlCode(sql);
    F.scene.append(pre, D.el);
    const fmt = a => a.join(', ');
    const other = f === 'MAX' ? SMROWS.filter(r => r[2] === Math.min(...ages)).map(r => r[1]) : SMROWS.filter(r => r[2] === Math.max(...ages)).map(r => r[1]);
    const opts = uniq([fmt(res), fmt(other), fmt(res.slice(0, 1)), fmt(SMROWS.filter(r => r[2] >= v).map(r => r[1])), fmt(SMROWS.slice(0, 3).map(r => r[1])), fmt(SMROWS.map(r => r[1]).slice(-2))]).slice(0, 4);
    const box = choose(g, st, shuffle(opts), fmt(res), async ok => {
      markLn(pre, 1);
      for (let i = 0; i < SMROWS.length; i++){ D.td(i, 2).classList.add('hl'); await K.wait(110); }
      const bub = h('span', {class:'bub'}, `${f}(age) = ${v}`); F.scene.insertBefore(bub, D.el); K.appear(bub); await K.wait(700);
      for (let i = 0; i < SMROWS.length; i++){ D.td(i, 2).classList.remove('hl'); const on = op === '=' ? SMROWS[i][2] === v : SMROWS[i][2] > v; D.trs[i].classList.add(on ? 'okr' : 'dim'); await K.wait(120); }
      markLn(pre, -1);
      F.note.innerHTML = `Сначала выполняется вложенный запрос в скобках: <code>${f}(age)</code> = ${v}. Потом внешний: <code>age ${op} ${v}</code> → ${esc(fmt(res))}.`;
      K.after(g, st, ok, 'Верно!', `Ответ: ${esc(fmt(res))}.`, done, 2700);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Вложенный запрос в скобках выполняется первым, его результат подставляется во внешний.');
  }
  g.start();
}});

/* ===================== 7-7 Путь запроса: браузер → PHP → MySQL ===================== */
K.css('kg-pp-css', `
.kg-pp .pipe{position:relative;display:flex;justify-content:space-between;align-items:stretch;gap:10px;max-width:520px;margin:4px auto 8px}
.kg-pp .pipe::before{content:"";position:absolute;left:15%;right:15%;top:29px;border-top:3px dashed #c4b5fd}
.kg-pp .stn{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 4px 7px;border:2px solid var(--line);border-radius:14px;background:var(--card);text-align:center;transition:border-color .25s,background .25s,box-shadow .25s}
.kg-pp .stn i{font-style:normal;font-size:30px;line-height:38px}
.kg-pp .stn b{font-size:14px;line-height:1.2;overflow-wrap:anywhere}
.kg-pp .stn small{font-size:12px;color:var(--mut);line-height:1.25;min-height:15px}
.kg-pp .stn[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-pp .stn[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-pp .stn.on{box-shadow:0 0 0 4px rgba(250,204,21,.65)}
.kg-pp .stn.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-pp .stn.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-pp .pkt{position:absolute;left:0;top:20px;z-index:2;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 11.5px/20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap;pointer-events:none;box-shadow:0 4px 10px rgba(15,23,42,.25)}
.kg-pp .pkt.bk{background:#16a34a}
.kg-pp .cc7{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:560px;margin:8px auto 0}
.kg-pp .cc7 .sl{min-width:0;border:2px dashed var(--line);border-radius:10px;padding:4px 4px 5px;text-align:center;transition:border-color .25s,background .25s}
.kg-pp .cc7 .sl small{display:block;font-size:11.5px;color:var(--mut)}
.kg-pp .cc7 .sl b{display:block;min-height:19px;font:700 13px/19px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;overflow-wrap:anywhere}
.kg-pp .cc7 .sl.full{border-style:solid;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-pp .lamp,.kg-pp .stat7{text-align:center;margin:8px auto 0;font-weight:700;min-height:22px}
.kg-pp .gap7{display:inline-block;min-width:4.5em;padding:0 4px;border-radius:5px;border:2px dashed #facc15;color:#fde68a;text-align:center;line-height:1.25}
.kg-pp .gap7.fill{border-style:solid;border-color:#22c55e;color:#7dcfff}
.kg-pp .inj{background:rgba(239,68,68,.45);border-radius:4px;box-shadow:0 0 0 2px #ef4444}
.kg-pp .leak7{width:fit-content;max-width:100%;margin:0 auto 4px;padding:3px 12px;border-radius:10px;background:#dc2626;color:#fff;font-weight:800;font-size:14px;text-align:center}
@container (max-width:520px){
  .kg-pp .pipe{gap:5px}
  .kg-pp .pipe::before{top:25px}
  .kg-pp .stn{padding:6px 2px}
  .kg-pp .stn i{font-size:26px;line-height:34px}
  .kg-pp .stn b{font-size:12px}
  .kg-pp .stn small{font-size:10.5px}
  .kg-pp .pkt{top:16px;font-size:10.5px;padding:0 6px}
  .kg-pp .cc7{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`);
/* подсветка PHP: переменные, строки, функции, ключевые слова */
function hlPhp(src){
  return String(src).split(/("(?:[^"\\]|\\.)*"|\/\/.*$)/).map((part, i) => {
    if (i % 2) return part.startsWith('//') ? `<span class="cm">${esc(part)}</span>` : `<span class="st">${esc(part).replace(/(\$\w+)/g, '<span class="at">$1</span>')}</span>`;
    return esc(part).replace(/(\$\w+)|\b(if|while|else)\b|\b(mysqli_\w+|die|echo)\b|(&lt;\?php|\?&gt;)/g,
      (m, v, k, f, t) => v ? `<span class="at">${v}</span>` : k ? `<span class="kw">${k}</span>` : f ? `<span class="bi">${f}</span>` : `<span class="tg">${t}</span>`);
  }).join('');
}
function phpCode(lines, hide){
  const pre = h('pre', {class:'code sq7'});
  pre.innerHTML = lines.map(ln => {
    let s = hlPhp(ln);
    if (hide) s = s.replace(`<span class="bi">${hide}</span>`, '<span class="gap7">?</span>');
    return `<span class="ln">${s || ' '}</span>`;
  }).join('');
  return pre;
}
const STN = {br:['🌐', 'Браузер', 'просит страницу, показывает HTML'], srv:['🖥️', 'Веб-сервер', 'выполняет код PHP'], db:['🗄️', 'MySQL', 'хранит таблицы, выполняет SQL']};
function pipeline(){
  const el = h('div', {class:'pipe'}), S = {};
  for (const k of ['br', 'srv', 'db']){ const [ic, nm] = STN[k]; S[k] = h('div', {class:'stn'}, h('i', {}, ic), h('b', {}, nm), h('small')); el.append(S[k]); }
  return {el, S, reveal:() => { for (const k of ['br', 'srv', 'db']) S[k].querySelector('small').textContent = STN[k][2]; }};
}
/* пакет едет по цепочке от звена a к звену b */
async function travel(pipe, a, b, text, back){
  const p = h('span', {class:'pkt' + (back ? ' bk' : '')}, text);
  pipe.append(p);
  const w = p.offsetWidth, x = s => s.offsetLeft + s.offsetWidth / 2 - w / 2;
  a.classList.add('on');
  await K.anim(p, [{transform:`translateX(${x(a)}px) scale(.5)`, opacity:0}, {transform:`translateX(${x(a)}px)`, opacity:1, offset:.15},
    {transform:`translateX(${x(b)}px)`, opacity:1, offset:.85}, {transform:`translateX(${x(b)}px) scale(.5)`, opacity:0}], {duration:950, easing:'ease-in-out', fill:'forwards'});
  p.remove(); a.classList.remove('on'); b.classList.add('on'); K.pop(b);
  await K.wait(160); b.classList.remove('on');
}
const PATHQ = [
  {q:'Где выполняется SQL-запрос <code>SELECT</code>?', r:'db', e:'SQL-запрос выполняет <b>СУБД MySQL</b>. PHP только отправляет его функцией <code>mysqli_query()</code>.'},
  {q:'Где выполняется код PHP?', r:'srv', e:'PHP — <b>серверный</b> язык: код выполняется на веб-сервере, а браузер получает только готовый HTML.'},
  {q:'Где хранятся таблицы с данными?', r:'db', e:'Таблицы лежат в базе данных, ими управляет <b>СУБД MySQL</b>.'},
  {q:'Кто показывает готовую страницу на экране?', r:'br', e:'<b>Браузер</b> получает HTML и рисует страницу. Код PHP и SQL-запросы он не видит.'},
  {q:'Кто собирает HTML-страницу из строк, которые вернула база?', r:'srv', e:'<b>PHP-скрипт</b> на сервере перебирает строки (<code>mysqli_fetch_array</code>) и выводит их через <code>echo</code>.'},
  {q:'Где пользователь вводит адрес страницы и заполняет форму?', r:'br', e:'Адрес и формы — в <b>браузере</b>. Он отправляет запрос веб-серверу, а не базе напрямую.'},
];
const CONQ = [
  {k:'host', q:'Нажмите на адрес сервера базы данных (хост).'},
  {k:'user', q:'Нажмите на имя пользователя MySQL.'},
  {k:'pass', q:'Нажмите на пароль.'},
  {k:'db', q:'Нажмите на имя базы данных.'},
  {k:'fn', q:'Нажмите на функцию, которая подключается к MySQL.'},
  {k:'var', q:'Нажмите на переменную PHP.'},
];
const FNS = {mysqli_connect:'подключается к серверу MySQL', die:'останавливает скрипт с сообщением об ошибке', mysqli_query:'выполняет SQL-запрос',
  mysqli_fetch_array:'берёт очередную строку результата', echo:'выводит текст в HTML-страницу', mysqli_close:'закрывает подключение'};
const FNLINE = {mysqli_connect:0, die:1, mysqli_query:2, mysqli_fetch_array:3, echo:4, mysqli_close:6};
const SCRIPT7 = ['$conn = mysqli_connect("localhost", "root", "", "school");', 'if (!$conn) die("Нет подключения");', '$res = mysqli_query($conn, "SELECT name FROM Students");',
  'while ($row = mysqli_fetch_array($res)) {', '    echo $row["name"] . "<br>";', '}', 'mysqli_close($conn);'];
const PPROWS = [['Алтынай', 18, 'Алматы'], ['Арман', 17, 'Астана'], ['Жанель', 16, 'Алматы'], ['Аскар', 17, 'Актау']];
const PPWHERE = ['age > 16', "city = 'Алматы'", 'age = 17', 'age < 18', "city <> 'Алматы'", "age > 16 AND city <> 'Астана'", "name LIKE 'Ар%'"];
const fnFmt = n => `<code>${n === 'echo' ? 'echo' : n + '()'}</code>`;

ENT.game('phpdb', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-pp', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.pq = shuffle(PATHQ.slice()); st.cq = shuffle(CONQ.slice()); st.fq = shuffle(Object.keys(FNS)); st.iq = shuffle(['count', 'name', 'protect']);
    const plan = ['path', 'conn', 'fn', 'out', 'inj', 'conn', 'path', 'fn'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({path, conn, fn, out, inj})[kind](next); },
      () => g.finish({say:'Браузер → веб-сервер (PHP) → MySQL → PHP → HTML → браузер. mysqli_connect(хост, пользователь, пароль, база) подключает, mysqli_query выполняет запрос, mysqli_fetch_array берёт строки, echo выводит, mysqli_close закрывает. Данные пользователя нельзя вставлять в SQL как есть — это SQL-инъекция.'}));
  }
  /* ---------- где что происходит: браузер, сервер, СУБД ---------- */
  function path(done){
    const Q = st.pq.pop();
    F.ask.innerHTML = `${Q.q} Нажмите на нужное звено.`;
    const P = pipeline(); F.scene.append(P.el);
    const list = [P.S.br, P.S.srv, P.S.db], right = P.S[Q.r];
    tapPick(g, st, list, right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      P.reveal();
      const say = t => { F.note.innerHTML = t; };
      say('1. Браузер просит у сервера страницу <code>list.php</code>.'); await travel(P.el, P.S.br, P.S.srv, 'list.php');
      say('2. PHP выполняет скрипт и отправляет SQL-запрос в MySQL.'); await travel(P.el, P.S.srv, P.S.db, 'SELECT');
      say('3. MySQL выполняет запрос и возвращает строки.'); await travel(P.el, P.S.db, P.S.srv, 'строки', true);
      say('4. PHP собирает из строк HTML и отправляет браузеру.'); await travel(P.el, P.S.srv, P.S.br, 'HTML', true);
      say(Q.e);
      K.after(g, st, ok, 'Верно!', 'Правильное звено подсвечено зелёным.', done, 2400);
    });
    g.say('Браузер не обращается к базе напрямую — только через веб-сервер.');
  }
  /* ---------- параметры mysqli_connect ---------- */
  function conn(done){
    const Q = st.cq.pop();
    const P = {host:K.pick(['localhost', '127.0.0.1']), user:K.pick(['root', 'admin', 'teacher']), pass:K.pick(['', '12345', 'qwerty']), db:K.pick(['school', 'shop', 'library', 'kino'])};
    F.ask.textContent = Q.q;
    const tk = (k, cls, t) => `<span class="tk ${cls}" data-k="${k}">${esc(t)}</span>`;
    const pre = h('pre', {class:'code sq7'});
    pre.innerHTML = `<span class="ln"><span class="tg">&lt;?php</span></span><span class="ln">${tk('var', 'at', '$conn')} = ${tk('fn', 'bi', 'mysqli_connect')}(${tk('host', 'st', `"${P.host}"`)}, ${tk('user', 'st', `"${P.user}"`)}, ${tk('pass', 'st', `"${P.pass}"`)}, ${tk('db', 'st', `"${P.db}"`)});</span>`;
    const slots = {};
    const cc = h('div', {class:'cc7'}, ...[['host', 'хост'], ['user', 'пользователь'], ['pass', 'пароль'], ['db', 'база данных']].map(([k, t]) => (slots[k] = h('div', {class:'sl'}, h('small', {}, t), h('b')))));
    const lamp = h('div', {class:'lamp'}, '🔌 нет подключения');
    F.scene.append(pre, cc, lamp);
    const toks = [...pre.querySelectorAll('.tk')], right = toks.find(t => t.dataset.k === Q.k);
    tapPick(g, st, toks, right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'no'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      for (const k of ['host', 'user', 'pass', 'db']){
        const sl = slots[k];
        await chipFly(g.root, toks.find(t => t.dataset.k === k), sl, P[k] === '' ? '""' : P[k], {ms:480});
        sl.classList.add('full'); sl.querySelector('b').textContent = P[k] === '' ? '(пусто)' : P[k];
      }
      lamp.textContent = `🟢 подключено к базе ${P.db}`; K.pop(lamp);
      F.note.innerHTML = 'Порядок параметров: <code>mysqli_connect(хост, пользователь, пароль, база)</code>. Пустые кавычки <code>""</code> — пароля нет. Переменные PHP начинаются с <code>$</code>.';
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2400);
    });
    g.say('Вспомните, в каком порядке mysqli_connect получает параметры.');
  }
  /* ---------- какой функции не хватает; потом скрипт выполняется ---------- */
  function fn(done){
    const name = st.fq.pop(), line = FNLINE[name], kids = K.sample(NAMES7, 3);
    F.ask.textContent = `Какой функции не хватает в строке ${line + 1}?`;
    const pre = phpCode(SCRIPT7, name);
    const M = mini('localhost/list.php'); M.body.append(h('span', {class:'emp'}, 'страница пока пустая'));
    const stat = h('div', {class:'stat7'}, '🔌 нет подключения');
    F.scene.append(pre, stat, M.el);
    const others = shuffle(Object.keys(FNS).filter(n => n !== name)).slice(0, 3);
    const box = choose(g, st, shuffle([name, ...others]), name, async ok => {
      const gap = pre.querySelector('.gap7'); gap.textContent = name; gap.classList.add('fill'); K.pop(gap);
      await K.wait(450);
      const step = async (i, t) => { markLn(pre, i); if (t) stat.textContent = t; await K.wait(360); };
      await step(0, '🟢 подключено к базе school');
      await step(1, '🟢 подключение есть, die() не нужен');
      await step(2, `📨 запрос выполнен: ${kids.length} ${K.plural(kids.length, ['строка', 'строки', 'строк'])}`);
      M.body.replaceChildren();
      for (const n of kids){ await step(3, '📥 взята очередная строка'); markLn(pre, 4); const d = h('div', {}, n); M.body.append(d); K.appear(d); await K.wait(360); }
      await step(3, '⛔ строк больше нет — цикл закончился');
      await step(6, '🔌 подключение закрыто');
      markLn(pre, -1);
      F.note.innerHTML = `${fnFmt(name)} — ${FNS[name]}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${fnFmt(name)}.`, done, 2400);
    }, fnFmt);
    box.classList.add('k2');
    F.area.append(box);
    g.say('Подумайте, что должна делать эта строка.');
  }
  /* ---------- что выведет скрипт ---------- */
  function out(done){
    const two = K.rint(0, 1) === 1, ord = K.pick(['', '', ' ORDER BY name', ' ORDER BY name DESC']), useIf = K.rint(0, 3) === 0;
    const db = {Students:{cols:['name', 'age', 'city'], rows:PPROWS}}, fld = two ? 'name, age' : 'name';
    const run = w => ENT.sqlRun(`SELECT name, age FROM Students${w ? ' WHERE ' + w : ''}${ord}`, db).rows;
    let cond, rows;
    for (let i = 0; i < 40; i++){ cond = K.pick(PPWHERE); rows = run(cond); if (rows.length >= 2 && rows.length <= 3) break; }
    const line = r => two ? `${r[0]} ${r[1]}` : r[0];
    const shown = useIf ? rows.slice(0, 1) : rows;
    const right = shown.map(line).join('\n');
    const rest = run('').filter(r => !rows.some(x => x[0] === r[0]));
    const opts = uniq([right, (useIf ? rows : rows.slice(0, 1)).map(line).join('\n'), rest.map(line).join('\n'), rows.slice().reverse().map(line).join('\n'), run('').map(line).join('\n')]).filter(x => x).slice(0, 4);
    F.ask.textContent = 'Что выведет скрипт на страницу?';
    const pre = phpCode([`$sql = "SELECT ${fld} FROM Students WHERE ${cond}${ord}";`, '$res = mysqli_query($conn, $sql);', `${useIf ? 'if' : 'while'} ($row = mysqli_fetch_array($res)) {`,
      two ? '    echo $row["name"] . " " . $row["age"] . "<br>";' : '    echo $row["name"] . "<br>";', '}']);
    const D = dbTable('Students', ['name', 'age', 'city'], PPROWS);
    const M = mini('localhost/list.php'); M.body.append(h('span', {class:'emp'}, 'страница пока пустая'));
    F.scene.append(pre, D.el);
    const box = choose(g, st, shuffle(opts), right, async ok => {
      F.scene.append(M.el);
      markLn(pre, 1); await K.wait(300);
      PPROWS.forEach((r, i) => D.trs[i].classList.add(rows.some(x => x[0] === r[0]) ? 'okr' : 'dim'));
      await K.wait(600);
      M.body.replaceChildren();
      for (const r of shown){
        markLn(pre, 2); await K.wait(300); markLn(pre, 3);
        const i = PPROWS.findIndex(x => x[0] === r[0]);
        await chipFly(g.root, D.td(i, 0), M.body, line(r), {ms:520, pop:false});
        const d = h('div', {}, line(r)); M.body.append(d); K.appear(d); await K.wait(250);
      }
      markLn(pre, -1);
      F.note.innerHTML = `Запрос нашёл ${rows.length} ${K.plural(rows.length, ['строку', 'строки', 'строк'])}${ord ? ` и отсортировал их (<code>${esc(ord.trim())}</code>)` : ''}. ` +
        (useIf ? '<code>if</code> берёт только <b>первую</b> строку — цикла нет.' : 'Цикл <code>while</code> выводит <b>каждую</b> строку, пока они не кончатся.');
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2600);
    }, s => s.split('\n').map(esc).join('<br>'));
    box.classList.add('k2');
    F.area.append(box);
    g.say(useIf ? 'Посмотрите внимательно: здесь if, а не while.' : 'Сначала найдите строки, подходящие под WHERE, потом посмотрите, что выводит echo.');
  }
  /* ---------- SQL-инъекция ---------- */
  async function inj(done){
    const kind = st.iq.pop(), attack = "' OR '1'='1", n = PPROWS.length;
    const Q = {
      count:{q:'Сколько записей вернёт такой запрос?', o:[`все ${n}`, '0', '1', 'ошибка, запрос не выполнится'], r:`все ${n}`},
      name:{q:'Как называется такая атака?', o:['SQL-инъекция', 'фишинг', 'DDoS-атака', 'спам'], r:'SQL-инъекция'},
      protect:{q:'Как защититься от такой атаки?', o:['экранировать ввод или использовать подготовленные запросы', 'переименовать таблицу Students', 'поставить пароль длиннее на MySQL', 'отключить CSS на странице'], r:'экранировать ввод или использовать подготовленные запросы'},
    }[kind];
    F.ask.textContent = 'Хакер ввёл в поиск странный текст. Посмотрите, какой запрос получит MySQL.';
    const M = mini('localhost/search.php');
    const fld = h('span', {class:'fld'}), sbm = h('span', {class:'sbm'}, 'Найти');
    M.body.append(h('div', {class:'frm7'}, 'Имя:', fld, sbm));
    const pre = phpCode(['$name = $_POST["name"];', `$sql = "SELECT * FROM Students WHERE name = '$name'";`]);
    const cap = h('div', {class:'cap7'}, 'Запрос, который получит MySQL:');
    const res = h('pre', {class:'code sq7'});
    const D = dbTable('Students', ['name', 'age', 'city'], PPROWS);
    F.scene.append(M.el, pre, cap, res, D.el);
    cap.style.visibility = res.style.visibility = 'hidden';
    g.say('Данные из формы попадают прямо в текст SQL-запроса…');
    await K.wait(500);
    for (const c of attack){ if (!g.alive()) return; fld.textContent += c; await K.wait(85); }
    await K.wait(250); K.pop(sbm); await K.wait(300);
    if (!g.alive()) return;
    markLn(pre, 1);
    await chipFly(g.root, fld, pre.children[1], attack, {ms:560, color:'#dc2626'});
    cap.style.visibility = res.style.visibility = '';
    res.innerHTML = `<span class="ln">${ENT.highlight('SELECT * FROM Students WHERE name = ', 'sql')}<span class="st">&#39;</span><span class="inj">${esc(attack)}</span><span class="st">&#39;</span></span>`;
    K.appear(res);
    F.ask.textContent = Q.q;
    const box = choose(g, st, shuffle(Q.o.slice()), Q.r, async ok => {
      for (const tr of D.trs){ tr.classList.add('bad'); K.pop(tr); await K.wait(170); }
      const leak = h('div', {class:'leak7'}, `🔓 утечка: MySQL отдал все ${n} ${K.plural(n, ['запись', 'записи', 'записей'])}`);
      D.el.after(leak); K.appear(leak);
      await K.wait(500);
      F.note.innerHTML = `Условие <code>'1'='1'</code> всегда истинно, поэтому <code>OR</code> делает истинным всё <code>WHERE</code> — MySQL отдаёт <b>все</b> записи. Это <b>SQL-инъекция</b>. Защита — экранировать ввод (<code>mysqli_real_escape_string</code>) или подготовленные запросы: тогда весь текст считается просто именем, и найдётся 0 записей.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${esc(Q.r)}.`, done, 3200);
    });
    if (kind === 'protect') box.classList.add('k2');
    F.area.append(box);
    g.say('Подумайте: что делает OR с условием WHERE?');
  }
  g.start();
}});

/* ===================== 7-8 Формы и отчёты: объекты Access, разделы отчёта, форма → INSERT, GROUP BY ===================== */
K.css('kg-rp-css', `
.kg-rp .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:520px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-rp .nav7{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;max-width:600px;margin:0 auto 8px}
.kg-rp .ob7{min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;border:2px solid var(--line);border-radius:12px;background:var(--card);transition:border-color .2s,background .2s,box-shadow .2s}
.kg-rp .ob7 i{font-style:normal;font-size:26px;line-height:32px}
.kg-rp .ob7 b{font-size:13.5px}
.kg-rp .ob7[data-tap],.kg-rp .bd7[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-rp .ob7[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} .kg-rp .bd7[data-tap]:hover .bc{background:rgba(124,58,237,.1)} }
.kg-rp .ob7.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-rp .ob7.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-rp .pv7{max-width:460px;min-height:110px;margin:4px auto 0;padding:10px;border:2px dashed var(--line);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.kg-rp .pv7 .emp{color:var(--mut);font-size:13px}
.kg-rp .pvh{font-weight:800}
.kg-rp .pv7 .dbw{margin:0}
.kg-rp .flt7{padding:2px 10px;border-radius:9px;background:#0ea5e9;color:#fff;font-weight:800;font-size:13px}
.kg-rp .fm8{width:220px;max-width:100%;padding:10px;border-radius:10px;background:#f1f5f9;color:#111;border:1px solid #cbd5e1;display:flex;flex-direction:column;gap:6px;text-align:left;font:13px Arial,Helvetica,sans-serif}
.kg-rp .fm8>b{font-size:14px;color:#4c1d95}
.kg-rp .fm8 label{display:flex;align-items:center;gap:6px}
.kg-rp .fm8 label .fld{flex:1}
.kg-rp .nv8{text-align:center;color:#475569;font-size:12px}
.kg-rp .prn7{font-size:30px;line-height:1}
.kg-rp .mc7{width:240px;max-width:100%;padding:5px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;text-align:center;transition:border-color .2s,background .2s}
.kg-rp .mc7.on{border-color:#7c3aed;background:rgba(124,58,237,.12)}
.kg-rp .gear7{font-size:28px;line-height:1;animation:kg7spin 2.4s linear infinite}
@keyframes kg7spin{to{transform:rotate(360deg)}}
.kg-rp .pv7 pre.sq7{width:100%;margin:0}
.kg-rp .dsg7{max-width:460px;margin:0 auto 8px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}
.kg-rp .bd7 .bh{padding:4px 10px;color:#fff;font:700 13px Arial,Helvetica,sans-serif}
.kg-rp .bd7 .bc{min-height:28px;padding:5px 10px;font-size:13px;color:var(--mut);border-bottom:1px solid var(--line);transition:background .2s}
.kg-rp .bd7:last-child .bc{border-bottom:0}
.kg-rp .bd7.ok .bc{background:rgba(34,197,94,.18);box-shadow:inset 0 0 0 3px #16a34a}
.kg-rp .bd7.bad .bc{background:rgba(239,68,68,.18);box-shadow:inset 0 0 0 3px #dc2626}
.kg-rp .bd7.rh .bh{background:#7c3aed}
.kg-rp .bd7.ph .bh{background:#2563eb}
.kg-rp .bd7.det .bh{background:#475569}
.kg-rp .bd7.pf .bh{background:#0891b2}
.kg-rp .bd7.rf .bh{background:#db2777}
.kg-rp .pgs7{display:flex;justify-content:center;gap:14px;margin:10px auto 0}
.kg-rp .pg7{width:180px;min-width:0;min-height:210px;padding:8px;background:#fff;color:#111;border-radius:4px;box-shadow:0 4px 14px rgba(15,23,42,.2);display:flex;flex-direction:column;gap:3px;font:11px/1.3 Arial,Helvetica,sans-serif;text-align:left}
.kg-rp .pg7.one{min-height:0}
.kg-rp .pg7 .b{padding:2px 5px;border-left:4px solid #94a3b8;border-radius:3px;background:#f8fafc;transition:box-shadow .3s}
.kg-rp .pg7 .b.rh{border-color:#7c3aed;background:#f5f3ff;font-weight:800;font-size:12.5px}
.kg-rp .pg7 .b.ph{border-color:#2563eb;background:#eff6ff;font-weight:700}
.kg-rp .pg7 .b.pf{border-color:#0891b2;background:#ecfeff;margin-top:auto;text-align:center}
.kg-rp .pg7 .b.rf{border-color:#db2777;background:#fdf2f8;font-weight:700}
.kg-rp .pg7 .b.glow{box-shadow:0 0 0 2px #facc15,0 0 10px rgba(250,204,21,.8)}
.kg-rp .grp7{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px;max-width:420px;margin:8px auto 4px}
.kg-rp .gc7{min-width:0;padding:4px 4px 6px;border:2px solid var(--line);border-radius:10px;background:var(--card);text-align:center;transition:border-color .25s,box-shadow .25s}
.kg-rp .gc7>b{display:block;padding:1px 0 3px;margin-bottom:3px;border-bottom:1px solid var(--line)}
.kg-rp .gc7 .it{font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.kg-rp .gc7 .agg{display:inline-block;margin-top:5px;padding:1px 7px;border-radius:9px;background:#fde68a;color:#713f12;font:800 12px/18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap}
.kg-rp .gc7.on{border-color:#16a34a;box-shadow:0 0 0 3px rgba(34,197,94,.3)}
.kg-rp .mb7{max-width:300px}
.kg-rp .mb7b .frm7{flex-direction:column;align-items:stretch}
.kg-rp .frm7 label{display:flex;align-items:center;gap:6px}
.kg-rp .frm7 label .fld{flex:1}
.kg-rp .frm7 .sbm{align-self:flex-start}
@container (max-width:520px){
  .kg-rp .nav7{grid-template-columns:repeat(3,minmax(0,1fr))}
  .kg-rp .pgs7{gap:8px}
  .kg-rp .pg7{width:calc(50% - 4px);padding:6px;font-size:10px}
  .kg-rp .pg7.one{width:200px}
  .kg-rp .pg7 .b.rh{font-size:11px}
}
`);
const OBJ7 = {
  tbl:['📋', 'Таблица', 'хранит данные', '<b>Таблица</b> хранит сами данные: записи (строки) и поля (столбцы).'],
  qry:['🔍', 'Запрос', 'отбирает и считает', '<b>Запрос</b> отбирает записи по условию, сортирует и вычисляет (в SQL это SELECT).'],
  form:['📝', 'Форма', 'удобный ввод данных', '<b>Форма</b> — удобное окно для ввода, редактирования и просмотра записей.'],
  rep:['🖨️', 'Отчёт', 'вывод на печать', '<b>Отчёт</b> — оформленные данные для печати или PDF: заголовки, группы, итоги.'],
  mac:['⚙️', 'Макрос', 'цепочка действий', '<b>Макрос</b> автоматизирует последовательность действий: одна кнопка — несколько шагов.'],
  mod:['💻', 'Модуль', 'программа на VBA', '<b>Модуль</b> содержит программу на языке VBA.'],
};
const OBJQ = [
  {q:'Учителю нужно распечатать список класса с итогами по оценкам.', r:'rep'},
  {q:'Секретарю нужно удобное окно, чтобы вводить новых учеников по одному.', r:'form'},
  {q:'Нужно выбрать только учеников 9 «А», у которых балл 5.', r:'qry'},
  {q:'Где хранятся сами данные: фамилии, классы, оценки?', r:'tbl'},
  {q:'Нужно, чтобы одна кнопка выполняла цепочку действий: открыть форму, применить фильтр, напечатать отчёт.', r:'mac'},
  {q:'Программист пишет процедуру на языке VBA.', r:'mod'},
  {q:'Нужно сохранить красиво оформленный список в PDF для печати.', r:'rep'},
  {q:'Нужно отсортировать учеников по фамилии и посчитать средний балл.', r:'qry'},
];
const RPROWS = [['Ахметова', '9А', 5], ['Бекова', '9Б', 4], ['Ержанов', '9А', 4], ['Касымов', '9Б', 3], ['Нурланова', '9А', 5]];
/* что показывает открытый объект Access */
const PV7 = {
  async tbl(box){
    const D = dbTable('Ученики', ['Фамилия', 'Класс', 'Балл'], RPROWS); box.append(D.el);
    for (const tr of D.trs){ K.appear(tr); await K.wait(110); }
  },
  async qry(box){
    const f = h('div', {class:'flt7'}, '🔍 Класс = 9А');
    const D = dbTable('Ученики', ['Фамилия', 'Класс', 'Балл'], RPROWS); box.append(f, D.el); K.appear(f);
    await K.wait(450);
    for (let i = 0; i < RPROWS.length; i++){ D.trs[i].classList.add(RPROWS[i][1] === '9А' ? 'okr' : 'dim'); await K.wait(170); }
  },
  async form(box){
    const f1 = h('span', {class:'fld'}), f2 = h('span', {class:'fld'});
    const card = h('div', {class:'fm8'}, h('b', {}, 'Ученики'), h('label', {}, 'Фамилия', f1), h('label', {}, 'Класс', f2), h('div', {class:'nv8'}, '◀  Запись 6 из 6  ▶'));
    box.append(card); K.appear(card);
    await K.wait(300);
    for (const c of 'Садыкова'){ f1.textContent += c; await K.wait(50); }
    for (const c of '9Б'){ f2.textContent += c; await K.wait(80); }
  },
  async rep(box){
    const pg = h('div', {class:'pg7 one'}, ...[['rh', 'Список 9 «А»'], ['ph', 'Фамилия · Балл'], ['det', 'Ахметова · 5'], ['det', 'Ержанов · 4'], ['det', 'Нурланова · 5'], ['rf', 'Всего: 3, средний балл 4,67'], ['pf', 'стр. 1']].map(([c, t]) => h('div', {class:'b ' + c}, t)));
    box.append(h('div', {class:'prn7'}, '🖨️'), pg);
    await K.anim(pg, [{transform:'translateY(-40px) scaleY(.15)', opacity:0}, {transform:'none', opacity:1}], {duration:750, easing:'ease-out'});
  },
  async mac(box){
    const steps = ['1. Открыть форму «Ученики»', '2. Применить фильтр 9 «А»', '3. Напечатать отчёт'].map(t => h('div', {class:'mc7'}, t));
    box.append(h('div', {class:'gear7'}, '⚙️'), ...steps);
    for (const s of steps){ await K.wait(250); s.classList.add('on'); K.pop(s); await K.wait(200); }
  },
  async mod(box){
    const pre = h('pre', {class:'code sq7'}); box.append(pre);
    for (const l of ['Sub Privet()', '    MsgBox "Привет, 9 «А»!"', 'End Sub']){
      const sp = h('span', {class:'ln'}); pre.append(sp);
      for (const c of l){ if (!box.isConnected) return; sp.textContent += c; await K.wait(26); }
    }
  },
};
const BANDS = [['rh', 'Заголовок отчёта', 'Список учеников'], ['ph', 'Верхний колонтитул', 'Фамилия · Класс · Балл'], ['det', 'Область данных', '[Фамилия] · [Класс] · [Балл]'],
  ['pf', 'Нижний колонтитул', 'Страница [Page]'], ['rf', 'Примечание отчёта', 'Всего учеников: =Count(*)']];
const SECTQ = [
  {q:'Какой раздел печатается вверху <b>каждой</b> страницы (например, названия столбцов)?', r:'ph'},
  {q:'Какой раздел печатается <b>один раз</b> — в самом начале отчёта?', r:'rh'},
  {q:'Какой раздел повторяется для <b>каждой записи</b> таблицы?', r:'det'},
  {q:'Куда поставить номер страницы, чтобы он печатался внизу <b>каждой</b> страницы?', r:'pf'},
  {q:'Куда поставить итог «Всего учеников: 7», чтобы он напечатался <b>один раз в конце</b> отчёта?', r:'rf'},
];
const SECTE = {
  rh:'<b>Заголовок отчёта</b> печатается один раз — в начале первой страницы.',
  ph:'<b>Верхний колонтитул</b> печатается вверху каждой страницы.',
  det:'<b>Область данных</b> повторяется для каждой записи.',
  pf:'<b>Нижний колонтитул</b> печатается внизу каждой страницы — туда ставят номер страницы.',
  rf:'<b>Примечание отчёта</b> печатается один раз — в конце отчёта, туда ставят итоги.',
};
const FORMQ = [
  {q:'Какую команду SQL выполнит <code>add.php</code>, получив данные формы?', o:['INSERT INTO', 'SELECT', 'DELETE FROM', 'CREATE TABLE'], r:'INSERT INTO'},
  {q:'В какой файл отправятся данные формы? Нажмите на него в коде.', tap:'act'},
  {q:'Какой атрибут тега &lt;form&gt; указывает, куда отправить данные?', o:['action', 'method', 'name', 'value'], r:'action'},
  {q:'PHP возьмёт возраст из <code>$_POST["age"]</code>. Нажмите в коде на имя этого поля.', tap:'n2'},
];

ENT.game('reports', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-rp', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.oq = shuffle(OBJQ.slice()); st.sq = shuffle(SECTQ.slice()); st.fq = shuffle(FORMQ.slice());
    const plan = ['obj', 'sect', 'form', 'group', 'obj', 'sect', 'form', 'group'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({obj, sect, form, group})[kind](next); },
      () => g.finish({say:'Таблица хранит данные, запрос отбирает, форма — для ввода, отчёт — для печати, макрос автоматизирует, модуль — программа на VBA. Заголовок и примечание отчёта печатаются один раз, колонтитулы — на каждой странице, область данных — для каждой записи. Форма на сайте отправляет данные в PHP, а он выполняет INSERT INTO. Итоговые отчёты в SQL строят через GROUP BY.'}));
  }
  /* ---------- какой объект Access нужен ---------- */
  function obj(done){
    const Q = st.oq.pop();
    F.ask.textContent = 'Какой объект Access нужен? Нажмите на него.';
    const tiles = {};
    const nav = h('div', {class:'nav7'}, ...Object.keys(OBJ7).map(k => (tiles[k] = h('div', {class:'ob7'}, h('i', {}, OBJ7[k][0]), h('b', {}, OBJ7[k][1])))));
    const pv = h('div', {class:'pv7'}, h('span', {class:'emp'}, 'здесь откроется объект'));
    F.scene.append(h('div', {class:'exm'}, Q.q), nav, pv);
    const right = tiles[Q.r];
    tapPick(g, st, Object.values(tiles), right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      pv.replaceChildren(h('div', {class:'pvh'}, `${OBJ7[Q.r][0]} ${OBJ7[Q.r][1]}: ${OBJ7[Q.r][2]}`));
      await PV7[Q.r](pv);
      const k = Object.keys(tiles).find(x => tiles[x] === el);
      F.note.innerHTML = OBJ7[Q.r][3] + (ok ? '' : ` А ${OBJ7[k][1].toLowerCase()} — ${OBJ7[k][2]}.`);
      K.after(g, st, ok, 'Верно!', 'Правильный объект подсвечен зелёным.', done, 2400);
    });
    g.say('В Access шесть видов объектов. Подумайте, для чего нужен каждый.');
  }
  /* ---------- разделы отчёта и печать на двух страницах ---------- */
  function sect(done){
    const Q = st.sq.pop();
    F.ask.innerHTML = `${Q.q} Нажмите на раздел в конструкторе.`;
    const bands = {};
    F.scene.append(h('div', {class:'dsg7'}, ...BANDS.map(([k, t]) => (bands[k] = h('div', {class:'bd7 ' + k}, h('div', {class:'bh'}, '▼ ' + t), h('div', {class:'bc'}))))));
    const right = bands[Q.r];
    tapPick(g, st, Object.values(bands), right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      for (const [k, , c] of BANDS){ const bc = bands[k].querySelector('.bc'); bc.textContent = c; K.appear(bc); await K.wait(90); }
      await K.wait(250);
      const recs = K.sample(NAMES7, 7).map((n, i) => `${n} · ${i % 2 ? '9Б' : '9А'} · ${K.rint(3, 5)}`);
      const P1 = [['rh', 'Список учеников'], ['ph', 'Фамилия · Класс · Балл'], ...recs.slice(0, 4).map(r => ['det', r]), ['pf', 'стр. 1']];
      const P2 = [['ph', 'Фамилия · Класс · Балл'], ...recs.slice(4).map(r => ['det', r]), ['rf', 'Всего учеников: 7'], ['pf', 'стр. 2']];
      const pgs = h('div', {class:'pgs7'}); F.scene.append(pgs);
      for (const P of [P1, P2]){
        const pg = h('div', {class:'pg7'}); pgs.append(pg);
        for (const [c, t] of P){ const b = h('div', {class:`b ${c}${c === Q.r ? ' glow' : ''}`}, t); pg.append(b); K.appear(b); await K.wait(110); }
      }
      F.note.innerHTML = `${SECTE[Q.r]} На страницах он обведён жёлтым.`;
      K.after(g, st, ok, 'Верно!', 'Правильный раздел подсвечен зелёным.', done, 2600);
    });
    g.say('Одни разделы печатаются на каждой странице, другие — один раз.');
  }
  /* ---------- web-форма → add.php → INSERT INTO ---------- */
  async function form(done){
    const Q = st.fq.pop(), nm = K.pick(['Дана', 'Ерлан', 'Айгерим', 'Нурлан']), age = K.rint(15, 17), tap = !!Q.tap;
    const T = (k, v) => `<span class="st${tap ? ' tk' : ''}" data-k="${k}">"${esc(v)}"</span>`, A = n => `<span class="at">${n}</span>`, G = t => `<span class="tg">${t}</span>`;
    const pre = h('pre', {class:'code sq7'});
    pre.innerHTML = [`${G('&lt;form')} ${A('action')}=${T('act', 'add.php')} ${A('method')}=${T('met', 'post')}${G('&gt;')}`,
      `  Имя: ${G('&lt;input')} ${A('type')}=${T('t1', 'text')} ${A('name')}=${T('n1', 'name')}${G('&gt;')}`,
      `  Возраст: ${G('&lt;input')} ${A('type')}=${T('t2', 'number')} ${A('name')}=${T('n2', 'age')}${G('&gt;')}`,
      `  ${G('&lt;input')} ${A('type')}=${T('t3', 'submit')} ${A('value')}=${T('val', 'Добавить')}${G('&gt;')}`, G('&lt;/form&gt;')].map(l => `<span class="ln">${l}</span>`).join('');
    const M = mini('localhost/form.html'), f1 = h('span', {class:'fld'}), f2 = h('span', {class:'fld'}), sbm = h('span', {class:'sbm'}, 'Добавить');
    M.body.append(h('div', {class:'frm7'}, h('label', {}, 'Имя:', f1), h('label', {}, 'Возраст:', f2), sbm));
    const rows = [[1, 'Алтынай', 16], [2, 'Арман', 17], [3, 'Жанель', 16]];
    const D = dbTable('Students', ['id', 'name', 'age'], rows);
    F.ask.textContent = 'Ученик заполняет форму на сайте…';
    F.scene.append(pre, M.el);
    await K.wait(400);
    for (const c of nm){ if (!g.alive()) return; f1.textContent += c; await K.wait(70); }
    for (const c of String(age)){ f2.textContent += c; await K.wait(90); }
    await K.wait(250);
    if (!g.alive()) return;
    F.ask.innerHTML = Q.q;
    const finish = async ok => {
      K.pop(sbm); await K.wait(250);
      const php = phpCode(['$name = $_POST["name"];', '$age = $_POST["age"];', 'mysqli_query($conn, "INSERT INTO Students (name, age) VALUES (\'$name\', $age)");']);
      const cap = h('div', {class:'cap7'}, 'add.php на сервере:');
      F.scene.append(cap, php, D.el); K.appear(php);
      await chipFly(g.root, M.el, php, `${nm}, ${age}`, {ms:600});
      markLn(php, 2); await K.wait(400);
      const tr = h('tr', {class:'okr'}, ...[4, nm, age].map(v => h('td', {}, String(v)))); D.body.append(tr); K.appear(tr);
      await chipFly(g.root, php.children[2], tr, 'INSERT', {ms:500, pop:false});
      markLn(php, -1);
      F.note.innerHTML = `Форма отправляет данные в файл из <code>action</code> (<code>add.php</code>) методом <code>post</code>. PHP берёт их из <code>$_POST["имя поля"]</code> и выполняет <code>INSERT INTO</code> — в таблице появилась новая запись.`;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2600);
    };
    if (tap){
      const toks = [...pre.querySelectorAll('.tk')], right = toks.find(t => t.dataset.k === Q.tap);
      tapPick(g, st, toks, right, (ok, el) => { el.classList.add(ok ? 'ok' : 'no'); if (!ok){ right.classList.add('ok'); K.shake(el); } finish(ok); });
    } else {
      const box = choose(g, st, shuffle(Q.o.slice()), Q.r, finish, x => `<code>${x}</code>`);
      F.area.append(box);
    }
    g.say('Форма отправляет данные PHP-скрипту, а он записывает их в базу.');
  }
  /* ---------- итоговый отчёт: GROUP BY ---------- */
  function group(done){
    const f = K.pick(['COUNT', 'SUM', 'AVG', 'MAX']), cls = K.sample(['9А', '9Б', '10А', '11А'], K.rint(2, 3));
    const rows = shuffle(K.sample(NAMES7, 6).map((n, i) => [n, i < cls.length ? cls[i] : K.pick(cls), K.rint(2, 5)]));
    const vals = c => rows.filter(r => r[1] === c).map(r => r[2]), sum = a => a.reduce((x, y) => x + y, 0);
    const avg = a => Math.round(sum(a) / a.length * 100) / 100;
    const agg = c => { const v = vals(c); return f === 'COUNT' ? v.length : f === 'SUM' ? sum(v) : f === 'MAX' ? Math.max(...v) : avg(v); };
    const askRows = K.rint(0, 2) === 0, c0 = K.pick(cls), ans = askRows ? cls.length : agg(c0), v0 = vals(c0);
    const col = f === 'COUNT' ? 'COUNT(*)' : `${f}(score)`;
    F.ask.innerHTML = askRows ? 'Сколько строк будет в отчёте?' : `Что будет в отчёте у класса <b>${c0}</b>?`;
    const D = dbTable('Students', ['name', 'class', 'score'], rows);
    F.scene.append(sqlCode(`SELECT class, ${col}\nFROM Students\nGROUP BY class;`), D.el);
    const cands = askRows ? [rows.length, cls.length + 1, 1, cls.length - 1] : [v0.length, sum(v0), Math.max(...v0), Math.min(...v0), avg(v0), ...cls.map(agg)];
    const box = choose(g, st, fill4(ans, cands.filter(x => x > 0), () => K.rint(1, 15)), String(ans), async ok => {
      const grp = h('div', {class:'grp7'}), cols = {};
      for (const c of cls){ cols[c] = h('div', {class:'gc7'}, h('b', {}, c)); grp.append(cols[c]); }
      D.el.after(grp);
      for (let i = 0; i < rows.length; i++){
        D.trs[i].classList.add('hl');
        await chipFly(g.root, D.td(i, 1), cols[rows[i][1]], rows[i][0], {ms:420, pop:false});
        const it = h('div', {class:'it'}, `${rows[i][0]} · ${rows[i][2]}`); cols[rows[i][1]].append(it); K.appear(it);
        D.trs[i].classList.replace('hl', 'dim');
      }
      await K.wait(250);
      for (const c of cls){ const a = h('span', {class:'agg'}, `${f} = ${agg(c)}`); cols[c].append(a); K.appear(a); if (c === c0 && !askRows) cols[c].classList.add('on'); await K.wait(220); }
      const R = dbTable(`Отчёт: ${cls.length} ${K.plural(cls.length, ['строка', 'строки', 'строк'])}`, ['class', col], cls.map(c => [c, agg(c)]));
      grp.after(R.el); K.appear(R.el);
      F.note.innerHTML = `<code>GROUP BY class</code> собирает записи в группы по классу: в отчёте по одной строке на группу. <code>${col}</code> считается для каждой группы отдельно.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${ans}.`, done, 2600);
    });
    F.area.append(box);
    g.say('GROUP BY делит записи на группы, а агрегатная функция считает итог для каждой группы.');
  }
  g.start();
}});

/* ===================== 7-5 Сито запросов: SELECT, WHERE, ORDER BY, DISTINCT, агрегаты ===================== */
K.css('kg-sq5-css', `
.kg-sq5 .two75{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px 18px;max-width:640px;margin:0 auto;align-items:start}
.kg-sq5 .bk75{max-width:420px;margin:6px auto 0;padding:7px 10px;border-radius:12px;border:2px dashed #a78bfa;background:rgba(124,58,237,.06);text-align:center;min-height:56px}
.kg-sq5 .bk75>b{display:block;font-size:13px;color:var(--mut);margin-bottom:4px}
.kg-sq5 .bk75>b em{font-style:normal;color:#7c3aed;font-size:15px}
.kg-sq5 .in75{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;min-height:22px}
.kg-sq5 .cc75{padding:1px 8px;border-radius:8px;background:#7c3aed;color:#fff;font:700 12.5px/20px Arial,Helvetica,sans-serif;white-space:nowrap}
.kg-sq5 .dbt tr.sel td{background:#ede9fe;color:#111}
.kg-sq5 .dbt tr.miss td{background:#dcfce7;color:#111;box-shadow:inset 0 -2px 0 #16a34a}
.kg-sq5 .dbt tr.fall td{opacity:.22;transform:translateY(4px);transition:opacity .4s,transform .4s}
.kg-sq5 .dbt .gone75{opacity:0;font-size:0;padding-left:0;padding-right:0;transition:opacity .3s,font-size .45s .15s,padding .45s .15s}
.kg-sq5 .dbt td.key75{background:#e0f2fe;color:#111;font-weight:700}
.kg-sq5 .beam75{position:absolute;left:0;right:0;height:3px;margin-top:-1px;background:linear-gradient(90deg,transparent,#f43f5e 20%,#f43f5e 80%,transparent);box-shadow:0 0 12px #f43f5e;pointer-events:none;z-index:4;transition:top .28s linear}
.kg-sq5 .cut75{position:absolute;left:0;right:0;height:0;border-top:2px dashed #f43f5e;pointer-events:none;z-index:4}
.kg-sq5 .cut75 i{position:absolute;top:-13px;left:0;font-style:normal;font-size:20px;line-height:1;transition:left .9s linear}
.kg-sq5 .calc75{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 10px;max-width:380px;margin:8px auto 0;padding:8px 12px;border-radius:14px;background:var(--code);color:var(--codeink)}
.kg-sq5 .calc75 .fn75{font:700 14px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#7dcfff}
.kg-sq5 .calc75 b{min-width:44px;padding:2px 10px;border-radius:10px;background:#facc15;color:#111;font:800 20px/30px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-align:center}
.kg-sq5 .calc75 small:empty{display:none}
.kg-sq5 .calc75 small{width:100%;text-align:center;font:13px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#cbd5e1;min-height:17px}
.kg-sq5 .bks75{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-width:520px;margin:10px auto 0}
.kg-sq5 .bkt75{position:relative;min-width:0;padding:6px 4px 8px;border-radius:12px;border:2px solid var(--line);background:var(--card);text-align:center;transition:opacity .3s,border-color .3s}
.kg-sq5 .bkt75>b{display:block;font-size:13px;margin-bottom:4px}
.kg-sq5 .bkt75>em{position:absolute;right:-6px;top:-9px;min-width:20px;padding:0 6px;border-radius:10px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;font-style:normal}
.kg-sq5 .bkt75 .cc75{font-size:11.5px;padding:0 6px}
.kg-sq5 .bkt75.off{opacity:.4;border-style:dashed}
.kg-sq5 .bkt75.on{border-color:#16a34a;background:rgba(34,197,94,.1)}
.kg-sq5 .qp75{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 6px;max-width:640px;margin:0 auto 10px;padding:12px 8px 8px;border-radius:14px;background:var(--code);color:var(--codeink)}
.kg-sq5 .pt75{display:inline-flex;flex-direction:column;align-items:center;gap:3px;min-width:0}
.kg-sq5 .pt75 code{display:block;padding:3px 8px;border-radius:8px;border:2px dashed rgba(148,163,184,.5);font:700 14.5px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap}
.kg-sq5 .pt75[data-tap] code{cursor:pointer}
@media (hover:hover){ .kg-sq5 .pt75[data-tap]:hover code{border-color:#facc15} }
.kg-sq5 .pt75.ok code{border:2px solid #4ade80;background:rgba(74,222,128,.18)}
.kg-sq5 .pt75.no code{border:2px solid #f87171;background:rgba(248,113,113,.2)}
.kg-sq5 .pt75 small{font-size:11px;font-weight:700;color:#fde68a;opacity:0;transition:opacity .3s}
.kg-sq5 .pt75.on small{opacity:1}
.kg-sq5 .nms75{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;max-width:480px;margin:10px auto 0}
.kg-sq5 .nt75{position:relative;min-width:0;padding:10px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;font:700 17px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;letter-spacing:.5px;transition:border-color .2s,background .2s,opacity .3s}
.kg-sq5 .nt75[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-sq5 .nt75[data-tap]:hover{border-color:#a78bfa} }
.kg-sq5 .nt75.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-sq5 .nt75.okr{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-sq5 .nt75.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-sq5 .nt75.miss{border-color:#16a34a;border-style:dashed}
.kg-sq5 .nt75 .mk{position:absolute;right:-6px;top:-9px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;letter-spacing:0;pointer-events:none}
.kg-sq5 .nt75 .mk.r{background:#dc2626}
.kg-sq5 .nt75 i{font-style:normal;border-radius:4px;transition:background .25s,box-shadow .25s}
.kg-sq5 .nt75 i.lit75{background:#fde68a;color:#111}
.kg-sq5 .nt75 i.any75{box-shadow:inset 0 -3px 0 #38bdf8}
.kg-sq5 .stc75{display:flex;justify-content:center;margin:2px auto 6px}
.kg-sq5 .stc75 code{padding:3px 12px;border-radius:9px;background:#facc15;color:#111;font:800 18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sq5 .lb75{text-align:center;font-size:13px;color:var(--mut);margin:0 0 4px}
@container (max-width:520px){
  .kg-sq5 .two75{grid-template-columns:minmax(0,1fr)}
  .kg-sq5 .pt75 code{font-size:12.5px;padding:2px 6px;white-space:normal}
  .kg-sq5 .nms75{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-sq5 .nt75{font-size:15px}
  .kg-sq5 .bks75{gap:8px}
  .kg-sq5 .bkt75>b{font-size:11.5px}
  .kg-sq5 .bkt75 .cc75{font-size:10.5px;padding:0 4px}
}
`);
const COLS75 = ['id', 'name', 'age', 'city'];
const NM75 = ['Алтынай', 'Арман', 'Жанель', 'Аскар', 'Аружан', 'Мадияр', 'Дана', 'Ерлан', 'Айгерим', 'Нурлан', 'Тимур', 'Камила', 'Бекзат', 'Сания'];
const CT75 = ['Алматы', 'Астана', 'Шымкент', 'Тараз'];
const LIKE75 = ['А%', '%н', '%ан', '_р%', 'А%н', '%а', '_а%', 'Е%', 'М%', '%им', 'А_м%', '%р%'];
/* таблица учеников: o.uniqAge — все возрасты разные, o.cities — из каких городов */
function gen75(n = 6, o = {}){
  let R = [];
  for (let t = 0; t < 300; t++){
    const names = K.sample(NM75, n), ages = o.uniqAge ? K.sample([14, 15, 16, 17, 18, 19], n) : names.map(() => K.rint(15, 18));
    R = names.map((nm, i) => ({id:i + 1, name:nm, age:ages[i], city:K.pick(o.cities || CT75)}));
    const nc = new Set(R.map(r => r.city)).size;
    if (nc < 2 || nc === n || (!o.uniqAge && new Set(ages).size < 3)) continue;
    break;
  }
  return R;
}
const like75 = p => new RegExp('^' + [...p].map(c => c === '%' ? '.*' : c === '_' ? '.' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + '$');
/* случайное условие WHERE: {sql, f} */
function cond75(R, kinds){
  const kind = K.pick(kinds), ages = [...new Set(R.map(r => r.age))].sort((a, b) => a - b), cities = [...new Set(R.map(r => r.city))];
  if (kind === 'cmp'){
    const op = K.pick(['>', '<', '>=', '<=', '=', '<>']), v = K.pick(ages);
    return {sql:`age ${op} ${v}`, f:r => ({'>':r.age > v, '<':r.age < v, '>=':r.age >= v, '<=':r.age <= v, '=':r.age === v, '<>':r.age !== v})[op]};
  }
  if (kind === 'city'){ const op = K.pick(['=', '=', '<>']), v = K.pick(cities); return {sql:`city ${op} '${v}'`, f:r => op === '=' ? r.city === v : r.city !== v}; }
  if (kind === 'between' && ages.length > 1){ const a = K.pick(ages.slice(0, -1)), b = K.pick(ages.filter(x => x > a)); return {sql:`age BETWEEN ${a} AND ${b}`, f:r => r.age >= a && r.age <= b}; }
  if (kind === 'in' && cities.length > 1){ const vs = K.sample(cities, 2); return {sql:`city IN (${vs.map(v => `'${v}'`).join(', ')})`, f:r => vs.includes(r.city)}; }
  if (kind === 'like'){ const p = K.pick(LIKE75), re = like75(p); return {sql:`name LIKE '${p}'`, f:r => re.test(r.name)}; }
  if (kind === 'and'){ const a = cond75(R, ['cmp', 'between']), b = cond75(R, ['city', 'like']); return {sql:`${a.sql} AND ${b.sql}`, f:r => a.f(r) && b.f(r)}; }
  if (kind === 'or'){ const a = cond75(R, ['cmp']), b = cond75(R, ['city', 'like']); return {sql:`${a.sql} OR ${b.sql}`, f:r => a.f(r) || b.f(r)}; }
  if (kind === 'not'){ const a = cond75(R, ['city', 'like']); return {sql:`NOT ${a.sql}`, f:r => !a.f(r)}; }
  return cond75(R, ['cmp', 'city']);
}
/* отметить несколько и нажать «Проверить»; классы sel → okr / bad / miss */
function multi75(g, st, F, list, good, onCheck){
  for (const el of list){
    el.dataset.tap = ''; K.tt(el, good.includes(el));
    el.addEventListener('click', () => { if (st.busy || el.dataset.tap == null) return; el.classList.toggle('sel'); });
  }
  const btn = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
  btn.onclick = () => {
    if (st.busy) return;
    const picked = list.filter(x => x.classList.contains('sel'));
    if (!picked.length){ g.say('Сначала отметьте нужные варианты.'); return; }
    st.busy = true; g.clock(); btn.remove(); list.forEach(x => { delete x.dataset.tap; x.classList.remove('sel'); });
    const ok = picked.length === good.length && picked.every(x => good.includes(x));
    picked.forEach(x => x.classList.add(good.includes(x) ? 'okr' : 'bad'));
    good.filter(x => !picked.includes(x)).forEach(x => x.classList.add('miss'));
    onCheck(ok, picked);
  };
  F.go.append(btn);
}
/* строки таблицы плавно переезжают в новый порядок */
function flipRows(T, order, ms = 650){
  const r0 = new Map(order.map(tr => [tr, tr.getBoundingClientRect().top]));
  order.forEach(tr => T.body.append(tr));
  for (const tr of order){
    const dy = r0.get(tr) - tr.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) [...tr.children].forEach(td => K.anim(td, [{transform:`translateY(${dy}px)`}, {transform:'none'}], {duration:ms, easing:'cubic-bezier(.3,1.1,.5,1)'}));
  }
}
const dropCols75 = (T, keep) => COLS75.forEach((c, i) => { if (keep.includes(i)) return; T.th[i].classList.add('gone75'); T.trs.forEach(tr => tr.children[i].classList.add('gone75')); });
const yIn75 = (box, el) => el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
const zap75 = n => `${n} ${K.plural(n, ['запись', 'записи', 'записей'])}`;
const qc75 = x => `<code>${esc(x)}</code>`;

ENT.game('sqlsieve', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-d7 kg-sq5', total:8, start:build});
  const st = {};
  let F;
  const tbl = (R, name = 'Students') => dbTable(name, COLS75, R.map(r => COLS75.map(c => r[c])));
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const odd = g.round % 2 === 1;
    const plan = ['count', 'rows', 'cols', 'order', odd ? 'distinct' : 'like', 'agg', odd ? 'group' : 'limit', odd ? 'parts' : 'which'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({count, rows, cols, order, distinct, like, agg, group, limit, parts, which})[kind](next); },
      () => g.finish({say:'<code>SELECT поля FROM таблица WHERE условие ORDER BY поле ASC|DESC</code>. <code>*</code> — все поля, DISTINCT убирает повторы, COUNT, SUM, AVG, MIN, MAX считают по записям, GROUP BY собирает группы, LIMIT оставляет первые записи.'}));
  }
  /* ---------- сито WHERE: сколько записей пройдёт ---------- */
  function count(done){
    let R, C, n;
    for (let t = 0; t < 200; t++){ R = gen75(6); C = cond75(R, ['cmp', 'city', 'between', 'in', 'like', 'and', 'or', 'not']); n = R.filter(C.f).length; if (n >= 1 && n <= 5) break; }
    F.ask.textContent = 'Сколько записей выведет запрос?';
    const T = tbl(R), em = h('em', {}, '0'), inn = h('div', {class:'in75'});
    F.scene.append(sqlCode(`SELECT * FROM Students\nWHERE ${C.sql};`), T.el, h('div', {class:'bk75'}, h('b', {}, 'Сито пропустило: ', em), inn));
    const box = choose(g, st, fill4(n, [n + 1, n - 1, R.length - n, R.length], () => K.rint(0, 6)), String(n), async ok => {
      let k = 0;
      for (const [i, r] of R.entries()){
        const tr = T.trs[i]; tr.classList.add('hl'); await K.wait(240); tr.classList.remove('hl');
        if (C.f(r)){
          tr.classList.add('okr');
          const c = h('span', {class:'cc75', style:'visibility:hidden'}, r.name); inn.append(c);
          await chipFly(g.root, tr.children[1], c, r.name, {ms:420, pop:false});
          c.style.visibility = ''; em.textContent = ++k; K.pop(em, 1.4);
        } else { tr.classList.add('fall'); await K.wait(160); }
      }
      F.note.innerHTML = `Сито WHERE с условием ${qc75(C.sql)} пропускает ${zap75(k)}. Остальные записи проваливаются.`;
      K.after(g, st, ok, `Верно, ${zap75(n)}!`, `Запрос выведет ${zap75(n)}.`, done, 2800);
    });
    F.area.append(box);
    g.say('WHERE — как сито: остаются только записи, для которых условие истинно.');
  }
  /* ---------- сканер: отметить записи результата ---------- */
  function rows(done){
    let R, C, n;
    for (let t = 0; t < 200; t++){ R = gen75(6); C = cond75(R, ['cmp', 'city', 'between', 'in', 'like', 'and', 'or']); n = R.filter(C.f).length; if (n >= 2 && n <= 4) break; }
    F.ask.textContent = 'Отметьте в таблице записи, которые выведет запрос.';
    const T = tbl(R);
    F.scene.append(sqlCode(`SELECT * FROM Students\nWHERE ${C.sql};`), T.el);
    multi75(g, st, F, T.trs, T.trs.filter((tr, i) => C.f(R[i])), async ok => {
      const beam = h('div', {class:'beam75', style:`top:${yIn75(T.el, T.trs[0])}px;left:${T.t.offsetLeft - 8}px;width:${T.t.offsetWidth + 16}px;right:auto`}); T.el.append(beam);
      for (const [i, tr] of T.trs.entries()){
        beam.style.top = (yIn75(T.el, tr) + tr.offsetHeight / 2) + 'px';
        await K.wait(330);
        mark(tr.children[1], C.f(R[i]) ? '✓' : '✗', C.f(R[i]) ? 'g' : 'r');
      }
      beam.remove();
      F.note.innerHTML = `Сканер проверил условие ${qc75(C.sql)} у каждой записи: подходят ${zap75(n)}.`;
      K.after(g, st, ok, 'Верно — все нужные записи найдены!', 'Нужные записи подсвечены зелёным.', done, 2800);
    });
    g.say('Нажимайте на строки таблицы, потом «Проверить».');
  }
  /* ---------- SELECT поля: лишние столбцы исчезают ---------- */
  function cols(done){
    let R, C;
    for (let t = 0; t < 100; t++){ R = gen75(5); C = cond75(R, ['cmp', 'city']); const n = R.filter(C.f).length; if (n > 0 && n < R.length) break; }
    const keep = K.sample([0, 1, 2, 3], K.rint(1, 2)).sort(), names = keep.map(c => COLS75[c]), fl = names.join(', ');
    const right = `SELECT ${fl} FROM Students;`;
    const list = shuffle([right, 'SELECT * FROM Students;', `SELECT ${fl} FROM Students WHERE ${C.sql};`, `FROM Students SELECT ${fl};`]);
    F.ask.innerHTML = `Какой запрос выведет ${names.length > 1 ? 'поля' : 'поле'} ${names.map(x => `<code>${x}</code>`).join(' и ')} <b>всех</b> учеников?`;
    const T = tbl(R);
    F.scene.append(T.el);
    const box = choose(g, st, list, right, async ok => {
      keep.forEach(c => mark(T.th[c], '✓', 'g'));
      await K.wait(500);
      dropCols75(T, keep);
      await K.wait(700);
      F.note.innerHTML = 'После SELECT через запятую перечисляют нужные поля, <code>*</code> — все поля. Порядок частей: SELECT → FROM → WHERE. WHERE оставил бы не всех учеников.';
      K.after(g, st, ok, 'Верно — лишние столбцы исчезли!', 'Правильный запрос подсвечен зелёным.', done, 2800);
    }, qc75);
    box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('SELECT говорит, какие столбцы показать.');
  }
  /* ---------- ORDER BY: чьё имя будет k-м ---------- */
  function order(done){
    const key = K.pick(['age', 'age', 'name']), dir = K.pick(['ASC', 'DESC', 'DESC', '']), R = gen75(5, {uniqAge:true});
    const sorted = R.slice().sort((a, b) => key === 'age' ? a.age - b.age : a.name.localeCompare(b.name, 'ru'));
    if (dir === 'DESC') sorted.reverse();
    const pos = K.pick([0, 0, 1, 2, 4]), posW = ['первым', 'вторым', 'третьим', 'четвёртым', 'последним'][pos], right = sorted[pos].name;
    F.ask.innerHTML = `Чьё имя будет <b>${posW}</b> в результате запроса?`;
    const T = tbl(R);
    F.scene.append(sqlCode(`SELECT name, age FROM Students\nORDER BY ${key}${dir ? ' ' + dir : ''};`), T.el);
    const list = shuffle([right, ...K.sample(R.filter(r => r.name !== right).map(r => r.name), 3)]);
    const box = choose(g, st, list, right, async ok => {
      mark(T.th[COLS75.indexOf(key)], dir === 'DESC' ? '↓ DESC' : '↑ ASC');
      await K.wait(450);
      flipRows(T, sorted.map(r => T.trs[R.indexOf(r)]));
      await K.wait(750);
      const tr = T.trs[R.indexOf(sorted[pos])]; tr.classList.add('okr'); mark(tr.children[1], String(pos + 1), 'g');
      F.note.innerHTML = `<code>ORDER BY ${key}</code> сортирует ${dir === 'DESC' ? '<b>по убыванию</b> (DESC)' : '<b>по возрастанию</b>' + (dir ? ' (ASC)' : ': ASC стоит по умолчанию')}${key === 'name' ? (dir === 'DESC' ? ', текст — в обратном алфавитном порядке' : ', текст — по алфавиту') : ''}.`;
      K.after(g, st, ok, 'Верно!', `${posW[0].toUpperCase() + posW.slice(1)} будет ${right}.`, done, 2900);
    });
    F.area.append(box);
    g.say(dir === '' ? 'Если ASC или DESC не написано, сортировка идёт по возрастанию.' : 'ASC — по возрастанию, DESC — по убыванию.');
  }
  /* ---------- DISTINCT: повторы сливаются ---------- */
  function distinct(done){
    const key = K.pick(['city', 'city', 'age']), ci = COLS75.indexOf(key);
    let R, uq;
    for (let t = 0; t < 100; t++){ R = gen75(6); uq = [...new Set(R.map(r => r[key]))]; if (uq.length >= 2 && uq.length <= 4) break; }
    const n = uq.length;
    F.ask.textContent = 'Сколько строк выведет запрос?';
    const T = tbl(R);
    F.scene.append(sqlCode(`SELECT DISTINCT ${key} FROM Students;`), T.el);
    const box = choose(g, st, fill4(n, [R.length, n + 1, n - 1, R.length - n], () => K.rint(1, 6)), String(n), async ok => {
      dropCols75(T, [ci]);
      await K.wait(650);
      const first = new Map(), cnt = new Map(), mk = new Map();
      for (const [i, r] of R.entries()){
        const td = T.trs[i].children[ci];
        if (!first.has(r[key])){ first.set(r[key], td); cnt.set(r[key], 1); td.classList.add('key75'); K.pop(td); await K.wait(260); continue; }
        const f = first.get(r[key]);
        await chipFly(g.root, td, f, String(r[key]), {ms:430});
        T.trs[i].classList.add('fall');
        cnt.set(r[key], cnt.get(r[key]) + 1);
        if (mk.has(f)) mk.get(f).remove();
        mk.set(f, mark(f, '×' + cnt.get(r[key])));
      }
      F.note.innerHTML = `DISTINCT оставляет каждое значение один раз: ${uq.map(v => `<code>${esc(String(v))}</code>`).join(', ')} — ${n} ${K.plural(n, ['строка', 'строки', 'строк'])}.`;
      K.after(g, st, ok, 'Верно — повторы слились!', `Запрос выведет ${n} ${K.plural(n, ['строку', 'строки', 'строк'])}.`, done, 2900);
    });
    F.area.append(box);
    g.say('DISTINCT убирает повторяющиеся значения.');
  }
  /* ---------- LIKE: трафарет для имён ---------- */
  function like(done){
    let R, p, re, good;
    for (let t = 0; t < 200; t++){ R = gen75(6); p = K.pick(LIKE75); re = like75(p); good = R.filter(r => re.test(r.name)); if (good.length >= 1 && good.length <= 4) break; }
    F.ask.innerHTML = `Отметьте имена, которые выведет запрос <code>SELECT name FROM Students WHERE name LIKE '${p}'</code>.`;
    const N = R.map(r => h('div', {class:'nt75'}, ...[...r.name].map(c => h('i', {}, c))));
    F.scene.append(h('div', {class:'stc75'}, h('code', {}, `'${p}'`)), h('div', {class:'nms75'}, ...N));
    const toks = [...p], reG = new RegExp('^' + toks.map(c => c === '%' ? '(.*?)' : c === '_' ? '(.)' : '(' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')').join('') + '$');
    multi75(g, st, F, N, N.filter((x, i) => good.includes(R[i])), async ok => {
      for (const [i, x] of N.entries()){
        const m = R[i].name.match(reG);
        if (m){
          let at = 0;
          for (const [k, c] of toks.entries()){
            const len = m[k + 1].length;
            for (let j = at; j < at + len; j++) x.children[j].classList.add(c === '%' ? 'x' : c === '_' ? 'any75' : 'lit75');
            at += len;
          }
          x.append(h('span', {class:'mk'}, '✓')); K.pop(x);
        } else { x.append(h('span', {class:'mk r'}, '✗')); x.style.opacity = '.55'; }
        await K.wait(300);
      }
      F.note.innerHTML = 'В шаблоне LIKE <b>%</b> — любое количество любых символов (даже ноль), <b>_</b> — ровно один символ. Жёлтым — буквы шаблона, синей чертой — символы под <b>_</b>.';
      K.after(g, st, ok, 'Верно — трафарет совпал!', 'Подходящие имена отмечены зелёным.', done, 3000);
    });
    g.say('% — сколько угодно любых символов, _ — ровно один.');
  }
  /* ---------- агрегатные функции: калькулятор ---------- */
  function agg(done){
    const fn = K.pick(['COUNT(*)', 'MAX(age)', 'MIN(age)', 'SUM(age)', 'AVG(age)', 'MAX(age) - MIN(age)']);
    let R, C, sel, val, ages;
    for (let t = 0; t < 300; t++){
      R = gen75(6); C = Math.random() < .6 ? cond75(R, ['cmp', 'city', 'in']) : null;
      sel = C ? R.filter(C.f) : R;
      if (sel.length < 2 || (C && sel.length === R.length)) continue;
      ages = sel.map(r => r.age);
      const sum = ages.reduce((a, b) => a + b, 0);
      val = {'COUNT(*)':sel.length, 'MAX(age)':Math.max(...ages), 'MIN(age)':Math.min(...ages), 'SUM(age)':sum, 'AVG(age)':sum / ages.length, 'MAX(age) - MIN(age)':Math.max(...ages) - Math.min(...ages)}[fn];
      if (fn === 'AVG(age)' && !Number.isInteger(val * 2)) continue;
      if (fn === 'MAX(age) - MIN(age)' && val === 0) continue;
      break;
    }
    const all = R.map(r => r.age), sum = ages.reduce((a, b) => a + b, 0), fmt = v => String(v), n = sel.length;
    const cands = {'COUNT(*)':[R.length, n + 1, n - 1, sum], 'MAX(age)':[Math.min(...ages), Math.max(...all), n, sum], 'MIN(age)':[Math.max(...ages), Math.min(...all), n, sum],
      'SUM(age)':[sum + 1, sum - 1, all.reduce((a, b) => a + b, 0), n], 'AVG(age)':[sum, val + .5, val - .5, n], 'MAX(age) - MIN(age)':[Math.max(...ages), Math.min(...ages), val + 1, val - 1]}[fn];
    F.ask.textContent = 'Что выведет запрос?';
    const T = tbl(R), out = h('b', {}, '?'), sub = h('small', {}, '');
    const calc = h('div', {class:'calc75'}, h('span', {}, '🧮'), h('span', {class:'fn75'}, fn), out, sub);
    F.scene.append(sqlCode(`SELECT ${fn} FROM Students${C ? `\nWHERE ${C.sql}` : ''};`), T.el, calc);
    const box = choose(g, st, fill4(fmt(val), cands.filter(x => x > 0).map(fmt), () => K.rint(2, 90)), fmt(val), async ok => {
      if (C){ R.forEach((r, i) => { if (!C.f(r)) T.trs[i].classList.add('fall'); }); await K.wait(500); }
      let k = 0, s = 0, mx = -1e9, mn = 1e9;
      for (const [i, r] of R.entries()){
        if (C && !C.f(r)) continue;
        const td = T.trs[i].children[fn === 'COUNT(*)' ? 1 : 2];
        td.classList.add('key75');
        await chipFly(g.root, td, out, fn === 'COUNT(*)' ? '+1' : String(r.age), {ms:420});
        k++; s += r.age; mx = Math.max(mx, r.age); mn = Math.min(mn, r.age);
        out.textContent = {'COUNT(*)':k, 'MAX(age)':mx, 'MIN(age)':mn, 'SUM(age)':s, 'AVG(age)':s, 'MAX(age) - MIN(age)':mx}[fn];
        if (fn === 'MAX(age) - MIN(age)') sub.textContent = `MAX = ${mx}, MIN = ${mn}`;
        if (fn === 'AVG(age)') sub.textContent = `сумма ${s}, записей ${k}`;
      }
      if (fn === 'AVG(age)'){ await K.wait(300); sub.textContent = `${s} ÷ ${k} = ${fmt(val)}`; out.textContent = fmt(val); K.pop(out, 1.3); }
      if (fn === 'MAX(age) - MIN(age)'){ await K.wait(300); sub.textContent = `${mx} − ${mn} = ${val}`; out.textContent = val; K.pop(out, 1.3); }
      const what = {'COUNT(*)':'считает записи', 'MAX(age)':'находит наибольшее значение', 'MIN(age)':'находит наименьшее значение', 'SUM(age)':'складывает значения', 'AVG(age)':'считает среднее: сумма ÷ количество', 'MAX(age) - MIN(age)':'— разность наибольшего и наименьшего'}[fn];
      F.note.innerHTML = `<code>${fn}</code> ${what}${C ? ' — только по записям, которые прошли WHERE' : ''}.`;
      K.after(g, st, ok, `Верно, ${fmt(val)}!`, `Запрос выведет ${fmt(val)}.`, done, 2900);
    });
    F.area.append(box);
    g.say('Агрегатная функция сворачивает много записей в одно число.');
  }
  /* ---------- GROUP BY: корзины по городам ---------- */
  function group(done){
    let R, cities, cnt;
    for (let t = 0; t < 300; t++){
      R = gen75(6, {cities:K.sample(CT75, 3)}); cities = uniq(R.map(r => r.city)).sort((a, b) => a.localeCompare(b, 'ru'));
      cnt = Object.fromEntries(cities.map(c => [c, R.filter(r => r.city === c).length]));
      const v = Object.values(cnt);
      if (cities.length === 3 && v.includes(1) && Math.max(...v) >= 2) break;
    }
    const mx = Math.max(...Object.values(cnt)), having = Math.random() < .6 ? K.pick([1, 2].filter(x => x < mx)) : 0;
    const outC = cities.filter(c => !having || cnt[c] > having), line = cs => cs.map(c => `${c} ${cnt[c]}`).join(', ');
    let list, right;
    if (having){
      right = line(outC);
      list = shuffle(uniq([right, line(cities), line(cities.filter(c => cnt[c] <= having)), cities.filter(c => cnt[c] > having).map(c => `${c} ${cnt[c] - 1}`).join(', '), outC.join(', ')]).filter(Boolean).slice(0, 4));
      if (!list.includes(right)) list[0] = right;
      F.ask.textContent = 'Что выведет запрос?';
    } else {
      right = String(cities.length); list = fill4(right, [R.length, cities.length + 1, cities.length - 1, mx], () => K.rint(1, 6));
      F.ask.textContent = 'Сколько строк выведет запрос?';
    }
    const T = tbl(R), B = cities.map(c => h('div', {class:'bkt75'}, h('b', {}, c), h('div', {class:'in75'}), h('em', {}, '0')));
    F.scene.append(sqlCode(`SELECT city, COUNT(*) FROM Students\nGROUP BY city${having ? `\nHAVING COUNT(*) > ${having}` : ''};`), T.el, h('div', {class:'bks75'}, ...B));
    const box = choose(g, st, list, right, async ok => {
      for (const [i, r] of R.entries()){
        const b = B[cities.indexOf(r.city)], c = h('span', {class:'cc75', style:'visibility:hidden'}, r.name);
        b.children[1].append(c);
        await chipFly(g.root, T.trs[i].children[3], c, r.city, {ms:400, pop:false});
        c.style.visibility = ''; b.lastChild.textContent = +b.lastChild.textContent + 1; K.pop(b.lastChild, 1.4);
      }
      await K.wait(300);
      B.forEach((b, i) => { b.classList.add(outC.includes(cities[i]) ? 'on' : 'off'); if (!outC.includes(cities[i])) K.shake(b); });
      F.note.innerHTML = having
        ? `GROUP BY собрал ${cities.length} ${K.plural(cities.length, ['группу', 'группы', 'групп'])}, а HAVING ${qc75('COUNT(*) > ' + having)} оставил только: ${esc(right)}.`
        : `GROUP BY city собирает записи с одинаковым городом в одну группу: ${cities.length} ${K.plural(cities.length, ['группа', 'группы', 'групп'])} — ${cities.length} ${K.plural(cities.length, ['строка', 'строки', 'строк'])} результата.`;
      K.after(g, st, ok, 'Верно!', having ? 'Правильный ответ подсвечен зелёным.' : `Строк будет ${cities.length}.`, done, 3000);
    }, x => esc(x));
    if (having) box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('GROUP BY раскладывает записи по корзинам, COUNT(*) считает каждую корзину.');
  }
  /* ---------- LIMIT: ножницы после сортировки ---------- */
  function limit(done){
    const R = gen75(6, {uniqAge:true}), dir = K.pick(['DESC', 'ASC']), N = K.rint(2, 3);
    const sorted = R.slice().sort((a, b) => a.age - b.age); if (dir === 'DESC') sorted.reverse();
    const nm = rs => rs.map(r => r.name).join(', '), right = nm(sorted.slice(0, N));
    const list = shuffle(uniq([right, nm(sorted.slice(-N).reverse()), nm(R.slice(0, N)), nm(sorted.slice(0, N + 1)), nm(sorted.slice(1, N + 1))]).slice(0, 4));
    if (!list.includes(right)) list[0] = right;
    F.ask.textContent = 'Какие имена выведет запрос?';
    const T = tbl(R);
    F.scene.append(sqlCode(`SELECT name FROM Students\nORDER BY age ${dir}\nLIMIT ${N};`), T.el);
    const box = choose(g, st, list, right, async ok => {
      mark(T.th[2], dir === 'DESC' ? '↓ DESC' : '↑ ASC');
      flipRows(T, sorted.map(r => T.trs[R.indexOf(r)]));
      await K.wait(800);
      const last = T.trs[R.indexOf(sorted[N - 1])], cut = h('div', {class:'cut75', style:`top:${yIn75(T.el, last) + last.offsetHeight}px;left:${T.t.offsetLeft - 10}px;width:${T.t.offsetWidth + 20}px;right:auto`}, h('i', {}, '✂️'));
      T.el.append(cut);
      await K.wait(30); cut.firstChild.style.left = (T.t.offsetWidth - 4) + 'px';
      await K.wait(900);
      sorted.forEach((r, i) => T.trs[R.indexOf(r)].classList.add(i < N ? 'okr' : 'fall'));
      F.note.innerHTML = `Сначала ORDER BY сортирует ${dir === 'DESC' ? 'по убыванию' : 'по возрастанию'} возраста, потом <code>LIMIT ${N}</code> оставляет только первые ${N} ${K.plural(N, ['запись', 'записи', 'записей'])}.`;
      K.after(g, st, ok, 'Верно — ножницы отрезали лишнее!', 'Правильный ответ подсвечен зелёным.', done, 3000);
    }, x => esc(x));
    box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('LIMIT оставляет только первые записи после сортировки.');
  }
  /* ---------- части запроса: что за что отвечает ---------- */
  function parts(done){
    let R, C;
    for (let t = 0; t < 100; t++){ R = gen75(5, {uniqAge:true}); C = cond75(R, ['cmp', 'city']); const n = R.filter(C.f).length; if (n >= 2 && n < R.length) break; }
    const dir = K.pick(['ASC', 'DESC']);
    const P = [['SELECT name, age', 'какие поля'], ['FROM Students', 'откуда'], [`WHERE ${C.sql}`, 'условие'], [`ORDER BY age ${dir};`, 'сортировка']];
    const want = K.rint(0, 3), askW = ['какие поля вывести', 'из какой таблицы брать данные', 'условие отбора записей', 'сортировку результата'][want];
    F.ask.innerHTML = `Нажмите на часть запроса, которая задаёт <b>${askW}</b>.`;
    const E = P.map(([s, lb]) => h('span', {class:'pt75'}, h('code', {html:ENT.highlight(s, 'sql')}), h('small', {}, lb)));
    const T = tbl(R);
    F.scene.append(h('div', {class:'qp75'}, ...E), T.el);
    tapPick(g, st, E, E[want], async (ok, e) => {
      e.classList.add(ok ? 'ok' : 'no'); if (!ok){ K.shake(e); E[want].classList.add('ok'); }
      for (const x of E){ x.classList.add('on'); K.pop(x); await K.wait(200); }
      await K.wait(300);
      K.pop(T.el.firstChild, 1.04); await K.wait(350);
      R.forEach((r, i) => { if (!C.f(r)) T.trs[i].classList.add('fall'); });
      await K.wait(600);
      const sorted = R.filter(C.f).sort((a, b) => dir === 'DESC' ? b.age - a.age : a.age - b.age);
      flipRows(T, [...sorted, ...R.filter(r => !C.f(r))].map(r => T.trs[R.indexOf(r)]));
      await K.wait(750);
      dropCols75(T, [1, 2]);
      F.note.innerHTML = 'Порядок частей: <b>SELECT</b> (какие поля) → <b>FROM</b> (из какой таблицы) → <b>WHERE</b> (условие) → <b>ORDER BY</b> (сортировка).';
      K.after(g, st, ok, 'Верно!', `Это делает часть ${qc75(P[want][0].replace(/;$/, ''))}.`, done, 3000);
    });
    g.say('Каждая часть запроса отвечает за своё.');
  }
  /* ---------- какой запрос дал такой результат ---------- */
  function which(done){
    let R, Q;
    for (let t = 0; t < 300; t++){
      R = gen75(5);
      const cs = Array.from({length:12}, () => cond75(R, ['cmp', 'city', 'between', 'in', 'like', 'and', 'or'])).map(c => ({c, set:R.filter(c.f).map(r => r.id).join(',')}));
      const right = cs.find(x => { const k = x.set ? x.set.split(',').length : 0; return k >= 1 && k <= 3; });
      if (!right) continue;
      const others = [];
      for (const x of cs) if (x.set !== right.set && !others.some(o => o.set === x.set) && others.length < 3) others.push(x);
      if (others.length < 3) continue;
      Q = {right, list:shuffle([right, ...others])};
      break;
    }
    const sq = x => `SELECT name FROM Students WHERE ${x.c.sql};`, res = R.filter(Q.right.c.f);
    F.ask.textContent = 'Какой запрос выведет такой результат?';
    const T = tbl(R), O = dbTable('Результат', ['name'], res.map(r => [r.name]));
    const wrap = h('div', {class:'two75'}, T.el, O.el);
    F.scene.append(wrap);
    const strs = Q.list.map(sq);
    const box = choose(g, st, strs, sq(Q.right), async ok => {
      R.forEach((r, i) => T.trs[i].classList.add(Q.right.c.f(r) ? 'okr' : 'fall'));
      await K.wait(400);
      for (const [k, r] of res.entries()){ wire(wrap, T.trs[R.indexOf(r)].children[1], O.trs[k].children[0], {color:'#16a34a'}); await K.wait(300); }
      F.note.innerHTML = `Условию ${qc75(Q.right.c.sql)} подходят только: ${res.map(r => esc(r.name)).join(', ')}.`;
      K.after(g, st, ok, 'Верно — запрос найден!', 'Правильный запрос подсвечен зелёным.', done, 3000);
    }, qc75);
    box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('Проверьте каждое условие на таблице слева.');
  }
  g.start();
}});

})();
