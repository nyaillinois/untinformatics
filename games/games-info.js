/* Игры разделов 1–3: устройства, память, двоичные карточки, перевод систем, объём,
   ASCII, логические вентили, таблицы истинности, схемы, топологии, IP-адреса.
   Также общие движки ENT.G.* для остальных файлов игр. */
(function(){
'use strict';
const {h, rnd, pick, shuffle, toast} = ENT;
const G = ENT.G = {};

/* ---------- общие детали ---------- */
G.scoreLine = () => {
  const el = h('div',{class:'score-line'});
  const st = {ok:0, all:0, streak:0, best:0};
  const draw = () => { el.innerHTML = `<span>Верно: <b>${st.ok}</b> из ${st.all}</span><span>Серия: <b>${st.streak}</b>${st.streak >= 3 ? ' 🔥' : ''}</span>` + (st.best ? `<span>Рекорд серии: <b>${st.best}</b></span>` : ''); };
  st.el = el;
  st.hit = ok => { st.all++; if (ok){ st.ok++; st.streak++; } else st.streak = 0; if (st.streak > st.best) st.best = st.streak; draw(); if (st.onBest) st.onBest(st.best); };
  st.setBest = b => { st.best = b || 0; draw(); };
  draw();
  return st;
};
G.flash = (el, ok) => { el.classList.remove('flash-ok', 'flash-bad'); void el.offsetWidth; el.classList.add(ok ? 'flash-ok' : 'flash-bad'); };
G.fb = () => h('div',{class:'fb',style:'display:none'});
G.showFb = (fb, ok, html) => { fb.style.display = ''; fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = `<b>${ok ? 'Верно!' : 'Неверно'}</b>${html || ''}`; };

/* Сортировка карточек по корзинам: items [{t, b, e?}], bins ['…', '…'] */
G.sortGame = (el, ctx, cfg) => {
  const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
  const card = h('div',{class:'big-task',style:'min-height:70px;display:grid;place-items:center'});
  const prog = h('div',{class:'small muted',style:'text-align:center'});
  const btns = h('div',{class:'chips',style:'justify-content:center;margin:8px 0 4px'});
  const fb = G.fb();
  const end = h('div',{style:'text-align:center;display:none'});
  el.append(sc.el, prog, card, btns, fb, end);
  let deck, i, locked;
  const start = () => { deck = shuffle(cfg.items).slice(0, cfg.n || cfg.items.length); i = 0; end.style.display = 'none'; card.style.display = btns.style.display = ''; fb.style.display = 'none'; next(); };
  const next = () => {
    if (i >= deck.length){ card.style.display = btns.style.display = 'none'; end.style.display = ''; end.replaceChildren(h('div',{class:'big-task'}, `Готово! ${sc.ok} из ${sc.all}`), h('button',{class:'btn pri',onclick:start},'Ещё раз')); return; }
    locked = false; const it = deck[i];
    prog.textContent = `${cfg.prompt || 'Куда отнести?'} · карточка ${i + 1} из ${deck.length}`;
    card.innerHTML = it.html || ENT.esc(it.t);
    btns.replaceChildren(...cfg.bins.map((b, k) => h('button',{class:'chipb',type:'button',onclick:e => {
      if (locked) return; locked = true;
      const ok = k === it.b; sc.hit(ok); G.flash(card, ok);
      e.currentTarget.classList.add('on');
      G.showFb(fb, ok, (ok ? '' : `Правильно: <b>${cfg.bins[it.b]}</b>. `) + (it.e || ''));
      setTimeout(() => { i++; next(); }, ok ? 650 : 1700);
    }}, b)));
  };
  start();
};

/* Викторина с вариантами: make() → {q(html), o:[...], a, e} */
G.quizGame = (el, ctx, make, opt={}) => {
  const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
  const top = h('div'); const btns = h('div',{class:'chips',style:'justify-content:center;margin:10px 0'}); const fb = G.fb();
  const nextB = h('button',{class:'btn pri',style:'display:none',onclick:() => round()},'Дальше →');
  el.append(sc.el, top, btns, fb, h('div',{style:'text-align:center;margin-top:10px'}, nextB));
  let locked;
  const round = () => {
    const t = make(); locked = false; fb.style.display = 'none'; nextB.style.display = 'none';
    top.innerHTML = ''; top.append(t.node || h('div',{class:'big-task',html:t.q}));
    if (t.node && t.q) top.prepend(h('div',{class:'big-task',style:'font-size:20px',html:t.q}));
    const order = shuffle(t.o.map((_, k) => k));
    btns.replaceChildren(...order.map(k => h('button',{class:'chipb' + (opt.mono ? ' mono' : ''),type:'button',onclick:e => {
      if (locked) return; locked = true; const ok = k === t.a; sc.hit(ok);
      e.currentTarget.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; e.currentTarget.style.background = ok ? 'var(--okbg)' : 'var(--badbg)';
      G.showFb(fb, ok, (ok ? '' : `Ответ: <b>${ENT.esc(t.o[t.a])}</b>. `) + (t.e || ''));
      if (ok) setTimeout(round, 900); else nextB.style.display = '';
    }}, t.o[k])));
  };
  round();
};

/* Задача с вводом ответа */
G.inputRound = (el, ctx, make, opt={}) => {
  const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
  const task = h('div',{class:'big-task'});
  const inp = h('input',{class:'inp' + (opt.mono !== false ? ' mono' : ''),autocomplete:'off',spellcheck:'false',placeholder:opt.ph || 'ответ'});
  const fb = G.fb(); let cur;
  const check = () => {
    if (!cur) return; const v = inp.value.trim(); if (!v) return;
    const ok = cur.check ? cur.check(v) : v.toUpperCase().replace(/\s+/g, '') === String(cur.ans).toUpperCase();
    sc.hit(ok); G.flash(inp, ok); G.showFb(fb, ok, (ok ? '' : `Ответ: <b>${cur.ans}</b>. `) + (cur.e || ''));
    if (ok) setTimeout(next, 800); else { cur = null; skip.textContent = 'Дальше →'; }
  };
  const skip = h('button',{class:'btn',onclick:() => next()},'Другая задача');
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ if (cur) check(); else next(); } });
  const next = () => { cur = make(); task.innerHTML = cur.q; inp.value = ''; fb.style.display = 'none'; skip.textContent = 'Другая задача'; inp.focus({preventScroll:true}); };
  el.append(sc.el, task, h('div',{class:'row',style:'justify-content:center'}, inp, h('button',{class:'btn pri',onclick:check},'Проверить'), skip), fb);
  next();
  return {next};
};

/* ================= 1-1 Устройства ================= */
const DEV = [
  ['Клавиатура',0],['Мышь',0],['Сканер',0],['Микрофон',0],['Веб-камера',0],['Джойстик',0],['Графический планшет',0],['Тачпад',0],['Цифровой фотоаппарат',0],
  ['Монитор',1],['Принтер',1],['Колонки',1],['Наушники',1],['Проектор',1],['Плоттер',1],
  ['Процессор (ЦП)',2],['Видеокарта',2],['АЛУ',2],
  ['Жёсткий диск (HDD)',3],['SSD',3],['Флешка',3],['DVD-диск',3],['Карта памяти',3],
].map(([t, b]) => ({t, b}));
ENT.game('devices', {title:'Разложи устройства', emoji:'🖱️', chapter:1, topic:'1-1', short:'Ввод, вывод, обработка или хранение?',
  desc:'Определите назначение каждого устройства. Серия верных ответов подряд — рекорд сохраняется.',
  mount(el, ctx){ G.sortGame(el, ctx, {items:DEV, bins:['Ввод','Вывод','Обработка','Хранение'], n:15, prompt:'Что делает устройство?'}); }});

/* ================= 1-3 Память ================= */
const MEM = [
  ['Оперативная память (ОЗУ, RAM)',0,'Работает с программами в данный момент, стирается при выключении.'],['ПЗУ (ROM)',0,'Только чтение, хранит программы запуска.'],['Кэш-память',0,'Между процессором и ОЗУ.'],['CMOS-память',0,'Дата, время, пароль BIOS.'],['Видеопамять (VRAM)',0],['Регистры процессора',0],
  ['Жёсткий диск (HDD)',1,'Основное запоминающее устройство, но внешняя память.'],['SSD',1],['Флешка',1],['CD-R',1],['DVD-RW',1],['Карта памяти microSD',1],['Магнитная лента',1],['Blu-ray диск',1],
].map(([t, b, e]) => ({t, b, e}));
ENT.game('memory', {title:'Внутренняя или внешняя?', emoji:'💾', chapter:1, topic:'1-3', short:'Классифицируй виды памяти',
  desc:'Внутренняя память работает напрямую с процессором, внешняя — для долговременного хранения.',
  mount(el, ctx){ G.sortGame(el, ctx, {items:MEM, bins:['Внутренняя','Внешняя'], prompt:'Какая это память?'}); }});

/* ================= 2-4 Двоичные карточки ================= */
ENT.game('binary', {title:'Двоичные карточки', emoji:'🃏', chapter:2, topic:'2-4', featured:true, short:'Собери число из карточек 128…1',
  desc:'Каждая карточка — степень двойки. Переворачивайте карточки (1 — включена), чтобы сумма стала равна заданному числу. Запись включённых карточек — это и есть двоичное число.',
  mount(el, ctx){
    const W = [128,64,32,16,8,4,2,1];
    let bits = Array(8).fill(0), target = 0, mode = 'task', level = 1;
    const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
    const modeSeg = h('div',{class:'seg'});
    [['task','Собери число'],['read','Прочитай число'],['free','Свободно']].forEach(([k, l]) => modeSeg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...modeSeg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); newTask(); }}, l)));
    const task = h('div',{class:'big-task'});
    const row = h('div',{class:'bits'});
    const sum = h('div',{style:'text-align:center;font:600 18px "JetBrains Mono",monospace;color:var(--mut)'});
    const inp = h('input',{class:'inp mono',placeholder:'десятичное число',style:'display:none',inputmode:'numeric'});
    const fb = G.fb();
    const btnRow = h('div',{class:'row',style:'justify-content:center;margin-top:10px'});
    el.append(h('div',{class:'row',style:'justify-content:space-between'}, modeSeg, sc.el), task, row, sum, h('div',{style:'text-align:center'}, inp), fb, btnRow);
    const val = () => bits.reduce((s, b, i) => s + b * W[i], 0);
    const draw = () => {
      row.replaceChildren(...W.map((w, i) => h('div',{class:'bit' + (bits[i] ? ' on' : ''),role:'button',tabindex:0,onclick:() => { if (mode === 'read') return; bits[i] ^= 1; draw(); check(); },onkeydown:e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.currentTarget.click(); } }},
        h('div',{class:'w'}, String(w)), h('div',{class:'b'}, String(bits[i])))));
      const v = val();
      sum.innerHTML = mode === 'read' ? `${bits.join('')}<sub>2</sub> = ?` : `${bits.join('')}<sub>2</sub> = ${bits.map((b, i) => b ? W[i] : null).filter(Boolean).join(' + ') || '0'} = <b style="color:var(--ink)">${v}</b><sub>10</sub>`;
    };
    let solved = false;
    const check = () => {
      if (mode !== 'task' || solved) return;
      if (val() === target){ solved = true; sc.hit(true); G.flash(row, true); G.showFb(fb, true, `${target}<sub>10</sub> = ${bits.join('').replace(/^0+/, '')}<sub>2</sub>`); level = Math.min(level + 1, 8); setTimeout(newTask, 1100); }
    };
    const newTask = () => {
      solved = false; fb.style.display = 'none';
      const max = [15, 31, 63, 127, 255, 255, 255, 255][level - 1];
      if (mode === 'task'){ bits = Array(8).fill(0); target = rnd(3, max); task.innerHTML = `Собери число <b style="color:var(--acc)">${target}</b>`; inp.style.display = 'none'; }
      else if (mode === 'read'){ target = rnd(3, max); bits = W.map(w => (target & w) ? 1 : 0); task.textContent = 'Какое это десятичное число?'; inp.style.display = ''; inp.value = ''; inp.focus({preventScroll:true}); }
      else { task.textContent = 'Нажимайте на карточки и смотрите, как меняется число'; inp.style.display = 'none'; }
      btnRow.replaceChildren(
        mode === 'read' ? h('button',{class:'btn pri',onclick:readCheck},'Проверить') : null,
        mode === 'task' ? h('button',{class:'btn',onclick:() => { sc.hit(false); G.showFb(fb, false, `${target} = ${target.toString(2)}<sub>2</sub>`); bits = W.map(w => (target & w) ? 1 : 0); solved = true; draw(); }},'Сдаюсь') : null,
        h('button',{class:'btn',onclick:() => { bits = Array(8).fill(0); draw(); }},'Сбросить'),
        h('button',{class:'btn ghost',onclick:newTask},'Новое число'));
      draw();
    };
    const readCheck = () => { if (solved) return; const ok = +inp.value === target; solved = true; sc.hit(ok); G.showFb(fb, ok, `${bits.join('')}<sub>2</sub> = ${bits.map((b, i) => b ? W[i] : null).filter(Boolean).join(' + ')} = ${target}`); if (ok) setTimeout(newTask, 1000); else btnRow.prepend(h('button',{class:'btn pri',onclick:newTask},'Дальше →')); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') readCheck(); });
    newTask();
  }});

/* ================= 2-4 Перевод систем на время ================= */
ENT.game('convert', {title:'Гонка переводов', emoji:'⚡', chapter:2, topic:'2-4', featured:true, short:'60 секунд на переводы между системами',
  desc:'Выберите направления и переведите как можно больше чисел за 60 секунд. Ответ вводите без индекса основания.',
  mount(el, ctx){
    const DIRS = [[10,2],[2,10],[10,8],[8,10],[10,16],[16,10],[2,8],[2,16],[8,2],[16,2]];
    let on = new Set(['10>2','2>10']);
    const chips = h('div',{class:'chips',style:'margin-bottom:10px'});
    DIRS.forEach(([a, b]) => { const k = a + '>' + b; chips.append(h('button',{class:'chipb' + (on.has(k) ? ' on' : ''),onclick:e => { if (on.has(k) && on.size > 1) on.delete(k); else on.add(k); e.currentTarget.classList.toggle('on', on.has(k)); }}, `${a} → ${b}`)); });
    const timer = h('div',{style:'font:700 34px "JetBrains Mono",monospace;text-align:center'},'60');
    const best = h('div',{class:'small muted',style:'text-align:center'}, `Рекорд: ${ctx.load('best') || 0}`);
    const area = h('div');
    const startB = h('button',{class:'btn pri',onclick:() => run()},'Старт');
    el.append(chips, timer, best, h('div',{style:'text-align:center'}, startB), area);
    let iv;
    ENT.onLeave(() => clearInterval(iv));
    const run = () => {
      startB.style.display = 'none'; area.innerHTML = ''; let t = 60, got = 0;
      const mk = () => {
        const [a, b] = pick([...on]).split('>').map(Number);
        const n = rnd(a === 2 || b === 2 ? 5 : 20, a === 2 || b === 2 ? 255 : 999);
        return {q:`${n.toString(a).toUpperCase()}<sub>${a}</sub> → ?<sub>${b}</sub>`, ans:n.toString(b).toUpperCase(), e:''};
      };
      const R = G.inputRound(area, {load:() => 0, save(){}}, () => mk());
      const orig = R;
      const scEl = area.querySelector('.score-line');
      iv = setInterval(() => {
        t--; timer.textContent = t;
        if (t <= 0){
          clearInterval(iv);
          got = +(scEl.querySelector('b') || {}).textContent || 0;
          const prev = ctx.load('best') || 0; if (got > prev) ctx.save('best', got);
          area.innerHTML = ''; area.append(h('div',{class:'big-task'}, `Время! Верных переводов: ${got}` + (got > prev ? ' — новый рекорд! 🏆' : '')));
          best.textContent = `Рекорд: ${Math.max(prev, got)}`; startB.style.display = ''; startB.textContent = 'Ещё раз'; timer.textContent = '60';
        }
      }, 1000);
    };
  }});

/* ================= 2-2 Объём изображения/текста/звука ================= */
ENT.game('volume', {title:'Калькулятор объёма', emoji:'🧮', chapter:2, topic:'2-2', short:'Изображение, текст, звук — подбери параметры',
  desc:'Меняйте параметры и смотрите, как считается объём. Затем решите задание: подберите параметры так, чтобы объём стал равен цели.',
  mount(el, ctx){
    const seg = h('div',{class:'seg'}); let mode = 'img';
    const box = h('div',{style:'margin-top:14px'});
    [['img','Изображение'],['txt','Текст'],['snd','Звук']].forEach(([k, l]) => seg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); }}, l)));
    el.append(seg, box);
    const sel = (label, vals, v, fmt) => { const s = h('select',{class:'inp',style:'max-width:180px;font-size:16px'}, vals.map(x => h('option',{value:x, selected: x == v ? true : null}, fmt ? fmt(x) : String(x)))); return [h('label',{class:'small muted',style:'display:grid;gap:4px'}, label, s), s]; };
    const unitStr = bits => { const parts = [`${bits.toLocaleString('ru')} бит`]; const B = bits / 8; parts.push(`${B.toLocaleString('ru')} байт`); if (B >= 1024) parts.push(`${(B / 1024).toLocaleString('ru', {maximumFractionDigits:3})} Кбайт`); if (B >= 1024 * 1024) parts.push(`${(B / 1048576).toLocaleString('ru', {maximumFractionDigits:3})} Мбайт`); return parts.join(' = '); };
    function draw(){
      box.innerHTML = '';
      let fields, calc, formula, goal;
      if (mode === 'img'){
        const [l1, W] = sel('Ширина, пикс.', [64,128,256,320,512,640,800,1024], 256), [l2, H] = sel('Высота, пикс.', [64,128,200,256,480,512,600,768], 256), [l3, C] = sel('Цветов в палитре', [2,4,16,256,65536,16777216], 256, x => x === 16777216 ? '16 777 216 (24 бит)' : String(x));
        fields = [l1, l2, l3]; calc = () => { const i = Math.log2(+C.value); return {bits: +W.value * +H.value * i, f:`I = K · i = ${W.value} · ${H.value} · ${i} бит <span class="muted">(i = log₂${C.value} = ${i})</span>`}; };
        const gw = pick([128,256,512]), gh = pick([128,256,512]), gi = pick([1,2,4,8]); goal = gw * gh * gi / 8 / 1024;
      } else if (mode === 'txt'){
        const [l1, P] = sel('Страниц', [1,2,4,8,10,16,32], 4), [l2, L] = sel('Строк на странице', [16,32,40,50,64], 32), [l3, Cc] = sel('Символов в строке', [32,40,60,64,128], 64), [l4, E] = sel('Кодировка', [8,16], 8, x => x === 8 ? '8 бит (ASCII, КОИ-8)' : '16 бит (Unicode)');
        fields = [l1, l2, l3, l4]; calc = () => ({bits: P.value * L.value * Cc.value * E.value, f:`I = ${P.value} · ${L.value} · ${Cc.value} символов · ${E.value} бит`});
        goal = pick([4,8,16,32,64]);
      } else {
        const [l1, F] = sel('Частота, кГц', [8,11,16,22,32,44,48], 16), [l2, B] = sel('Глубина, бит', [8,16,24], 16), [l3, T] = sel('Время, с', [1,2,4,8,10,30,60], 4), [l4, K] = sel('Каналы', [1,2], 1, x => x === 1 ? 'моно' : 'стерео');
        fields = [l1, l2, l3, l4]; calc = () => ({bits: F.value * 1000 * B.value * T.value * K.value, f:`A = f · b · t · k = ${F.value * 1000} · ${B.value} · ${T.value} · ${K.value}`});
        goal = null;
      }
      const out = h('div',{class:'formula',style:'margin-top:14px'});
      const goalEl = goal ? h('div',{class:'note',style:'margin-top:10px'}) : null;
      const upd = () => {
        const r = calc(); out.innerHTML = `${r.f}<br><b>${unitStr(r.bits)}</b>`;
        if (goal){ const kb = r.bits / 8192; const ok = kb === goal; goalEl.innerHTML = `🎯 Задание: подберите параметры, чтобы объём был ровно <b>${goal} Кбайт</b>. ` + (ok ? '<b style="color:var(--ok)">Получилось! ✓</b>' : `Сейчас: ${+kb.toFixed(3)} Кбайт`); if (ok && !goalEl._done){ goalEl._done = 1; ctx.save('solved', (ctx.load('solved') || 0) + 1); toast('Цель достигнута!'); } }
      };
      fields.forEach(f => f.querySelector('select').addEventListener('change', upd));
      box.append(h('div',{class:'row',style:'align-items:end'}, fields), out, goalEl, goal ? h('button',{class:'btn ghost',style:'margin-top:8px',onclick:draw},'Новая цель') : null);
      upd();
    }
    draw();
  }});

/* ================= 2-5 ASCII ================= */
ENT.game('ascii', {title:'Секретное сообщение ASCII', emoji:'🔤', chapter:2, topic:'2-5', short:'Расшифруй слово по кодам символов',
  desc:'Каждый символ хранится в компьютере как число — код. «A» = 65, «a» = 97, «0» = 48. Расшифруйте слово по кодам. Подсказка: коды букв идут подряд по алфавиту.',
  mount(el, ctx){
    const WORDS = ['CODE','BYTE','DATA','LOGIC','PYTHON','HTML','MOUSE','CLOUD','ROBOT','PIXEL','ENT','BIT','CPU','RAM','WIFI','HELLO','print','input','table','font'];
    const seg = h('div',{class:'seg'}); let mode = 'dec';
    [['dec','Коды → слово'],['enc','Слово → коды'],['bin','Двоичные коды']].forEach(([k, l]) => seg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); R.next(); }}, l)));
    const ref = h('details',{style:'margin-top:12px'}, h('summary',{class:'small'},'Шпаргалка: таблица кодов'),
      h('div',{class:'mono small',style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:4px;margin-top:8px'},
        [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'].map(c => h('span',{}, `${c} = ${c.charCodeAt(0)}`))));
    el.append(seg);
    const area = h('div'); el.append(area, ref);
    const R = G.inputRound(area, ctx, () => {
      const w = pick(WORDS);
      if (mode === 'dec') return {q:`<span class="mono">${[...w].map(c => c.charCodeAt(0)).join(' ')}</span>`, ans:w, check:v => v === w, e:`${[...w].map(c => `${c}=${c.charCodeAt(0)}`).join(', ')}`};
      if (mode === 'bin'){ const s = w.slice(0, 3); return {q:`<span class="mono" style="font-size:.8em">${[...s].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}</span>`, ans:s, check:v => v === s, e:[...s].map(c => `${c.charCodeAt(0).toString(2).padStart(8,'0')} = ${c.charCodeAt(0)} = ${c}`).join('; ')}; }
      const s = w.slice(0, 3); const codes = [...s].map(c => c.charCodeAt(0)).join(' ');
      return {q:`Введите коды через пробел: <b>${s}</b>`, ans:codes, check:v => v.split(/[\s,]+/).join(' ') === codes, e:''};
    }, {ph:'ответ', mono:true});
  }});

/* ================= 2-6 / 2-8 Логические вентили ================= */
const GT = {
  'И':     {f:(a, b) => a & b, sym:'∧', d:'Конъюнкция: 1, только если оба входа 1'},
  'ИЛИ':   {f:(a, b) => a | b, sym:'∨', d:'Дизъюнкция: 1, если хотя бы один вход 1'},
  'НЕ':    {f:a => 1 - a, sym:'¬', d:'Инверсия: меняет значение на противоположное', one:true},
  'И-НЕ':  {f:(a, b) => 1 - (a & b), sym:'↑', d:'Отрицание И: 0, только если оба входа 1'},
  'ИЛИ-НЕ':{f:(a, b) => 1 - (a | b), sym:'↓', d:'Отрицание ИЛИ: 1, только если оба входа 0'},
  'XOR':   {f:(a, b) => a ^ b, sym:'⊕', d:'Исключающее ИЛИ: 1, если входы разные'},
};
function gateSvg(name, a, b, out){
  const one = GT[name].one; const w = c => c ? 'wire on' : 'wire';
  const neg = /НЕ$/.test(name) && name !== 'НЕ' || name === 'НЕ';
  const label = name === 'И' ? '&amp;' : name === 'ИЛИ' ? '1' : name === 'НЕ' ? '1' : name === 'И-НЕ' ? '&amp;' : name === 'ИЛИ-НЕ' ? '1' : '=1';
  return `<svg class="circuit" viewBox="0 0 420 170">
  <g class="sw" data-in="a"><rect x="10" y="${one ? 66 : 36}" width="54" height="34" rx="10" fill="${a ? 'var(--ok)' : 'var(--bg2)'}" stroke="var(--ink)" stroke-width="2"/><text x="37" y="${one ? 88 : 58}" text-anchor="middle" ${a ? 'style="fill:#fff"' : ''}>A=${a}</text></g>
  ${one ? '' : `<g class="sw" data-in="b"><rect x="10" y="100" width="54" height="34" rx="10" fill="${b ? 'var(--ok)' : 'var(--bg2)'}" stroke="var(--ink)" stroke-width="2"/><text x="37" y="122" text-anchor="middle" ${b ? 'style="fill:#fff"' : ''}>B=${b}</text></g>`}
  <path class="${w(a)}" d="M64 ${one ? 83 : 53} H170"/>${one ? '' : `<path class="${w(b)}" d="M64 117 H170"/>`}
  <rect class="gate" x="170" y="35" width="90" height="100" rx="12"/><text x="215" y="92" text-anchor="middle" style="font-size:22px">${label}</text>
  ${neg ? '<circle cx="268" cy="85" r="8" class="gate"/>' : ''}
  <path class="${w(out)}" d="M${neg ? 276 : 260} 85 H340"/>
  <circle class="lamp${out ? ' on' : ''}" cx="365" cy="85" r="22"/><text x="365" y="130" text-anchor="middle">F=${out}</text>
</svg>`;
}
ENT.game('gates', {title:'Логические вентили', emoji:'💡', chapter:2, topic:'2-8', featured:true, short:'И, ИЛИ, НЕ: включи лампочку',
  desc:'Нажимайте на входы A и B (0/1) и смотрите, когда загорается лампа. Режим «Угадай элемент» — определите вентиль по его таблице истинности.',
  mount(el, ctx){
    const seg = h('div',{class:'seg'}); let mode = 'play';
    const box = h('div',{style:'margin-top:12px'});
    [['play','Песочница'],['guess','Угадай элемент'],['lamp','Зажги лампу']].forEach(([k, l]) => seg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); }}, l)));
    el.append(seg, box);
    let gate = 'И', a = 0, b = 0;
    function sandbox(){
      const gs = h('div',{class:'chips',style:'margin-bottom:8px'}, Object.keys(GT).map(g => h('button',{class:'chipb' + (g === gate ? ' on' : ''),onclick:() => { gate = g; draw(); }}, g)));
      const svgBox = h('div');
      const tt = h('div');
      const upd = () => {
        const one = GT[gate].one, out = one ? GT[gate].f(a) : GT[gate].f(a, b);
        svgBox.innerHTML = gateSvg(gate, a, b, out);
        svgBox.querySelectorAll('[data-in]').forEach(g => g.addEventListener('click', () => { if (g.dataset.in === 'a') a ^= 1; else b ^= 1; upd(); }));
        const rows = one ? [[0],[1]] : [[0,0],[0,1],[1,0],[1,1]];
        tt.innerHTML = `<table class="tt"><tr><th>A</th>${one ? '' : '<th>B</th>'}<th>${one ? '¬A' : 'A ' + GT[gate].sym + ' B'}</th></tr>` + rows.map(r => `<tr style="${(r[0] === a && (one || r[1] === b)) ? 'background:var(--acc2);font-weight:700' : ''}"><td>${r.join('</td><td>')}</td><td>${GT[gate].f(...r)}</td></tr>`).join('') + '</table>' + `<p class="small muted" style="text-align:center">${GT[gate].d}</p>`;
      };
      box.append(gs, svgBox, tt); upd();
    }
    function guess(){
      G.quizGame(box, ctx, () => {
        const names = Object.keys(GT).filter(g => !GT[g].one);
        const g = pick(names);
        const rows = [[0,0],[0,1],[1,0],[1,1]];
        const node = h('div',{html:`<table class="tt"><tr><th>A</th><th>B</th><th>F</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${GT[g].f(...r)}</b></td></tr>`).join('')}</table>`});
        const o = [g, ...shuffle(names.filter(x => x !== g)).slice(0, 3)];
        return {q:'Какой элемент имеет такую таблицу истинности?', node, o, a:0, e:GT[g].d};
      });
    }
    function lamp(){
      G.quizGame(box, ctx, () => {
        const names = ['И','ИЛИ','И-НЕ','ИЛИ-НЕ','XOR'];
        const g = pick(names), want = rnd(0, 1);
        const rows = [[0,0],[0,1],[1,0],[1,1]].filter(r => GT[g].f(...r) === want);
        const bad = [[0,0],[0,1],[1,0],[1,1]].filter(r => GT[g].f(...r) !== want);
        if (!rows.length || !bad.length) return {q:`Элемент <b>${g}</b>. Чему равен выход при A=1, B=1?`, o:[String(GT[g].f(1,1)), String(1 - GT[g].f(1,1))], a:0, e:GT[g].d};
        const r = pick(rows), wr = shuffle(bad).slice(0, 3);
        const lab = x => `A=${x[0]}, B=${x[1]}`;
        return {q:`Элемент <b>${g}</b>. При каких входах лампа ${want ? '<b>горит</b> (F=1)' : '<b>не горит</b> (F=0)'}?`, o:[lab(r), ...wr.map(lab)], a:0, e:GT[g].d};
      }, {mono:true});
    }
    function draw(){ box.innerHTML = ''; mode === 'play' ? sandbox() : mode === 'guess' ? guess() : lamp(); }
    draw();
  }});

/* ================= 2-7 Заполни таблицу истинности ================= */
const imp = (x, y) => (!x || y) ? 1 : 0;
const EXPR2 = [['A ∧ B', (A,B) => A & B], ['A ∨ B', (A,B) => A | B], ['¬A ∨ B', (A,B) => (1 - A) | B], ['A → B', (A,B) => imp(A,B)], ['¬(A ∧ B)', (A,B) => 1 - (A & B)], ['A ≡ B', (A,B) => A === B ? 1 : 0], ['¬A ∧ B', (A,B) => (1 - A) & B], ['¬(A ∨ B)', (A,B) => 1 - (A | B)]];
const EXPR3 = [['(A ∨ B) ∧ ¬C', (A,B,C) => (A|B) & (1-C)], ['A ∧ B ∨ C', (A,B,C) => (A&B) | C], ['¬A ∧ (B ∨ C)', (A,B,C) => (1-A) & (B|C)], ['(A → B) ∧ C', (A,B,C) => imp(A,B) & C], ['A ∨ ¬B ∧ C', (A,B,C) => A | ((1-B) & C)], ['¬(A ∨ B) ∨ C', (A,B,C) => (1-(A|B)) | C], ['(A ∧ ¬B) ∨ (B ∧ C)', (A,B,C) => (A&(1-B)) | (B&C)]];
ENT.game('truth', {title:'Заполни таблицу истинности', emoji:'📋', chapter:2, topic:'2-7', short:'Нажимай на клетки: 0 или 1',
  desc:'Нажимайте на клетки столбца F, чтобы поставить 0 или 1, затем проверьте. Начните с двух переменных, потом переходите к трём.',
  mount(el, ctx){
    const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
    let n = 2;
    const seg = h('div',{class:'seg'}); [[2,'2 переменные'],[3,'3 переменные']].forEach(([k, l]) => seg.append(h('button',{class:k === n ? 'on' : '',onclick:e => { n = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); newT(); }}, l)));
    const title = h('div',{class:'big-task'}); const tbl = h('div'); const fb = G.fb();
    const btns = h('div',{class:'row',style:'justify-content:center'});
    el.append(h('div',{class:'row',style:'justify-content:space-between'}, seg, sc.el), title, tbl, btns, fb);
    let ex, vals, rows, done;
    const newT = () => {
      ex = pick(n === 2 ? EXPR2 : EXPR3); rows = []; for (let i = 0; i < 2 ** n; i++) rows.push([...Array(n)].map((_, k) => (i >> (n - 1 - k)) & 1));
      vals = rows.map(() => null); done = false; fb.style.display = 'none';
      title.innerHTML = `F = ${ex[0]}`; draw();
      btns.replaceChildren(h('button',{class:'btn pri',onclick:check},'Проверить'), h('button',{class:'btn ghost',onclick:newT},'Другое выражение'));
    };
    const draw = () => {
      const names = 'ABC'.slice(0, n).split('');
      const t = h('table',{class:'tt'}, h('tr',{}, names.map(x => h('th',{}, x)), h('th',{}, 'F')));
      rows.forEach((r, i) => {
        const right = ex[1](...r);
        const cell = h('td',{class:'cell' + (done ? (vals[i] === right ? ' okc' : ' badc') : ''),onclick:() => { if (done) return; vals[i] = vals[i] === 1 ? 0 : vals[i] === 0 ? null : 1; draw(); }}, vals[i] == null ? '·' : String(vals[i]));
        if (done && vals[i] !== right) cell.title = 'верно: ' + right;
        t.append(h('tr',{}, r.map(x => h('td',{}, String(x))), cell));
      });
      tbl.replaceChildren(t);
    };
    const check = () => {
      if (done) return; if (vals.some(v => v == null)) { toast('Заполните все клетки'); return; }
      done = true; const errs = rows.filter((r, i) => ex[1](...r) !== vals[i]).length; sc.hit(!errs); draw();
      G.showFb(fb, !errs, errs ? `Ошибок: ${errs}. Верный столбец F: ${rows.map(r => ex[1](...r)).join(' ')}. Порядок: ¬, ∧, ∨, →, ≡.` : 'Все строки верны.');
      btns.replaceChildren(h('button',{class:'btn pri',onclick:newT},'Дальше →'));
    };
    newT();
  }});

/* ================= 2-9 Логическая схема ================= */
const CIRC = [
  {f:'(A ∧ B) ∨ C', g1:'И', g2:'ИЛИ', calc:(A,B,C) => (A&B)|C},
  {f:'(A ∨ B) ∧ C', g1:'ИЛИ', g2:'И', calc:(A,B,C) => (A|B)&C},
  {f:'¬(A ∧ B) ∧ C', g1:'И-НЕ', g2:'И', calc:(A,B,C) => (1-(A&B))&C},
  {f:'¬(A ∨ B) ∨ C', g1:'ИЛИ-НЕ', g2:'ИЛИ', calc:(A,B,C) => (1-(A|B))|C},
  {f:'(A ∧ B) ∧ ¬C', g1:'И', g2:'И', notC:true, calc:(A,B,C) => (A&B)&(1-C)},
  {f:'(A ∨ B) ∧ ¬C', g1:'ИЛИ', g2:'И', notC:true, calc:(A,B,C) => (A|B)&(1-C)},
  {f:'¬(A ∨ B) ∧ C', g1:'ИЛИ-НЕ', g2:'И', calc:(A,B,C) => (1-(A|B))&C},
];
ENT.game('circuit', {title:'Собери схему', emoji:'🔌', chapter:2, topic:'2-9', short:'Включи лампу переключателями A, B, C',
  desc:'Схема из двух логических элементов. Переключайте входы A, B, C (нажатием), чтобы лампа загорелась, затем ответьте, сколько всего наборов зажигают лампу.',
  mount(el, ctx){
    const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
    const svgBox = h('div'); const info = h('div',{style:'text-align:center;margin:6px 0'}); const fb = G.fb(); const q2 = h('div',{style:'text-align:center'});
    el.append(sc.el, info, svgBox, q2, fb);
    let c, A = 0, B = 0, C = 0, lit = false;
    const lab = g => g === 'И' ? '&amp;' : g === 'ИЛИ' ? '1' : g === 'И-НЕ' ? '&amp;' : '1';
    const neg = g => /-НЕ$/.test(g);
    const draw = () => {
      const m = c.g1 === 'И' ? A & B : c.g1 === 'ИЛИ' ? A | B : c.g1 === 'И-НЕ' ? 1 - (A & B) : 1 - (A | B);
      const cc = c.notC ? 1 - C : C;
      const out = c.calc(A, B, C);
      const w = v => v ? 'wire on' : 'wire';
      const sw = (n, v, y) => `<g class="sw" data-in="${n}"><rect x="8" y="${y - 17}" width="58" height="34" rx="10" fill="${v ? 'var(--ok)' : 'var(--bg2)'}" stroke="var(--ink)" stroke-width="2"/><text x="37" y="${y + 5}" text-anchor="middle" ${v ? 'style="fill:#fff"' : ''}>${n}=${v}</text></g>`;
      svgBox.innerHTML = `<svg class="circuit" viewBox="0 0 520 220">
        ${sw('A', A, 40)}${sw('B', B, 100)}${sw('C', C, 175)}
        <path class="${w(A)}" d="M66 40 H150"/><path class="${w(B)}" d="M66 100 H150"/>
        <rect class="gate" x="150" y="25" width="80" height="90" rx="12"/><text x="190" y="77" text-anchor="middle" style="font-size:22px">${lab(c.g1)}</text>
        ${neg(c.g1) ? '<circle class="gate" cx="238" cy="70" r="8"/>' : ''}
        <path class="${w(m)}" d="M${neg(c.g1) ? 246 : 230} 70 H290 V95 H330"/>
        ${c.notC ? `<path class="${w(C)}" d="M66 175 H120"/><rect class="gate" x="120" y="155" width="50" height="40" rx="8"/><text x="145" y="181" text-anchor="middle">1</text><circle class="gate" cx="178" cy="175" r="7"/><path class="${w(cc)}" d="M185 175 H290 V145 H330"/>`
                  : `<path class="${w(C)}" d="M66 175 H290 V145 H330"/>`}
        <rect class="gate" x="330" y="75" width="80" height="90" rx="12"/><text x="370" y="127" text-anchor="middle" style="font-size:22px">${lab(c.g2)}</text>
        <path class="${w(out)}" d="M410 120 H450"/><circle class="lamp${out ? ' on' : ''}" cx="475" cy="120" r="22"/>
      </svg>`;
      svgBox.querySelectorAll('[data-in]').forEach(g => g.addEventListener('click', () => { const k = g.dataset.in; if (k === 'A') A ^= 1; if (k === 'B') B ^= 1; if (k === 'C') C ^= 1; draw(); }));
      if (out && !lit){ lit = true; toast('Лампа горит! 💡'); ask(); }
    };
    const ask = () => {
      let cnt = 0; for (let i = 0; i < 8; i++) cnt += c.calc((i >> 2) & 1, (i >> 1) & 1, i & 1);
      q2.replaceChildren(h('p',{}, 'Теперь вопрос: при скольких наборах (A, B, C) из 8 лампа горит?'), h('div',{class:'chips',style:'justify-content:center'}, [...Array(9)].map((_, k) => h('button',{class:'chipb',onclick:() => {
        const ok = k === cnt; sc.hit(ok); G.showFb(fb, ok, `Формула схемы: F = ${c.f}. Наборов, где F = 1: ${cnt}.`);
        q2.replaceChildren(h('button',{class:'btn pri',onclick:newC},'Следующая схема →'));
      }}, String(k)))));
    };
    const newC = () => { c = pick(CIRC); A = B = C = 0; lit = false; fb.style.display = 'none'; q2.innerHTML = ''; info.innerHTML = `Цель: <b>зажгите лампу</b> <span class="muted small">(формула откроется после ответа)</span>`; draw(); if (c.calc(0,0,0)){ lit = true; ask(); } };
    newC();
  }});

/* ================= 3-1 Топологии ================= */
function topoSvg(kind){
  const P = [], E = []; let extra = '';
  const node = (x, y, s = 'PC') => { P.push([x, y, s]); return P.length - 1; };
  if (kind === 'Шина'){ for (let i = 0; i < 5; i++){ const k = node(60 + i * 100, i % 2 ? 150 : 40); E.push([k, null, 60 + i * 100]); } extra = '<path d="M30 95 H530" stroke="var(--ink)" stroke-width="5"/>'; }
  else if (kind === 'Звезда'){ const c = node(280, 95, 'SW'); for (let i = 0; i < 6; i++){ const a = i * Math.PI / 3; E.push([c, node(280 + 170 * Math.cos(a), 95 + 70 * Math.sin(a))]); } }
  else if (kind === 'Кольцо'){ for (let i = 0; i < 6; i++){ const a = i * Math.PI / 3; node(280 + 150 * Math.cos(a), 95 + 70 * Math.sin(a)); } for (let i = 0; i < 6; i++) E.push([i, (i + 1) % 6]); }
  else if (kind === 'Дерево'){ const r = node(280, 25, 'SW'); const a = node(160, 95, 'SW'), b = node(400, 95, 'SW'); E.push([r, a], [r, b]); [90, 160, 230].forEach(x => E.push([a, node(x, 165)])); [340, 470].forEach(x => E.push([b, node(x, 165)])); }
  else { for (let i = 0; i < 5; i++){ const a = i * 2 * Math.PI / 5 - Math.PI / 2; node(280 + 150 * Math.cos(a), 100 + 80 * Math.sin(a)); } for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) E.push([i, j]); }
  const lines = E.map(([a, b, x]) => b == null ? `<path d="M${x} ${P[a][1]} V95" stroke="var(--ink)" stroke-width="3"/>` : `<path d="M${P[a][0]} ${P[a][1]} L${P[b][0]} ${P[b][1]}" stroke="var(--mut)" stroke-width="3"/>`).join('');
  const nodes = P.map(([x, y, s]) => s === 'SW' ? `<rect x="${x - 26}" y="${y - 14}" width="52" height="28" rx="6" fill="var(--acc)"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="fill:#fff;font-size:11px">switch</text>` : `<rect x="${x - 20}" y="${y - 15}" width="40" height="28" rx="5" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><rect x="${x - 8}" y="${y + 13}" width="16" height="4" fill="var(--ink)"/>`).join('');
  return `<svg class="circuit" viewBox="0 0 560 195">${extra}${lines}${nodes}</svg>`;
}
const TOPO_E = {'Шина':'все компьютеры подключены к одному общему кабелю','Звезда':'все компьютеры подключены к центральному узлу (коммутатору)','Кольцо':'каждый компьютер соединён с двумя соседними','Дерево':'иерархия: узлы верхнего уровня связаны с нижними','Ячеистая':'каждый узел связан со всеми (или многими) другими'};
ENT.game('topology', {title:'Узнай топологию', emoji:'🕸️', chapter:3, topic:'3-1', short:'Шина, звезда, кольцо, дерево…',
  desc:'Определите топологию сети по схеме или по описанию.',
  mount(el, ctx){
    const K = Object.keys(TOPO_E);
    G.quizGame(el, ctx, () => {
      const k = pick(K);
      const o = [k, ...shuffle(K.filter(x => x !== k)).slice(0, 3)];
      if (Math.random() < 0.7) return {q:'Какая это топология?', node:h('div',{html:topoSvg(k)}), o, a:0, e:TOPO_E[k] + '.'};
      return {q:`Топология, в которой ${TOPO_E[k]}:`, o, a:0, e:''};
    });
  }});

/* ================= 3-5 IP-адрес ================= */
ENT.game('ipgame', {title:'Собери IP-адрес', emoji:'🧩', chapter:3, topic:'3-5', featured:true, short:'Склей обрывки в правильный IP',
  desc:'Нажимайте на фрагменты в нужном порядке, чтобы получился правильный IP-адрес: 4 числа от 0 до 255 через точку, без ведущих нулей. Режим «Адрес сети» — поразрядное И с маской.',
  mount(el, ctx){
    const seg = h('div',{class:'seg'}); let mode = 'frag';
    const box = h('div',{style:'margin-top:12px'});
    [['frag','Обрывки'],['net','Адрес сети'],['valid','Верный или нет']].forEach(([k, l]) => seg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); }}, l)));
    el.append(seg, box);
    const valid = s => { const p = s.split('.'); return p.length === 4 && p.every(x => /^(0|[1-9]\d{0,2})$/.test(x) && +x <= 255); };
    function frag(){
      const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
      const pieces = h('div',{class:'chips',style:'justify-content:center;margin:14px 0'});
      const built = h('div',{class:'big-task mono',style:'min-height:48px'});
      const fb = G.fb(); const btns = h('div',{class:'row',style:'justify-content:center'});
      box.append(sc.el, h('p',{class:'muted',style:'text-align:center;margin:8px 0 0'},'Листок с IP-адресом порвали. Восстановите адрес:'), pieces, built, btns, fb);
      let frs, order, answer;
      const newR = () => {
        for (let t = 0; t < 300; t++){
          const ip = [rnd(1, 223), rnd(0, 255), rnd(0, 255), rnd(0, 255)].join('.');
          const cuts = new Set(); while (cuts.size < 3) cuts.add(rnd(1, ip.length - 1));
          const cs = [...cuts].sort((a, b) => a - b);
          const f = [ip.slice(0, cs[0]), ip.slice(cs[0], cs[1]), ip.slice(cs[1], cs[2]), ip.slice(cs[2])];
          let cnt = 0; const perm = (arr, cur) => { if (!arr.length){ if (valid(cur.join(''))) cnt++; return; } arr.forEach((x, i) => perm(arr.filter((_, j) => j !== i), cur.concat(x))); };
          perm(f, []);
          if (cnt === 1){ answer = ip; frs = shuffle(f); break; }
        }
        order = []; fb.style.display = 'none'; draw();
        btns.replaceChildren(h('button',{class:'btn',onclick:() => { order = []; draw(); }},'Сбросить'), h('button',{class:'btn ghost',onclick:newR},'Другой адрес'));
      };
      const draw = () => {
        pieces.replaceChildren(...frs.map((f, i) => h('button',{class:'chipb mono' + (order.includes(i) ? ' on' : ''),style:'font-size:20px;padding:10px 18px',disabled:order.includes(i) ? true : null,onclick:() => { order.push(i); draw(); if (order.length === 4) fin(); }}, `${'АБВГ'[i]}: ${f}`)));
        built.textContent = order.map(i => frs[i]).join('') || '…';
      };
      const fin = () => {
        const s = order.map(i => frs[i]).join(''); const ok = s === answer;
        sc.hit(ok); G.flash(built, ok);
        G.showFb(fb, ok, ok ? `Порядок: ${order.map(i => 'АБВГ'[i]).join('')}` : `${valid(s) ? 'Это тоже похоже на IP, но' : 'Так не получается IP:'} правильный адрес — <b>${answer}</b> (${answer.split('.').length} числа, каждое ≤ 255, без ведущих нулей).`);
        setTimeout(newR, ok ? 1200 : 2600);
      };
      newR();
    }
    function net(){
      G.inputRound(box, ctx, () => {
        const m = pick([128,192,224,240,248,252]); const ip = [192, 168, rnd(0, 255), rnd(1, 254)];
        const r = ip[3] & m;
        return {q:`<span class="mono">IP ${ip.join('.')}<br>маска 255.255.255.${m}</span><br><span style="font-size:.7em" class="muted">Последнее число адреса сети?</span>`,
          ans:String(r), e:`${ip[3]} = ${ip[3].toString(2).padStart(8,'0')}<br>${m} = ${m.toString(2)}<br>AND = ${r.toString(2).padStart(8,'0')} = ${r}. Адрес сети: 192.168.${ip[2]}.${r}`};
      }, {ph:'число'});
    }
    function vld(){
      G.quizGame(box, ctx, () => {
        const ok = Math.random() < 0.5;
        let s = [rnd(1, 223), rnd(0, 255), rnd(0, 255), rnd(0, 255)];
        let why = 'Все 4 числа в диапазоне 0–255.';
        if (!ok){ const t = rnd(0, 3); if (t === 0){ s[rnd(0, 3)] = rnd(256, 400); why = 'Есть число больше 255.'; } else if (t === 1){ s = s.slice(0, 3); why = 'Всего 3 числа, нужно 4.'; } else if (t === 2){ s.push(rnd(0, 255)); why = '5 чисел, нужно 4.'; } else { s[rnd(1, 3)] = '-' + rnd(1, 9); why = 'Отрицательных чисел быть не может.'; } }
        return {q:`<span class="mono">${s.join('.')}</span>`, o:['Может быть IP-адресом','Не может быть IP-адресом'], a:ok ? 0 : 1, e:why};
      });
    }
    function draw(){ box.innerHTML = ''; mode === 'frag' ? frag() : mode === 'net' ? net() : vld(); }
    draw();
  }});
})();
