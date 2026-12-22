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

/* ===================== 2-5 Телеграф ASCII: коды символов, регистр, цифры, Unicode и UTF-8 ===================== */
K.css('kg-tc-css', `
.kg-tc .tg4{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto 6px;font-weight:800;font-size:14px;color:var(--mut)}
.kg-tc .tg4 .lm4{width:14px;height:14px;border-radius:50%;background:#475569;transition:background .1s,box-shadow .1s}
.kg-tc .tg4 .lm4.on{background:#facc15;box-shadow:0 0 10px #facc15}
.kg-tc .rul4{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;max-width:560px;margin:4px auto}
.kg-tc .c4{display:flex;flex-direction:column;align-items:center;width:36px;border-radius:8px;border:2px solid var(--line);background:var(--card);overflow:hidden;transition:border-color .2s,background .2s}
.kg-tc .c4 b{font:800 17px/26px "Golos Text",sans-serif;min-height:26px}
.kg-tc .c4 small{width:100%;text-align:center;font:700 12.5px/20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:var(--bg);color:var(--mut)}
.kg-tc .c4.kn small{background:#7c3aed;color:#fff}
.kg-tc .c4.tg b{color:#7c3aed}
.kg-tc .c4.cur{border-color:#f59e0b}
.kg-tc .c4.hit{border-color:#16a34a;background:rgba(34,197,94,.14)}
.kg-tc .c4.hit small{background:#16a34a;color:#fff}
.kg-tc .c4.gap4{border-style:dashed;opacity:.7}
.kg-tc .tp4{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 4px;width:max-content;max-width:100%;box-sizing:border-box;margin:6px auto;padding:8px 6px;border-radius:10px;background:#fef9c3;border:2px solid #eab308}
.kg-tc .tp4 .pr4{display:flex;flex-direction:column;align-items:center;gap:3px}
.kg-tc .tp4 .pr4 b{width:36px;height:34px;border-radius:6px;display:grid;place-items:center;background:#fff;color:#1e1b4b;font:800 21px/1 "Courier New",ui-monospace,monospace;border:1.5px solid #fde68a}
.kg-tc .tp4 .pr4 span{width:36px;height:26px;border-radius:6px;display:grid;place-items:center;background:#fffbeb;border:1.5px dashed #ca8a04;color:#713f12;font:800 13.5px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;transition:background .15s}
.kg-tc .tp4 .pr4 span.on{background:#facc15}
.kg-tc .sh4{display:grid;gap:6px;justify-content:center;margin:4px auto}
.kg-tc .sh4 .rw4{display:flex;gap:4px;justify-content:center;align-items:center}
.kg-tc .sh4 .rw4>i{font-style:normal;font-size:12px;color:var(--mut);width:64px;text-align:right;line-height:1.2}
.kg-tc .kb4{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;max-width:440px;margin:4px auto}
.kg-tc .kb4 .c4{width:34px}
.kg-tc .wd4{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:6px auto;max-width:560px}
.kg-tc .wd4 .ch4{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:26px}
.kg-tc .wd4 .ch4 b{font:800 19px/28px "Golos Text",sans-serif;min-width:26px;text-align:center;border-bottom:2px solid var(--line)}
.kg-tc .wd4 .ch4 .by4{display:flex;gap:2px;min-height:14px}
.kg-tc .wd4 .ch4 .by4 i{width:12px;height:14px;border-radius:3px;background:#7c3aed}
.kg-tc .wd4 .ch4 .by4 i.b2{background:#0ea5e9}
.kg-tc .cnt4{text-align:center;font-weight:800;font-size:15px;min-height:22px}
.kg-tc .cnt4 b{color:#7c3aed;font-size:18px}
.kg-tc .cm4 .tile b{font:800 26px/1.1 "Golos Text",sans-serif}
.kg-tc .cm4 .tile .cd4{font:800 13px/1.2 "JetBrains Mono",ui-monospace,monospace;color:#7c3aed;min-height:17px}
.kg-tc .cm4 .hb4{display:block;width:100%;height:8px;border-radius:4px;background:var(--bg);border:1px solid var(--line);overflow:hidden}
.kg-tc .cm4 .hb4 i{display:block;height:100%;width:0;background:linear-gradient(90deg,#a78bfa,#7c3aed)}
.kg-tc .lp4{display:flex;justify-content:center;gap:4px;flex-wrap:wrap;margin:6px auto}
.kg-tc .lp4 .bl4{display:flex;flex-direction:column;align-items:center;gap:3px}
.kg-tc .lp4 .bl4 small{font:700 11px/1 Arial,Helvetica,sans-serif;color:var(--mut)}
.kg-tc .lp4 .bl4 i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 13px/1 Arial,Helvetica,sans-serif;font-style:normal;background:#334155;color:#94a3b8;border:2px solid #1e293b;transition:background .15s,box-shadow .15s}
.kg-tc .lp4 .bl4 i.on{background:#f59e0b;color:#fff;border-color:#b45309;box-shadow:0 0 10px rgba(245,158,11,.75)}
.kg-tc .tb4{display:flex;max-width:520px;margin:6px auto;border-radius:10px;overflow:hidden;border:2px solid var(--line)}
.kg-tc .tb4 div{display:flex;flex-direction:column;justify-content:center;align-items:center;padding:6px 4px;font-size:12px;line-height:1.25;text-align:center;transition:background .25s,color .25s;min-width:0}
.kg-tc .tb4 div b{font-size:13px}
.kg-tc .tb4 .s0{flex:1;background:rgba(100,116,139,.15)}
.kg-tc .tb4 .s1{flex:3;background:rgba(124,58,237,.12)}
.kg-tc .tb4 .s2{flex:4;background:rgba(14,165,233,.12)}
.kg-tc .tb4 div.on{background:#7c3aed;color:#fff}
.kg-tc .py4{max-width:340px;margin:6px auto;padding:10px 12px;border-radius:10px;background:#0f172a;color:#e2e8f0;font:700 15px/1.5 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:56px}
.kg-tc .py4 .o4{color:#a7f3d0}
@container (max-width:520px){
  .kg-tc .c4{width:31px}
  .kg-tc .c4 b{font-size:15px}
  .kg-tc .c4 small{font-size:11px}
  .kg-tc .tp4 .pr4 b,.kg-tc .tp4 .pr4 span{width:31px}
  .kg-tc .sh4 .rw4>i{width:auto;flex-basis:100%;text-align:center}
  .kg-tc .sh4 .rw4{flex-wrap:wrap}
  .kg-tc .tb4 div{font-size:10.5px}
  .kg-tc .tb4 div b{font-size:11.5px}
}
`);
const UP4 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LO4 = UP4.toLowerCase();
const WORDS4 = ['CODE', 'BYTE', 'DATA', 'PIXEL', 'MOUSE', 'CLOUD', 'ROBOT', 'LOGIC', 'MODEM', 'ENTER', 'PRINT', 'INPUT', 'HELLO', 'EXCEL', 'LINUX', 'CHIP', 'BIT', 'WEB', 'GAME', 'FILE'];
const PHR4 = [['ИНФОРМАТИКА', 'u16'], ['Я люблю ЕНТ!', 'u16'], ['Python', 'u8'], ['Привет', 'u8'], ['ЕНТ 2027', 'u16'], ['Hello, мир!', 'u8'], ['КОМПЬЮТЕР', 'ascii'], ['Алгоритм', 'u16'], ['print(x)', 'ascii'], ['Сәлем!', 'u8']];
const code4 = c => c.charCodeAt(0);
const isCyr4 = c => /[\u0400-\u04FF]/.test(c);
const show4 = c => c === ' ' ? '␣' : c;
/* ячейка «символ + код» */
const cell4 = (ch, cd, cls = '') => h('div', {class:'c4 ' + cls}, h('b', {}, show4(ch)), h('small', {}, cd));

ENT.game('ascii', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m2 kg-tc', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.words = shuffle(WORDS4.slice()); st.phr = shuffle(PHR4.slice());
    const plan = ['next', 'case', 'decode', 'digits', 'size', 'cmpc', 'bin', 'facts'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({next:nextC, case:caseC, decode, digits, size, cmpc, bin, facts})[kind](next); },
      () => g.finish({say:'Запомните: пробел = 32, «0» = 48, «A» = 65, «a» = 97. Коды букв идут подряд, строчная = прописная + 32. ASCII — 256 символов (8 бит), Unicode — 2 байта на символ (65 536 символов), в UTF-8 латиница — 1 байт, кириллица — 2 байта.'}));
  }
  const lamp = () => { const l = h('span', {class:'lm4'}); F.scene.append(h('div', {class:'tg4'}, l, '📟 Телеграф принимает…')); return l; };
  const blink = async (l, n = 3) => { for (let k = 0; k < n; k++){ l.classList.add('on'); await K.wait(110); l.classList.remove('on'); await K.wait(90); } };
  /* ---------- коды идут подряд ---------- */
  function nextC(done){
    const set = K.pick([UP4, UP4, LO4]), a = K.rint(0, 14), d = K.rint(2, 9), b = Math.min(set.length - 1, a + d);
    const A = set[a], Bc = set[b], ca = code4(A), cb = code4(Bc), rev = Math.random() < .35;
    F.ask.innerHTML = rev ? `Код «${A}» = ${ca}. Какой символ имеет код ${cb}?` : `Код «${A}» = ${ca}. Какой код у «${Bc}»?`;
    const cells = [];
    for (let k = a; k <= b; k++) cells.push(cell4(set[k], k === a ? ca : '?', k === a ? 'kn' : k === b ? 'tg' : ''));
    if (rev) cells[cells.length - 1].querySelector('b').textContent = '?';
    F.scene.append(h('div', {class:'rul4'}, ...cells));
    const right = rev ? Bc : String(cb);
    const isU = set === UP4;
    const cand = rev ? [set[b - 1], set[Math.min(set.length - 1, b + 1)], isU ? Bc.toLowerCase() : Bc.toUpperCase()] : [cb + 1, cb - 1, isU ? cb + 32 : cb - 32, cb + 2].map(String);
    const box = choose(g, st, fill4(right, cand.filter(x => x !== right)), right, async ok => {
      for (let k = 1; k < cells.length; k++){
        const c = cells[k]; c.classList.add('cur');
        c.querySelector('small').textContent = ca + k;
        if (k === cells.length - 1){ c.querySelector('b').textContent = Bc; c.classList.add('hit'); K.pop(c, 1.2); }
        await K.wait(200); c.classList.remove('cur');
      }
      F.note.innerHTML = `Коды букв идут <b>подряд по алфавиту</b>: «${Bc}» на ${b - a} ${K.plural(b - a, ['позицию', 'позиции', 'позиций'])} дальше «${A}», значит, ${ca} + ${b - a} = <b>${cb}</b>.`;
      K.after(g, st, ok, 'Верно!', rev ? `Это «${Bc}».` : `Правильно: ${cb}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Каждая следующая буква — следующий код.');
  }
  /* ---------- прописные и строчные: +32 ---------- */
  function caseC(done){
    const k = K.rint(1, 24), up = Math.random() < .55, U = UP4[k], L = LO4[k];
    const from = up ? U : L, to = up ? L : U, cf = code4(from), ct = code4(to);
    F.ask.innerHTML = `Код «${from}» = ${cf}. Какой код у «${to}»?`;
    const s = Math.max(0, Math.min(k - 2, 21)), idx = [s, s + 1, s + 2, s + 3, s + 4];
    const mk = (set, isUp) => h('div', {class:'rw4'}, h('i', {}, isUp ? 'прописные' : 'строчные'), ...idx.map(j => cell4(set[j], (set[j] === from) ? cf : '', (set[j] === from ? 'kn' : set[j] === to ? 'tg' : ''))));
    const rU = mk(UP4, true), rL = mk(LO4, false);
    F.scene.append(h('div', {class:'sh4'}, rU, rL));
    const cand = [up ? cf + 26 : cf - 26, up ? cf + 31 : cf - 31, up ? cf - 32 : cf + 32, ct + 1].map(String);
    const box = choose(g, st, fill4(String(ct), cand.filter(x => x !== String(ct) && +x > 0)), String(ct), async ok => {
      const src = [...(up ? rU : rL).children].find(x => x.textContent.startsWith(from)), dst = [...(up ? rL : rU).children].find(x => x.textContent.startsWith(to));
      await chipFly(g.root, src, dst, up ? '+32' : '−32', {ms:600, color:'#7c3aed'});
      dst.querySelector('small').textContent = ct; dst.classList.add('hit'); K.pop(dst, 1.2);
      F.note.innerHTML = `Строчная буква = прописная <b>+ 32</b> («A» = 65, «a» = 97). ${up ? `${cf} + 32` : `${cf} − 32`} = <b>${ct}</b>.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${ct}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Строчные буквы живут на 32 кода дальше прописных.');
  }
  /* ---------- телеграмма: коды → слово ---------- */
  async function decode(done){
    const W = st.words.pop() || 'CODE', low = Math.random() < .35, w = low ? W.toLowerCase() : W;
    F.ask.innerHTML = 'Пришла телеграмма из кодов ASCII. Какое слово в ней?';
    const l = lamp(), prs = Array.from(w).map(c => { const p = h('div', {class:'pr4'}, h('b', {}, ''), h('span', {}, code4(c))); return p; });
    F.scene.append(h('div', {class:'tp4'}, ...prs));
    await blink(l, 4);
    if (!g.alive()) return;
    const sh = (s, k, d) => { const c = s[k], set = /[A-Z]/.test(c) ? UP4 : LO4, j = set.indexOf(c) + d, n = set[j < 0 || j > 25 ? set.indexOf(c) - d : j]; return s.slice(0, k) + n + s.slice(k + 1); };
    const cand = [low ? W : W.toLowerCase(), sh(w, K.rint(0, w.length - 1), 1), sh(w, K.rint(0, w.length - 1), -1), Array.from(w).reverse().join('')];
    const box = choose(g, st, fill4(w, cand.filter(x => x !== w)), w, async ok => {
      for (const [k, p] of prs.entries()){
        const sp = p.querySelector('span'); sp.classList.add('on'); l.classList.add('on');
        await K.wait(160);
        p.querySelector('b').textContent = w[k]; K.pop(p.querySelector('b'), 1.3);
        l.classList.remove('on'); sp.classList.remove('on');
        await K.wait(140);
      }
      F.note.innerHTML = `«A» = 65, «a» = 97 — дальше по алфавиту. ${low ? 'Коды больше 96 — это строчные буквы.' : 'Коды 65–90 — прописные буквы.'}`;
      K.after(g, st, ok, 'Верно!', `В телеграмме слово ${w}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Подсказка: «A» = 65, «a» = 97.');
  }
  /* ---------- цифры — тоже символы ---------- */
  function digits(done){
    const rev = Math.random() < .35, s = rev ? String(K.rint(2, 9)) : String(K.pick([2027, 2026, 1990, 365, 404, 512, 7, 42, 100, 2048]));
    const codes = Array.from(s).map(code4);
    F.ask.innerHTML = rev ? `Код символа «0» = 48. Какой символ имеет код ${codes[0]}?` : `Код символа «0» = 48. Какими кодами записана строка «${s}»?`;
    const keys = Array.from('0123456789').map(c => cell4(c, c === '0' ? 48 : '', c === '0' ? 'kn' : s.includes(c) && !rev ? 'tg' : ''));
    F.scene.append(h('div', {class:'kb4'}, ...keys));
    const right = rev ? s : codes.join(' ');
    const cand = rev ? [String(codes[0] - 48 + 1), String(codes[0]), String(codes[0] - 48 - 1)] : [Array.from(s).join(' '), codes.map(c => c + 1).join(' '), codes.map(c => c - 1).join(' '), Array.from(s).map(c => code4(c) + 16).join(' ')];
    const box = choose(g, st, fill4(right, cand.filter(x => x !== right && x !== '-1' && x !== '10')), right, async ok => {
      for (const [k, c] of keys.entries()){
        if (!k) continue;
        c.querySelector('small').textContent = 48 + k;
        if (s.includes(String(k))){ c.classList.add('hit'); K.pop(c, 1.2); }
        await K.wait(90);
      }
      F.note.innerHTML = 'Цифры в тексте — это <b>символы</b> с кодами 48–57: «0» = 48, «1» = 49, … «9» = 57. Код цифры = 48 + сама цифра.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Символ «7» и число 7 — не одно и то же!');
  }
  /* ---------- сколько байт: ASCII, Unicode, UTF-8 ---------- */
  function size(done){
    const [p, enc] = st.phr.pop() || PHR4[0];
    const per = c => enc === 'u16' ? 2 : enc === 'ascii' ? 1 : isCyr4(c) ? 2 : 1;
    const chars = Array.from(p), total = chars.reduce((a, c) => a + per(c), 0);
    const encT = enc === 'u16' ? '16-битной кодировке Unicode' : enc === 'ascii' ? '8-битной кодировке ASCII' : 'кодировке UTF-8';
    F.ask.innerHTML = `Сколько байт займёт строка «${esc(p)}» в ${encT}?`;
    const cols = chars.map(c => h('div', {class:'ch4'}, h('b', {}, show4(c)), h('span', {class:'by4'})));
    const cnt = h('div', {class:'cnt4'});
    F.scene.append(h('div', {class:'wd4'}, ...cols), cnt);
    const nCh = chars.length, nCyr = chars.filter(isCyr4).length, nSp = chars.filter(c => c === ' ').length;
    const cand = [nCh * (enc === 'u16' ? 1 : 2), (nCh - nSp) * (enc === 'u16' ? 2 : 1), nCh * 8 * (enc === 'u16' ? 2 : 1), enc === 'u8' ? nCh : nCh * 2 + 2, enc === 'u8' ? nCh + nCyr * 2 : total + 2];
    const box = choose(g, st, fill4(total, cand.filter(x => x !== total && x > 0)).map(x => x + ' ' + K.plural(+x, ['байт', 'байта', 'байт'])), total + ' ' + K.plural(total, ['байт', 'байта', 'байт']), async ok => {
      const b = h('b'); cnt.replaceChildren('байт: ', b); let run = 0;
      for (const [k, c] of chars.entries()){
        const by = cols[k].querySelector('.by4');
        for (let j = 0; j < per(c); j++){ const i = h('i', {class:per(c) === 2 ? 'b2' : ''}); by.append(i); K.appear(i); }
        run += per(c); b.textContent = run; K.pop(cols[k]);
        await K.wait(110);
      }
      F.note.innerHTML = (enc === 'u16' ? 'В 16-битном Unicode каждый символ — <b>2 байта</b>' : enc === 'ascii' ? 'В 8-битной кодировке каждый символ — <b>1 байт</b>' : 'В UTF-8 латиница, цифры, пробел и знаки — <b>1 байт</b>, кириллица — <b>2 байта</b>') +
        `. Считаются <b>все</b> символы, включая пробелы и знаки препинания: ${nCh} ${K.plural(nCh, ['символ', 'символа', 'символов'])} → ${total} ${K.plural(total, ['байт', 'байта', 'байт'])}${enc === 'u16' ? ` = ${total * 8} бит` : ''}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${total} ${K.plural(total, ['байт', 'байта', 'байт'])}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Не забудьте пробелы и знаки препинания — они тоже символы.');
  }
  /* ---------- у кого код больше (нажатие) ---------- */
  function cmpc(done){
    const pool = shuffle([' ', K.pick('0123456789'), K.pick(UP4), K.pick(LO4), K.pick('!?.,')]).slice(0, 4);
    if (!pool.some(c => /[a-z]/.test(c))) pool[0] = K.pick(LO4);
    const max = pool.reduce((m, c) => code4(c) > code4(m) ? c : m, pool[0]);
    F.ask.innerHTML = 'У какого символа код ASCII <b>больше</b>? Нажмите на него.';
    const T = pool.map(c => h('div', {class:'tile'}, h('b', {}, c === ' ' ? '␣' : c), h('small', {}, c === ' ' ? 'пробел' : /[0-9]/.test(c) ? 'цифра' : /[A-Z]/.test(c) ? 'прописная' : /[a-z]/.test(c) ? 'строчная' : 'знак'), h('span', {class:'cd4'}), h('span', {class:'hb4'}, h('i'))));
    F.scene.append(h('div', {class:'tl t4 cm4'}, ...T));
    const win = T[pool.indexOf(max)];
    tapPick(g, st, T, win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      await Promise.all(T.map(async (t, k) => {
        const b = h('span'); t.querySelector('.cd4').replaceChildren('код ', b);
        await Promise.all([countTo(b, 0, code4(pool[k]), 700), K.anim(t.querySelector('.hb4 i'), [{width:'0%'}, {width:Math.round(code4(pool[k]) / 122 * 100) + '%'}], {duration:700, easing:'ease-out', fill:'forwards'})]);
      }));
      K.pop(win);
      F.note.innerHTML = 'Порядок в таблице: <b>пробел (32) → знаки → цифры (48–57) → прописные (65–90) → строчные (97–122)</b>. Поэтому в Python "Z" &lt; "a" и "9" &lt; "A".';
      K.after(g, st, ok, 'Верно!', `Больше всех код у «${show4(max)}»: ${code4(max)}.`, done, 2700);
    });
    g.say('Вспомните порядок: пробел, цифры, прописные, строчные.');
  }
  /* ---------- двоичный код символа ---------- */
  function bin(done){
    const c = K.pick(Array.from('BCDEHKMOPSTbcdemxy15')), v = code4(c), b8 = v.toString(2).padStart(8, '0'), rev = Math.random() < .4;
    const W = [128, 64, 32, 16, 8, 4, 2, 1];
    const lamps = W.map((w, k) => { const i = h('i', {}, rev ? b8[k] : ''); if (rev && b8[k] === '1') i.classList.add('on'); return h('div', {class:'bl4'}, h('small', {}, w), i); });
    const sum = h('div', {class:'cnt4'});
    F.scene.append(h('div', {class:'lp4'}, ...lamps), sum);
    let right, cand;
    if (rev){
      F.ask.innerHTML = `Телеграф передал байт ${b8}. Какой это символ? (Подсказка: «A» = 65, «a» = 97, «0» = 48.)`;
      right = c; cand = [String.fromCharCode(v + 1), String.fromCharCode(v - 1), /[a-z]/.test(c) ? c.toUpperCase() : /[A-Z]/.test(c) ? c.toLowerCase() : String.fromCharCode(v + 2)];
    } else {
      F.ask.innerHTML = `Код «${c}» = ${v}. Как он выглядит в 8-битном двоичном коде?`;
      right = b8; cand = [(v + 1).toString(2).padStart(8, '0'), (v ^ 32).toString(2).padStart(8, '0'), Array.from(b8).reverse().join(''), (v - 1).toString(2).padStart(8, '0')];
    }
    const box = choose(g, st, fill4(right, cand.filter(x => x !== right)), right, async ok => {
      const terms = [];
      for (const [k, w] of W.entries()){
        const i = lamps[k].querySelector('i'); i.textContent = b8[k];
        if (b8[k] === '1'){ i.classList.add('on'); K.pop(i, 1.3); terms.push(w); }
        await K.wait(120);
      }
      sum.innerHTML = `${terms.join(' + ')} = <b>${v}</b> → «${c}»`;
      F.note.innerHTML = `Символ хранится как двоичное число: ${v} = ${b8}<sub>2</sub>. В 8-битной таблице на каждый символ — ровно 8 бит, поэтому впереди дописывают нули.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Над лампочками — веса разрядов: 128, 64, … 1.');
  }
  /* ---------- таблица ASCII, Unicode и Python ---------- */
  async function facts(done){
    const kind = K.pick(['n', 'ru', 'uni', 'ord', 'chr']);
    let right, cand, note, act;
    const tb = h('div', {class:'tb4'}, h('div', {class:'s0'}, h('b', {}, '0–31'), 'управ\u00adляющие'), h('div', {class:'s1'}, h('b', {}, '32–127'), 'цифры, латиница, знаки'), h('div', {class:'s2'}, h('b', {}, '128–255'), 'национальные алфавиты, псевдографика'));
    if (kind === 'n'){
      F.ask.innerHTML = 'Сколько символов в 8-битной таблице ASCII?';
      right = '256'; cand = ['128', '255', '65 536'];
      note = 'ASCII — 8-битная таблица: 2<sup>8</sup> = <b>256 символов</b> с кодами 0–255. Стандартная часть 0–127, расширенная 128–255.';
      F.scene.append(tb); act = async () => { for (const d of tb.children){ d.classList.add('on'); K.pop(d); await K.wait(250); } };
    } else if (kind === 'ru'){
      F.ask.innerHTML = 'В какой части таблицы ASCII находятся русские и казахские буквы?';
      right = 'расширенной (128–255)'; cand = ['стандартной (0–127)', 'среди управляющих (0–31)', 'их нет в ASCII'];
      note = 'Стандартная часть (0–127) — латиница, цифры, знаки. <b>Расширенная (128–255)</b> — национальные алфавиты (русский, казахский) и псевдографика.';
      F.scene.append(tb); act = async () => { tb.children[2].classList.add('on'); K.pop(tb.children[2]); };
    } else if (kind === 'uni'){
      F.ask.innerHTML = 'В Unicode на символ отводится 2 байта. Сколько разных символов можно закодировать?';
      right = '65 536'; cand = ['256', '512', '1024'];
      note = '2 байта = 16 бит, а 2<sup>16</sup> = <b>65 536</b>. Поэтому в одной таблице Unicode помещаются все алфавиты мира.';
      const c = h('div', {class:'cnt4'}, '2', h('sup', {}, '16'), ' = ', h('b', {}, '?'));
      F.scene.append(h('div', {class:'lp4'}, ...Array.from({length:16}, () => h('div', {class:'bl4'}, h('i', {}, '')))), c);
      act = async () => { for (const i of F.scene.querySelectorAll('.bl4 i')){ i.classList.add('on'); await K.wait(40); } await countTo(c.querySelector('b'), 2, 65536, 900); };
    } else {
      const isOrd = kind === 'ord', ch = K.pick(Array.from('ABDGKPWabdkmz')), v = code4(ch);
      F.ask.innerHTML = isOrd ? `Что выведет Python: <code>print(ord('${ch}'))</code>?` : `Что выведет Python: <code>print(chr(${v}))</code>?`;
      right = isOrd ? String(v) : ch;
      cand = isOrd ? [String(v + 1), String(/[a-z]/.test(ch) ? v - 32 : v + 32), String(UP4.indexOf(ch.toUpperCase()) + 1)] : [String.fromCharCode(v + 1), /[a-z]/.test(ch) ? ch.toUpperCase() : ch.toLowerCase(), String.fromCharCode(v - 1)];
      note = '<code>ord(символ)</code> — код символа, <code>chr(код)</code> — символ по коду. ord("A") = 65, chr(97) = "a".';
      const con = h('div', {class:'py4'}), ln = h('div'), out = h('div', {class:'o4'});
      con.append(ln, out); F.scene.append(con);
      await typeIn(ln, '>>> ' + (isOrd ? `print(ord('${ch}'))` : `print(chr(${v}))`), 35);
      act = async () => { out.textContent = right; K.pop(out, 1.3); };
    }
    if (!g.alive()) return;
    const box = choose(g, st, fill4(right, cand), right, async ok => {
      await act();
      F.note.innerHTML = note;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Немного теории — и телеграф закрывается.');
  }
  g.start();
}});

/* ===================== 2-7 Детектор истины: строки и столбцы таблицы, порядок операций, наборы, законы ===================== */
K.css('kg-tr-css', `
.kg-tr .fm5{display:flex;justify-content:center;flex-wrap:wrap;align-items:flex-end;gap:0;margin:6px auto 4px;font:800 21px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-tr .fm5 span{position:relative;display:inline-block;padding:14px 1px 2px;white-space:pre}
.kg-tr .fm5 span.op5{color:#7c3aed}
.kg-tr .fm5 .bd5{position:absolute;left:50%;top:-4px;transform:translateX(-50%);min-width:17px;height:17px;border-radius:9px;background:#f59e0b;color:#fff;font:800 11px/17px Arial,Helvetica,sans-serif;text-align:center;padding:0 3px}
.kg-tr .tb5{border-collapse:separate;border-spacing:0;margin:6px auto;font:700 15px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-tr .tb5 th,.kg-tr .tb5 td{padding:6px 9px;text-align:center;border-bottom:1px solid var(--line)}
.kg-tr .tb5 th{font-size:13.5px;color:var(--mut);white-space:nowrap}
.kg-tr .tb5 td.f5{border-left:2px solid var(--line);min-width:26px;transition:background .2s,color .2s}
.kg-tr .tb5 td.f5.one{background:rgba(34,197,94,.22);color:#15803d}
.kg-tr .tb5 td.f5.zero{background:rgba(239,68,68,.13);color:#b91c1c}
.kg-tr .tb5 tr.scan5 td{background:rgba(245,158,11,.18)}
.kg-tr .tb5 td.eq5{background:rgba(34,197,94,.22)}
.kg-tr .tb5 td.ne5{background:rgba(239,68,68,.2);color:#b91c1c}
.kg-tr .rws5{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;max-width:520px;margin:6px auto}
.kg-tr .rws5 span{padding:3px 6px;border-radius:6px;background:var(--card);border:1.5px solid var(--line);font:700 13px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-tr .cnt5{text-align:center;font-weight:800;font-size:15px;min-height:22px;margin:2px 0}
.kg-tr .cnt5 b{color:#7c3aed;font-size:18px}
.kg-tr .hd5{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;max-width:560px;margin:6px auto}
.kg-tr .hd5 span{padding:5px 8px;border-radius:8px;border:2px solid var(--line);background:var(--card);font:700 13.5px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap}
.kg-tr .hd5 span.vr5{border-color:#0ea5e9;background:rgba(14,165,233,.1)}
.kg-tr .hd5 span.oc5{border-color:#a78bfa;background:rgba(124,58,237,.1)}
.kg-tr .red5{display:grid;gap:3px;justify-content:center;margin:6px auto;font:700 16px/1.35 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-align:center}
.kg-tr .red5 div:last-child{color:#7c3aed}
.kg-tr .det5{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;font-size:14px;color:var(--mut);margin:0 auto 4px}
.kg-tr .det5 i{width:16px;height:16px;border-radius:50%;background:#475569;transition:background .15s,box-shadow .15s}
.kg-tr .det5 i.g{background:#22c55e;box-shadow:0 0 10px #22c55e}
.kg-tr .det5 i.r{background:#ef4444;box-shadow:0 0 10px #ef4444}
.kg-tr .mk5{display:block;font:800 12px/1.2 "JetBrains Mono",ui-monospace,monospace;margin-top:3px;letter-spacing:2px}
.kg-tr .pk5{display:grid;gap:6px;max-width:300px;margin:6px auto}
.kg-tr .pk5 .tile{flex-direction:row;gap:14px;padding:7px 12px;font:800 17px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-tr .pk5 .tile em{font-style:normal;color:var(--mut);font-size:14px;min-width:48px;text-align:right}
.kg-tr .pk5 .hdr5{display:flex;justify-content:center;gap:14px;padding:0 12px;font:800 13px/1 "JetBrains Mono",ui-monospace,monospace;color:var(--mut)}
@container (max-width:520px){
  .kg-tr .fm5{font-size:17px}
  .kg-tr .tb5{font-size:13.5px}
  .kg-tr .tb5 th,.kg-tr .tb5 td{padding:5px 6px}
  .kg-tr .red5{font-size:14px}
  .kg-tr .hd5 span{font-size:12px;padding:4px 6px}
}
`);
/* ---- разбор логических выражений: ¬ ∧ ∨ → ≡, скобки, константы 0 и 1 ---- */
const PR5 = {'≡':1, '→':2, '∨':3, '∧':4};
const NM5 = {'≡':'eq', '→':'imp', '∨':'or', '∧':'and'};
const SY5 = {eq:'≡', imp:'→', or:'∨', and:'∧', not:'¬'};
const PN5 = {eq:1, imp:2, or:3, and:4, not:5, v:6, c:6};
function parse5(s){
  const toks = Array.from(s.replace(/\s+/g, '')), N = {k:0, d:0};
  const peek = () => toks[N.k];
  function un(){
    const c = peek();
    if (c === '¬'){ const tok = N.k++; return {t:'not', a:un(), tok, d:N.d}; }
    if (c === '('){ N.k++; N.d++; const e = ex(0); N.k++; N.d--; e.paren = true; return e; }
    N.k++;
    return c === '0' || c === '1' ? {t:'c', v:+c} : {t:'v', n:c};
  }
  function ex(min){
    let l = un();
    while (PR5[peek()] && PR5[peek()] >= min){ const op = peek(), tok = N.k++; l = {t:NM5[op], a:l, b:ex(PR5[op] + 1), tok, d:N.d}; }
    return l;
  }
  const ast = ex(0);
  ast.toks = toks;
  return ast;
}
const ev5 = (n, E) => n.t === 'v' ? E[n.n] : n.t === 'c' ? n.v : n.t === 'not' ? 1 - ev5(n.a, E)
  : n.t === 'and' ? ev5(n.a, E) & ev5(n.b, E) : n.t === 'or' ? ev5(n.a, E) | ev5(n.b, E) : n.t === 'imp' ? ((1 - ev5(n.a, E)) | ev5(n.b, E)) : +(ev5(n.a, E) === ev5(n.b, E));
function pr5(n, pp = 0){
  let s;
  if (n.t === 'v') s = n.n; else if (n.t === 'c') s = String(n.v);
  else if (n.t === 'not') s = '¬' + pr5(n.a, 5);
  else s = pr5(n.a, PN5[n.t]) + ' ' + SY5[n.t] + ' ' + pr5(n.b, PN5[n.t] + 1);
  return n.paren && n.t !== 'v' && n.t !== 'c' || PN5[n.t] < pp ? '(' + s + ')' : s;
}
const vars5 = s => uniq(Array.from(s.replace(/[^A-Z]/g, ''))).sort();
const ops5 = n => n.t === 'v' || n.t === 'c' ? [] : n.t === 'not' ? [n, ...ops5(n.a)] : [n, ...ops5(n.a), ...ops5(n.b)];
/* порядок действий: скобки → ¬ → ∧ → ∨ → → → ≡ (готовы операнды; глубже скобки, выше приоритет, левее) */
function order5(ast){
  const all = ops5(ast), done = new Set(), out = [];
  const ready = n => [n.a, n.b].filter(Boolean).every(c => c.t === 'v' || c.t === 'c' || done.has(c));
  while (out.length < all.length){
    const cand = all.filter(n => !done.has(n) && ready(n)).sort((x, y) => (y.d - x.d) || (PN5[y.t] - PN5[x.t]) || (x.tok - y.tok));
    done.add(cand[0]); out.push(cand[0]);
  }
  return out;
}
const rows5 = n => Array.from({length:2 ** n}, (_, i) => Array.from({length:n}, (_, k) => (i >> (n - 1 - k)) & 1));
const env5 = (V, r) => Object.fromEntries(V.map((v, k) => [v, r[k]]));
const tt5 = s => { const a = parse5(s), V = vars5(s); return rows5(V.length).map(r => ev5(a, env5(V, r))); };
const RW5 = {2:['A ∧ ¬B', 'X ∨ Y', '¬(A ∨ B)'], 3:['(A ∨ B) ∧ ¬C', 'X ∧ ¬Y ∨ Z', 'A → B ∨ C', '¬A ∧ (B ∨ C)'], 4:['(A ∨ B) ∧ (C ∨ D)', 'A ∧ ¬B ∨ C ∧ D', '¬(A ∧ B) ∨ C → D'], 5:['A ∧ B ∨ C ∧ D ∨ E', '(A ∨ B) ∧ ¬C ∧ (D ∨ E)'], 6:['(A ∨ B) ∧ (C ∨ D) ∧ (E ∨ F)']};
const ORD5 = ['A ∨ B ∧ ¬C', '¬A ∨ B ∧ C', '(A ∨ B) ∧ ¬C', '¬(A ∧ B) ∨ C', '¬(A ∨ B) ∧ C', 'A ∧ ¬(B ∨ C)', 'A → B ∨ ¬C', 'A ∧ B → C ∨ D', '(A → B) ∧ ¬C', 'A ≡ B ∧ ¬C', 'X ∨ ¬Y ∧ Z', '¬X ∧ (Y ∨ Z)'];
const COL5 = ['(¬X ∧ Y) ∧ ¬X', 'A ∧ ¬B', '¬A ∨ ¬B', 'X ∧ ¬Y ∨ Z', '(A ∨ B) ∧ ¬C', '¬(A ∧ B) ∨ ¬C', 'A → ¬B', '¬(X ∨ Y) ∧ Z', 'A ∧ B ∨ ¬C ∧ D', '¬A ∨ B ∧ ¬C'];
const EX35 = ['(A ∨ B) ∧ ¬C', 'A ∧ B ∨ C', '¬A ∧ (B ∨ C)', '(A → B) ∧ C', 'A ∨ ¬B ∧ C', '¬(A ∨ B) ∨ C', 'A ∧ ¬B ∨ B ∧ C', '¬A ∨ B ∧ ¬C', 'A ∧ (¬B ∨ C)', '¬(A ∧ B) ∧ C', 'A → B ∧ C', 'A ∨ B → C', '¬A ∧ ¬B ∨ C', 'A ∧ B ∧ ¬C', '(A ≡ B) ∨ C'];
const EX25 = ['A ∧ ¬B', '¬A ∨ B', 'A → B', '¬(A ∧ B)', 'A ≡ B', '¬A ∧ B', '¬(A ∨ B)', 'A ∨ ¬B'];
const LAW5 = [
  {l:'¬(A ∧ B)', r:'¬A ∨ ¬B', o:['¬A ∧ ¬B', 'A ∨ B', '¬A ∧ B'], n:'закон де Моргана'},
  {l:'¬(A ∨ B)', r:'¬A ∧ ¬B', o:['¬A ∨ ¬B', 'A ∧ B', '¬A ∨ B'], n:'закон де Моргана'},
  {l:'A ∨ A ∧ B', r:'A', o:['B', 'A ∧ B', '1'], n:'закон поглощения'},
  {l:'A ∧ (A ∨ B)', r:'A', o:['B', 'A ∨ B', '0'], n:'закон поглощения'},
  {l:'A ∨ ¬A', r:'1', o:['0', 'A', '¬A'], n:'закон исключённого третьего'},
  {l:'A ∧ ¬A', r:'0', o:['1', 'A', '¬A'], n:'закон противоречия'},
  {l:'¬¬A', r:'A', o:['¬A', '1', '0'], n:'двойное отрицание'},
  {l:'A → B', r:'¬A ∨ B', o:['A ∨ ¬B', '¬A ∧ B', 'A ∧ ¬B'], n:'импликация через ИЛИ'},
  {l:'A ∨ 1', r:'1', o:['A', '0', '¬A'], n:'операции с константами'},
  {l:'A ∧ 0', r:'0', o:['A', '1', '¬A'], n:'операции с константами'},
  {l:'A ∧ A', r:'A', o:['1', '0', '¬A'], n:'идемпотентность'},
];
const fmtE5 = (V, r) => V.map((v, k) => `${v}=${r[k]}`).join(', ');

ENT.game('truth', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m2 kg-tr', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.laws = shuffle(LAW5.slice());
    const plan = ['rows', 'order', 'evalr', 'cols', 'match', 'count', 'pick', 'law'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({rows, order, evalr, cols, match, count, pick, law})[kind](next); },
      () => g.finish({say:'Строк в таблице 2<sup>n</sup>, столбцов — переменные + операции. Порядок действий: скобки, ¬, ∧, ∨, затем → и ≡. Чтобы найти выражение по фрагменту таблицы, подставьте каждую строку в каждый вариант.'}));
  }
  /* формула с отдельными знаками — для номеров действий */
  function fml(s){
    const box = h('div', {class:'fm5'}), sp = [];
    Array.from(s.replace(/\s+/g, '')).forEach(c => { const e = h('span', {class:SY5[NM5[c]] || c === '¬' ? 'op5' : ''}, PR5[c] ? ` ${c} ` : c); sp.push(e); box.append(e); });
    return {box, sp};
  }
  const tableEl = (V, extra = []) => {
    const t = h('table', {class:'tb5'}), hd = h('tr', {}, ...V.map(v => h('th', {}, v)), ...extra.map(x => h('th', {}, x)));
    t.append(hd); return t;
  };
  /* ---------- сколько строк ---------- */
  function rows(done){
    const n = K.pick([2, 3, 3, 4, 4, 5, 6]), s = K.pick(RW5[n]), V = vars5(s);
    F.ask.innerHTML = `Сколько строк в таблице истинности для F = ${s}?`;
    const f = fml(s); F.scene.append(f.box);
    const R = h('div', {class:'rws5'}), cnt = h('div', {class:'cnt5'});
    F.scene.append(R, cnt);
    const box = choose(g, st, fill4(2 ** n, [2 * n, n * n, 2 ** (n + 1), 2 ** n - 1].filter(x => x !== 2 ** n)), String(2 ** n), async ok => {
      const all = rows5(n), b = h('b');
      cnt.replaceChildren(`${n} ${K.plural(n, ['переменная', 'переменные', 'переменных'])} → строк: `, b);
      if (all.length <= 16){
        for (const [i, r] of all.entries()){ R.append(h('span', {}, r.join(''))); b.textContent = i + 1; await K.wait(60); }
      } else {
        for (const r of all.slice(0, 8)){ R.append(h('span', {}, r.join(''))); await K.wait(60); }
        R.append(h('span', {style:'border-style:dashed'}, '…'));
        for (const r of all.slice(-3)) R.append(h('span', {}, r.join('')));
        await countTo(b, 1, all.length, 900);
      }
      K.pop(b, 1.4);
      F.note.innerHTML = `Переменных ${n} (${V.join(', ')}), каждая бывает 0 или 1, поэтому наборов 2<sup>${n}</sup> = <b>${2 ** n}</b>. Наборы — это двоичные числа от 0 до ${2 ** n - 1}.`;
      K.after(g, st, ok, 'Верно!', `Строк 2<sup>${n}</sup> = ${2 ** n}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Каждая переменная удваивает число строк.');
  }
  /* ---------- порядок действий ---------- */
  function order(done){
    const s = K.pick(ORD5), a = parse5(s), ord = order5(a), right = ord.map(n => SY5[n.t]).join(', ');
    F.ask.innerHTML = `В каком порядке выполняются действия в F = ${s}?`;
    const f = fml(s); F.scene.append(f.box);
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(i => SY5[ord[i].t]).join(', '));
    const box = choose(g, st, shuffle([right, ...K.sample(perms.filter(x => x !== right), 3)]), right, async ok => {
      for (const [i, n] of ord.entries()){ const sp = f.sp[n.tok], b = h('span', {class:'bd5'}, String(i + 1)); sp.append(b); K.pop(b, 1.4); await K.wait(420); }
      F.note.innerHTML = 'Сначала действия в <b>скобках</b>, потом <b>¬</b> (НЕ), <b>∧</b> (И), <b>∨</b> (ИЛИ), затем → и ≡.';
      K.after(g, st, ok, 'Верно!', `Порядок: ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Скобки → НЕ → И → ИЛИ.');
  }
  /* ---------- при каком наборе F = 1 ---------- */
  function evalr(done){
    let s, V, a, T, want, yes, no;
    for (let k = 0; k < 50; k++){
      s = K.pick(EX35); V = vars5(s); a = parse5(s); T = rows5(V.length); want = K.pick([0, 1]);
      yes = T.filter(r => ev5(a, env5(V, r)) === want); no = T.filter(r => ev5(a, env5(V, r)) !== want);
      if (yes.length && no.length >= 3) break;
    }
    const r0 = K.pick(yes), right = fmtE5(V, r0);
    F.ask.innerHTML = `При каком наборе F = ${s} равно <b>${want}</b>?`;
    const det = h('div', {class:'det5'}, h('i'), '🔍 Детектор истины'), red = h('div', {class:'red5'});
    F.scene.append(det, red);
    const box = choose(g, st, shuffle([right, ...K.sample(no, 3).map(r => fmtE5(V, r))]), right, async ok => {
      const E = env5(V, r0), sub = n => n.t === 'v' ? {t:'c', v:E[n.n]} : n.t === 'c' ? n : Object.assign({}, n, {a:sub(n.a), b:n.b ? sub(n.b) : undefined});
      let cur = sub(a);
      const line = t => { const d = h('div', {}, t); red.append(d); K.appear(d); };
      line(pr5(cur)); await K.wait(450);
      while (cur.t !== 'c'){
        const op = order5(cur)[0], val = ev5(op, {});
        const rep = n => n === op ? {t:'c', v:val} : n.t === 'v' || n.t === 'c' ? n : Object.assign({}, n, {a:rep(n.a), b:n.b ? rep(n.b) : undefined});
        cur = rep(cur); line(pr5(cur)); await K.wait(450);
      }
      det.firstChild.classList.add(want ? 'g' : 'r');
      F.note.innerHTML = `Подставляем ${right} и считаем по порядку: скобки, ¬, ∧, ∨. Получаем F = <b>${want}</b>.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Подставьте значения и считайте по порядку действий.');
  }
  /* ---------- сколько столбцов ---------- */
  function cols(done){
    const s = K.pick(COL5), a = parse5(s), V = vars5(s), ord = order5(a), n = V.length, m = ord.length;
    F.ask.innerHTML = `Сколько столбцов в таблице истинности для F = ${s}?`;
    const f = fml(s), hd = h('div', {class:'hd5'}), cnt = h('div', {class:'cnt5'});
    F.scene.append(f.box, hd, cnt);
    const box = choose(g, st, fill4(n + m, [m, n + m - 1, n + m + 1, 2 ** n].filter(x => x !== n + m && x > 0)), String(n + m), async ok => {
      const b = h('b'); cnt.replaceChildren('столбцов: ', b); let k = 0;
      for (const v of V){ const c = h('span', {class:'vr5'}, v); hd.append(c); K.appear(c); b.textContent = ++k; await K.wait(260); }
      for (const op of ord){ const c = h('span', {class:'oc5'}, pr5(Object.assign({}, op, {paren:false}))); hd.append(c); K.appear(c); b.textContent = ++k; await K.wait(320); }
      F.note.innerHTML = `Столбцы = переменные (${n}) + операции (${m}, каждое ¬ тоже считается) = <b>${n + m}</b>. Строк будет 2<sup>${n}</sup> = ${2 ** n}.`;
      K.after(g, st, ok, 'Верно!', `Столбцов ${n} + ${m} = ${n + m}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Отдельный столбец — для каждой переменной и каждой операции.');
  }
  /* ---------- выражение по фрагменту таблицы ---------- */
  function match(done){
    let s, fr, others;
    for (let k = 0; k < 80; k++){
      s = K.pick(EX35); const v = tt5(s); fr = K.sample([0, 1, 2, 3, 4, 5, 6, 7], 3).sort((x, y) => x - y);
      const bad = EX35.filter(e => e !== s && vars5(e).length === 3 && tt5(e).join('') !== v.join('') && fr.some(i => tt5(e)[i] !== v[i]));
      const byVec = []; others = [];
      for (const e of shuffle(bad)){ const key = tt5(e).join(''); if (!byVec.includes(key)){ byVec.push(key); others.push(e); } if (others.length === 3) break; }
      if (others.length === 3) break;
    }
    const v = tt5(s), R = rows5(3);
    F.ask.innerHTML = 'Дан фрагмент таблицы истинности. Какое выражение ему соответствует?';
    const t = tableEl(['A', 'B', 'C'], ['F']);
    for (const i of fr) t.append(h('tr', {}, ...R[i].map(x => h('td', {}, x)), h('td', {class:'f5 ' + (v[i] ? 'one' : 'zero')}, v[i])));
    F.scene.append(t);
    const list = shuffle([s, ...others]);
    const box = choose(g, st, list, s, async ok => {
      for (const [k, b] of [...box.children].entries()){
        const vv = tt5(list[k]), m = h('span', {class:'mk5'}, fr.map(i => vv[i] === v[i] ? '✓' : '✗').join(''));
        b.append(m); K.appear(m); await K.wait(250);
      }
      F.note.innerHTML = 'Подставляйте каждую строку фрагмента в каждый вариант: подходит только тот, где <b>все</b> строки совпали (✓✓✓). Неверный вариант отсеивает первая же ✗.';
      K.after(g, st, ok, 'Верно!', `Подходит F = ${s}.`, done, 3000);
    }, x => x);
    F.area.append(box);
    g.say('Проверяйте строки по очереди — лишние варианты отпадут.');
  }
  /* ---------- сколько наборов, где F = 1 ---------- */
  function count(done){
    const s = K.pick(EX35), V = vars5(s), a = parse5(s), R = rows5(V.length), v = R.map(r => ev5(a, env5(V, r))), ones = v.filter(Boolean).length;
    F.ask.innerHTML = `Сколько наборов, при которых F = ${s} равно 1?`;
    const det = h('div', {class:'det5'}, h('i'), '🔍 Детектор истины'), t = tableEl(V, ['F']), cells = [], trs = [];
    R.forEach(r => { const c = h('td', {class:'f5'}, '?'), tr = h('tr', {}, ...r.map(x => h('td', {}, x)), c); cells.push(c); trs.push(tr); t.append(tr); });
    const cnt = h('div', {class:'cnt5'});
    F.scene.append(det, t, cnt);
    const box = choose(g, st, fill4(ones, [ones + 1, ones - 1, 8 - ones, ones + 2].filter(x => x >= 0 && x <= 8 && x !== ones)), String(ones), async ok => {
      const b = h('b'); cnt.replaceChildren('F = 1: ', b); b.textContent = '0'; let k = 0;
      const lamp = det.firstChild;
      for (const [i, c] of cells.entries()){
        trs[i].classList.add('scan5');
        c.textContent = v[i]; c.classList.add(v[i] ? 'one' : 'zero'); lamp.className = v[i] ? 'g' : 'r';
        if (v[i]){ b.textContent = ++k; K.pop(b, 1.3); }
        await K.wait(230); trs[i].classList.remove('scan5');
      }
      lamp.className = '';
      F.note.innerHTML = `Детектор проверил все 8 наборов: F = 1 в <b>${ones}</b> ${K.plural(ones, ['строке', 'строках', 'строках'])}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${ones}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Детектор проверит каждую строку — но сначала ответьте сами.');
  }
  /* ---------- отметить строки, где F = 1 ---------- */
  function pick(done){
    let s, V, a, R, v;
    do { s = Math.random() < .5 ? K.pick(EX25) : K.pick(EX35); V = vars5(s); a = parse5(s); R = rows5(V.length); v = R.map(r => ev5(a, env5(V, r))); }
    while (!v.some(Boolean) || v.every(Boolean));
    F.ask.innerHTML = `Отметьте <b>все</b> строки, где F = ${s} равно 1, и нажмите «Проверить».`;
    const els = R.map(r => h('div', {class:'tile'}, ...r.map(x => h('span', {}, x)), h('em', {}, '')));
    F.scene.append(h('div', {class:'pk5'}, h('div', {class:'hdr5'}, ...V.map(x => h('span', {}, x)), h('span', {style:'min-width:48px;text-align:right'}, 'F')), ...els));
    const good = els.filter((e, i) => v[i]);
    multiPick(g, st, F, els, good, async ok => {
      for (const [i, e] of els.entries()){ const em = e.querySelector('em'); em.textContent = 'F = ' + v[i]; await K.wait(90); }
      F.note.innerHTML = `F = 1 ровно в ${good.length} ${K.plural(good.length, ['строке', 'строках', 'строках'])} из ${R.length}. Подставляйте значения переменных и считайте по порядку действий.`;
      K.after(g, st, ok, 'Верно!', 'Зелёные строки — те, где F = 1.', done, 2800);
    });
    g.say('Нажимайте на строки, чтобы отметить их.');
  }
  /* ---------- законы алгебры логики ---------- */
  function law(done){
    const L = st.laws.pop() || LAW5[0], V = vars5(L.l + L.r).length ? vars5(L.l + L.r) : ['A'];
    F.ask.innerHTML = `Упростите выражение: <b>${L.l}</b> = ?`;
    const box = choose(g, st, shuffle([L.r, ...L.o]), L.r, async (ok, btn) => {
      const pickS = btn.textContent, al = parse5(L.l), ar = parse5(L.r), ap = parse5(pickS), R = rows5(V.length);
      const cols = ok ? [L.l, L.r] : [L.l, L.r, pickS];
      const t = tableEl(V, cols);
      F.scene.append(t);
      for (const r of R){
        const E = env5(V, r), lv = ev5(al, E), rv = ev5(ar, E), pv = ev5(ap, E);
        const tds = [h('td', {}, lv), h('td', {class:'eq5'}, rv)];
        if (!ok) tds.push(h('td', {class:pv === lv ? 'eq5' : 'ne5'}, pv));
        const tr = h('tr', {}, ...r.map(x => h('td', {}, x)), ...tds); t.append(tr); K.appear(tr);
        await K.wait(300);
      }
      F.note.innerHTML = `Это <b>${L.n}</b>: ${L.l} = ${L.r}. Таблица истинности доказывает: столбцы совпадают во всех строках.` + (ok ? '' : ` А «${esc(pickS)}» где-то отличается (красные клетки).`);
      K.after(g, st, ok, 'Верно!', `Правильно: ${L.l} = ${L.r}.`, done, 3000);
    });
    F.area.append(box);
    g.say('Законы логики помогают упрощать выражения.');
  }
  g.start();
}});

/* ===================== 2-8 Мастерская вентилей: И, ИЛИ, НЕ, И-НЕ, ИЛИ-НЕ, XOR, полусумматор, триггер ===================== */
K.css('kg-gt-css', `
.kg-gt svg.gs6{display:block;width:100%;max-width:360px;height:auto;margin:0 auto;overflow:visible}
.kg-gt .w6{fill:none;stroke:#94a3b8;stroke-width:4;stroke-linecap:round;transition:stroke .2s}
.kg-gt .w6.on{stroke:#f59e0b;stroke-dasharray:10 8;animation:kggtf .6s linear infinite}
@keyframes kggtf{to{stroke-dashoffset:-18}}
.kg-gt .gb6{fill:var(--card);stroke:var(--ink);stroke-width:3}
.kg-gt .gi6{fill:var(--card);stroke:var(--ink);stroke-width:3}
.kg-gt .gl6{font:800 30px "JetBrains Mono",ui-monospace,monospace;fill:var(--ink);font-variant-ligatures:none}
.kg-gt .sw6 rect{fill:#e2e8f0;stroke:#475569;stroke-width:2.5;transition:fill .2s,stroke .2s}
.kg-gt .sw6.on rect{fill:#22c55e;stroke:#15803d}
.kg-gt .sw6 text{font:800 19px Arial,Helvetica,sans-serif;fill:#334155}
.kg-gt .sw6.on text{fill:#fff}
.kg-gt .lp6{fill:#e5e7eb;stroke:#64748b;stroke-width:3;transition:fill .2s,stroke .2s}
.kg-gt .lp6.on{fill:#fde047;stroke:#ca8a04;filter:drop-shadow(0 0 9px #facc15)}
.kg-gt .lt6{font:800 17px Arial,Helvetica,sans-serif;fill:var(--mut)}
.kg-gt .lq6{font:800 21px Arial,Helvetica,sans-serif;fill:#64748b}
.kg-gt .tb6{border-collapse:separate;border-spacing:0;margin:6px auto;font:700 15px/1 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-gt .tb6 th,.kg-gt .tb6 td{padding:5px 10px;text-align:center;border-bottom:1px solid var(--line)}
.kg-gt .tb6 th{font-size:13px;color:var(--mut)}
.kg-gt .tb6 td.f6{border-left:2px solid var(--line)}
.kg-gt .tb6 td.one{background:rgba(250,204,21,.3)}
.kg-gt .tb6 tr.new6{animation:kggtn .4s ease-out}
@keyframes kggtn{from{opacity:0;transform:translateY(6px)}}
.kg-gt .sc6{display:flex;justify-content:center;align-items:center;gap:10px;font-size:30px;line-height:1;margin:2px auto 6px}
.kg-gt .sy6 .tile{padding:6px 4px}
.kg-gt .sy6 svg{width:100%;max-width:120px;height:auto}
.kg-gt .cb6{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;max-width:420px;margin:6px auto}
.kg-gt .cb6 .tile{min-width:0}
.kg-gt .cb6 .tile b{font:800 15px/1.2 "JetBrains Mono",ui-monospace,monospace}
.kg-gt .cb6 .tile i{font-size:24px;line-height:28px;filter:grayscale(1);opacity:.35;transition:filter .2s,opacity .2s}
.kg-gt .cb6 .tile i.on{filter:none;opacity:1}
.kg-gt .tr6{display:flex;justify-content:center;gap:10px;margin:6px auto;font-weight:800;font-size:14px;min-height:22px}
@container (max-width:520px){
  .kg-gt .tb6{font-size:13.5px}
  .kg-gt .sc6{font-size:26px}
}
`);
const F6 = {and:(a, b) => a & b, or:(a, b) => a | b, not:a => 1 - a, nand:(a, b) => 1 - (a & b), nor:(a, b) => 1 - (a | b), xor:(a, b) => a ^ b};
const N6 = {and:'И (конъюнктор)', or:'ИЛИ (дизъюнктор)', not:'НЕ (инвертор)', nand:'И-НЕ', nor:'ИЛИ-НЕ', xor:'исключающее ИЛИ'};
const S6 = {and:'&', or:'1', not:'1', nand:'&', nor:'1', xor:'=1'};
const D6 = {and:'На выходе 1, только если на <b>всех</b> входах 1 (логическое умножение).', or:'На выходе 1, если <b>хотя бы на одном</b> входе 1 (логическое сложение).', not:'Один вход и один выход: сигнал <b>меняется на противоположный</b>. Кружок на выходе — знак инверсии.',
  nand:'И-НЕ: сначала И, потом НЕ. Выход 0, только если оба входа 1.', nor:'ИЛИ-НЕ: сначала ИЛИ, потом НЕ. Выход 1, только если оба входа 0.', xor:'Исключающее ИЛИ: выход 1, если входы <b>разные</b>.'};
const NEG6 = k => k === 'not' || k === 'nand' || k === 'nor';
const NEED6 = [
  {t:'Сигнализация звенит, когда открыта дверь, окно или оба сразу.', k:'or', L:['🚪', '🪟'], o:'🚨'},
  {t:'Лифт поедет, только когда закрыты двери и нажата кнопка этажа.', k:'and', L:['🚪', '🔘'], o:'🛗'},
  {t:'Свет в холодильнике горит, когда дверца не закрыта.', k:'not', L:['🚪'], o:'💡'},
  {t:'Свет в коридоре: по выключателю в каждом конце. Лампа горит, когда выключатели стоят в разных положениях.', k:'xor', L:['🔀', '🔀'], o:'💡'},
  {t:'Сейф откроется, только если введён код и приложен палец.', k:'and', L:['🔢', '☝️'], o:'🔓'},
  {t:'Чайник выключается, когда вода закипела или её не осталось.', k:'or', L:['♨️', '🫗'], o:'⏹️'},
  {t:'Звонок на урок молчит, если сегодня выходной или каникулы. Когда звонок звенит?', k:'nor', L:['📅', '🏖️'], o:'🔔'},
  {t:'Ночник загорается, когда в комнате не светло.', k:'not', L:['☀️'], o:'🌙'},
];
/* вентиль по ГОСТ: переключатели, провода, прямоугольник со знаком, лампа */
function gate6(k, o = {}){
  const one = k === 'not', L = o.L || (one ? ['A'] : ['A', 'B']), sv = K.s('svg', {class:'gs6', viewBox:o.bare ? '118 20 190 130' : '0 0 330 170'});
  const neg = NEG6(k), ys = one ? [85] : [57, 113];
  const sws = [], wIn = [];
  ys.forEach((y, i) => {
    if (!o.bare){
      const g = K.s('g', {class:'sw6'}, K.s('rect', {x:4, y:y - 19, width:84, height:38, rx:10}), K.s('text', {x:46, y:y + 7, 'text-anchor':'middle', text:L[i]}));
      sws.push(g); sv.append(g);
    }
    const w = K.s('path', {class:'w6', d:`M${o.bare ? 118 : 88} ${y} H140`}); wIn.push(w); sv.append(w);
  });
  sv.append(K.s('rect', {class:'gb6', x:140, y:30, width:80, height:110, rx:6}), K.s('text', {class:'gl6', x:180, y:96, 'text-anchor':'middle', text:S6[k]}));
  if (neg) sv.append(K.s('circle', {class:'gi6', cx:228, cy:85, r:8}));
  const wOut = K.s('path', {class:'w6', d:`M${neg ? 236 : 220} 85 H${o.bare ? 306 : 274}`}); sv.append(wOut);
  let lamp = null, q = null;
  if (!o.bare){
    lamp = K.s('circle', {class:'lp6', cx:298, cy:85, r:23}); q = K.s('text', {class:'lq6', x:298, y:92, 'text-anchor':'middle', text:'?'});
    sv.append(lamp, q, K.s('text', {class:'lt6', x:298, y:134, 'text-anchor':'middle', text:o.out || 'F'}));
  }
  const G = {sv, k, sws};
  G.show = (a, b) => { const v = one ? [a] : [a, b]; sws.forEach((s, i) => { s.classList.toggle('on', !!v[i]); s.lastChild.textContent = o.L ? L[i] : `${L[i]} = ${v[i]}`; }); };
  G.set = async (a, b, ms = 320) => {
    const v = one ? [a] : [a, b], out = one ? F6.not(a) : F6[k](a, b);
    G.show(a, b); wOut.classList.remove('on'); if (lamp) lamp.classList.remove('on');
    wIn.forEach((w, i) => w.classList.toggle('on', !!v[i]));
    await K.wait(ms);
    wOut.classList.toggle('on', !!out);
    if (lamp){ lamp.classList.toggle('on', !!out); q.textContent = out; q.style.fill = out ? '#713f12' : '#64748b'; if (out) K.pop(lamp, 1.15); }
    return out;
  };
  G.reset = () => { wIn.forEach(w => w.classList.remove('on')); wOut.classList.remove('on'); if (lamp){ lamp.classList.remove('on'); q.textContent = '?'; q.style.fill = ''; } };
  if (lamp){ lamp.style.transformBox = 'fill-box'; lamp.style.transformOrigin = 'center'; }
  return G;
}
/* таблица, которая заполняется по мере перебора входов */
async function cycle6(G, box, one){
  const t = h('table', {class:'tb6'}, h('tr', {}, h('th', {}, 'A'), one ? '' : h('th', {}, 'B'), h('th', {}, 'F')));
  box.append(t);
  const R = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  for (const r of R){
    const out = await G.set(r[0], r[1], 260);
    t.append(h('tr', {class:'new6'}, ...r.map(x => h('td', {}, x)), h('td', {class:'f6' + (out ? ' one' : '')}, out)));
    await K.wait(420);
  }
}

ENT.game('gates', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m2 kg-gt', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.need = shuffle(NEED6.slice());
    const plan = ['out', 'which', 'need', 'table', 'lamp', 'sym', 'adder', 'trig'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({out, which, need, table, lamp, sym, adder, trig})[kind](next); },
      () => g.finish({say:'И (&) — 1, только если все входы 1. ИЛИ (1) — 1, если хотя бы один вход 1. НЕ — меняет сигнал, кружок на выходе означает инверсию. Полусумматор: сумма = A XOR B, перенос = A ∧ B. Триггер хранит 1 бит.'}));
  }
  /* ---------- что на выходе ---------- */
  function out(done){
    const k = K.pick(['and', 'and', 'or', 'or', 'not', 'nand', 'nor', 'xor']), a = K.rint(0, 1), b = K.rint(0, 1);
    const G = gate6(k), res = k === 'not' ? F6.not(a) : F6[k](a, b);
    F.ask.innerHTML = `Элемент «${N6[k]}». ${k === 'not' ? `На входе A = ${a}` : `На входах A = ${a}, B = ${b}`}. Загорится ли лампа?`;
    G.show(a, b); F.scene.append(G.sv);
    const R1 = '1 — лампа горит', R0 = '0 — лампа не горит';
    const box = choose(g, st, [R1, R0], res ? R1 : R0, async ok => {
      await G.set(a, b, 450);
      F.note.innerHTML = D6[k];
      K.after(g, st, ok, 'Верно!', `На выходе ${res}.`, done, 2500);
    });
    F.area.append(box);
    g.say('1 — есть напряжение, 0 — нет.');
  }
  /* ---------- что за элемент (по значку) ---------- */
  function which(done){
    const k = K.pick(['and', 'or', 'not', 'nand', 'nor', 'xor']), G = gate6(k);
    F.ask.innerHTML = 'Какой логический элемент изображён на схеме?';
    const tb = h('div');
    F.scene.append(G.sv, tb);
    const others = K.sample(Object.keys(N6).filter(x => x !== k), 3);
    const box = choose(g, st, shuffle([k, ...others]).map(x => N6[x]), N6[k], async ok => {
      await cycle6(G, tb, k === 'not');
      F.note.innerHTML = `Значок «${S6[k]}»${NEG6(k) ? ' с кружком на выходе (инверсия)' : ''} — это ${N6[k]}. ${D6[k]}`;
      K.after(g, st, ok, 'Верно!', `Это ${N6[k]}.`, done, 2600);
    });
    F.area.append(box);
    g.say('«&» — И, «1» — ИЛИ, «=1» — исключающее ИЛИ, кружок — НЕ.');
  }
  /* ---------- какой элемент нужен в жизни ---------- */
  function need(done){
    const Q = st.need.pop() || NEED6[0], G = gate6(Q.k, {L:Q.L, out:Q.o});
    F.ask.innerHTML = Q.t + ' Какой элемент здесь нужен?';
    F.scene.append(h('div', {class:'sc6'}, ...Q.L.map(x => h('span', {}, x)), h('span', {style:'font-size:20px'}, '→'), h('span', {}, Q.o)));
    const tb = h('div');
    const others = K.sample(['and', 'or', 'not', 'xor', 'nor'].filter(x => x !== Q.k), 3);
    const box = choose(g, st, shuffle([Q.k, ...others]).map(x => N6[x]), N6[Q.k], async ok => {
      F.scene.append(G.sv, tb);
      await cycle6(G, tb, Q.k === 'not');
      F.note.innerHTML = D6[Q.k];
      K.after(g, st, ok, 'Верно!', `Нужен элемент ${N6[Q.k]}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Представьте, при каких условиях срабатывает устройство.');
  }
  /* ---------- элемент по таблице истинности ---------- */
  function table(done){
    const k = K.pick(['and', 'or', 'nand', 'nor', 'xor']), R = [[0, 0], [0, 1], [1, 0], [1, 1]];
    F.ask.innerHTML = 'Какому элементу соответствует эта таблица истинности?';
    const t = h('table', {class:'tb6'}, h('tr', {}, h('th', {}, 'A'), h('th', {}, 'B'), h('th', {}, 'F')), ...R.map(r => { const v = F6[k](...r); return h('tr', {}, h('td', {}, r[0]), h('td', {}, r[1]), h('td', {class:'f6' + (v ? ' one' : '')}, v)); }));
    F.scene.append(t);
    const others = K.sample(['and', 'or', 'nand', 'nor', 'xor'].filter(x => x !== k), 3);
    const box = choose(g, st, shuffle([k, ...others]).map(x => N6[x]), N6[k], async ok => {
      const G = gate6(k); F.scene.append(G.sv);
      for (const r of R){ await G.set(r[0], r[1], 240); await K.wait(380); }
      F.note.innerHTML = D6[k];
      K.after(g, st, ok, 'Верно!', `Это ${N6[k]}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Посмотрите, в каких строках F = 1.');
  }
  /* ---------- все наборы, при которых лампа горит ---------- */
  function lamp(done){
    const k = K.pick(['and', 'or', 'nand', 'nor', 'xor']), G = gate6(k), R = [[0, 0], [0, 1], [1, 0], [1, 1]];
    F.ask.innerHTML = `Отметьте <b>все</b> наборы входов, при которых лампа горит (элемент «${N6[k]}»).`;
    G.show(0, 0); G.sws.forEach(s => { s.lastChild.textContent = s === G.sws[0] ? 'A = ?' : 'B = ?'; });
    const T = R.map(r => h('div', {class:'tile'}, h('i', {}, '💡'), h('b', {}, `A=${r[0]}, B=${r[1]}`)));
    F.scene.append(G.sv, h('div', {class:'tl t4 cb6'}, ...T));
    const good = T.filter((t, i) => F6[k](...R[i]));
    multiPick(g, st, F, T, good, async ok => {
      for (const [i, r] of R.entries()){
        const v = await G.set(r[0], r[1], 220);
        if (v){ T[i].querySelector('i').classList.add('on'); K.pop(T[i]); }
        await K.wait(320);
      }
      F.note.innerHTML = D6[k];
      K.after(g, st, ok, 'Верно!', 'Лампа горит в отмеченных зелёным наборах.', done, 2600);
    });
    g.say('Наборов может быть несколько.');
  }
  /* ---------- найти обозначение (нажатие) ---------- */
  function sym(done){
    const k = K.pick(['and', 'or', 'not', 'nand', 'nor', 'xor']), set = shuffle([k, ...K.sample(Object.keys(N6).filter(x => x !== k && !(k === 'not' && x === 'nor') && !(k === 'nor' && x === 'not')), 3)]);
    F.ask.innerHTML = `Найдите на схеме обозначение элемента «${N6[k]}».`;
    const T = set.map(x => h('div', {class:'tile'}, gate6(x, {bare:true}).sv, h('small', {}, '')));
    F.scene.append(h('div', {class:'tl t4 sy6'}, ...T));
    const win = T[set.indexOf(k)];
    tapPick(g, st, T, win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      for (const [i, t] of T.entries()){ t.lastChild.textContent = N6[set[i]]; K.appear(t.lastChild); await K.wait(120); }
      K.pop(win);
      F.note.innerHTML = 'В отечественных схемах: «&» — И, «1» — ИЛИ, «=1» — исключающее ИЛИ. <b>Кружок</b> на выходе — инверсия (НЕ): «&» с кружком — И-НЕ, «1» с кружком и двумя входами — ИЛИ-НЕ, с одним входом — НЕ.';
      K.after(g, st, ok, 'Верно!', `Обозначение «${N6[k]}» отмечено зелёным.`, done, 2700);
    });
    g.say('Смотрите на знак внутри и на кружок на выходе.');
  }
  /* ---------- полусумматор ---------- */
  function adder(done){
    const a = K.rint(0, 1), b = K.rint(0, 1), S = a ^ b, P = a & b;
    F.ask.innerHTML = `Полусумматор складывает два бита: A = ${a}, B = ${b}. Что будет на выходах S (сумма) и P (перенос)?`;
    const X = gate6('xor', {out:'S'}), Y = gate6('and', {out:'P'});
    X.show(a, b); Y.show(a, b);
    F.scene.append(X.sv, Y.sv);
    const lab = (s, p) => `S = ${s}, P = ${p}`;
    const box = choose(g, st, [lab(0, 0), lab(0, 1), lab(1, 0), lab(1, 1)], lab(S, P), async ok => {
      await Promise.all([X.set(a, b, 420), Y.set(a, b, 420)]);
      F.note.innerHTML = `Полусумматор: <b>S = A XOR B</b>, <b>P = A ∧ B</b>. ${a} + ${b} = ${P ? '10' : S}<sub>2</sub>${a & b ? ' — пишем 0 и 1 переносим, как в сложении столбиком' : ''}. Из сумматоров собирают арифметику процессора.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${lab(S, P)}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Сумма — исключающее ИЛИ, перенос — И.');
  }
  /* ---------- триггер хранит бит ---------- */
  function trig(done){
    F.ask.innerHTML = 'Нажали кнопку «Запомнить» и отпустили — а лампа продолжает гореть. Какой элемент так умеет?';
    const sv = K.s('svg', {class:'gs6', viewBox:'0 0 330 150'});
    const btn = K.s('g', {class:'sw6'}, K.s('rect', {x:2, y:21, width:108, height:38, rx:10}), K.s('text', {x:56, y:46, 'text-anchor':'middle', text:'Запомнить'}));
    const rst = K.s('g', {class:'sw6'}, K.s('rect', {x:2, y:91, width:108, height:38, rx:10}), K.s('text', {x:56, y:116, 'text-anchor':'middle', text:'Сброс'}));
    const wS = K.s('path', {class:'w6', d:'M110 40 H142'}), wR = K.s('path', {class:'w6', d:'M110 110 H142'}), wQ = K.s('path', {class:'w6', d:'M222 75 H274'});
    const lampEl = K.s('circle', {class:'lp6', cx:298, cy:75, r:23});
    sv.append(btn, rst, wS, wR, K.s('rect', {class:'gb6', x:142, y:20, width:80, height:110, rx:6}), K.s('text', {class:'gl6', x:182, y:86, 'text-anchor':'middle', text:'T'}),
      K.s('text', {class:'lt6', x:150, y:46, text:'S'}), K.s('text', {class:'lt6', x:150, y:116, text:'R'}), wQ, lampEl, K.s('text', {class:'lt6', x:298, y:122, 'text-anchor':'middle', text:'Q'}));
    const tr = h('div', {class:'tr6'});
    F.scene.append(sv, tr);
    const box = choose(g, st, shuffle(['триггер', 'сумматор', 'инвертор', 'конъюнктор']), 'триггер', async ok => {
      const step = async (txt, s, r, q) => { tr.textContent = txt; btn.classList.toggle('on', s); rst.classList.toggle('on', r); wS.classList.toggle('on', s); wR.classList.toggle('on', r); await K.wait(300); wQ.classList.toggle('on', q); lampEl.classList.toggle('on', q); await K.wait(650); };
      await step('нажали «Запомнить» → Q = 1', true, false, true);
      await step('отпустили — бит хранится, Q = 1', false, false, true);
      await step('нажали «Сброс» → Q = 0', false, true, false);
      await step('отпустили — хранится 0', false, false, false);
      F.note.innerHTML = '<b>Триггер</b> хранит 1 бит информации: он «помнит» последнее состояние. Из триггеров строят регистры процессора и память.';
      K.after(g, st, ok, 'Верно!', 'Это триггер.', done, 2600);
    });
    F.area.append(box);
    g.say('Этот элемент — основа регистров и памяти.');
  }
  g.start();
}});

/* ===================== 2-9 Конструктор схем: схема ↔ формула, сигналы, число элементов, поиск ошибки ===================== */
K.css('kg-ci-css', `
.kg-ci svg.cs7{display:block;width:100%;height:auto;margin:0 auto;overflow:visible}
.kg-ci .w7{fill:none;stroke:#94a3b8;stroke-width:3.5;stroke-linecap:round;transition:stroke .2s}
.kg-ci .w7.on{stroke:#f59e0b;stroke-dasharray:9 7;animation:kgcif .6s linear infinite}
@keyframes kgcif{to{stroke-dashoffset:-16}}
.kg-ci .gb7{fill:var(--card);stroke:var(--ink);stroke-width:2.5;transition:fill .2s,stroke .2s}
.kg-ci .gi7{fill:var(--card);stroke:var(--ink);stroke-width:2.5}
.kg-ci .gl7{font:800 21px "JetBrains Mono",ui-monospace,monospace;fill:var(--ink);font-variant-ligatures:none;pointer-events:none}
.kg-ci .gt7.hl .gb7{fill:rgba(245,158,11,.22);stroke:#d97706}
.kg-ci .gt7.ok .gb7{fill:rgba(34,197,94,.22);stroke:#16a34a}
.kg-ci .gt7.bad .gb7{fill:rgba(239,68,68,.2);stroke:#dc2626}
.kg-ci .gt7[data-tap]{cursor:pointer}
.kg-ci .in7{font:800 18px Arial,Helvetica,sans-serif;fill:var(--ink)}
.kg-ci .tm7{fill:var(--ink)}
.kg-ci .vb7{font:800 14px Arial,Helvetica,sans-serif;fill:#b45309}
.kg-ci .fl7{font:800 13px "JetBrains Mono",ui-monospace,monospace;fill:#7c3aed;font-variant-ligatures:none}
.kg-ci .lp7{fill:#e5e7eb;stroke:#64748b;stroke-width:3;transition:fill .2s,stroke .2s;transform-box:fill-box;transform-origin:center}
.kg-ci .lp7.on{fill:#fde047;stroke:#ca8a04;filter:drop-shadow(0 0 8px #facc15)}
.kg-ci .fm7{text-align:center;font:800 19px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;margin:2px auto 6px}
.kg-ci .fm7 small{display:block;font:600 12.5px/1.3 "Golos Text",sans-serif;color:var(--mut)}
.kg-ci .bl7 .tile{padding:6px}
.kg-ci .bl7 .tile svg{max-width:300px}
.kg-ci .bl7 .tile small{font:800 13px/1.2 "JetBrains Mono",ui-monospace,monospace;color:#7c3aed;min-height:16px}
.kg-ci .sw7{display:flex;justify-content:center;gap:10px;margin:4px auto 6px}
.kg-ci .sw7 .tile{width:74px;padding:6px 4px}
.kg-ci .sw7 .tile b{font:800 18px/1.2 "JetBrains Mono",ui-monospace,monospace}
.kg-ci .cnt7{text-align:center;font-weight:800;font-size:15px;min-height:22px}
.kg-ci .cnt7 b{color:#7c3aed;font-size:18px}
@container (max-width:520px){
  .kg-ci .fm7{font-size:16px}
  .kg-ci .bl7 .tile svg{max-width:100%}
}
`);
const GS7 = {and:'&', or:'1', not:'1'};
const GN7 = {and:'И', or:'ИЛИ', not:'НЕ'};
const V7 = ['A', 'B', 'C'];
const C7 = ['A ∧ ¬B ∨ C', '(A ∨ B) ∧ ¬C', '¬(A ∧ B) ∨ C', '¬(A ∨ B) ∧ C', 'A ∨ B ∧ C', '(A ∨ B) ∧ C', 'A ∧ B ∨ ¬C', '¬A ∧ (B ∨ C)', 'A ∧ ¬(B ∨ C)', '¬A ∨ B ∧ C', '(A ∨ ¬B) ∧ C', 'A ∨ ¬(B ∧ C)'];
const ORD7 = ['A ∧ ¬B ∨ C', '¬(A ∧ B) ∨ C', '¬(A ∨ B) ∧ C', '(A ∨ ¬B) ∧ C', 'A ∨ ¬(B ∧ C)', '(¬A ∨ B) ∧ C', 'A ∧ ¬(B ∨ C)', '¬(A ∨ B ∧ C)'];
const LAB7 = ['A ∧ ¬B ∧ C', '¬A ∧ B ∧ C', 'A ∧ B ∧ ¬C', '¬(A ∨ B) ∧ C', 'A ∧ ¬(B ∨ C)', '¬A ∧ ¬B ∧ C', '¬(¬A ∨ B) ∧ C'];
const cl7 = n => n.t === 'v' || n.t === 'c' ? {t:n.t, n:n.n, v:n.v} : {t:n.t, a:cl7(n.a), b:n.b ? cl7(n.b) : undefined, paren:n.paren};
const vec7 = n => rows5(3).map(r => ev5(n, env5(V7, r))).join('');
/* похожие, но другие формулы: ∧ ↔ ∨, лишнее или потерянное ¬ */
function mut7(n){
  const res = [];
  if (n.t === 'v') res.push({t:'not', a:{t:'v', n:n.n}});
  if (n.t === 'not'){ res.push(cl7(n.a)); for (const m of mut7(n.a)) if (m.t !== 'not') res.push({t:'not', a:m, paren:n.paren}); }
  if (n.t === 'and' || n.t === 'or'){
    res.push(Object.assign(cl7(n), {t:n.t === 'and' ? 'or' : 'and'}));
    for (const m of mut7(n.a)) res.push(Object.assign(cl7(n), {a:m}));
    for (const m of mut7(n.b)) res.push(Object.assign(cl7(n), {b:m}));
  }
  return res;
}
function others7(ast, k){
  const v0 = vec7(ast), seen = new Set([v0]), out = [];
  for (const m of shuffle(mut7(ast))){ const v = vec7(m), s = pr5(m); if (seen.has(v) || out.some(x => pr5(x) === s)) continue; seen.add(v); out.push(m); if (out.length === k) break; }
  return out;
}
/* схема по дереву формулы: входы слева, элементы по столбцам, лампа справа */
function circ7(ast, o = {}){
  const RH = 54, TOP = 30, leaves = [], gates = [];
  const walk = n => {
    if (n.t === 'v' || n.t === 'c'){ n._y = TOP + leaves.length * RH + RH / 2; leaves.push(n); n._col = 0; n._x = 46; return; }
    walk(n.a); if (n.b) walk(n.b);
    n._col = 1 + Math.max(n.a._col, n.b ? n.b._col : 0);
    n._y = n.b ? (n.a._y + n.b._y) / 2 : n.a._y;
    gates.push(n);
  };
  walk(ast);
  const maxC = ast._col || 0, GL = c => 74 + (c - 1) * 84, GW = 44;
  gates.forEach(n => { n._l = GL(n._col); n._x = n._l + GW + (n.t === 'not' ? 12 : 0); });
  const lampX = (maxC ? ast._x : 46) + 42, W = lampX + 26, H = TOP + leaves.length * RH + 8;
  const sv = K.s('svg', {class:'cs7', viewBox:`0 0 ${W} ${H}`, style:`max-width:${Math.round(W * (o.scale || 1.15))}px`});
  const wires = new Map(), gEl = new Map(), vals = new Map(), inTxt = [];
  const wire = (from, toX) => { const w = K.s('path', {class:'w7', d:`M${from._x} ${from._y} H${toX}`}); wires.set(from, w); sv.append(w); };
  leaves.forEach(n => {
    const t = K.s('text', {class:'in7', x:4, y:n._y + 6, text:n.n}); inTxt.push(t);
    sv.append(t, K.s('circle', {class:'tm7', cx:46, cy:n._y, r:4}));
  });
  for (const n of gates){ wire(n.a, n._l); if (n.b) wire(n.b, n._l); }
  wire(ast, lampX - 18);
  for (const n of gates){
    const ys = n.b ? [n.a._y, n.b._y] : [n._y], top = Math.min(...ys) - 17, bot = Math.max(...ys) + 17;
    const g = K.s('g', {class:'gt7'}, K.s('rect', {class:'gb7', x:n._l, y:top, width:GW, height:bot - top, rx:5}), K.s('text', {class:'gl7', x:n._l + GW / 2, y:(top + bot) / 2 + 8, 'text-anchor':'middle', text:GS7[n.t]}));
    if (n.t === 'not') g.append(K.s('circle', {class:'gi7', cx:n._l + GW + 6, cy:n._y, r:6}));
    const vb = K.s('text', {class:'vb7', x:n._x + 4, y:n._y - 6, text:''}), fl = K.s('text', {class:'fl7', x:n._l + GW / 2, y:top - 5, 'text-anchor':'middle', text:''});
    g.append(vb); sv.append(g, fl);
    gEl.set(n, g); vals.set(n, {vb, fl});
  }
  const lamp = K.s('circle', {class:'lp7', cx:lampX, cy:ast._y, r:17});
  sv.append(lamp, K.s('text', {class:'in7', x:lampX, y:ast._y + 40, 'text-anchor':'middle', text:'F'}));
  const C = {sv, gates, leaves, gEl, lamp, ast, wires};
  let tok = 0;
  C.showIn = E => leaves.forEach((n, i) => { inTxt[i].textContent = E ? `${n.n}=${E[n.n]}` : n.n; });
  C.reset = () => { wires.forEach(w => w.classList.remove('on')); lamp.classList.remove('on'); vals.forEach(v => { v.vb.textContent = ''; }); gEl.forEach(g => g.classList.remove('hl')); };
  C.run = async (E, ms = 380) => {
    const my = ++tok;
    C.reset(); C.showIn(E);
    for (const n of leaves) wires.get(n).classList.toggle('on', !!E[n.n]);
    await K.wait(ms);
    for (let c = 1; c <= maxC; c++){
      if (my !== tok) return ev5(ast, E);
      for (const n of gates.filter(x => x._col === c)){
        const v = ev5(n, E); vals.get(n).vb.textContent = v;
        wires.get(n).classList.toggle('on', !!v);
      }
      await K.wait(ms);
    }
    const out = ev5(ast, E);
    if (my !== tok) return out;
    lamp.classList.toggle('on', !!out); if (out) K.pop(lamp, 1.2);
    return out;
  };
  /* подпись над элементом; если место занято соседней подписью или проводом — выше или под элементом */
  const span = n => { const ys = n.b ? [n.a._y, n.b._y] : [n._y]; return [Math.min(...ys) - 17, Math.max(...ys) + 17]; };
  const solid = [...gates.map(n => { const [y1, y2] = span(n); return {x1:n._l - 2, x2:n._l + GW + (n.t === 'not' ? 14 : 2), y1, y2}; }),
    ...[...wires.entries()].map(([f, w]) => ({x1:f._x, x2:+w.getAttribute('d').split('H')[1], y1:f._y - 2, y2:f._y + 2}))];
  const placed = new Map();
  const free = b => ![...solid, ...placed.values()].some(o => b.x1 < o.x2 && o.x1 < b.x2 && b.y1 < o.y2 && o.y1 < b.y2);
  C.flabel = (n, t) => {
    const el = vals.get(n).fl, cx = n._l + GW / 2, w = [...t].length * 7.9 + 6, [top, bot] = span(n);
    placed.delete(n);
    const box = y => ({x1:cx - w / 2, x2:cx + w / 2, y1:y - 11, y2:y + 3});
    const y = [top - 5, top - 19, bot + 14, top - 33].find(c => free(box(c))) ?? top - 5;
    el.setAttribute('y', y); el.textContent = t; placed.set(n, box(y));
  };
  return C;
}
const asg7 = r => V7.map((v, k) => `${v}=${r[k]}`).join(', ');

ENT.game('circuit', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m2 kg-ci', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.pool = shuffle(C7.slice());
    const plan = ['formula', 'light', 'count', 'build', 'fix', 'order', 'table', 'lab'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({formula, light, count, build:buildC, fix, order, table, lab})[kind](next); },
      () => g.finish({say:'Схема ↔ формула: идём от входов к выходу и записываем результат каждого элемента. Элементов столько же, сколько операций в формуле. Выход схемы считаем по столбцам слева направо.'}));
  }
  const nextF = () => st.pool.pop() || K.pick(C7);
  /* ---------- формула по схеме ---------- */
  async function formula(done){
    const s = nextF(), a = parse5(s), C = circ7(a);
    F.ask.innerHTML = 'Какую формулу реализует эта схема?';
    F.scene.append(C.sv);
    const alts = others7(a, 3).map(m => pr5(m));
    const box = choose(g, st, shuffle([s, ...alts]), s, async ok => {
      for (const n of order5(a)){
        const gEl = C.gEl.get(n); gEl.classList.add('hl');
        C.flabel(n, pr5(Object.assign({}, n, {paren:false})));
        await K.wait(650);
        gEl.classList.remove('hl');
      }
      F.note.innerHTML = 'Идём от входов к выходу и подписываем выход каждого элемента. Подпись последнего элемента — это и есть формула F.';
      K.after(g, st, ok, 'Верно!', `Схема реализует F = ${s}.`, done, 2800);
    });
    F.area.append(box);
    g.say('«&» — И, «1» — ИЛИ, «1» с кружком — НЕ.');
  }
  /* ---------- при каком наборе лампа горит ---------- */
  function light(done){
    let s, a, R, yes, no;
    for (let k = 0; k < 40; k++){ s = nextF(); a = parse5(s); R = rows5(3); yes = R.filter(r => ev5(a, env5(V7, r))); no = R.filter(r => !ev5(a, env5(V7, r))); if (yes.length && no.length >= 3) break; }
    const C = circ7(a), r0 = K.pick(yes);
    F.ask.innerHTML = 'При каком наборе входов лампа <b>загорится</b>?';
    F.scene.append(h('div', {class:'fm7', html:`F = ${s}`}), C.sv);
    const box = choose(g, st, shuffle([asg7(r0), ...K.sample(no, 3).map(asg7)]), asg7(r0), async ok => {
      await C.run(env5(V7, r0), 520);
      F.note.innerHTML = 'Подставляем значения на входы и считаем по столбцам слева направо: выход каждого элемента идёт на вход следующего.';
      K.after(g, st, ok, 'Верно!', `Лампа горит при ${asg7(r0)}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Ток бежит слева направо: от переключателей к лампе.');
  }
  /* ---------- сколько элементов ---------- */
  async function count(done){
    const s = nextF(), a = parse5(s), m = ops5(a).length;
    F.ask.innerHTML = `Сколько логических элементов нужно для схемы F = ${s}?`;
    const C = circ7(a), cnt = h('div', {class:'cnt7'});
    C.gEl.forEach(gg => { gg.style.opacity = 0; });
    C.wires.forEach(w => { w.style.opacity = 0; });
    F.scene.append(C.sv, cnt);
    const box = choose(g, st, fill4(m, [m - 1, m + 1, 3, m + 2].filter(x => x > 0 && x !== m)), String(m), async ok => {
      const b = h('b'); cnt.replaceChildren('элементов: ', b); let k = 0;
      for (const n of order5(a)){
        for (const x of [n.a, n.b]) if (x && C.wires.get(x).style.opacity === '0'){ C.wires.get(x).style.opacity = 1; K.anim(C.wires.get(x), [{opacity:0}, {opacity:1}], {duration:300}); }
        const gg = C.gEl.get(n); gg.style.opacity = 1; K.pop(gg, 1.15);
        b.textContent = ++k; C.flabel(n, GN7[n.t]);
        await K.wait(420);
      }
      C.wires.get(a).style.opacity = 1; K.anim(C.wires.get(a), [{opacity:0}, {opacity:1}], {duration:300});
      F.note.innerHTML = `Число элементов = число операций в формуле: ${order5(a).map(n => GN7[n.t]).join(', ')} — всего <b>${m}</b>. Каждое ¬ — отдельный элемент НЕ.`;
      K.after(g, st, ok, 'Верно!', `Нужно ${m} ${K.plural(m, ['элемент', 'элемента', 'элементов'])}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Посчитайте операции в формуле.');
  }
  /* ---------- какая схема подходит к формуле (нажатие) ---------- */
  function buildC(done){
    const s = nextF(), a = parse5(s), alts = others7(a, 2), list = shuffle([a, ...alts]);
    F.ask.innerHTML = `Какая схема соответствует формуле F = ${s}? Нажмите на неё.`;
    const T = list.map(x => h('div', {class:'tile'}, circ7(x, {scale:1}).sv, h('small', {}, '')));
    F.scene.append(h('div', {class:'tl t2 bl7', style:'grid-template-columns:minmax(0,1fr);max-width:360px'}, ...T));
    const win = T[list.indexOf(a)];
    tapPick(g, st, T, win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      for (const [i, t] of T.entries()){ t.lastChild.textContent = 'F = ' + pr5(list[i]); K.appear(t.lastChild); await K.wait(200); }
      F.note.innerHTML = 'Проверяйте по порядку действий: какой элемент первым получает входы, что идёт на вход последнего элемента, где стоят инверторы.';
      K.after(g, st, ok, 'Верно!', 'Подходящая схема отмечена зелёным.', done, 2800);
    });
    g.say('Сравните элементы и то, куда подключены входы.');
  }
  /* ---------- найти перепутанный элемент (нажатие) ---------- */
  function fix(done){
    let s, a, bad;
    for (let k = 0; k < 40; k++){ s = nextF(); a = parse5(s); const bin = ops5(a).filter(n => n.t !== 'not'); if (bin.length && ops5(a).length >= 2){ bad = K.pick(bin); break; } }
    const want = bad.t;
    bad.t = want === 'and' ? 'or' : 'and';
    const C = circ7(a);
    F.ask.innerHTML = `Схема должна реализовать F = ${s}, но один элемент перепутан. Нажмите на него.`;
    F.scene.append(C.sv);
    const list = C.gates.map(n => C.gEl.get(n));
    for (const gg of list) gg.insertBefore(K.s('rect', {x:gg.firstChild.getAttribute('x') - 6, y:gg.firstChild.getAttribute('y') - 6, width:+gg.firstChild.getAttribute('width') + 12, height:+gg.firstChild.getAttribute('height') + 12, fill:'transparent'}), gg.firstChild);
    const win = C.gEl.get(bad);
    tapPick(g, st, list, win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      await K.wait(500);
      bad.t = want;
      const lab = win.querySelector('.gl7');
      await K.anim(lab, [{opacity:1}, {opacity:0}], {duration:200, fill:'forwards'});
      lab.textContent = GS7[want];
      await K.anim(lab, [{opacity:0}, {opacity:1}], {duration:250, fill:'forwards'});
      win.classList.remove('bad'); win.classList.add('ok'); K.pop(win, 1.15);
      F.note.innerHTML = `Там должен стоять элемент <b>${GN7[want]}</b> («${GS7[want]}»), а стоял ${GN7[want === 'and' ? 'or' : 'and']}. Сверяйте каждый элемент с операцией в формуле.`;
      K.after(g, st, ok, 'Верно!', `Перепутан элемент: нужен ${GN7[want]}.`, done, 2800);
    });
    g.say('Сверяйте каждый элемент с формулой.');
  }
  /* ---------- порядок подключения ---------- */
  function order(done){
    const s = K.pick(ORD7), a = parse5(s), ord = order5(a), right = ord.map(n => GN7[n.t]).join(' → ');
    F.ask.innerHTML = `В каком порядке подключаются элементы схемы для F = ${s}?`;
    const C = circ7(a); C.gEl.forEach(gg => { gg.style.opacity = .15; });
    F.scene.append(C.sv);
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(i => GN7[ord[i].t]).join(' → '));
    const opts = uniq([right, ...shuffle(perms.filter(x => x !== right))]).slice(0, 4);
    const box = choose(g, st, shuffle(opts), right, async ok => {
      for (const [i, n] of ord.entries()){ const gg = C.gEl.get(n); gg.style.opacity = 1; K.pop(gg, 1.15); C.flabel(n, `${i + 1}. ${GN7[n.t]}`); await K.wait(520); }
      F.note.innerHTML = 'Элементы рисуют в порядке действий: <b>скобки → НЕ → И → ИЛИ</b>, начиная от входов. Выход последнего элемента — результат F.';
      K.after(g, st, ok, 'Верно!', `Порядок: ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Скобки → НЕ → И → ИЛИ.');
  }
  /* ---------- сколько наборов зажигают лампу ---------- */
  function table(done){
    const s = nextF(), a = parse5(s), C = circ7(a), R = rows5(3), ones = R.filter(r => ev5(a, env5(V7, r))).length;
    F.ask.innerHTML = 'При скольких наборах входов (из 8) лампа горит?';
    const cnt = h('div', {class:'cnt7'});
    F.scene.append(h('div', {class:'fm7', html:`F = ${s}`}), C.sv, cnt);
    const box = choose(g, st, fill4(ones, [ones + 1, ones - 1, 8 - ones, ones + 2].filter(x => x >= 0 && x <= 8 && x !== ones)), String(ones), async ok => {
      const b = h('b'); cnt.replaceChildren('лампа горела: ', b); b.textContent = '0'; let k = 0;
      for (const r of R){ const v = await C.run(env5(V7, r), 90); if (v){ b.textContent = ++k; K.pop(b, 1.3); } await K.wait(260); }
      F.note.innerHTML = `Перебрали все 2<sup>3</sup> = 8 наборов: лампа горит в <b>${ones}</b> из них. Это число единиц в столбце F таблицы истинности.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${ones}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Схема переберёт все 8 наборов, а вы ответьте раньше неё.');
  }
  /* ---------- включить лампу переключателями ---------- */
  function lab(done){
    const s = K.pick(LAB7), a = parse5(s), C = circ7(a), sol = rows5(3).find(r => ev5(a, env5(V7, r)));
    F.ask.innerHTML = 'Включите нужные переключатели, чтобы лампа загорелась, и нажмите «Проверить».';
    const T = V7.map(v => h('div', {class:'tile'}, h('b', {}, `${v} = 0`), h('small', {}, 'выкл.')));
    F.scene.append(h('div', {class:'fm7', html:`F = ${s}`}), h('div', {class:'sw7'}, ...T), C.sv);
    const E = () => Object.fromEntries(V7.map((v, k) => [v, T[k].classList.contains('sel') ? 1 : 0]));
    const live = () => { const e = E(); T.forEach((t, k) => { t.firstChild.textContent = `${V7[k]} = ${e[V7[k]]}`; t.lastChild.textContent = e[V7[k]] ? 'вкл.' : 'выкл.'; }); C.run(e, 60); };
    T.forEach(t => t.addEventListener('click', () => { if (!st.busy) setTimeout(live, 0); }));
    C.run(E(), 1);
    const good = T.filter((t, k) => sol[k]);
    multiPick(g, st, F, T, good, async ok => {
      const e = env5(V7, sol);
      T.forEach((t, k) => { t.firstChild.textContent = `${V7[k]} = ${sol[k]}`; t.lastChild.textContent = sol[k] ? 'вкл.' : 'выкл.'; });
      await C.run(e, 380);
      F.note.innerHTML = `Лампа горит только при ${asg7(sol)}. Проверяйте элементы по порядку: где нужна 1, где 0 (после инвертора 0 превращается в 1).`;
      K.after(g, st, ok, 'Лампа горит!', `Нужно: ${asg7(sol)}.`, done, 2700);
    }, 'Проверить');
    g.say('Нажимайте на переключатели и следите за током.');
  }
  g.start();
}});

})();
