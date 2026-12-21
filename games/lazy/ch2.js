/* Раздел 2: игры «Весы информации» (2-1), «Редакция новостей» (2-3), «Круги Эйлера» (2-6).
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

})();
