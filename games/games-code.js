/* Игры разделов 4–7: копирование формул, трассировка Python, сортировки, графы,
   песочница HTML/CSS и SQL-тренажёр. */
(function(){
'use strict';
const {h, rnd, pick, shuffle, esc, toast} = ENT;
const G = ENT.G;

/* ================= 4-5 Копирование формул ================= */
ENT.game('sheetcopy', {title:'Копирование формул и $', emoji:'📑', chapter:4, topic:'4-5', short:'Куда «поедут» ссылки при копировании?',
  desc:'Формула записана в жёлтой ячейке. Нажмите на любую другую ячейку — увидите, какой станет формула после копирования. Знак $ «замораживает» столбец или строку. Затем проверьте себя в режиме «Тест».',
  mount(el, ctx){
    const COLS = 'ABCDEF', ROWS = 7;
    const seg = h('div',{class:'seg'}); let mode = 'see';
    [['see','Исследовать'],['test','Тест']].forEach(([k, l]) => seg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); newF(); }}, l)));
    const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
    const task = h('div',{style:'text-align:center;font-size:18px;margin:10px 0'}); const gridBox = h('div',{style:'overflow:auto'}); const out = h('div',{class:'formula',style:'text-align:center'}); const chips = h('div',{class:'chips',style:'justify-content:center;margin:10px 0'}); const fb = G.fb();
    el.append(h('div',{class:'row',style:'justify-content:space-between'}, seg, sc.el), task, gridBox, out, chips, fb);
    const vals = {}; COLS.split('').forEach((c, i) => { for (let r = 1; r <= ROWS; r++) vals[c + r] = (i + 1) * r + rnd(0, 3); });
    let src, f, tgt, locked;
    const shift = (f, dc, dr) => f.replace(/(\$?)([A-F])(\$?)(\d+)/g, (m, a, c, b, r) => { const ci = COLS.indexOf(c) + (a ? 0 : dc), ri = +r + (b ? 0 : dr); if (ci < 0 || ci >= COLS.length || ri < 1) return '#ССЫЛ!'; return (a ? '$' : '') + COLS[ci] + (b ? '$' : '') + ri; });
    const evalF = s => { if (s.includes('#')) return '#ССЫЛ!'; try { const e = s.slice(1).replace(/\$/g, '').replace(/([A-F])(\d+)/g, (m, c, r) => (vals[c + r] ?? 0)); return Function('return (' + e + ')')(); } catch(_){ return '?'; } };
    const draw = () => {
      let t = '<table class="grid-sheet"><tr><th></th>' + COLS.split('').map(c => `<th>${c}</th>`).join('') + '</tr>';
      for (let r = 1; r <= ROWS; r++){ t += `<tr><th>${r}</th>` + COLS.split('').map(c => { const id = c + r; const cls = id === src ? 'src' : id === tgt ? 'hl' : ''; return `<td data-c="${id}" class="${cls}" style="cursor:pointer">${id === src ? '<small>' + esc(f) + '</small>' : vals[id]}</td>`; }).join('') + '</tr>'; }
      gridBox.innerHTML = t + '</table>';
      gridBox.querySelectorAll('td[data-c]').forEach(td => td.addEventListener('click', () => { if (mode !== 'see') return; const id = td.dataset.c; if (id === src) return; tgt = id; draw(); show(); }));
    };
    const pos = id => [COLS.indexOf(id[0]), +id.slice(1)];
    const show = () => { const [c1, r1] = pos(src), [c2, r2] = pos(tgt); const nf = shift(f, c2 - c1, r2 - r1); out.innerHTML = `${src}: <b>${esc(f)}</b> → ${tgt}: <b>${esc(nf)}</b> = ${evalF(nf)}<br><span class="small muted">сдвиг: ${c2 - c1} по столбцам, ${r2 - r1} по строкам</span>`; };
    const newF = () => {
      const ref = () => { const k = rnd(0, 3); return (k & 1 ? '$' : '') + COLS[rnd(0, 2)] + (k & 2 ? '$' : '') + rnd(1, 3); };
      f = `=${ref()}${pick(['+','*','-'])}${ref()}`;
      src = COLS[rnd(2, 3)] + rnd(2, 3); tgt = null; locked = false; fb.style.display = 'none'; chips.innerHTML = '';
      if (mode === 'see'){ task.innerHTML = `Формула в <b>${src}</b>: <code>${esc(f)}</code>. Нажмите на ячейку, куда её скопировать.`; out.innerHTML = '<span class="muted">Выберите ячейку…</span>'; draw(); chips.append(h('button',{class:'btn ghost',onclick:newF},'Другая формула')); return; }
      let ok = false, nf;
      for (let t = 0; t < 30 && !ok; t++){ tgt = COLS[rnd(0, 5)] + rnd(1, ROWS); if (tgt === src) continue; const [c1, r1] = pos(src), [c2, r2] = pos(tgt); nf = shift(f, c2 - c1, r2 - r1); ok = !nf.includes('#'); }
      if (!ok) return newF();
      const [c1, r1] = pos(src), [c2, r2] = pos(tgt);
      const opts = new Set([nf]);
      [shift(f.replace(/\$/g, ''), c2 - c1, r2 - r1), f, shift(f, r2 - r1, c2 - c1), shift(f, c2 - c1 + 1, r2 - r1), shift(f, c2 - c1, r2 - r1 + 1)].forEach(x => { if (!x.includes('#') && opts.size < 4) opts.add(x); });
      task.innerHTML = `Формулу <code>${esc(f)}</code> из <b>${src}</b> скопировали в <b>${tgt}</b>. Какой она станет?`;
      out.innerHTML = ''; draw();
      chips.replaceChildren(...shuffle([...opts]).map(o => h('button',{class:'chipb mono',onclick:e => {
        if (locked) return; locked = true; const good = o === nf; sc.hit(good); e.currentTarget.style.background = good ? 'var(--okbg)' : 'var(--badbg)';
        G.showFb(fb, good, `Сдвиг на ${c2 - c1} столбц. и ${r2 - r1} строк: <b>${esc(nf)}</b>. Ссылки с $ перед буквой не меняют столбец, с $ перед числом — строку.`);
        setTimeout(newF, good ? 1100 : 2800);
      }}, o)));
    };
    newF();
  }});

/* ================= 5-4 Трассировка Python ================= */
function traceProgs(){
  const P = [];
  { const a = rnd(1, 3), b = a + rnd(3, 4);
    const code = [`s = 0`, `for i in range(${a}, ${b}):`, `    s = s + i`, `print(s)`];
    const st = []; let s; st.push({l:0, v:{}}); s = 0; st.push({l:1, v:{s}});
    for (let i = a; i < b; i++){ st.push({l:1, v:{s, i}, n:`i = ${i}`}); s += i; st.push({l:2, v:{s, i}}); }
    st.push({l:1, v:{s, i:b - 1}, n:'range закончился — выходим из цикла'}); st.push({l:3, v:{s, i:b - 1}, out:String(s)});
    P.push({name:'Сумма в цикле for', code, st}); }
  { const x0 = rnd(1, 3), lim = rnd(20, 50);
    const code = [`x = ${x0}`, `k = 0`, `while x < ${lim}:`, `    x = x * 2`, `    k = k + 1`, `print(x, k)`];
    const st = [{l:0, v:{}}]; let x = x0, k; st.push({l:1, v:{x}}); k = 0;
    while (true){ st.push({l:2, v:{x, k}, n:`${x} < ${lim}? ${x < lim ? 'да' : 'нет'}`}); if (!(x < lim)) break; x *= 2; st.push({l:3, v:{x, k}}); k++; st.push({l:4, v:{x, k}}); }
    st.push({l:5, v:{x, k}, out:`${x} ${k}`});
    P.push({name:'Цикл while', code, st}); }
  { const n0 = rnd(100, 999);
    const code = [`n = ${n0}`, `s = 0`, `while n > 0:`, `    s = s + n % 10`, `    n = n // 10`, `print(s)`];
    const st = [{l:0, v:{}}]; let n = n0, s; st.push({l:1, v:{n}}); s = 0;
    while (true){ st.push({l:2, v:{n, s}, n:`${n} > 0? ${n > 0 ? 'да' : 'нет'}`}); if (!(n > 0)) break; s += n % 10; st.push({l:3, v:{n, s}, n:`n % 10 = ${n % 10}`}); n = Math.floor(n / 10); st.push({l:4, v:{n, s}}); }
    st.push({l:5, v:{n, s}, out:String(s)});
    P.push({name:'Сумма цифр', code, st}); }
  { const L = [...Array(5)].map(() => rnd(1, 30));
    const code = [`a = [${L.join(', ')}]`, `m = a[0]`, `for x in a:`, `    if x > m:`, `        m = x`, `print(m)`];
    const st = [{l:0, v:{}}]; st.push({l:1, v:{a:`[${L.join(', ')}]`}}); let m = L[0]; st.push({l:1, v:{a:`[${L.join(', ')}]`, m}});
    for (const x of L){ st.push({l:2, v:{m, x}, n:`x = ${x}`}); st.push({l:3, v:{m, x}, n:`${x} > ${m}? ${x > m ? 'да' : 'нет'}`}); if (x > m){ m = x; st.push({l:4, v:{m, x}}); } }
    st.push({l:5, v:{m}, out:String(m)});
    P.push({name:'Максимум в списке', code, st}); }
  { let a = rnd(12, 40), b = rnd(12, 40); if (a === b) b += 6;
    const code = [`a = ${a}`, `b = ${b}`, `while a != b:`, `    if a > b:`, `        a = a - b`, `    else:`, `        b = b - a`, `print(a)`];
    const st = [{l:0, v:{}}, {l:1, v:{a}}];
    while (true){ st.push({l:2, v:{a, b}, n:`${a} != ${b}? ${a !== b ? 'да' : 'нет'}`}); if (a === b) break; st.push({l:3, v:{a, b}, n:`${a} > ${b}? ${a > b ? 'да' : 'нет'}`}); if (a > b){ a -= b; st.push({l:4, v:{a, b}}); } else { st.push({l:5, v:{a, b}}); b -= a; st.push({l:6, v:{a, b}}); } }
    st.push({l:7, v:{a, b}, out:String(a)});
    P.push({name:'Алгоритм Евклида (НОД)', code, st}); }
  { const n = rnd(3, 5);
    const code = [`for i in range(1, ${n + 1}):`, `    if i % 2 == 0:`, `        continue`, `    print(i * i)`];
    const st = []; const out = [];
    for (let i = 1; i <= n; i++){ st.push({l:0, v:{i}, n:`i = ${i}`}); st.push({l:1, v:{i}, n:`${i} % 2 = ${i % 2}`}); if (i % 2 === 0){ st.push({l:2, v:{i}, n:'continue: сразу к следующему i'}); continue; } out.push(i * i); st.push({l:3, v:{i}, out:out.join('\n')}); }
    P.push({name:'continue в цикле', code, st}); }
  return P;
}
ENT.game('tracer', {title:'Трассировщик Python', emoji:'🔍', chapter:5, topic:'5-4', featured:true, short:'Выполняй программу по шагам',
  desc:'Нажимайте «Шаг», чтобы выполнить следующую строку. Жёлтым подсвечена текущая строка, справа — значения переменных. Сначала попробуйте предсказать вывод.',
  mount(el, ctx){
    let progs = traceProgs(), cur = 0, k = 0, playing;
    const chips = h('div',{class:'chips',style:'margin-bottom:10px'});
    const pre = h('pre',{class:'code',style:'margin:0'}); const vars = h('div',{class:'vars'}); const note = h('div',{class:'small muted',style:'min-height:22px;margin-top:6px'}); const out = h('div',{class:'outbox'});
    const guess = h('input',{class:'inp mono',placeholder:'ваш прогноз вывода',style:'max-width:220px'}); const gfb = h('span',{class:'small'});
    const ctl = h('div',{class:'row',style:'margin-top:10px'},
      h('button',{class:'btn',onclick:() => { k = Math.max(0, k - 1); draw(); }},'← Назад'),
      h('button',{class:'btn pri',onclick:() => step()},'Шаг →'),
      h('button',{class:'btn',onclick:() => toggle()},'▶ Авто'),
      h('button',{class:'btn ghost',onclick:() => { k = 0; draw(); }},'Сначала'),
      h('button',{class:'btn ghost',onclick:() => { progs = traceProgs(); k = 0; drawChips(); draw(); }},'Новые числа'));
    el.append(chips, h('div',{class:'trace'}, h('div',{}, pre, note), h('div',{}, vars, out)), ctl, h('div',{class:'row',style:'margin-top:10px'}, guess, h('button',{class:'btn',onclick:checkGuess},'Проверить прогноз'), gfb));
    ENT.onLeave(() => clearInterval(playing));
    function drawChips(){ chips.replaceChildren(...progs.map((p, i) => h('button',{class:'chipb' + (i === cur ? ' on' : ''),onclick:() => { cur = i; k = 0; drawChips(); draw(); gfb.textContent = ''; guess.value = ''; }}, p.name))); }
    function step(){ const p = progs[cur]; if (k < p.st.length - 1){ k++; draw(); } else { clearInterval(playing); playing = null; toast('Программа завершена'); } }
    function toggle(){ if (playing){ clearInterval(playing); playing = null; } else playing = setInterval(step, 700); }
    function finalOut(){ const p = progs[cur]; let o = ''; p.st.forEach(s => { if (s.out != null) o = s.out; }); return o; }
    function checkGuess(){ const want = finalOut().trim().replace(/\s+/g, ' '); const ok = guess.value.trim().replace(/\s+/g, ' ') === want; gfb.innerHTML = ok ? '<b style="color:var(--ok)">Верно! ✓</b>' : `<b style="color:var(--bad)">Нет.</b> Пройдите по шагам и проверьте.`; if (ok) ctx.save('solved', (ctx.load('solved') || 0) + 1); }
    function draw(){
      const p = progs[cur], s = p.st[k];
      pre.innerHTML = p.code.map((ln, i) => `<span class="ln${i === s.l ? ' cur' : ''}">${ENT.highlight(ln, 'py') || ' '}</span>`).join('');
      const prev = k ? p.st[k - 1].v : {};
      const names = Object.keys(s.v);
      vars.innerHTML = '<table><tr><th>Переменная</th><th>Значение</th></tr>' + (names.length ? names.map(n => `<tr class="${prev[n] !== s.v[n] ? 'chg' : ''}"><td>${n}</td><td>${esc(s.v[n])}</td></tr>`).join('') : '<tr><td colspan="2" class="muted">пока нет</td></tr>') + '</table>';
      note.textContent = `Шаг ${k + 1} из ${p.st.length}` + (s.n ? ' · ' + s.n : '');
      let o = ''; for (let i = 0; i <= k; i++) if (p.st[i].out != null) o = p.st[i].out; out.textContent = o ? o : '>>> вывод появится здесь';
    }
    drawChips(); draw();
  }});

/* ================= 5-14 Сортировки ================= */
ENT.game('sorting', {title:'Визуализатор сортировок', emoji:'📶', chapter:5, topic:'5-14', short:'Пузырёк, выбор и вставки — по шагам',
  desc:'Смотрите, как работает сортировка: жёлтые столбики сравниваются, красные меняются местами, зелёные уже на своём месте. Счётчики показывают число сравнений и обменов.',
  mount(el, ctx){
    let alg = 'bubble', arr, steps, k, playing;
    const NAMES = {bubble:'Пузырьком', select:'Выбором', insert:'Вставками'};
    const chips = h('div',{class:'chips'}); const bars = h('div',{class:'arr'}); const info = h('div',{style:'text-align:center;min-height:26px'}); const cnt = h('div',{class:'score-line',style:'justify-content:center'});
    const ctl = h('div',{class:'row',style:'justify-content:center;margin-top:8px'},
      h('button',{class:'btn pri',onclick:() => step()},'Шаг →'), h('button',{class:'btn',onclick:() => toggle()},'▶ Авто'), h('button',{class:'btn ghost',onclick:() => reset(true)},'Новый массив'));
    const code = h('div');
    el.append(chips, bars, info, cnt, ctl, code);
    ENT.onLeave(() => clearInterval(playing));
    const CODES = {
      bubble:`for i in range(n - 1):\n    for j in range(n - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]`,
      select:`for i in range(n - 1):\n    m = i\n    for j in range(i + 1, n):\n        if a[j] < a[m]:\n            m = j\n    a[i], a[m] = a[m], a[i]`,
      insert:`for i in range(1, n):\n    x = a[i]\n    j = i - 1\n    while j >= 0 and a[j] > x:\n        a[j + 1] = a[j]\n        j -= 1\n    a[j + 1] = x`};
    function record(){
      const a = arr.slice(), S = [], n = a.length, done = new Set(); let c = 0, s = 0;
      const push = (cmp, sw, msg) => S.push({a:a.slice(), cmp, sw, done:new Set(done), c, s, msg});
      if (alg === 'bubble'){
        for (let i = 0; i < n - 1; i++){ for (let j = 0; j < n - 1 - i; j++){ c++; push([j, j + 1], null, `Сравниваем ${a[j]} и ${a[j + 1]}`); if (a[j] > a[j + 1]){ [a[j], a[j + 1]] = [a[j + 1], a[j]]; s++; push(null, [j, j + 1], `Меняем местами: ${a[j + 1]} > ${a[j]}`); } } done.add(n - 1 - i); push(null, null, `Проход ${i + 1} завершён: самый большой «всплыл» в конец`); }
      } else if (alg === 'select'){
        for (let i = 0; i < n - 1; i++){ let m = i; for (let j = i + 1; j < n; j++){ c++; push([m, j], null, `Ищем минимум: ${a[j]} < ${a[m]}?`); if (a[j] < a[m]) m = j; } if (m !== i){ [a[i], a[m]] = [a[m], a[i]]; s++; } push(null, [i, m], `Минимум ${a[i]} ставим на позицию ${i}`); done.add(i); }
      } else {
        done.add(0);
        for (let i = 1; i < n; i++){ const x = a[i]; let j = i - 1; while (j >= 0){ c++; push([j, j + 1], null, `${a[j]} > ${x}?`); if (a[j] > x){ a[j + 1] = a[j]; a[j] = x; s++; push(null, [j, j + 1], `Сдвигаем ${a[j + 1]} вправо`); j--; } else break; } push(null, null, `Элемент ${x} вставлен на место`); }
      }
      for (let i = 0; i < n; i++) done.add(i); push(null, null, `Готово! Сравнений: ${c}, обменов: ${s}`);
      return S;
    }
    function reset(newArr){ clearInterval(playing); playing = null; if (newArr || !arr) arr = shuffle([...Array(8)].map(() => rnd(3, 40))); steps = record(); k = 0; draw(); }
    function step(){ if (k < steps.length){ k++; draw(); } else { clearInterval(playing); playing = null; } }
    function toggle(){ if (playing){ clearInterval(playing); playing = null; } else playing = setInterval(step, 500); }
    function draw(){
      chips.replaceChildren(...Object.keys(NAMES).map(a => h('button',{class:'chipb' + (a === alg ? ' on' : ''),onclick:() => { alg = a; reset(false); }}, NAMES[a])));
      const S = k === 0 ? {a:arr, done:new Set(), c:0, s:0, msg:'Нажмите «Шаг», чтобы начать'} : steps[k - 1];
      const mx = Math.max(...S.a);
      bars.replaceChildren(...S.a.map((v, i) => h('div',{class:(S.done && S.done.has(i) ? 'done' : '') + (S.cmp && S.cmp.includes(i) ? ' cmp' : '') + (S.sw && S.sw.includes(i) ? ' sw' : ''),style:`height:${30 + v / mx * 140}px`}, String(v))));
      info.textContent = S.msg || '';
      cnt.innerHTML = `<span>Сравнений: <b>${S.c}</b></span><span>Обменов: <b>${S.s}</b></span><span>Шаг ${k} / ${steps.length}</span>`;
      code.replaceChildren(ENT.codeBlock(CODES[alg], 'py'));
    }
    reset(true);
  }});

/* ================= 5-18 Графы: кратчайший путь ================= */
ENT.game('graph', {title:'Кратчайший путь', emoji:'🗺️', chapter:5, topic:'5-18', short:'Проложи самый короткий маршрут',
  desc:'Нажимайте на вершины по очереди, чтобы проложить маршрут из <b>A</b> в отмеченную вершину по рёбрам графа. Число на ребре — длина дороги. Найдите кратчайший путь!',
  mount(el, ctx){
    const POS = [[60,110],[180,40],[180,180],[320,40],[320,180],[450,110]], NM = 'ABCDEF';
    const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
    const task = h('div',{style:'text-align:center;font-size:18px'}); const box = h('div',{class:'graph'}); const info = h('div',{style:'text-align:center;min-height:26px;font-weight:600'}); const fb = G.fb();
    const btns = h('div',{class:'row',style:'justify-content:center'});
    el.append(sc.el, task, box, info, btns, fb);
    let E, path, tgt, best, done;
    const dist = () => { const d = Array(6).fill(Infinity); const u = Array(6).fill(false); d[0] = 0; for (let t = 0; t < 6; t++){ let v = -1; for (let i = 0; i < 6; i++) if (!u[i] && (v < 0 || d[i] < d[v])) v = i; u[v] = true; E.forEach(([a, b, w]) => { if (a === v && d[v] + w < d[b]) d[b] = d[v] + w; if (b === v && d[v] + w < d[a]) d[a] = d[v] + w; }); } return d; };
    const edge = (a, b) => E.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
    const newG = () => {
      const cand = [[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[1,4],[2,3],[3,5],[4,5]];
      do { E = cand.filter(() => Math.random() < 0.8).map(([a, b]) => [a, b, rnd(1, 9)]); best = dist(); } while (best[5] === Infinity || best[4] === Infinity || best[3] === Infinity);
      tgt = pick([3, 4, 5]); path = [0]; done = false; fb.style.display = 'none';
      task.innerHTML = `Маршрут из <b>A</b> в <b style="color:var(--acc)">${NM[tgt]}</b>`; draw();
      btns.replaceChildren(h('button',{class:'btn',onclick:() => { if (!done){ path = [0]; draw(); } }},'Сбросить путь'), h('button',{class:'btn ghost',onclick:newG},'Новый граф'));
    };
    const len = () => path.slice(1).reduce((s, v, i) => s + edge(path[i], v)[2], 0);
    const draw = () => {
      const onP = (a, b) => path.some((v, i) => i && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)));
      box.innerHTML = `<svg viewBox="0 0 510 220">${E.map(([a, b, w]) => `<line class="ed${onP(a, b) ? ' on' : ''}" x1="${POS[a][0]}" y1="${POS[a][1]}" x2="${POS[b][0]}" y2="${POS[b][1]}"/><text class="w" x="${(POS[a][0] + POS[b][0]) / 2}" y="${(POS[a][1] + POS[b][1]) / 2 - 9}">${w}</text>`).join('')}
        ${POS.map(([x, y], i) => `<g class="nd${path.includes(i) ? ' on' : ''}" data-v="${i}"><circle cx="${x}" cy="${y}" r="20" ${i === tgt ? 'style="stroke:var(--acc);stroke-width:4"' : ''}/><text x="${x}" y="${y}">${NM[i]}</text></g>`).join('')}</svg>`;
      box.querySelectorAll('[data-v]').forEach(g => g.addEventListener('click', () => click(+g.dataset.v)));
      info.textContent = `Путь: ${path.map(i => NM[i]).join(' → ')} · длина ${len()}`;
    };
    const click = v => {
      if (done) return; const last = path[path.length - 1];
      if (v === last && path.length > 1){ path.pop(); draw(); return; }
      if (!edge(last, v)){ toast('Между этими вершинами нет дороги'); return; }
      if (path.includes(v)){ toast('Вершина уже в пути'); return; }
      path.push(v); draw();
      if (v === tgt){ done = true; const L = len(), ok = L === best[tgt]; sc.hit(ok); G.showFb(fb, ok, ok ? `Длина ${L} — это кратчайший путь!` : `Ваш путь длиной ${L}, а кратчайший — ${best[tgt]}. Попробуйте найти его.`); btns.prepend(h('button',{class:'btn pri',onclick:ok ? newG : () => { path = [0]; done = false; fb.style.display = 'none'; draw(); btns.firstChild.remove(); }}, ok ? 'Следующий граф →' : 'Попробовать ещё')); }
    };
    newG();
  }});

/* ================= 6 HTML/CSS песочница ================= */
const HTASKS = [
  {t:'Сделайте заголовок первого уровня с текстом «Информатика»', start:'<!-- напишите код здесь -->\n', chk:d => { const x = d.querySelector('h1'); return x && /информатика/i.test(x.textContent); }},
  {t:'Сделайте нумерованный список из трёх пунктов', start:'<p>Мои предметы:</p>\n', chk:d => { const x = d.querySelector('ol'); return x && x.querySelectorAll('li').length === 3; }},
  {t:'Сделайте маркированный список, у которого маркеры — квадраты (type="square")', start:'', chk:d => { const x = d.querySelector('ul'); return x && (x.getAttribute('type') || '').toLowerCase() === 'square' && x.querySelector('li'); }},
  {t:'Сделайте таблицу из 2 строк и 3 столбцов с рамкой (border="1")', start:'', chk:d => { const t = d.querySelector('table'); if (!t) return false; const rows = t.querySelectorAll('tr'); return t.getAttribute('border') === '1' && rows.length === 2 && [...rows].every(r => r.querySelectorAll('td,th').length === 3); }},
  {t:'Сделайте ссылку на сайт https://testcenter.kz с текстом «НЦТ»', start:'', chk:d => { const a = d.querySelector('a'); return a && /testcenter\.kz/.test(a.getAttribute('href') || '') && /НЦТ/.test(a.textContent); }},
  {t:'Напишите формулу H<sub>2</sub>O и E = mc<sup>2</sup> (нижний и верхний индексы)', start:'<p>Вода: H2O</p>\n<p>Энергия: E = mc2</p>\n', chk:d => d.querySelector('sub') && d.querySelector('sub').textContent.trim() === '2' && d.querySelector('sup') && d.querySelector('sup').textContent.trim() === '2'},
  {t:'Сделайте текст «Внимание!» жирным и курсивным одновременно', start:'<p>Внимание!</p>\n', chk:d => { const b = d.querySelector('b,strong'); const i = d.querySelector('i,em'); return b && i && /Внимание/.test(b.textContent) && /Внимание/.test(i.textContent); }},
  {t:'С помощью CSS сделайте все абзацы <p> красными (color: red)', start:'<style>\n\n</style>\n<p>Первый абзац</p>\n<p>Второй абзац</p>\n', chk:(d, w) => { const ps = d.querySelectorAll('p'); return ps.length >= 2 && [...ps].every(p => w.getComputedStyle(p).color === 'rgb(255, 0, 0)'); }},
  {t:'Сделайте фон страницы жёлтым через CSS (background-color: yellow для body)', start:'<style>\n\n</style>\n<h1>Привет</h1>\n', chk:(d, w) => w.getComputedStyle(d.body).backgroundColor === 'rgb(255, 255, 0)'},
  {t:'Вставьте картинку с адресом cat.jpg шириной 200 и альтернативным текстом «Кот»', start:'', chk:d => { const i = d.querySelector('img'); return i && /cat\.jpg$/.test(i.getAttribute('src') || '') && i.getAttribute('width') === '200' && i.getAttribute('alt') === 'Кот'; }},
  {t:'Выровняйте заголовок h2 по центру атрибутом align="center"', start:'<h2>Заголовок</h2>\n', chk:d => { const x = d.querySelector('h2'); return x && (x.getAttribute('align') || '').toLowerCase() === 'center'; }},
  {t:'Сделайте форму с полем ввода текста (input type="text") и кнопкой (button или input type="submit")', start:'', chk:d => { const f = d.querySelector('form'); return f && f.querySelector('input[type=text], input:not([type])') && f.querySelector('button, input[type=submit]'); }},
  {t:'С помощью класса .big задайте абзацу размер шрифта 30px', start:'<style>\n.big {  }\n</style>\n<p class="big">Крупный текст</p>\n', chk:(d, w) => { const p = d.querySelector('p.big'); return p && w.getComputedStyle(p).fontSize === '30px'; }},
];
ENT.game('htmlplay', {title:'Песочница HTML и CSS', emoji:'🧱', chapter:6, topic:'6-1', featured:true, short:'Пиши код — сразу видишь страницу',
  desc:'Слева — HTML-код, справа — готовая страница. Выполните задание, страница обновляется сама. Задания проверяются автоматически.',
  mount(el, ctx){
    let ti = 0; const solved = new Set(ctx.load('solved') || []);
    const tsel = h('div',{class:'chips',style:'margin-bottom:10px'});
    const task = h('div',{class:'note',style:'margin:0 0 10px'});
    const ta = h('textarea',{spellcheck:'false'}); const fr = h('iframe',{sandbox:'allow-same-origin',title:'результат'});
    el.append(tsel, task, h('div',{class:'play'}, ta, fr), h('div',{class:'row',style:'margin-top:10px'}, h('button',{class:'btn ghost',onclick:() => { ta.value = HTASKS[ti].start; upd(); }},'Начать заново'), h('span',{class:'small muted'}, 'Подсказка: теги закрываются так — </p>')));
    let tm;
    const upd = () => { fr.srcdoc = '<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:8px">' + ta.value + '</body>'; };
    fr.addEventListener('load', () => {
      try { const d = fr.contentDocument, w = fr.contentWindow; const ok = !!HTASKS[ti].chk(d, w);
        task.innerHTML = `<b>Задание ${ti + 1}.</b> ${HTASKS[ti].t.replace(/<(\/?)(sub|sup)>/g, '&lt;$1$2&gt;')} ` + (ok ? '<b style="color:var(--ok)">✓ Выполнено!</b>' : '');
        if (ok && !solved.has(ti)){ solved.add(ti); ctx.save('solved', [...solved]); toast('Задание выполнено! 🎉'); drawSel(); }
      } catch(e){}
    });
    ta.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(upd, 250); });
    ta.addEventListener('keydown', e => { if (e.key === 'Tab'){ e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 2; } });
    const drawSel = () => tsel.replaceChildren(...HTASKS.map((t, i) => h('button',{class:'chipb' + (i === ti ? ' on' : ''),title:t.t.replace(/<[^>]+>/g, ''),onclick:() => { ti = i; ta.value = t.start; drawSel(); upd(); }}, (solved.has(i) ? '✓ ' : '') + (i + 1))));
    drawSel(); ta.value = HTASKS[0].start; upd();
    ENT.onLeave(() => clearTimeout(tm));
  }});

/* ================= 7 SQL-тренажёр (мини-интерпретатор SELECT) ================= */
const DB = {
  Students:{cols:['id','name','surname','age','city'], rows:[[1,'Алтынай','Сембекова',18,'Алматы'],[2,'Арман','Жаксылык',17,'Астана'],[3,'Мырзабек','Сагелдиев',18,'Шымкент'],[4,'Мадияр','Мырзабекулы',16,'Алматы'],[5,'Аружан','Ахметова',17,'Алматы']]},
  Grades:{cols:['student_id','subject','mark'], rows:[[1,'Информатика',5],[1,'Математика',4],[2,'Информатика',4],[3,'Информатика',5],[3,'Физика',3],[4,'Математика',5],[5,'Информатика',3],[5,'Физика',4]]},
};
function sqlRun(src, db){
  const toks = []; const re = /\s*(?:(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|(<>|!=|<=|>=|[=<>(),*;.])|([A-Za-zА-Яа-яЁё_][\wА-Яа-яЁё]*))/y; let m, i = 0;
  const s = src.trim();
  while (i < s.length){ re.lastIndex = i; m = re.exec(s); if (!m || m[0].length === 0){ if (/^\s+$/.test(s.slice(i))) break; throw new Error('Не понимаю символ: ' + s[i]); } i = re.lastIndex; if (m[1] != null) toks.push({t:'num', v:+m[1]}); else if (m[2] != null) toks.push({t:'str', v:m[2].replace(/''/g, "'")}); else if (m[3]) toks.push({t:'op', v:m[3]}); else toks.push({t:'id', v:m[4], u:m[4].toUpperCase()}); }
  let p = 0; const peek = () => toks[p], kw = w => toks[p] && toks[p].t === 'id' && toks[p].u === w, op = o => toks[p] && toks[p].t === 'op' && toks[p].v === o;
  const need = w => { if (kw(w)){ p++; return; } throw new Error(`Ожидалось ${w}`); };
  const needOp = o => { if (op(o)){ p++; return; } throw new Error(`Ожидалось «${o}»`); };
  need('SELECT'); let distinct = false; if (kw('DISTINCT')){ p++; distinct = true; }
  const sel = [];
  const AGG = ['COUNT','SUM','AVG','MIN','MAX'];
  do {
    if (op('*')){ p++; sel.push({star:true}); }
    else if (peek() && peek().t === 'id' && AGG.includes(peek().u) && toks[p + 1] && toks[p + 1].v === '('){ const f = peek().u; p += 2; let arg = '*'; if (op('*')) p++; else arg = colName(); needOp(')'); sel.push({agg:f, arg, label:`${f}(${arg})`}); }
    else { const c = colName(); sel.push({col:c, label:c}); }
    if (kw('AS')){ p++; sel[sel.length - 1].label = peek().v; p++; }
  } while (op(',') && ++p);
  function colName(){ const t = peek(); if (!t || t.t !== 'id') throw new Error('Ожидалось имя поля'); p++; if (op('.')){ p++; const c = peek(); p++; return t.v + '.' + c.v; } return t.v; }
  need('FROM'); const tname = peek(); if (!tname || tname.t !== 'id') throw new Error('Ожидалось имя таблицы'); p++;
  const T = Object.entries(db).find(([k]) => k.toLowerCase() === tname.v.toLowerCase()); if (!T) throw new Error(`Нет таблицы ${tname.v}. Доступны: ${Object.keys(db).join(', ')}`);
  let cols = T[1].cols.map(c => ({n:c, t:T[0]})), rows = T[1].rows.map(r => r.slice());
  if (kw('INNER')) p++;
  if (kw('JOIN')){ p++; const t2 = peek(); p++; const T2 = Object.entries(db).find(([k]) => k.toLowerCase() === t2.v.toLowerCase()); if (!T2) throw new Error('Нет таблицы ' + t2.v); need('ON'); const cond = expr(); const c2 = cols.concat(T2[1].cols.map(c => ({n:c, t:T2[0]}))); const out = []; rows.forEach(r => T2[1].rows.forEach(r2 => { const row = r.concat(r2); if (truth(cond, row, c2)) out.push(row); })); cols = c2; rows = out; }
  let where = null; if (kw('WHERE')){ p++; where = expr(); }
  let order = null; if (kw('ORDER')){ p++; need('BY'); order = {c:colName(), d:false}; if (kw('DESC')){ p++; order.d = true; } else if (kw('ASC')) p++; }
  let limit = null; if (kw('LIMIT')){ p++; limit = peek().v; p++; }
  if (op(';')) p++;
  if (p < toks.length) throw new Error('Лишнее в запросе: ' + toks[p].v);
  function expr(){ let l = andE(); while (kw('OR')){ p++; const r = andE(); l = {o:'OR', l, r}; } return l; }
  function andE(){ let l = notE(); while (kw('AND')){ p++; const r = notE(); l = {o:'AND', l, r}; } return l; }
  function notE(){ if (kw('NOT')){ p++; return {o:'NOT', l:notE()}; } return cmp(); }
  function val(){ const t = peek(); if (!t) throw new Error('Неожиданный конец запроса'); if (op('(')){ p++; const e = expr(); needOp(')'); return e; } if (t.t === 'num' || t.t === 'str'){ p++; return {v:t.v}; } if (t.t === 'id') return {c:colName()}; throw new Error('Неожиданное: ' + t.v); }
  function cmp(){
    const l = val();
    if (kw('BETWEEN')){ p++; const a = val(); need('AND'); const b = val(); return {o:'BETWEEN', l, a, b}; }
    if (kw('LIKE')){ p++; return {o:'LIKE', l, r:val()}; }
    if (kw('IN')){ p++; needOp('('); const list = [val()]; while (op(',')){ p++; list.push(val()); } needOp(')'); return {o:'IN', l, list}; }
    const t = peek(); if (t && t.t === 'op' && ['=','<>','!=','<','>','<=','>='].includes(t.v)){ p++; return {o:t.v, l, r:val()}; }
    return l;
  }
  function getv(e, row, cs){ if ('v' in e) return e.v; if (e.c){ const [a, b] = e.c.includes('.') ? e.c.split('.') : [null, e.c]; const i = cs.findIndex(c => c.n.toLowerCase() === b.toLowerCase() && (!a || c.t.toLowerCase() === a.toLowerCase())); if (i < 0) throw new Error('Нет поля ' + e.c); return row[i]; } return truth(e, row, cs); }
  function truth(e, row, cs){
    const g = x => getv(x, row, cs);
    switch (e.o){
      case 'OR': return truth(e.l, row, cs) || truth(e.r, row, cs);
      case 'AND': return truth(e.l, row, cs) && truth(e.r, row, cs);
      case 'NOT': return !truth(e.l, row, cs);
      case '=': return g(e.l) == g(e.r); case '<>': case '!=': return g(e.l) != g(e.r);
      case '<': return g(e.l) < g(e.r); case '>': return g(e.l) > g(e.r); case '<=': return g(e.l) <= g(e.r); case '>=': return g(e.l) >= g(e.r);
      case 'BETWEEN': return g(e.l) >= g(e.a) && g(e.l) <= g(e.b);
      case 'LIKE': { const pat = '^' + String(g(e.r)).replace(/[.+^${}()|[\]\\?]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$'; return new RegExp(pat, 'i').test(String(g(e.l))); }
      case 'IN': return e.list.some(x => g(x) == g(e.l));
    }
    return !!g(e);
  }
  if (where) rows = rows.filter(r => truth(where, r, cols));
  const ci = c => { const v = getv({c}, null, cols); return v; };
  const idx = c => { const [a, b] = c.includes('.') ? c.split('.') : [null, c]; const i = cols.findIndex(x => x.n.toLowerCase() === b.toLowerCase() && (!a || x.t.toLowerCase() === a.toLowerCase())); if (i < 0) throw new Error('Нет поля ' + c); return i; };
  if (order){ const i = idx(order.c); rows.sort((x, y) => (x[i] > y[i] ? 1 : x[i] < y[i] ? -1 : 0) * (order.d ? -1 : 1)); }
  if (sel.some(s => s.agg)){
    const r = sel.map(s => { if (!s.agg) throw new Error('Без GROUP BY нельзя смешивать функции и поля'); if (s.agg === 'COUNT') return rows.length; const i = idx(s.arg); const v = rows.map(x => x[i]); if (!v.length) return null; if (s.agg === 'SUM') return v.reduce((a, b) => a + b, 0); if (s.agg === 'AVG') return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100; return s.agg === 'MIN' ? v.reduce((a, b) => a < b ? a : b) : v.reduce((a, b) => a > b ? a : b); });
    return {cols:sel.map(s => s.label), rows:[r]};
  }
  let outCols = [], pick = [];
  sel.forEach(s => { if (s.star){ cols.forEach((c, i) => { outCols.push(c.n); pick.push(i); }); } else { outCols.push(s.label); pick.push(idx(s.col)); } });
  let out = rows.map(r => pick.map(i => r[i]));
  if (distinct){ const seen = new Set(); out = out.filter(r => { const k = JSON.stringify(r); if (seen.has(k)) return false; seen.add(k); return true; }); }
  if (limit != null) out = out.slice(0, limit);
  return {cols:outCols, rows:out};
}
ENT.sqlRun = sqlRun;
const STASKS = [
  {t:'Выведите все записи таблицы Students', sol:'SELECT * FROM Students'},
  {t:'Выведите только имена и города всех студентов', sol:'SELECT name, city FROM Students'},
  {t:'Выведите студентов из Алматы', sol:"SELECT * FROM Students WHERE city = 'Алматы'"},
  {t:'Выведите студентов старше 16 лет', sol:'SELECT * FROM Students WHERE age > 16'},
  {t:'Выведите студентов, чьё имя начинается на «А»', sol:"SELECT * FROM Students WHERE name LIKE 'А%'"},
  {t:'Выведите фамилии студентов, отсортированные по алфавиту', sol:'SELECT surname FROM Students ORDER BY surname'},
  {t:'Выведите всех студентов по убыванию возраста', sol:'SELECT * FROM Students ORDER BY age DESC', ordered:true},
  {t:'Посчитайте, сколько студентов в таблице (COUNT)', sol:'SELECT COUNT(*) FROM Students'},
  {t:'Найдите средний возраст студентов (AVG)', sol:'SELECT AVG(age) FROM Students'},
  {t:'Выведите студентов из Алматы, которым 17 лет', sol:"SELECT * FROM Students WHERE city = 'Алматы' AND age = 17"},
  {t:'Выведите список разных городов без повторов (DISTINCT)', sol:'SELECT DISTINCT city FROM Students'},
  {t:'Выведите оценки по информатике из таблицы Grades', sol:"SELECT * FROM Grades WHERE subject = 'Информатика'"},
  {t:'Выведите имя студента и его оценку (JOIN по Students.id = Grades.student_id)', sol:'SELECT name, mark FROM Students JOIN Grades ON Students.id = Grades.student_id'},
];
ENT.game('sqlplay', {title:'SQL-тренажёр', emoji:'🗄️', chapter:7, topic:'7-5', featured:true, short:'Пиши SELECT-запросы к настоящей таблице',
  desc:'Напишите SQL-запрос и нажмите «Выполнить» (или Ctrl+Enter). Таблицы: <b>Students</b>(id, name, surname, age, city) и <b>Grades</b>(student_id, subject, mark). Поддерживаются SELECT, WHERE, AND/OR/NOT, LIKE, BETWEEN, IN, ORDER BY, DISTINCT, COUNT/SUM/AVG/MIN/MAX, JOIN.',
  mount(el, ctx){
    let ti = 0; const solved = new Set(ctx.load('solved') || []);
    const tsel = h('div',{class:'chips',style:'margin-bottom:10px'}); const task = h('div',{class:'note',style:'margin:0 0 10px'});
    const ta = h('textarea',{spellcheck:'false',style:'width:100%;min-height:90px;border-radius:12px;border:1px solid var(--line);background:var(--code);color:var(--codeink);font:15px/1.5 "JetBrains Mono",monospace;padding:12px'});
    const res = h('div',{class:'sqlres'}); const fb = h('div',{style:'margin-top:8px'});
    const tables = h('details',{style:'margin-top:12px'}, h('summary',{class:'small'},'Показать таблицы'), h('div',{class:'sqlres'}, ...Object.entries(DB).map(([n, t]) => h('div',{style:'margin:8px 0'}, h('b',{}, n), tbl({cols:t.cols, rows:t.rows})))));
    el.append(tsel, task, ta, h('div',{class:'row',style:'margin-top:8px'}, h('button',{class:'btn pri',onclick:run},'▶ Выполнить'), h('button',{class:'btn ghost',onclick:() => { ta.value = STASKS[ti].sol; run(); }},'Показать решение')), fb, res, tables);
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); run(); } });
    function tbl(r){ return h('table',{}, h('tr',{}, r.cols.map(c => h('th',{}, c))), r.rows.map(row => h('tr',{}, row.map(v => h('td',{}, v == null ? 'NULL' : String(v)))))); }
    const same = (a, b, ordered) => { if (a.rows.length !== b.rows.length || a.cols.length !== b.cols.length) return false; const k = r => JSON.stringify(r); const A = a.rows.map(k), B = b.rows.map(k); if (ordered || /ORDER/i.test(STASKS[ti].sol)) return A.join() === B.join(); return A.slice().sort().join() === B.slice().sort().join(); };
    function run(){
      fb.innerHTML = '';
      let r; try { r = sqlRun(ta.value, DB); } catch(e){ res.innerHTML = ''; fb.innerHTML = `<div class="fb bad"><b>Ошибка</b>${esc(e.message)}</div>`; return; }
      res.replaceChildren(h('div',{class:'small muted'}, `Найдено записей: ${r.rows.length}`), tbl(r));
      const want = sqlRun(STASKS[ti].sol, DB);
      if (same(r, want)){ fb.innerHTML = '<div class="fb ok"><b>Задание выполнено! ✓</b></div>'; if (!solved.has(ti)){ solved.add(ti); ctx.save('solved', [...solved]); drawSel(); } }
      else fb.innerHTML = `<div class="fb bad"><b>Пока не то</b>Ожидается ${want.rows.length} ${ENT.plural(want.rows.length, ['строка','строки','строк'])} и ${want.cols.length} ${ENT.plural(want.cols.length, ['столбец','столбца','столбцов'])}.</div>`;
    }
    const drawSel = () => { tsel.replaceChildren(...STASKS.map((t, i) => h('button',{class:'chipb' + (i === ti ? ' on' : ''),onclick:() => { ti = i; drawSel(); ta.value = ''; res.innerHTML = ''; fb.innerHTML = ''; }}, (solved.has(i) ? '✓ ' : '') + (i + 1)))); task.innerHTML = `<b>Задание ${ti + 1}.</b> ${STASKS[ti].t}`; };
    drawSel(); ta.value = 'SELECT * FROM Students';
  }});
})();
