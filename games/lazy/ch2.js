/* Раздел 2: игры «Весы информации» (2-1), «Упаковщик данных» (2-2), «Редакция новостей» (2-3), «Машина перевода» (2-4),
   «Телеграф» (2-5), «Круги Эйлера» (2-6), «Детектор истины» (2-7), «Вентили» (2-8), «Схемы» (2-9).
   Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;
const nf = n => n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');

/* ===================== 2-1 Весы информации ===================== */
K.css('kg-units-css', `
.kg-units .scale{position:relative;max-width:520px;margin:0 auto}
.kg-units svg.sc{display:block;width:100%;height:auto;overflow:visible}
.kg-units .beam{fill:#64748b}
.kg-units .post{fill:#94a3b8}
.kg-units .base{fill:#475569}
.kg-units .rope{stroke:#94a3b8;stroke-width:2}
.kg-units .pan{fill:#cbd5e1;stroke:#64748b;stroke-width:2}
.kg-units .wt rect{stroke-width:2.5}
.kg-units .wt text{font-family:"Golos Text",sans-serif;font-weight:800;font-size:17px;fill:#fff}
.kg-units .wt.l rect{fill:#2563eb;stroke:#1e40af}
.kg-units .wt.r rect{fill:#db2777;stroke:#9d174d}
.kg-units .wt.q rect{fill:#94a3b8;stroke:#64748b;stroke-dasharray:6 4}
.kg-units .pin{fill:#f59e0b;transition:opacity .3s}
.kg-units .glow{fill:none;stroke:#22c55e;stroke-width:5;opacity:0;transition:opacity .3s}
.kg-units .glow.on{opacity:.8}
[data-theme=dark] .kg-units .pan{fill:#475569;stroke:#94a3b8}
.kg-units .conv{text-align:center;font-size:14px;color:var(--mut);min-height:22px;margin:2px 0 10px;font-variant-numeric:tabular-nums}
.kg-units .conv b{color:var(--ink)}
.kg-units .ans{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:560px;margin:0 auto}
.kg-units .ans.four{grid-template-columns:repeat(2,minmax(0,1fr))}
.kg-units .ans .kg-opt{font-size:15px;padding:12px 8px}
.kg-units .ans sup,.kg-units .conv sup{font-size:.7em}
.kg-units .next{display:flex;justify-content:center;margin-top:10px;min-height:44px}
@container (max-width:480px){.kg-units .ans .kg-opt{font-size:13.5px;padding:10px 6px}}
`);
const UNITS = [{n:'бит', b:1}, {n:'байт', b:8}, {n:'Кбайт', b:8 * 1024}, {n:'Мбайт', b:8 * 1024 ** 2}, {n:'Гбайт', b:8 * 1024 ** 3}];
const qty = (v, u, pow) => ({bits:v * UNITS[u].b, u, v, pow, html:pow != null ? `2<sup>${pow}</sup> ${UNITS[u].n}` : `${nf(v)} ${UNITS[u].n}`, svg:pow != null ? [`2`, String(pow), ` ${UNITS[u].n}`] : [`${nf(v)} ${UNITS[u].n}`]});
const log2 = n => { let k = 0; while (n > 1 && n % 2 === 0){ n /= 2; k++; } return n === 1 ? k : null; };
function pair(){
  const kind = K.pick(['eq', 'eq', 'trap', 'bitbyte', 'pow', 'diff']);
  for (;;){
    const i = K.rint(1, 4), N = K.pick([1, 1, 2, 3, 4, 8, 16, 32, 64, 512]);
    const j = Math.max(0, i - K.rint(1, 2));
    const A = qty(N, i);
    if (kind === 'eq' || kind === 'pow'){
      const M = N * UNITS[i].b / UNITS[j].b;
      if (M > 1e8) continue;
      const p = log2(M);
      const B = kind === 'pow' && p != null && p > 3 ? qty(M, j, p) : qty(M, j);
      if (kind === 'pow' && B.pow == null) continue;
      return [A, B];
    }
    if (kind === 'trap'){
      if (i < 2 || j < 1) continue;
      const M = N * 1000 ** (i - j);
      if (M > 1e8) continue;
      return [A, qty(M, j)];
    }
    if (kind === 'bitbyte'){
      const by = K.rint(2, 9), bits = by * 8 + K.pick([-4, -2, 2, 4]);
      return [qty(by, 1), qty(bits, 0)];
    }
    // diff: соседние единицы, но число отличается
    const M = N * UNITS[i].b / UNITS[j].b * K.pick([2, 0.5]);
    if (M > 1e8 || M < 1 || M % 1) continue;
    return [A, qty(M, j)];
  }
}
/* разложение в общих единицах: "3 Кбайт = 3 · 1024 · 8 = 24 576 бит" */
function explain(q, to){
  if (q.u === to) return q.pow != null ? `${q.html} = <b>${nf(q.v)} ${UNITS[to].n}</b>` : q.html;
  const f = [];
  for (let k = q.u; k > to; k--) f.push(k === 1 ? '8' : '1024');
  const v = q.bits / UNITS[to].b;
  return `${q.html} = ${q.pow != null ? '2<sup>' + q.pow + '</sup>' : nf(q.v)} · ${f.join(' · ')} = <b>${nf(v)} ${UNITS[to].n}</b>`;
}
ENT.game('units', {mount(el, ctx){
  const N = 10;
  let svg, beam, pans, glows, pin, conv, ans, nextBox, angle = 0, busy;
  const g = K.game(el, ctx, {cls:'kg-units', total:N, doneLabel:'Взвешено', start:build});
  const W = 360, PX = 180, PY = 64, ARM = 130;
  function build(){
    busy = false; angle = 0;
    const S = K.s;
    svg = S('svg', {class:'sc', viewBox:`0 26 ${W} 210`, 'aria-hidden':'true'});
    svg.append(S('path', {class:'base', d:`M${PX - 52} 228 Q${PX - 52} 212 ${PX - 36} 212 H${PX + 36} Q${PX + 52} 212 ${PX + 52} 228 Z`}),
      S('rect', {class:'post', x:PX - 6, y:PY, width:12, height:150, rx:4}));
    beam = S('g', {});
    beam.append(S('rect', {class:'beam', x:PX - ARM - 6, y:PY - 5, width:2 * ARM + 12, height:10, rx:5}), S('circle', {class:'beam', cx:PX, cy:PY, r:11}), S('circle', {cx:PX, cy:PY, r:4, fill:'#e2e8f0'}));
    pin = S('rect', {class:'pin', x:PX - 4, y:PY + 10, width:8, height:22, rx:3});
    svg.append(beam, pin);
    pans = [0, 1].map(side => {
      const gr = S('g', {});
      gr.append(S('path', {class:'rope', d:'M0 0 L-34 60 M0 0 L34 60', fill:'none'}),
        S('path', {class:'pan', d:'M-50 60 Q0 84 50 60 Z'}));
      const glow = S('path', {class:'glow', d:'M-54 58 Q0 90 54 58'});
      gr.append(glow);
      const wt = S('g', {class:'wt ' + (side ? 'r' : 'l')});
      wt.append(S('rect', {x:-58, y:20, width:116, height:38, rx:10}), S('text', {x:0, y:45, 'text-anchor':'middle'}));
      gr.append(wt);
      gr._wt = wt; gr._glow = glow;
      svg.append(gr);
      return gr;
    });
    glows = pans.map(p => p._glow);
    conv = h('div', {class:'conv'});
    ans = h('div', {class:'ans'});
    nextBox = h('div', {class:'next'});
    g.stage.append(h('div', {class:'scale'}, svg), conv, ans, nextBox);
    place(0);
    const tasks = shuffle([...Array(6)].map(() => 'cmp').concat([...Array(4)].map(() => 'bal')));
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= N) return g.finish({say:'1 байт = 8 бит, 1 Кбайт = 1024 байт = 2<sup>13</sup> бит, 1 Мбайт = 1024 Кбайт. Из большей единицы в меньшую — умножаем.'}); (tasks[k++] === 'cmp' ? compare : balance)(next); };
    next();
  }
  function setWeight(i, q, cls){
    const wt = pans[i]._wt, t = wt.querySelector('text');
    wt.setAttribute('class', 'wt ' + (cls || (i ? 'r' : 'l')));
    t.textContent = '';
    if (!q){ t.textContent = '?'; }
    else if (q.pow != null){
      t.append(K.s('tspan', {text:'2'}), K.s('tspan', {dy:-8, 'font-size':12, text:String(q.pow)}), K.s('tspan', {dy:8, text:' ' + UNITS[q.u].n}));
    } else t.textContent = q.svg[0];
    const len = t.textContent.length;
    const w = Math.max(70, Math.min(150, len * 10 + 26));
    wt.querySelector('rect').setAttribute('x', -w / 2); wt.querySelector('rect').setAttribute('width', w);
    t.setAttribute('font-size', len > 13 ? 14 : 17);
    K.pop(wt, 1.08);
  }
  function place(a){
    angle = a;
    beam.setAttribute('transform', `rotate(${a} ${PX} ${PY})`);
    const r = a * Math.PI / 180;
    pans.forEach((p, i) => {
      const s = i ? 1 : -1, x = PX + s * ARM * Math.cos(r), y = PY + s * ARM * Math.sin(r);
      p.setAttribute('transform', `translate(${x} ${y})`);
    });
  }
  /* поворот коромысла с покачиванием */
  function swing(to){
    return new Promise(res => {
      const from = angle, t0 = performance.now(), D = K.calm() ? 1 : 1400;
      const step = now => {
        if (!g.alive()) return res();
        const t = Math.min(1, (now - t0) / D);
        const e = 1 - Math.exp(-6 * t) * Math.cos(t * 13);
        /* если угол не меняется (поровну), весы просто покачиваются */
        place(from === to ? to + 6 * Math.exp(-5 * t) * Math.sin(t * 22) : from + (to - from) * e);
        if (t < 1) requestAnimationFrame(step); else { place(to); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  const sideAngle = (a, b) => a.bits > b.bits ? -14 : a.bits < b.bits ? 14 : 0;
  function reset(){
    glows.forEach(x => x.classList.remove('on'));
    pin.style.opacity = 1;
    conv.innerHTML = ''; nextBox.replaceChildren();
    return swing(0);
  }
  async function compare(done){
    const [x, y] = shuffle(pair());
    await reset();
    setWeight(0, x); setWeight(1, y);
    g.say('Какая чаша перевесит? Весы пока держит жёлтая защёлка.');
    const opts = ['⬅ Левая тяжелее', '= Поровну', 'Правая тяжелее ➡'];
    const right = x.bits > y.bits ? 0 : x.bits === y.bits ? 1 : 2;
    ans.className = 'ans';
    ans.replaceChildren(...opts.map((t, i) => h('button', {class:'kg-opt', type:'button', onclick:e => pick(i, e.currentTarget)}, t)));
    async function pick(i, b){
      if (busy) return; busy = true; g.clock();
      [...ans.children].forEach(c => { c.disabled = true; });
      pin.style.opacity = 0;
      await swing(sideAngle(x, y));
      const to = Math.min(x.u, y.u);
      conv.innerHTML = [x, y].map(q => explain(q, to)).join('&nbsp;&nbsp;·&nbsp;&nbsp;');
      const fact = right === 1 ? 'чаши уравновешены.' : `тяжелее ${right === 0 ? 'левая' : 'правая'} чаша.`;
      finish(i === right, b, ans.children[right], done, i === right ? fact[0].toUpperCase() + fact.slice(1) : 'Не угадали: ' + fact);
    }
  }
  async function balance(done){
    let x, y;
    for (;;){ [x, y] = pair(); if (x.bits === y.bits && x.u !== y.u) break; }
    await reset();
    setWeight(0, x); setWeight(1, null, 'q');
    g.say('Какой груз положить на правую чашу, чтобы весы были в равновесии?');
    const to = y.u;
    const cand = [y];
    const add = q => { if (q && q.bits !== y.bits && !cand.some(c => c.html === q.html) && q.v >= 1 && q.v % 1 === 0) cand.push(q); };
    add(qty(x.v * 1000 ** Math.max(0, x.u - Math.max(to, 1)) * (to === 0 ? 8 : 1), to));
    add(qty(y.v / 8, to));
    add(qty(y.v * 8, to));
    add(qty(y.v * 2, to));
    add(qty(y.v / 2, to));
    while (cand.length < 4) add(qty(y.v + K.pick([-1, 1]) * K.rint(1, 9) * 8, to));
    const opts = shuffle(cand.slice(0, 4));
    ans.className = 'ans four';
    ans.replaceChildren(...opts.map(q => h('button', {class:'kg-opt', type:'button', html:q.html, onclick:e => pick(q, e.currentTarget)})));
    async function pick(q, b){
      if (busy) return; busy = true; g.clock();
      [...ans.children].forEach(c => { c.disabled = true; });
      setWeight(1, q);
      pin.style.opacity = 0;
      await swing(sideAngle(x, q));
      conv.innerHTML = explain(x, Math.min(x.u, to)) + (y.pow != null ? ` = <b>${y.html}</b>` : '');
      const rb = [...ans.children][opts.indexOf(y)];
      finish(q === y, b, rb, done, q === y ? 'Равновесие!' : `Перевес! Для равновесия нужно ${y.html}.`);
    }
  }
  async function finish(ok, b, rb, done, text){
    if (ok){
      b.classList.add('ok'); glows.forEach(x => x.classList.add('on')); K.burst(b, 10);
      g.ok(text);
      await K.wait(1500);
      busy = false; done();
    } else {
      b.classList.add('bad'); rb.classList.add('ok'); K.shake(b);
      g.bad(text);
      nextBox.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →'));
    }
  }
  g.start();
}});

/* ===================== 2-3 Редакция новостей ===================== */
K.css('kg-news-css', `
.kg-news .desk{position:relative;display:grid;grid-template-columns:76px minmax(0,1fr) 76px;gap:10px;align-items:start;max-width:620px;margin:0 auto}
.kg-news .tray{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;color:var(--mut);text-align:center;padding-top:8px}
.kg-news .tray .pile{position:relative;width:58px;height:46px}
.kg-news .tray .pile i{position:absolute;left:4px;right:4px;height:34px;border-radius:4px;background:#fffdf5;border:1px solid #e2d9bf;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.kg-news .tray .pile i:nth-child(1){top:10px;transform:rotate(-4deg)}
.kg-news .tray .pile i:nth-child(2){top:6px;transform:rotate(3deg)}
.kg-news .tray .pile i:nth-child(3){top:2px}
.kg-news .tray b{font-size:18px;color:var(--ink);font-variant-numeric:tabular-nums}
.kg-news .tray.arch .pile{background:linear-gradient(#8b5e34,#6f4724);border-radius:6px 6px 10px 10px;height:40px;margin-top:6px}
.kg-news .tray.arch .pile:before{content:"";position:absolute;left:-4px;right:-4px;top:-6px;height:10px;border-radius:4px;background:#a0703f}
.kg-news .slot{position:relative;min-height:212px;display:flex;align-items:center;justify-content:center;perspective:800px}
.kg-news .paper{position:relative;width:100%;max-width:400px;background:#fffdf5;color:#1f2937;border:1px solid #e7dfc6;border-radius:6px;padding:14px 16px 16px;box-shadow:0 10px 24px -10px rgba(60,40,0,.35),0 2px 4px rgba(0,0,0,.06);transform:rotate(-1.2deg);overflow:hidden}
.kg-news .paper .rub{display:flex;justify-content:space-between;gap:8px;font:700 11px/1.2 "Golos Text",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9a7b3c;border-bottom:2px solid #1f2937;padding-bottom:6px;margin-bottom:10px}
.kg-news .paper .ask{display:inline-block;font-size:12.5px;font-weight:700;color:#fff;background:#4f46e5;border-radius:999px;padding:3px 10px;margin-bottom:8px}
.kg-news .paper h4{margin:0 0 6px;font:800 19px/1.25 Georgia,"Times New Roman",serif;color:#111827}
.kg-news .paper p{margin:0;font:15px/1.45 Georgia,"Times New Roman",serif;color:#374151}
.kg-news .paper .src{margin-top:10px;font-size:12.5px;color:#6b7280;font-style:italic}
.kg-news .imp{position:absolute;left:64%;top:74%;pointer-events:none;font:900 21px/1 "Golos Text",sans-serif;letter-spacing:.06em;padding:7px 12px;border:4px double currentColor;border-radius:8px;white-space:nowrap;mix-blend-mode:multiply;opacity:.8;transform:translate(-50%,-50%) rotate(-12deg);background:rgba(255,253,245,.35)}
.kg-news .imp.bad{left:34%;top:70%}
.kg-news .imp.fix{left:70%;top:80%}
.kg-news .imp.ok{color:#15803d}
.kg-news .imp.bad{color:#dc2626}
.kg-news .imp.bad:after{content:"";position:absolute;left:-6px;right:-6px;top:50%;height:4px;background:#dc2626;transform:rotate(-8deg);border-radius:2px}
.kg-news .stamps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:620px;margin:14px auto 0}
.kg-news .stamp{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);cursor:pointer;font:inherit;color:inherit;transition:transform .15s,box-shadow .15s}
.kg-news .stamp:hover:not(:disabled){transform:translateY(-3px);box-shadow:0 8px 16px -10px rgba(0,0,0,.4)}
.kg-news .stamp .hd{width:26px;height:22px;border-radius:8px 8px 4px 4px;background:linear-gradient(#a16207,#713f12);position:relative}
.kg-news .stamp .hd:after{content:"";position:absolute;left:-7px;right:-7px;bottom:-5px;height:6px;border-radius:3px;background:#57534e}
.kg-news .stamp .face{margin-top:4px;font:800 11.5px/1.15 "Golos Text",sans-serif;letter-spacing:.03em;text-transform:uppercase;padding:5px 6px;border:2px solid currentColor;border-radius:6px;max-width:100%;overflow-wrap:anywhere;text-align:center}
.kg-news .stamp:disabled{cursor:default}
.kg-news .stamp.right{outline:3px solid var(--ok);outline-offset:2px}
.kg-news .stamp.wrong{opacity:.55}
.kg-news .why{max-width:620px;margin:10px auto 0;text-align:center;font-size:14px;color:var(--mut);min-height:20px}
.kg-news .next{display:flex;justify-content:center;margin-top:10px;min-height:44px}
.kg-news .c0{color:#dc2626}.kg-news .c1{color:#2563eb}.kg-news .c2{color:#7c3aed}.kg-news .c3{color:#0f766e}
@container (max-width:520px){
  .kg-news .desk{grid-template-columns:minmax(0,1fr)}
  .kg-news .tray{display:none}
  .kg-news .stamps{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-news .paper h4{font-size:17px}
  .kg-news .paper p{font-size:14px}
  .kg-news .stamp .face{font-size:10.5px;letter-spacing:0;padding:4px 4px;overflow-wrap:normal}
  .kg-news .imp{font-size:16px;padding:6px 9px}
  .kg-news .imp.bad{left:30%}
}
`);
/* виды карточек: что спрашиваем, набор штампов, пояснение к каждому штампу */
const NEWS_KIND = {
  prop:{ask:'Какое свойство информации нарушено?', stamps:{
    akt:['Неактуальна', 'Нарушена актуальность: сведения устарели, сейчас они уже не нужны.'],
    dost:['Недостоверна', 'Нарушена достоверность: это неправда, сведения не отражают истинное положение дел.'],
    toch:['Неточна', 'Нарушена точность: сказано расплывчато («возможно», «где-то», «сколько-то»).'],
    poln:['Неполна', 'Нарушена полнота: не хватает данных, чтобы принять решение.'],
    cen:['Бесполезна', 'Нарушена ценность (полезность): сведения не помогают решить нужную задачу.'],
    obj:['Субъективна', 'Нарушена объективность: это чьё-то мнение, его нельзя проверить и измерить.'],
    dsp:['Недоступна', 'Нарушена доступность: информацию нельзя получить, когда она нужна.'],
    jsn:['Непонятна', 'Нарушена ясность (понятность): сведения выражены на языке, непонятном получателю.']}},
  sense:{ask:'Как воспринимается эта информация?', stamps:{
    vis:['Визуальная', 'Мы видим это глазами — визуальная информация.'],
    aud:['Аудиальная', 'Мы слышим это ушами — аудиальная информация.'],
    tak:['Тактильная', 'Мы чувствуем это на ощупь, кожей — тактильная информация.'],
    obo:['Обонятельная', 'Мы чувствуем запах — обонятельная информация.'],
    vku:['Вкусовая', 'Мы чувствуем вкус языком — вкусовая информация.']}},
  proc:{ask:'Какой это информационный процесс?', stamps:{
    sbr:['Сбор', 'Сведения собирают из источника — это сбор информации.'],
    hrn:['Хранение', 'Сведения сохраняют, чтобы взять потом, — это хранение информации.'],
    obr:['Обработка', 'Сведения изменяют, переводят, исправляют — это обработка информации.'],
    prd:['Передача', 'Сведения отправляют от источника к приёмнику — это передача информации.'],
    psk:['Поиск', 'Нужные сведения ищут среди многих — это поиск информации.'],
    zsh:['Защита', 'Сведения закрывают от посторонних — это защита информации.']}},
};
/* [вид, правильный штамп, рубрика, заголовок, текст, источник] */
const NEWS = [
  ['prop', 'akt', 'Погода', 'Прогноз на вчера', 'Вчера днём ожидается +5 °C, без осадков. Не забудьте зонт не брать!', 'Газета, которую читают сегодня'],
  ['prop', 'akt', 'Афиша', 'Концерт в субботу!', 'Приходите на концерт школьного хора в субботу в 18:00.', 'Объявлению месяц, концерт уже прошёл'],
  ['prop', 'akt', 'Школа', 'Расписание звонков', 'Звонки на прошлый учебный год: первый урок в 8:00.', 'Висит на стенде с прошлого года'],
  ['prop', 'dost', 'Математика', 'Новый рекорд в счёте', 'Ученик посчитал в уме: 2 + 20 = 40.', 'Школьная стенгазета'],
  ['prop', 'dost', 'Наука', 'Сенсация!', 'Учёные доказали: Солнце вращается вокруг Земли.', 'Сайт «Самые удивительные новости»'],
  ['prop', 'dost', 'Природа', 'Удивительные животные', 'Кит — самая большая рыба на планете.', 'Детский журнал (киты — млекопитающие)'],
  ['prop', 'toch', 'Погода', 'Прогноз на завтра', 'Завтра, возможно, будет дождь. А может, и нет.', 'Нужно: «в 15:00 дождь, 5 мм»'],
  ['prop', 'toch', 'Транспорт', 'Поезд в Алматы', 'Поезд из Астаны прибудет где-то днём.', 'Справочная вокзала'],
  ['prop', 'toch', 'Магазин', 'Скидки на ноутбуки', 'Новый ноутбук стоит сколько-то тысяч тенге.', 'Реклама в лифте'],
  ['prop', 'poln', 'Школа', 'Родительское собрание', 'Собрание состоится в 15:00.', 'Какого числа? В каком кабинете?'],
  ['prop', 'poln', 'Объявление', 'Продаю велосипед', 'Почти новый! Звоните: +7 701 23…', 'Остальные цифры оторваны'],
  ['prop', 'poln', 'Кулинария', 'Торт за 15 минут', 'Возьмите муку, два яйца и…', 'Конец рецепта потерялся'],
  ['prop', 'cen', 'Совет другу', 'Как сдать ЕНТ по информатике', 'Друг прислал рецепт бешбармака из десяти шагов.', 'А нужно было готовиться к ЕНТ'],
  ['prop', 'cen', 'Туризм', 'Где музей?', 'Турист спросил дорогу в музей, а прохожий рассказал о ценах на хлеб.', 'Справочное бюро'],
  ['prop', 'obj', 'Погода', 'На улице тепло', 'Сегодня на улице тепло и приятно.', 'Нужно: «термометр показывает +20 °C»'],
  ['prop', 'obj', 'Кино', 'Новый фильм', 'Это самый скучный фильм в мире!', 'Отзыв зрителя'],
  ['prop', 'obj', 'Спорт', 'Итоги матча', 'Наша команда играла красивее всех.', 'Болельщик на трибуне'],
  ['prop', 'dsp', 'Интернет', 'Ответы к задачам', 'Все ответы выложены на сайте, но в селе нет интернета.', 'Ученик из дальнего аула'],
  ['prop', 'dsp', 'Офис', 'Годовой отчёт', 'Отчёт сохранили на флешке, а флешку потеряли.', 'Бухгалтерия'],
  ['prop', 'dsp', 'Банк', 'Важный документ', 'Документ лежит в сейфе, но код от сейфа никто не помнит.', 'Архив'],
  ['prop', 'jsn', 'Объявление', '明日は雨が降ります', 'Объявление повесили для ребят, которые не знают японского.', 'Школьный стенд'],
  ['prop', 'jsn', 'Здоровье', 'Рецепт врача', 'Recipe: Sol. Glucosi 5% — 200 ml. Написано на латыни для пациента.', 'Пациент латынь не знает'],
  ['prop', 'jsn', 'Школа', 'Задание первокласснику', '«Возьмите интеграл по частям».', 'Ученику 1 класса'],
  ['sense', 'aud', 'Вокзал', 'Гудок поезда', 'Вы слышите гудок: поезд подходит к перрону.', ''],
  ['sense', 'aud', 'Школа', 'Звонок с урока', 'Прозвенел звонок — урок окончен.', ''],
  ['sense', 'vis', 'Дорога', 'Светофор', 'На светофоре загорелся красный сигнал.', ''],
  ['sense', 'vis', 'Фото', 'Снимок с места событий', 'Фотография праздника на площади.', ''],
  ['sense', 'tak', 'Библиотека', 'Книга для незрячих', 'Текст, напечатанный шрифтом Брайля, читают пальцами.', ''],
  ['sense', 'tak', 'Кухня', 'Осторожно, горячо!', 'Дотронулись до чашки и поняли: она горячая.', ''],
  ['sense', 'obo', 'Кухня', 'Что-то горит?', 'Из кухни пахнет гарью.', ''],
  ['sense', 'obo', 'Сад', 'Весна пришла', 'Почувствовали аромат цветущей сирени.', ''],
  ['sense', 'vku', 'Столовая', 'Суп дня', 'Попробовали суп — он пересолен.', ''],
  ['sense', 'vku', 'Фрукты', 'Лимон', 'Откусили лимон — очень кислый!', ''],
  ['proc', 'sbr', 'Редакция', 'Интервью', 'Корреспондент опрашивает свидетелей события.', ''],
  ['proc', 'hrn', 'Редакция', 'Архив газет', 'Подшивки газет за 50 лет лежат в архиве.', ''],
  ['proc', 'hrn', 'Редакция', 'Фото на флешке', 'Фотограф сохранил снимки на флешку.', ''],
  ['proc', 'obr', 'Редакция', 'Перевод статьи', 'Редактор переводит статью на казахский язык.', ''],
  ['proc', 'obr', 'Редакция', 'Корректура', 'Корректор исправляет ошибки в тексте.', ''],
  ['proc', 'prd', 'Редакция', 'В типографию!', 'Готовый номер отправили в типографию по e-mail.', ''],
  ['proc', 'prd', 'Радио', 'Выпуск новостей', 'Радио передаёт новости слушателям.', ''],
  ['proc', 'psk', 'Редакция', 'Проверка фактов', 'Журналист ищет в интернете дату события.', ''],
  ['proc', 'zsh', 'Редакция', 'Пароль', 'Компьютер редакции закрыт паролем от посторонних.', ''],
];
ENT.game('infoprops', {mount(el, ctx){
  const N = 10;
  const g = K.game(el, ctx, {cls:'kg-news', total:N, doneLabel:'Проверено', start:build});
  let slot, stamps, why, nextBox, inN, arN, busy;
  function build(){
    busy = false;
    inN = h('b', {}, String(N)); arN = h('b', {}, '0');
    const pile = cls => h('div', {class:'pile'}, cls ? null : [h('i'), h('i'), h('i')]);
    slot = h('div', {class:'slot'});
    stamps = h('div', {class:'stamps'});
    why = h('div', {class:'why'});
    nextBox = h('div', {class:'next'});
    g.stage.append(h('div', {class:'desk'},
      h('div', {class:'tray in'}, pile(), 'Входящие', inN),
      slot,
      h('div', {class:'tray arch'}, pile(1), 'Архив', arN)), stamps, why, nextBox);
    /* 6 разных свойств + 2 восприятия + 2 процесса */
    const props = shuffle(Object.keys(NEWS_KIND.prop.stamps)).slice(0, 6).map(k => K.pick(NEWS.filter(n => n[0] === 'prop' && n[1] === k)));
    const sense = K.sample(NEWS.filter(n => n[0] === 'sense'), 2), proc = K.sample(NEWS.filter(n => n[0] === 'proc'), 2);
    const list = [...props.slice(0, 3), sense[0], ...props.slice(3, 5), proc[0], sense[1], props[5], proc[1]];
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= list.length) return g.finish({say:'Свойства информации: актуальность, достоверность, точность, полнота, ценность, объективность, доступность, ясность.'}); show(list[k++], next); };
    g.say('Прочитайте заметку и поставьте нужный штамп.');
    next();
  }
  async function show(card, done){
    const [kind, key, rub, head, body, src] = card, K0 = NEWS_KIND[kind];
    why.textContent = ''; nextBox.replaceChildren();
    inN.textContent = String(Number(inN.textContent) - 1);
    const paper = h('div', {class:'paper'},
      h('div', {class:'rub'}, h('span', {}, 'Вестник информатика'), h('span', {}, rub)),
      h('div', {class:'ask'}, K0.ask),
      h('h4', {}, head), h('p', {}, body), src ? h('div', {class:'src'}, src) : null);
    slot.replaceChildren(paper);
    K.anim(paper, [{transform:'translate(-120%, -30px) rotate(-14deg)', opacity:0}, {transform:'rotate(-1.2deg)', opacity:1}], {duration:520, easing:'cubic-bezier(.2,.9,.3,1.15)'});
    const keys = [key].concat(K.sample(Object.keys(K0.stamps).filter(x => x !== key), 3));
    const opts = shuffle(keys);
    stamps.replaceChildren(...opts.map((x, i) => h('button', {class:'stamp c' + i, type:'button', onclick:e => pick(x, e.currentTarget)},
      h('span', {class:'hd'}), h('span', {class:'face'}, K0.stamps[x][0]))));
    stamps.querySelectorAll('.stamp').forEach((b, i) => K.appear(b, 80 * i));
    busy = false;
    async function pick(x, b){
      if (busy) return; busy = true; g.clock();
      stamps.querySelectorAll('.stamp').forEach(s => { s.disabled = true; });
      /* штамп опускается на заметку */
      await K.anim(b, [{transform:'translateY(0)'}, {transform:'translateY(-14px)'}, {transform:'translateY(4px) scale(.96)'}, {transform:'none'}], {duration:260});
      const ok = x === key;
      const imp = h('div', {class:'imp ' + (ok ? 'ok' : 'bad')}, K0.stamps[x][0]);
      paper.append(imp);
      const rot = -8 - Math.random() * 10;
      await K.anim(imp, [{transform:`translate(-50%,-50%) rotate(${rot}deg) scale(2.4)`, opacity:0}, {transform:`translate(-50%,-50%) rotate(${rot}deg) scale(1)`, opacity:.9}], {duration:200, easing:'cubic-bezier(.5,0,1,1)', fill:'forwards'});
      K.anim(paper, [{transform:'rotate(-1.2deg) scale(1)'}, {transform:'rotate(-1.2deg) scale(.97)'}, {transform:'rotate(-1.2deg) scale(1)'}], {duration:180});
      K.burst(imp, 8, ok ? ['#15803d', '#22c55e', '#86efac'] : ['#dc2626', '#f87171']);
      why.textContent = K0.stamps[key][1];
      if (ok){
        b.classList.add('right');
        g.ok(K0.stamps[key][0] + '!');
        await K.wait(1300);
        if (!g.alive()) return;
        const arch = g.root.querySelector('.arch .pile');
        if (arch && arch.offsetParent){ await K.fly(paper, arch, g.root, {scale:.18, duration:560, arc:70}); paper.remove(); }
        else await K.anim(paper, [{transform:'rotate(-1.2deg)', opacity:1}, {transform:'translate(130%, -20px) rotate(14deg)', opacity:0}], {duration:450, fill:'forwards'});
        arN.textContent = String(Number(arN.textContent) + 1); K.pop(arN, 1.4);
        done();
      } else {
        b.classList.add('wrong');
        const rb = [...stamps.children][opts.indexOf(key)];
        rb.classList.add('right');
        g.bad(`Не тот штамп. Правильно: «${K0.stamps[key][0]}».`);
        await K.wait(500);
        const imp2 = h('div', {class:'imp ok fix'}, K0.stamps[key][0]);
        paper.append(imp2);
        K.anim(imp2, [{transform:'translate(-50%,-50%) rotate(6deg) scale(2.2)', opacity:0}, {transform:'translate(-50%,-50%) rotate(6deg) scale(1)', opacity:.9}], {duration:200, fill:'forwards'});
        nextBox.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:async e => {
          e.currentTarget.disabled = true;
          await K.anim(paper, [{transform:'rotate(-1.2deg)', opacity:1}, {transform:'translate(0, 40px) rotate(8deg)', opacity:0}], {duration:300, fill:'forwards'});
          done();
        }}, 'Дальше →'));
      }
    }
  }
  g.start();
}});

/* ===================== 2-6 Логика в картинках ===================== */
K.css('kg-logic-css', `
.kg-logic .expr{text-align:center;margin:2px auto 4px;max-width:640px}
.kg-logic .expr .ask{font-size:14px;color:var(--mut);margin-bottom:6px}
.kg-logic .expr code{display:inline-block;font:700 22px/1.3 "JetBrains Mono",ui-monospace,monospace;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:6px 14px;color:var(--ink);overflow-wrap:anywhere}
.kg-logic .expr code.long{font-size:16px}
.kg-logic .legend{font-size:12.5px;color:var(--mut);text-align:center;margin:4px 0 8px}
.kg-logic .board{max-width:460px;margin:0 auto;position:relative}
.kg-logic svg.vn{display:block;width:100%;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.kg-logic .vn .u{fill:var(--card);stroke:var(--line);stroke-width:2}
.kg-logic .vn .rg{fill:transparent;transition:fill .25s}
.kg-logic .vn .rg.on{fill:#facc15}
.kg-logic .vn .rg.good{fill:#4ade80}
.kg-logic .vn .rg.bad{fill:#f87171}
.kg-logic .vn .ring{fill:none;stroke:#475569;stroke-width:2.5}
[data-theme=dark] .kg-logic .vn .ring{stroke:#cbd5e1}
.kg-logic .vn .lb,.kg-logic .vn .lbu{stroke:var(--card);stroke-width:5px;paint-order:stroke;stroke-linejoin:round}
.kg-logic .vn .lb{font:800 20px "Golos Text",sans-serif;fill:#4f46e5}
[data-theme=dark] .kg-logic .vn .lb{fill:#a5b4fc}
.kg-logic .vn .lbu{font:700 14px "Golos Text",sans-serif;fill:var(--mut)}
.kg-logic .vn .hit{fill:transparent;cursor:pointer}
.kg-logic .vn .rip{fill:none;stroke:#f59e0b;stroke-width:3;pointer-events:none;transform-box:fill-box;transform-origin:center;opacity:0}
.kg-logic .lamps{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));max-width:600px;margin:6px auto 0}
.kg-logic .lamp{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:4px 0 0;cursor:pointer;font:inherit;color:inherit}
.kg-logic .lamp .bulb{width:34px;height:34px;border-radius:50% 50% 46% 46%;background:#e5e7eb;border:2px solid #cbd5e1;transition:background .25s,box-shadow .25s,transform .2s}
.kg-logic .lamp .base{width:16px;height:9px;border-radius:0 0 4px 4px;background:repeating-linear-gradient(#94a3b8 0 2px,#64748b 2px 4px);margin-top:-5px}
.kg-logic .lamp b{position:relative;align-self:stretch;text-align:center;margin-top:6px;padding-top:9px;border-top:3px solid var(--line);font-size:15px;font-variant-numeric:tabular-nums}
.kg-logic .lamp b:before{content:"";position:absolute;left:50%;top:-3px;width:2px;height:8px;margin-left:-1px;background:var(--mut)}
.kg-logic .lamp.on .bulb{background:radial-gradient(circle at 40% 35%,#fffbeb,#facc15 60%,#f59e0b);border-color:#f59e0b;box-shadow:0 0 18px 4px rgba(250,204,21,.65)}
.kg-logic .lamp.good .bulb{border-color:#16a34a;box-shadow:0 0 0 3px #4ade80,0 0 18px 4px rgba(74,222,128,.6)}
.kg-logic .lamp.bad .bulb{border-color:#dc2626;box-shadow:0 0 0 3px #f87171}
.kg-logic .lamp.miss .bulb{border:2px dashed #16a34a;background:#dcfce7}
.kg-logic .lamp:disabled{cursor:default}
.kg-logic .names{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;max-width:620px;margin:8px auto 0;perspective:900px}
.kg-logic .nm{position:relative;height:108px;border:0;background:none;padding:0;cursor:pointer;font:inherit;color:inherit;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.3,1.3,.5,1)}
.kg-logic .nm.flip{transform:rotateY(180deg)}
.kg-logic .nm > span{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:14px;border:1px solid var(--line);background:var(--card);backface-visibility:hidden;-webkit-backface-visibility:hidden;padding:6px}
.kg-logic .nm .fr{font:800 20px/1 "Golos Text",sans-serif;letter-spacing:.06em}
.kg-logic .nm .fr u{text-decoration:none;border-bottom:3px solid #a5b4fc}
.kg-logic .nm .bk{transform:rotateY(180deg);font-size:13px;color:var(--mut)}
.kg-logic .nm .bk code{font:700 14px "JetBrains Mono",ui-monospace,monospace;color:var(--ink);white-space:nowrap}
.kg-logic .nm .bk i{font-style:normal;font-weight:800;font-size:15px;color:var(--ink)}
.kg-logic .nm.t .bk{background:#dcfce7;border-color:#22c55e}
.kg-logic .nm.f .bk{background:var(--soft)}
.kg-logic .nm.pick .bk{box-shadow:0 0 0 3px #6366f1}
[data-theme=dark] .kg-logic .nm.t .bk{background:#14532d}
.kg-logic .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
@container (max-width:520px){
  .kg-logic .expr code{font-size:18px;padding:5px 10px}
  .kg-logic .expr code.long{font-size:13.5px}
  .kg-logic .lamp .bulb{width:24px;height:24px}
  .kg-logic .lamp .base{width:12px;height:7px}
  .kg-logic .lamp b{font-size:13px}
  .kg-logic .names{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-logic .nm{height:92px}
  .kg-logic .nm .fr{font-size:18px}
  .kg-logic .nm .bk code{font-size:13px}
}
`);
/* запись выражения: символы, русские слова или английские */
const LOGW = [['¬', ' ∧ ', ' ∨ '], ['НЕ ', ' И ', ' ИЛИ '], ['NOT ', ' AND ', ' OR ']];
const lfmt = (s, m) => s.replace(/¬/g, LOGW[m][0]).replace(/ ∧ /g, LOGW[m][1]).replace(/ ∨ /g, LOGW[m][2]);
/* круги Эйлера: [выражение, функция от (a,b,c), пояснение] */
const VENN2 = [
  ['A ∧ B', (a, b) => a && b, 'И (конъюнкция) — только общая часть кругов.'],
  ['A ∨ B', (a, b) => a || b, 'ИЛИ (дизъюнкция) — оба круга целиком.'],
  ['¬A', a => !a, 'НЕ A — всё, что лежит вне круга A.'],
  ['¬B', (a, b) => !b, 'НЕ B — всё, что лежит вне круга B.'],
  ['A ∧ ¬B', (a, b) => a && !b, 'Круг A, но без общей части с B.'],
  ['¬A ∧ B', (a, b) => !a && b, 'Круг B, но без общей части с A.'],
  ['¬(A ∧ B)', (a, b) => !(a && b), 'Всё, кроме общей части кругов.'],
  ['¬(A ∨ B)', (a, b) => !(a || b), 'Только то, что вне обоих кругов.'],
  ['¬A ∧ ¬B', (a, b) => !a && !b, 'Вне A и одновременно вне B — то же, что ¬(A ∨ B).'],
  ['¬A ∨ ¬B', (a, b) => !a || !b, 'Вне A или вне B — то же, что ¬(A ∧ B).'],
  ['A → B', (a, b) => !a || b, 'Импликация ложна только при A = 1 и B = 0, поэтому пуста лишь часть «A без B».'],
  ['A ≡ B', (a, b) => a === b, 'Равносильность истинна, когда A и B одинаковы: оба 1 (общая часть) или оба 0 (вне кругов).'],
];
const VENN3 = [
  ['A ∧ B ∧ C', (a, b, c) => a && b && c, 'Только центр — общая часть всех трёх кругов.'],
  ['A ∨ B ∨ C', (a, b, c) => a || b || c, 'Все три круга целиком.'],
  ['(A ∨ B) ∧ C', (a, b, c) => (a || b) && c, 'Те части круга C, которые лежат в A или в B.'],
  ['A ∧ (B ∨ C)', (a, b, c) => a && (b || c), 'Те части круга A, которые лежат в B или в C.'],
  ['(A ∧ B) ∨ C', (a, b, c) => (a && b) || c, 'Весь круг C и ещё общая часть A и B.'],
  ['A ∧ B ∧ ¬C', (a, b, c) => a && b && !c, 'Общая часть A и B, но без C.'],
  ['¬(A ∨ B) ∧ C', (a, b, c) => !(a || b) && c, 'Только та часть круга C, где нет ни A, ни B.'],
  ['A ∧ ¬C', (a, b, c) => a && !c, 'Круг A без круга C.'],
  ['¬(A ∧ B ∧ C)', (a, b, c) => !(a && b && c), 'Всё, кроме самого центра.'],
];
const GEO = {
  2:{c:[[125, 110, 68], [195, 110, 68]], lab:[[64, 54], [248, 54]]},
  3:{c:[[130, 88, 58], [190, 88, 58], [160, 140, 58]], lab:[[72, 40], [238, 40], [216, 202]]},
};
/* «Для какого X истинно…»: X от 0 до 9 */
function linePattern(){
  for (;;){
    const a = K.rint(1, 7), b = K.rint(1, 8);
    const P = K.pick([
      b < a && [`¬(X > ${a}) ∧ (X > ${b})`, x => !(x > a) && x > b, `¬(X > ${a}) — то же, что X ≤ ${a}.`],
      b - a >= 2 && [`(X > ${a}) ∧ (X < ${b})`, x => x > a && x < b, 'И: должны выполняться оба условия.'],
      a < b && [`(X < ${a}) ∨ (X > ${b})`, x => x < a || x > b, 'ИЛИ: хватит одного верного условия.'],
      [`¬(X < ${a + 1})`, x => !(x < a + 1), `¬(X < ${a + 1}) — то же, что X ≥ ${a + 1}.`],
      b - a >= 2 && [`¬((X > ${a}) ∧ (X < ${b}))`, x => !(x > a && x < b), `Сначала скобки: X > ${a} и X < ${b}, потом НЕ переворачивает ответ.`],
      a < b && [`¬(X > ${a}) ∨ (X > ${b})`, x => !(x > a) || x > b, `¬(X > ${a}) — это X ≤ ${a}; ИЛИ добавляет числа больше ${b}.`],
      a < b && [`(X > ${a}) → (X > ${b})`, x => !(x > a) || x > b, 'Импликация ложна только если первое условие истинно, а второе ложно.'],
      b - a >= 1 && [`(X ≥ ${a}) ∧ ¬(X ≥ ${b + 1})`, x => x >= a && !(x >= b + 1), `¬(X ≥ ${b + 1}) — то же, что X ≤ ${b}.`],
      a <= b && [`¬(X = ${a}) ∧ (X < ${b + 1})`, x => x !== a && x < b + 1, `¬(X = ${a}) значит X ≠ ${a}.`],
    ].filter(Boolean));
    const yes = [...Array(10).keys()].filter(P[1]);
    if (yes.length >= 1 && yes.length <= 8) return P;
  }
}
/* «Для какого имени истинно…» */
const VOW = 'АЕЁИОУЫЭЮЯ';
const NAMES = ['МАРИЯ', 'АННА', 'ОЛЕГ', 'ЕЛЕНА', 'ТИМУР', 'ДИАНА', 'АРМАН', 'САУЛЕ', 'НУРЛАН', 'ЕРЛАН', 'ДАНИЯР', 'АЛИНА', 'ИЛЬЯ', 'ОЛЬГА', 'ЖАННА', 'УЛАН', 'КИРИЛЛ', 'ЮЛИЯ', 'МАКСИМ', 'ДАНА', 'РУСЛАН', 'АЙГЕРИМ', 'ИНДИРА', 'БОТАГОЗ', 'ЯНА', 'ЕВА', 'ЕЛДОС', 'АЙДАР', 'ЗАРИНА', 'КАМИЛА', 'ИВАН', 'ОСКАР', 'АСАН', 'ТОМИРИС', 'ЭДУАРД', 'УМИТ'];
const fv = w => +VOW.includes(w[0]), lv = w => +VOW.includes(w[w.length - 1]), ln = w => +(w.length > 4);
const NAMEF = [
  ['¬(Первая буква гласная) ∧ (Последняя буква гласная)', w => `¬${fv(w)} ∧ ${lv(w)}`, w => !fv(w) && lv(w)],
  ['(Первая буква гласная) ∧ ¬(Последняя буква гласная)', w => `${fv(w)} ∧ ¬${lv(w)}`, w => fv(w) && !lv(w)],
  ['(Первая буква гласная) ∧ (Последняя буква гласная)', w => `${fv(w)} ∧ ${lv(w)}`, w => fv(w) && lv(w)],
  ['¬(Первая буква гласная ∨ Последняя буква гласная)', w => `¬(${fv(w)} ∨ ${lv(w)})`, w => !(fv(w) || lv(w))],
  ['¬(Последняя буква гласная) ∧ (В имени больше 4 букв)', w => `¬${lv(w)} ∧ ${ln(w)}`, w => !lv(w) && ln(w)],
  ['(Первая буква гласная) ∧ ¬(В имени больше 4 букв)', w => `${fv(w)} ∧ ¬${ln(w)}`, w => fv(w) && !ln(w)],
];
ENT.game('logic', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-logic', total:8, doneLabel:'Решено', start:build});
  let expr, board, go, busy;
  function build(){
    expr = h('div', {class:'expr'});
    board = h('div', {class:'board'});
    go = h('div', {class:'go'});
    g.stage.append(expr, board, go);
    const plan = ['venn2', 'venn2', 'line', 'venn3', 'names', 'venn2', 'line', 'venn3'];
    const used = new Set();
    const pickUniq = list => { let x; do x = K.pick(list); while (used.has(x[0])); used.add(x[0]); return x; };
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= plan.length) return g.finish({say:'И — пересечение, ИЛИ — объединение, НЕ — всё, что снаружи. Порядок: скобки → НЕ → И → ИЛИ.'});
      const t = plan[k++];
      if (t === 'venn2') venn(2, pickUniq(VENN2), next);
      else if (t === 'venn3') venn(3, pickUniq(VENN3), next);
      else if (t === 'line') line(next);
      else names(next);
    };
    next();
  }
  const setExpr = (ask, text, legend) => {
    const c = h('code', {class:text.length > 30 ? 'long' : ''}, text);
    expr.replaceChildren(h('div', {class:'ask'}, ask), c);
    if (legend) expr.append(h('div', {class:'legend'}, legend));
    K.anim(c, [{transform:'translateY(-8px) scale(.94)', opacity:0}, {transform:'none', opacity:1}], {duration:380, easing:'cubic-bezier(.3,1.4,.6,1)'});
  };
  const LEG = ['∧ — И, ∨ — ИЛИ, ¬ — НЕ, → — импликация, ≡ — равносильность', 'И — конъюнкция, ИЛИ — дизъюнкция, НЕ — инверсия', 'AND — И, OR — ИЛИ, NOT — НЕ'];
  const after = (ok, msgOk, msgBad, done) => {
    if (ok){
      g.ok(msgOk); K.burst(board, 14);
      K.wait(1700).then(() => { busy = false; done(); });
    } else {
      g.bad(msgBad);
      go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →'));
    }
  };
  function venn(n, task, done){
    busy = false;
    const [src, fn, why] = task, cfg = GEO[n];
    const mode = K.pick([0, 0, 1, 2]);
    setExpr('Закрасьте области, где выражение истинно:', lfmt(src, mode), LEG[mode]);
    const S = K.s, id = 'eu' + Math.random().toString(36).slice(2, 7);
    const svg = S('svg', {class:'vn', viewBox:'0 0 320 220', role:'img', 'aria-label':'Круги Эйлера'});
    const defs = S('defs');
    svg.append(defs, S('rect', {class:'u', x:10, y:10, width:300, height:200, rx:14}));
    cfg.c.forEach(([x, y, r], i) => defs.append(S('clipPath', {id:`${id}c${i}`}, S('circle', {cx:x, cy:y, r}))));
    defs.append(S('pattern', {id:`${id}h`, width:9, height:9, patternUnits:'userSpaceOnUse', patternTransform:'rotate(45)'},
      S('rect', {width:9, height:9, fill:'#dcfce7'}), S('rect', {width:4, height:9, fill:'#4ade80'})));
    const regs = [];
    for (let code = 0; code < (1 << n); code++){
      const ins = cfg.c.map((_, i) => !!((code >> i) & 1));
      const mid = `${id}m${code}`;
      const mask = S('mask', {id:mid, maskUnits:'userSpaceOnUse', x:0, y:0, width:320, height:220});
      mask.append(S('rect', {x:0, y:0, width:320, height:220, fill:'#fff'}));
      cfg.c.forEach(([x, y, r], i) => { if (!ins[i]) mask.append(S('circle', {cx:x, cy:y, r, fill:'#000'})); });
      defs.append(mask);
      const rect = S('rect', {class:'rg', x:10, y:10, width:300, height:200, rx:14, mask:`url(#${mid})`});
      let node = rect;
      cfg.c.forEach((_, i) => { if (ins[i]){ const w = S('g', {'clip-path':`url(#${id}c${i})`}); w.append(node); node = w; } });
      svg.append(node);
      regs.push({code, rect, want:!!fn(...ins), on:false});
    }
    cfg.c.forEach(([x, y, r]) => svg.append(S('circle', {class:'ring', cx:x, cy:y, r})));
    ['A', 'B', 'C'].slice(0, n).forEach((t, i) => svg.append(S('text', {class:'lb', x:cfg.lab[i][0], y:cfg.lab[i][1], 'text-anchor':'middle', text:t})));
    svg.append(S('text', {class:'lbu', x:22, y:32, text:'U'}));
    const hit = S('rect', {class:'hit', x:10, y:10, width:300, height:200, rx:14});
    svg.append(hit);
    hit.addEventListener('click', e => {
      if (busy) return;
      const m = svg.getScreenCTM(); if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      const code = cfg.c.reduce((s, [x, y, r], i) => s | ((Math.hypot(p.x - x, p.y - y) < r ? 1 : 0) << i), 0);
      const rg = regs[code];
      rg.on = !rg.on; rg.rect.classList.toggle('on', rg.on);
      g.clock();
      const rip = S('circle', {class:'rip', cx:p.x, cy:p.y, r:30});
      svg.append(rip);
      K.anim(rip, [{transform:'scale(.1)', opacity:1}, {transform:'scale(1)', opacity:0}], {duration:450}).then(() => rip.remove());
    });
    board.replaceChildren(svg);
    K.appear(svg);
    g.say(n === 2 ? 'Нажимайте на части рисунка, чтобы закрасить их. U — все остальные объекты.' : 'Три круга — восемь частей. Закрасьте нужные и нажмите «Проверить».');
    go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:async e => {
      if (busy) return; busy = true;
      e.currentTarget.disabled = true;
      let ok = true;
      for (const r of regs){
        if (r.on !== r.want) ok = false;
        r.rect.classList.remove('on');
        if (r.want && r.on) r.rect.classList.add('good');
        else if (r.on) r.rect.classList.add('bad');
        else if (r.want) r.rect.setAttribute('style', `fill:url(#${id}h)`);
        if (r.want || r.on){ K.anim(r.rect, [{opacity:.15}, {opacity:1}], 320); await K.wait(110); }
      }
      if (!ok) K.shake(svg);
      after(ok, why, why + ' Красным — лишнее, штриховкой — пропущенное.', done);
    }}, 'Проверить'));
  }
  function line(done){
    busy = false;
    const [src, fn, hint] = linePattern();
    const mode = K.pick([0, 0, 1]);
    setExpr('Для каких целых X от 0 до 9 выражение истинно? Зажгите лампочки:', lfmt(src, mode), LEG[mode]);
    const lamps = [...Array(10).keys()].map(x => {
      const b = h('button', {class:'lamp', type:'button', 'aria-pressed':'false', 'aria-label':'X = ' + x}, h('span', {class:'bulb'}), h('span', {class:'base'}), h('b', {}, String(x)));
      b.onclick = () => { if (busy) return; g.clock(); const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); K.pop(b.firstChild, on ? 1.18 : .9); };
      return b;
    });
    board.replaceChildren(h('div', {class:'lamps'}, lamps));
    lamps.forEach((b, i) => K.appear(b, 30 * i));
    g.say('Нажмите на лампочки с подходящими X, потом «Проверить».');
    go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:async e => {
      if (busy) return; busy = true;
      e.currentTarget.disabled = true;
      let ok = true;
      const yes = [];
      for (const [x, b] of lamps.entries()){
        const want = fn(x), on = b.classList.contains('on');
        if (want) yes.push(x);
        if (want !== on) ok = false;
        b.disabled = true;
        if (want && on) b.classList.add('good');
        else if (on) b.classList.add('bad');
        else if (want) b.classList.add('miss');
        if (want || on){ K.pop(b, 1.1); await K.wait(70); }
      }
      const ans = `Истинно при X = ${yes.join(', ')}.`;
      after(ok, ans, `${hint} ${ans}`, done);
    }}, 'Проверить'));
  }
  function names(done){
    busy = false;
    let form, good, bad;
    for (;;){
      form = K.pick(NAMEF);
      good = NAMES.filter(w => form[2](w)); bad = NAMES.filter(w => !form[2](w));
      if (good.length && bad.length >= 3) break;
    }
    const right = K.pick(good), list = shuffle([right, ...K.sample(bad, 3)]);
    setExpr('Для какого имени высказывание истинно?', form[0], 'Гласные: А, Е, Ё, И, О, У, Ы, Э, Ю, Я');
    const cards = list.map(w => {
      const fr = h('span', {class:'fr', html:`<u>${esc(w[0])}</u>${esc(w.slice(1, -1))}<u>${esc(w[w.length - 1])}</u>`});
      const res = form[2](w) ? 1 : 0;
      const b = h('button', {class:'nm', type:'button'},
        h('span', {class:'front'}, fr),
        h('span', {class:'bk'}, h('i', {}, w), h('code', {}, `${form[1](w)} = ${res}`)));
      b.onclick = () => pick(w, b);
      return b;
    });
    board.replaceChildren(h('div', {class:'names'}, cards));
    cards.forEach((c, i) => K.appear(c, 70 * i));
    go.replaceChildren();
    g.say('Подставьте в выражение 1 (истина) или 0 (ложь) для каждого имени.');
    async function pick(w, b){
      if (busy) return; busy = true; g.clock();
      b.classList.add('pick');
      for (const [i, c] of cards.entries()){
        c.classList.add(form[2](list[i]) ? 't' : 'f', 'flip');
        c.disabled = true;
        await K.wait(140);
      }
      await K.wait(500);
      after(w === right, `${right}: ${form[1](right)} = 1.`, `Истинно только для имени ${right}: ${form[1](right)} = 1.`, done);
    }
  }
  g.start();
}});


/* ---------- общее для игр раздела ---------- */
K.css('kg-m2-css', `
.kg-m2 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-m2 .ask code,.kg-m2 .kg-opt code,.kg-m2 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-m2 .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:12px auto 0}
.kg-m2 .kg-btns.k4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:600px}
.kg-m2 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-m2 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-m2 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-m2 .xn b{color:var(--ink)}
.kg-m2 .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:540px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-m2 .tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto 8px}
.kg-m2 .tl.t2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:400px}
.kg-m2 .tl.t4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px}
.kg-m2 .tile{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,box-shadow .2s,opacity .25s}
.kg-m2 .tile i{font-style:normal;font-size:28px;line-height:34px}
.kg-m2 .tile b{font-size:13.5px;line-height:1.25;overflow-wrap:anywhere}
.kg-m2 .tile small{font-size:12px;color:var(--mut);line-height:1.25}
.kg-m2 .tile[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-m2 .tile[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-m2 .tile.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-m2 .tile.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-m2 .tile.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-m2 .tile.miss{border-color:#16a34a;border-style:dashed}
.kg-m2 .tile.dim{opacity:.4}
.kg-m2 .tile .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m2 .tile .mk.r{background:#dc2626}
.kg-m2 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m2 .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:560px;margin:8px auto 0}
.kg-m2 .chain .st9{padding:4px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;opacity:.35;transition:opacity .3s,border-color .3s,background .3s}
.kg-m2 .chain .st9.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-m2 .chain .ar9{color:var(--mut);opacity:.35;transition:opacity .3s}
.kg-m2 .chain .ar9.on{opacity:1}
@container (max-width:520px){
  .kg-m2 .kg-btns,.kg-m2 .kg-btns.k4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m2 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-m2 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-m2 .tl.t4,.kg-m2 .tl:not(.t2):not(.m3){grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m2 .tile i{font-size:24px;line-height:30px}
  .kg-m2 .tile b{font-size:12.5px}
  .kg-m2 .tile small{font-size:11px}
  .kg-m2 .exm{font-size:14px}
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

/* ===================== 2-2 Упаковщик данных: N = 2^i, I = K·i, картинка, звук ===================== */
K.css('kg-pk-css', `
.kg-pk .alp2{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:400px;margin:0 auto 6px}
.kg-pk .alp2 span{width:26px;height:26px;border-radius:7px;display:grid;place-items:center;border:1.5px solid var(--line);background:var(--card);font:700 13px/1 "Golos Text",sans-serif;color:var(--ink);transition:background .25s,color .25s,border-color .25s}
.kg-pk .alp2.sm span{width:22px;height:22px;font-size:11px;border-radius:5px}
.kg-pk .alp2 span.on{background:#22c55e;border-color:#16a34a;color:#fff}
.kg-pk .alp2.chess{display:grid;grid-template-columns:repeat(8,22px);gap:0;border:2px solid #475569;width:max-content}
.kg-pk .alp2.chess span{width:22px;height:22px;border-radius:0;border:0;background:#f1e3c6}
.kg-pk .alp2.chess span.dk{background:#b58863}
.kg-pk .alp2.chess span.on{background:#4ade80}
.kg-pk .alp2.chess span.on.dk{background:#16a34a}
.kg-pk .bits2{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;min-height:30px;margin:6px auto 2px}
.kg-pk .bits2 i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:800 13px/1 Arial,Helvetica,sans-serif;font-style:normal;background:#334155;color:#94a3b8;border:2px solid #1e293b;transition:background .15s,color .15s,box-shadow .15s}
.kg-pk .bits2 i.on{background:#f59e0b;color:#fff;border-color:#b45309;box-shadow:0 0 10px rgba(245,158,11,.75)}
.kg-pk .cnt2{text-align:center;font-weight:800;min-height:22px;font-size:15px;margin:2px 0}
.kg-pk .cnt2 b{color:#7c3aed}
.kg-pk .frm2{text-align:center;font:700 14px/1.5 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:21px;margin:4px auto;max-width:560px;overflow-wrap:anywhere}
.kg-pk .frm2 b{color:#7c3aed}
.kg-pk .belt2{display:flex;align-items:flex-end;justify-content:center;gap:16px;margin:6px auto 4px;min-height:100px}
.kg-pk .belt2.wr2{flex-wrap:wrap;row-gap:4px}
.kg-pk .src2{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.kg-pk .box2{position:relative;width:112px;height:100px;flex:none}
.kg-pk .box2 .bx{position:absolute;left:4px;right:4px;bottom:0;height:66px;border-radius:6px;background:linear-gradient(#dcae72,#b7834a);border:2px solid #8a5a2b}
.kg-pk .box2 .bx:after{content:'';position:absolute;left:50%;top:0;height:18px;width:16px;margin-left:-8px;background:rgba(255,255,255,.28)}
.kg-pk .box2 .lid{position:absolute;left:0;right:0;top:22px;height:13px;border-radius:4px;background:#c99558;border:2px solid #8a5a2b;transform-origin:6% 50%;transition:transform .35s}
.kg-pk .box2.open .lid{transform:rotate(-24deg) translate(-2px,-12px)}
.kg-pk .box2 .lcd{position:absolute;left:10px;right:10px;bottom:10px;padding:3px 2px;border-radius:5px;background:#0f172a;color:#a7f3d0;text-align:center;font:800 11.5px/1.25 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:16px;overflow-wrap:anywhere}
.kg-pk .box2 .tag2{position:absolute;left:50%;top:-8px;padding:2px 8px;border-radius:6px;background:#7c3aed;color:#fff;font:800 12.5px/1.3 Arial,Helvetica,sans-serif;white-space:nowrap;opacity:0;transform:translateX(-50%) rotate(-6deg);pointer-events:none}
.kg-pk .cubes2{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:190px}
.kg-pk .cubes2 span{width:24px;height:26px;border-radius:6px;display:grid;place-items:center;background:#e0e7ff;color:#3730a3;border:1.5px solid #a5b4fc;font:800 13px/1 "Golos Text",sans-serif;transition:opacity .3s}
.kg-pk .cubes2 span.gone2{opacity:.2}
.kg-pk .msg2{font-size:13px;color:var(--mut);text-align:center;line-height:1.35}
.kg-pk .msg2 b{color:var(--ink)}
.kg-pk .pix2{display:grid;grid-template-columns:repeat(10,12px);gap:1px;padding:3px;border-radius:6px;background:#334155;width:max-content}
.kg-pk .pix2 span{width:12px;height:12px;background:#475569;transition:background .2s}
.kg-pk .pal2{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;max-width:140px}
.kg-pk .pal2 span{width:12px;height:12px;border-radius:3px;border:1px solid rgba(0,0,0,.25)}
.kg-pk .pal2 .grad2{width:130px;height:12px;border-radius:6px;background:linear-gradient(90deg,#ef4444,#f59e0b,#facc15,#22c55e,#06b6d4,#3b82f6,#a855f7,#ec4899)}
.kg-pk .wave2{display:block;width:100%;max-width:320px;height:auto;margin:0 auto}
.kg-pk .wave2 .ax2{stroke:var(--line);stroke-width:1.5}
.kg-pk .wave2 .wv2{fill:none;stroke:#7c3aed;stroke-width:2.5}
.kg-pk .wave2 .sm2{stroke:#f59e0b;stroke-width:2;opacity:0}
.kg-pk .wave2 .dt2{fill:#f59e0b;opacity:0}
.kg-pk .wave2 text{font:700 12px Arial,Helvetica,sans-serif;fill:var(--mut)}
.kg-pk .tow2{display:flex;justify-content:center;align-items:flex-end;gap:26px;height:150px;margin:4px auto}
.kg-pk .tow2 .tq2{display:flex;flex-direction:column;align-items:center;gap:4px;width:92px}
.kg-pk .tow2 .cl2{width:52px;height:6px;border-radius:8px 8px 0 0;background:repeating-linear-gradient(0deg,#7c3aed 0 9px,#a78bfa 9px 11px)}
.kg-pk .tow2 .cl2.b{background:repeating-linear-gradient(0deg,#0ea5e9 0 9px,#7dd3fc 9px 11px)}
.kg-pk .tow2 b{font-size:13.5px;min-height:18px}
.kg-pk .tow2 small{font-size:12px;color:var(--mut);text-align:center;line-height:1.25}
.kg-pk .seg2{display:flex;justify-content:center;gap:2px;max-width:320px;margin:6px auto}
.kg-pk .seg2 span{flex:1;min-width:0;height:26px;border-radius:5px;background:#7c3aed;color:#fff;display:grid;place-items:center;font:800 10.5px/1 Arial,Helvetica,sans-serif;white-space:nowrap;overflow:hidden}
.kg-pk .seg2 span.more{background:transparent;color:var(--mut);flex:.6}
.kg-pk .hv2{display:grid;gap:8px;max-width:440px;margin:0 auto}
.kg-pk .hv2 .tile{flex-direction:row;justify-content:flex-start;gap:10px;padding:8px 10px;text-align:left}
.kg-pk .hv2 .tile i{font-size:26px;line-height:30px}
.kg-pk .hv2 .tile .tx2{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.kg-pk .hv2 .tile .tx2 b{font-size:13.5px}
.kg-pk .hv2 .hb2{display:block;height:8px;border-radius:4px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin-top:3px}
.kg-pk .hv2 .hb2 em{display:block;height:100%;width:0;background:linear-gradient(90deg,#a78bfa,#7c3aed)}
.kg-pk .hv2 .sz2{font-size:12.5px;font-weight:800;color:var(--ink);min-height:16px}
@container (max-width:520px){
  .kg-pk .belt2{gap:8px}
  .kg-pk .tow2{gap:12px}
  .kg-pk .box2{width:100px}
  .kg-pk .frm2{font-size:12.5px}
}
`);
const GR2 = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
const KZ2 = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ';
const RU2 = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const nums2 = n => Array.from({length:n}, (_, k) => String(k + 1));
const ALPH2 = [
  {N:4, t:'Робот-пылесос понимает 4 команды.', u:'одну команду', g:['↑', '↓', '←', '→']},
  {N:7, t:'Дни недели кодируют двоичным кодом одинаковой длины.', u:'один день', g:['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']},
  {N:8, t:'В алфавите племени Мумбо-Юмбо 8 символов.', g:GR2.slice(0, 8)},
  {N:10, t:'Кодируем цифры от 0 до 9.', u:'одну цифру', g:'0123456789'},
  {N:12, t:'Номер месяца (их 12) кодируют двоичным кодом.', u:'один месяц', g:nums2(12)},
  {N:16, t:'Алфавит планеты Зорг состоит из 16 символов.', g:GR2.slice(0, 16)},
  {N:20, t:'В классе 20 учеников, у каждого свой двоичный номер.', u:'номер ученика', g:nums2(20), sm:1},
  {N:26, t:'В английском алфавите 26 букв.', u:'одну букву', g:'ABCDEFGHIJKLMNOPQRSTUVWXYZ', sm:1},
  {N:32, t:'Робот Бип общается алфавитом из 32 символов.', g:GR2 + '#@&%$+=?', sm:1},
  {N:33, t:'В русском алфавите 33 буквы.', u:'одну букву', g:RU2, sm:1},
  {N:42, t:'В казахском алфавите 42 буквы.', u:'одну букву', g:KZ2, sm:1},
  {N:64, t:'На шахматной доске 64 клетки, номер клетки кодируют двоичным кодом.', u:'номер клетки', chess:1},
];
const WGT2 = [
  i => `Вес одного символа алфавита — ${i} ${K.plural(i, ['бит', 'бита', 'бит'])}. Сколько символов в алфавите (мощность N)?`,
  i => `На табло ${i} ${K.plural(i, ['лампочка', 'лампочки', 'лампочек'])}, каждая горит или не горит. Сколько разных сигналов можно показать?`,
  i => `Замок открывается кодом из ${i} ${K.plural(i, ['переключателя', 'переключателей', 'переключателей'])} «вверх / вниз». Сколько разных кодов существует?`,
];
const BU2 = {'бит':1, 'байт':8, 'Кбайт':8192, 'Мбайт':8388608};
const sz2 = (bits, u) => nf(bits / BU2[u]) + ' ' + u;
const isInt2 = x => Number.isInteger(x) && x > 0;
/* варианты ответа одной единицы измерения: right и ошибочные объёмы в битах */
function vol4(rightBits, wrongBits, u){
  const r = sz2(rightBits, u), c = uniq(wrongBits.filter(b => isInt2(b / BU2[u]) && b !== rightBits).map(b => sz2(b, u)));
  return fill4(r, c, () => sz2(rightBits * K.pick([2, 4, 16]) / K.pick([1, 2]), u)).filter(Boolean);
}
const bestU2 = bits => bits % 8192 === 0 && bits >= 8192 ? 'Кбайт' : bits % 8 === 0 ? 'байт' : 'бит';
function boxV(){
  const lcd = h('div', {class:'lcd'}, '0 бит'), tag = h('div', {class:'tag2'}), el = h('div', {class:'box2'}, h('div', {class:'bx'}), h('div', {class:'lid'}), lcd, tag);
  return {el, lcd, tag};
}
/* загрузка в коробку: счётчик бит и перевод в нужную единицу */
async function boxFill(B, bits, u){
  B.el.classList.add('open');
  await countTo(B.lcd, 0, bits, 900, n => nf(n) + ' бит');
  if (u !== 'бит'){ await K.wait(380); B.lcd.textContent = nf(bits / 8) + ' байт'; K.pop(B.lcd); }
  if (u === 'Кбайт' || u === 'Мбайт'){ await K.wait(380); B.lcd.textContent = nf(bits / 8192) + ' Кбайт'; K.pop(B.lcd); }
  if (u === 'Мбайт'){ await K.wait(380); B.lcd.textContent = nf(bits / 8388608) + ' Мбайт'; K.pop(B.lcd); }
  await K.wait(250);
  B.el.classList.remove('open');
  B.tag.textContent = sz2(bits, u);
  K.anim(B.tag, [{opacity:0, transform:'translateX(-50%) rotate(-6deg) scale(1.8)'}, {opacity:1, transform:'translateX(-50%) rotate(-6deg) scale(1)'}], {duration:380, easing:'cubic-bezier(.3,1.3,.6,1)', fill:'forwards'});
  K.burst(B.el, 10);
}
/* мини-картинка 10×10 и палитра */
function picV(N){
  const P = N <= 16 ? (N === 2 ? ['#111827', '#f8fafc'] : N === 4 ? ['#111827', '#f8fafc', '#ef4444', '#3b82f6'] : Array.from({length:N}, (_, k) => `hsl(${Math.round(k * 360 / N)} 75% ${k % 2 ? 62 : 48}%)`)) : null;
  const col = (x, y) => {
    const v = Math.sin(x * .7) + Math.cos(y * .6) + Math.sin((x + y) * .35);
    if (P) return P[Math.min(P.length - 1, Math.max(0, Math.floor((v + 3) / 6 * P.length)))];
    return `hsl(${Math.round(200 + v * 50 + x * 6)} 72% ${Math.round(48 + y * 2)}%)`;
  };
  const cells = [], grid = h('div', {class:'pix2'});
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++){ const c = h('span'); c._c = col(x, y); c._d = x + y; cells.push(c); grid.append(c); }
  const pal = h('div', {class:'pal2'}, ...(P ? P.map(c => h('span', {style:`background:${c}`})) : [h('span', {class:'grad2'})]));
  const paint = async () => { for (let d = 0; d <= 18; d++){ cells.filter(c => c._d === d).forEach(c => { c.style.background = c._c; }); await K.wait(45); } };
  return {grid, pal, paint};
}
/* звуковая волна с отсчётами */
function waveV(k){
  const W = 300, H = k === 2 ? 132 : 72, sv = K.s('svg', {class:'wave2', viewBox:`0 0 ${W} ${H + 14}`});
  const sticks = [];
  for (let c = 0; c < k; c++){
    const y0 = 36 + c * 62, f = x => y0 - Math.sin(x / 19 + c) * 18 - Math.sin(x / 7.3 + c * 2) * 7;
    let d = ''; for (let x = 28; x <= W - 6; x += 3) d += (x === 28 ? 'M' : 'L') + x + ' ' + f(x).toFixed(1);
    sv.append(K.s('line', {class:'ax2', x1:28, y1:y0, x2:W - 4, y2:y0}), K.s('path', {class:'wv2', d}));
    if (k === 2) sv.append(K.s('text', {x:4, y:y0 + 4, text:c ? 'П' : 'Л'}));
    for (let x = 34; x <= W - 8; x += 12){ const y = f(x); sticks.push([K.s('line', {class:'sm2', x1:x, y1:y0, x2:x, y2:y}), K.s('circle', {class:'dt2', cx:x, cy:y, r:2.6})]); }
  }
  sticks.forEach(([a, b]) => sv.append(a, b));
  sv.append(K.s('text', {x:W / 2, y:H + 10, 'text-anchor':'middle', text:'время →'}));
  const sample = async () => { for (const [a, b] of sticks){ a.style.opacity = 1; b.style.opacity = 1; await K.wait(k === 2 ? 14 : 26); } };
  return {sv, sample};
}

ENT.game('pack', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m2 kg-pk', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.alph = shuffle(ALPH2.slice()); st.wq = shuffle(WGT2.slice());
    const plan = ['alpha', 'text', 'pic', 'weight', 'snd', 'heavy', 'find', 'cmp'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({alpha, text, pic, weight, snd, heavy, find, cmp})[kind](next); },
      () => g.finish({say:'Главные формулы: N = 2<sup>i</sup> (мощность алфавита и вес символа), I = K · i (объём текста), картинка: I = ширина · высота · i, где цветов N = 2<sup>i</sup>; звук: I = частота · разрядность · время · каналы. 1 байт = 8 бит, 1 Кбайт = 1024 байта.'}));
  }
  /* ---------- мощность алфавита → вес символа ---------- */
  function alpha(done){
    const Q = st.alph.pop(), i = Math.ceil(Math.log2(Q.N));
    F.ask.innerHTML = `${Q.t} Сколько бит нужно на ${Q.u || 'один символ'} (наименьшее число)?`;
    const box = h('div', {class:'alp2' + (Q.chess ? ' chess' : Q.sm ? ' sm' : '')});
    const chips = Q.chess ? Array.from({length:64}, (_, k) => h('span', {class:((k >> 3) + k) % 2 ? 'dk' : ''})) : Array.from(Q.g).map(c => h('span', {}, c));
    box.append(...chips);
    const bits = h('div', {class:'bits2'}), cnt = h('div', {class:'cnt2'});
    F.scene.append(box, bits, cnt);
    const opts = fill4(i, [i - 1, i + 1, Math.round(Q.N / 2), Q.N > 8 ? i + 2 : null].filter(x => x > 0 && x !== i), () => K.rint(1, 9));
    const bx = choose(g, st, opts, String(i), async ok => {
      for (let k = 1; k <= i; k++){
        const b = h('i', {}, ''); bits.append(b); b.classList.add('on'); K.pop(b, 1.3);
        const codes = 2 ** k, lit = Math.min(codes, Q.N);
        cnt.innerHTML = `${k} ${K.plural(k, ['бит', 'бита', 'бит'])} → 2<sup>${k}</sup> = <b>${codes}</b> ${K.plural(codes, ['код', 'кода', 'кодов'])}` + (codes >= Q.N ? ' — хватает ✓' : ' — мало');
        const fresh = chips.slice(0, lit).filter(c => !c.classList.contains('on'));
        for (const c of fresh){ c.classList.add('on'); if (fresh.length < 12) await K.wait(30); }
        if (fresh.length >= 12) await K.wait(200);
        await K.wait(k < i ? 520 : 200);
      }
      F.note.innerHTML = 2 ** i === Q.N
        ? `N = 2<sup>i</sup>: ${Q.N} = 2<sup>${i}</sup>, значит, i = <b>${i} ${K.plural(i, ['бит', 'бита', 'бит'])}</b>.`
        : `${Q.N} — не степень двойки. 2<sup>${i - 1}</sup> = ${2 ** (i - 1)} — мало, 2<sup>${i}</sup> = ${2 ** i} — хватает. Берём ближайшую большую степень: i = <b>${i} ${K.plural(i, ['бит', 'бита', 'бит'])}</b>.`;
      K.after(g, st, ok, 'Верно!', `Нужно ${i} ${K.plural(i, ['бит', 'бита', 'бит'])}.`, done, 2600);
    });
    F.area.append(bx);
    g.say('Каждый новый бит удваивает число разных кодов.');
  }
  /* ---------- вес символа → мощность ---------- */
  function weight(done){
    const i = K.pick([3, 4, 5, 6, 7, 8]), N = 2 ** i, q = st.wq.pop() || WGT2[0];
    F.ask.innerHTML = q(i);
    const bits = h('div', {class:'bits2'}, ...Array.from({length:i}, () => h('i', {}, '0'))), cnt = h('div', {class:'cnt2'}, 'перебираю коды…');
    F.scene.append(bits, cnt);
    let run = true, v = 0;
    (async () => { while (run && bits.isConnected){ [...bits.children].forEach((b, k) => { const on = (v >> (i - 1 - k)) & 1; b.textContent = on; b.classList.toggle('on', !!on); }); v = (v + 1) % N; await K.wait(160); } })();
    const box = choose(g, st, fill4(N, [i * i, 2 * i, 2 ** (i - 1), 2 ** (i + 1)]), String(N), async ok => {
      run = false; await K.wait(200);
      [...bits.children].forEach(b => { b.textContent = '1'; b.classList.add('on'); });
      const b = h('b'); cnt.replaceChildren(Array(i).fill('2').join(' · ') + ' = ', b);
      await countTo(b, 1, N, 900);
      F.note.innerHTML = `Каждый бит — 2 варианта (0 или 1). ${i} ${K.plural(i, ['бит', 'бита', 'бит'])} дают N = 2<sup>${i}</sup> = <b>${N}</b> разных кодов. Это формула Хартли N = 2<sup>i</sup>.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${N}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Посчитайте, сколько разных комбинаций из нулей и единиц.');
  }
  /* ---------- объём текста I = K · i ---------- */
  function text(done){
    let i, Kc, u, pages = null;
    const r = Math.random();
    if (r < .3){ i = K.pick([8, 16]); pages = [K.pick([2, 4, 8]), K.pick([32, 40, 64]), K.pick([32, 64])]; Kc = pages[0] * pages[1] * pages[2]; u = bestU2(Kc * i) === 'Кбайт' ? 'Кбайт' : 'байт'; }
    else if (r < .65){ i = K.pick([2, 4, 8]); Kc = 8192 * K.pick([1, 2, 3, 4]) / i; u = 'Кбайт'; }
    else { i = K.pick([3, 4, 5, 6, 7]); Kc = K.pick([16, 24, 32, 40, 48, 64, 80, 96, 120, 128, 160, 200]); u = (Kc * i) % 8 ? 'бит' : K.pick(['бит', 'байт']); }
    const N = 2 ** i, bits = Kc * i;
    const enc = i === 8 ? '8-битной кодировке (256 символов)' : i === 16 ? '16-битной кодировке Unicode' : `алфавитом из ${N} символов`;
    F.ask.innerHTML = pages
      ? `Текст: ${pages[0]} ${K.plural(pages[0], ['страница', 'страницы', 'страниц'])} по ${pages[1]} ${K.plural(pages[1], ['строке', 'строки', 'строк'])}, в строке ${pages[2]} ${K.plural(pages[2], ['символ', 'символа', 'символов'])}, записан в ${enc}. Каков объём текста в ${u === 'Кбайт' ? 'килобайтах' : 'байтах'}?`
      : `Сообщение из ${nf(Kc)} символов записано ${i >= 8 ? 'в ' + enc : enc}. Каков его объём в ${u === 'бит' ? 'битах' : u === 'байт' ? 'байтах' : 'килобайтах'}?`;
    const glyphs = i >= 8 ? Array.from('ПРИВЕТ!!') : Array.from(shuffle(Array.from(GR2.slice(0, Math.min(N, 24))))).slice(0, 8);
    const cubes = h('div', {class:'cubes2'}, ...glyphs.slice(0, 8).map(c => h('span', {}, c)));
    const B = boxV();
    F.scene.append(h('div', {class:'belt2'}, h('div', {class:'src2'}, cubes, h('div', {class:'msg2', html:`K = <b>${nf(Kc)}</b> символов<br>${i >= 8 ? 'i = ?' : `N = ${N} → i = ?`}`})), B.el));
    const frm = h('div', {class:'frm2'}); F.scene.append(frm);
    const wrong = [Kc * N, bits * 8, bits / 8, Kc * (i + 1), Kc * (i - 1), u === 'Кбайт' ? bits * 1.024 : null].filter(Boolean);
    const box = choose(g, st, vol4(bits, wrong, u), sz2(bits, u), async ok => {
      B.el.classList.add('open');
      for (const c of [...cubes.children].slice(0, 4)){ await chipFly(g.root, c, B.el, `${c.textContent} = ${i} бит`, {ms:420, pop:false}); c.classList.add('gone2'); }
      [...cubes.children].forEach(c => c.classList.add('gone2'));
      frm.innerHTML = `I = K · i = ${pages ? pages.join(' · ') : nf(Kc)} · ${i} = <b>${nf(bits)} бит</b>` + (u === 'бит' ? '' : u === 'байт' ? ` = ${nf(bits / 8)} байт` : ` = ${nf(bits / 8)} байт = ${nf(bits / 8192)} Кбайт`);
      await boxFill(B, bits, u);
      F.note.innerHTML = `Вес символа i = ${i} ${K.plural(i, ['бит', 'бита', 'бит'])}${i < 8 ? ` (${N} = 2<sup>${i}</sup>)` : ''}. Объём I = K · i. Перевод: 1 байт = 8 бит, 1 Кбайт = 1024 байта.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${sz2(bits, u)}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Сначала найдите вес одного символа, потом умножьте на количество символов.');
  }
  /* ---------- картинка: I = W · H · i ---------- */
  async function pic(done){
    const S = K.pick([[64, 64], [128, 128], [128, 64], [256, 128], [256, 256], [512, 256], [640, 480], [800, 600], [1024, 768], [1024, 512]]);
    let i = K.pick([1, 2, 4, 8, 16]); if (S[0] * S[1] * i % 8192) i = 8;
    const N = 2 ** i, bits = S[0] * S[1] * i, u = bits % 8192 === 0 ? 'Кбайт' : 'байт';
    F.ask.innerHTML = `Картинка ${S[0]} × ${S[1]} пикселей, в палитре ${nf(N)} ${K.plural(N, ['цвет', 'цвета', 'цветов'])}. Сколько ${u === 'Кбайт' ? 'килобайт' : 'байт'} она займёт?`;
    const P = picV(N), B = boxV();
    F.scene.append(h('div', {class:'belt2'}, h('div', {class:'src2'}, P.grid, P.pal, h('div', {class:'msg2', html:`${S[0]} × ${S[1]}, N = ${nf(N)}`})), B.el));
    const frm = h('div', {class:'frm2'}); F.scene.append(frm);
    P.paint();
    const wrong = [S[0] * S[1] * N, bits * 8, bits * 2, bits / 2, S[0] * S[1] * 8 * 8];
    const box = choose(g, st, vol4(bits, wrong, u), sz2(bits, u), async ok => {
      await chipFly(g.root, P.grid, B.el, `🖼️ ${S[0]}×${S[1]}`, {ms:600, pop:false});
      frm.innerHTML = `i = ${i} ${K.plural(i, ['бит', 'бита', 'бит'])} (${nf(N)} = 2<sup>${i}</sup>) · I = ${S[0]} · ${S[1]} · ${i} = <b>${nf(bits)} бит</b>`;
      await boxFill(B, bits, u);
      F.note.innerHTML = `Сначала глубина цвета: N = 2<sup>i</sup> → i = ${i}. Объём I = ширина · высота · i = ${nf(bits)} бит = ${nf(bits / 8)} байт${u === 'Кбайт' ? ` = ${nf(bits / 8192)} Кбайт` : ''}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${sz2(bits, u)}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Каждый пиксель хранит номер своего цвета: i бит.');
  }
  /* ---------- звук: f · b · t · k ---------- */
  function snd(done){
    let f, b, t, k, kb;
    for (let n = 0; n < 200; n++){
      f = K.pick([8, 16, 24, 32, 44, 48]); b = K.pick([8, 16, 24]); t = K.pick([2, 4, 8, 10, 16, 32]); k = K.pick([1, 2]);
      kb = 125 * f * b * t * k / 1024;
      if (isInt2(kb) && kb <= 4000) break;
    }
    const bits = f * 1000 * b * t * k;
    F.ask.innerHTML = `Звук записан в режиме <b>${k === 1 ? 'моно' : 'стерео'}</b>: частота ${f} кГц, разрядность ${b} бит, длительность ${t} с. Каков объём файла в Кбайтах?`;
    const W = waveV(k), B = boxV();
    F.scene.append(h('div', {class:'belt2 wr2'}, h('div', {class:'src2', style:'flex:1 1 230px;max-width:320px'}, W.sv, h('div', {class:'msg2', html:`${k === 1 ? '🎧 1 канал' : '🎧 2 канала'} · ${f} кГц = ${nf(f * 1000)} отсчётов в секунду`})), B.el));
    const frm = h('div', {class:'frm2'}); F.scene.append(frm);
    W.sample();
    const wrong = [f * 1024 * b * t * k, k === 1 ? bits * 2 : bits / 2, bits * 8, f * 1000 * b * t];
    const box = choose(g, st, vol4(bits, wrong.filter(x => x !== bits), 'Кбайт'), sz2(bits, 'Кбайт'), async ok => {
      await chipFly(g.root, W.sv, B.el, `🎵 ${t} с`, {ms:600, pop:false});
      frm.innerHTML = `I = ${nf(f * 1000)} · ${b} · ${t} · ${k} = <b>${nf(bits)} бит</b> = ${nf(bits / 8)} байт`;
      await boxFill(B, bits, 'Кбайт');
      F.note.innerHTML = `I = частота (Гц) · разрядность (бит) · время (с) · каналы. ${f} кГц = ${nf(f * 1000)} Гц; ${k === 1 ? 'моно — 1 канал' : 'стерео — 2 канала'}. Потом делим на 8 (байты) и на 1024 (Кбайты).`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${sz2(bits, 'Кбайт')}.`, done, 2900);
    });
    F.area.append(box);
    g.say('Оранжевые палочки — отсчёты: столько раз в секунду измеряют звук.');
  }
  /* ---------- какой файл тяжелее (нажатие) ---------- */
  function heavy(done){
    let L;
    for (let n = 0; n < 300; n++){
      const tx = {i:'📄', K:K.pick([1024, 2048, 4096, 8192, 10240]), e:K.pick([8, 16])}, S = K.pick([[128, 128], [256, 256], [320, 240], [640, 480], [800, 600]]), c = K.pick([2, 16, 256, 65536]);
      const s = {f:K.pick([8, 16, 32, 44]), b:K.pick([8, 16]), t:K.pick([1, 2, 5, 10]), k:K.pick([1, 2])};
      L = [
        {k:'t', i:'📄', b:'Текст', s:`${nf(tx.K)} символов, ${tx.e === 8 ? '8 бит на символ' : 'Unicode, 16 бит'}`, bits:tx.K * tx.e},
        {k:'p', i:'🖼️', b:'Картинка', s:`${S[0]} × ${S[1]}, ${nf(c)} ${K.plural(c, ['цвет', 'цвета', 'цветов'])}`, bits:S[0] * S[1] * Math.log2(c)},
        {k:'s', i:'🎵', b:'Звук', s:`${s.k === 1 ? 'моно' : 'стерео'}, ${s.f} кГц, ${s.b} бит, ${s.t} с`, bits:s.f * 1000 * s.b * s.t * s.k},
      ];
      const v = L.map(x => x.bits).sort((a, b) => b - a);
      if (v[0] >= v[1] * 1.5 && v[1] >= v[2] * 1.2) break;
    }
    L = shuffle(L);
    const max = Math.max(...L.map(x => x.bits)), win = L.find(x => x.bits === max);
    F.ask.innerHTML = 'Какой файл займёт <b>больше всего</b> места? Нажмите на него.';
    const T = {}, list = h('div', {class:'hv2'});
    for (const x of L){
      T[x.k] = h('div', {class:'tile'}, h('i', {}, x.i), h('div', {class:'tx2'}, h('b', {}, x.b), h('small', {}, x.s), h('span', {class:'hb2'}, h('em')), h('span', {class:'sz2'})));
      list.append(T[x.k]);
    }
    F.scene.append(list);
    tapPick(g, st, Object.values(T), T[win.k], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T[win.k].classList.add('ok'); K.shake(el); }
      await Promise.all(L.map(async x => {
        const t = T[x.k], u = x.bits >= 8 * 1048576 ? 'Мбайт' : 'Кбайт', v = x.bits / BU2[u];
        await K.anim(t.querySelector('.hb2 em'), [{width:'0%'}, {width:Math.max(3, x.bits / max * 100) + '%'}], {duration:900, easing:'ease-out', fill:'forwards'});
        t.querySelector('.sz2').textContent = '≈ ' + (v >= 100 ? Math.round(v).toLocaleString('ru-RU') : v.toLocaleString('ru-RU', {maximumFractionDigits:1})) + ' ' + u;
        if (x === win){ K.pop(t); K.burst(t, 10); }
      }));
      F.note.innerHTML = 'Текст: K · i. Картинка: ширина · высота · i (i из N = 2<sup>i</sup>). Звук: частота · разрядность · время · каналы. Звук и картинки обычно намного «тяжелее» текста.';
      K.after(g, st, ok, 'Верно!', `Тяжелее всех: ${win.b.toLowerCase()}.`, done, 3000);
    });
    g.say('Прикиньте объём каждого файла по формулам.');
  }
  /* ---------- обратные задачи ---------- */
  function find(done){
    const mode = K.pick(['N', 'K', 'C']), B = boxV();
    let ask, right, wrong, frmT, noteT, segs, segL, bitsT, u;
    if (mode === 'N'){
      const i = K.pick([2, 3, 4, 5, 6, 7]), Kc = K.pick([16, 24, 32, 40, 64, 80, 120, 160]) * (i % 2 ? 8 : 4), bytes = Kc * i / 8;
      ask = `Сообщение из ${nf(Kc)} символов занимает ${nf(bytes)} байт. Какова мощность алфавита?`;
      right = 2 ** i; wrong = [i, 2 ** (i + 1), 2 ** (i - 1), 2 * i];
      bitsT = bytes * 8; u = 'байт'; segs = 8; segL = i;
      frmT = `i = I / K = ${nf(bytes)} · 8 / ${nf(Kc)} = <b>${i} ${K.plural(i, ['бит', 'бита', 'бит'])}</b> → N = 2<sup>${i}</sup> = <b>${2 ** i}</b>`;
      noteT = `Переводим объём в биты и делим на число символов — получаем вес одного символа i. Мощность алфавита N = 2<sup>i</sup>.`;
    } else if (mode === 'K'){
      const i = K.pick([2, 4, 8]), x = K.pick([1, 2, 3, 4]), Kc = x * 8192 / i, Nn = 2 ** i;
      ask = `Текст записан алфавитом из ${Nn} символов и занимает ${x} Кбайт. Сколько в нём символов?`;
      right = Kc; wrong = [x * 8192 / Nn, x * 1024 / i, Kc * 2, x * 1000 * 8 / i];
      bitsT = x * 8192; u = 'Кбайт'; segs = 8; segL = i;
      frmT = `i = ${i} (${Nn} = 2<sup>${i}</sup>); K = I / i = ${x} · 1024 · 8 / ${i} = <b>${nf(Kc)}</b>`;
      noteT = 'K = I / i: объём в битах делим на вес одного символа.';
    } else {
      const S = K.pick([[64, 64], [128, 128], [256, 256], [256, 128], [512, 256]]), i = K.pick([1, 2, 4, 8]), x = S[0] * S[1] * i / 8192;
      ask = `Картинка ${S[0]} × ${S[1]} пикселей занимает ${nf(x)} Кбайт. Сколько цветов в её палитре (наибольшее)?`;
      right = 2 ** i; wrong = [i, 2 ** (i + 1), 2 * i, 2 ** i * 8];
      bitsT = x * 8192; u = 'Кбайт'; segs = 8; segL = i;
      frmT = `i = ${nf(x)} · 1024 · 8 / (${S[0]} · ${S[1]}) = <b>${i} ${K.plural(i, ['бит', 'бита', 'бит'])}</b> на пиксель → N = 2<sup>${i}</sup> = <b>${2 ** i}</b>`;
      noteT = 'Объём в битах делим на число пикселей — получаем глубину цвета i. Цветов в палитре N = 2<sup>i</sup>.';
    }
    F.ask.innerHTML = ask;
    B.tag.textContent = sz2(bitsT, u); B.tag.style.opacity = 1; B.lcd.textContent = '???';
    const bar = h('div', {class:'seg2'}), frm = h('div', {class:'frm2'});
    F.scene.append(h('div', {class:'belt2'}, B.el), bar, frm);
    const box = choose(g, st, fill4(right, wrong.filter(x => isInt2(x) && x !== right), () => right * K.pick([2, 4]) / K.pick([1, 8])).map(x => nf(+x)), nf(right), async ok => {
      B.el.classList.add('open');
      await countTo(B.lcd, bitsT / BU2[u], bitsT, 700, n => nf(n) + ' бит');
      for (let n = 0; n < segs; n++){ const s = h('span', {}, mode === 'K' ? '' : segL); bar.append(s); K.appear(s); await K.wait(70); }
      bar.append(h('span', {class:'more'}, '…'));
      if (mode === 'K') [...bar.children].forEach(s => { if (!s.classList.contains('more')) s.textContent = segL; });
      bar.after(h('div', {class:'msg2', html:`каждый кусочек — ${mode === 'C' ? 'один пиксель' : 'один символ'}: <b>${segL} бит</b>`}));
      frm.innerHTML = frmT;
      F.note.innerHTML = noteT;
      K.after(g, st, ok, 'Верно!', `Правильно: ${nf(right)}.`, done, 3000);
    });
    F.area.append(box);
    g.say('Откройте коробку: объём делится на одинаковые кусочки.');
  }
  /* ---------- во сколько раз больше ---------- */
  function cmp(done){
    const P = K.pick([[64, 32], [256, 16], [16, 4], [64, 8], [256, 4], [8, 2], [32, 4], [64, 4], [16, 2], [256, 2], [128, 2]]);
    const Kc = K.pick([10, 20, 35, 50, 70, 100, 120]), i1 = Math.log2(P[0]), i2 = Math.log2(P[1]);
    const fx = v => (Math.round(v * 100) / 100).toLocaleString('ru-RU');
    F.ask.innerHTML = `Два сообщения по ${Kc} символов. Первое записано алфавитом из ${P[0]} символов, второе — из ${P[1]}. Во сколько раз объём первого больше?`;
    const tw = (cls, N, i) => { const c = h('div', {class:'cl2' + cls}), b = h('b'); return {c, b, el:h('div', {class:'tq2'}, b, c, h('small', {}, `N = ${N}`))}; };
    const A = tw('', P[0], i1), Bt = tw(' b', P[1], i2);
    F.scene.append(h('div', {class:'tow2'}, A.el, Bt.el));
    const lab = v => 'в ' + fx(v) + ' ' + (Number.isInteger(v) && v % 10 >= 2 && v % 10 <= 4 && (v % 100 < 12 || v % 100 > 14) ? 'раза' : Number.isInteger(v) ? 'раз' : 'раза');
    const opts = uniq([lab(i1 / i2), lab(P[0] / P[1]), lab(i1 - i2 || 3), lab((i1 + 1) / i2)]).slice(0, 4);
    while (opts.length < 4) opts.push(lab(i1 / i2 + opts.length));
    const box = choose(g, st, shuffle(opts), lab(i1 / i2), async ok => {
      const max = Kc * Math.max(i1, i2);
      A.b.textContent = `${Kc} · ${i1} = ${Kc * i1} бит`; Bt.b.textContent = `${Kc} · ${i2} = ${Kc * i2} бит`;
      await Promise.all([K.anim(A.c, [{height:'6px'}, {height:Math.round(120 * Kc * i1 / max) + 'px'}], {duration:900, easing:'ease-out', fill:'forwards'}),
        K.anim(Bt.c, [{height:'6px'}, {height:Math.round(120 * Kc * i2 / max) + 'px'}], {duration:900, easing:'ease-out', fill:'forwards'})]);
      K.pop(A.el);
      F.note.innerHTML = `Веса символов: ${P[0]} = 2<sup>${i1}</sup> → ${i1} ${K.plural(i1, ['бит', 'бита', 'бит'])}, ${P[1]} = 2<sup>${i2}</sup> → ${i2} ${K.plural(i2, ['бит', 'бита', 'бит'])}. Длина одинаковая, поэтому отношение объёмов = ${i1} : ${i2} = <b>${fx(i1 / i2)}</b>. Мощности (${P[0]} : ${P[1]}) сравнивать нельзя!`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${lab(i1 / i2)}.`, done, 3000);
    });
    F.area.append(box);
    g.say('Сравнивайте веса символов, а не мощности алфавитов.');
  }
  g.start();
}});

/* ===================== 2-4 Машина перевода: деление, развёрнутая форма, триады и тетрады, двоичная арифметика ===================== */
K.css('kg-sy-css', `
.kg-sy .lcd3{display:flex;justify-content:center;align-items:baseline;flex-wrap:wrap;margin:8px auto 2px;padding:6px 14px;border-radius:10px;background:#0f172a;color:#a7f3d0;font:800 22px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;width:max-content;max-width:100%;min-width:90px;min-height:42px;box-sizing:border-box;letter-spacing:1px}
.kg-sy .lcd3 sub{font-size:12px;color:#94a3b8;letter-spacing:0;margin-left:2px}
.kg-sy .lcd3 .q3{color:#64748b}
.kg-sy .lad3{display:grid;grid-template-columns:auto auto;justify-content:center;align-items:center;column-gap:12px;row-gap:4px;margin:0 auto 2px;font:700 15px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .lad3 .dv3{white-space:nowrap;text-align:right}
.kg-sy .lad3 .dv3 i{font-style:normal;color:var(--mut);font-size:13px}
.kg-sy .rm3{min-width:30px;height:26px;padding:0 6px;border-radius:8px;display:grid;place-items:center;background:#fef3c7;color:#92400e;border:2px solid #f59e0b;white-space:nowrap;box-sizing:border-box;font:800 15px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;transition:background .2s,color .2s,box-shadow .2s}
.kg-sy .rm3.on{background:#f59e0b;color:#fff;box-shadow:0 0 10px rgba(245,158,11,.7)}
.kg-sy .dgs3{display:flex;justify-content:center;flex-wrap:wrap;gap:5px;margin:4px auto}
.kg-sy .dg3{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:34px}
.kg-sy .dg3 small{font:700 12px/1 Arial,Helvetica,sans-serif;color:var(--mut);min-height:14px}
.kg-sy .dg3 b{width:34px;height:40px;border-radius:9px;display:grid;place-items:center;background:var(--card);border:2px solid var(--line);font:800 20px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;transition:border-color .2s,background .2s}
.kg-sy .dg3.z b{color:var(--mut)}
.kg-sy .dg3 em{font:700 11.5px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;font-style:normal;color:#7c3aed;min-height:15px;white-space:nowrap}
.kg-sy .dg3.lit b{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-sy .dg3.tg3 b{border-color:#f59e0b;background:rgba(245,158,11,.16)}
.kg-sy .sum3{text-align:center;font:700 15px/1.5 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:22px;max-width:560px;margin:2px auto;overflow-wrap:anywhere}
.kg-sy .sum3 b{color:#7c3aed}
.kg-sy .grp3{display:flex;justify-content:center;flex-wrap:wrap;gap:0;margin:6px auto;transition:gap .3s}
.kg-sy .gp3{display:flex;flex-direction:column;align-items:center;gap:5px;padding:4px 0;border:2px solid transparent;border-radius:10px;transition:padding .3s,background .3s,border-color .3s}
.kg-sy .gp3 .bt3{display:flex}
.kg-sy .gp3 .bt3.hid{visibility:hidden}
.kg-sy .gp3 .bt3 span{width:19px;height:28px;display:grid;place-items:center;font:800 17px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .gp3 .bt3 span.pad3{display:none;color:#94a3b8}
.kg-sy .gp3 .bt3 span.del3{color:#94a3b8;text-decoration:line-through}
.kg-sy .gp3 .lb3{font:800 18px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#fff;background:#7c3aed;border-radius:7px;padding:4px 9px;visibility:hidden}
.kg-sy .grp3 .lb3.on{visibility:visible}
.kg-sy .grp3.sep{gap:6px}
.kg-sy .grp3.sep .gp3{padding:4px;background:rgba(124,58,237,.09);border-color:#a78bfa}
.kg-sy .grp3.sep .gp3:nth-child(even){background:rgba(14,165,233,.09);border-color:#7dd3fc}
.kg-sy .grp3 .gp3:nth-child(even) .lb3{background:#0284c7}
.kg-sy .grp3.sep .pad3{display:grid}
.kg-sy .col3{display:grid;justify-content:center;margin:4px auto;font:800 20px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .col3 span{width:24px;height:30px;display:grid;place-items:center}
.kg-sy .col3 .cy3{height:20px;font-size:13px;color:#dc2626}
.kg-sy .col3 .ln3{grid-column:1/-1;width:auto;height:3px;margin:2px 0;background:var(--ink);border-radius:2px}
.kg-sy .col3 .rs3{color:#7c3aed}
.kg-sy .col3 .now3{background:rgba(245,158,11,.18);border-radius:6px}
.kg-sy .fr3{display:grid;justify-content:center;gap:4px;margin:4px auto;font:700 15px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .fr3 div{display:flex;align-items:center;gap:10px;justify-content:space-between}
.kg-sy .cm3 .tile b{font:800 18px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .cm3 .tile b sub{font-size:11px;color:var(--mut)}
.kg-sy .cm3 .tile .vv3{font-size:14px;font-weight:800;color:#7c3aed;min-height:20px}
.kg-sy .cm3 .hb3{display:block;width:100%;height:8px;border-radius:4px;background:var(--bg);border:1px solid var(--line);overflow:hidden}
.kg-sy .cm3 .hb3 i{display:block;height:100%;width:0;background:linear-gradient(90deg,#a78bfa,#7c3aed)}
.kg-sy .dial3{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:6px auto}
.kg-sy .dial3 span{min-width:34px;padding:5px 6px;border-radius:8px;border:2px solid var(--line);text-align:center;font:800 15px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;opacity:.55;transition:opacity .2s,border-color .2s,background .2s}
.kg-sy .dial3 span.cur3{opacity:1;border-color:#f59e0b;background:rgba(245,158,11,.15)}
.kg-sy .dial3 span.ok3{opacity:1;border-color:#16a34a;background:rgba(34,197,94,.18)}
.kg-sy .try3{text-align:center;font:700 15px/1.4 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:22px}
.kg-sy .rom3{display:flex;justify-content:center;gap:22px;flex-wrap:wrap;margin:4px auto}
.kg-sy .rom3 .ex3{display:flex;flex-direction:column;align-items:center;gap:4px}
.kg-sy .rom3 .ex3>small{font-size:12.5px;color:var(--mut)}
.kg-sy .odo3{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;margin:6px auto}
.kg-sy .odo3 span{width:28px;height:40px;border-radius:7px;background:#0f172a;color:#a7f3d0;display:grid;place-items:center;font:800 21px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .odo3 span.hi3{color:#0f172a;background:#fcd34d}
.kg-sy .evn3{display:grid;grid-template-columns:auto auto;justify-content:center;gap:4px 14px;font:700 15px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-sy .evn3 u{text-decoration:none;color:#fff;background:#7c3aed;border-radius:4px;padding:0 3px}
@container (max-width:520px){
  .kg-sy .lad3{font-size:13.5px;column-gap:8px}
  .kg-sy .dg3{min-width:28px}
  .kg-sy .dg3 b{width:28px;height:36px;font-size:18px}
  .kg-sy .dg3 em{font-size:10px}
  .kg-sy .gp3 .bt3 span{width:16px;font-size:15px}
  .kg-sy .lcd3{font-size:19px}
  .kg-sy .rom3{gap:12px}
}
`);
const B3 = {2:'двоичную', 8:'восьмеричную', 16:'шестнадцатеричную', 10:'десятичную'};
const B3s = {2:'двоичной', 8:'восьмеричной', 16:'шестнадцатеричной', 10:'десятичной'};
const DG3 = '0123456789ABCDEF';
const tb3 = (n, q) => n.toString(q).toUpperCase();
const sb3 = (s, q) => `${s}<sub>${q}</sub>`;
const hasL3 = n => /[A-F]/.test(tb3(n, 16));
const fx3 = x => Number.isInteger(x) ? x + ',0' : String(x).replace('.', ',');
/* табло: цифры по одной и основание */
function lcd3(){
  const el = h('div', {class:'lcd3'}, h('span', {class:'q3'}, '?'));
  return {el, clear(){ el.replaceChildren(); }, put(t){ const s = h('span', {}, t); el.append(s); K.pop(s, 1.3); return s; }, base(q){ el.append(h('sub', {}, String(q))); }, set(html){ el.innerHTML = html; K.pop(el); }};
}

ENT.game('numsys', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m2 kg-sy', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['div', 'exp', 'tri', 'add', 'cmp', 'base', g.round % 2 ? 'frac' : 'pos', 'fact'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({div, exp, tri, add, cmp, base, frac, pos, fact})[kind](next); },
      () => g.finish({say:'Из десятичной — делим на основание и читаем остатки снизу вверх. В десятичную — развёрнутая форма: цифра · основание<sup>номер</sup>. 2 ↔ 8 — триады, 2 ↔ 16 — тетрады (справа налево). В двоичной: 1 + 1 = 10.'}));
  }
  /* ---------- из десятичной: деление ---------- */
  async function div(done){
    const q = Math.random() < .55 ? 2 : K.pick([8, 16]);
    let n = q === 2 ? K.rint(19, 125) : q === 8 ? K.rint(65, 500) : K.rint(170, 1000);
    while (q === 16 && !hasL3(n)) n = K.rint(170, 1000);
    F.ask.innerHTML = `Переведите ${sb3(n, 10)} в ${B3[q]} систему.`;
    const rows = []; for (let x = n; x > 0; x = Math.floor(x / q)) rows.push([x, Math.floor(x / q), x % q]);
    const lad = h('div', {class:'lad3'}), rms = [], L = lcd3();
    F.scene.append(lad, L.el);
    g.say(`Машина делит на ${q}, пока частное не станет 0.`);
    for (const [a, b, r] of rows){
      const dv = h('div', {class:'dv3', html:`${a} : ${q} = ${b} <i>ост.</i>`}), rm = h('div', {class:'rm3'}, q === 16 && r > 9 ? `${r}=${DG3[r]}` : String(r));
      lad.append(dv, rm); rms.push(rm); K.appear(dv); K.appear(rm);
      await K.wait(300);
      if (!g.alive()) return;
    }
    const right = tb3(n, q), down = rows.map(r => DG3[r[2]]).join(''), numsR = rows.slice().reverse().map(r => String(r[2])).join('');
    const cand = [down !== right ? down : null, q === 16 && numsR !== right ? numsR : null, tb3(n + 1, q), tb3(n - 1, q), q === 2 ? tb3(n ^ 2, 2) : null].filter(Boolean);
    const box = choose(g, st, fill4(right, cand, () => tb3(n + K.rint(2, 9), q)), right, async ok => {
      L.clear();
      for (let k = rms.length - 1; k >= 0; k--){
        rms[k].classList.add('on');
        await chipFly(g.root, rms[k], L.el, DG3[rows[k][2]], {ms:300, pop:false});
        L.put(DG3[rows[k][2]]);
      }
      L.base(q);
      F.note.innerHTML = `Остатки читаем <b>снизу вверх</b>: ${sb3(n, 10)} = ${sb3(right, q)}.` + (q === 16 ? ' Остатки 10–15 записываем буквами A–F.' : '');
      K.after(g, st, ok, 'Верно!', `Правильно: ${sb3(right, q)}.`, done, 2600);
    });
    F.area.append(box);
    g.say('В каком порядке читать остатки?');
  }
  /* ---------- в десятичную: развёрнутая форма ---------- */
  function exp(done){
    const q = K.pick([2, 2, 8, 16]);
    let n = q === 2 ? K.rint(37, 250) : q === 8 ? K.rint(70, 511) : K.rint(40, 1000);
    while (q === 16 && !hasL3(n)) n = K.rint(40, 1000);
    const s = tb3(n, q), L = s.length;
    F.ask.innerHTML = `Чему равно ${sb3(s, q)} в десятичной системе?`;
    const cards = Array.from(s).map((d, k) => h('div', {class:'dg3' + (d === '0' ? ' z' : '')}, h('small', {html:`${q}<sup>${L - 1 - k}</sup>`}), h('b', {}, d), h('em')));
    const sum = h('div', {class:'sum3'});
    F.scene.append(h('div', {class:'dgs3'}, ...cards), sum);
    const rev = parseInt(Array.from(s).reverse().join(''), q), dsum = Array.from(s).reduce((a, d) => a + parseInt(d, 16), 0);
    const box = choose(g, st, fill4(n, [n * q, rev, dsum, n + q, n - 1].filter(x => x > 0 && x !== n)), String(n), async ok => {
      const terms = [];
      for (const [k, d] of Array.from(s).entries()){
        const p = L - 1 - k, v = parseInt(d, 16), c = cards[k];
        c.querySelector('em').textContent = `${v}·${q ** p}`;
        if (v){ c.classList.add('lit'); K.pop(c); terms.push(v * q ** p); }
        await K.wait(260);
      }
      const b = h('b');
      sum.replaceChildren(terms.join(' + ') + ' = ', b);
      await countTo(b, 0, n, 700);
      F.note.innerHTML = `Нумеруем цифры справа налево, начиная с 0 — это степени основания. Каждую цифру умножаем на ${q} в степени её номера и складываем.` + (q === 16 ? ' A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.' : '');
      K.after(g, st, ok, 'Верно!', `Правильно: ${n}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Над каждой цифрой — её вес: основание в степени номера.');
  }
  /* ---------- 2 ↔ 8 и 2 ↔ 16: триады и тетрады ---------- */
  function tri(done){
    const q = K.pick([8, 16]), w = q === 8 ? 3 : 4, to2 = Math.random() < .4;
    let n;
    do { n = to2 ? (q === 8 ? K.rint(64, 511) : K.rint(170, 4000)) : K.rint(q === 8 ? 40 : 70, q === 8 ? 500 : 1000); }
    while ((q === 16 && !hasL3(n)) || (!to2 && tb3(n, 2).length % w === 0 && Math.random() < .8));
    const bin = tb3(n, 2), pad = (w - bin.length % w) % w, P = '0'.repeat(pad) + bin, groups = P.match(new RegExp(`.{${w}}`, 'g')), res = tb3(n, q);
    const grp = h('div', {class:'grp3' + (to2 ? ' sep' : '')}), parts = [];
    groups.forEach((gr, gi) => {
      const bt = h('div', {class:'bt3' + (to2 ? ' hid' : '')}, ...Array.from(gr).map((c, ci) => h('span', {class:gi === 0 && ci < pad ? 'pad3' : ''}, c)));
      const lb = h('div', {class:'lb3' + (to2 ? ' on' : '')}, DG3[parseInt(gr, 2)]);
      const gp = to2 ? h('div', {class:'gp3'}, lb, bt) : h('div', {class:'gp3'}, bt, lb);
      parts.push({gp, bt, lb}); grp.append(gp);
    });
    const L = lcd3();
    F.scene.append(grp, L.el);
    const name = q === 8 ? 'триады' : 'тетрады';
    let right, cand;
    if (!to2){
      F.ask.innerHTML = `Переведите ${sb3(bin, 2)} в ${B3[q]} систему.`;
      right = res;
      const left = bin.match(new RegExp(`.{1,${w}}`, 'g')).map(x => DG3[parseInt(x, 2)]).join('');
      cand = [left !== right ? left : null, tb3(n, q === 8 ? 16 : 8), tb3(n + 1, q), tb3(n - 2, q)].filter(Boolean);
    } else {
      F.ask.innerHTML = `Переведите ${sb3(res, q)} в двоичную систему.`;
      right = bin;
      const short = groups.map(x => parseInt(x, 2).toString(2)).join(''), other = groups.map(x => parseInt(x, 2).toString(2).padStart(w === 3 ? 4 : 3, '0')).join('').replace(/^0+/, '');
      cand = [short !== right ? short : null, other !== right ? other : null, tb3(n ^ 4, 2), tb3(n ^ 1, 2)].filter(Boolean);
    }
    const box = choose(g, st, fill4(right, cand, () => tb3(n + K.rint(2, 9), to2 ? 2 : q)), right, async ok => {
      L.clear();
      if (!to2){
        grp.classList.add('sep');
        await K.wait(350);
        for (let k = parts.length - 1; k >= 0; k--){ parts[k].lb.classList.add('on'); K.pop(parts[k].lb, 1.25); await K.wait(300); }
        L.set(sb3(res, q));
      } else {
        for (const p of parts){ p.bt.classList.remove('hid'); K.appear(p.bt); await K.wait(320); }
        if (pad){ [...parts[0].bt.children].slice(0, pad).forEach(s => s.classList.add('del3')); await K.wait(300); }
        L.set(sb3(bin, 2));
      }
      F.note.innerHTML = `${q} = 2<sup>${w}</sup>, поэтому одна ${q === 8 ? 'восьмеричная' : 'шестнадцатеричная'} цифра — это ${w} ${K.plural(w, ['бит', 'бита', 'бит'])} (${name}). ` +
        (to2 ? 'Каждую цифру заменяем её группой из ' + w + ' бит, ведущие нули слева можно отбросить.' : `Делим двоичное число на ${name} <b>справа налево</b>, слева дописываем нули.`);
      K.after(g, st, ok, 'Верно!', `Правильно: ${sb3(right, to2 ? 2 : q)}.`, done, 2700);
    });
    F.area.append(box);
    g.say(`${q} = 2<sup>${w}</sup>: каждая цифра — группа из ${w} бит.`);
  }
  /* ---------- сложение в двоичной системе ---------- */
  function add(done){
    let a, b;
    do { a = K.rint(5, 31); b = K.rint(3, 31); } while (!(a & b) || a === b);
    const A = tb3(a, 2), Bs = tb3(b, 2), S = tb3(a + b, 2), W = S.length;
    F.ask.innerHTML = `Сложите в двоичной системе: ${sb3(A, 2)} + ${sb3(Bs, 2)}`;
    const grid = h('div', {class:'col3', style:`grid-template-columns:repeat(${W + 1},24px)`});
    const row = (str, cls, sign = '') => { const cells = [h('span', {}, sign)]; for (let k = 0; k < W; k++){ const off = k - (W - str.length); cells.push(h('span', {class:cls}, off >= 0 ? str[off] : '')); } grid.append(...cells); return cells; };
    const carry = row('', 'cy3'), ra = row(A, ''), rb = row(Bs, '', '+');
    grid.append(h('span', {class:'ln3'}));
    const rs = row('', 'rs3');
    F.scene.append(grid);
    const pad = s => s.padStart(W, '0'), dsum = Array.from(pad(A)).map((c, k) => +c + +pad(Bs)[k]).join('').replace(/^0+/, '');
    const box = choose(g, st, fill4(S, [tb3(a ^ b, 2), dsum, tb3(a + b + 1, 2), tb3(a + b - 1, 2)].filter(x => x !== S)), S, async ok => {
      let c = 0;
      for (let k = W; k >= 1; k--){
        const x = +(ra[k].textContent || 0), y = +(rb[k].textContent || 0), s = x + y + c;
        [ra[k], rb[k], rs[k]].forEach(e => e.classList.add('now3'));
        rs[k].textContent = s % 2; K.pop(rs[k], 1.3);
        c = s >= 2 ? 1 : 0;
        if (c && k > 1){ await chipFly(g.root, rs[k], carry[k - 1], '1', {ms:320, color:'#dc2626', pop:false}); carry[k - 1].textContent = '1'; }
        else if (c && k === 1){ /* перенос из старшего разряда уже стоит в сумме */ }
        await K.wait(260);
        [ra[k], rb[k], rs[k]].forEach(e => e.classList.remove('now3'));
      }
      F.note.innerHTML = `0 + 0 = 0, 0 + 1 = 1, <b>1 + 1 = 10</b> (пишем 0, единицу переносим), 1 + 1 + 1 = 11. Проверка: ${a} + ${b} = ${a + b} = ${sb3(S, 2)}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${sb3(S, 2)}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Складывайте столбиком справа налево, помня о переносе.');
  }
  /* ---------- какое число больше (нажатие) ---------- */
  function cmp(done){
    let V;
    do { const c = K.rint(25, 200); V = [c + K.rint(-9, 9), c + K.rint(-9, 9), c + K.rint(-9, 9)]; } while (uniq(V).length < 3);
    const bs = shuffle([2, 8, 16]), max = Math.max(...V);
    F.ask.innerHTML = 'Какое число <b>больше</b>? Нажмите на него.';
    const T = V.map((v, k) => h('div', {class:'tile'}, h('b', {html:sb3(tb3(v, bs[k]), bs[k])}), h('span', {class:'vv3'}), h('span', {class:'hb3'}, h('i'))));
    F.scene.append(h('div', {class:'tl m3 cm3'}, ...T));
    const win = T[V.indexOf(max)];
    tapPick(g, st, T, win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      await Promise.all(T.map(async (t, k) => {
        const vv = t.querySelector('.vv3'), b = h('span');
        vv.replaceChildren('= ', b, h('sub', {}, '10'));
        await Promise.all([countTo(b, 0, V[k], 800), K.anim(t.querySelector('.hb3 i'), [{width:'0%'}, {width:Math.round(V[k] / max * 100) + '%'}], {duration:800, easing:'ease-out', fill:'forwards'})]);
      }));
      K.pop(win);
      F.note.innerHTML = 'Чтобы сравнить числа в разных системах, переведите их в одну систему — удобнее всего в десятичную.';
      K.after(g, st, ok, 'Верно!', `Больше всех: ${sb3(tb3(max, bs[V.indexOf(max)]), bs[V.indexOf(max)])} = ${max}.`, done, 2700);
    });
    g.say('Цифры похожи, а основания разные — переведите в десятичную.');
  }
  /* ---------- найти основание ---------- */
  function base(done){
    let x, a, b, v;
    do { x = K.rint(3, 9); a = K.rint(1, x - 1); b = K.rint(0, x - 1); v = a * x + b; } while (v < 10 || v === a * 10 + b);
    const lo = Math.max(a, b) + 1;
    F.ask.innerHTML = `В какой системе счисления ${a}${b}<sub>x</sub> = ${v}<sub>10</sub>? Найдите основание x.`;
    const dial = h('div', {class:'dial3'}, ...Array.from({length:10 - lo + 1}, (_, k) => h('span', {}, String(lo + k)))), tr = h('div', {class:'try3'});
    F.scene.append(dial, tr);
    const box = choose(g, st, fill4(x, [x - 1, x + 1, x + 2, x - 2].filter(y => y >= 2 && y !== x)), String(x), async ok => {
      for (let q = lo; q <= x; q++){
        const sp = dial.children[q - lo];
        [...dial.children].forEach(e => e.classList.remove('cur3'));
        sp.classList.add(q === x ? 'ok3' : 'cur3'); K.pop(sp);
        tr.innerHTML = `${a}·${q} + ${b} = ${a * q + b}` + (q === x ? ' ✓' : ` ≠ ${v}`);
        await K.wait(q === x ? 300 : 480);
      }
      F.note.innerHTML = `Развёрнутая форма: ${a}·x + ${b} = ${v}, отсюда x = ${x}. Основание всегда <b>больше любой цифры</b> числа, поэтому пробуем с ${lo}.`;
      K.after(g, st, ok, 'Верно!', `Основание x = ${x}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Подставляйте основания по очереди.');
  }
  /* ---------- дробная часть ---------- */
  function frac(done){
    const v = K.pick([.5, .25, .75, .125, .375, .625, .875]), rows = [];
    for (let x = v; x > 0 && rows.length < 6;){ const y = x * 2, d = Math.floor(y); rows.push([x, y, d]); x = y - d; }
    const right = '0,' + rows.map(r => r[2]).join(''), rev = '0,' + rows.map(r => r[2]).reverse().join('');
    F.ask.innerHTML = `Переведите ${fx3(v).replace(/,0$/, '')}<sub>10</sub> в двоичную систему.`;
    const fr = h('div', {class:'fr3'}), L = lcd3();
    F.scene.append(fr, L.el);
    const box = choose(g, st, fill4(right, [rev !== right ? rev : null, '0,' + String(v).slice(2), right + '1', '0,0' + right.slice(2)].filter(Boolean)), right, async ok => {
      L.clear(); L.put('0,');
      for (const [x, y, d] of rows){
        const rm = h('div', {class:'rm3'}, String(d)), r = h('div', {}, h('span', {}, `${fx3(x).replace(/,0$/, '')} · 2 = ${fx3(y)}`), rm);
        fr.append(r); K.appear(r);
        await K.wait(300);
        rm.classList.add('on');
        await chipFly(g.root, rm, L.el, String(d), {ms:300, pop:false}); L.put(String(d));
        await K.wait(150);
      }
      L.base(2);
      F.note.innerHTML = 'Дробную часть умножаем на 2 и выписываем целые части <b>сверху вниз</b>, пока дробная часть не станет 0. Проверка: 0,1<sub>2</sub> = 0,5; 0,01<sub>2</sub> = 0,25; 0,001<sub>2</sub> = 0,125.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}<sub>2</sub>.`, done, 2700);
    });
    F.area.append(box);
    g.say('Дробная часть: умножаем на 2 и забираем целые части.');
  }
  /* ---------- позиционные и непозиционные ---------- */
  function pos(done){
    if (Math.random() < .5){
      F.ask.innerHTML = 'В какой системе счисления значение цифры <b>не зависит</b> от её позиции?';
      const mk = (s, vals, cap) => { const c = Array.from(s).map((d, k) => h('div', {class:'dg3'}, h('small'), h('b', {}, d), h('em', {'data-v':vals[k]}))); return {c, el:h('div', {class:'ex3'}, h('div', {class:'dgs3'}, ...c), h('small', {}, cap))}; };
      const R = mk('XXX', ['10', '10', '10'], 'XXX = 30'), D = mk('333', ['300', '30', '3'], '333');
      F.scene.append(h('div', {class:'rom3'}, R.el, D.el));
      const box = choose(g, st, shuffle(['римская', 'десятичная', 'двоичная', 'шестнадцатеричная']), 'римская', async ok => {
        for (const c of [...R.c, ...D.c]){ const em = c.querySelector('em'); em.textContent = em.dataset.v; c.classList.add('lit'); K.pop(c); await K.wait(200); }
        F.note.innerHTML = '<b>Непозиционная</b> (римская): X всегда значит 10, где бы ни стояла. <b>Позиционная</b>: в числе 333 первая тройка — сотни, вторая — десятки, третья — единицы. Двоичная, восьмеричная, десятичная и шестнадцатеричная — позиционные.';
        K.after(g, st, ok, 'Верно!', 'Это римская система.', done, 2800);
      });
      F.area.append(box);
      g.say('Сравните, сколько «стоит» каждая цифра.');
      return;
    }
    const q = K.pick([10, 8, 16, 2]);
    let n, s, k;
    for (let t = 0; t < 200; t++){
      n = q === 10 ? K.rint(1000, 9999) : q === 8 ? K.rint(512, 4095) : q === 16 ? K.rint(256, 4095) : K.rint(40, 255);
      s = tb3(n, q); k = K.rint(0, s.length - 2);
      const d = s[k];
      if (d !== '0' && d !== '1' && s.split(d).length === 2) break;
      if (q === 2 && d === '1' && k < s.length - 1) break;
    }
    const d = s[k], p = s.length - 1 - k, val = parseInt(d, 16) * q ** p;
    F.ask.innerHTML = `Сколько «стоит» цифра <b>${d}</b>${q === 2 ? ` (на ${k + 1}-м месте слева)` : ''} в числе ${sb3(s, q)}? Ответ в десятичной системе.`;
    const cards = Array.from(s).map((c, j) => h('div', {class:'dg3' + (j === k ? ' tg3' : '')}, h('small', {html:`${q}<sup>${s.length - 1 - j}</sup>`}), h('b', {}, c), h('em')));
    F.scene.append(h('div', {class:'dgs3'}, ...cards));
    const box = choose(g, st, fill4(val, [parseInt(d, 16), parseInt(d, 16) * q ** (p + 1), parseInt(d, 16) * q ** Math.max(0, p - 1), parseInt(d, 16) * p].filter(x => x > 0 && x !== val)), String(val), async ok => {
      for (const [j, c] of cards.entries()){ const v = parseInt(s[j], 16); c.querySelector('em').textContent = `${v * q ** (s.length - 1 - j)}`; if (j === k) K.pop(c, 1.25); await K.wait(160); }
      F.note.innerHTML = `Система позиционная: цифра ${d} стоит в разряде номер ${p} (справа, с нуля), поэтому она означает ${parseInt(d, 16)} · ${q}<sup>${p}</sup> = <b>${val}</b>.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${val}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Значение цифры зависит от её разряда.');
  }
  /* ---------- полезные факты ---------- */
  async function fact(done){
    const kind = K.pick(['pow', 'ones', 'max', 'even']);
    let right, cand, note, show;
    if (kind === 'pow'){
      const n = K.rint(5, 10);
      F.ask.innerHTML = `Как выглядит число 2<sup>${n}</sup> = ${2 ** n} в двоичной системе?`;
      right = '1' + '0'.repeat(n); cand = ['1'.repeat(n), '1' + '0'.repeat(n - 1), '1' + '0'.repeat(n + 1)];
      note = `2<sup>n</sup> в двоичной системе — это <b>1 и n нулей</b> (как 10<sup>n</sup> в десятичной). 2<sup>${n}</sup> = 1 и ${n} ${K.plural(n, ['ноль', 'нуля', 'нулей'])}.`;
      show = async O => { O.replaceChildren(...Array.from(right).map((c, j) => h('span', {class:j ? '' : 'hi3'}, c))); for (const s of O.children){ K.pop(s); await K.wait(70); } };
    } else if (kind === 'ones'){
      const n = K.rint(5, 10), v = 2 ** n - 1;
      F.ask.innerHTML = `Сколько единиц в двоичной записи числа ${v}?`;
      right = String(n); cand = [String(n - 1), String(n + 1), '1'];
      note = `${v} = 2<sup>${n}</sup> − 1. Число 2<sup>n</sup> − 1 в двоичной системе — это <b>n единиц</b>: ${'1'.repeat(n)}<sub>2</sub>.`;
      show = async O => { O.replaceChildren(...Array.from('1'.repeat(n)).map(c => h('span', {class:'hi3'}, c))); for (const s of O.children){ K.pop(s); await K.wait(80); } };
    } else if (kind === 'max'){
      const [q, d] = K.pick([[2, 4], [2, 5], [2, 6], [8, 2], [8, 3], [16, 2], [4, 3], [5, 2]]), mx = q ** d - 1, top = DG3[q - 1].repeat(d);
      F.ask.innerHTML = `Наибольшее ${d}-значное число в системе с основанием ${q} (${top}<sub>${q}</sub>). Чему оно равно в десятичной?`;
      right = String(mx); cand = [String(mx + 1), String(top === String(+top) ? +top : (q - 1) * d), String((q - 1) * d)];
      note = `После ${top}<sub>${q}</sub> идёт 1${'0'.repeat(d)}<sub>${q}</sub> = ${q}<sup>${d}</sup> = ${mx + 1}. Значит, наибольшее ${d}-значное число равно ${q}<sup>${d}</sup> − 1 = <b>${mx}</b>.`;
      show = async O => {
        O.replaceChildren(...Array.from(top).map(c => h('span', {}, c)));
        await K.wait(500);
        O.replaceChildren(...Array.from('1' + '0'.repeat(d)).map((c, j) => h('span', {class:j ? '' : 'hi3'}, c)));
        for (const s of O.children){ K.pop(s); await K.wait(60); }
      };
    } else {
      F.ask.innerHTML = 'На какую цифру оканчивается двоичная запись <b>любого чётного</b> числа?';
      right = '0'; cand = ['1', '10', 'на любую'];
      note = 'Последний разряд двоичного числа — это 2<sup>0</sup> = 1. У чётного числа он равен <b>0</b>, у нечётного — 1.';
      const ev = K.sample([6, 10, 12, 14, 18, 20, 22, 24, 26, 28], 4).sort((a, b) => a - b);
      show = async O => {
        const E = h('div', {class:'evn3'});
        for (const v of ev){ const b = tb3(v, 2); E.append(h('span', {}, `${v} =`), h('span', {html:`${b.slice(0, -1)}<u>${b.slice(-1)}</u><sub>2</sub>`})); }
        O.replaceWith(E); K.appear(E);
      };
    }
    const O = h('div', {class:'odo3'}, ...Array.from('????').map(c => h('span', {}, c)));
    F.scene.append(O);
    const box = choose(g, st, fill4(right, cand.filter(x => x !== right)), right, async ok => {
      await show(O);
      F.note.innerHTML = note;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Секреты двоичной системы, которые экономят время на ЕНТ.');
  }
  g.start();
}});

})();
