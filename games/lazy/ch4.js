/* Раздел 4: игры по электронным таблицам — «Морской бой в таблице» (4-1), «Стилист ячеек» (4-2),
   «Умный ввод» (4-3), «Конструктор формул» (4-4), «Копировальный аппарат» (4-5), «Однорукий бандит функций» (4-6),
   «Раскрась таблицу» (4-7), «Фабрика диаграмм» (4-8). Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;
const COLS = 'ABCDEFGHIJ';

/* ---------- общее для всех игр раздела: мини-таблица в стиле Excel ---------- */
K.css('kg-x-css', `
.kg-x .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px}
.kg-x .ask code,.kg-x .fbar code{font:700 .95em "JetBrains Mono",ui-monospace,monospace}
.kg-x .xs{width:100%;max-width:520px;margin:0 auto;border-collapse:separate;border-spacing:0;table-layout:fixed;font:14px "Golos Text",sans-serif;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden;user-select:none;-webkit-user-select:none}
.kg-x .xs th{background:var(--soft);color:var(--mut);font-weight:600;font-size:12.5px;padding:4px 0;border-right:1px solid var(--line);border-bottom:1px solid var(--line)}
.kg-x .xs th.cor{width:30px}
.kg-x .xs th.on{background:#bbf7d0;color:#14532d}
.kg-x .xs td{height:36px;padding:0 6px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:clip;position:relative;transition:background .25s}
.kg-x .xs tr > :last-child{border-right:0}
.kg-x .xs tr:last-child > *{border-bottom:0}
.kg-x .xs td.l{text-align:left}
.kg-x .xs td.c{text-align:center}
.kg-x .xs td.act{outline:3px solid #16a34a;outline-offset:-3px}
.kg-x .xs td.sel{background:rgba(22,163,74,.16)}
.kg-x .xs td.hl{background:#fef3c7}
.kg-x .xs td.okc{background:#dcfce7}
.kg-x .xs td.badc{background:#fee2e2}
[data-theme=dark] .kg-x .xs td.hl{background:#713f12}
[data-theme=dark] .kg-x .xs td.okc{background:#14532d}
[data-theme=dark] .kg-x .xs td.badc{background:#7f1d1d}
.kg-x .fbar{display:flex;align-items:center;max-width:520px;margin:0 auto 8px;border:1px solid var(--line);border-radius:10px;background:var(--card);overflow:hidden;font:15px "JetBrains Mono",ui-monospace,monospace}
.kg-x .fbar .nm{padding:7px 10px;min-width:54px;text-align:center;border-right:1px solid var(--line);color:var(--mut);font-weight:700}
.kg-x .fbar .fx{padding:7px 8px;color:#16a34a;font-style:italic;font-weight:700;border-right:1px solid var(--line)}
.kg-x .fbar .ct{padding:7px 10px;flex:1;min-height:20px;white-space:nowrap;overflow:hidden}
.kg-x .fbar .ct .cur{display:inline-block;width:2px;height:1.1em;background:var(--ink);vertical-align:-2px;animation:kgx-blink 1s steps(1) infinite}
.kg-x .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:600px;margin:12px auto 0}
.kg-x .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-x .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px}
.kg-x .xn b{color:var(--ink)}
@keyframes kgx-blink{50%{opacity:0}}
@container (max-width:520px){
  .kg-x .xs td{height:32px;padding:0 3px;font-size:13px}
  .kg-x .xs th.cor{width:22px}
  .kg-x .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-x .kg-opt{padding:10px 6px;min-width:0}
  .kg-x .fbar{font-size:13.5px}
}
`);
function xsheet(nc, nr, cls = ''){
  const t = h('table', {class:'xs ' + cls});
  const heads = {};
  const hr = h('tr', {}, h('th', {class:'cor'}));
  for (const c of COLS.slice(0, nc)){ heads[c] = h('th', {}, c); hr.append(heads[c]); }
  t.append(hr);
  const cells = {};
  for (let r = 1; r <= nr; r++){
    const rh = h('th', {}, String(r)); heads[r] = rh;
    const tr = h('tr', {}, rh);
    for (const c of COLS.slice(0, nc)){ const td = h('td', {'data-a':c + r}); cells[c + r] = td; tr.append(td); }
    t.append(tr);
  }
  return {el:t, cells, heads, td:a => cells[a]};
}
const addr = (c, r) => COLS[c] + r;
const parseA = a => [COLS.indexOf(a[0]), +a.slice(1)];
const rangeCells = (a, b) => { const [c1, r1] = parseA(a), [c2, r2] = parseA(b), out = []; for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) out.push(addr(c, r)); return out; };
const numTxt = v => typeof v === 'boolean' ? (v ? 'ИСТИНА' : 'ЛОЖЬ') : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6).replace('.', ',') : String(v);
/* мини-вычислитель формул Excel: числа, ссылки, строки, + - * / ^ % &, сравнения, скобки */
function xeval(src, V){
  const s = String(src).replace(/^=/, ''), T = [];
  for (let i = 0; i < s.length;){
    const rest = s.slice(i), c = s[i];
    let m;
    if (c === ' '){ i++; continue; }
    if ((m = /^\d+(?:,\d+)?/.exec(rest))){ T.push({t:'n', v:parseFloat(m[0].replace(',', '.'))}); i += m[0].length; continue; }
    if ((m = /^[A-J]\d+/.exec(rest))){ T.push({t:'r', v:m[0]}); i += m[0].length; continue; }
    if (c === '"'){ const j = s.indexOf('"', i + 1); if (j < 0) throw new Error('syntax'); T.push({t:'s', v:s.slice(i + 1, j)}); i = j + 1; continue; }
    if ((m = /^(<>|<=|>=)/.exec(rest))){ T.push({t:'o', v:m[0]}); i += 2; continue; }
    if ('+-*/^%&=<>()'.includes(c)){ T.push({t:'o', v:c}); i++; continue; }
    if (/^[А-ЯA-Zа-яa-z]/.test(c)) throw new Error('#ИМЯ?');
    throw new Error('syntax');
  }
  let p = 0;
  const eat = v => { if (T[p] && T[p].t === 'o' && T[p].v === v){ p++; return true; } return false; };
  const num = x => { if (typeof x === 'number') return x; if (typeof x === 'boolean') return +x; if (x === '' || x == null) return 0; const n = Number(String(x).replace(',', '.')); if (Number.isNaN(n)) throw new Error('#ЗНАЧ!'); return n; };
  const atom = () => {
    const t = T[p++]; if (!t) throw new Error('syntax');
    if (t.t === 'n' || t.t === 's') return t.v;
    if (t.t === 'r') return V[t.v] == null ? 0 : V[t.v];
    if (t.v === '('){ const v = cmp(); if (!eat(')')) throw new Error('syntax'); return v; }
    throw new Error('syntax');
  };
  const un = () => eat('-') ? -num(un()) : eat('+') ? num(un()) : atom();
  const pct = () => { let a = un(); while (eat('%')) a = num(a) / 100; return a; };
  const pow = () => { let a = pct(); while (eat('^')) a = num(a) ** num(pct()); return a; };
  const mul = () => { let a = pow(); for (;;){ if (eat('*')) a = num(a) * num(pow()); else if (eat('/')){ const b = num(pow()); if (b === 0) throw new Error('#ДЕЛ/0!'); a = num(a) / b; } else return a; } };
  const add = () => { let a = mul(); for (;;){ if (eat('+')) a = num(a) + num(mul()); else if (eat('-')) a = num(a) - num(mul()); else return a; } };
  const cat = () => { let a = add(); while (eat('&')) a = numTxt(a) + numTxt(add()); return a; };
  const cmp = () => {
    let a = cat();
    for (;;){
      const o = T[p];
      if (!(o && o.t === 'o' && ['=', '<>', '<', '>', '<=', '>='].includes(o.v))) return a;
      p++; const b = cat();
      a = {'=':a === b, '<>':a !== b, '<':a < b, '>':a > b, '<=':a <= b, '>=':a >= b}[o.v];
    }
  };
  const r = cmp();
  if (p < T.length) throw new Error('syntax');
  return r;
}
ENT.xeval = xeval;
const after = (g, st, ok, okMsg, badMsg, done, wait = 1700) => {
  if (ok){ g.ok(okMsg); K.wait(wait).then(() => { st.busy = false; done(); }); }
  else { g.bad(badMsg); st.go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { st.busy = false; done(); }}, 'Дальше →')); }
};
/* кнопки-варианты с подсветкой правильного */
function choose(g, st, list, right, onDone, fmt = x => x){
  const box = K.opts(list.map(fmt), async (i, b) => {
    if (st.busy) return; st.busy = true; g.clock();
    [...box.children].forEach(c => { c.disabled = true; });
    const ok = list[i] === right;
    b.classList.add(ok ? 'ok' : 'bad');
    if (!ok){ box.children[list.indexOf(right)].classList.add('ok'); K.shake(b); }
    onDone(ok, b);
  });
  return box;
}

/* ===================== 4-1 Морской бой в таблице ===================== */
K.css('kg-cells-css', `
.kg-cells .xs td{text-align:center;cursor:crosshair;font-size:20px;background:linear-gradient(#eff6ff,#dbeafe)}
[data-theme=dark] .kg-cells .xs td{background:linear-gradient(#172554,#1e3a8a)}
.kg-cells .xs td:hover{box-shadow:inset 0 0 0 2px #60a5fa}
.kg-cells .xs td.hit{background:#fee2e2}
.kg-cells .xs td.miss{background:#e0f2fe}
.kg-cells .xs td.sel{background:rgba(22,163,74,.3)}
.kg-cells .xs td.tgt{box-shadow:inset 0 0 0 3px #f59e0b}
.kg-cells .xs td .n{font:700 12px "Golos Text",sans-serif;color:#166534}
.kg-cells .score{text-align:center;font-size:14px;color:var(--mut);margin-bottom:6px}
`);
ENT.game('cells', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-cells', total:8, doneLabel:'Готово', start:build});
  const st = {};
  let ask, board, note, sh, ships, hits, score;
  const NC = 8, NR = 8;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'}); board = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    score = h('div', {class:'score'});
    g.stage.append(ask, score, board, note, st.go);
    /* три корабля, спрятанных в ячейках */
    ships = new Set(); hits = 0;
    for (let n = 0; n < 3; n++){
      for (let t = 0; t < 50; t++){
        const len = K.rint(2, 3), hor = Math.random() < .5, c = K.rint(0, NC - (hor ? len : 1)), r = K.rint(1, NR - (hor ? 0 : len - 1));
        const cs = [...Array(len)].map((_, i) => hor ? addr(c + i, r) : addr(c, r + i));
        if (cs.some(a => ships.has(a))) continue;
        cs.forEach(a => ships.add(a)); break;
      }
    }
    sh = xsheet(NC, NR);
    board.append(sh.el);
    drawScore();
    const plan = ['shoot', 'name', 'range', 'shoot', 'count', 'name', 'range', 'shoot'];
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= plan.length) return reveal(); clear(); ({shoot, name, range, count})[plan[k++]](next); };
    next();
  }
  /* в конце раунда всплывают все корабли */
  async function reveal(){
    clear();
    ask.textContent = 'Где же прятались корабли?';
    for (const a of ships){
      const td = sh.td(a);
      if (td.dataset.keep === '1') continue;
      td.textContent = '🚢'; td.classList.add('miss');
      K.anim(td, [{transform:'translateY(14px)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.5,.6,1)'});
      await K.wait(90);
    }
    await K.wait(1400);
    if (g.alive()) g.finish({say:'Адрес ячейки — буква столбца и номер строки: C5. Диапазон B2:D4 — прямоугольник, в нём столбцов × строк ячеек.'});
  }
  const drawScore = () => { score.textContent = `Попаданий по кораблям: ${hits} 🎯`; };
  const clear = () => { Object.values(sh.cells).forEach(td => { td.classList.remove('sel', 'tgt', 'act'); td.onclick = null; if (td.dataset.keep !== '1') td.textContent = ''; }); Object.values(sh.heads).forEach(x => x.classList.remove('on')); note.innerHTML = ''; st.go.replaceChildren(); };
  const pickCell = (ship = false) => {
    const left = [...ships].filter(a => sh.td(a).dataset.keep !== '1');
    if (ship && left.length) return K.pick(left);
    for (;;){ const a = addr(K.rint(0, NC - 1), K.rint(1, NR)); if (sh.td(a).dataset.keep !== '1' && (!ship || !ships.has(a))) return a; }
  };
  const heads = (a, on = true) => { const [c, r] = parseA(a); sh.heads[COLS[c]].classList.toggle('on', on); sh.heads[r].classList.toggle('on', on); };
  function shoot(done){
    st.busy = false;
    const a = pickCell(Math.random() < .7);
    ask.innerHTML = `Огонь по ячейке <code>${a}</code>!`;
    g.say('Найдите столбец по букве сверху и строку по номеру слева.');
    Object.values(sh.cells).forEach(td => { td.onclick = async () => {
      if (st.busy) return; st.busy = true; g.clock();
      const me = td.dataset.a, ok = me === a, T = sh.td(a);
      heads(a);
      if (!ok){ td.classList.add('tgt'); T.classList.add('act'); K.shake(td); }
      const ship = ships.has(a);
      T.dataset.keep = '1';
      T.classList.add(ship ? 'hit' : 'miss');
      T.textContent = ship ? '💥' : '💦';
      K.anim(T, [{transform:'scale(1.6)', opacity:0}, {transform:'scale(1)', opacity:1}], {duration:380, easing:'cubic-bezier(.3,1.5,.6,1)'});
      if (ship){ hits++; drawScore(); K.burst(T, 12, ['#ef4444', '#f97316', '#facc15']); } else K.burst(T, 6, ['#38bdf8', '#7dd3fc', '#bae6fd']);
      after(g, st, ok, `${a}: ${ship ? 'попадание!' : 'мимо, вода.'}`, `Вы нажали ${me}, а нужна ${a}: столбец ${a[0]}, строка ${a.slice(1)}.`, done);
    }; });
  }
  function name(done){
    st.busy = false;
    const a = pickCell(), [c, r] = parseA(a);
    const T = sh.td(a);
    T.textContent = K.pick(['🐙', '🐠', '🦀', '🐬', '🧜']);
    K.anim(T, [{transform:'translateY(10px)', opacity:0}, {transform:'none', opacity:1}], {duration:500, easing:'cubic-bezier(.3,1.5,.6,1)'});
    T.classList.add('act');
    ask.textContent = 'Какой адрес у ячейки с морским жителем?';
    const wrongs = [a.slice(1) + a[0], addr(c, r === NR ? r - 1 : r + 1), addr(c === NC - 1 ? c - 1 : c + 1, r)];
    const list = shuffle([a, ...wrongs]);
    const box = choose(g, st, list, a, ok => { heads(a); after(g, st, ok, `${a}: столбец ${a[0]}, строка ${a.slice(1)}.`, `Это ${a}. Сначала буква столбца, потом номер строки.`, () => { box.remove(); done(); }); });
    st.go.before(box);
    g.say('Сначала буква столбца, потом номер строки.');
  }
  function range(done){
    st.busy = false;
    let c1, r1, c2, r2;
    do { c1 = K.rint(0, NC - 2); r1 = K.rint(1, NR - 1); c2 = K.rint(c1, Math.min(NC - 1, c1 + 3)); r2 = K.rint(r1, Math.min(NR, r1 + 4)); } while (c1 === c2 && r1 === r2);
    const A = addr(c1, r1), B = addr(c2, r2), want = rangeCells(A, B);
    ask.innerHTML = `Выделите диапазон <code>${A}:${B}</code>`;
    g.say('Нажмите на первую ячейку диапазона, потом на последнюю — по диагонали.');
    let first = null;
    Object.values(sh.cells).forEach(td => { td.onclick = async () => {
      if (st.busy) return; g.clock();
      if (!first){ first = td.dataset.a; td.classList.add('sel'); return; }
      st.busy = true;
      const got = rangeCells(first, td.dataset.a);
      const ok = got.length === want.length && got.every(x => want.includes(x));
      Object.values(sh.cells).forEach(x => x.classList.remove('sel'));
      /* выделение растекается от угла */
      for (const x of (ok ? want : got)){ sh.td(x).classList.add('sel'); await K.wait(25); }
      if (!ok){ await K.wait(300); Object.values(sh.cells).forEach(x => x.classList.remove('sel')); for (const x of want){ sh.td(x).classList.add('sel'); } }
      const nc = c2 - c1 + 1, nr = r2 - r1 + 1;
      note.innerHTML = `${A}:${B}: столбцов ${nc}, строк ${nr} → <b>${nc} × ${nr} = ${nc * nr}</b> ${K.plural(nc * nr, ['ячейка', 'ячейки', 'ячеек'])}`;
      after(g, st, ok, `Диапазон ${A}:${B} выделен.`, `Диапазон ${A}:${B} — прямоугольник от ${A} до ${B}.`, done);
    }; });
  }
  function count(done){
    st.busy = false;
    let c1, r1, c2, r2;
    do { c1 = K.rint(0, NC - 2); r1 = K.rint(1, NR - 2); c2 = K.rint(c1 + 1, Math.min(NC - 1, c1 + 4)); r2 = K.rint(r1 + 1, Math.min(NR, r1 + 5)); } while ((c2 - c1 + 1) === (r2 - r1 + 1));
    const A = addr(c1, r1), B = addr(c2, r2), nc = c2 - c1 + 1, nr = r2 - r1 + 1, n = nc * nr;
    ask.innerHTML = `Сколько ячеек в диапазоне <code>${A}:${B}</code>?`;
    (async () => { for (const x of rangeCells(A, B)){ if (!g.alive()) return; sh.td(x).classList.add('sel'); await K.wait(30); } })();
    const list = shuffle([n, nc + nr, n + nc, Math.abs(c2 - c1) * Math.abs(r2 - r1)].filter((x, i, a) => a.indexOf(x) === i && x > 0).concat([n + 1, n - 1]).filter((x, i, a) => a.indexOf(x) === i).slice(0, 4));
    if (!list.includes(n)) list[0] = n;
    const box = choose(g, st, shuffle(list), n, async ok => {
      /* номера ячеек по очереди */
      let i = 0;
      for (const x of rangeCells(A, B)){ const td = sh.td(x); if (td.dataset.keep === '1') { i++; continue; } td.innerHTML = `<span class="n">${++i}</span>`; await K.wait(35); }
      note.innerHTML = `Столбцов ${nc}, строк ${nr}: <b>${nc} × ${nr} = ${n}</b>`;
      after(g, st, ok, `${n} ${K.plural(n, ['ячейка', 'ячейки', 'ячеек'])}.`, `В диапазоне ${n} ${K.plural(n, ['ячейка', 'ячейки', 'ячеек'])}.`, () => { box.remove(); done(); });
    });
    st.go.before(box);
    g.say('Ячеек = число столбцов × число строк.');
  }
  g.start();
}});

/* ===================== 4-2 Стилист ячеек ===================== */
K.css('kg-cst-css', `
.kg-cst .want{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 10px;font-size:14px;color:var(--mut)}
.kg-cst .board{position:relative;max-width:420px;margin:0 auto}
.kg-cst .xs{max-width:420px}
.kg-cst .xs.one{width:auto;max-width:none;display:inline-table;margin:0}
.kg-cst .xs.one td{width:150px;max-width:150px}
.kg-cst .xs td{height:44px;transition:background .5s,box-shadow .5s,color .4s}
.kg-cst .xs td .v{display:inline-block;transition:transform .55s cubic-bezier(.3,1.3,.6,1),color .4s,font-size .4s}
.kg-cst .xs td.wrap{white-space:normal;line-height:1.15;padding-top:4px;padding-bottom:4px}
.kg-cst .xs td.rot{height:92px}
.kg-cst .xs td.rot .v{transform:rotate(-90deg)}
.kg-cst .xs td.bd{box-shadow:inset 0 0 0 3px #111827}
[data-theme=dark] .kg-cst .xs td.bd{box-shadow:inset 0 0 0 3px #e5e7eb}
.kg-cst .xs td.bdb{box-shadow:inset 0 0 0 3px #2563eb}
.kg-cst .xs td.fy{background:#fde047;color:#111}
.kg-cst .xs td.fp{background:repeating-linear-gradient(45deg,#bae6fd 0 6px,#e0f2fe 6px 12px);color:#111}
.kg-cst .xs td.lock{background:var(--soft)}
.kg-cst .xs td.lock::after{content:'🔒';position:absolute;right:3px;top:2px;font-size:12px}
.kg-cst .xs td.st{background:#fde047;color:#dc2626;font-weight:800}
.kg-cst .xs td.spill{overflow:visible}
.kg-cst .dlg{max-width:560px;margin:12px auto 0;border:1px solid var(--line);border-radius:12px;background:var(--card);box-shadow:0 10px 30px rgba(15,23,42,.1);overflow:hidden}
.kg-cst .dlg .tl{display:flex;justify-content:space-between;align-items:center;padding:6px 12px;background:var(--soft);font-weight:700;font-size:13.5px}
.kg-cst .dlg .tl i{font-style:normal;color:var(--mut)}
.kg-cst .dtabs{display:flex;border-bottom:1px solid var(--line)}
.kg-cst .dtab{flex:1 1 auto;appearance:none;border:0;border-right:1px solid var(--line);background:none;padding:11px 6px;font:600 13.5px "Golos Text",sans-serif;color:var(--ink);cursor:pointer;touch-action:manipulation;transition:background .2s}
.kg-cst .dtab:last-child{border-right:0}
.kg-cst .dtab:hover{background:var(--soft)}
.kg-cst .dtab:disabled{cursor:default}
.kg-cst .dtab.on{background:#dcfce7;box-shadow:inset 0 -3px 0 #16a34a;color:#14532d}
.kg-cst .dtab.bad{background:var(--badbg)}
.kg-cst .dbody{min-height:48px;padding:10px 14px;font-size:14.5px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.kg-cst .okb{border:1px solid var(--line);border-radius:8px;padding:5px 16px;font-weight:700;background:var(--soft);transition:background .2s,color .2s}
.kg-cst .okb.press{background:#16a34a;color:#fff;border-color:#16a34a}
.kg-cst .keys{display:flex;justify-content:center;align-items:center;gap:8px;margin:6px 0 0;min-height:52px;font-weight:700}
.kg-cst kbd{display:inline-block;min-width:46px;padding:8px 12px;border:1px solid var(--line);border-bottom-width:5px;border-radius:9px;background:var(--card);font:700 16px "Golos Text",sans-serif;text-align:center;color:var(--ink)}
.kg-cst .brush{position:absolute;left:0;top:0;font-size:28px;pointer-events:none;z-index:3;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}
@container (max-width:520px){
  .kg-cst .dtabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .kg-cst .dtab{padding:11px 0;font-size:12px}
  .kg-cst .dtab:nth-child(3n){border-right:0}
  .kg-cst .dtab:nth-child(-n+3){border-bottom:1px solid var(--line)}
  .kg-cst .xs td{height:40px}
  .kg-cst .xs.one td{width:120px;max-width:120px}
}
`);
const STY_TABS = ['Число', 'Выравнивание', 'Шрифт', 'Граница', 'Заливка', 'Защита'];
const TAB_INFO = {'Число':'числовые форматы: процентный, денежный, дата, дробный…', 'Выравнивание':'положение текста, поворот, перенос, объединение', 'Шрифт':'шрифт, размер, начертание и цвет букв', 'Граница':'линии рамки: тип, толщина, цвет', 'Заливка':'цвет и узор фона ячейки', 'Защита':'запрет изменений и скрытие формул'};
const STY = [
  {tab:'Число', v:'0,25', req:'Покажите 0,25 в процентах', pick:'Числовой формат: <b>Процентный</b>', fx:{text:'25%'}},
  {tab:'Число', v:'124576', req:'Покажите сумму в тенге, с пробелами между разрядами', pick:'Числовой формат: <b>Денежный, ₸</b>', fx:{text:'124 576 ₸'}},
  {tab:'Число', v:'0,75', req:'Покажите 0,75 обыкновенной дробью', pick:'Числовой формат: <b>Дробный</b>', fx:{text:'3/4'}},
  {tab:'Число', v:'7', req:'Покажите число с двумя знаками после запятой', pick:'Числовой формат: <b>Числовой, 2 знака</b>', fx:{text:'7,00'}},
  {tab:'Число', v:'44791', req:'Число 44791 — это дата. Покажите его как дату', pick:'Числовой формат: <b>Дата</b>', fx:{text:'18.08.2022'}},
  {tab:'Выравнивание', v:'Итог', l:1, req:'Поставьте текст по центру ячейки', pick:'По горизонтали: <b>по центру</b>', fx:{align:1}},
  {tab:'Выравнивание', v:'Имя', l:1, req:'Поверните текст на 90° — пусть читается снизу вверх', pick:'Ориентация: <b>90°</b>', fx:{rot:1}},
  {tab:'Выравнивание', v:'Длинное название товара', l:1, req:'Перенесите длинный текст на несколько строк внутри ячейки', pick:'☑ <b>Переносить по словам</b>', fx:{wrap:1}},
  {tab:'Шрифт', v:'Итог', l:1, req:'Сделайте текст полужирным', pick:'Начертание: <b>полужирный</b>', fx:{css:'font-weight:800'}},
  {tab:'Шрифт', v:'Долг', l:1, req:'Сделайте буквы красными', pick:'Цвет: <b style="color:#dc2626">красный</b>', fx:{css:'color:#dc2626'}},
  {tab:'Шрифт', v:'Отчёт', l:1, req:'Увеличьте размер шрифта', pick:'Размер: <b>18</b>', fx:{css:'font-size:19px'}},
  {tab:'Шрифт', v:'Примечание', l:1, req:'Сделайте текст курсивом', pick:'Начертание: <b><i>курсив</i></b>', fx:{css:'font-style:italic'}},
  {tab:'Граница', v:'Итого', l:1, req:'Обведите ячейку толстой рамкой', pick:'Линия: <b>толстая</b>, внешние границы', fx:{cls:'bd'}},
  {tab:'Граница', v:'500', req:'Сделайте вокруг ячейки синюю рамку', pick:'Цвет линии: <b style="color:#2563eb">синий</b>', fx:{cls:'bdb'}},
  {tab:'Заливка', v:'Важно', l:1, req:'Залейте ячейку жёлтым цветом', pick:'Цвет фона: <b>жёлтый</b>', fx:{cls:'fy'}},
  {tab:'Заливка', v:'План', l:1, req:'Залейте фон ячейки узором в полоску', pick:'Узор: <b>полоски</b>', fx:{cls:'fp'}},
  {tab:'Защита', v:'1200', req:'Запретите изменять ячейку с ценой (когда лист защищён)', pick:'☑ <b>Защищаемая ячейка</b>', fx:{cls:'lock'}},
  {tab:'Защита', v:'85', req:'Сделайте так, чтобы ученики не могли стереть оценку (когда лист защищён)', pick:'☑ <b>Защищаемая ячейка</b>', fx:{cls:'lock'}},
];
/* оформить ячейку; instant — без анимации (для образца) */
async function styleCell(td, fx, instant){
  const v = td.querySelector('.v');
  if (fx.text){
    if (instant) v.textContent = fx.text;
    else { await K.anim(v, [{transform:'none'}, {transform:'rotateX(90deg)'}], 170); v.textContent = fx.text; await K.anim(v, [{transform:'rotateX(-90deg)'}, {transform:'none'}], 230); }
  }
  if (fx.align){
    const a = v.getBoundingClientRect().left;
    td.classList.remove('l'); td.classList.add('c');
    if (!instant){ const b = v.getBoundingClientRect().left; K.anim(v, [{transform:`translateX(${a - b}px)`}, {transform:'none'}], {duration:650, easing:'cubic-bezier(.3,1.3,.6,1)'}); }
  }
  if (fx.rot){ td.classList.remove('l'); td.classList.add('c', 'rot'); }
  if (fx.wrap){ td.classList.add('wrap'); if (!instant) K.pop(v, 1.06); }
  if (fx.css){ v.style.cssText += ';' + fx.css; if (!instant) K.pop(v, 1.25); }
  if (fx.cls){ td.classList.add(fx.cls); if (!instant) K.pop(v, 1.15); }
}
function fmtDialog(onPick){
  const tabs = h('div', {class:'dtabs'}), body = h('div', {class:'dbody'});
  STY_TABS.forEach(name => tabs.append(h('button', {class:'dtab', type:'button', onclick:e => onPick && onPick(name, e.currentTarget)}, name)));
  const box = h('div', {class:'dlg'}, h('div', {class:'tl'}, h('span', {}, 'Формат ячеек'), h('i', {}, '✕')), tabs, body);
  return {box, tabs, body};
}
ENT.game('cellstyle', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-cst', total:8, start:build});
  const st = {};
  let ask, want, board, dlg, area, note;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'}); want = h('div', {class:'want'}); board = h('div', {class:'board'}); dlg = h('div'); area = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    g.stage.append(ask, want, board, dlg, area, note, st.go);
    const tabs = shuffle(STY_TABS).slice(0, 5).map(t => K.pick(STY.filter(x => x.tab === t)));
    const tools = K.sample(['hash', 'merge', 'brush', 'ctrl1'], 3);
    const plan = [tabs[0], tabs[1], tools[0], tabs[2], tabs[3], tools[1], tabs[4], tools[2]];
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'Окно «Формат ячеек» (Ctrl + 1): Число, Выравнивание, Шрифт, Граница, Заливка, Защита.'});
      st.busy = false; [ask, want, board, dlg, area, note, st.go].forEach(x => x.replaceChildren());
      const t = plan[k++];
      typeof t === 'string' ? TOOL[t](next) : tab(t, next);
    };
    next();
  }
  const cellV = (td, v, l) => { td.innerHTML = `<span class="v">${esc(v)}</span>`; td.classList.toggle('l', !!l); return td; };
  function tab(t, done){
    ask.textContent = t.req;
    const s = xsheet(3, 3); board.append(s.el);
    const td = cellV(s.td('B2'), t.v, t.l); td.classList.add('act');
    const one = h('table', {class:'xs one'}, h('tr', {}, cellV(h('td'), t.v, t.l)));
    want.append(h('span', {}, 'Надо так:'), one);
    styleCell(one.querySelector('td'), t.fx, true);
    const D = fmtDialog(pick);
    D.body.append(h('span', {class:'muted'}, 'Выберите вкладку.'));
    dlg.append(D.box);
    K.anim(D.box, [{transform:'scale(.94)', opacity:0}, {transform:'none', opacity:1}], {duration:260, easing:'ease-out'});
    g.say('Окно «Формат ячеек» уже открыто. На какой вкладке это настраивается?');
    async function pick(name, b){
      if (st.busy) return; st.busy = true; g.clock();
      const ok = name === t.tab, right = [...D.tabs.children].find(x => x.textContent === t.tab);
      [...D.tabs.children].forEach(x => { x.disabled = true; });
      if (!ok){ b.classList.add('bad'); K.shake(b); note.innerHTML = `«${name}» — это ${TAB_INFO[name]}. Нужна вкладка <b>«${t.tab}»</b>.`; }
      right.classList.add('on');
      const okb = h('span', {class:'okb'}, 'ОК');
      D.body.replaceChildren(h('span', {html:t.pick}), okb);
      K.appear(D.body.firstChild);
      await K.wait(700);
      okb.classList.add('press'); K.pop(okb, 1.15);
      await K.wait(260);
      K.anim(D.box, [{opacity:1}, {opacity:.45}], {duration:250, fill:'forwards'});
      await styleCell(td, t.fx);
      K.burst(td, 10);
      after(g, st, ok, `Вкладка «${t.tab}».`, `Это вкладка «${t.tab}».`, done, 1500);
    }
  }
  const TOOL = {
    hash(done){
      ask.innerHTML = 'В ячейке <code>B2</code> вместо числа видно <code>#####</code>. Что сделать?';
      const s = xsheet(3, 3), colB = h('col', {style:'width:58px'});
      s.el.prepend(h('colgroup', {}, h('col', {style:'width:30px'}), h('col'), colB, h('col')));
      board.append(s.el);
      cellV(s.td('A2'), 'Выручка', 1); const td = cellV(s.td('B2'), '#####'); td.classList.add('act');
      const R = 'Расширить столбец';
      const box = choose(g, st, shuffle([R, 'Удалить число', 'Сделать шрифт жирным', 'Залить ячейку цветом']), R, async ok => {
        s.heads.B.classList.add('on');
        const w0 = 58, w1 = Math.min(150, board.clientWidth * .45), t0 = performance.now();
        await new Promise(res => { const f = now => { const k = Math.min(1, (now - t0) / (K.calm() ? 1 : 700)); colB.style.width = (w0 + (w1 - w0) * (1 - (1 - k) ** 3)) + 'px'; k < 1 && g.alive() ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
        td.querySelector('.v').textContent = '1 234 567'; K.pop(td.querySelector('.v'), 1.2); K.burst(td, 8);
        note.innerHTML = '##### значит: <b>число не помещается</b> в ширину столбца. Потяните правую границу заголовка столбца или щёлкните по ней дважды.';
        after(g, st, ok, 'Столбец стал шире — число видно.', 'Нужно расширить столбец.', done, 2200);
      });
      area.append(box);
    },
    merge(done){
      ask.textContent = 'Как поставить заголовок «Отчёт за май» по центру над столбцами A, B и C?';
      const s = xsheet(3, 3); board.append(s.el);
      const a1 = cellV(s.td('A1'), 'Отчёт за май', 1); a1.classList.add('spill'); a1.querySelector('.v').style.fontWeight = '800';
      [['A2', 'Мяч', 1], ['B2', '1500'], ['C2', '3'], ['A3', 'Кегли', 1], ['B3', '900'], ['C3', '2']].forEach(([a, v, l]) => cellV(s.td(a), v, l));
      const R = 'Объединить и поместить в центре';
      const box = choose(g, st, shuffle([R, 'Перенос текста', 'Формат по образцу', 'Автосумма']), R, async ok => {
        const v = a1.querySelector('.v'), x0 = v.getBoundingClientRect().left;
        s.td('B1').remove(); s.td('C1').remove(); a1.colSpan = 3; a1.classList.remove('l', 'spill'); a1.classList.add('c', 'okc');
        const x1 = v.getBoundingClientRect().left;
        await K.anim(v, [{transform:`translateX(${x0 - x1}px)`}, {transform:'none'}], {duration:750, easing:'cubic-bezier(.3,1.3,.6,1)'});
        K.burst(a1, 10);
        note.innerHTML = '«Объединить и поместить в центре» превращает A1:C1 в одну большую ячейку — удобно для заголовков.';
        after(g, st, ok, 'Ячейки A1:C1 объединены.', 'Нужно «Объединить и поместить в центре».', done, 2200);
      });
      area.append(box);
    },
    brush(done){
      ask.innerHTML = 'Как быстро скопировать оформление ячейки <code>A1</code> на <code>B1:D1</code>?';
      const s = xsheet(4, 2); board.append(s.el);
      ['Итог', '120', '95', '140'].forEach((v, i) => cellV(s.td(COLS[i] + 1), v, i === 0));
      ['Март', '30', '25', '41'].forEach((v, i) => cellV(s.td(COLS[i] + 2), v, i === 0));
      s.td('A1').classList.add('st');
      const R = '🖌 Формат по образцу';
      const box = choose(g, st, shuffle([R, '✂️ Вырезать', 'Σ Автосумма', '↕ Сортировка']), R, async ok => {
        const br = h('span', {class:'brush'}, '🖌'); board.append(br);
        const B = board.getBoundingClientRect();
        const at = a => { const r = s.td(a).getBoundingClientRect(); return `translate(${r.left - B.left + r.width / 2 - 10}px, ${r.top - B.top - 6}px)`; };
        br.style.transform = at('A1');
        for (const a of ['B1', 'C1', 'D1']){
          await K.anim(br, [{transform:br.style.transform}, {transform:at(a)}], {duration:380, easing:'ease-in-out'});
          br.style.transform = at(a); s.td(a).classList.add('st'); K.pop(s.td(a).querySelector('.v'), 1.2);
        }
        await K.anim(br, [{opacity:1}, {opacity:0}], 250); br.remove();
        note.innerHTML = '<b>Формат по образцу</b> (кисточка на вкладке «Главная») копирует только оформление, а не данные.';
        after(g, st, ok, 'Кисточка скопировала оформление.', 'Нужен «Формат по образцу» — кисточка.', done, 2200);
      });
      area.append(box);
    },
    ctrl1(done){
      ask.textContent = 'Какие клавиши быстрее всего открывают окно «Формат ячеек»?';
      const keys = h('div', {class:'keys'});
      board.append(keys);
      const R = 'Ctrl + 1';
      const box = choose(g, st, shuffle([R, 'Ctrl + F', 'Ctrl + S', 'Alt + F4']), R, async ok => {
        const k1 = h('kbd', {}, 'Ctrl'), k2 = h('kbd', {}, '1');
        keys.append(k1, '+', k2);
        for (const k of [k1, k2]){ await K.anim(k, [{transform:'none'}, {transform:'translateY(4px)', borderBottomWidth:'1px'}, {transform:'none'}], 260); }
        const D = fmtDialog(); D.body.append(h('span', {class:'muted'}, 'Число · Выравнивание · Шрифт · Граница · Заливка · Защита'));
        [...D.tabs.children].forEach(x => { x.disabled = true; });
        dlg.append(D.box);
        await K.anim(D.box, [{transform:'scale(.6)', opacity:0}, {transform:'scale(1.03)', opacity:1, offset:.7}, {transform:'none', opacity:1}], {duration:420, easing:'ease-out'});
        note.innerHTML = 'Ещё можно: правая кнопка мыши по ячейке → «Формат ячеек…». А Ctrl + F — поиск, Ctrl + S — сохранить, Alt + F4 — закрыть окно.';
        after(g, st, ok, 'Ctrl + 1 открывает «Формат ячеек».', 'Это Ctrl + 1.', done, 2400);
      });
      area.append(box);
    },
  };
  g.start();
}});

/* ===================== 4-3 Умный ввод ===================== */
K.css('kg-typ-css', `
.kg-typ .xs{max-width:420px}
.kg-typ .xs td .v{display:inline-block}
.kg-typ .xs td.ed{box-shadow:inset 0 0 0 2px #16a34a;background:var(--card)}
.kg-typ .xs td.pre{color:var(--mut)}
.kg-typ .xs td .fh{position:absolute;right:0;bottom:0;width:9px;height:9px;background:#16a34a;border:2px solid var(--card);z-index:2}
.kg-typ .xs td.fill{box-shadow:inset 2px 0 0 #16a34a,inset -2px 0 0 #16a34a}
.kg-typ .xs td.fill.end{box-shadow:inset 2px 0 0 #16a34a,inset -2px 0 0 #16a34a,inset 0 -2px 0 #16a34a}
.kg-typ .xs td.q{color:#f59e0b;font-weight:800}
.kg-typ .ent{display:flex;justify-content:center;margin:10px 0 0}
.kg-typ kbd{display:inline-block;padding:7px 14px;border:1px solid var(--line);border-bottom-width:5px;border-radius:9px;background:var(--card);font:700 15px "Golos Text",sans-serif;color:var(--ink)}
.kg-typ .badge{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;font:700 13px "Golos Text",sans-serif;color:#fff;vertical-align:2px}
.kg-typ .badge.t{background:#7c3aed}.kg-typ .badge.n{background:#2563eb}.kg-typ .badge.f{background:#16a34a}
.kg-typ .kg-btns.k3{grid-template-columns:repeat(3,minmax(0,1fr))}
@container (max-width:520px){ .kg-typ .kg-btns.k3{grid-template-columns:repeat(3,minmax(0,1fr))} }
`);
/* в таблице заранее: A1 = 4, A2 = 7, A3 = 9, B1 = 6 */
const TYP_PRE = {A1:4, A2:7, A3:9, B1:6};
const TYPES = [
  {inp:'Информатика', type:'Текст', why:'Буквы не участвуют в вычислениях. Текст прижимается к левому краю.'},
  {inp:'5 кг', type:'Текст', why:'Из-за букв «кг» Excel не считает это числом — вычислять с ним нельзя.'},
  {inp:'Алматы 2024', type:'Текст', why:'Буквы вместе с цифрами — это текст.'},
  {inp:'5+3', type:'Текст', why:'В начале нет знака «=», поэтому Excel ничего не считает.'},
  {inp:"'0701", type:'Текст', show:'0701', why:'Апостроф в начале превращает цифры в текст, и ноль не пропадает.'},
  {inp:'2024', type:'Число', why:'Только цифры — значит, число. Числа прижимаются к правому краю.'},
  {inp:'3,14', type:'Число', why:'Дробная часть пишется через запятую.'},
  {inp:'-17', type:'Число', why:'Отрицательное число — тоже число.'},
  {inp:'25%', type:'Число', why:'Это число в процентном формате: внутри хранится 0,25.'},
  {inp:'18.08.2022', type:'Число', why:'Дата — особое число (номер дня), поэтому она прижимается вправо.'},
  {inp:'=A1+B1', type:'Формула', show:'10', why:'Знак «=» в начале — значит, формула. В ячейке виден результат: 4 + 6 = 10.'},
  {inp:'=СУММ(A1:A3)', type:'Формула', show:'20', why:'Знак «=» в начале — значит, формула. В ячейке результат: 4 + 7 + 9 = 20.'},
  {inp:'=5*2', type:'Формула', show:'10', why:'Знак «=» в начале — значит, формула. В ячейке результат: 10.'},
];
const SHOWS = [
  {inp:'0701', show:'701', bar:'701', opts:['701', '0701', '#ЗНАЧ!', '0'], why:'Excel понял 0701 как число и отбросил ведущий ноль.'},
  {inp:'007', show:'7', bar:'7', opts:['7', '007', '0,07', '#ЗНАЧ!'], why:'Это число, а ведущие нули у чисел пропадают.'},
  {inp:"'0701", show:'0701', l:1, opts:['0701', "'0701", '701', '#ИМЯ?'], why:'Апостроф делает содержимое текстом: ноль остаётся, а сам апостроф в ячейке не виден.'},
  {inp:'=2^3', show:'8', opts:['8', '6', '=2^3', '5'], why:'^ — возведение в степень: 2³ = 8.'},
  {inp:'=B1*3', show:'18', opts:['18', '=B1*3', 'B1*3', '#ИМЯ?'], why:'В B1 число 6, а 6 · 3 = 18. В ячейке результат, а формула видна в строке формул.'},
  {inp:'5+3', show:'5+3', l:1, opts:['5+3', '8', '53', '#ЗНАЧ!'], why:'Без знака «=» Excel ничего не считает — это просто текст.'},
  {inp:'=5+3', show:'8', opts:['8', '5+3', '=5+3', '53'], why:'Со знаком «=» это формула, в ячейке её результат.'},
  {inp:'=20%', show:'0,2', opts:['0,2', '20', '2', '#ЗНАЧ!'], why:'Знак % делит число на 100: 20% = 0,2.'},
  {inp:'=A1&A2', show:'47', l:1, opts:['47', '11', '4&7', '#ЗНАЧ!'], why:'& склеивает значения как текст: «4» и «7» → «47».'},
];
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const textType = it => it.type === 'Текст';
ENT.game('types', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-typ', total:8, start:build});
  const st = {};
  let ask, bar, board, area, note, sh;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'}); board = h('div'); area = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    bar = {nm:h('span', {class:'nm'}, 'C2'), ct:h('span', {class:'ct'})};
    const fb = h('div', {class:'fbar'}, bar.nm, h('span', {class:'fx'}, 'fx'), bar.ct);
    g.stage.append(ask, fb, board, area, note, st.go);
    const ty = K.sample(TYPES.filter(textType), 1).concat(K.sample(TYPES.filter(x => x.type === 'Число'), 1), K.sample(TYPES.filter(x => x.type === 'Формула'), 1));
    const sw = K.sample(SHOWS, 3), fl = K.sample(['step', 'step2', 'month', 'day', 'one'], 2);
    shuffle(ty);
    const plan = [['type', ty[0]], ['show', sw[0]], ['fill', fl[0]], ['type', ty[1]], ['show', sw[1]], ['type', ty[2]], ['fill', fl[1]], ['show', sw[2]]];
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'Текст — влево, числа — вправо, формула начинается со знака «=». Маркер заполнения продолжает ряд с тем же шагом.'});
      st.busy = false; [ask, board, area, note, st.go].forEach(x => x.replaceChildren());
      bar.ct.replaceChildren();
      const [kind, it] = plan[k++];
      ({type:typeQ, show:showQ, fill:fillQ})[kind](it, next);
    };
    next();
  }
  function sheet(pre = true){
    sh = xsheet(3, 5); board.append(sh.el);
    if (pre) for (const [a, v] of Object.entries(TYP_PRE)){ const td = sh.td(a); td.textContent = v; td.classList.add('pre'); }
    return sh;
  }
  /* печать в ячейку и строку формул */
  async function typeIn(td, text){
    bar.nm.textContent = td.dataset.a;
    td.classList.add('act', 'ed', 'l');
    td.innerHTML = '<span class="v"></span>';
    bar.ct.innerHTML = '<span class="t"></span><span class="cur"></span>';
    const t = bar.ct.querySelector('.t'), v = td.querySelector('.v');
    for (const ch of text){ if (!g.alive()) return; t.textContent += ch; v.textContent += ch; await K.wait(text.length > 9 ? 60 : 90); }
  }
  /* Enter: ячейка показывает значение и прижимается к своему краю */
  async function enter(td, it, key){
    if (key){ await K.anim(key, [{transform:'none'}, {transform:'translateY(4px)', borderBottomWidth:'1px'}, {transform:'none'}], 260); }
    const cur = bar.ct.querySelector('.cur'); if (cur) cur.remove();
    const v = td.querySelector('.v'), show = it.show != null ? it.show : it.inp, x0 = v.getBoundingClientRect().left;
    td.classList.remove('ed');
    if (show !== v.textContent){ await K.anim(v, [{transform:'none'}, {transform:'rotateX(90deg)'}], 150); v.textContent = show; }
    const left = it.type ? textType(it) : !!it.l;
    td.classList.toggle('l', left);
    const x1 = v.getBoundingClientRect().left;
    await K.anim(v, [{transform:`translateX(${x0 - x1}px)`}, {transform:'none'}], {duration:600, easing:'cubic-bezier(.3,1.3,.6,1)'});
    if (it.bar) bar.ct.querySelector('.t').textContent = it.bar;
  }
  async function typeQ(it, done){
    ask.textContent = 'Ввожу данные в ячейку C2…';
    sheet();
    const td = sh.td('C2');
    await typeIn(td, it.inp);
    if (!g.alive()) return;
    ask.textContent = 'Какой тип данных в ячейке C2?';
    const key = h('kbd', {}, 'Enter ↵'), ent = h('div', {class:'ent'}, key);
    const box = choose(g, st, ['Текст', 'Число', 'Формула'], it.type, async ok => {
      await enter(td, it, key);
      const cls = {Текст:'t', Число:'n', Формула:'f'}[it.type];
      ask.append(h('span', {class:'badge ' + cls}, it.type));
      K.pop(ask.lastChild, 1.2);
      note.innerHTML = `<code>${esc(it.inp)}</code> — это <b>${it.type.toLowerCase()}</b>. ${it.why}`;
      after(g, st, ok, `Это ${it.type.toLowerCase()}.`, `Это ${it.type.toLowerCase()}.`, done, 2300);
    });
    box.classList.add('k3');
    area.append(box, ent);
    g.say('Подумайте, как Excel поймёт эти символы, и выберите тип.');
  }
  async function showQ(it, done){
    ask.textContent = 'Ввожу данные в ячейку C2…';
    sheet();
    const td = sh.td('C2');
    await typeIn(td, it.inp);
    if (!g.alive()) return;
    ask.textContent = 'Что будет видно в ячейке после нажатия Enter?';
    const key = h('kbd', {}, 'Enter ↵'), ent = h('div', {class:'ent'}, key);
    const box = choose(g, st, shuffle(it.opts.slice()), it.show, async ok => {
      await enter(td, it, key);
      K.burst(td, 8);
      note.innerHTML = `<code>${esc(it.inp)}</code> → <b>${esc(it.show)}</b>. ${it.why}`;
      after(g, st, ok, `В ячейке будет ${esc(it.show)}.`, `В ячейке будет ${esc(it.show)}.`, done, 2300);
    }, esc);
    area.append(box, ent);
    g.say('Помните: формула начинается со знака «=».');
  }
  async function fillQ(kind, done){
    sheet(false);
    let v, list, why;
    if (kind === 'step' || kind === 'step2'){
      const a = kind === 'step' ? K.rint(1, 9) : 1, d = kind === 'step' ? K.rint(2, 5) : 2;
      v = [a, a + d]; list = k => a + d * k;
      why = `Шаг ${d}: ${[0, 1, 2, 3, 4].map(list).join(', ')}.`;
    } else if (kind === 'month' || kind === 'day'){
      const L = kind === 'month' ? MONTHS : DAYS, s = K.rint(0, L.length - 5);
      v = [L[s], L[s + 1]]; list = k => L[(s + k) % L.length];
      why = `Excel знает ${kind === 'month' ? 'названия месяцев' : 'дни недели'} и продолжает список.`;
    } else {
      const a = K.rint(3, 9); v = [a]; list = () => a;
      why = 'Одна ячейка с числом при протягивании просто копируется.';
    }
    bar.nm.textContent = 'A1'; bar.ct.textContent = v[0];
    v.forEach((x, i) => { const td = sh.td('A' + (i + 1)); td.textContent = x; td.classList.toggle('l', typeof x === 'string'); td.classList.add('sel'); });
    ask.innerHTML = v.length > 1 ? `В <code>A1</code> и <code>A2</code> — ${v.join(' и ')}. Выделили обе ячейки и протянули маркер заполнения до <code>A5</code>…` : `В <code>A1</code> — ${v[0]}. Протянули маркер заполнения до <code>A5</code>…`;
    const last = sh.td('A' + v.length);
    const fh = h('i', {class:'fh'}); last.append(fh);
    await K.wait(700);
    fh.remove();
    for (let r = v.length + 1; r <= 5; r++){
      if (!g.alive()) return;
      for (let q = 1; q <= r; q++){ const td = sh.td('A' + q); td.classList.add('fill'); td.classList.toggle('end', q === r); }
      sh.td('A' + r).append(fh);
      await K.wait(260);
    }
    sh.td('A5').innerHTML = '<span class="v">?</span>'; sh.td('A5').classList.add('q');
    ask.innerHTML += ' <b>Что окажется в A5?</b>';
    const right = list(4);
    let opts;
    if (typeof right === 'number'){ const d = v.length > 1 ? v[1] - v[0] : 1; opts = [right, right + d, right - d, v.length > 1 ? v[1] + 3 : right + 4]; }
    else { const L = kind === 'month' ? MONTHS : DAYS, i = L.indexOf(right); opts = [right, L[(i + 1) % L.length], L[(i + L.length - 1) % L.length], v[1]]; }
    opts = opts.filter((x, i, a) => a.indexOf(x) === i);
    const box = choose(g, st, shuffle(opts), right, async ok => {
      sh.td('A5').classList.remove('q');
      for (let r = v.length + 1; r <= 5; r++){
        const td = sh.td('A' + r); td.textContent = list(r - 1); td.classList.toggle('l', typeof right === 'string');
        K.anim(td, [{transform:'translateY(-8px)', opacity:0}, {transform:'none', opacity:1}], {duration:300, easing:'ease-out'});
        await K.wait(220);
      }
      K.burst(sh.td('A5'), 10);
      note.innerHTML = `A5 = <b>${right}</b>. ${why}`;
      after(g, st, ok, `В A5 будет ${right}.`, `В A5 будет ${right}.`, done, 2300);
    });
    area.append(box);
    g.say('Маркер заполнения — квадратик в правом нижнем углу выделения.');
  }
  g.start();
}});

/* ===================== 4-4 Конструктор формул ===================== */
K.css('kg-frm-css', `
.kg-frm .math{display:flex;justify-content:center;align-items:center;gap:8px;font:italic 600 25px "Times New Roman",Georgia,serif;margin:0 0 6px;min-height:46px}
.kg-frm .math sup{font-size:.6em}
.kg-frm .fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.88em}
.kg-frm .fr > span{padding:0 6px;line-height:1.2}
.kg-frm .fr > span:first-child{border-bottom:2px solid currentColor}
.kg-frm .leg{text-align:center;font-size:13.5px;color:var(--mut);margin:0 0 8px}
.kg-frm .math:empty,.kg-frm .leg:empty{display:none}
.kg-frm .xs{max-width:420px;margin-bottom:8px}
.kg-frm .xs td.res{font-weight:800}
.kg-frm .xs td.err{color:#dc2626;font-weight:800;text-align:center;font-size:12.5px}
.kg-frm .xs td.hot{background:#fde68a;color:#111}
.kg-frm .xs td.gone{opacity:.25;text-decoration:line-through}
.kg-frm .fbar .ct{display:flex;flex-wrap:wrap;gap:1px;align-items:center;min-height:34px;padding:4px 8px;white-space:normal}
.kg-frm .fbar .ct .ph{color:var(--mut);font:italic 13.5px "Golos Text",sans-serif}
.kg-frm .tk{display:inline-block;padding:2px 3px;border-radius:6px;cursor:pointer;font-weight:700}
.kg-frm .tk:hover{background:var(--badbg)}
.kg-frm .tk.ref,.kg-frm .tile.ref{color:#1d4ed8}
[data-theme=dark] .kg-frm .tk.ref,[data-theme=dark] .kg-frm .tile.ref{color:#93c5fd}
.kg-frm .tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;max-width:560px;margin:10px auto 0}
.kg-frm .tile{appearance:none;min-width:46px;height:46px;padding:0 10px;border:2px solid var(--line);border-bottom-width:5px;border-radius:11px;background:var(--card);font:700 18px "JetBrains Mono",ui-monospace,monospace;color:var(--ink);cursor:pointer;touch-action:manipulation}
.kg-frm .tile:active{transform:translateY(2px);border-bottom-width:3px}
.kg-frm .tile.used{visibility:hidden}
.kg-frm .tile:disabled{cursor:default}
.kg-frm .steps{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;font:700 16px "JetBrains Mono",ui-monospace,monospace;margin:8px auto 0;min-height:26px}
.kg-frm .steps .ar{color:var(--mut);font-weight:400}
.kg-frm .steps .fin{color:#16a34a;font-size:18px}
.kg-frm .steps .fin.bad{color:#dc2626}
@container (max-width:520px){
  .kg-frm .tile{min-width:40px;height:42px;font-size:16px;padding:0 8px}
  .kg-frm .steps{font-size:14px}
}
`);
const ftoks = f => f.match(/[A-J]\d+|\d+(?:,\d+)?|./g);
const isRef = t => /^[A-J]\d+$/.test(t);
const BUILD = [
  {m:'<span class="fr"><span>a + b</span><span>2</span></span>', f:'=(A1+B1)/2', extra:['*'], why:'Без скобок =A1+B1/2 разделит на 2 только b.'},
  {m:'a · b + c', f:'=A1*B1+C1', extra:['(', ')'], why:'Знак умножения * обязателен — «ab» Excel не поймёт.'},
  {m:'a<sup>2</sup> + b<sup>2</sup>', f:'=A1^2+B1^2', extra:['*'], why:'Степень в Excel — знак ^.'},
  {m:'<span class="fr"><span>a + b</span><span>2c</span></span>', f:'=(A1+B1)/(2*C1)', extra:['^'], why:'Числитель и знаменатель — каждый в свои скобки, а 2c = 2*C1.'},
  {m:'3a − b', f:'=3*A1-B1', extra:['^', '('], why:'3a — это 3*A1: знак * пропускать нельзя.'},
  {m:'<span class="fr"><span>a</span><span>b · c</span></span>', f:'=A1/(B1*C1)', extra:['+'], why:'Без скобок =A1/B1*C1 умножит на c, а не разделит.'},
  {m:'(a − b)<sup>2</sup>', f:'=(A1-B1)^2', extra:['*'], why:'Без скобок в квадрат возведётся только b.'},
  {m:'a · (b + c)', f:'=A1*(B1+C1)', extra:['-'], why:'Скобки сохраняем, а точку заменяем на *.'},
  {m:'20% от a', f:'=A1*20%', extra:['/', '+'], why:'20% от числа — это умножение на 20%.'},
  {m:'<span class="fr"><span>a</span><span>b</span></span> + c', f:'=A1/B1+C1', extra:['(', ')'], why:'Деление выполняется раньше сложения, поэтому скобки здесь не нужны.'},
];
const CALC = [
  {f:'=A1+B1*2', V:() => ({A1:K.rint(2, 9), B1:K.rint(2, 9)}), mid:V => [`${V.A1}+${V.B1 * 2}`], wrong:V => [(V.A1 + V.B1) * 2, V.A1 + V.B1 + 2], why:'Сначала умножение, потом сложение.'},
  {f:'=(A1+B1)*2', V:() => ({A1:K.rint(2, 9), B1:K.rint(2, 9)}), mid:V => [`${V.A1 + V.B1}*2`], wrong:V => [V.A1 + V.B1 * 2, V.A1 + V.B1 + 2], why:'Сначала действие в скобках.'},
  {f:'=A1^2-B1', V:() => ({A1:K.rint(2, 6), B1:K.rint(1, 9)}), mid:V => [`${V.A1 ** 2}-${V.B1}`], wrong:V => [V.A1 * 2 - V.B1, (V.A1 - V.B1) ** 2], why:'Сначала степень, потом вычитание.'},
  {f:'=B1+A1/2', V:() => ({A1:2 * K.rint(2, 9), B1:K.rint(2, 9)}), mid:V => [`${V.B1}+${V.A1 / 2}`], wrong:V => [(V.B1 + V.A1) / 2, V.B1 + V.A1 + 2], why:'Деление выполняется раньше сложения.'},
  {f:'=A1*10>B1+20', bool:1, V:() => ({A1:K.rint(2, 5), B1:K.rint(5, 40)}), mid:V => [`${V.A1 * 10}>${V.B1 + 20}`], why:'Сначала считаются обе части, потом сравниваются. Результат сравнения — ИСТИНА или ЛОЖЬ.'},
  {f:'=A1*20%', V:() => ({A1:5 * K.rint(2, 20), B1:K.rint(2, 9)}), mid:V => [`${V.A1}*0,2`], wrong:V => [V.A1 * 20, V.A1 + 20], why:'Знак % делит на 100: 20% = 0,2.'},
  {f:'=A1&B1', V:() => ({A1:K.rint(10, 30), B1:K.rint(2, 9)}), wrong:V => [V.A1 + V.B1, V.A1 * V.B1], why:'& не складывает, а склеивает значения в текст.'},
  {f:'=A1&B1', V:() => K.pick([{A1:'Информ', B1:'атика'}, {A1:'Компьютер', B1:'ный'}, {A1:'Интер', B1:'нет'}]), wrong:V => [V.B1 + V.A1, 'A1B1'], why:'& склеивает тексты в одну строку.'},
];
const ERRS = [
  {f:'=A1/B1', V:{A1:10, B1:0}, e:'#ДЕЛ/0!', why:'В B1 ноль, а делить на ноль нельзя.'},
  {f:'=A1/(B1-C1)', V:{A1:8, B1:5, C1:5}, e:'#ДЕЛ/0!', why:'B1 − C1 = 0, получается деление на ноль.'},
  {f:'=СУМ(A1:C1)', V:{A1:3, B1:4, C1:5}, e:'#ИМЯ?', why:'Функции «СУМ» нет, правильно — СУММ. Неизвестное имя даёт #ИМЯ?'},
  {f:'=Итого&A1', V:{A1:5, B1:7, C1:2}, e:'#ИМЯ?', why:'Текст в формуле пишут в кавычках: ="Итого"&A1. Без кавычек Excel ищет имя «Итого».'},
  {f:'=A1+B1', V:{A1:5, B1:'пять', C1:''}, e:'#ЗНАЧ!', why:'В B1 текст «пять», а текст нельзя складывать с числом.'},
  {f:'=A1*B1', V:{A1:'10 кг', B1:3, C1:''}, e:'#ЗНАЧ!', why:'«10 кг» — это текст, а не число: умножать его нельзя.'},
  {f:'=A1+B1', V:{A1:6, B1:9, C1:4}, del:1, e:'#ССЫЛКА!', why:'Столбец B удалили — ссылка на B1 больше никуда не ведёт.'},
  {f:'=A1*B1', V:{A1:4115, B1:3000, C1:''}, narrow:1, e:'#####', why:'Число 12 345 000 не помещается в узкий столбец. Это не ошибка формулы — расширьте столбец.'},
];
const ERR_ALL = ['#ДЕЛ/0!', '#ИМЯ?', '#ЗНАЧ!', '#ССЫЛКА!', '#####'];
const fmtN = x => typeof x !== 'number' ? numTxt(x) : Number.isInteger(x) ? String(x) : (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? '' : '≈') + numTxt(Math.round(x * 100) / 100);
ENT.game('formula', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-frm', total:8, start:build});
  const st = {};
  let ask, math, leg, board, bar, steps, area, note, sh;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'}); math = h('div', {class:'math'}); leg = h('div', {class:'leg'}); board = h('div');
    bar = {nm:h('span', {class:'nm'}, 'D1'), ct:h('span', {class:'ct'})};
    steps = h('div', {class:'steps'}); area = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    g.stage.append(ask, math, leg, board, h('div', {class:'fbar'}, bar.nm, h('span', {class:'fx'}, 'fx'), bar.ct), steps, area, note, st.go);
    const b = K.sample(BUILD, 3), c = shuffle(CALC.slice()), e = K.sample(ERRS, 2);
    const plan = [['build', b[0]], ['calc', c[0]], ['err', e[0]], ['build', b[1]], ['calc', c[1]], ['build', b[2]], ['err', e[1]], ['calc', c[2]]];
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'Формула начинается со знака «=». Порядок: скобки → % → ^ → * и / → + и − → & → сравнения.'});
      st.busy = false; [ask, math, leg, board, bar.ct, steps, area, note, st.go].forEach(x => x.replaceChildren());
      const [kind, it] = plan[k++];
      ({build:buildQ, calc:calcQ, err:errQ})[kind](it, next);
    };
    next();
  }
  function sheet(V){
    sh = xsheet(4, 1); board.append(sh.el);
    for (const a of ['A1', 'B1', 'C1']){ const td = sh.td(a); const v = V[a]; td.textContent = v == null ? '' : numTxt(v); td.classList.toggle('l', typeof v === 'string'); }
    sh.td('D1').classList.add('act', 'res');
  }
  const showRes = (v, bad) => { const td = sh.td('D1'); td.textContent = v; td.classList.toggle('err', !!bad); K.anim(td, [{transform:'scale(1.5)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.5,.6,1)'}); };
  /* цепочка вычисления: =A1+B1*2 → =4+12 → 16 */
  async function chain(list, fin, bad){
    for (let i = 0; i < list.length; i++){
      if (i) steps.append(h('span', {class:'ar'}, '→'));
      const s = h('span', {class:i === list.length - 1 && fin ? 'fin' + (bad ? ' bad' : '') : ''}, list[i]);
      steps.append(s); K.appear(s);
      await K.wait(420);
    }
  }
  const sub = (f, V) => f.replace(/[A-J]\d+/g, r => typeof V[r] === 'string' ? `"${V[r]}"` : V[r] == null ? '0' : numTxt(V[r]));
  function same(f1, f2){
    for (let t = 0; t < 6; t++){
      const V = {A1:K.rint(1, 9), B1:K.rint(1, 9), C1:K.rint(1, 9)};
      let x, y;
      try { x = xeval(f1, V); } catch(_){ continue; }
      try { y = xeval(f2, V); } catch(_){ return false; }
      if (typeof y !== 'number' || Math.abs(x - y) > 1e-9) return false;
    }
    return true;
  }
  function buildQ(it, done){
    ask.textContent = 'Соберите формулу Excel для выражения:';
    math.innerHTML = it.m;
    leg.innerHTML = 'a — в ячейке <b>A1</b>, b — в <b>B1</b>, c — в <b>C1</b>. Формула пишется в <b>D1</b>.';
    let V;
    for (let t = 0; t < 60; t++){ V = {A1:K.rint(2, 9), B1:K.rint(1, 9), C1:K.rint(1, 6)}; if (V.A1 === V.B1) continue; try { const r = xeval(it.f, V); if (Number.isInteger(r * 10)) break; } catch(_){} }
    sheet(V);
    const used = [];
    const ph = () => { if (!used.length) bar.ct.replaceChildren(h('span', {class:'ph'}, 'нажимайте на плитки…')); };
    const tiles = h('div', {class:'tiles'});
    const add = tile => {
      if (st.busy) return; g.clock();
      if (!used.length) bar.ct.replaceChildren();
      const tk = h('span', {class:'tk' + (isRef(tile.textContent) ? ' ref' : '')}, tile.textContent);
      tk.onclick = () => { if (st.busy) return; tk.remove(); used.splice(used.findIndex(u => u.tk === tk), 1); tile.classList.remove('used'); ph(); };
      used.push({tk, tile, v:tile.textContent});
      tile.classList.add('used');
      bar.ct.append(tk);
      K.anim(tk, [{transform:'translateY(10px) scale(.6)', opacity:0}, {transform:'none', opacity:1}], {duration:220, easing:'cubic-bezier(.3,1.5,.6,1)'});
    };
    shuffle(ftoks(it.f).concat(it.extra)).forEach(t => tiles.append(h('button', {class:'tile' + (isRef(t) ? ' ref' : ''), type:'button', onclick:e => add(e.currentTarget)}, t)));
    area.append(tiles);
    ph();
    const back = h('button', {class:'btn', type:'button', onclick:() => { const u = used.pop(); if (!u || st.busy) return; u.tk.remove(); u.tile.classList.remove('used'); ph(); }}, '⌫ Стереть');
    const check = h('button', {class:'btn pri', type:'button', onclick:async () => {
      if (st.busy || !used.length) return; st.busy = true;
      [...tiles.children].forEach(x => { x.disabled = true; });
      back.remove(); check.remove();
      const f = used.map(u => u.v).join('');
      const noEq = f[0] !== '=';
      const ok = !noEq && same(it.f, f);
      let res = f, bad = false, syn = false;
      if (!noEq){ try { res = fmtN(xeval(f, V)); } catch(e){ bad = true; if (/^#/.test(e.message)) res = e.message; else { syn = true; res = '⚠'; } } }
      if (noEq){ showRes(f); sh.td('D1').classList.add('l'); }
      else if (syn){ showRes('⚠', true); }
      else { await chain([f, '=' + sub(f.slice(1), V), res], true, !ok); showRes(res, bad); }
      if (ok){ K.burst(sh.td('D1'), 12); note.innerHTML = `Можно и так: <code>${it.f}</code>. ${it.why}`; }
      else {
        const right = fmtN(xeval(it.f, V));
        const why = noEq ? 'Без знака «=» Excel считает это просто текстом.' : syn ? 'В записи ошибка — Excel не примет такую формулу. Проверьте скобки и знаки.' : res === right ? 'С этими числами ответ совпал случайно, но в общем случае формула считает не то.' : `У вас получилось ${res}, а должно быть ${right}.`;
        note.innerHTML = `${why} Правильно: <code>${it.f}</code>. ${it.why}`;
        K.shake(bar.ct);
      }
      after(g, st, ok, 'Формула верна!', 'Формула неверна.', done, 2600);
    }}, 'Проверить ✓');
    st.go.append(back, check);
    g.say('Нажимайте на плитки по порядку. Нажмите на символ в строке формул, чтобы убрать его.');
  }
  async function calcQ(it, done){
    const V = it.V();
    ask.textContent = 'Что покажет ячейка D1?';
    sheet(V);
    bar.ct.textContent = it.f;
    const r = xeval(it.f, V), right = fmtN(r);
    let opts;
    if (it.bool) opts = ['ИСТИНА', 'ЛОЖЬ'];
    else {
      const w = (it.wrong ? it.wrong(V) : []).map(fmtN);
      if (typeof r === 'string') w.push('#ЗНАЧ!');
      opts = [right, ...w, typeof r === 'number' ? fmtN(r + 1) : `${V.A1} ${V.B1}`].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
    }
    const box = choose(g, st, shuffle(opts), right, async ok => {
      for (const a of (it.f.match(/[A-J]\d+/g) || [])){ sh.td(a).classList.add('hot'); }
      const mid = it.mid ? it.mid(V).map(s => '=' + s) : [];
      await chain([it.f, '=' + sub(it.f.slice(1), V), ...mid, typeof r === 'string' ? `"${r}"` : right], true);
      for (const a of (it.f.match(/[A-J]\d+/g) || [])){ sh.td(a).classList.remove('hot'); }
      showRes(right); sh.td('D1').classList.toggle('l', typeof r === 'string'); K.burst(sh.td('D1'), 10);
      note.innerHTML = it.why;
      after(g, st, ok, `D1 = ${esc(right)}`, `D1 = ${esc(right)}`, done, 2600);
    });
    if (it.bool) box.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
    area.append(box);
    g.say('Вспомните порядок действий: скобки → % → ^ → * и / → + и − → & → сравнения.');
  }
  async function errQ(it, done){
    ask.textContent = it.del ? 'В D1 формула. Столбец B удалили. Что появится в ячейке с формулой?' : 'Какая ошибка появится в ячейке D1?';
    sheet(it.V);
    bar.ct.textContent = it.f;
    let colD = null;
    if (it.narrow){
      colD = h('col', {style:'width:52px'});
      sh.el.prepend(h('colgroup', {}, h('col', {style:'width:30px'}), h('col'), h('col'), h('col'), colD));
      ask.textContent = 'Что будет видно в узкой ячейке D1?';
    }
    if (it.del){
      showRes(numTxt(xeval(it.f, it.V)));
      await K.wait(600);
      for (const x of [sh.heads.B, sh.td('B1')]) x.classList.add('gone');
      K.shake(sh.td('B1'));
    }
    const opts = shuffle([it.e, ...K.sample(ERR_ALL.filter(x => x !== it.e), 3)]);
    const box = choose(g, st, opts, it.e, async ok => {
      if (it.del) bar.ct.textContent = it.f.replace('B1', '#ССЫЛКА!');
      showRes(it.e, true); K.shake(sh.td('D1'));
      note.innerHTML = `<b>${it.e}</b>: ${it.why}`;
      after(g, st, ok, `Будет ${it.e}`, `Будет ${it.e}`, done, 2600);
    });
    area.append(box);
    g.say('#ДЕЛ/0! — деление на ноль, #ИМЯ? — незнакомое имя, #ЗНАЧ! — не тот тип данных, #ССЫЛКА! — нет ячейки.');
  }
  g.start();
}});

/* ===================== 4-6 Однорукий бандит функций ===================== */
K.css('kg-slot-css', `
.kg-slot .ask{min-height:26px}
.kg-slot .mach{display:flex;align-items:stretch;gap:6px;max-width:600px;margin:0 auto}
.kg-slot .cab{flex:1;min-width:0;border-radius:18px;padding:9px 10px 8px;background:linear-gradient(160deg,#7c3aed,#db2777);box-shadow:0 10px 24px rgba(124,58,237,.28)}
.kg-slot .lights{display:flex;justify-content:space-around;margin:0 6px 7px}
.kg-slot .lights i{width:8px;height:8px;border-radius:50%;background:#fde68a;box-shadow:0 0 6px #fde68a}
.kg-slot .cab.spin .lights i{animation:kgs-blink .25s infinite alternate}
.kg-slot .lights i:nth-child(2n){animation-delay:.12s}
.kg-slot .win{display:flex;align-items:center;justify-content:center;gap:2px;background:#0f172a;border-radius:12px;padding:8px 6px;font:700 17px "JetBrains Mono",ui-monospace,monospace;color:#e2e8f0;white-space:nowrap;overflow:hidden}
.kg-slot .reel{height:36px;overflow:hidden;background:#fff;color:#111;border-radius:7px;box-shadow:inset 0 7px 8px -6px rgba(0,0,0,.55),inset 0 -7px 8px -6px rgba(0,0,0,.55);transition:width .3s;flex:none}
.kg-slot .strip span{display:block;height:36px;line-height:36px;text-align:center;white-space:nowrap;padding:0 5px}
.kg-slot .res{margin-top:7px;text-align:center;color:#fff;font:800 19px "JetBrains Mono",ui-monospace,monospace;min-height:27px;text-shadow:0 2px 6px rgba(0,0,0,.3)}
.kg-slot .lever{appearance:none;border:0;background:none;width:40px;position:relative;cursor:pointer;padding:0;flex:none;touch-action:manipulation}
.kg-slot .lever .base{position:absolute;left:9px;top:70px;width:22px;height:22px;border-radius:6px;background:#64748b}
.kg-slot .lever .stick{position:absolute;left:17px;top:24px;width:6px;height:56px;background:linear-gradient(90deg,#e2e8f0,#94a3b8);border-radius:3px;transform-origin:50% 100%}
.kg-slot .lever .ball{position:absolute;left:8px;top:10px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fecaca,#dc2626);box-shadow:0 2px 5px rgba(0,0,0,.3)}
.kg-slot .lever:disabled{cursor:default}
.kg-slot .lever:disabled .ball{filter:grayscale(.6)}
.kg-slot .data{display:flex;justify-content:center;gap:14px;align-items:flex-start;margin:12px auto 0;max-width:600px}
.kg-slot .data .xs{width:150px;max-width:150px;margin:0;flex:none}
.kg-slot .data .xs td{transition:background .25s,opacity .25s}
.kg-slot .data .xs td.t{color:#7c3aed}
[data-theme=dark] .kg-slot .data .xs td.t{color:#c4b5fd}
.kg-slot .data .xs td.out{opacity:.3}
.kg-slot .data .xs td.best::before{content:'👑';position:absolute;left:3px;top:50%;transform:translateY(-50%);font-size:13px}
.kg-slot .calc{flex:1;min-width:0;font-size:15px;line-height:1.55;padding:10px 12px;border-radius:12px;background:var(--soft);min-height:60px}
.kg-slot .calc .mut{color:var(--mut);font-size:13.5px}
.kg-slot .calc b{font-family:"JetBrains Mono",ui-monospace,monospace}
.kg-slot .spinb{display:flex;justify-content:center;margin-top:10px}
@keyframes kgs-blink{to{background:#f472b6;box-shadow:0 0 9px #f472b6}}
@container (max-width:520px){
  .kg-slot .win{font-size:13px;padding:7px 3px}
  .kg-slot .strip span{padding:0 3px}
  .kg-slot .data{gap:8px}
  .kg-slot .data .xs{width:118px;max-width:118px}
  .kg-slot .calc{font-size:14px;padding:8px}
}
`);
const SLOT_FN = ['СУММ', 'СРЗНАЧ', 'МАКС', 'МИН', 'СЧЁТ', 'СЧЁТЗ', 'СЧЁТЕСЛИ', 'ЕСЛИ'];
const SLOT_TXT = ['нет', 'н/я', 'abc', 'Иван', 'Асель'];
/* одна прокрутка: данные A1:A6, функция, аргументы, ответ и ошибки-ловушки */
function slotTask(fn){
  for (let t = 0; t < 200; t++){
    const D = {}, R = [1, 2, 3, 4, 5, 6];
    R.forEach(r => { D['A' + r] = K.rint(1, 20); });
    const r1 = K.rint(1, 2), r2 = K.rint(r1 + 3, 6), inside = R.filter(r => r >= r1 && r <= r2);
    const tr = K.pick(inside); D['A' + tr] = K.pick(SLOT_TXT);
    if (Math.random() < .6) D['A' + K.pick(inside.filter(r => r !== tr))] = '';
    let cells = inside.map(r => 'A' + r), args = `A${r1}:A${r2}`, kind, ans, wrong = [], T, extra = {};
    const nums = () => cells.filter(a => typeof D[a] === 'number').map(a => D[a]);
    const sum = a => a.reduce((x, y) => x + y, 0);
    if (fn === 'СУММ;'){
      const ns = R.filter(r => typeof D['A' + r] === 'number');
      if (ns.length < 3) continue;
      const a = ns[0], b = ns[ns.length - 1];
      if (b - a < 2) continue;
      cells = ['A' + a, 'A' + b]; args = `A${a};A${b}`; kind = 'sum';
      ans = D['A' + a] + D['A' + b];
      const between = R.filter(r => r >= a && r <= b).map(r => D['A' + r]).filter(x => typeof x === 'number');
      wrong = [sum(between), ans + 1, D['A' + a] * D['A' + b]];
      extra.semi = true;
    } else if (fn === 'СУММ'){ kind = 'sum'; ans = sum(nums()); wrong = [sum(Object.values(D).filter(x => typeof x === 'number')), ans - nums()[0], ans + 1]; }
    else if (fn === 'СРЗНАЧ'){
      kind = 'avg';
      const ns = cells.filter(a => typeof D[a] === 'number');
      if (ns.length < 2) continue;
      const last = ns[ns.length - 1], rest = sum(ns.slice(0, -1).map(a => D[a])), c = ns.length;
      const fit = []; for (let v = 1; v <= 20; v++) if ((rest + v) % c === 0) fit.push(v);
      if (!fit.length) continue;
      D[last] = K.pick(fit);
      ans = sum(nums()) / c;
      wrong = [sum(nums()) / cells.length, sum(nums()), sum(nums()) / (c + 1)];
    } else if (fn === 'МАКС' || fn === 'МИН'){
      kind = fn === 'МАКС' ? 'max' : 'min';
      const ns = nums().slice().sort((x, y) => x - y);
      if (ns.length < 3 || ns[0] === ns[1] || ns[ns.length - 1] === ns[ns.length - 2]) continue;
      ans = kind === 'max' ? ns[ns.length - 1] : ns[0];
      wrong = kind === 'max' ? [ns[ns.length - 2], ns[0], sum(ns)] : [ns[1], ns[ns.length - 1], 0];
    } else if (fn === 'СЧЁТ'){ kind = 'cnt'; ans = nums().length; wrong = [cells.filter(a => D[a] !== '').length, cells.length, ans - 1]; }
    else if (fn === 'СЧЁТЗ'){ kind = 'cnta'; ans = cells.filter(a => D[a] !== '').length; wrong = [nums().length, cells.length, ans + 1]; }
    else if (fn === 'СЧЁТЕСЛИ'){
      kind = 'cif';
      const ns = nums().slice().sort((x, y) => x - y);
      if (ns.length < 3) continue;
      T = K.pick(ns.slice(1, -1));
      ans = ns.filter(x => x > T).length;
      if (!ans) continue;
      args += `;">${T}"`;
      wrong = [ns.filter(x => x >= T).length, ns.length, ns.filter(x => x < T).length];
    } else {
      kind = 'if';
      const c = K.pick(cells.filter(a => typeof D[a] === 'number'));
      T = Math.max(1, D[c] + K.pick([-3, -1, 0, 2, 4]));
      cells = [c]; args = `${c}>${T};"да";"нет"`;
      ans = D[c] > T ? 'да' : 'нет';
      wrong = [ans === 'да' ? 'нет' : 'да', 'ИСТИНА', 'ЛОЖЬ'];
    }
    const right = fmtN(ans);
    const opts = [right, ...wrong.map(fmtN)].filter((x, i, a) => a.indexOf(x) === i);
    for (let d = 1; opts.length < 4; d++) if (typeof ans === 'number' && !opts.includes(fmtN(ans + d))) opts.push(fmtN(ans + d));
    return {fn:fn.replace(';', ''), D, cells, args, kind, ans, right, opts:opts.slice(0, 4), T, ...extra};
  }
}
ENT.game('funcs', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-slot', total:8, start:build});
  const st = {};
  let ask, cab, reels, res, lever, sh, calc, area, note, spinB;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'});
    reels = [h('div', {class:'reel'}, h('div', {class:'strip'}, h('span', {}, 'СУММ'))), h('div', {class:'reel'}, h('div', {class:'strip'}, h('span', {}, 'A1:A6')))];
    res = h('div', {class:'res'});
    cab = h('div', {class:'cab'}, h('div', {class:'lights'}, ...[...Array(9)].map(() => h('i'))), h('div', {class:'win'}, '=', reels[0], '(', reels[1], ')'), res);
    lever = h('button', {class:'lever', type:'button', 'aria-label':'Дёрнуть рычаг', onclick:() => spin()}, h('i', {class:'base'}), h('i', {class:'stick'}), h('i', {class:'ball'}));
    sh = xsheet(1, 6); calc = h('div', {class:'calc'});
    area = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    spinB = h('div', {class:'spinb'}, h('button', {class:'btn pri', type:'button', onclick:() => spin()}, '🎰 Крутить!'));
    g.stage.append(ask, h('div', {class:'mach'}, cab, lever), spinB, h('div', {class:'data'}, sh.el, calc), area, note, st.go);
    reels.forEach(r => { r.style.width = `calc(${r.textContent.length}ch + 10px)`; });
    const plan = shuffle(SLOT_FN.slice());
    if (Math.random() < .5) plan[plan.indexOf('СУММ')] = 'СУММ;';
    st.plan = plan; st.k = 0;
    fill(slotTask('СУММ').D, false);
    ready();
  }
  function ready(){
    st.busy = false; st.spun = false;
    [area, note, st.go].forEach(x => x.replaceChildren());
    ask.textContent = st.k ? 'Ещё разок! Дёрните рычаг.' : 'Дёрните рычаг — автомат выберет функцию и диапазон.';
    lever.disabled = false; spinB.style.display = '';
    calc.innerHTML = '<span class="mut">Здесь появится, как Excel считает.</span>';
    g.say('Нажмите на рычаг или на кнопку «Крутить!».');
  }
  function fill(D, pop = true){
    for (let r = 1; r <= 6; r++){
      const td = sh.td('A' + r), v = D['A' + r];
      td.className = typeof v === 'string' && v ? 'l t' : '';
      td.textContent = v;
      if (pop) K.anim(td, [{transform:'scale(1.3)', opacity:.3}, {transform:'none', opacity:1}], {duration:300, delay:r * 40, easing:'ease-out', fill:'backwards'});
    }
  }
  async function spinReel(reel, items, target, dur){
    const strip = reel.firstChild, list = [strip.lastChild.textContent, ...Array.from({length:12}, () => K.pick(items)), target];
    strip.replaceChildren(...list.map(t => h('span', {}, t)));
    reel.style.width = `calc(${Math.max(target.length, 4)}ch + 10px)`;
    await K.anim(strip, [{transform:'translateY(0)', filter:'blur(0)'}, {transform:`translateY(${-(list.length - 1) * 18}px)`, filter:'blur(1.2px)', offset:.5}, {transform:`translateY(${-(list.length - 1) * 36}px)`, filter:'blur(0)'}], {duration:dur, easing:'cubic-bezier(.2,.6,.25,1)'});
    strip.replaceChildren(h('span', {}, target));
    K.anim(reel, [{transform:'translateY(3px)'}, {transform:'none'}], {duration:200, easing:'ease-out'});
  }
  async function spin(){
    if (st.busy || st.spun || !g.alive()) return;
    st.busy = true; st.spun = true; g.clock();
    lever.disabled = true; spinB.style.display = 'none'; res.textContent = '';
    const stick = lever.querySelector('.stick'), ball = lever.querySelector('.ball');
    K.anim(stick, [{transform:'scaleY(1)'}, {transform:'scaleY(.12)', offset:.45}, {transform:'scaleY(1)'}], {duration:650, easing:'ease-in-out'});
    K.anim(ball, [{transform:'translateY(0)'}, {transform:'translateY(50px)', offset:.45}, {transform:'translateY(0)'}], {duration:650, easing:'ease-in-out'});
    const sp = st.sp = slotTask(st.plan[st.k++]);
    cab.classList.add('spin');
    ask.textContent = 'Крутится…';
    calc.innerHTML = '<span class="mut">…</span>';
    const roll = setInterval(() => { for (let r = 1; r <= 6; r++){ const td = sh.td('A' + r); td.className = ''; td.textContent = Math.random() < .15 ? K.pick(SLOT_TXT) : K.rint(1, 20); } }, 70);
    const argItems = ['A1:A6', 'A2:A5', 'A1:A4', 'A3:A6', 'A1;A4', 'A2:A6;">7"', 'A3>5;"да";"нет"'];
    await Promise.all([spinReel(reels[0], SLOT_FN, sp.fn, 1100), spinReel(reels[1], argItems, sp.args, 1600)]);
    clearInterval(roll);
    if (!g.alive()) return;
    cab.classList.remove('spin');
    fill(sp.D);
    ask.innerHTML = `Что вернёт <code>=${esc(sp.fn)}(${esc(sp.args)})</code>?`;
    const box = choose(g, st, shuffle(sp.opts.slice()), sp.right, ok => explain(sp, ok), esc);
    area.append(box);
    st.busy = false;
    g.say(HINT[sp.kind] + (sp.semi ? ' Точка с запятой «;» — это отдельные ячейки, а не диапазон!' : ''));
  }
  const HINT = {sum:'СУММ складывает числа, текст и пустые ячейки пропускает.', avg:'СРЗНАЧ = сумма чисел ÷ количество чисел (текст и пустые не считаются).', max:'МАКС — наибольшее число.', min:'МИН — наименьшее число.', cnt:'СЧЁТ считает только ячейки с числами.', cnta:'СЧЁТЗ считает все непустые ячейки.', cif:'СЧЁТЕСЛИ считает ячейки, которые подходят под условие.', if:'ЕСЛИ(условие; если да; если нет).'};
  async function explain(sp, ok){
    for (let r = 1; r <= 6; r++){ const a = 'A' + r; if (!sp.cells.includes(a)) sh.td(a).classList.add('out'); }
    const pieces = [];
    let cnt = 0, best = null;
    if (sp.kind === 'if'){
      const a = sp.cells[0], v = sp.D[a], yes = v > sp.T;
      sh.td(a).classList.add(yes ? 'okc' : 'badc'); K.pop(sh.td(a), 1.15);
      calc.innerHTML = `<b>${a}&gt;${sp.T}</b> → <b>${v}&gt;${sp.T}</b> → <b>${yes ? 'ИСТИНА' : 'ЛОЖЬ'}</b><br>значит, ответ из ${yes ? 'второго' : 'третьего'} аргумента: <b>«${yes ? 'да' : 'нет'}»</b>`;
      K.appear(calc);
      await K.wait(700);
    } else for (const a of sp.cells){
      if (!g.alive()) return;
      const td = sh.td(a), v = sp.D[a], num = typeof v === 'number';
      const take = sp.kind === 'cnta' ? v !== '' : sp.kind === 'cif' ? num && v > sp.T : num;
      td.classList.add(take ? 'okc' : 'badc');
      if (take){
        cnt++;
        if (sp.kind === 'max' || sp.kind === 'min'){
          if (best == null || (sp.kind === 'max' ? v > sp.D[best] : v < sp.D[best])){ if (best) sh.td(best).classList.remove('best'); best = a; td.classList.add('best'); K.float(td, '👑'); }
        } else if (sp.kind === 'sum' || sp.kind === 'avg'){ pieces.push(v); K.float(td, '+' + v); }
        else K.float(td, '+1');
      } else K.float(td, v === '' ? 'пусто' : typeof v === 'string' ? 'текст' : sp.kind === 'cif' ? `≤ ${sp.T}` : '—', 'var(--bad)');
      const S = pieces.reduce((x, y) => x + y, 0);
      calc.innerHTML = {
        sum:`Сумма: <b>${pieces.join(' + ') || '0'}</b> = <b>${S}</b>`,
        avg:`Сумма чисел: <b>${pieces.join(' + ') || '0'}</b> = <b>${S}</b><br>Чисел: <b>${pieces.length}</b>`,
        max:`Самое большое пока: <b>${best ? sp.D[best] : '—'}</b>`, min:`Самое маленькое пока: <b>${best ? sp.D[best] : '—'}</b>`,
        cnt:`Ячеек с числами: <b>${cnt}</b>`, cnta:`Непустых ячеек: <b>${cnt}</b>`, cif:`Чисел больше ${sp.T}: <b>${cnt}</b>`,
      }[sp.kind];
      await K.wait(380);
    }
    if (sp.kind === 'avg') calc.innerHTML += `<br>Среднее: <b>${pieces.reduce((x, y) => x + y, 0)} ÷ ${pieces.length} = ${sp.right}</b>`;
    if (sp.kind === 'max' || sp.kind === 'min') calc.innerHTML = `${sp.kind === 'max' ? 'Наибольшее' : 'Наименьшее'} число: <b>${sp.right}</b>`;
    res.textContent = '= ' + sp.right;
    K.pop(res, 1.3);
    if (ok) K.confetti(cab, 26);
    after(g, st, ok, `Ответ: ${esc(sp.right)}. Джекпот! 🎰`, `Правильный ответ: ${esc(sp.right)}.`, () => { if (st.k >= 8) g.finish({say:'СУММ, СРЗНАЧ, МАКС, МИН и СЧЁТ берут только числа; СЧЁТЗ — всё непустое; «A1:A5» — диапазон, а «A1;A5» — две ячейки.'}); else ready(); }, 2300);
  }
  g.start();
}});

/* ===================== 4-7 Раскрась таблицу ===================== */
K.css('kg-cf-css', `
.kg-cf .board{position:relative;max-width:330px;margin:0 auto}
.kg-cf .xs{max-width:330px}
.kg-cf .xs tr.hd td{font-weight:700;background:var(--soft);text-align:center}
.kg-cf .xs td{transition:background .35s,color .35s}
.kg-cf .xs td.tap{cursor:pointer}
.kg-cf .xs td.tap:hover{box-shadow:inset 0 0 0 2px #fbbf24}
.kg-cf .xs td.mark{box-shadow:inset 0 0 0 3px #f59e0b}
.kg-cf .xs td.cg{background:#bbf7d0;color:#14532d}
.kg-cf .xs td.cr{background:#fecaca;color:#7f1d1d}
.kg-cf .xs td.cy{background:#fef08a;color:#713f12}
.kg-cf .xs td.cb{background:#bfdbfe;color:#1e3a8a}
.kg-cf .xs td.cp{background:#fbcfe8;color:#831843}
.kg-cf .xs td .v{position:relative;z-index:1}
.kg-cf .xs td .db{position:absolute;left:3px;top:7px;bottom:7px;border-radius:3px;background:linear-gradient(90deg,#3b82f6,#bfdbfe);transform-origin:left center;opacity:.8}
.kg-cf .xs td .ic,.kg-cf .xs td .chk{position:absolute;left:5px;top:50%;transform:translateY(-50%);font-size:13px;z-index:1}
.kg-cf .xs td .chk{font-weight:800}
.kg-cf .xs th.flt{color:#2563eb}
.kg-cf .scan{position:absolute;left:0;right:0;height:4px;border-radius:2px;background:#f59e0b;box-shadow:0 0 14px 2px #f59e0b;pointer-events:none;z-index:3}
.kg-cf .path{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;margin:0 auto 10px;max-width:600px;font-size:13.5px}
.kg-cf .path span{padding:3px 9px;border-radius:999px;background:var(--soft);font-weight:600}
.kg-cf .path span.last{background:#fef3c7;color:#92400e}
.kg-cf .path i{font-style:normal;color:var(--mut)}
`);
const CF_NAMES = ['Айдана', 'Бекзат', 'Дана', 'Ерлан', 'Жанна', 'Камила', 'Нурлан', 'Олжас', 'Санжар', 'Томирис', 'Арман', 'Мадина', 'Алихан', 'Дильназ', 'Асель', 'Тимур'];
const CF_COL = {cg:'зелёная заливка', cr:'красная заливка', cy:'жёлтая заливка', cb:'синяя заливка', cp:'розовая заливка'};
const CF_TYPES = ['Гистограммы', 'Цветовые шкалы', 'Наборы значков', 'Правила выделения ячеек'];
function cfData(){
  for (;;){
    const names = K.sample(CF_NAMES, 7), s = names.map(() => K.rint(8, 19) * 5);
    if (new Set(s).size >= 6) return names.map((n, i) => ({n, s:s[i]}));
  }
}
/* правило: path — путь в меню, col — столбец (A — имена, B — баллы), test(row) */
function cfRule(kind, D){
  const srt = () => D.map(r => r.s).sort((a, b) => a - b);
  for (let t = 0; t < 50; t++){
    let R;
    if (kind === 'gt'){ const T = srt()[K.rint(2, 4)]; R = {path:['Правила выделения ячеек', 'Больше…', `${T}`], c:'cg', test:r => r.s > T, why:`Больше ${T} — строго больше: само число ${T} не закрашивается.`}; }
    else if (kind === 'lt'){ const T = srt()[K.rint(2, 4)]; R = {path:['Правила выделения ячеек', 'Меньше…', `${T}`], c:'cr', test:r => r.s < T, why:`Меньше ${T} — строго меньше.`}; }
    else if (kind === 'btw'){ const v = srt(), L = v[1], H = v[4]; R = {path:['Правила выделения ячеек', 'Между…', `${L} и ${H}`], c:'cy', test:r => r.s >= L && r.s <= H, why:`«Между» включает границы: ${L} и ${H} тоже закрашиваются.`}; }
    else if (kind === 'eq'){ const [x, y] = K.sample(D, 2); y.s = x.s; R = {path:['Правила выделения ячеек', 'Равно…', `${x.s}`], c:'cb', test:r => r.s === x.s, why:`Закрашиваются все ячейки, равные ${x.s}.`}; }
    else if (kind === 'dup'){ const [x, y, z, w] = K.sample(D, 4); y.s = x.s; w.s = z.s; const cnt = v => D.filter(r => r.s === v).length; R = {path:['Правила выделения ячеек', 'Повторяющиеся значения…'], c:'cp', test:r => cnt(r.s) > 1, why:'Закрашиваются все значения, которые встречаются больше одного раза — и первое, и повтор.'}; }
    else if (kind === 'top3'){ const v = srt(); if (v[v.length - 3] === v[v.length - 4]) { D.forEach(r => { r.s = K.rint(8, 19) * 5; }); continue; } const T = v[v.length - 3]; R = {path:['Правила отбора первых и последних значений', 'Первые 10 элементов…', '3'], c:'cg', test:r => r.s >= T, why:'Первые 3 элемента — три самых больших значения.'}; }
    else if (kind === 'avg'){ const avg = D.reduce((a, r) => a + r.s, 0) / D.length, A = fmtN(avg), eq = A[0] === '≈' ? '≈ ' + A.slice(1) : '= ' + A; R = {path:['Правила отбора первых и последних значений', 'Выше среднего…'], c:'cg', test:r => r.s > avg, why:`Среднее ${eq}: закрашиваются баллы больше него.`, hint:`Среднее значение ${eq}`}; }
    else {
      const sub = shuffle(['ан', 'на', 'ир', 'ал', 'ат', 'ма']).find(x => { const n = D.filter(r => r.n.toLowerCase().includes(x)).length; return n >= 2 && n <= 4; });
      if (!sub){ D.splice(0, D.length, ...cfData()); continue; }
      R = {path:['Правила выделения ячеек', 'Текст содержит…', `«${sub}»`], c:'cy', col:'A', test:r => r.n.toLowerCase().includes(sub), why:`Закрашиваются имена, в которых есть буквы «${sub}» подряд.`};
    }
    R.col = R.col || 'B';
    const n = D.filter(R.test).length;
    if (n >= 1 && n < D.length) return R;
    D.splice(0, D.length, ...cfData());
  }
}
ENT.game('condfmt', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-cf', total:8, start:build});
  const st = {};
  let ask, path, board, area, note, sh, D;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'}); path = h('div', {class:'path'}); board = h('div', {class:'board'}); area = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    g.stage.append(ask, path, board, area, note, st.go);
    const taps = K.sample(['gt', 'lt', 'btw', 'eq', 'dup', 'top3', 'avg', 'txt'], 4), types = K.sample(CF_TYPES, 2);
    const plan = [['tap', taps[0]], ['type', types[0]], ['tap', taps[1]], ['sort'], ['tap', taps[2]], ['type', types[1]], ['filter'], ['tap', taps[3]]];
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'Условное форматирование меняет только вид ячейки. Сортировка меняет порядок строк, а фильтр временно скрывает лишние.'});
      st.busy = false; [ask, path, board, area, note, st.go].forEach(x => x.replaceChildren());
      const [kind, arg] = plan[k++];
      ({tap, type, sort, filter})[kind](arg, next);
    };
    next();
  }
  function table(){
    D = D && D.length ? D : cfData();
    sh = xsheet(2, 8); board.append(sh.el);
    const hd = sh.td('A1').parentNode; hd.classList.add('hd');
    sh.td('A1').textContent = 'Имя'; sh.td('B1').textContent = 'Балл';
    D.forEach((r, i) => { const a = sh.td('A' + (i + 2)), b = sh.td('B' + (i + 2)); a.classList.add('l'); a.innerHTML = `<span class="v">${r.n}</span>`; b.innerHTML = `<span class="v">${r.s}</span>`; });
  }
  const showPath = p => { path.replaceChildren(h('i', {}, 'Условное форматирование'), ...p.flatMap((x, i) => [h('i', {}, '→'), h('span', {class:i === p.length - 1 ? 'last' : ''}, x)])); };
  function tap(kind, done){
    D = cfData();
    const R = cfRule(kind, D);
    table();
    showPath(R.path);
    ask.innerHTML = `Какие ячейки станут: <b>${CF_COL[R.c]}</b>? Отметьте их.`;
    if (R.hint) note.textContent = R.hint;
    const cells = D.map((r, i) => sh.td(R.col + (i + 2)));
    cells.forEach(td => { td.classList.add('tap'); td.onclick = () => { if (st.busy) return; g.clock(); td.classList.toggle('mark'); }; });
    const go = h('button', {class:'btn pri', type:'button', onclick:async () => {
      if (st.busy) return; st.busy = true; g.clock(); go.remove();
      cells.forEach(td => { td.classList.remove('tap'); td.onclick = null; });
      const scan = h('i', {class:'scan'}); board.append(scan);
      const B = board.getBoundingClientRect();
      let ok = true;
      for (let i = 0; i < D.length; i++){
        if (!g.alive()) return;
        const td = cells[i], r = td.getBoundingClientRect(), y = r.top - B.top + r.height / 2;
        await K.anim(scan, [{transform:`translateY(${i ? r.top - B.top - r.height / 2 : 0}px)`}, {transform:`translateY(${y}px)`}], {duration:260, fill:'forwards'});
        const want = R.test(D[i]), got = td.classList.contains('mark');
        if (want){ td.classList.add(R.c); K.pop(td.querySelector('.v'), 1.2); }
        if (want !== got){ ok = false; td.append(h('span', {class:'chk', style:'color:#dc2626'}, want ? '!' : '✗')); K.shake(td); }
        else if (want) td.append(h('span', {class:'chk', style:'color:#15803d'}, '✓'));
      }
      scan.remove();
      cells.forEach(td => td.classList.remove('mark'));
      note.innerHTML = R.why + (ok ? '' : ' <b>!</b> — пропущенная ячейка, <b>✗</b> — лишняя.');
      after(g, st, ok, 'Все ячейки угаданы!', 'Не совсем: посмотрите, какие ячейки закрасились.', done, 2300);
    }}, 'Применить правило ▶');
    st.go.append(go);
    g.say('Нажимайте на ячейки, которые закрасятся, потом — «Применить правило».');
  }
  async function type(kind, done){
    D = cfData(); table();
    ask.textContent = 'Какое условное форматирование применили к баллам?';
    const tds = D.map((r, i) => sh.td('B' + (i + 2)));
    const vs = D.map(r => r.s), lo = Math.min(...vs), hi = Math.max(...vs), fr = v => (v - lo) / (hi - lo || 1);
    const T = vs.slice().sort((a, b) => a - b)[4];
    for (let i = 0; i < tds.length; i++){
      if (!g.alive()) return;
      const td = tds[i], v = vs[i];
      if (kind === 'Гистограммы'){ const b = h('span', {class:'db', style:`width:calc((100% - 6px) * ${(.15 + .85 * fr(v)).toFixed(3)})`}); td.prepend(b); K.anim(b, [{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:500, easing:'ease-out'}); }
      else if (kind === 'Цветовые шкалы'){ td.style.background = `hsl(${Math.round(120 * fr(v))} 75% 78%)`; td.style.color = '#111'; }
      else if (kind === 'Наборы значков'){ const ic = h('span', {class:'ic'}, fr(v) > .66 ? '🟢' : fr(v) > .33 ? '🟡' : '🔴'); td.append(ic); K.anim(ic, [{transform:'translateY(-50%) scale(0)'}, {transform:'translateY(-50%) scale(1.3)'}, {transform:'translateY(-50%) scale(1)'}], 320); }
      else if (v > T){ td.classList.add('cr'); K.pop(td.querySelector('.v'), 1.2); }
      await K.wait(140);
    }
    const box = choose(g, st, CF_TYPES, kind, ok => {
      note.innerHTML = {
        'Гистограммы':'<b>Гистограммы</b> — полоска внутри ячейки: чем больше число, тем длиннее полоса.',
        'Цветовые шкалы':'<b>Цветовые шкалы</b> — плавный переход цвета: от красного (мало) до зелёного (много). Закрашены все ячейки.',
        'Наборы значков':'<b>Наборы значков</b> — значки (кружки, стрелки, флажки) в зависимости от значения.',
        'Правила выделения ячеек':`<b>Правила выделения ячеек</b> — закрашены только ячейки, подходящие под условие (здесь «больше ${T}»).`,
      }[kind];
      after(g, st, ok, kind + '.', 'Это ' + kind.toLowerCase() + '.', done, 2300);
    });
    box.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
    area.append(box);
    g.say('Посмотрите, как выглядят ячейки: полосы, цвета, значки или выделены только некоторые.');
  }
  /* FLIP: ячейки переезжают на новые строки, номера строк остаются на месте */
  async function moveRows(order){
    const rows = D.map((_, i) => [sh.td('A' + (i + 2)), sh.td('B' + (i + 2))]);
    const before = rows.map(p => p[0].getBoundingClientRect().top);
    const trs = rows.map(p => p[0].parentNode);
    order.forEach((from, to) => { trs[to].append(...rows[from]); });
    const anims = order.map((from, to) => { const dy = before[from] - before[to]; return Promise.all(rows[from].map(td => K.anim(td, [{transform:`translateY(${dy}px)`}, {transform:'none'}], {duration:900, easing:'cubic-bezier(.5,0,.3,1)'}))); });
    await Promise.all(anims);
  }
  function sort(_, done){
    D = cfData(); table();
    const mode = K.pick(['desc', 'asc', 'az']);
    const order = D.map((_, i) => i).sort((a, b) => mode === 'desc' ? D[b].s - D[a].s : mode === 'asc' ? D[a].s - D[b].s : D[a].n.localeCompare(D[b].n, 'ru'));
    const first = D[order[0]].n;
    ask.innerHTML = mode === 'az' ? 'Отсортировали по столбцу «Имя» от А до Я. Кто окажется первым?' : `Отсортировали по столбцу «Балл» ${mode === 'desc' ? 'по убыванию' : 'по возрастанию'}. Кто окажется первым?`;
    path.replaceChildren(h('i', {}, 'Данные'), h('i', {}, '→'), h('span', {class:'last'}, mode === 'az' ? 'Сортировка от А до Я' : mode === 'desc' ? 'Сортировка по убыванию' : 'Сортировка по возрастанию'));
    const others = shuffle(D.map(r => r.n).filter(n => n !== first)).slice(0, 3);
    const box = choose(g, st, shuffle([first, ...others]), first, async ok => {
      await moveRows(order);
      [...sh.el.querySelectorAll('tr')[1].querySelectorAll('td')].forEach(td => td.classList.add('okc'));
      note.innerHTML = 'Сортировка переставляет строки целиком: имя едет вместе со своим баллом.';
      after(g, st, ok, `Первым будет ${first}.`, `Первым будет ${first}.`, done, 2400);
    });
    area.append(box);
    g.say(mode === 'az' ? 'От А до Я — по алфавиту.' : mode === 'desc' ? 'По убыванию — от большего к меньшему.' : 'По возрастанию — от меньшего к большему.');
  }
  function filter(_, done){
    D = cfData(); table();
    const T = D.map(r => r.s).sort((a, b) => a - b)[K.rint(2, 4)];
    const keep = D.filter(r => r.s >= T).length;
    ask.innerHTML = `Включили фильтр: «Балл» <b>больше или равно ${T}</b>. Сколько учеников останется видно?`;
    path.replaceChildren(h('i', {}, 'Данные'), h('i', {}, '→'), h('span', {}, 'Фильтр'), h('i', {}, '→'), h('span', {class:'last'}, `≥ ${T}`));
    const opts = [keep, D.length - keep, keep + 1, keep - 1].filter((x, i, a) => x > 0 && x <= D.length && a.indexOf(x) === i);
    for (let d = 2; opts.length < 4; d++) if (!opts.includes(keep + d) && keep + d <= D.length) opts.push(keep + d); else if (!opts.includes(keep - d) && keep - d > 0) opts.push(keep - d);
    const box = choose(g, st, shuffle(opts.slice(0, 4)), keep, async ok => {
      const hide = [];
      D.forEach((r, i) => { const tr = sh.td('A' + (i + 2)).parentNode; if (r.s < T) hide.push(tr); else tr.firstChild.classList.add('flt'); });
      await Promise.all(hide.map(tr => K.anim(tr, [{opacity:1}, {opacity:0}], {duration:450, fill:'forwards'})));
      hide.forEach(tr => { tr.style.display = 'none'; });
      const gone = hide.map(tr => tr.firstChild.textContent);
      note.innerHTML = `Строки ${gone.join(', ')} не удалены, а только скрыты — смотрите, номера строк идут с пропусками.`;
      after(g, st, ok, `Останется ${keep}.`, `Останется ${keep}.`, done, 2600);
    }, String);
    area.append(box);
    g.say('Фильтр прячет строки, которые не подходят под условие.');
  }
  g.start();
}});

/* ===================== 4-8 Фабрика диаграмм ===================== */
K.css('kg-ch-css', `
.kg-ch .scen{text-align:center;max-width:600px;margin:0 auto 8px;font-size:15.5px;line-height:1.45}
.kg-ch .dt{display:flex;justify-content:center;margin:0 auto 6px;overflow-x:auto}
.kg-ch .dt .xs{width:auto;max-width:none;margin:0;font-size:13px}
.kg-ch .dt .xs td{min-width:38px;padding:0 6px;height:30px}
.kg-ch .dt .xs td.hot{background:#fde68a;color:#111}
.kg-ch .chart{display:block;width:100%;max-width:460px;margin:4px auto 0;height:auto;overflow:visible}
.kg-ch .chart text{font:600 11px "Golos Text",sans-serif;fill:var(--ink)}
.kg-ch .chart .ttl{font-size:14px;font-weight:800}
.kg-ch .chart .ax{stroke:var(--mut);stroke-width:1.5}
.kg-ch .chart .gr{stroke:var(--line);stroke-width:1}
.kg-ch .chart .cbar{transform-box:fill-box}
.kg-ch .chart .hl{fill:transparent;stroke:none}
.kg-ch .chart.tap g.el{cursor:pointer}
.kg-ch .chart g.el.on .hl{stroke:#16a34a;stroke-width:2.5;fill:rgba(22,163,74,.12)}
.kg-ch .chart g.el.no .hl{stroke:#ef4444;stroke-width:2.5;fill:rgba(239,68,68,.1)}
.kg-ch .chart g.el.on .cbar{stroke:#16a34a;stroke-width:3}
.kg-ch .chart g.el.no .cbar{stroke:#ef4444;stroke-width:3}
.kg-ch .kg-opt svg{display:block;margin:0 auto 4px;width:46px;height:32px}
.kg-ch .spk{display:flex;justify-content:center;margin-top:8px}
.kg-ch .spk .xs{width:auto;margin:0}
.kg-ch .spk .xs td{min-width:44px;height:42px}
.kg-ch .spk .xs td.sp{min-width:110px;padding:2px 6px}
.kg-ch .spk svg{display:block;width:100%;height:34px;overflow:visible}
@container (max-width:520px){ .kg-ch .chart text{font-size:12px} }
`);
const CH_C = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
const CH_NAME = {col:'Гистограмма', bar:'Линейчатая', line:'График', pie:'Круговая', scatter:'Точечная'};
const CH_ICON = {
  col:'<svg viewBox="0 0 40 28"><g fill="#3b82f6"><rect x="5" y="14" width="7" height="12"/><rect x="16" y="5" width="7" height="21"/><rect x="27" y="10" width="7" height="16"/></g></svg>',
  bar:'<svg viewBox="0 0 40 28"><g fill="#f59e0b"><rect x="4" y="3" width="22" height="6"/><rect x="4" y="11" width="32" height="6"/><rect x="4" y="19" width="15" height="6"/></g></svg>',
  line:'<svg viewBox="0 0 40 28"><polyline points="3,22 12,14 20,17 28,7 37,10" fill="none" stroke="#10b981" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  pie:'<svg viewBox="0 0 40 28"><circle cx="20" cy="14" r="12" fill="#8b5cf6"/><path d="M20 14 L20 2 A12 12 0 0 1 31.4 17.7 Z" fill="#ec4899"/></svg>',
  scatter:'<svg viewBox="0 0 40 28"><g fill="#ef4444"><circle cx="6" cy="23" r="2.6"/><circle cx="13" cy="18" r="2.6"/><circle cx="20" cy="15" r="2.6"/><circle cx="27" cy="9" r="2.6"/><circle cx="34" cy="5" r="2.6"/></g></svg>',
};
const CH_TASKS = [
  {k:'pie', q:'Семья тратит деньги так: еда — 40%, жильё — 30%, транспорт — 20%, другое — 10%. Нужно показать доли от целого.', title:'Расходы семьи', labels:['Еда', 'Жильё', 'Транспорт', 'Другое'], vals:[40, 30, 20, 10]},
  {k:'pie', q:'За контрольную: «5» получили 8 учеников, «4» — 12, «3» — 5. Какую часть класса составляет каждая оценка?', title:'Оценки класса', labels:['«5»', '«4»', '«3»'], vals:[8, 12, 5]},
  {k:'line', q:'Температура воздуха каждый день недели. Нужно показать, как она менялась со временем.', title:'Температура, °C', labels:['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], vals:[-3, 1, 4, 2, 6, 9, 7]},
  {k:'line', q:'Курс доллара за полгода по месяцам. Нужно увидеть тенденцию: растёт он или падает.', title:'Курс доллара, ₸', labels:['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'], vals:[450, 455, 470, 462, 480, 495]},
  {k:'col', q:'Сколько учеников в пяти классах параллели. Нужно сравнить классы между собой.', title:'Ученики в классах', labels:['7А', '7Б', '7В', '7Г', '7Д'], vals:[24, 28, 22, 27, 25], no:'bar'},
  {k:'col', q:'Продажи четырёх магазинов за месяц. Нужно сравнить магазины вертикальными столбцами.', title:'Продажи, млн ₸', labels:['Магазин 1', 'Магазин 2', 'Магазин 3', 'Магазин 4'], vals:[12, 18, 9, 15], no:'bar'},
  {k:'bar', q:'Популярность языков программирования. Нужно сравнить их горизонтальными полосами.', title:'Языки программирования', labels:['Python', 'Java', 'C++', 'JavaScript'], vals:[30, 22, 18, 26]},
  {k:'scatter', q:'Точки (x; y) для функции y = x². Нужно показать зависимость y от x.', title:'y = x²', xs:[-3, -2, -1, 0, 1, 2, 3], vals:[9, 4, 1, 0, 1, 4, 9]},
  {k:'scatter', q:'Рост и вес восьми учеников — пары чисел. Есть ли зависимость веса от роста?', title:'Рост и вес', xs:[150, 155, 158, 162, 165, 170, 174, 180], vals:[42, 45, 50, 52, 55, 60, 63, 70]},
];
const CH_EL = {title:'название диаграммы', legend:'легенду', yaxis:'вертикальную ось значений', xaxis:'горизонтальную ось категорий', labels:'подписи данных', grid:'линии сетки', series1:'ряд данных «2024»', series0:'ряд данных «2023»'};
const CH_NOM = {title:'название диаграммы', legend:'легенда', yaxis:'вертикальная ось значений', xaxis:'горизонтальная ось категорий', labels:'подписи данных', grid:'линии сетки', series1:'ряд данных «2024»', series0:'ряд данных «2023»'};
const niceMax = m => { const p = 10 ** Math.floor(Math.log10(m)), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
/* рисует диаграмму; d = {labels, series:[{name, vals}], xs} */
function chartSvg(kind, d, o = {}){
  const S = K.s, W = 360, H = 232;
  const svg = S('svg', {class:'chart', viewBox:`0 0 ${W} ${H}`, role:'img', 'aria-label':o.title || 'Диаграмма'});
  const legend = o.legend || kind === 'pie';
  const x0 = kind === 'bar' ? 78 : 42, y0 = o.title ? 36 : 14, x1 = W - (legend ? 92 : 16), y1 = H - 30;
  const grp = (el, ...kids) => { const g = S('g', {class:'el', 'data-el':el}, ...kids); svg.append(g); return g; };
  const anim = [];
  const ser = d.series;
  if (o.title) grp('title', S('text', {class:'ttl', x:(x0 + x1) / 2, y:22, 'text-anchor':'middle'}, o.title));
  if (kind === 'pie'){
    const vals = ser[0].vals, tot = vals.reduce((a, b) => a + b, 0), cx = (x0 + x1) / 2 - 10, cy = (y0 + y1) / 2 + 4, r = Math.min(x1 - x0, y1 - y0) / 2;
    let a0 = -Math.PI / 2;
    const g = grp('series0');
    vals.forEach((v, i) => {
      const a1 = a0 + v / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      const p = S('path', {d:`M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 ${big} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`, fill:CH_C[i], stroke:'var(--card)', 'stroke-width':2, style:`transform-origin:${cx}px ${cy}px`});
      g.append(p);
      const m = (a0 + a1) / 2, t = S('text', {x:cx + r * .62 * Math.cos(m), y:cy + r * .62 * Math.sin(m) + 4, 'text-anchor':'middle', style:'fill:#fff;font-weight:800'}, Math.round(v / tot * 100) + '%');
      g.append(t);
      anim.push(() => K.anim(p, [{transform:'scale(0) rotate(-30deg)', opacity:0}, {transform:'none', opacity:1}], {duration:520, delay:i * 220, easing:'cubic-bezier(.3,1.2,.6,1)', fill:'backwards'}));
      anim.push(() => K.anim(t, [{opacity:0}, {opacity:1}], {duration:300, delay:vals.length * 220 + 200, fill:'backwards'}));
      a0 = a1;
    });
    const lg = grp('legend');
    d.labels.forEach((l, i) => { lg.append(S('rect', {x:x1 + 14, y:y0 + 14 + i * 20, width:11, height:11, rx:2, fill:CH_C[i]}), S('text', {x:x1 + 30, y:y0 + 24 + i * 20}, l)); });
    return {svg, run:() => anim.forEach(f => f())};
  }
  const all = ser.flatMap(s => s.vals), mn = Math.min(...all), hiV = Math.max(...all);
  const free = (kind === 'line' || kind === 'scatter') && mn > 0 && mn > hiV - mn;
  const lo = free ? mn : Math.min(0, mn), tick = niceMax((hiV - lo) / 5);
  const vmin = free ? Math.floor((lo - tick / 2) / tick) * tick : Math.floor(lo / tick) * tick, vmax = Math.ceil(hiV / tick) * tick;
  const steps = Math.round((vmax - vmin) / tick);
  const horiz = kind === 'bar';
  const vy = v => y1 - (v - vmin) / (vmax - vmin) * (y1 - y0), vx = v => x0 + (v - vmin) / (vmax - vmin) * (x1 - x0);
  const grid = grp('grid'), yax = grp('yaxis'), xax = grp('xaxis');
  for (let i = 0; i <= steps; i++){
    const v = vmin + tick * i, lab = numTxt(Math.round(v * 100) / 100);
    if (horiz){ const x = vx(v); if (i) grid.append(S('line', {class:'gr', x1:x, x2:x, y1:y0, y2:y1})); xax.append(S('text', {x, y:y1 + 15, 'text-anchor':'middle'}, lab)); }
    else { const y = vy(v); if (i) grid.append(S('line', {class:'gr', x1:x0, x2:x1, y1:y, y2:y})); yax.append(S('text', {x:x0 - 6, y:y + 4, 'text-anchor':'end'}, lab)); }
  }
  if (horiz){ yax.append(S('line', {class:'ax', x1:x0, x2:x0, y1:y0, y2:y1})); xax.prepend(S('line', {class:'ax', x1:x0, x2:x1, y1:y1, y2:y1})); }
  else { const y = vy(vmin > 0 ? vmin : 0); yax.prepend(S('line', {class:'ax', x1:x0, x2:x0, y1:y0, y2:y1})); xax.append(S('line', {class:'ax', x1:x0, x2:x1, y1:y, y2:y})); }
  const n = (d.xs || d.labels).length;
  if (kind === 'scatter'){
    const xs = d.xs, xl = Math.min(...xs), xh = Math.max(...xs), px = v => x0 + 14 + (v - xl) / (xh - xl) * (x1 - x0 - 28);
    [xl, (xl + xh) / 2, xh].forEach(v => xax.append(S('text', {x:px(v), y:y1 + 15, 'text-anchor':'middle'}, numTxt(Math.round(v * 10) / 10))));
    const g = grp('series0');
    xs.forEach((x, i) => { const c = S('circle', {cx:px(x), cy:vy(ser[0].vals[i]), r:5, fill:CH_C[3], style:'transform-box:fill-box;transform-origin:center'}); g.append(c); anim.push(() => K.anim(c, [{transform:'scale(0)'}, {transform:'scale(1.4)'}, {transform:'none'}], {duration:380, delay:i * 120, fill:'backwards'})); });
    return {svg, run:() => anim.forEach(f => f())};
  }
  const band = (horiz ? (y1 - y0) : (x1 - x0)) / n;
  d.labels.forEach((l, i) => {
    if (horiz) yax.append(S('text', {x:x0 - 6, y:y0 + band * (i + .5) + 4, 'text-anchor':'end'}, l));
    else xax.append(S('text', {x:x0 + band * (i + .5), y:y1 + 15, 'text-anchor':'middle'}, l));
  });
  const labs = o.labels ? grp('labels') : null;
  ser.forEach((s, j) => {
    const g = grp('series' + j), col = CH_C[j];
    if (kind === 'line'){
      const pts = s.vals.map((v, i) => [x0 + band * (i + .5), vy(v)]);
      const pl = S('polyline', {points:pts.map(p => p.join(',')).join(' '), fill:'none', stroke:col, 'stroke-width':3, 'stroke-linejoin':'round', 'stroke-linecap':'round', pathLength:1, 'stroke-dasharray':1});
      g.append(pl);
      anim.push(() => K.anim(pl, [{strokeDashoffset:1}, {strokeDashoffset:0}], {duration:1100, easing:'ease-in-out', fill:'backwards'}));
      pts.forEach(([x, y], i) => { const c = S('circle', {cx:x, cy:y, r:4, fill:col, style:'transform-box:fill-box;transform-origin:center'}); g.append(c); anim.push(() => K.anim(c, [{transform:'scale(0)'}, {transform:'none'}], {duration:250, delay:i * 1100 / pts.length, fill:'backwards'})); });
      return;
    }
    const bw = band * .7 / ser.length;
    s.vals.forEach((v, i) => {
      const a = (horiz ? y0 : x0) + band * i + band * .15 + bw * j;
      const r = horiz ? S('rect', {class:'cbar', x:x0, y:a, width:vx(v) - x0, height:bw - 1, fill:col, style:'transform-origin:left center'}) : S('rect', {class:'cbar', x:a, y:vy(Math.max(v, 0)), width:bw - 1, height:Math.abs(vy(v) - vy(0)), fill:col, rx:2, style:`transform-origin:${v >= 0 ? 'bottom' : 'top'} center`});
      g.append(r);
      anim.push(() => K.anim(r, [{transform:horiz ? 'scaleX(0)' : 'scaleY(0)'}, {transform:'none'}], {duration:650, delay:i * 110 + j * 60, easing:'cubic-bezier(.3,1.2,.6,1)', fill:'backwards'}));
      if (labs){ const t = S('text', {x:horiz ? vx(v) + 4 : a + (bw - 1) / 2, y:horiz ? a + bw / 2 + 3 : vy(v) - 4, 'text-anchor':horiz ? 'start' : 'middle', style:'font-size:9.5px'}, numTxt(v)); labs.append(t); anim.push(() => K.anim(t, [{opacity:0}, {opacity:1}], {duration:300, delay:900, fill:'backwards'})); }
    });
  });
  if (labs) svg.append(labs);
  if (legend){
    const lg = grp('legend');
    ser.forEach((s, j) => { lg.append(S('rect', {x:x1 + 14, y:y0 + 14 + j * 20, width:11, height:11, rx:2, fill:CH_C[j]}), S('text', {x:x1 + 30, y:y0 + 24 + j * 20}, s.name)); });
  }
  return {svg, run:() => anim.forEach(f => f())};
}
/* прозрачные «ловушки» для нажатий поверх каждого элемента */
function chartHits(svg){
  for (const g of svg.querySelectorAll('g.el')){
    const el = g.dataset.el;
    if (el.startsWith('series')) continue;
    for (const k of el === 'labels' ? [...g.querySelectorAll('text')] : [g]){
      const b = k.getBBox(), pad = el === 'labels' ? 3 : 5;
      g.prepend(K.s('rect', {class:'hl', x:b.x - pad, y:b.y - pad, width:b.width + pad * 2, height:b.height + pad * 2, rx:5}));
    }
  }
}
ENT.game('charts', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-ch', total:8, start:build});
  const st = {};
  let ask, scen, board, area, note;
  function build(){
    st.busy = false;
    ask = h('div', {class:'ask'}); scen = h('div', {class:'scen'}); board = h('div'); area = h('div'); note = h('div', {class:'xn'}); st.go = h('div', {class:'go'});
    g.stage.append(ask, scen, board, area, note, st.go);
    const ty = K.sample(CH_TASKS.filter(t => t.k !== 'scatter'), 3).concat(K.sample(CH_TASKS.filter(t => t.k === 'scatter'), 1));
    shuffle(ty);
    const els = K.sample(Object.keys(CH_EL), 3);
    const plan = [['type', ty[0]], ['tap', els[0]], ['type', ty[1]], ['tap', els[1]], [K.pick(['update', 'spark'])], ['type', ty[2]], ['tap', els[2]], ['type', ty[3]]];
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'Доли целого — круговая, изменения во времени — график, сравнение — гистограмма или линейчатая, зависимость y от x — точечная.'});
      st.busy = false; [ask, scen, board, area, note, st.go].forEach(x => x.replaceChildren());
      const [kind, arg] = plan[k++];
      ({type, tap, update, spark})[kind](arg, next);
    };
    next();
  }
  function dataTable(labels, vals){
    const t = h('table', {class:'xs'});
    t.append(h('tr', {}, ...labels.map(l => h('td', {class:'c'}, String(l)))), h('tr', {}, ...vals.map(v => h('td', {class:'c'}, numTxt(v)))));
    return h('div', {class:'dt'}, t);
  }
  function type(t, done){
    ask.textContent = 'Какую диаграмму построить?';
    scen.textContent = t.q;
    board.append(dataTable(t.xs || t.labels, t.vals));
    const kinds = [t.k, ...shuffle(Object.keys(CH_NAME).filter(k => k !== t.k && k !== t.no)).slice(0, 3)];
    const list = shuffle(kinds);
    const box = choose(g, st, list, t.k, ok => {
      const c = chartSvg(t.k, {labels:t.labels, xs:t.xs, series:[{name:t.title, vals:t.vals}]}, {title:t.title});
      board.append(c.svg); c.run();
      note.innerHTML = {pie:'<b>Круговая</b> показывает доли от целого (всё вместе — 100%).', line:'<b>График</b> показывает, как величина меняется со временем.', col:'<b>Гистограмма</b> сравнивает значения по категориям вертикальными столбцами.', bar:'<b>Линейчатая</b> — та же гистограмма, только полосы горизонтальные.', scatter:'<b>Точечная</b> показывает зависимость между двумя величинами (x; y).'}[t.k];
      after(g, st, ok, `Тип «${CH_NAME[t.k]}»!`, `Здесь подходит тип «${CH_NAME[t.k]}».`, done, 2600);
    }, k => CH_ICON[k] + CH_NAME[k]);
    area.append(box);
    g.say('Подумайте, что нужно показать: доли, изменение во времени, сравнение или зависимость.');
  }
  const salesData = () => ({labels:['I кв.', 'II кв.', 'III кв.', 'IV кв.'], series:[{name:'2023', vals:[12, 15, 9, 14]}, {name:'2024', vals:[14, 18, 13, 20]}]});
  function tap(elName, done){
    ask.innerHTML = `Нажмите на <b>${CH_EL[elName]}</b>`;
    const c = chartSvg('col', salesData(), {title:'Продажи по кварталам', legend:true, labels:true});
    c.svg.classList.add('tap');
    board.append(c.svg); chartHits(c.svg); c.run();
    c.svg.addEventListener('click', e => {
      const gEl = e.target.closest('g.el');
      if (!gEl || st.busy) return;
      st.busy = true; g.clock();
      const got = gEl.dataset.el, ok = got === elName;
      const right = c.svg.querySelector(`g.el[data-el="${elName}"]`);
      right.classList.add('on'); K.pop(right, 1.03);
      if (!ok){ gEl.classList.add('no'); K.shake(gEl); }
      note.innerHTML = ok ? `Да, это ${CH_NOM[elName]}.` : `Вы нажали: ${CH_NOM[got] || 'другой элемент'}. А ${CH_NOM[elName]} — в зелёной рамке.`;
      after(g, st, ok, 'Верно!', 'Не тот элемент.', done, 1800);
    });
    g.say('Легенда — пояснение цветов рядов. Подписи данных — числа на столбцах. Ось значений — с числами, ось категорий — с названиями.');
  }
  function update(_, done){
    ask.textContent = 'Число в таблице изменили. Что будет с диаграммой?';
    const d = {labels:['Пн', 'Вт', 'Ср', 'Чт'], series:[{name:'Посетители', vals:[12, 18, 9, 15]}]};
    const tb = dataTable(d.labels, d.series[0].vals); board.append(tb);
    const c = chartSvg('col', d, {title:'Посетители сайта', labels:true}); board.append(c.svg); c.run();
    const R = 'Обновится сама';
    const box = choose(g, st, shuffle([R, 'Нужно построить заново', 'Диаграмма удалится', 'Ничего не изменится']), R, async ok => {
      const td = tb.querySelectorAll('tr')[1].children[2];
      td.textContent = '24'; td.classList.add('hot'); K.pop(td, 1.3);
      await K.wait(400);
      d.series[0].vals[2] = 24;
      const c2 = chartSvg('col', d, {title:'Посетители сайта', labels:true});
      c.svg.replaceWith(c2.svg);
      const bar = c2.svg.querySelectorAll('rect.cbar')[2];
      K.anim(bar, [{transform:`scaleY(${9 / 24})`}, {transform:'none'}], {duration:800, easing:'cubic-bezier(.3,1.4,.6,1)'});
      note.innerHTML = 'Диаграмма связана с таблицей: изменили число — столбец сразу вырос.';
      after(g, st, ok, 'Обновится сама!', 'Диаграмма обновляется сама.', done, 2400);
    });
    area.append(box);
    g.say('Диаграмма строится по данным таблицы.');
  }
  function spark(_, done){
    ask.textContent = 'Как называется мини-диаграмма прямо внутри одной ячейки?';
    const vals = [5, 8, 6, 11, 9, 14];
    const t = h('table', {class:'xs'}), sp = h('td', {class:'sp'});
    t.append(h('tr', {}, ...vals.map(v => h('td', {class:'c'}, String(v))), sp));
    board.append(h('div', {class:'spk'}, t));
    const R = 'Спарклайн';
    const box = choose(g, st, shuffle([R, 'Легенда', 'Подпись данных', 'Гистограмма']), R, ok => {
      const S = K.s, mx = Math.max(...vals), mn = Math.min(...vals);
      const pl = S('polyline', {points:vals.map((v, i) => `${4 + i * 92 / (vals.length - 1)},${30 - (v - mn) / (mx - mn) * 26}`).join(' '), fill:'none', stroke:'#16a34a', 'stroke-width':2.5, 'stroke-linejoin':'round', pathLength:1, 'stroke-dasharray':1});
      sp.append(S('svg', {viewBox:'0 0 100 34', preserveAspectRatio:'none'}, pl));
      K.anim(pl, [{strokeDashoffset:1}, {strokeDashoffset:0}], {duration:900, easing:'ease-in-out', fill:'backwards'});
      note.innerHTML = '<b>Спарклайн</b> — маленькая диаграмма в одной ячейке (Вставка → Спарклайны): график, гистограмма или выигрыш/проигрыш.';
      after(g, st, ok, 'Спарклайн!', 'Это спарклайн.', done, 2400);
    });
    area.append(box);
  }
  g.start();
}});


/* ---------- общее для игр раздела ---------- */
K.css('kg-m4-css', `
.kg-m4 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-m4 .ask code,.kg-m4 .kg-opt code,.kg-m4 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-m4 .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:12px auto 0}
.kg-m4 .kg-btns.k4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:600px}
.kg-m4 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-m4 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-m4 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-m4 .xn b{color:var(--ink)}
.kg-m4 .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:540px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-m4 .tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto 8px}
.kg-m4 .tl.t2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:400px}
.kg-m4 .tl.t4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px}
.kg-m4 .tile{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,box-shadow .2s,opacity .25s}
.kg-m4 .tile i{font-style:normal;font-size:28px;line-height:34px}
.kg-m4 .tile b{font-size:13.5px;line-height:1.25;overflow-wrap:anywhere}
.kg-m4 .tile small{font-size:12px;color:var(--mut);line-height:1.25}
.kg-m4 .tile[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-m4 .tile[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-m4 .tile.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-m4 .tile.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-m4 .tile.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-m4 .tile.miss{border-color:#16a34a;border-style:dashed}
.kg-m4 .tile.dim{opacity:.4}
.kg-m4 .tile .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m4 .tile .mk.r{background:#dc2626}
.kg-m4 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m4 .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:560px;margin:8px auto 0}
.kg-m4 .chain .st9{padding:4px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;opacity:.35;transition:opacity .3s,border-color .3s,background .3s}
.kg-m4 .chain .st9.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-m4 .chain .ar9{color:var(--mut);opacity:.35;transition:opacity .3s}
.kg-m4 .chain .ar9.on{opacity:1}
@container (max-width:520px){
  .kg-m4 .kg-btns,.kg-m4 .kg-btns.k4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m4 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-m4 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-m4 .tl.t4,.kg-m4 .tl:not(.t2):not(.m3){grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m4 .tile i{font-size:24px;line-height:30px}
  .kg-m4 .tile b{font-size:12.5px}
  .kg-m4 .tile small{font-size:11px}
  .kg-m4 .exm{font-size:14px}
}
`);
function frameH(g){
  const F = {ask:h('div', {class:'ask'}), scene:h('div'), area:h('div'), note:h('div', {class:'xn'}), go:h('div', {class:'go'})};
  g.stage.append(F.ask, F.scene, F.area, F.note, F.go);
  F.clear = () => [F.ask, F.scene, F.area, F.note, F.go].forEach(x => x.replaceChildren());
  return F;
}
const uniqH = a => a.filter((x, i) => a.indexOf(x) === i);
/* длинные варианты на телефоне — в одну колонку */
const lngH = box => { if ([...box.children].some(b => b.textContent.trim().length > 12)) box.classList.add('lng'); return box; };
const chooseH = (...a) => lngH(K.choose(...a));
function fill4H(right, cands, more = () => K.rint(0, 30)){
  const r = String(right), o = uniqH([r, ...cands.map(String).filter(x => x.trim() !== '')]);
  for (let i = 0; o.length < 4 && i < 60; i++){ const m = String(more()); if (m.trim() !== '' && !o.includes(m)) o.push(m); }
  return shuffle(o.slice(0, 4));
}
/* плитки: [{k, i (значок), b (подпись), s (мелкий текст)}] → {el, T: {k: плитка}} */
function tilesH(list, cls = ''){
  const T = {};
  const el = h('div', {class:'tl ' + cls}, ...list.map(x => (T[x.k] = h('div', {class:'tile'}, h('i', {}, x.i), h('b', {}, x.b), x.s ? h('small', {}, x.s) : ''))));
  return {el, T};
}
/* выбор нажатием: list — элементы, right — верный; onPick(ok, el) */
function tapPickH(g, st, list, right, onPick){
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
function multiPickH(g, st, F, list, good, onCheck, label = 'Проверить'){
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
async function chipFlyH(root, from, to, text, o = {}){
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
async function chainShowH(box, steps, ms = 420){
  const el = h('div', {class:'chain'}), parts = [];
  steps.forEach((s, i) => { if (i) parts.push(el.appendChild(h('span', {class:'ar9'}, '→'))); parts.push(el.appendChild(h('span', {class:'st9'}, s))); });
  box.append(el);
  for (const p of parts){ p.classList.add('on'); if (p.classList.contains('st9')) K.pop(p); await K.wait(p.classList.contains('st9') ? ms : 120); }
  return el;
}
/* число плавно меняется от a до b */
function countToH(el, a, b, ms = 900, fmt = n => n.toLocaleString('ru-RU')){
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
async function typeInH(el, text, ms = 40){
  if (K.calm()){ el.textContent = text; return; }
  el.textContent = '';
  for (const c of Array.from(text)){ if (!el.isConnected) return; el.textContent += c; await K.wait(ms); }
}
/* плавная перестановка: change() меняет порядок элементов, а они «переезжают» на новые места */
function flipH(els, change, ms = 320){
  const r0 = new Map(els.map(e => [e, e.getBoundingClientRect()]));
  change();
  for (const e of els){ const a = r0.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) K.anim(e, [{transform:`translate(${dx}px,${dy}px)`}, {transform:'none'}], {duration:ms, easing:'ease-out'}); }
}

/* ===================== 4-5 Копировальный аппарат: относительные, абсолютные и смешанные ссылки ===================== */
K.css('kg-cp4-css', `
.kg-cp4 .xs{max-width:400px}
.kg-cp4 .xs td{text-align:center;font-weight:700;transition:background .2s,box-shadow .2s}
.kg-cp4 .xs td.src4{box-shadow:inset 0 0 0 3px #16a34a;animation:kgcp-src 1s ease-in-out infinite}
@keyframes kgcp-src{50%{box-shadow:inset 0 0 0 1px #16a34a}}
.kg-cp4 .xs td.pth4{background:rgba(124,58,237,.16)}
.kg-cp4 .xs td.tg4{box-shadow:inset 0 0 0 3px #7c3aed;background:rgba(124,58,237,.1)}
.kg-cp4 .xs td.rf4c{background:#fef3c7}
[data-theme=dark] .kg-cp4 .xs td.rf4c{background:#713f12}
.kg-cp4 .xs td[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-cp4 .xs td[data-tap]:hover{box-shadow:inset 0 0 0 2px #a78bfa} }
.kg-cp4 .xs td.okc4{background:#dcfce7;box-shadow:inset 0 0 0 3px #16a34a}
.kg-cp4 .xs td.badc4{background:#fee2e2;box-shadow:inset 0 0 0 3px #dc2626}
[data-theme=dark] .kg-cp4 .xs td.okc4{background:#14532d}
[data-theme=dark] .kg-cp4 .xs td.badc4{background:#7f1d1d}
.kg-cp4 .xs td small{font:600 11px/1 "Golos Text",sans-serif;color:var(--mut)}
.kg-cp4 .bar4{display:flex;align-items:center;justify-content:center;gap:8px;max-width:400px;margin:0 auto 8px;padding:4px 10px;border:1px solid var(--line);border-radius:10px;background:var(--card)}
.kg-cp4 .bar4 .nm4{min-width:38px;padding:3px 6px;border-radius:6px;background:var(--soft);color:var(--mut);font:800 14px/1.2 "JetBrains Mono",ui-monospace,monospace;text-align:center}
.kg-cp4 .bar4 i{font-style:italic;font-weight:800;color:#16a34a}
.kg-cp4 .fx4{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;font:800 20px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;padding-top:14px;min-height:26px}
.kg-cp4 .fx4 .rf4{display:inline-flex;align-items:flex-end;padding:0 2px;border-radius:6px;transition:background .2s}
.kg-cp4 .fx4 .rf4.on{background:rgba(245,158,11,.25)}
.kg-cp4 .pc4{position:relative;display:inline-block}
.kg-cp4 .pc4.lk::after{content:'🔒';position:absolute;left:50%;top:-15px;transform:translateX(-50%);font-size:11px;line-height:1}
.kg-cp4 .dl4{color:#dc2626}
.kg-cp4 .sh4{text-align:center;font-weight:800;font-size:15px;min-height:22px;color:#7c3aed;margin:2px auto 4px}
.kg-cp4 .big4{display:flex;justify-content:center;align-items:center;gap:18px;margin:8px auto}
.kg-cp4 .big4 .fx4{font-size:34px;padding-top:20px}
.kg-cp4 .big4 .pc4.lk::after{font-size:16px;top:-21px}
.kg-cp4 .pc4.mvc::before,.kg-cp4 .pc4.mvr::before{position:absolute;left:50%;bottom:-17px;transform:translateX(-50%);font:800 14px/1 Arial,Helvetica,sans-serif;color:#7c3aed;animation:kgcp-mv .8s ease-in-out infinite}
.kg-cp4 .pc4.mvc::before{content:'↔'}
.kg-cp4 .pc4.mvr::before{content:'↕'}
@keyframes kgcp-mv{50%{transform:translateX(-50%) scale(1.35)}}
.kg-cp4 .key4{display:inline-grid;place-items:center;min-width:58px;height:46px;border-radius:10px;border:2px solid var(--line);border-bottom-width:6px;background:var(--card);font:800 18px/1 Arial,Helvetica,sans-serif;transition:transform .08s,border-bottom-width .08s}
.kg-cp4 .key4.dn{transform:translateY(4px);border-bottom-width:2px;background:rgba(124,58,237,.15)}
.kg-cp4 .cyc4{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:4px auto;font:800 14px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-cp4 .cyc4 span{padding:4px 7px;border-radius:8px;border:2px solid var(--line);opacity:.45;transition:opacity .2s,border-color .2s,background .2s}
.kg-cp4 .cyc4 span.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.12)}
@container (max-width:520px){
  .kg-cp4 .fx4{font-size:17px}
  .kg-cp4 .big4 .fx4{font-size:28px}
  .kg-cp4 .bar4{gap:5px;padding:4px 6px}
  .kg-cp4 .xs td small{font-size:9.5px}
}
`);
const shift4 = (f, dc, dr, nc = 6, nr = 6) => f.replace(/(\$?)([A-J])(\$?)(\d+)/g, (m, a, c, b, r) => {
  const ci = COLS.indexOf(c) + (a ? 0 : dc), ri = +r + (b ? 0 : dr);
  return ci < 0 || ci >= nc || ri < 1 || ri > nr ? '#ССЫЛКА!' : a + COLS[ci] + b + ri;
});
/* «наоборот»: сдвигаются только части со знаком $ — частая ошибка */
const shiftInv4 = (f, dc, dr) => f.replace(/(\$?)([A-J])(\$?)(\d+)/g, (m, a, c, b, r) => { const ci = COLS.indexOf(c) + (a ? dc : 0), ri = +r + (b ? dr : 0); return ci < 0 || ci > 9 || ri < 1 ? m : a + COLS[ci] + b + ri; });
const xv4 = (f, V) => xeval(f.replace(/\$/g, ''), V);
const mkRef4 = (k, c, r) => (k === 'abs' || k === 'col' ? '$' : '') + COLS[c] + (k === 'abs' || k === 'row' ? '$' : '') + r;
const REFN4 = {rel:'относительная', abs:'абсолютная', col:'смешанная: закреплён столбец', row:'смешанная: закреплена строка'};
const deltaTxt4 = (dc, dr) => [dc ? `${dc > 0 ? '→' : '←'} ${Math.abs(dc)} ${K.plural(Math.abs(dc), ['столбец', 'столбца', 'столбцов'])}` : '', dr ? `${dr > 0 ? '↓' : '↑'} ${Math.abs(dr)} ${K.plural(Math.abs(dr), ['строка', 'строки', 'строк'])}` : ''].filter(Boolean).join(', ');
/* задача на копирование: формула из двух ссылок заданных видов */
function copyTask4(kinds, o = {}){
  for (let t = 0; t < 400; t++){
    const refs = kinds.map(k => mkRef4(k, K.rint(0, 3), K.rint(1, 4)));
    if (refs[0].replace(/\$/g, '') === refs[1].replace(/\$/g, '')) continue;
    const f = '=' + refs[0] + K.pick(['+', '-', '*']) + refs[1];
    const src = o.src || addr(K.rint(2, 5), K.rint(1, 4)), tgt = addr(o.col != null ? o.col : K.rint(0, 5), K.rint(1, 6));
    const [c1, r1] = parseA(src), [c2, r2] = parseA(tgt), dc = c2 - c1, dr = r2 - r1;
    if (tgt === src || (o.both && (!dc || !dr))) continue;
    const nf = shift4(f, dc, dr), plain = s => s.replace(/\$/g, '').match(/[A-J]\d+/g);
    if (nf.includes('#') || nf === f || plain(f).includes(src) || plain(nf).includes(tgt)) continue;
    return {f, src, tgt, dc, dr, nf};
  }
  return {f:'=B2+C2', src:'D2', tgt:'D4', dc:0, dr:2, nf:'=B4+C4'};
}
/* формула по частям: ссылки — отдельные «колёсики» буквы и числа */
function fxView4(f){
  const el = h('div', {class:'fx4'}), refs = [];
  let last = 0;
  f.replace(/(\$?)([A-J])(\$?)(\d+)/g, (m, a, c, b, r, off) => {
    if (off > last) el.append(h('span', {}, f.slice(last, off)));
    const col = h('span', {class:'pc4'}, c), row = h('span', {class:'pc4'}, r);
    const sp = h('span', {class:'rf4'}, ...(a ? [h('span', {class:'dl4'}, '$')] : []), col, ...(b ? [h('span', {class:'dl4'}, '$')] : []), row);
    el.append(sp); refs.push({sp, col, row, a:!!a, b:!!b, c, r:+r});
    last = off + m.length; return m;
  });
  if (last < f.length) el.append(h('span', {}, f.slice(last)));
  return {el, refs};
}
async function rollRefs4(V, dc, dr){
  for (const R of V.refs){
    R.sp.classList.add('on');
    if (R.a){ R.col.classList.add('lk'); K.pop(R.col, 1.3); await K.wait(160); }
    else if (dc){ let ci = COLS.indexOf(R.c); for (let k = 0; k < Math.abs(dc); k++){ ci += Math.sign(dc); R.col.textContent = COLS[ci] || '?'; K.pop(R.col, 1.3); await K.wait(150); } }
    if (R.b){ R.row.classList.add('lk'); K.pop(R.row, 1.3); await K.wait(160); }
    else if (dr){ let ri = R.r; for (let k = 0; k < Math.abs(dr); k++){ ri += Math.sign(dr); R.row.textContent = ri; K.pop(R.row, 1.3); await K.wait(150); } }
    await K.wait(180); R.sp.classList.remove('on');
  }
}
/* путь от ячейки к ячейке: сначала по строке, потом по столбцу */
async function pathGo4(S, from, to, ms = 90){
  const [c1, r1] = parseA(from), [c2, r2] = parseA(to), out = [];
  for (let c = c1; c !== c2;){ c += Math.sign(c2 - c1); out.push(addr(c, r1)); }
  for (let r = r1; r !== r2;){ r += Math.sign(r2 - r1); out.push(addr(c2, r)); }
  for (const a of out){ S.td(a).classList.add('pth4'); await K.wait(ms); }
  return out;
}
const bar4 = (name, f) => { const V = fxView4(f), nm = h('span', {class:'nm4'}, name); return {el:h('div', {class:'bar4'}, nm, h('i', {}, 'fx'), V.el), nm, V}; };

ENT.game('sheetcopy', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-x kg-m4 kg-cp4', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frameH(g); st.go = F.go;
    K.seq(g, ['move', 'lock', 'fill', 'value', 'f4', 'kind', 'reverse', 'where'], (kind, next) => { st.busy = false; F.clear(); ({move, lock, fill, value, f4, kind:kindS, reverse, where})[kind](next); },
      () => g.finish({say:'При копировании формула «едет» вместе с ячейкой: буквы сдвигаются на столько столбцов, числа — на столько строк. Знак $ закрепляет то, перед чем стоит: $A$1 не меняется никогда.'}));
  }
  const sheet = (T, nc = 6, nr = 6) => { const S = xsheet(nc, nr); S.td(T.src).textContent = 'ƒ'; S.td(T.src).classList.add('src4'); return S; };
  async function copyAnim(S, B, T, sh, back){
    const from = back ? T.tgt : T.src, to = back ? T.src : T.tgt;
    const path = await pathGo4(S, from, to);
    await chipFlyH(g.root, S.td(from), S.td(to), 'ƒx', {ms:480});
    S.td(to).textContent = 'ƒ'; S.td(to).classList.add('tg4');
    B.nm.textContent = to; K.pop(B.nm, 1.2);
    sh.textContent = deltaTxt4(back ? -T.dc : T.dc, back ? -T.dr : T.dr);
    await rollRefs4(B.V, back ? -T.dc : T.dc, back ? -T.dr : T.dr);
    path.forEach(a => { if (a !== to) S.td(a).classList.remove('pth4'); });
  }
  const optsFor = (T, right, base) => fill4H(right, [shift4(base, T.dr, T.dc), shift4(base, 0, T.dr), shift4(base, T.dc, 0), base, shift4(base.replace(/\$/g, ''), T.dc, T.dr), shiftInv4(base, T.dc, T.dr)].filter(x => !x.includes('#') && x !== right),
    () => { const x = shift4(base, T.dc + K.pick([1, -1]), T.dr + K.pick([1, -1])); return x.includes('#') ? '' : x; });
  /* ---------- куда «поедут» ссылки ---------- */
  function copyStep(T, intro, done){
    F.ask.innerHTML = `${intro} Формулу <code>${T.f}</code> из <b>${T.src}</b> скопировали в <b>${T.tgt}</b>. Какой она станет?`;
    const S = sheet(T), B = bar4(T.src, T.f), sh = h('div', {class:'sh4'});
    S.td(T.tgt).textContent = '?';
    F.scene.append(B.el, sh, S.el);
    const box = chooseH(g, st, optsFor(T, T.nf, T.f), T.nf, async ok => {
      await copyAnim(S, B, T, sh);
      F.note.innerHTML = `Сдвиг: ${deltaTxt4(T.dc, T.dr)}. ${/\$/.test(T.f) ? 'Части со знаком $ (🔒) остаются на месте, остальные сдвигаются.' : 'Все ссылки относительные — сдвигаются и буквы, и числа.'} Получилось <b>${T.nf}</b>.`;
      K.after(g, st, ok, 'Верно!', `В ${T.tgt} будет ${T.nf}.`, done, 2800);
    });
    F.area.append(box);
  }
  function move(done){ copyStep(copyTask4(['rel', 'rel'], {both:Math.random() < .5}), '', done); g.say('Посчитайте, на сколько столбцов и строк сдвинулась ячейка.'); }
  function lock(done){ copyStep(copyTask4(K.pick([['col', 'row'], ['rel', 'abs'], ['abs', 'rel'], ['row', 'col'], ['col', 'rel'], ['rel', 'row']]), {both:true}), '', done); g.say('$ перед буквой закрепляет столбец, $ перед числом — строку.'); }
  /* ---------- протягивание вниз ---------- */
  function fill(done){
    const rate = K.pick([2, 3, 5, 10]), n = K.rint(3, 4), last = 2 + n, A = {};
    const kind = K.pick(['abs', 'abs', 'row']), ref = mkRef4(kind, 4, 1), f = K.pick([`=A2*${ref}`, `=${ref}*A2`, `=A2+${ref}`]);
    const S = xsheet(5, 6), V = {E1:rate};
    S.td('A1').innerHTML = '<small>цена</small>'; S.td('B1').innerHTML = '<small>итог</small>'; S.td('D1').innerHTML = '<small>курс</small>'; S.td('E1').textContent = rate;
    for (let r = 2; r <= 6; r++){ A['A' + r] = V['A' + r] = K.rint(2, 30); S.td('A' + r).textContent = V['A' + r]; }
    S.td('B2').textContent = xv4(f, V);
    const right = shift4(f, 0, n), B = bar4('B2', f);
    F.ask.innerHTML = `В B2 формула <code>${f}</code>. Её протянули вниз до <b>B${last}</b>. Какая формула окажется в B${last}?`;
    const opts = fill4H(right, [shift4(f.replace(/\$/g, ''), 0, n), f, f.replace(/A2/, 'A' + last).replace(/E\$?1/, m => m.replace('1', 1 + n)), shift4(f, 1, n)].filter(x => !x.includes('#') && x !== right));
    F.scene.append(B.el, S.el);
    S.td('B2').classList.add('src4');
    const box = chooseH(g, st, opts, right, async ok => {
      for (let r = 3; r <= last; r++){
        const fr = shift4(f, 0, r - 2), td = S.td('B' + r);
        td.classList.add('pth4'); td.textContent = xv4(fr, V); K.pop(td, 1.15);
        B.nm.textContent = 'B' + r; B.V.el.replaceWith((B.V = fxView4(fr)).el);
        S.td('A' + r).classList.add('rf4c'); S.td('E1').classList.add('rf4c');
        await K.wait(520);
        S.td('A' + r).classList.remove('rf4c');
      }
      S.td('B' + last).classList.add('tg4');
      F.note.innerHTML = `Цена в столбце A «едет» вниз вместе с формулой (A2 → A${last}), а курс берётся из одной ячейки E1 — ссылка ${ref} закреплена.`;
      K.after(g, st, ok, 'Верно!', `В B${last}: ${right}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Протягивание вниз = копирование на 1, 2, 3… строки вниз.');
  }
  /* ---------- какое значение получится ---------- */
  function value(done){
    const V = {}, S = xsheet(4, 5);
    for (let r = 1; r <= 5; r++) for (const c of 'AB'){ V[c + r] = K.rint(1, 12); S.td(c + r).textContent = V[c + r]; }
    let f, nf, dr, tgt, val;
    for (let t = 0; t < 100; t++){
      const k = K.pick([['rel', 'abs'], ['rel', 'row'], ['col', 'row'], ['abs', 'rel'], ['row', 'rel']]);
      f = '=' + mkRef4(k[0], 0, 1) + K.pick(['+', '*']) + mkRef4(k[1], 1, 1); dr = K.rint(1, 4); tgt = 'C' + (1 + dr); nf = shift4(f, 0, dr, 4, 5);
      val = xv4(nf, V);
      if (!nf.includes('#') && val !== xv4(f, V) && val !== xv4(shift4(f.replace(/\$/g, ''), 0, dr), V)) break;
    }
    S.td('C1').textContent = xv4(f, V); S.td('C1').classList.add('src4'); S.td(tgt).textContent = '?';
    const B = bar4('C1', f), sh = h('div', {class:'sh4'});
    F.ask.innerHTML = `В C1 формула <code>${f}</code>. Её скопировали в <b>${tgt}</b>. Какое число появится в ${tgt}?`;
    F.scene.append(B.el, sh, S.el);
    const wrong = [xv4(f, V), xv4(shift4(f.replace(/\$/g, ''), 0, dr), V), xv4(shiftInv4(f, 0, dr), V)];
    const box = chooseH(g, st, fill4H(val, wrong.filter(x => x !== val), () => val + K.pick([1, 2, -1, 3, 5])), String(val), async ok => {
      const T = {src:'C1', tgt, dc:0, dr};
      await copyAnim(S, B, T, sh);
      const refs = nf.replace(/\$/g, '').match(/[A-J]\d+/g), cell = S.td(tgt);
      for (const a of refs){ S.td(a).classList.add('rf4c'); await chipFlyH(g.root, S.td(a), cell, String(V[a]), {ms:420}); }
      cell.textContent = '0'; await countToH(cell, 0, val, 500, String);
      F.note.innerHTML = `В ${tgt} получилась формула <b>${nf}</b>: ${refs.map(a => `${a} = ${V[a]}`).join(', ')}. Значит, ${nf.slice(1).replace(/\$/g, '')} = <b>${val}</b>.`;
      K.after(g, st, ok, 'Верно!', `В ${tgt} будет ${val}.`, done, 2900);
    });
    F.area.append(box);
    g.say('Сначала найдите новую формулу, потом подставьте числа.');
  }
  /* ---------- клавиша F4 ---------- */
  function f4(done){
    const c = K.rint(0, 5), r = K.rint(1, 9), cyc = ['rel', 'abs', 'row', 'col'], n = K.rint(1, 3), base = mkRef4('rel', c, r), want = mkRef4(cyc[n], c, r);
    F.ask.innerHTML = `В формуле ссылка <code>${base}</code>. Сколько раз нажать клавишу <b>F4</b>, чтобы получилось <code>${want}</code>?`;
    let V = fxView4(base);
    const key = h('span', {class:'key4'}, 'F4'), wrap = h('div', {class:'big4'}, V.el, key), cnt = h('div', {class:'sh4'});
    const cy = h('div', {class:'cyc4'}, ...cyc.map(k => h('span', {}, mkRef4(k, c, r))));
    F.scene.append(wrap, cnt);
    const box = chooseH(g, st, ['1', '2', '3', '4'], String(n), async ok => {
      F.scene.append(cy); cy.children[0].classList.add('on');
      for (let k = 1; k <= n; k++){
        key.classList.add('dn'); await K.wait(130); key.classList.remove('dn');
        const nv = fxView4(mkRef4(cyc[k], c, r)); V.el.replaceWith(nv.el); V = nv; K.pop(V.el, 1.15);
        [...cy.children].forEach((x, i) => x.classList.toggle('on', i === k));
        cnt.textContent = `нажатий: ${k}`;
        await K.wait(520);
      }
      F.note.innerHTML = `F4 переключает ссылку по кругу: <b>${cyc.map(k => mkRef4(k, c, r)).join(' → ')} → ${base}</b>. До ${want} — ${n} ${K.plural(n, ['нажатие', 'нажатия', 'нажатий'])}.`;
      K.after(g, st, ok, 'Верно!', `Нужно нажать F4 ${n} ${K.plural(n, ['раз', 'раза', 'раз'])}.`, done, 2800);
    });
    F.area.append(box);
    g.say('F4: A1 → $A$1 → A$1 → $A1 → A1.');
  }
  /* ---------- вид ссылки ---------- */
  function kindS(done){
    const k = K.pick(['rel', 'abs', 'col', 'row']), ref = mkRef4(k, K.rint(0, 5), K.rint(1, 9)), V = fxView4(ref);
    F.ask.innerHTML = `Какая это ссылка: <code>${ref}</code>?`;
    F.scene.append(h('div', {class:'big4'}, V.el));
    const box = chooseH(g, st, shuffle(Object.values(REFN4)), REFN4[k], async ok => {
      const R = V.refs[0];
      R.col.classList.add(R.a ? 'lk' : 'mvc'); K.pop(R.col, 1.3); await K.wait(400);
      R.row.classList.add(R.b ? 'lk' : 'mvr'); K.pop(R.row, 1.3); await K.wait(400);
      F.note.innerHTML = {rel:'Нет ни одного $: при копировании меняются и столбец (↔), и строка (↕).', abs:'$ стоит и перед буквой, и перед числом: ссылка не меняется никогда (🔒🔒).',
        col:'$ перед буквой: столбец закреплён (🔒), а строка при копировании меняется (↕).', row:'$ перед числом: строка закреплена (🔒), а столбец при копировании меняется (↔).'}[k];
      K.after(g, st, ok, 'Верно!', `${ref} — ${REFN4[k]}.`, done, 2700);
    });
    F.area.append(lngH(box));
    g.say('Смотрите, перед чем стоит знак $.');
  }
  /* ---------- обратная задача ---------- */
  function reverse(done){
    const T = copyTask4(K.pick([['rel', 'rel'], ['rel', 'abs'], ['col', 'rel'], ['rel', 'row'], ['col', 'row']]), {both:Math.random() < .6});
    F.ask.innerHTML = `Формулу скопировали из <b>${T.src}</b> в <b>${T.tgt}</b>, и в ${T.tgt} получилось <code>${T.nf}</code>. Какая формула была в ${T.src}?`;
    const S = xsheet(6, 6); S.td(T.tgt).textContent = 'ƒ'; S.td(T.tgt).classList.add('src4'); S.td(T.src).textContent = '?';
    const B = bar4(T.tgt, T.nf), sh = h('div', {class:'sh4'});
    F.scene.append(B.el, sh, S.el);
    const opts = fill4H(T.f, [shift4(T.nf, T.dc, T.dr), T.nf, shift4(T.nf, -T.dr, -T.dc), shift4(T.nf.replace(/\$/g, ''), -T.dc, -T.dr)].filter(x => !x.includes('#') && x !== T.f),
      () => { const x = shift4(T.nf, -T.dc + K.pick([1, -1]), -T.dr); return x.includes('#') ? '' : x; });
    const box = chooseH(g, st, opts, T.f, async ok => {
      await copyAnim(S, B, T, sh, true);
      F.note.innerHTML = `Идём обратно: ${deltaTxt4(-T.dc, -T.dr)}. Незакреплённые части сдвигаются в обратную сторону, части с $ остаются. Было <b>${T.f}</b>.`;
      K.after(g, st, ok, 'Верно!', `В ${T.src} была формула ${T.f}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Сдвигайте ссылки в обратную сторону.');
  }
  /* ---------- найти ячейку ---------- */
  function where(done){
    const T = copyTask4(['rel', K.pick(['abs', 'row', 'col', 'rel'])], {both:Math.random() < .7});
    F.ask.innerHTML = `Формулу <code>${T.f}</code> из <b>${T.src}</b> скопировали, и получилось <code>${T.nf}</code>. Нажмите на ячейку, куда её скопировали.`;
    const S = sheet(T), B = bar4(T.src, T.f), sh = h('div', {class:'sh4'});
    F.scene.append(B.el, sh, S.el);
    const list = Object.keys(S.cells).filter(a => a !== T.src).map(a => S.td(a)), win = S.td(T.tgt);
    tapPickH(g, st, list, win, async (ok, td) => {
      if (!ok){ td.classList.add('badc4'); K.shake(td); }
      await copyAnim(S, B, T, sh);
      win.classList.add('okc4');
      F.note.innerHTML = `Первая ссылка сдвинулась так: ${T.f.slice(1).match(/\$?[A-J]\$?\d+/)[0]} → ${T.nf.slice(1).match(/\$?[A-J]\$?\d+/)[0]}. Значит, формулу сдвинули: ${deltaTxt4(T.dc, T.dr)} — в ячейку <b>${T.tgt}</b>.`;
      K.after(g, st, ok, 'Верно!', `Формулу скопировали в ${T.tgt}.`, done, 2800);
    });
    g.say('Сравните первую ссылку до и после: на сколько сдвинулись буква и число?');
  }
  g.start();
}});

})();
