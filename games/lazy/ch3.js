/* Раздел 3: игры «Сетевой архитектор» (3-1), «Гонка загрузок» (3-2), «Облачный офис» (3-3),
   «Кто в коробке?» (3-4), «IP-почтамт» (3-5), «DNS-почтальон» (3-6). Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;
const nf = n => n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');

/* ===================== 3-1 Сетевой архитектор ===================== */
K.css('kg-topo-css', `
.kg-topo .task{text-align:center;margin:0 auto 4px;max-width:600px;min-height:48px}
.kg-topo .task b{font-size:19px}
.kg-topo .task .hint{font-size:13.5px;color:var(--mut);margin-top:2px}
.kg-topo .board{max-width:520px;margin:0 auto;position:relative}
.kg-topo svg.net{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none;touch-action:manipulation;overflow:visible}
.kg-topo .cab{stroke:#64748b;stroke-width:4;stroke-linecap:round;pointer-events:none}
.kg-topo .cab.new{stroke-dasharray:1;animation:kgt-draw .35s ease-out}
.kg-topo .cab.good{stroke:#22c55e}
.kg-topo .cab.fix{stroke:#22c55e;stroke-dasharray:.04 .03;opacity:.9}
.kg-topo .trunk{stroke:#334155;stroke-width:10;stroke-linecap:round;cursor:pointer}
[data-theme=dark] .kg-topo .trunk{stroke:#94a3b8}
.kg-topo .trunk.on{stroke:#f59e0b}
.kg-topo .term{fill:#334155}
.kg-topo .nd{cursor:pointer;outline:none}
.kg-topo .nd:focus-visible .sel{opacity:.6}
.kg-topo .nd .scr{fill:#e0e7ff;stroke:#4f46e5;stroke-width:2.5;transition:fill .3s,stroke .3s}
.kg-topo .nd .stand{fill:#4f46e5}
.kg-topo .nd.sw .scr{fill:#ccfbf1;stroke:#0f766e}
.kg-topo .nd.sw .stand{fill:#0f766e}
.kg-topo .nd .led{fill:#22c55e}
.kg-topo .nd .lbl{font:700 12px "Golos Text",sans-serif;fill:var(--ink);text-anchor:middle;paint-order:stroke;stroke:var(--card);stroke-width:4px}
.kg-topo .nd .sel{fill:none;stroke:#f59e0b;stroke-width:3;opacity:0}
.kg-topo .nd.on .sel{opacity:1}
.kg-topo .nd.bad .scr{stroke:#ef4444;fill:#fee2e2}
.kg-topo .nd.down .scr{fill:#e5e7eb;stroke:#9ca3af}
.kg-topo .nd.down .led{fill:#9ca3af}
.kg-topo .pk{fill:#facc15;stroke:#b45309;stroke-width:2}
.kg-topo .boom{font-size:30px;text-anchor:middle;transform-box:fill-box;transform-origin:center}
.kg-topo .area{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:6px;max-width:520px;margin:0 auto}
.kg-topo .scene{position:relative;width:100%;height:210px;border-radius:18px;background:radial-gradient(circle at 50% 55%,var(--soft),var(--card));border:1px solid var(--line);overflow:hidden;display:flex;align-items:center;justify-content:center}
.kg-topo .scene .em{position:relative;z-index:2;font-size:46px;letter-spacing:4px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))}
.kg-topo .scene .cov{position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:3px dashed #6366f1;background:rgba(99,102,241,.12);transform:scale(0)}
.kg-topo .scene .tag{position:absolute;z-index:3;left:50%;bottom:12px;transform:translateX(-50%);background:#4f46e5;color:#fff;font-weight:700;font-size:14px;padding:4px 12px;border-radius:999px;white-space:nowrap;opacity:0}
.kg-topo .area p{margin:0;text-align:center;font-size:16px;font-weight:600}
.kg-topo .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%}
.kg-topo .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
@keyframes kgt-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@container (max-width:520px){
  .kg-topo .task b{font-size:17px}
  .kg-topo .nd .lbl{font-size:15px}
  .kg-topo .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-topo .scene{height:170px}
  .kg-topo .scene .em{font-size:36px}
}
`);
const TOPO = {
  star:{name:'Звезда', hint:'Все компьютеры подключаются к одному центральному узлу — коммутатору.',
    fact:'Звезда — самая распространённая топология. Но если сломается центральный узел, встанет вся сеть.'},
  ring:{name:'Кольцо', hint:'Каждый компьютер соединён ровно с двумя соседями, все вместе — замкнутый круг.',
    fact:'В кольце данные идут по кругу от соседа к соседу.'},
  bus:{name:'Шина', hint:'Все компьютеры подключаются к одному общему кабелю.',
    fact:'Все компьютеры висят на одном кабеле. Обрыв кабеля выводит из строя всю сеть.'},
  mesh:{name:'Полносвязная (ячеистая)', hint:'Каждый компьютер соединён с каждым другим.',
    fact:'В полносвязной сети каждый связан с каждым: надёжно, но нужно много кабелей.'},
  tree:{name:'Дерево', hint:'Главный коммутатор → коммутаторы → компьютеры: верхний уровень связан с нижним.',
    fact:'Дерево — иерархическая топология: узлы верхнего уровня связаны с узлами нижнего уровня.'},
};
const AREAS = [
  ['PAN', 'персональная', 'Телефон, умные часы и беспроводные наушники одного человека', '🧑⌚📱🎧', 0.9],
  ['LAN', 'локальная', 'Компьютерный класс в одной школе', '🏫💻💻💻', 1.9],
  ['WLAN', 'беспроводная локальная', 'Ноутбуки и телефоны в кафе подключены к одному Wi-Fi', '☕📶💻📱', 1.9],
  ['MAN', 'региональная (городская)', 'Сеть, которая объединяет все школы одного города', '🏙️🏫🏫🏫', 3.4],
  ['WAN', 'глобальная', 'Компьютеры по всему миру. Самая большая такая сеть — Интернет', '🌍💻📡🛰️', 6],
];
/* расстановка узлов для каждой топологии (viewBox 360×250) */
function layout(kind){
  const N = [], ring = (n, cx, cy, rx, ry, a0) => [...Array(n)].map((_, i) => { const a = a0 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  const pc = (x, y) => N.push({x, y, k:'pc', lab:'ПК ' + (N.filter(n => n.k === 'pc').length + 1)}) - 1;
  const sw = (x, y, lab) => N.push({x, y, k:'sw', lab}) - 1;
  if (kind === 'star'){ sw(180, 125, 'коммутатор'); ring(5, 180, 125, 128, 92, -Math.PI / 2).forEach(([x, y]) => pc(x, y)); }
  else if (kind === 'ring') shuffle(ring(6, 180, 125, 130, 92, -Math.PI / 2)).forEach(([x, y]) => pc(x, y));
  else if (kind === 'mesh') ring(4, 180, 125, 120, 86, -Math.PI / 4).forEach(([x, y]) => pc(x, y));
  else if (kind === 'bus'){ N.push({x:180, y:125, k:'trunk', lab:''}); [40, 110, 180, 250, 320].forEach((x, i) => pc(x, i % 2 ? 210 : 40)); }
  else { sw(180, 34, 'главный'); sw(95, 122, 'коммутатор'); sw(265, 122, 'коммутатор'); [40, 140, 220, 320].forEach(x => pc(x, 214)); }
  return N;
}
const ekey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
/* правильная схема — для подсказки после ошибки */
function solution(kind, N){
  const E = [], pcs = N.map((n, i) => n.k === 'pc' ? i : -1).filter(i => i >= 0);
  if (kind === 'star' || kind === 'bus') pcs.forEach(i => E.push([0, i]));
  else if (kind === 'mesh') pcs.forEach((i, a) => pcs.slice(a + 1).forEach(j => E.push([i, j])));
  else if (kind === 'ring'){ const ord = pcs.slice().sort((a, b) => Math.atan2(N[a].y - 125, N[a].x - 180) - Math.atan2(N[b].y - 125, N[b].x - 180)); ord.forEach((i, a) => E.push([i, ord[(a + 1) % ord.length]])); }
  else E.push([0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]);
  return E;
}
function check(kind, N, E){
  const deg = N.map(() => 0), adj = N.map(() => []);
  for (const k of E){ const [a, b] = k.split('-').map(Number); deg[a]++; deg[b]++; adj[a].push(b); adj[b].push(a); }
  const pcs = N.map((n, i) => n.k === 'pc' ? i : -1).filter(i => i >= 0);
  const name = i => N[i].lab;
  if (kind === 'star' || kind === 'bus'){
    const what = kind === 'star' ? 'центральному коммутатору' : 'общему кабелю';
    const pp = [...E].find(k => !k.split('-').includes('0'));
    if (pp){ const [a, b] = pp.split('-').map(Number); return {msg:kind === 'star' ? `В звезде компьютеры не соединяются друг с другом напрямую (${name(a)} — ${name(b)}), только с центром.` : 'В шине компьютеры соединяются не друг с другом, а с общим кабелем.', bad:[a, b]}; }
    const lone = pcs.filter(i => !adj[i].includes(0));
    if (lone.length) return {msg:`Не подключены к ${what}: ${lone.map(name).join(', ')}.`, bad:lone};
    return {ok:true};
  }
  if (kind === 'mesh'){
    const need = pcs.length * (pcs.length - 1) / 2;
    if (E.size !== need){ const low = pcs.filter(i => deg[i] < pcs.length - 1); return {msg:`В полносвязной сети каждый соединён с каждым: нужно ${need} кабелей, а сейчас ${E.size}.`, bad:low}; }
    return {ok:true};
  }
  if (kind === 'ring'){
    const odd = pcs.filter(i => deg[i] !== 2);
    if (odd.length) return {msg:`В кольце у каждого компьютера ровно два соседа. У ${name(odd[0])} их ${deg[odd[0]]}.`, bad:odd};
    const seen = new Set([pcs[0]]), st = [pcs[0]];
    while (st.length){ const x = st.pop(); for (const y of adj[x]) if (!seen.has(y)){ seen.add(y); st.push(y); } }
    if (seen.size !== pcs.length) return {msg:'Получилось несколько отдельных колец, а нужно одно общее.', bad:pcs.filter(i => !seen.has(i))};
    return {ok:true};
  }
  /* дерево: главный → 2 коммутатора → по 2 компьютера */
  if (deg[0] !== 2 || !adj[0].every(j => N[j].k === 'sw')) return {msg:'Главный коммутатор соединяется с двумя коммутаторами нижнего уровня.', bad:[0]};
  const badPc = pcs.filter(i => deg[i] !== 1 || N[adj[i][0]].k !== 'sw' || adj[i][0] === 0);
  if (badPc.length) return {msg:'Каждый компьютер подключается к одному коммутатору нижнего уровня.', bad:badPc};
  const badSw = [1, 2].filter(i => deg[i] !== 3);
  if (badSw.length) return {msg:'К каждому коммутатору нижнего уровня подключите по два компьютера.', bad:badSw};
  return {ok:true};
}
ENT.game('topology', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-topo', total:7, doneLabel:'Готово', start:build});
  let task, board, go, busy;
  function build(){
    task = h('div', {class:'task'}); board = h('div', {class:'board'}); go = h('div', {class:'go'});
    g.stage.append(task, board, go);
    const kinds = ['star', 'ring', 'bus', K.pick(['mesh', 'tree'])];
    const areas = K.sample(AREAS, 3);
    const plan = [['net', kinds[0]], ['net', kinds[1]], ['area', areas[0]], ['net', kinds[2]], ['area', areas[1]], ['net', kinds[3]], ['area', areas[2]]];
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'Топология — способ соединения компьютеров: шина, звезда, кольцо, дерево, полносвязная. По территории: PAN, LAN, MAN, WAN.'});
      const [t, x] = plan[k++];
      (t === 'net' ? net : area)(x, next);
    };
    next();
  }
  function net(kind, done){
    busy = false;
    const T = TOPO[kind], N = layout(kind), E = new Set();
    task.replaceChildren(h('b', {}, `Соберите топологию «${T.name}»`), h('div', {class:'hint'}, T.hint));
    K.appear(task);
    const S = K.s;
    const svg = S('svg', {class:'net', viewBox:'0 0 360 250', role:'img', 'aria-label':'Схема сети'});
    const gE = S('g', {}), gN = S('g', {}), gP = S('g', {});
    let trunk = null;
    if (kind === 'bus'){
      trunk = S('line', {class:'trunk', x1:14, y1:125, x2:346, y2:125});
      svg.append(trunk, S('rect', {class:'term', x:4, y:115, width:10, height:20, rx:2}), S('rect', {class:'term', x:346, y:115, width:10, height:20, rx:2}));
    }
    svg.append(gE, gN, gP);
    const els = N.map((n, i) => {
      if (n.k === 'trunk') return trunk;
      const gr = S('g', {class:'nd ' + n.k, transform:`translate(${n.x} ${n.y})`, tabindex:0, role:'button', 'aria-label':n.lab});
      if (n.k === 'pc') gr.append(S('circle', {class:'sel', r:27}), S('rect', {class:'scr', x:-19, y:-17, width:38, height:26, rx:4}), S('rect', {class:'stand', x:-4, y:9, width:8, height:6}), S('rect', {class:'stand', x:-11, y:14, width:22, height:4, rx:2}));
      else gr.append(S('circle', {class:'sel', r:29}), S('rect', {class:'scr', x:-24, y:-11, width:48, height:22, rx:5}), ...[-14, -6, 2, 10].map(x => S('circle', {class:'led', cx:x, cy:4, r:2.2})));
      gr.append(S('text', {class:'lbl', y:n.k === 'pc' ? 33 : -17, text:n.lab}));
      gN.append(gr);
      K.anim(gr, [{opacity:0}, {opacity:1}], {duration:300, delay:40 * i, fill:'backwards'});
      return gr;
    });
    const pos = (i, other) => N[i].k === 'trunk' ? [N[other].x, 125] : [N[i].x, N[i].y];
    const draw = (fresh, cls = '') => {
      gE.replaceChildren(...[...E].map(k => {
        const [a, b] = k.split('-').map(Number), [x1, y1] = pos(a, b), [x2, y2] = pos(b, a);
        return S('line', {class:'cab ' + cls + (k === fresh ? ' new' : ''), x1, y1, x2, y2, pathLength:1});
      }));
    };
    let sel = -1;
    const choose = i => {
      if (busy) return;
      g.clock();
      if (sel < 0){ sel = i; els[i].classList.add('on'); return; }
      const a = sel; els[a].classList.remove('on'); sel = -1;
      if (a === i) return;
      const k = ekey(a, i);
      if (E.has(k)) E.delete(k); else E.add(k);
      draw(E.has(k) ? k : null);
    };
    els.forEach((e, i) => { e.addEventListener('click', () => choose(i)); e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); choose(i); } }); });
    board.replaceChildren(svg);
    g.say(kind === 'bus' ? 'Нажмите на компьютер, потом на общий кабель — появится провод. Нажмите на пару ещё раз, чтобы убрать провод.' : 'Нажмите на один узел, потом на другой — между ними появится кабель. Повторное нажатие убирает кабель.');
    go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:async e => {
      if (busy) return;
      if (sel >= 0){ els[sel].classList.remove('on'); sel = -1; }
      busy = true; e.currentTarget.disabled = true;
      const r = check(kind, N, E);
      if (r.ok){
        draw(null, 'good');
        g.ok(T.fact);
        await packet(N, E, gP, kind);
        if ((kind === 'star' || kind === 'bus') && g.alive()) await fault(kind, N, els, gP);
        await K.wait(600);
        busy = false; done();
      } else {
        (r.bad || []).forEach(i => els[i] && els[i].classList && els[i].classList.add('bad'));
        K.shake(svg);
        g.bad(r.msg + ' Зелёный пунктир — правильная схема.');
        await K.wait(700);
        els.forEach(x => x && x.classList && x.classList.remove('bad'));
        E.clear(); solution(kind, N).forEach(([a, b]) => E.add(ekey(a, b)));
        draw(null, 'fix');
        go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →'));
      }
    }}, 'Проверить'));
  }
  /* пакет данных бежит по кабелям от одного компьютера к другому */
  async function packet(N, E, layer, kind){
    const pcs = N.map((n, i) => n.k === 'pc' ? i : -1).filter(i => i >= 0);
    const adj = N.map(() => []);
    for (const k of E){ const [a, b] = k.split('-').map(Number); adj[a].push(b); adj[b].push(a); }
    const a = pcs[0], b = pcs[pcs.length - 1 - (kind === 'ring' ? 2 : 0)];
    const prev = {[a]:-1}, q = [a];
    while (q.length){ const x = q.shift(); for (const y of adj[x]) if (!(y in prev)){ prev[y] = x; q.push(y); } }
    if (!(b in prev)) return;
    const path = []; for (let x = b; x !== -1; x = prev[x]) path.unshift(x);
    const pts = [];
    path.forEach((i, j) => {
      if (N[i].k === 'trunk'){ pts.push([N[path[j - 1]].x, 125], [N[path[j + 1]].x, 125]); }
      else pts.push([N[i].x, N[i].y]);
    });
    const pk = K.s('circle', {class:'pk', r:7, cx:0, cy:0});
    layer.append(pk);
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = L[L.length - 1] || 1;
    await K.anim(pk, pts.map(([x, y], i) => ({transform:`translate(${x}px, ${y}px)`, offset:L[i] / total})), {duration:Math.min(2200, 500 + total * 4), easing:'linear', fill:'forwards'});
    K.burst(pk, 8);
    pk.remove();
  }
  /* что будет при поломке: центр звезды или кабель шины */
  async function fault(kind, N, els, layer){
    if (K.calm()) return;
    await K.wait(300);
    const [x, y] = kind === 'star' ? [N[0].x, N[0].y - 4] : [180, 135];
    const boom = K.s('text', {class:'boom', x, y, text:'💥'});
    layer.append(boom);
    K.anim(boom, [{transform:'scale(.2)', opacity:0}, {transform:'scale(1.3)', opacity:1}, {transform:'scale(1)', opacity:1}], {duration:400, fill:'forwards'});
    els.forEach(e => e && e.classList && e.classList.add('down'));
    g.say(kind === 'star' ? '💥 А теперь сломался коммутатор — и вся сеть встала. В этом минус звезды.' : '💥 А теперь кабель шины порвался — и вся сеть встала. В этом минус шины.');
    await K.wait(1900);
    if (!g.alive()) return;
    boom.remove();
    els.forEach(e => e && e.classList && e.classList.remove('down'));
  }
  function area(A, done){
    busy = false;
    const [abbr, name, text, em, size] = A;
    task.replaceChildren(h('b', {}, 'Какая это сеть по территории?'));
    const cov = h('div', {class:'cov'}), tag = h('div', {class:'tag'}, `${abbr} — ${name}`);
    const scene = h('div', {class:'scene'}, cov, h('div', {class:'em'}, em), tag);
    const opts = shuffle([abbr, ...K.sample(['PAN', 'LAN', 'MAN', 'WAN', 'WLAN'].filter(x => x !== abbr && !(abbr === 'WLAN' && x === 'LAN') && !(abbr === 'LAN' && x === 'WLAN')), 3)]);
    const btns = K.opts(opts, async (i, b) => {
      if (busy) return; busy = true; g.clock();
      [...btns.children].forEach(c => { c.disabled = true; });
      const ok = opts[i] === abbr;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok){ btns.children[opts.indexOf(abbr)].classList.add('ok'); K.shake(b); }
      K.anim(cov, [{transform:'scale(0)'}, {transform:`scale(${size * 1.08})`}, {transform:`scale(${size})`}], {duration:900, easing:'cubic-bezier(.3,1.2,.5,1)', fill:'forwards'});
      K.anim(tag, [{opacity:0, transform:'translate(-50%, 10px)'}, {opacity:1, transform:'translate(-50%, 0)'}], {duration:400, delay:500, fill:'forwards'});
      if (ok){ g.ok(`${abbr} — ${name} сеть.`); await K.wait(1900); busy = false; done(); }
      else { g.bad(`Это ${abbr} — ${name} сеть.`); go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →')); }
    });
    board.replaceChildren(h('div', {class:'area'}, scene, h('p', {}, text), btns));
    K.appear(scene);
    go.replaceChildren();
    g.say('Чем больше территория, тем больше сеть: PAN → LAN → MAN → WAN.');
  }
  g.start();
}});

/* ===================== 3-2 Гонка загрузок ===================== */
K.css('kg-bw-css', `
.kg-bw .line{display:grid;grid-template-columns:70px minmax(0,1fr) 70px;align-items:center;gap:6px;max-width:600px;margin:4px auto 0}
.kg-bw .dev{display:flex;flex-direction:column;align-items:center;font-size:12px;color:var(--mut);text-align:center;gap:2px}
.kg-bw .dev span{font-size:38px;line-height:1}
.kg-bw .pipe{position:relative;height:38px;border-radius:19px;background:var(--soft);border:2px solid var(--line);overflow:hidden}
.kg-bw .bits{position:absolute;inset:0;font:700 13px/34px "JetBrains Mono",ui-monospace,monospace;color:#6366f1;white-space:nowrap;opacity:.55;letter-spacing:3px;animation:kgb-flow var(--sp,4s) linear infinite}
.kg-bw .bits.fast{opacity:.9;color:#16a34a}
.kg-bw .file{position:absolute;top:-2px;left:0;font-size:12.5px;font-weight:700;background:#fff;color:#1f2937;border:2px solid #6366f1;border-radius:8px;padding:5px 8px;white-space:nowrap;box-shadow:0 4px 10px -4px rgba(0,0,0,.3);z-index:2}
.kg-bw .speed{position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:12.5px;font-weight:800;color:var(--ink);background:var(--card);border-radius:999px;padding:2px 8px;border:1px solid var(--line);z-index:1}
.kg-bw .prog{max-width:600px;margin:10px auto 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}
.kg-bw .bar{height:12px;border-radius:6px;background:var(--soft);overflow:hidden;border:1px solid var(--line)}
.kg-bw .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:6px}
.kg-bw .clock{font:700 15px "JetBrains Mono",ui-monospace,monospace;min-width:92px;text-align:right}
.kg-bw .bq{max-width:600px;margin:14px auto 8px;text-align:center;font-size:17px;line-height:1.45}
.kg-bw .bq b{color:#4f46e5}
[data-theme=dark] .kg-bw .bq b{color:#a5b4fc}
.kg-bw .bq sup,.kg-bw .sol sup,.kg-bw .kg-opt sup{font-size:.7em}
.kg-bw .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:600px;margin:0 auto}
.kg-bw .sol{max-width:600px;margin:10px auto 0;font-size:14.5px;line-height:1.6;text-align:center;color:var(--mut);min-height:24px}
.kg-bw .sol b{color:var(--ink)}
.kg-bw .go{display:flex;justify-content:center;margin-top:10px;min-height:44px}
@keyframes kgb-flow{from{transform:translateX(-50%)}to{transform:translateX(0)}}
@container (max-width:520px){
  .kg-bw .line{grid-template-columns:48px minmax(0,1fr) 48px}
  .kg-bw .dev span{font-size:28px}
  .kg-bw .dev{font-size:10.5px}
  .kg-bw .bq{font-size:15.5px}
  .kg-bw .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`);
const pw = e => `2<sup>${e}</sup>`;
const lg2 = n => { let k = 0; while (n > 1 && n % 2 === 0){ n /= 2; k++; } return n === 1 ? k : null; };
/* распределители: из правильного ответа делаем 3 правдоподобных ошибки */
function wrongs(right, list){
  const out = [];
  for (const x of list) if (x > 0 && Number.isFinite(x) && Math.abs(x - right) > 1e-9 && !out.some(y => Math.abs(y - x) < 1e-9)) out.push(x);
  return out.slice(0, 3);
}
const num = x => Number.isInteger(x) ? nf(x) : String(Math.round(x * 100) / 100).replace('.', ',');
function bwTask(kind){
  if (kind === 't'){
    for (;;){
      const [vu, ve] = K.pick([['Кбайт', 13], ['Мбайт', 23]]);
      const m = 2 ** K.rint(0, 9), [qu, qe] = K.pick([['бит/с', 0], ['Кбит/с', 10]]), qp = qe ? K.rint(3, 13) : K.rint(10, 23);
      const eV = lg2(m) + ve, eQ = qp + qe, t = 2 ** (eV - eQ);
      if (t < 2 || t > 600) continue;
      const qTxt = qp <= 10 ? `${nf(2 ** qp)} ${qu}` : `${pw(qp)} ${qu}`;
      return {V:`${nf(m)} ${vu}`, q:qTxt, text:`Файл <b>${nf(m)} ${vu}</b> передают со скоростью <b>${qTxt}</b>. Сколько секунд займёт передача?`,
        right:t, unit:'с', opts:wrongs(t, [t * 8, t / 8, t * 2, t / 2, t * 4, t * 16]), time:t,
        sol:`V = ${nf(m)} ${vu} = ${m > 1 ? pw(lg2(m)) + ' · ' : ''}${pw(ve)} = ${pw(eV)} бит; q = ${qTxt}${qe ? ` = ${pw(eQ)} бит/с` : qp <= 10 ? ` = ${pw(qp)} бит/с` : ''}<br>t = V / q = ${pw(eV)} / ${pw(eQ)} = ${pw(eV - eQ)} = <b>${nf(t)} с</b>`};
    }
  }
  if (kind === 'V'){
    const q = K.pick([64, 128, 256, 512, 1024]), mins = K.pick([0, 1]), tt = mins ? K.rint(1, 4) : K.pick([8, 16, 24, 32, 40, 64]);
    const ts = mins ? tt * 60 : tt, V = q * ts / 8;
    return {V:'? Кбайт', q:`${nf(q)} Кбит/с`, text:`Скорость передачи <b>${nf(q)} Кбит/с</b>. Сколько Кбайт передастся за <b>${mins ? tt + ' мин' : tt + ' с'}</b>?`,
      right:V, unit:'Кбайт', opts:wrongs(V, [V * 8, mins ? V / 60 : V / 2, V * 2, V / 8, V * 4]), time:ts,
      sol:`${mins ? `t = ${tt} мин = ${ts} с; ` : ''}V = q · t = ${nf(q)} · ${ts} = ${nf(q * ts)} Кбит<br>${nf(q * ts)} Кбит / 8 = <b>${nf(V)} Кбайт</b>`};
  }
  if (kind === 'q'){
    for (;;){
      const V = K.pick([125, 250, 375, 500, 625, 750, 1000]), t = K.pick([5, 8, 10, 16, 20, 25, 40, 50]);
      const q = V * 1024 * 8 / t;
      if (!Number.isInteger(q)) continue;
      return {V:`${nf(V)} Кбайт`, q:'? бит/с', text:`Файл <b>${nf(V)} Кбайт</b> передан за <b>${t} с</b>. Какова скорость передачи в бит/с?`,
        right:q, unit:'бит/с', opts:wrongs(q, [V * 1024 / t, V * 8000 / t, q * 2, q / 8, q * t / 10]), time:t,
        sol:`V = ${nf(V)} Кбайт = ${nf(V)} · 1024 · 8 = ${nf(V * 8192)} бит<br>q = V / t = ${nf(V * 8192)} / ${t} = <b>${nf(q)} бит/с</b>`};
    }
  }
  if (kind === 'x'){
    const q1 = K.pick([5, 10, 20, 25]), k = K.pick([2, 3, 4, 5]), q2 = q1 * k, t2 = K.pick([15, 20, 30, 45, 60]), t1 = t2 * k;
    return {V:'фильм', q:`${q1} Мбит/с`, text:`Дома (<b>${q2} Мбит/с</b>) фильм скачивается за <b>${t2} с</b>. Сколько секунд он будет качаться по мобильному интернету <b>${q1} Мбит/с</b>?`,
      right:t1, unit:'с', opts:wrongs(t1, [t2 / k, t2 * k * 2, t2 + k, t1 / 2, t1 + t2]), time:t1,
      sol:`Скорость меньше в ${q2} / ${q1} = ${k} раза, значит время больше в ${k} раза: ${t2} · ${k} = <b>${t1} с</b>`};
  }
  const q = K.pick([10, 15, 20, 25, 50]), mins = K.pick([2, 3, 5, 10, 12]), V = q * mins * 60;
  return {V:'? Мбит', q:`${q} Мбит/с`, text:`Скорость <b>${q} Мбит/с</b>. Сколько Мбит передастся за <b>${mins} мин</b>?`,
    right:V, unit:'Мбит', opts:wrongs(V, [q * mins, V / 8, V * 8, q * mins * 100]), time:mins * 60,
    sol:`Сначала минуты в секунды: ${mins} мин = ${mins * 60} с<br>V = q · t = ${q} · ${mins * 60} = <b>${nf(V)} Мбит</b>`};
}
ENT.game('bandwidth', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-bw', total:8, doneLabel:'Скачано', start:build});
  let pipe, bits, file, speed, bar, clock, qBox, opts, sol, go, busy;
  function build(){
    bits = h('div', {class:'bits'}, '1011 0010 1101 0110 1001 1110 0101 1011 0010 1101 0110 1001 1110 0101 '.repeat(2));
    file = h('div', {class:'file'}, '📄');
    speed = h('div', {class:'speed'});
    pipe = h('div', {class:'pipe'}, bits, speed, file);
    bar = h('i'); clock = h('div', {class:'clock'}, '0 с');
    qBox = h('div', {class:'bq'}); opts = h('div'); sol = h('div', {class:'sol'}); go = h('div', {class:'go'});
    g.stage.append(h('div', {class:'line'}, h('div', {class:'dev'}, h('span', {}, '🗄️'), 'сервер'), pipe, h('div', {class:'dev'}, h('span', {}, '💻'), 'ваш ПК')),
      h('div', {class:'prog'}, h('div', {class:'bar'}, bar), clock), qBox, opts, sol, go);
    const plan = ['t', 'V', 'q', 'x', 'm', 't', 'V', 't'];
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= plan.length) return g.finish({say:'V = q · t, q = V / t, t = V / q. Перед расчётом переведите всё в одни единицы: байты в биты (× 8), минуты в секунды (× 60).'}); task(bwTask(plan[k++]), next); };
    g.say('V — объём, q — скорость (пропускная способность), t — время. Выберите ответ, и файл начнёт скачиваться.');
    next();
  }
  async function task(T, done){
    busy = false;
    file.innerHTML = '📄 ' + T.V; speed.innerHTML = T.q;
    K.anim(file, [{transform:'translateX(0)'}, {transform:'translateX(0)'}], 1);
    file.style.transform = 'translateX(0)';
    bar.style.width = '0'; clock.textContent = '0 с'; bits.classList.remove('fast'); bits.style.setProperty('--sp', '6s');
    qBox.innerHTML = T.text;
    K.appear(qBox);
    sol.innerHTML = ''; go.replaceChildren();
    const list = shuffle([T.right, ...T.opts]);
    const box = K.opts(list.map(x => `${num(x)} ${T.unit}`), async (i, b) => {
      if (busy) return; busy = true; g.clock();
      [...box.children].forEach(c => { c.disabled = true; });
      const ok = list[i] === T.right;
      /* скачивание: полоска и часы бегут до правильного времени */
      bits.classList.add('fast'); bits.style.setProperty('--sp', '1.2s');
      const D = K.calm() ? 50 : 1800;
      const pr = pipe.getBoundingClientRect(), fr = file.getBoundingClientRect();
      K.anim(file, [{transform:'translateX(0)'}, {transform:`translateX(${Math.max(0, pr.width - fr.width - 4)}px)`}], {duration:D, easing:'linear', fill:'forwards'});
      K.anim(bar, [{width:'0%'}, {width:'100%'}], {duration:D, easing:'linear', fill:'forwards'});
      const t0 = performance.now();
      await new Promise(res => { const step = now => { if (!g.alive()) return res(); const p = Math.min(1, (now - t0) / D); clock.textContent = `${nf(Math.round(T.time * p))} с`; if (p < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
      bits.classList.remove('fast'); bits.style.setProperty('--sp', '6s');
      sol.innerHTML = T.sol; K.appear(sol);
      if (ok){ b.classList.add('ok'); K.burst(b, 10); g.ok(`Верно: ${num(T.right)} ${T.unit}.`); await K.wait(2200); busy = false; done(); }
      else {
        b.classList.add('bad'); box.children[i].blur(); box.children[list.indexOf(T.right)].classList.add('ok'); K.shake(b);
        g.bad(`Правильно: ${num(T.right)} ${T.unit}. Посмотрите решение.`);
        go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →'));
      }
    });
    opts.replaceChildren(box);
    [...box.children].forEach((c, i) => K.appear(c, 60 * i));
  }
  g.start();
}});

/* ===================== 3-4 Кто в коробке? ===================== */
K.css('kg-box-css', `
.kg-box .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 4px;max-width:600px}
.kg-box .sub{text-align:center;font-size:13.5px;color:var(--mut);margin-bottom:4px}
.kg-box .scene{max-width:540px;margin:0 auto}
.kg-box svg.sc{display:block;width:100%;height:auto;overflow:visible}
.kg-box .cab{stroke:#94a3b8;stroke-width:4;stroke-linecap:round;fill:none}
.kg-box .air{stroke:#38bdf8;stroke-width:3;fill:none;stroke-dasharray:5 6}
.kg-box .pc .scr{fill:#e0e7ff;stroke:#4f46e5;stroke-width:2.5}
.kg-box .pc .stand{fill:#4f46e5}
.kg-box .pc.hit .scr{fill:#bbf7d0;stroke:#16a34a}
.kg-box .pc.miss .scr{fill:#fee2e2;stroke:#ef4444}
.kg-box .lbl{font:700 12px "Golos Text",sans-serif;fill:var(--ink);text-anchor:middle;paint-order:stroke;stroke:var(--card);stroke-width:4px}
.kg-box .em{font-size:30px;text-anchor:middle;dominant-baseline:central}
.kg-box .mbox > g{transform-box:fill-box;transform-origin:center}
.kg-box .mbox rect{fill:#fde68a;stroke:#b45309;stroke-width:3}
.kg-box .mbox .qm{font:900 28px "Golos Text",sans-serif;fill:#92400e;text-anchor:middle;dominant-baseline:central}
.kg-box .mbox.open rect{fill:#dcfce7;stroke:#16a34a}
.kg-box .pk circle{fill:#facc15;stroke:#b45309;stroke-width:2}
.kg-box .pk.ans circle{fill:#4ade80;stroke:#15803d}
.kg-box .pk text{font:700 11px "Golos Text",sans-serif;fill:var(--ink);text-anchor:middle;paint-order:stroke;stroke:var(--card);stroke-width:3px}
.kg-box .sig{fill:none;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.kg-box .sig.dig{stroke:#6366f1}
.kg-box .sig.ana{stroke:#16a34a}
.kg-box .case{fill:var(--soft);stroke:var(--mut);stroke-width:2.5}
.kg-box .mac{font:700 12px "JetBrains Mono",ui-monospace,monospace;fill:#b45309;text-anchor:middle}
.kg-box .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:10px auto 0}
@container (max-width:520px){.kg-box .lbl{font-size:14px}}
.kg-box .fact{max-width:560px;margin:10px auto 0;text-align:center;font-size:14.5px;color:var(--mut);min-height:22px}
.kg-box .go{display:flex;justify-content:center;margin-top:10px;min-height:44px}
`);
const DEV = {
  hub:['Концентратор (хаб)', '📢', 'Концентратор (хаб) рассылает пакет всем подключённым компьютерам — «кричит всем».'],
  sw:['Коммутатор', '🎯', 'Коммутатор отправляет пакет только нужному адресату — он умнее хаба.'],
  router:['Маршрутизатор', '🧭', 'Маршрутизатор (роутер) соединяет разные сети, например локальную с Интернетом, и направляет пакеты по IP-адресу.'],
  modem:['Модем', '📞', 'Модем превращает цифровой сигнал в аналоговый и обратно: модуляция — демодуляция.'],
  ap:['Точка доступа Wi-Fi', '📶', 'Точка доступа Wi-Fi подключает беспроводные устройства к проводной сети.'],
  nic:['Сетевая карта', '🔌', 'Сетевой адаптер (сетевая карта) подключает компьютер к сети. У него уникальный MAC-адрес.'],
  server:['Сервер', '🗄️', 'Сервер предоставляет свои ресурсы и услуги другим компьютерам — клиентам.'],
  isp:['Провайдер', '🏢', 'Провайдер — организация, которая даёт пользователям доступ к Интернету.'],
};
const ASK = {
  hub:'Компьютер 1 отправляет пакет для компьютера 3. Что делает устройство в коробке?',
  sw:'Компьютер 1 отправляет пакет для компьютера 3. Что делает устройство в коробке?',
  router:'Пакет уходит из локальной сети в Интернет и возвращается обратно.',
  modem:'Слева сигнал цифровой, справа, в телефонной линии, — аналоговый.',
  ap:'Ноутбук и телефоны без проводов подключаются к проводной сети.',
  nic:'Коробка стоит внутри компьютера, у неё есть уникальный MAC-адрес.',
  server:'Компьютеры отправляют запросы, а коробка отвечает каждому.',
  isp:'Домашний роутер выходит в Интернет через коробку.',
};
ENT.game('netdev', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-box', total:7, doneLabel:'Открыто', start:build});
  const S = K.s;
  let ask, scene, opts, fact, go, busy, live;
  function build(){
    ask = h('div', {class:'ask'}); scene = h('div', {class:'scene'}); opts = h('div'); fact = h('div', {class:'fact'}); go = h('div', {class:'go'});
    g.stage.append(h('div', {class:'sub'}, 'Смотрите, что происходит с пакетами, и угадайте устройство'), ask, scene, opts, fact, go);
    const plan = shuffle(['hub', 'sw', 'router', 'modem']).concat(K.sample(['ap', 'nic', 'server', 'isp'], 3));
    /* хаб и коммутатор — не подряд, чтобы их было легче сравнить */
    const ih = plan.indexOf('hub'), is = plan.indexOf('sw');
    if (Math.abs(ih - is) === 1){ const j = plan.findIndex((x, i) => i > Math.max(ih, is) && x !== 'hub' && x !== 'sw'); if (j > 0) [plan[is], plan[j]] = [plan[j], plan[is]]; }
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= plan.length) return g.finish({say:'Хаб «кричит всем», коммутатор «передаёт лично», роутер «соединяет сети», модем превращает цифру в аналоговый сигнал.'}); task(plan[k++], next); };
    next();
  }
  const pc = (x, y, lab) => { const gr = S('g', {class:'pc', transform:`translate(${x} ${y})`}); gr.append(S('rect', {class:'scr', x:-17, y:-15, width:34, height:24, rx:4}), S('rect', {class:'stand', x:-4, y:9, width:8, height:5}), S('rect', {class:'stand', x:-10, y:13, width:20, height:4, rx:2})); if (lab) gr.append(S('text', {class:'lbl', y:32, text:lab})); return gr; };
  const em = (x, y, e, lab, size) => { const gr = S('g', {transform:`translate(${x} ${y})`}); gr.append(S('text', {class:'em', 'font-size':size || 30, text:e})); if (lab) gr.append(S('text', {class:'lbl', y:30, text:lab})); return gr; };
  const cab = (x1, y1, x2, y2, cls = 'cab') => S('line', {class:cls, x1, y1, x2, y2});
  const mbox = (x, y, w = 70, hh = 46) => { const gr = S('g', {class:'mbox', transform:`translate(${x} ${y})`}); const inner = S('g', {}); inner.append(S('rect', {x:-w / 2, y:-hh / 2, width:w, height:hh, rx:8}), S('text', {class:'qm', text:'?'})); gr.append(inner); gr._inner = inner; gr._w = w; gr._h = hh; return gr; };
  function packet(layer, label, cls = ''){
    const gp = S('g', {class:'pk ' + cls}); gp.append(S('circle', {r:8}), label ? S('text', {y:-13, text:label}) : null);
    gp.style.opacity = 0; layer.append(gp); return gp;
  }
  const go2 = (gp, pts, dur = 700) => K.anim(gp, pts.map(([x, y], i) => ({transform:`translate(${x}px, ${y}px)`, opacity:i === 0 ? 0 : 1})), {duration:dur, easing:'ease-in-out', fill:'forwards'});
  /* сцены: рисуют схему и возвращают функцию одного «показа» */
  function makeScene(kind, svg, top){
    const box = kind === 'nic' ? mbox(110, 168, 62, 30) : kind === 'isp' ? mbox(180, 100, 80, 56) : kind === 'ap' ? mbox(180, 110, 60, 40) : mbox(180, 110);
    if (kind === 'hub' || kind === 'sw'){
      const P = [[50, 48, 'ПК 1'], [50, 172, 'ПК 2'], [310, 48, 'ПК 3'], [310, 172, 'ПК 4']];
      svg.append(...P.map(([x, y]) => cab(x, y, 180, 110)));
      const pcs = P.map(([x, y, l]) => pc(x, y, l));
      svg.append(...pcs, box);
      return async () => {
        const a = packet(top, 'для ПК 3');
        await go2(a, [[50, 48], [180, 110]], 800); a.remove();
        const to = kind === 'hub' ? [1, 2, 3] : [2];
        await Promise.all(to.map(i => { const b = packet(top, i === 2 ? 'для ПК 3' : ''); return go2(b, [[180, 110], [P[i][0], P[i][1]]], 800).then(() => { b.remove(); pcs[i].classList.add(i === 2 ? 'hit' : 'miss'); }); }));
        await K.wait(700); pcs.forEach(p => p.classList.remove('hit', 'miss'));
      };
    }
    if (kind === 'router'){
      svg.append(cab(50, 50, 180, 110), cab(50, 170, 180, 110), cab(180, 110, 300, 110), S('rect', {x:14, y:24, width:120, height:184, rx:14, fill:'none', stroke:'#a5b4fc', 'stroke-dasharray':'6 5', 'stroke-width':2}));
      svg.append(pc(50, 50, 'ПК 1'), pc(50, 170, 'ПК 2'), S('text', {class:'lbl', x:74, y:16, text:'локальная сеть'}), em(312, 104, '🌐', 'Интернет', 44), box);
      return async () => {
        const a = packet(top, 'запрос');
        await go2(a, [[50, 50], [180, 110], [300, 110]], 1300); a.remove();
        const b = packet(top, 'ответ', 'ans');
        await go2(b, [[300, 110], [180, 110], [50, 50]], 1300); b.remove();
        await K.wait(300);
      };
    }
    if (kind === 'modem'){
      svg.append(pc(36, 110, 'компьютер'), em(330, 104, '☎️', 'телефонная линия', 34), box);
      const dig = S('path', {class:'sig dig', d:'M60 112 h10 v-20 h14 v20 h10 v-20 h14 v20 h10 v-20 h14 v20 h10', pathLength:1});
      const ana = S('path', {class:'sig ana', d:'M216 102 q8 -22 16 0 t16 0 t16 0 t16 0 t16 0 t16 0', pathLength:1});
      svg.append(dig, ana, S('text', {class:'lbl', x:100, y:140, text:'цифровой'}), S('text', {class:'lbl', x:262, y:140, text:'аналоговый'}));
      return async () => {
        dig.style.strokeDasharray = '1'; ana.style.strokeDasharray = '1';
        ana.style.strokeDashoffset = '1';
        await K.anim(dig, [{strokeDashoffset:1}, {strokeDashoffset:0}], {duration:1000, fill:'forwards'});
        K.pop(box, 1.1);
        await K.anim(ana, [{strokeDashoffset:1}, {strokeDashoffset:0}], {duration:1000, fill:'forwards'});
        await K.wait(800);
      };
    }
    if (kind === 'ap'){
      svg.append(cab(60, 110, 180, 110), em(52, 104, '🖧', 'коммутатор', 30));
      const D = [[300, 44, '💻'], [318, 110, '📱'], [300, 176, '📱']];
      const arcs = [1, 2, 3].map(i => S('path', {class:'air', d:`M${180 + 18 * i} ${110 - 22 * i} q${14 * i} ${22 * i} 0 ${44 * i}`, opacity:0}));
      svg.append(...arcs, ...D.map(([x, y, e]) => em(x, y, e, '', 30)), box);
      return async () => {
        for (const a of arcs){ K.anim(a, [{opacity:0}, {opacity:1}, {opacity:0}], {duration:900}); await K.wait(180); }
        await Promise.all(D.map(([x, y], i) => K.wait(i * 150).then(() => { const p = packet(top, ''); return go2(p, [[180, 110], [x - 22, y]], 800).then(() => p.remove()); })));
        await K.wait(500);
      };
    }
    if (kind === 'nic'){
      svg.append(S('rect', {class:'case', x:40, y:20, width:140, height:186, rx:12}), S('text', {class:'lbl', x:110, y:42, text:'системный блок'}),
        S('rect', {x:62, y:60, width:96, height:56, rx:6, fill:'#cbd5e1'}), S('text', {class:'lbl', x:110, y:92, text:'материнская плата'}),
        cab(141, 168, 320, 168), em(326, 150, '🌐', 'сеть', 34), S('text', {class:'mac', x:110, y:142, text:'MAC 3C-52-82-1A-9F-07'}), box);
      return async () => {
        const a = packet(top, 'данные');
        await go2(a, [[141, 168], [310, 168]], 1000); a.remove();
        const b = packet(top, 'ответ', 'ans');
        await go2(b, [[310, 168], [141, 168]], 1000); b.remove();
        await K.wait(400);
      };
    }
    if (kind === 'server'){
      const P = [[44, 40], [44, 110], [44, 180]];
      svg.append(...P.map(([x, y]) => cab(x, y, 180, 110)), ...P.map(([x, y], i) => pc(x, y, 'клиент ' + (i + 1))), box);
      return async () => {
        await Promise.all(P.map(([x, y], i) => K.wait(i * 250).then(() => { const a = packet(top, 'запрос'); return go2(a, [[x, y], [180, 110]], 800).then(() => a.remove()); })));
        await Promise.all(P.map(([x, y], i) => K.wait(i * 250).then(() => { const b = packet(top, '📄', 'ans'); return go2(b, [[180, 110], [x, y]], 800).then(() => b.remove()); })));
        await K.wait(400);
      };
    }
    /* провайдер */
    svg.append(cab(56, 110, 180, 110), cab(180, 110, 300, 110), em(44, 104, '🏠', 'дом', 40), em(318, 104, '🌐', 'Интернет', 44), box);
    return async () => {
      const a = packet(top, 'сайт?');
      await go2(a, [[56, 110], [180, 110], [300, 110]], 1300); a.remove();
      const b = packet(top, 'страница', 'ans');
      await go2(b, [[300, 110], [180, 110], [56, 110]], 1300); b.remove();
      await K.wait(300);
    };
  }
  function task(kind, done){
    busy = false;
    const T = DEV[kind];
    ask.textContent = ASK[kind];
    const svg = S('svg', {class:'sc', viewBox:'0 0 360 220', role:'img', 'aria-label':'Схема сети с неизвестным устройством'});
    const top = S('g', {});
    const play = makeScene(kind, svg, top);
    svg.append(top);
    scene.replaceChildren(svg); K.appear(svg);
    const box = svg.querySelector('.mbox');
    fact.textContent = ''; go.replaceChildren();
    const me = {};
    live = me;
    (async () => { await K.wait(500); while (live === me && g.alive()){ await play(); await K.wait(500); } })();
    const names = Object.keys(DEV);
    const pool = names.filter(x => x !== kind);
    let others = K.sample(pool, 3);
    if (kind === 'hub' && !others.includes('sw')) others[0] = 'sw';
    if (kind === 'sw' && !others.includes('hub')) others[0] = 'hub';
    const list = shuffle([kind, ...others]);
    const btns = K.opts(list.map(x => DEV[x][0]), async (i, b) => {
      if (busy) return; busy = true; g.clock();
      [...btns.children].forEach(c => { c.disabled = true; });
      const ok = list[i] === kind;
      /* коробка открывается */
      const inner = box._inner;
      await K.anim(inner, [{transform:'scaleY(1)'}, {transform:'scaleY(0)'}], {duration:180, fill:'forwards'});
      inner.replaceChildren(S('rect', {x:-box._w / 2, y:-box._h / 2, width:box._w, height:box._h, rx:8}), S('text', {class:'em', 'font-size':Math.min(26, box._h - 8), text:T[1]}));
      box.classList.add('open');
      box.append(S('text', {class:'lbl', y:box._h / 2 + 16, text:T[0]}));
      await K.anim(inner, [{transform:'scaleY(0)'}, {transform:'scaleY(1.15)'}, {transform:'scaleY(1)'}], {duration:320, fill:'forwards'});
      fact.textContent = T[2]; K.appear(fact);
      const low = T[0][0].toLowerCase() + T[0].slice(1);
      if (ok){ b.classList.add('ok'); K.burst(b, 10); g.ok(`Это ${low}!`); await K.wait(2600); live = null; busy = false; done(); }
      else {
        b.classList.add('bad'); btns.children[list.indexOf(kind)].classList.add('ok'); K.shake(b);
        g.bad(`Это ${low}.`);
        go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { live = null; busy = false; done(); }}, 'Дальше →'));
      }
    });
    opts.replaceChildren(btns);
  }
  g.start();
}});

/* ===================== 3-6 DNS-почтальон ===================== */
K.css('kg-dns-css', `
.kg-dns .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:600px}
.kg-dns .bar{display:flex;align-items:center;gap:8px;max-width:600px;margin:0 auto;padding:8px 12px;border-radius:999px;border:2px solid var(--line);background:var(--card);min-height:48px;box-shadow:0 4px 14px -8px rgba(0,0,0,.25)}
.kg-dns .bar .lock{font-size:16px}
.kg-dns .bar .url{display:flex;flex-wrap:wrap;align-items:center;min-height:28px;flex:1;font:600 16px "JetBrains Mono",ui-monospace,monospace;gap:0}
.kg-dns .bar .url .pt{cursor:pointer;padding:2px 0;border-radius:4px}
.kg-dns .bar .url .pt:hover{background:var(--soft)}
.kg-dns .bar .url .ph{color:var(--mut);font-family:"Golos Text",sans-serif;font-size:14px;font-weight:400}
.kg-dns .chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:600px;margin:12px auto 0}
.kg-dns .chip{display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);cursor:pointer;font:inherit;color:inherit}
.kg-dns .chip i{font-style:normal;font-weight:800;color:#4f46e5;font-size:14px}
.kg-dns .chip code{font:600 15.5px "JetBrains Mono",ui-monospace,monospace}
.kg-dns .chip.used{opacity:.3;pointer-events:none}
.kg-dns .net{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:end;max-width:560px;margin:16px auto 0;min-height:96px}
.kg-dns .node{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12.5px;color:var(--mut);text-align:center}
.kg-dns .node span{font-size:36px;line-height:1.1}
.kg-dns .node b{font:700 12px "JetBrains Mono",ui-monospace,monospace;color:var(--ink);min-height:16px}
.kg-dns .pkt{position:absolute;left:0;top:0;z-index:2;padding:3px 8px;border-radius:8px;background:#fef3c7;border:2px solid #f59e0b;color:#1f2937;font:700 12px "JetBrains Mono",ui-monospace,monospace;white-space:nowrap;opacity:0}
.kg-dns .pkt.ans{background:#dcfce7;border-color:#22c55e}
.kg-dns .page{max-width:300px;margin:10px auto 0;border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--card);font-size:13px;text-align:center;box-shadow:0 6px 18px -10px rgba(0,0,0,.35)}
.kg-dns .dom{display:flex;justify-content:center;align-items:flex-start;flex-wrap:wrap;gap:2px;margin:18px auto 4px;font:700 26px "JetBrains Mono",ui-monospace,monospace}
.kg-dns .dom .pt{position:relative;padding:4px 8px;border-radius:10px;border:2px solid var(--line);background:var(--card);cursor:pointer;font:inherit;color:inherit}
.kg-dns .dom .pt:hover:not(:disabled){border-color:#6366f1}
.kg-dns .dom .pt.ok{border-color:#22c55e;background:#dcfce7;color:#14532d}
.kg-dns .dom .pt.bad{border-color:#ef4444;background:#fee2e2;color:#7f1d1d}
.kg-dns .dom .dot{padding-top:6px}
.kg-dns .dom .lv{position:absolute;left:50%;top:100%;margin-top:6px;transform:translateX(-50%);font:700 12px "Golos Text",sans-serif;color:#fff;background:#4f46e5;border-radius:999px;padding:2px 8px;white-space:nowrap}
.kg-dns .tagc{width:240px;height:130px;margin:14px auto 0;perspective:800px}
.kg-dns .tagc .in{position:relative;width:100%;height:100%;transition:transform .7s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d}
.kg-dns .tagc.flip .in{transform:rotateY(180deg)}
.kg-dns .tagc .f,.kg-dns .tagc .b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:2px solid #6366f1;background:var(--card);padding:10px;text-align:center}
.kg-dns .tagc .f{font:800 40px "JetBrains Mono",ui-monospace,monospace;color:#4f46e5}
.kg-dns .tagc .b{transform:rotateY(180deg);font-weight:700;font-size:17px;gap:4px}
.kg-dns .tagc .b span{font-size:30px}
.kg-dns .road{position:relative;max-width:520px;margin:16px auto 0;height:70px}
.kg-dns .road .ln{position:absolute;left:44px;right:44px;top:34px;height:3px;background:repeating-linear-gradient(90deg,var(--line) 0 10px,transparent 10px 16px)}
.kg-dns .road .a,.kg-dns .road .z{position:absolute;top:8px;font-size:34px}
.kg-dns .road .a{left:0}.kg-dns .road .z{right:0}
.kg-dns .road .mv{position:absolute;left:44px;top:12px;font-size:26px;opacity:0}
.kg-dns .road .mv b{display:block;font:700 11px "Golos Text",sans-serif;text-align:center;color:var(--ink)}
.kg-dns .scn{text-align:center;max-width:560px;margin:8px auto 0;font-size:16px}
.kg-dns .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:600px;margin:12px auto 0}
.kg-dns .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
@container (max-width:520px){
  .kg-dns .bar .url{font-size:13.5px}
  .kg-dns .dom{font-size:19px}
  .kg-dns .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-dns .node span{font-size:28px}
}
`);
const URLS = [['https', 'school', '.kz', '/index.html'], ['http', 'bilim', '.kz', '/news.html'], ['ftp', 'files', '.kz', '/docs/plan.pdf'], ['https', 'ent', '.kz', '/test/a.html'],
  ['https', 'www.gov', '.kz', '/services.html'], ['http', 'museum', '.kz', '/img/logo.png'], ['https', 'mail', '.ru', '/inbox.html'], ['ftp', 'archive', '.org', '/books/math.pdf']];
const DOMAINS = ['mail.school.edu.kz', 'www.school.kz', 'ent.edu.kz', 'mail.google.com', 'egov.kz', 'math.nis.edu.kz', 'ru.wikipedia.org', 'online.bank.kz', 'docs.google.com', 'kids.museum.kz'];
const ZONES = {type:{'.com':['коммерческие организации', '💼'], '.edu':['образовательные организации', '🎓'], '.gov':['правительственные организации', '🏛️'], '.net':['сетевые организации', '🕸️'], '.org':['некоммерческие организации', '🤝'], '.info':['информационные ресурсы', 'ℹ️'], '.museum':['музеи', '🖼️'], '.name':['личные сайты', '🙋']},
  geo:{'.kz':['Казахстан', '🇰🇿'], '.ru':['Россия', '🇷🇺'], '.by':['Беларусь', '🇧🇾'], '.it':['Италия', '🇮🇹'], '.jp':['Япония', '🇯🇵'], '.cn':['Китай', '🇨🇳'], '.ca':['Канада', '🇨🇦'], '.de':['Германия', '🇩🇪'], '.ee':['Эстония', '🇪🇪']}};
const PROTO = [['Отправить письмо другу по электронной почте', 'SMTP', '✉️', ['IMAP', 'POP3']], ['Получить новые письма из почтового ящика на телефон', 'POP3', '📬', ['IMAP', 'SMTP']],
  ['Скачать файл с файлового сервера', 'FTP', '📁', []], ['Открыть сайт банка с защищённым соединением — с замочком в адресной строке', 'HTTPS', '🔒', ['HTTP']],
  ['Открыть обычную веб-страницу без шифрования', 'HTTP', '📄', ['HTTPS']], ['Надёжно доставить данные по частям-пакетам и проверить, что все дошли', 'TCP', '📦', []],
  ['Найти, куда отправить пакет, по адресу вида 192.168.1.5', 'IP', '🧭', []]];
const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];
const ordName = n => ['первого', 'второго', 'третьего', 'четвёртого'][n - 1];
ENT.game('dns', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-dns', total:8, doneLabel:'Доставлено', start:build});
  let ask, area, go, busy;
  function build(){
    ask = h('div', {class:'ask'}); area = h('div'); go = h('div', {class:'go'});
    g.stage.append(ask, area, go);
    const urls = K.sample(URLS, 2), doms = K.sample(DOMAINS, 2), protos = K.sample(PROTO, 2);
    const zt = K.pick(Object.keys(ZONES.type)), zg = K.pick(Object.keys(ZONES.geo));
    const plan = [[url, urls[0]], [levels, doms[0]], [zone, ['type', zt]], [proto, protos[0]], [url, urls[1]], [levels, doms[1]], [zone, ['geo', zg]], [proto, protos[1]]];
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= plan.length) return g.finish({say:'DNS переводит доменное имя в IP-адрес. Домены читают справа налево: первый уровень — после последней точки. URL = протокол :// домен / путь к файлу.'}); const [f, x] = plan[k++]; f(x, next); };
    next();
  }
  const after = (ok, okMsg, badMsg, done, wait = 1800) => {
    if (ok){ g.ok(okMsg); K.wait(wait).then(() => { busy = false; done(); }); }
    else { g.bad(badMsg); go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →')); }
  };
  /* пакет перелетает между узлами схемы */
  const hop = (net, txt, a, b, cls = '') => {
    const p = h('div', {class:'pkt ' + cls}, txt); net.append(p);
    const R = net.getBoundingClientRect(), c = n => { const r = n.getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + 6]; };
    const [x1, y1] = c(a), [x2, y2] = c(b), w = p.offsetWidth;
    return K.anim(p, [{transform:`translate(${x1 - w / 2}px, ${y1}px)`, opacity:0}, {transform:`translate(${x1 - w / 2}px, ${y1 - 10}px)`, opacity:1, offset:.15}, {transform:`translate(${x2 - w / 2}px, ${y2 - 10}px)`, opacity:1, offset:.85}, {transform:`translate(${x2 - w / 2}px, ${y2}px)`, opacity:0}], {duration:1100, easing:'ease-in-out'}).then(() => p.remove());
  };
  function url(U, done){
    busy = false;
    const [pr, name, zone, path] = U;
    const parts = [pr, '://', name, zone, path];
    const letters = shuffle(LETTERS.slice());
    const ord = parts.map((t, i) => ({t, i, L:letters[i]}));
    const chips = ord.slice().sort((a, b) => a.L.localeCompare(b.L, 'ru'));
    ask.textContent = 'Соберите адрес сайта: нажимайте на части по порядку';
    const urlBox = h('div', {class:'url'}, h('span', {class:'ph'}, 'адрес появится здесь'));
    const lock = h('span', {class:'lock'}, '🌐');
    const bar = h('div', {class:'bar'}, lock, urlBox);
    const placed = [];
    const chipEls = chips.map(c => {
      const b = h('button', {class:'chip', type:'button'}, h('i', {}, c.L + ')'), h('code', {}, c.t));
      b.onclick = async () => {
        if (busy || b.classList.contains('used')) return; g.clock();
        b.classList.add('used'); placed.push(c);
        const ph = urlBox.querySelector('.ph'); if (ph) ph.remove();
        const sp = h('span', {class:'pt', title:'Убрать'}, c.t);
        sp.onclick = () => { if (busy) return; const j = placed.indexOf(c); placed.splice(j, 1); sp.remove(); b.classList.remove('used'); if (!placed.length) urlBox.append(h('span', {class:'ph'}, 'адрес появится здесь')); };
        urlBox.append(sp);
        K.anim(sp, [{transform:'translateY(14px) scale(.6)', opacity:0}, {transform:'none', opacity:1}], {duration:260, easing:'cubic-bezier(.3,1.4,.6,1)'});
      };
      return b;
    });
    const net = h('div', {class:'net'});
    area.replaceChildren(bar, h('div', {class:'chips'}, chipEls), net);
    chipEls.forEach((c, i) => K.appear(c, 60 * i));
    g.say('Части подписаны буквами, как в заданиях ЕНТ. Нажмите на часть в адресной строке, чтобы убрать её.');
    go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:async e => {
      if (busy) return;
      if (placed.length < 5){ g.say('Сначала поставьте все пять частей.'); K.shake(bar); return; }
      busy = true; e.currentTarget.disabled = true;
      const ok = placed.every((c, i) => c.i === i);
      const seq = ord.map(c => c.L).join('');
      if (!ok){
        urlBox.replaceChildren(...parts.map(t => h('span', {class:'pt'}, t)));
        K.shake(bar);
        return after(false, '', `Правильный порядок: ${seq} → ${parts.join('')}`, done);
      }
      lock.textContent = pr === 'https' ? '🔒' : '🌐';
      const domain = name + zone;
      const ip = `${K.rint(80, 220)}.${K.rint(1, 254)}.${K.rint(1, 254)}.${K.rint(2, 250)}`;
      const nb = h('div', {class:'node'}, h('span', {}, '💻'), 'браузер', h('b'));
      const nd = h('div', {class:'node'}, h('span', {}, '📒'), 'DNS-сервер', h('b'));
      const ns = h('div', {class:'node'}, h('span', {}, '🖥️'), 'сервер сайта', h('b'));
      net.replaceChildren(nb, nd, ns);
      g.ok(`Верно: ${seq}. Браузер спрашивает у DNS-сервера IP-адрес…`);
      await hop(net, domain + '?', nb, nd);
      nd.querySelector('b').textContent = ip; K.pop(nd);
      await hop(net, ip, nd, nb, 'ans');
      ns.querySelector('b').textContent = ip;
      await hop(net, path, nb, ns);
      await hop(net, '📄', ns, nb, 'ans');
      if (!g.alive()) return;
      area.append(h('div', {class:'page'}, `${lock.textContent} ${domain}${path} — страница открылась!`));
      g.say(`DNS перевёл имя ${domain} в IP-адрес ${ip}. Протокол ${pr.toUpperCase()}, путь к файлу ${path}.`, 'ok');
      await K.wait(2200); busy = false; done();
    }}, 'Перейти ⏎'));
  }
  function levels(dom, done){
    busy = false;
    const parts = dom.split('.'), n = parts.length;
    const want = K.rint(1, Math.min(3, n));
    ask.textContent = `Нажмите на домен ${ordName(want)} уровня`;
    const box = h('div', {class:'dom'});
    const btns = parts.map((t, i) => {
      const b = h('button', {class:'pt', type:'button'}, t);
      b.onclick = async () => {
        if (busy) return; busy = true; g.clock();
        btns.forEach(x => { x.disabled = true; });
        const lvl = n - i, ok = lvl === want;
        /* уровни подписываются справа налево */
        for (let j = n - 1; j >= 0; j--){
          const badge = h('span', {class:'lv'}, `${n - j}-й`);
          btns[j].append(badge);
          K.anim(badge, [{transform:'translate(-50%, 8px) scale(.4)', opacity:0}, {transform:'translate(-50%, 0) scale(1)', opacity:1}], {duration:260, fill:'forwards'});
          await K.wait(170);
        }
        b.classList.add(ok ? 'ok' : 'bad');
        if (!ok){ btns[n - want].classList.add('ok'); K.shake(b); }
        after(ok, `Домен ${ordName(want)} уровня — ${parts[n - want]}.`, `Домены читают справа налево: домен ${ordName(want)} уровня — ${parts[n - want]}.`, done);
      };
      return b;
    });
    btns.forEach((b, i) => { box.append(b); if (i < n - 1) box.append(h('span', {class:'dot'}, '.')); });
    area.replaceChildren(box, h('div', {style:'height:28px'}));
    btns.forEach((b, i) => K.appear(b, 70 * i));
    go.replaceChildren();
    g.say('Подсказка: первый уровень — самый правый, после последней точки.');
  }
  function zone([cat, z], done){
    busy = false;
    const Z = ZONES[cat], [mean, icon] = Z[z];
    ask.textContent = cat === 'type' ? `Каким организациям принадлежит домен ${z}?` : `Какой стране принадлежит домен ${z}?`;
    const card = h('div', {class:'tagc'}, h('div', {class:'in'}, h('div', {class:'f'}, z), h('div', {class:'b'}, h('span', {}, icon), mean)));
    const list = shuffle([z, ...K.sample(Object.keys(Z).filter(x => x !== z), 3)]);
    const btns = K.opts(list.map(x => Z[x][0]), (i, b) => {
      if (busy) return; busy = true; g.clock();
      [...btns.children].forEach(c => { c.disabled = true; });
      card.classList.add('flip');
      const ok = list[i] === z;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok){ btns.children[list.indexOf(z)].classList.add('ok'); K.shake(b); }
      after(ok, `${z} — ${mean}.`, `${z} — ${mean}.`, done);
    });
    area.replaceChildren(card, btns);
    K.appear(card);
    go.replaceChildren();
    g.say(cat === 'type' ? 'Трёхбуквенные домены верхнего уровня показывают тип организации.' : 'Двухбуквенные домены верхнего уровня — это страны.');
  }
  function proto([text, right, icon, avoid], done){
    busy = false;
    ask.textContent = 'Какой протокол для этого нужен?';
    const mv = h('div', {class:'mv'}, icon, h('b'));
    const road = h('div', {class:'road'}, h('div', {class:'ln'}), h('div', {class:'a'}, '🧑‍💻'), h('div', {class:'z'}, '🖥️'), mv);
    const pool = ['HTTP', 'HTTPS', 'FTP', 'SMTP', 'POP3', 'IMAP', 'TCP', 'IP'].filter(x => x !== right && !avoid.includes(x));
    const list = shuffle([right, ...K.sample(pool, 3)]);
    const btns = K.opts(list, async (i, b) => {
      if (busy) return; busy = true; g.clock();
      [...btns.children].forEach(c => { c.disabled = true; });
      const ok = list[i] === right;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok){ btns.children[list.indexOf(right)].classList.add('ok'); K.shake(b); }
      mv.querySelector('b').textContent = right;
      const W = road.clientWidth - 88 - 30;
      const back = right === 'POP3';
      K.anim(mv, back ? [{transform:`translateX(${W}px)`, opacity:0}, {transform:`translateX(${W}px)`, opacity:1, offset:.1}, {transform:'translateX(0)', opacity:1, offset:.9}, {transform:'translateX(0)', opacity:0}]
        : [{transform:'translateX(0)', opacity:0}, {transform:'translateX(0)', opacity:1, offset:.1}, {transform:`translateX(${W}px)`, opacity:1, offset:.9}, {transform:`translateX(${W}px)`, opacity:0}], {duration:1500, easing:'ease-in-out'});
      after(ok, `Верно, это ${right}.`, `Здесь нужен ${right}.`, done, 2000);
    });
    area.replaceChildren(h('div', {class:'scn'}, text), road, btns);
    K.appear(road);
    go.replaceChildren();
    g.say('HTTP/HTTPS — веб-страницы, FTP — файлы, SMTP — отправка почты, POP3/IMAP — получение почты.');
  }
  g.start();
}});

/* ===================== 3-3 Облачный офис ===================== */
K.css('kg-cloud-css', `
.kg-cloud .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:600px}
.kg-cloud .scn{display:flex;align-items:center;gap:12px;max-width:560px;margin:0 auto;padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);box-shadow:0 6px 18px -12px rgba(0,0,0,.35)}
.kg-cloud .scn .ppl{flex:none;font-size:30px;white-space:nowrap}
.kg-cloud .scn p{margin:0;font-size:15.5px;line-height:1.4}
.kg-cloud .clouds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;max-width:600px;margin:16px auto 0}
.kg-cloud .clouds.three{grid-template-columns:repeat(3,minmax(0,1fr));max-width:460px}
.kg-cloud .cl{position:relative;z-index:0;isolation:isolate;display:flex;flex-direction:column;align-items:center;gap:2px;padding:20px 6px 12px;border:0;background:none;cursor:pointer;font:inherit;color:inherit}
.kg-cloud .cl:before{content:"";position:absolute;inset:6px 0 0;border-radius:40px 40px 22px 22px;background:linear-gradient(#f0f9ff,#e0f2fe);border:2px solid #7dd3fc;z-index:-1;transition:transform .2s,box-shadow .2s}
[data-theme=dark] .kg-cloud .cl:before{background:linear-gradient(#0c4a6e,#082f49);border-color:#0284c7}
.kg-cloud .cl:after{content:"";position:absolute;left:24%;top:-4px;width:34%;height:30px;border-radius:50% 50% 0 0;background:inherit;border:2px solid #7dd3fc;border-bottom:0;z-index:-1;display:none}
.kg-cloud .cl span{font-size:26px}
.kg-cloud .cl b{font-size:14px}
.kg-cloud .cl small{font-size:11.5px;color:var(--mut);text-align:center}
.kg-cloud .cl:hover:not(:disabled):before{transform:translateY(-3px);box-shadow:0 10px 18px -12px rgba(2,132,199,.7)}
.kg-cloud .cl.ok:before{border-color:#22c55e;box-shadow:0 0 0 3px #86efac}
.kg-cloud .cl.bad:before{border-color:#ef4444;box-shadow:0 0 0 3px #fca5a5}
.kg-cloud .cl:disabled{cursor:default}
.kg-cloud .doc{max-width:560px;margin:0 auto;border:1px solid var(--line);border-radius:16px;background:var(--card);overflow:hidden;box-shadow:0 6px 18px -12px rgba(0,0,0,.35)}
.kg-cloud .doc .hd{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--soft);font-weight:700}
.kg-cloud .row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:10px 14px;border-top:1px solid var(--line)}
.kg-cloud .row .who{display:flex;align-items:center;gap:8px;min-width:0}
.kg-cloud .row .who span{font-size:24px}
.kg-cloud .row .who div{font-size:14px;line-height:1.3}
.kg-cloud .row .who small{display:block;color:var(--mut);font-size:12.5px}
.kg-cloud .seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.kg-cloud .seg button{border:0;background:var(--card);padding:7px 9px;font:inherit;font-size:13px;cursor:pointer;color:inherit}
.kg-cloud .seg button+button{border-left:1px solid var(--line)}
.kg-cloud .seg button.on{background:#4f46e5;color:#fff}
.kg-cloud .row .res{grid-column:1/-1;font-size:13.5px;min-height:0}
.kg-cloud .row.good{background:rgba(34,197,94,.1)}
.kg-cloud .row.badr{background:rgba(239,68,68,.1)}
.kg-cloud .card{position:relative;max-width:420px;margin:6px auto 0;padding:22px 18px;border-radius:18px;border:2px solid var(--line);background:var(--card);text-align:center;font-size:17px;font-weight:600;box-shadow:0 10px 24px -14px rgba(0,0,0,.4)}
.kg-cloud .card span{display:block;font-size:34px;margin-bottom:6px}
.kg-cloud .pm{display:flex;justify-content:center;gap:12px;margin-top:14px}
.kg-cloud .pm .kg-opt{min-width:130px}
.kg-cloud .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
@container (max-width:520px){
  .kg-cloud .clouds{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-cloud .row{grid-template-columns:minmax(0,1fr)}
  .kg-cloud .seg{display:flex;width:100%}
  .kg-cloud .seg button{flex:1 1 auto;padding:7px 3px;font-size:11.5px;white-space:nowrap}
  .kg-cloud .doc .hd .muted{display:none}
  .kg-cloud .scn{flex-direction:column;text-align:center;gap:6px}
}
`);
const CLOUDS = {priv:['Частное', '🔒', 'одна организация'], pub:['Публичное', '🌍', 'для всех в Интернете'], comm:['Общественное', '👥', 'группа с общими целями'], hyb:['Гибридное', '🔀', 'смесь нескольких']};
const CSCN = [
  ['priv', '🏦👔', 'Банк хранит данные клиентов на своих серверах. Доступ — только у сотрудников банка.'],
  ['priv', '🏭👷', 'Завод создал облако только для своих инженеров.'],
  ['pub', '🌍🧑‍🤝‍🧑', 'Почта Gmail: пользоваться может любой человек с доступом к Интернету.'],
  ['pub', '📱🌐', 'Социальная сеть, где зарегистрированы миллионы людей.'],
  ['comm', '🏥🏥🏥', 'Несколько больниц города вместе хранят медицинские карты в общем облаке.'],
  ['comm', '🏫🏫🏫', 'Школы района используют одно общее облако для электронного журнала.'],
  ['hyb', '🏢🌐', 'Компания с филиалами в разных городах: секретные данные — в своём облаке, сайт — в публичном.'],
  ['hyb', '🛒🔀', 'Магазин хранит базу клиентов в частном облаке, а фото товаров — в публичном.'],
];
const MODELS = {saas:['SaaS', '📝', 'программа как услуга'], paas:['PaaS', '🛠️', 'платформа как услуга'], iaas:['IaaS', '🖥️', 'инфраструктура как услуга']};
const MSCN = [['saas', '🧑‍🎓📝', 'Ученик пишет реферат в Google Документах прямо в браузере.'], ['saas', '📧', 'Вы читаете почту Gmail в браузере, ничего не устанавливая.'],
  ['iaas', '🖥️💳', 'Компания арендует в облаке виртуальные серверы и хранилища.'], ['paas', '👩‍💻🛠️', 'Программисты получают в облаке готовую среду, чтобы разрабатывать и запускать свои программы.']];
const PM = [['plus', '📱💻', 'Файлы доступны с любого устройства, где есть Интернет'], ['plus', '👥', 'Несколько человек могут одновременно редактировать один документ'],
  ['plus', '💾', 'Автоматическое резервное копирование: файл не пропадёт, если сломается телефон'], ['plus', '📦', 'Экономит место на вашем устройстве'],
  ['minus', '📵', 'Без Интернета до файлов не добраться'], ['minus', '🕵️', 'Нет полной гарантии безопасности и конфиденциальности данных'], ['minus', '🏢', 'Вы зависите от поставщика облачных услуг']];
const ROLES = ['Читатель', 'Комментатор', 'Редактор'];
const PEOPLE = [['Айгерим', 'а'], ['Арман', ''], ['Дана', 'а'], ['Ержан', ''], ['Мадина', 'а'], ['Тимур', '']];
const NEEDS = [[0, '👀', 'должен@ только читать'], [1, '💬', 'будет оставлять замечания'], [2, '✏️', 'исправляет текст вместе с вами']];
ENT.game('cloud', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-cloud', total:8, doneLabel:'Готово', start:build});
  let ask, area, go, busy;
  function build(){
    ask = h('div', {class:'ask'}); area = h('div'); go = h('div', {class:'go'});
    g.stage.append(ask, area, go);
    const types = shuffle(Object.keys(CLOUDS)).slice(0, 3).map(k => K.pick(CSCN.filter(c => c[0] === k)));
    const pms = [K.pick(PM.filter(p => p[0] === 'plus')), K.pick(PM.filter(p => p[0] === 'minus'))];
    const plan = [[pick, ['cloud', types[0]]], [access, 0], [pick, ['cloud', types[1]]], [pm, pms[0]], [pick, ['model', K.pick(MSCN)]], [access, 1], [pick, ['cloud', types[2]]], [pm, pms[1]]];
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= plan.length) return g.finish({say:'Облака: частное, публичное, общественное, гибридное. Роли доступа: Читатель, Комментатор, Редактор. SaaS — готовая программа в браузере.'}); const [f, x] = plan[k++]; f(x, next); };
    next();
  }
  const after = (ok, okMsg, badMsg, done, wait = 1900) => {
    if (ok){ g.ok(okMsg); K.wait(wait).then(() => { busy = false; done(); }); }
    else { g.bad(badMsg); go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →')); }
  };
  function pick([mode, sc], done){
    busy = false;
    const [key, ppl, text] = sc, SET = mode === 'cloud' ? CLOUDS : MODELS;
    ask.textContent = mode === 'cloud' ? 'В какое облако отправить этих пользователей?' : 'Какая это модель облачных услуг?';
    const pplEl = h('div', {class:'ppl'}, ppl);
    const scn = h('div', {class:'scn'}, pplEl, h('p', {}, text));
    const keys = Object.keys(SET);
    const box = h('div', {class:'clouds' + (keys.length === 3 ? ' three' : '')});
    const btns = keys.map(k => h('button', {class:'cl', type:'button'}, h('span', {}, SET[k][1]), h('b', {}, SET[k][0]), h('small', {}, SET[k][2])));
    btns.forEach((b, i) => b.addEventListener('click', async () => {
      if (busy) return; busy = true; g.clock();
      btns.forEach(x => { x.disabled = true; });
      const ok = keys[i] === key;
      await K.fly(pplEl, b, g.root, {scale:.5, duration:650, arc:60});
      b.classList.add(ok ? 'ok' : 'bad');
      K.pop(b, 1.08);
      if (!ok){ btns[keys.indexOf(key)].classList.add('ok'); K.shake(b); }
      const R = SET[key];
      after(ok, `${R[0]}${mode === 'cloud' ? ' облако' : ''}: ${R[2]}.`, `Правильно: ${R[0]}${mode === 'cloud' ? ' облако' : ''} — ${R[2]}.`, done);
    }));
    box.append(...btns);
    area.replaceChildren(scn, box);
    K.appear(scn); btns.forEach((b, i) => K.appear(b, 70 * i));
    go.replaceChildren();
    g.say(mode === 'cloud' ? 'Подумайте: кто пользуется облаком — одна организация, все подряд, группа или смесь?' : 'SaaS — готовая программа, PaaS — среда для разработки, IaaS — аренда серверов.');
  }
  function access(n, done){
    busy = false;
    const who = K.sample(PEOPLE, 3), needs = shuffle(NEEDS.slice());
    const doc = n ? '📊 Таблица оценок' : '📄 Реферат по информатике';
    ask.textContent = 'Настройте доступ к документу на Google Диске';
    const rows = who.map(([name, fem], i) => {
      const [need, icon, text] = needs[i];
      const st = {role:-1};
      const seg = h('div', {class:'seg', role:'group', 'aria-label':'Роль для ' + name});
      const bs = ROLES.map((r, j) => h('button', {type:'button', onclick:() => { if (busy) return; g.clock(); st.role = j; bs.forEach((x, q) => x.classList.toggle('on', q === j)); }}, r));
      seg.append(...bs);
      const res = h('div', {class:'res'});
      const row = h('div', {class:'row'}, h('div', {class:'who'}, h('span', {}, icon), h('div', {}, h('b', {}, name), h('small', {}, text.replace('@', fem)))), seg, res);
      return {row, st, need, name, res};
    });
    area.replaceChildren(h('div', {class:'doc'}, h('div', {class:'hd'}, doc, h('span', {class:'small muted', style:'font-weight:400;margin-left:auto'}, 'Настройки доступа')), ...rows.map(r => r.row)));
    rows.forEach((r, i) => K.appear(r.row, 80 * i));
    g.say('Давайте каждому ровно столько прав, сколько нужно: не больше и не меньше.');
    go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:async e => {
      if (busy) return;
      if (rows.some(r => r.st.role < 0)){ g.say('Выберите роль для каждого.'); return; }
      busy = true; e.currentTarget.disabled = true;
      let ok = true;
      const ACT = ['👀 читает', '💬 комментирует', '✏️ редактирует'];
      for (const r of rows){
        const can = r.st.role >= r.need, exact = r.st.role === r.need;
        if (!exact) ok = false;
        r.res.textContent = can ? `${ACT[r.need]} — получилось${exact ? '' : ', но прав слишком много: хватило бы роли «' + ROLES[r.need] + '»'}` : `${ACT[r.need]} — 🔒 доступ запрещён: нужна роль «${ROLES[r.need]}»`;
        r.row.classList.add(exact ? 'good' : 'badr');
        K.appear(r.res);
        await K.wait(450);
      }
      after(ok, 'Все работают с документом и никто не получил лишних прав.', 'Читатель только смотрит, Комментатор ещё и оставляет замечания, Редактор может менять текст.', done, 2200);
    }}, 'Сохранить'));
  }
  function pm([kind, icon, text], done){
    busy = false;
    ask.textContent = 'Это плюс или минус облачных технологий?';
    const card = h('div', {class:'card'}, h('span', {}, icon), text);
    const choose = async (v, b) => {
      if (busy) return; busy = true; g.clock();
      [...bx.children].forEach(c => { c.disabled = true; });
      const ok = v === kind;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok) [...bx.children][v === 'plus' ? 1 : 0].classList.add('ok');
      const dir = kind === 'plus' ? 1 : -1;
      await K.anim(card, [{transform:'none', opacity:1}, {transform:`translateX(${dir * 60}px) rotate(${dir * 8}deg)`, opacity:.9}], {duration:400, fill:'forwards'});
      after(ok, kind === 'plus' ? 'Да, это плюс облака.' : 'Да, это минус облака.', kind === 'plus' ? 'Это плюс облачных технологий.' : 'Это минус облачных технологий.', done, 1500);
    };
    const bx = h('div', {class:'pm'}, h('button', {class:'kg-opt', type:'button', onclick:e => choose('plus', e.currentTarget)}, '👍 Плюс'), h('button', {class:'kg-opt', type:'button', onclick:e => choose('minus', e.currentTarget)}, '👎 Минус'));
    area.replaceChildren(card, bx);
    K.appear(card);
    go.replaceChildren();
    g.say('');
  }
  g.start();
}});


/* ---------- общее для игр раздела ---------- */
K.css('kg-m3-css', `
.kg-m3 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-m3 .ask code,.kg-m3 .kg-opt code,.kg-m3 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-m3 .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:12px auto 0}
.kg-m3 .kg-btns.k4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:600px}
.kg-m3 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-m3 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-m3 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-m3 .xn b{color:var(--ink)}
.kg-m3 .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:540px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-m3 .tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto 8px}
.kg-m3 .tl.t2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:400px}
.kg-m3 .tl.t4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px}
.kg-m3 .tile{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,box-shadow .2s,opacity .25s}
.kg-m3 .tile i{font-style:normal;font-size:28px;line-height:34px}
.kg-m3 .tile b{font-size:13.5px;line-height:1.25;overflow-wrap:anywhere}
.kg-m3 .tile small{font-size:12px;color:var(--mut);line-height:1.25}
.kg-m3 .tile[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-m3 .tile[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-m3 .tile.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-m3 .tile.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-m3 .tile.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-m3 .tile.miss{border-color:#16a34a;border-style:dashed}
.kg-m3 .tile.dim{opacity:.4}
.kg-m3 .tile .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m3 .tile .mk.r{background:#dc2626}
.kg-m3 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m3 .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:560px;margin:8px auto 0}
.kg-m3 .chain .st9{padding:4px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;opacity:.35;transition:opacity .3s,border-color .3s,background .3s}
.kg-m3 .chain .st9.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-m3 .chain .ar9{color:var(--mut);opacity:.35;transition:opacity .3s}
.kg-m3 .chain .ar9.on{opacity:1}
@container (max-width:520px){
  .kg-m3 .kg-btns,.kg-m3 .kg-btns.k4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m3 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-m3 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-m3 .tl.t4,.kg-m3 .tl:not(.t2):not(.m3){grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m3 .tile i{font-size:24px;line-height:30px}
  .kg-m3 .tile b{font-size:12.5px}
  .kg-m3 .tile small{font-size:11px}
  .kg-m3 .exm{font-size:14px}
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

/* ===================== 3-5 IP-почтамт: верные адреса, обрывки, маска, адрес сети, число компьютеров, номер узла ===================== */
K.css('kg-ipx-css', `
.kg-ipx .mb3{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin:0 auto 8px}
.kg-ipx .bin3{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:12px;border:2px dashed var(--line);font-weight:800;font-size:14px;background:var(--card)}
.kg-ipx .bin3 i{font-style:normal;font-size:24px;line-height:1}
.kg-ipx .bin3 em{font-style:normal;min-width:20px;border-radius:10px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;padding:0 6px;text-align:center;visibility:hidden}
.kg-ipx .bin3 em.on{visibility:visible}
.kg-ipx .tl.ev3{max-width:460px}
.kg-ipx .ev3 .tile{flex-direction:row;justify-content:flex-start;gap:8px;padding:7px 10px}
.kg-ipx .ev3 .tile i{font-size:22px;line-height:26px}
.kg-ipx .ev3 .tile b,.kg-ipx .ms3 .tile b{font:800 15px/1.25 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap}
.kg-ipx .ms3 .tile small{font:700 10.5px/1.4 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:30px;color:var(--mut)}
.kg-ipx .ms3 .tile small u{text-decoration:none;background:#dc2626;color:#fff;border-radius:3px;padding:0 1px}
.kg-ipx .ad3{display:flex;justify-content:center;flex-wrap:wrap;gap:3px;align-items:baseline;margin:6px auto;font:800 21px/1.25 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-ipx .ad3 small{font:700 13px/1 "Golos Text",sans-serif;color:var(--mut);margin-right:4px}
.kg-ipx .ad3 span{padding:1px 5px;border-radius:8px;border:2px solid transparent;transition:background .2s,border-color .2s}
.kg-ipx .ad3 span.hl{border-color:#f59e0b;background:rgba(245,158,11,.18)}
.kg-ipx .ad3 span.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-ipx .ad3 span.zr{border-color:var(--line);background:rgba(148,163,184,.14)}
.kg-ipx .ad3 i{font-style:normal;color:var(--mut)}
.kg-ipx .fr3{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:6px auto 4px;transition:gap .4s}
.kg-ipx .fr3.join{gap:0}
.kg-ipx .fc3{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 10px;border:2px solid var(--line);border-radius:10px;background:var(--card);transition:border-color .3s,padding .3s,background .3s}
.kg-ipx .fr3.join .fc3{border-color:transparent;background:transparent;padding:6px 0;border-width:0 0 2px;border-radius:0}
.kg-ipx .fc3 em{font-style:normal;font:800 12px/18px Arial,Helvetica,sans-serif;color:#fff;background:#7c3aed;border-radius:9px;padding:0 7px}
.kg-ipx .fc3 b{font:800 23px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:pre}
.kg-ipx .m32{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:6px auto}
.kg-ipx .og3{display:flex;flex-direction:column;align-items:center;gap:3px}
.kg-ipx .og3 small{font:800 13px/1.2 "JetBrains Mono",ui-monospace,monospace;color:var(--ink);min-height:16px}
.kg-ipx .br3{display:flex;gap:2px}
.kg-ipx .br3 span{width:15px;height:22px;display:grid;place-items:center;border-radius:4px;font:800 12px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:rgba(148,163,184,.16);color:var(--mut);transition:background .2s,color .2s,box-shadow .2s,opacity .2s}
.kg-ipx .br3 span.b1{background:#7c3aed;color:#fff}
.kg-ipx .br3 span.z0{background:rgba(245,158,11,.3);color:#b45309}
.kg-ipx .br3 span.hb{box-shadow:0 0 0 2px #f59e0b}
.kg-ipx .br3 span.dm{opacity:.35}
.kg-ipx .an3{display:grid;grid-template-columns:auto auto;gap:6px 10px;align-items:center;justify-content:center;margin:8px auto}
.kg-ipx .an3 .lb3{font:800 14px/1.2 "Golos Text",sans-serif;text-align:right;white-space:nowrap}
.kg-ipx .an3 .lb3 b{font-family:"JetBrains Mono",ui-monospace,monospace;color:#7c3aed}
.kg-ipx .an3 .br3 span{width:22px;height:26px;font-size:14px}
.kg-ipx .an3 .ln3{grid-column:1/-1;height:2px;background:var(--ink);opacity:.45}
.kg-ipx .fm3{text-align:center;font:800 18px/1.4 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;margin:6px auto;min-height:25px}
.kg-ipx .fm3 b{color:#7c3aed}
.kg-ipx .pc3{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;max-width:380px;margin:4px auto;font-size:16px;line-height:1.1}
.kg-ipx .by3{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:420px;margin:6px auto}
.kg-ipx .by3 span{padding:4px 6px;border-radius:6px;background:#7c3aed;color:#fff;font:800 11px/1 Arial,Helvetica,sans-serif;white-space:nowrap}
.kg-ipx .sv3{display:grid;grid-template-columns:auto auto;gap:6px 10px;justify-content:center;align-items:center;margin:6px auto;font-size:15px}
.kg-ipx .sv3 b{font:800 16px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;padding:2px 6px;border-radius:7px;transition:background .3s}
.kg-ipx .sv3 b.ch{background:rgba(245,158,11,.25)}
@container (max-width:520px){
  .kg-ipx .tl.ev3{grid-template-columns:minmax(0,1fr);max-width:300px}
  .kg-ipx .ev3 .tile b{font-size:14px}
  .kg-ipx .ms3 .tile b{font-size:11.5px}
  .kg-ipx .ms3 .tile small{font-size:9.5px}
  .kg-ipx .ad3{font-size:16px;gap:1px}
  .kg-ipx .ad3 span{padding:1px 2px}
  .kg-ipx .ad3 small{font-size:11px;margin-right:3px}
  .kg-ipx .fc3 b{font-size:19px}
  .kg-ipx .fc3{padding:5px 8px}
  .kg-ipx .m32{gap:6px}
  .kg-ipx .br3{gap:1px}
  .kg-ipx .br3 span{width:12px;height:19px;font-size:10px}
  .kg-ipx .an3{gap:5px 6px}
  .kg-ipx .an3 .lb3{font-size:12.5px}
  .kg-ipx .an3 .br3 span{width:17px;height:24px;font-size:13px}
  .kg-ipx .bin3{font-size:12.5px;padding:5px 8px}
  .kg-ipx .fm3{font-size:16px}
  .kg-ipx .sv3{font-size:13.5px}
  .kg-ipx .sv3 b{font-size:14px}
}
`);
const b8 = x => x.toString(2).padStart(8, '0');
const msk3 = n => [0, 1, 2, 3].map(i => 256 - (1 << (8 - Math.max(0, Math.min(8, n - 8 * i)))));
const contig3 = m => /^1*0*$/.test(m.map(b8).join(''));
const okIP3 = s => { const p = s.split('.'); return p.length === 4 && p.every(x => /^(0|[1-9]\d{0,2})$/.test(x) && +x <= 255); };
const r3 = (a = 0, b = 255) => K.rint(a, b);
const ipRand3 = () => K.pick([() => [192, 168, r3(), r3(1, 254)], () => [10, r3(), r3(), r3(1, 254)], () => [r3(11, 223), r3(), r3(), r3(1, 254)], () => [172, r3(16, 31), r3(), r3(1, 254)]])();
const PERM4 = (() => { const out = [], go = (a, cur) => { if (!a.length){ out.push(cur); return; } a.forEach((x, i) => go(a.filter((_, j) => j !== i), [...cur, x])); }; go([0, 1, 2, 3], []); return out; })();
function badIP3(kind){
  const a = ipRand3();
  if (kind === 'big'){ const i = r3(1, 3), v = r3(256, 399); a[i] = v; return {s:a.join('.'), why:`${v} > 255`}; }
  if (kind === 'three') return {s:a.slice(0, 3).join('.'), why:'3 числа'};
  if (kind === 'five') return {s:[...a, r3(1, 99)].join('.'), why:'5 чисел'};
  if (kind === 'letter'){ const i = r3(1, 3); a[i] = r3(1, 9) + K.pick(['a', 'b', 'c', 'f']); return {s:a.join('.'), why:'буква'}; }
  return {s:a.slice(0, 2).join('.') + ',' + a.slice(2).join('.'), why:'запятая'};
}
/* 32 бита маски: 4 группы по 8; hidden — сначала пустые клетки */
function m32v(oct, hidden){
  const groups = oct.map(o => h('div', {class:'og3'},
    h('div', {class:'br3'}, ...b8(o).split('').map(c => h('span', {class:hidden || c === '0' ? '' : 'b1'}, hidden ? '·' : c))),
    h('small', {}, hidden ? '' : String(o))));
  const cells = groups.flatMap(gr => [...gr.firstChild.children]);
  return {el:h('div', {class:'m32'}, ...groups), cells, groups,
    async fill(n, ms = 28){
      for (let i = 0; i < 32; i++){ const c = cells[i]; c.textContent = i < n ? '1' : '0'; c.className = i < n ? 'b1' : ''; if (i % 8 === 7) K.pop(groups[i >> 3].firstChild, 1.06); await K.wait(ms); }
      for (const [i, gr] of groups.entries()){ countTo(gr.lastChild, 0, oct[i], 380, String); await K.wait(140); }
      await K.wait(260);
    }};
}
/* строка битов с подписью для поразрядного И */
const anRow3 = (lab, v, hidden) => [h('div', {class:'lb3', html:lab}), h('div', {class:'br3'}, ...b8(v).split('').map(c => h('span', {class:hidden || c === '0' ? '' : 'b1'}, hidden ? '·' : c)))];
const setBit3 = (cell, c) => { cell.textContent = c; cell.className = c === '1' ? 'b1' : ''; };
const adr3 = (lab, oct, hl = -1) => h('div', {class:'ad3'}, lab ? h('small', {}, lab) : '', ...oct.flatMap((x, i) => [i ? h('i', {}, '.') : '', h('span', {class:i === hl ? 'hl' : ''}, String(x))]).filter(Boolean));
const FACT3 = [
  {q:'Сколько бит занимает IPv4-адрес?', a:'32', o:['128', '8', '64'], show:'v4', e:'IPv4: 4 числа по 1 байту (8 бит) — всего <b>4 байта = 32 бита</b>.'},
  {q:'Сколько байт занимает IPv4-адрес?', a:'4', o:['8', '32', '16'], show:'v4', e:'Каждое из 4 чисел — 1 байт, поэтому IPv4-адрес занимает <b>4 байта</b> (32 бита).'},
  {q:'Сколько бит занимает IPv6-адрес?', a:'128', o:['32', '64', '16'], show:'v6', e:'IPv6 — <b>128 бит = 16 байт</b>: в 4 раза длиннее IPv4.'},
  {q:'Сколько байт занимает IPv6-адрес?', a:'16', o:['4', '8', '128'], show:'v6', e:'IPv6 — 128 бит, а 128 : 8 = <b>16 байт</b>.'},
  {q:'Какое наибольшее число может стоять в одной части (октете) IPv4-адреса?', a:'255', o:['256', '999', '128'], show:'max', e:'Октет — 8 бит. Наибольшее число — восемь единиц: 11111111<sub>2</sub> = <b>255</b>. Поэтому 256 уже нельзя.'},
  {q:'Какой IP-адрес нужен серверу сайта, чтобы его всегда можно было найти?', a:'статический', o:['динамический', 'внутренний', 'широковещательный'], show:'static', e:'<b>Статический</b> адрес не меняется — он нужен серверам. Динамический провайдер выдаёт заново при каждом подключении.'},
  {q:'Какой из адресов записан в формате IPv6?', a:'2001:db8::7334', o:['192.168.1.1', '255.255.0.0', '10.0.0.256'], show:'v6f', e:'IPv6 пишут в шестнадцатеричной системе: <b>8 групп по 16 бит</b> через двоеточие, нули можно сокращать «::».'},
];

ENT.game('ipgame', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m3 kg-ipx', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['valid', 'restore', 'mask', 'maskok', 'net', 'hosts', 'hostnum', g.round % 2 ? 'kind' : 'facts'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({valid, restore, mask, maskok, net, hosts, hostnum, kind:privK, facts})[kind](next); },
      () => g.finish({say:'IP-адрес — 4 числа от 0 до 255. Адрес сети = IP ∧ маска. Компьютеров в сети 2<sup>n</sup> − 2, где n — число нулей в маске. Номер компьютера — биты IP под нулями маски.'}));
  }
  /* ---------- правильные адреса ---------- */
  function valid(done){
    const nOk = K.rint(2, 3), list = shuffle([
      ...Array.from({length:nOk}, () => ({s:ipRand3().join('.'), ok:true})),
      ...shuffle(['big', 'big', 'three', 'five', 'letter', 'comma']).slice(0, 6 - nOk).map(badIP3)]);
    F.ask.innerHTML = 'На почтамт пришли конверты. Отметьте те, где записан <b>правильный IPv4-адрес</b>.';
    const bin = h('div', {class:'bin3'}, h('i', {}, '📮'), 'Маршрутизатор', h('em', {}, '0'));
    const T = list.map(x => h('div', {class:'tile'}, h('i', {}, '✉️'), h('b', {}, x.s)));
    F.scene.append(h('div', {class:'mb3'}, bin), h('div', {class:'tl t2 ev3'}, ...T));
    multiPick(g, st, F, T, T.filter((t, i) => list[i].ok), async ok => {
      let n = 0; const em = bin.lastChild;
      for (const [i, t] of T.entries()){
        const x = list[i];
        if (x.ok){ await chipFly(g.root, t, bin, '✉ ' + x.s, {ms:480}); em.textContent = ++n; em.classList.add('on'); }
        else { t.append(h('span', {class:'mk r'}, x.why)); K.shake(t); await K.wait(260); }
      }
      F.note.innerHTML = 'IPv4-адрес — это <b>4 числа от 0 до 255</b>, разделённые точками. Число больше 255, три или пять чисел, буквы и запятые — ошибка.';
      K.after(g, st, ok, 'Верно!', 'Все правильные адреса отмечены зелёным.', done, 2600);
    });
    g.say('Ровно 4 числа через точку, каждое от 0 до 255.');
  }
  /* ---------- обрывки адреса ---------- */
  function restore(done){
    let ip = '203.123.133.64', fr = ['20', '3.12', '3.133', '.64'];
    for (let t = 0; t < 400; t++){
      const s = ipRand3().join('.'), cuts = new Set();
      while (cuts.size < 3) cuts.add(r3(1, s.length - 1));
      const cs = [...cuts].sort((a, b) => a - b), f = [s.slice(0, cs[0]), s.slice(cs[0], cs[1]), s.slice(cs[1], cs[2]), s.slice(cs[2])];
      if (f.some(x => x === '.' || x.length > 5)) continue;
      if (PERM4.filter(p => okIP3(p.map(i => f[i]).join(''))).length === 1){ ip = s; fr = f; break; }
    }
    const L = 'АБВГ', sh = shuffle([0, 1, 2, 3]), cards = sh.map((fi, j) => ({fi, l:L[j], s:fr[fi]}));
    const right = [0, 1, 2, 3].map(fi => cards.find(c => c.fi === fi).l).join('');
    const opts = shuffle([right, ...K.sample(PERM4.map(p => p.map(j => L[j]).join('')).filter(x => x !== right), 3)]);
    F.ask.innerHTML = 'Конверт порвался, и IP-адрес рассыпался на кусочки. В каком порядке их сложить?';
    const els = cards.map(c => h('div', {class:'fc3'}, h('em', {}, c.l), h('b', {}, c.s)));
    const row = h('div', {class:'fr3'}, ...els), res = h('div', {class:'ad3'});
    F.scene.append(row, res);
    const box = choose(g, st, opts, right, async ok => {
      const ord = [0, 1, 2, 3].map(fi => els[cards.findIndex(c => c.fi === fi)]);
      flip(els, () => row.append(...ord), 450);
      await K.wait(650);
      ord.forEach(e => { e.firstChild.style.cssText = 'visibility:hidden;width:0;padding:0'; });
      row.classList.add('join');
      await K.wait(550);
      ip.split('.').forEach((p, i) => { if (i) res.append(h('i', {}, '.')); res.append(h('span', {}, p)); });
      for (const sp of res.querySelectorAll('span')){ sp.classList.add('ok'); K.pop(sp, 1.2); await K.wait(200); }
      F.note.innerHTML = `Порядок <b>${right}</b> даёт ${ip}: ровно 4 числа, каждое от 0 до 255, без лишних нулей впереди. Другие порядки дают число больше 255 или не 4 числа.`;
      K.after(g, st, ok, 'Верно!', `Правильный порядок: ${right}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Кусочек с точкой в начале не может стоять первым, а с точкой в конце — последним.');
  }
  /* ---------- маска /n ---------- */
  function mask(done){
    const n = K.pick([18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30]), m = msk3(n), ms = m.join('.'), k = n >> 3, toDot = Math.random() < .5;
    let right, opts;
    if (toDot){
      F.ask.innerHTML = `Маска записана как <b>/${n}</b>. Как она выглядит в обычной записи?`;
      right = ms; opts = fill4(ms, shuffle([n - 1, n + 1, n + 2, n - 2, n + 8, n - 8].filter(x => x >= 9 && x <= 30 && x % 8)).map(x => msk3(x).join('.')));
    } else {
      F.ask.innerHTML = `Сколько единиц в маске <b>${ms}</b>?`;
      right = String(n); opts = fill4(n, [32 - n, n + 1, n - 1, n + 8].filter(x => x !== n));
    }
    const M = m32v(m, true);
    F.scene.append(M.el);
    const box = choose(g, st, opts, right, async ok => {
      await M.fill(n);
      F.note.innerHTML = `/${n} — это ${n} ${K.plural(n, ['единица', 'единицы', 'единиц'])} подряд, потом ${32 - n} ${K.plural(32 - n, ['ноль', 'нуля', 'нулей'])}. Каждые 8 бит — одно число: 11111111 = 255, ${b8(m[k])} = ${m[k]}, 00000000 = 0.`;
      K.after(g, st, ok, 'Верно!', toDot ? `/${n} = ${ms}.` : `В маске ${n} ${K.plural(n, ['единица', 'единицы', 'единиц'])}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Маска — 32 бита: сначала только единицы, потом только нули.');
  }
  /* ---------- какая маска допустима ---------- */
  function maskok(done){
    const n = K.pick([18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29]), good = msk3(n), k = n >> 3;
    const A = good.slice(); A[k] = K.pick([250, 253, 246, 239, 191, 127, 160, 200, 225, 244, 236, 249]);
    const B = k < 3 ? Object.assign(good.slice(), {[k + 1]:K.pick([1, 3, 15, 128, 255])}) : [255, 255, 0, good[3]];
    const C = good.slice(); C[k - 1] = K.pick([254, 252, 127]);
    const list = shuffle([good, A, B, C]);
    F.ask.innerHTML = 'Какая из масок <b>допустима</b>? Нажмите на неё.';
    const T = list.map(m => h('div', {class:'tile'}, h('b', {}, m.join('.')), h('small', {}, '')));
    F.scene.append(h('div', {class:'tl t2 ms3'}, ...T));
    const win = T[list.indexOf(good)];
    tapPick(g, st, T, win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      for (const [i, t] of T.entries()){
        const s = list[i].map(b8).join(''), z = s.indexOf('0'), bad = z >= 0 ? s.indexOf('1', z) : -1;
        let out = '';
        for (let j = 0; j < 32; j++){ out += j === 16 ? '<br>' : j && j % 8 === 0 ? '.' : ''; out += j === bad ? `<u>${s[j]}</u>` : s[j]; }
        t.lastChild.innerHTML = out; K.appear(t.lastChild);
        await K.wait(380);
      }
      F.note.innerHTML = 'В допустимой маске сначала идут <b>только единицы</b>, потом <b>только нули</b>. Единица после нуля (красная) — ошибка.';
      K.after(g, st, ok, 'Верно!', `Допустима маска ${good.join('.')}.`, done, 2800);
    });
    g.say('Переведите числа маски в двоичную систему.');
  }
  /* ---------- адрес сети: поразрядное И ---------- */
  function net(done){
    const n = K.pick([18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29]), m = msk3(n), k = n >> 3, ip = ipRand3();
    for (let t = 0; t < 30 && (ip[k] & m[k]) === ip[k]; t++) ip[k] = r3(1, 254);
    const nt = ip.map((x, i) => x & m[i]), right = nt.join('.');
    const w = [
      ip.map((x, i) => i <= k ? x : 0), ip.map((x, i) => i < k ? x : i === k ? m[k] : 0),
      ip.map((x, i) => i < k ? x : i === k ? x | m[k] : 0), ip.map((x, i) => i <= k ? x & m[i] : 255)].map(a => a.join('.'));
    const opts = fill4(right, w.filter(x => x !== right), () => ip.map((x, i) => i < k ? x : i === k ? (nt[k] + (256 - m[k]) * K.pick([1, 2, -1])) & 255 : 0).join('.'));
    F.ask.innerHTML = 'Какой адрес у сети, в которой находится этот компьютер?';
    const a1 = adr3('IP', ip, k), a2 = adr3('маска', m, k);
    const [l1, r1] = anRow3(`IP: <b>${ip[k]}</b>`, ip[k]), [l2, r2] = anRow3(`маска: <b>${m[k]}</b>`, m[k]), [l3, r3b] = anRow3('И: <b>?</b>', 0, true);
    const pan = h('div', {class:'an3'}, l1, r1, l2, r2, h('div', {class:'ln3'}), l3, r3b), res = h('div', {class:'ad3'});
    F.scene.append(a1, a2, pan, res);
    const box = choose(g, st, opts, right, async ok => {
      const c1 = [...r1.children], c2 = [...r2.children], c3 = [...r3b.children];
      for (let j = 0; j < 8; j++){
        c1[j].classList.add('hb'); c2[j].classList.add('hb');
        setBit3(c3[j], c1[j].textContent === '1' && c2[j].textContent === '1' ? '1' : '0'); K.pop(c3[j], 1.3);
        await K.wait(170);
        c1[j].classList.remove('hb'); c2[j].classList.remove('hb');
      }
      l3.innerHTML = 'И: <b>0</b>'; await countTo(l3.querySelector('b'), 0, nt[k], 500, String);
      res.append(h('small', {}, 'сеть'));
      for (let i = 0; i < 4; i++){
        if (i) res.append(h('i', {}, '.'));
        const sp = h('span', {class:i < k ? 'ok' : i === k ? 'hl' : 'zr'}, String(nt[i])); res.append(sp); K.pop(sp, 1.2);
        await K.wait(230);
      }
      F.note.innerHTML = `Где в маске 255 — число из IP переписываем, где 0 — пишем 0. В остальной части считаем поразрядное И: ${ip[k]} ∧ ${m[k]} = ${nt[k]} (1 только там, где 1 и сверху, и снизу).`;
      K.after(g, st, ok, 'Верно!', `Адрес сети: ${right}.`, done, 2900);
    });
    F.area.append(box);
    g.say('Адрес сети = IP ∧ маска (поразрядное И).');
  }
  /* ---------- сколько компьютеров ---------- */
  function hosts(done){
    const n = K.pick([22, 23, 25, 26, 27, 28, 29, 30]), z = 32 - n, m = msk3(n), all = g.round % 2 === 0, right = all ? 2 ** z : 2 ** z - 2;
    F.ask.innerHTML = all ? `Маска сети <b>${m.join('.')}</b>. Сколько всего адресов в такой сети (вместе с адресом сети и широковещательным)?`
      : `Маска сети <b>${m.join('.')}</b>. Сколько компьютеров можно подключить к такой сети?`;
    const opts = fill4(right, all ? [2 ** z - 2, 2 ** (z + 1), 2 ** (z - 1), z] : [2 ** z, 2 ** (z + 1) - 2, 2 ** (z - 1) - 2, 2 ** z - 1]);
    const M = m32v(m, true), fm = h('div', {class:'fm3'}), pcs = h('div', {class:'pc3'});
    F.scene.append(M.el, fm, pcs);
    const box = choose(g, st, opts, String(right), async ok => {
      await M.fill(n, 16);
      fm.innerHTML = 'нулей: <b>0</b>'; const b = fm.querySelector('b');
      for (const [i, c] of M.cells.slice(n).entries()){ c.classList.add('z0'); b.textContent = i + 1; await K.wait(z > 8 ? 30 : 80); }
      await K.wait(250);
      fm.innerHTML = all ? `2<sup>${z}</sup> = <b>0</b>` : `2<sup>${z}</sup> − 2 = <b>0</b>`;
      await countTo(fm.querySelector('b'), 0, right, 800);
      if (right <= 64) for (let i = 0; i < right; i++){ pcs.append(h('span', {}, '💻')); if (i % 3 === 2) await K.wait(25); }
      F.note.innerHTML = `В маске ${z} ${K.plural(z, ['ноль', 'нуля', 'нулей'])} — столько бит отдано под номер компьютера. Адресов 2<sup>${z}</sup> = ${2 ** z}, из них два заняты: адрес сети (все нули) и широковещательный (все единицы). Компьютеров: 2<sup>${z}</sup> − 2 = ${2 ** z - 2}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2900);
    });
    F.area.append(box);
    g.say(all ? 'Адресов 2<sup>n</sup>, где n — число нулей в маске.' : 'Компьютеров 2<sup>n</sup> − 2, где n — число нулей в маске.');
  }
  /* ---------- номер компьютера ---------- */
  function hostnum(done){
    const mm = K.pick([192, 224, 240, 248, 252]), zb = b8(mm).replace(/1/g, '').length, wild = 255 - mm;
    let d = 151, right = d & wild;
    for (let t = 0; t < 60; t++){ d = r3(1, 254); right = d & wild; if (right > 0 && right < wild) break; }
    const ip = [192, 168, r3(), d], m = [255, 255, 255, mm];
    F.ask.innerHTML = `IP-адрес компьютера <b>${ip.join('.')}</b>, маска <b>${m.join('.')}</b>. Какой номер у компьютера в этой сети?`;
    const opts = fill4(right, [d, d & mm, wild, 2 ** zb - 2].filter(x => x !== right));
    const [l1, r1] = anRow3(`IP: <b>${d}</b>`, d), [l2, r2] = anRow3(`маска: <b>${mm}</b>`, mm), [l3, r3b] = anRow3('номер: <b>?</b>', 0, true);
    F.scene.append(h('div', {class:'an3'}, l1, r1, l2, r2, h('div', {class:'ln3'}), l3, r3b));
    const box = choose(g, st, opts, String(right), async ok => {
      const c1 = [...r1.children], c2 = [...r2.children], c3 = [...r3b.children], cut = 8 - zb;
      for (let j = cut; j < 8; j++){ c2[j].classList.add('z0'); c1[j].classList.add('hb'); await K.wait(110); }
      for (let j = 0; j < cut; j++){ c1[j].classList.add('dm'); setBit3(c3[j], '0'); c3[j].classList.add('dm'); }
      await K.wait(250);
      for (let j = cut; j < 8; j++){ setBit3(c3[j], c1[j].textContent); c3[j].classList.add('hb'); K.pop(c3[j], 1.3); await K.wait(170); }
      l3.innerHTML = 'номер: <b>0</b>'; await countTo(l3.querySelector('b'), 0, right, 500, String);
      F.note.innerHTML = `Маска ${mm} = ${b8(mm)}: последние ${zb} бит — номер компьютера. Берём последние ${zb} бит числа ${d} = ${b8(d)}: ${b8(d).slice(cut)}<sub>2</sub> = <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `Номер компьютера: ${right}.`, done, 2900);
    });
    F.area.append(box);
    g.say('Номер — это биты IP под нулями маски.');
  }
  /* ---------- внутренние и внешние ---------- */
  function privK(done){
    const priv = shuffle([() => `10.${r3()}.${r3()}.${r3(1, 254)}`, () => `172.${r3(16, 31)}.${r3()}.${r3(1, 254)}`, () => `192.168.${r3()}.${r3(1, 254)}`]).slice(0, K.rint(2, 3)).map(f => ({s:f(), p:true}));
    const pub = shuffle([() => `172.${K.pick([12, 15, 32, 40])}.${r3()}.${r3(1, 254)}`, () => `192.169.${r3()}.${r3(1, 254)}`, () => `${K.pick([8, 11, 46, 77, 93])}.${r3()}.${r3()}.${r3(1, 254)}`, () => `${K.pick([87, 95, 185, 213])}.${r3()}.${r3()}.${r3(1, 254)}`]).slice(0, 6 - priv.length).map(f => ({s:f(), p:false}));
    const list = shuffle([...priv, ...pub]);
    F.ask.innerHTML = 'Какие адреса <b>внутренние</b> (частные, «серые»)? Отметьте их.';
    const home = h('div', {class:'bin3'}, h('i', {}, '🏠'), 'Локальная сеть', h('em', {}, '0')), web = h('div', {class:'bin3'}, h('i', {}, '🌍'), 'Интернет', h('em', {}, '0'));
    const T = list.map(x => h('div', {class:'tile'}, h('i', {}, '✉️'), h('b', {}, x.s)));
    F.scene.append(h('div', {class:'mb3'}, home, web), h('div', {class:'tl t2 ev3'}, ...T));
    multiPick(g, st, F, T, T.filter((t, i) => list[i].p), async ok => {
      const cnt = {h:0, w:0};
      for (const [i, t] of T.entries()){
        const p = list[i].p, to = p ? home : web;
        await chipFly(g.root, t, to, (p ? '🏠 ' : '🌍 ') + list[i].s, {ms:460, color:p ? '#0f766e' : '#2563eb'});
        to.lastChild.textContent = p ? ++cnt.h : ++cnt.w; to.lastChild.classList.add('on');
      }
      F.note.innerHTML = 'Внутренние адреса: <b>10.x.x.x</b>, <b>172.16.x.x – 172.31.x.x</b>, <b>192.168.x.x</b>. Остальные — внешние («белые»): под ними компьютер виден в Интернете.';
      K.after(g, st, ok, 'Верно!', 'Внутренние адреса отмечены зелёным.', done, 2800);
    });
    g.say('Запомните три диапазона: 10.…, 172.16–31.…, 192.168.…');
  }
  /* ---------- факты об адресах ---------- */
  function facts(done){
    const f = K.pick(FACT3), sc = h('div');
    F.ask.innerHTML = f.q;
    F.scene.append(sc);
    const box = choose(g, st, shuffle([f.a, ...f.o]), f.a, async ok => {
      if (f.show === 'v4' || f.show === 'v6'){
        const nB = f.show === 'v4' ? 4 : 16, by = h('div', {class:'by3'}), fm = h('div', {class:'fm3'}, `${nB} байт × 8 = `, h('b', {}, '0'), ' бит');
        sc.append(by, fm);
        for (let i = 0; i < nB; i++){ const s = h('span', {}, '8 бит'); by.append(s); K.pop(s, 1.2); await K.wait(nB > 4 ? 60 : 200); }
        await countTo(fm.querySelector('b'), 0, nB * 8, 600);
      } else if (f.show === 'max'){
        const [l, r] = anRow3('октет: <b>0</b>', 0, true); sc.append(h('div', {class:'an3'}, l, r));
        const cells = [...r.children];
        for (const [j, c] of cells.entries()){ setBit3(c, '1'); K.pop(c, 1.3); l.querySelector('b').textContent = 256 - (1 << (7 - j)); await K.wait(150); }
      } else if (f.show === 'static'){
        const lap = h('b', {}, '192.168.1.17');
        sc.append(h('div', {class:'sv3'}, h('span', {}, '🖥️ Сервер сайта'), h('b', {}, '93.184.216.34'), h('span', {}, '💻 Ноутбук'), lap));
        for (const s of ['192.168.1.42', '192.168.1.5', '192.168.1.230']){ await K.wait(450); lap.textContent = s; lap.classList.add('ch'); K.pop(lap, 1.15); await K.wait(200); lap.classList.remove('ch'); }
      } else {
        const by = h('div', {class:'by3'}); sc.append(h('div', {class:'fm3'}, '2001:0db8:0000:…:7334'), by);
        for (const s of ['2001', '0db8', '0000', '0000', '0000', '0000', '0000', '7334']){ const x = h('span', {}, s); by.append(x); K.pop(x, 1.2); await K.wait(140); }
      }
      F.note.innerHTML = f.e;
      K.after(g, st, ok, 'Верно!', `Правильный ответ: ${f.a}.`, done, 2700);
    });
    F.area.append(box);
    g.say('IPv4 — 32 бита, IPv6 — 128 бит.');
  }
  g.start();
}});

})();
