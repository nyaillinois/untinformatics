/* Ранние игры разделов 2–3: двоичные карточки, гонка переводов, калькулятор объёма, IP-адреса.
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

/* 1-1 «Устройства по стаканчикам» — в games/game-devices.js */

/* 1-3 «Пирамида памяти» — в games/lazy/ch1.js */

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
        do { const gw = pick([128,256,512]), gh = pick([128,256,512]), gi = pick([1,2,4,8]); goal = gw * gh * gi / 8 / 1024; } while (goal === 64); /* 64 Кбайт уже стоит на старте */
      } else if (mode === 'txt'){
        const [l1, P] = sel('Страниц', [1,2,4,8,10,16,32], 4), [l2, L] = sel('Строк на странице', [16,32,40,50,64], 32), [l3, Cc] = sel('Символов в строке', [32,40,60,64,128], 64), [l4, E] = sel('Кодировка', [8,16], 8, x => x === 8 ? '8 бит (ASCII, КОИ-8)' : '16 бит (Unicode)');
        fields = [l1, l2, l3, l4]; calc = () => ({bits: P.value * L.value * Cc.value * E.value, f:`I = ${P.value} · ${L.value} · ${Cc.value} символов · ${E.value} бит`});
        goal = pick([4,16,32,64]); /* 8 Кбайт уже стоит на старте */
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

/* 2-5 «Телеграф ASCII» — в games/lazy/ch2.js */

/* 2-8 «Мастерская вентилей» — в games/lazy/ch2.js */

/* 2-7 «Детектор истины» — в games/lazy/ch2.js */

/* 2-9 «Конструктор схем» — в games/lazy/ch2.js */

/* 3-1 «Сетевой архитектор» — в games/lazy/ch3.js */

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
