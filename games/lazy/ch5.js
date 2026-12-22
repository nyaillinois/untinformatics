/* Раздел 5: игры по Python. Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ---------- общее для игр раздела: код, консоль, варианты ---------- */
K.css('kg-py-css', `
.kg-py .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-py .ask code,.kg-py .kg-opt code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-py pre.pc{max-width:520px;margin:0 auto 8px;text-align:left;font-size:14.5px;font-variant-ligatures:none}
.kg-py code,.kg-py .kg-opt,.kg-py .outbox{font-variant-ligatures:none}
.kg-py pre.pc .ln{display:block;padding:0 6px;margin:0 -6px;border-radius:5px;transition:background .25s,box-shadow .25s;min-height:1.6em}
.kg-py pre.pc .ln.cur{background:rgba(250,204,21,.22);box-shadow:inset 3px 0 0 #facc15}
.kg-py .outbox{max-width:520px;margin:8px auto 0}
.kg-py .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:600px;margin:12px auto 0}
.kg-py .kg-btns.k2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:420px}
.kg-py .kg-btns.k3{grid-template-columns:repeat(3,minmax(0,1fr))}
.kg-py .kg-opt.mono{font-family:"JetBrains Mono",ui-monospace,monospace;white-space:pre-wrap}
.kg-py .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-py .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-py .xn b{color:var(--ink)}
.kg-py .xn code{font-family:"JetBrains Mono",ui-monospace,monospace}
@container (max-width:520px){
  .kg-py .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-py .kg-btns.k3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .kg-py .kg-opt{padding:10px 6px;min-width:0}
  .kg-py .kg-btns.mono .kg-opt{font-size:13.5px}
  .kg-py pre.pc{font-size:13px}
}
`);
/* блок кода Python с подсветкой и строками .ln */
function pyCode(src){
  const pre = h('pre', {class:'code pc'});
  pre.innerHTML = src.replace(/^\n/, '').split('\n').map(ln => `<span class="ln">${ENT.highlight(ln, 'py') || ' '}</span>`).join('');
  return pre;
}
const markLn = (pre, i) => [...pre.children].forEach((x, k) => x.classList.toggle('cur', k === i));
/* значение Python как строка: списки, строки в кавычках, True/False */
const pyRepr = v => Array.isArray(v) ? '[' + v.map(pyRepr).join(', ') + ']' : typeof v === 'string' ? `'${v}'` : typeof v === 'boolean' ? (v ? 'True' : 'False') : v == null ? 'None' : String(v);
const pyStr = v => typeof v === 'string' ? v : pyRepr(v);
const fdiv = (a, b) => Math.floor(a / b), fmod = (a, b) => a - b * Math.floor(a / b);
/* консоль, которая печатает текст по буквам */
async function typeOut(box, text, speed = 28){
  box.textContent = '';
  for (const ch of text){ box.textContent += ch; await K.wait(speed); }
}
/* общий каркас: ask, сцена, варианты, пояснение, кнопка */
function frame(g){
  const F = {ask:h('div', {class:'ask'}), scene:h('div'), area:h('div'), note:h('div', {class:'xn'}), go:h('div', {class:'go'})};
  g.stage.append(F.ask, F.scene, F.area, F.note, F.go);
  F.clear = () => [F.ask, F.scene, F.area, F.note, F.go].forEach(x => x.replaceChildren());
  return F;
}
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);

/* ===================== 5-1 Робот и блок-схемы ===================== */
K.css('kg-algo-css', `
.kg-algo svg.fc{display:block;width:100%;max-width:330px;margin:0 auto;height:auto;overflow:visible}
.kg-algo .fc .blk{fill:#e0e7ff;stroke:#4f46e5;stroke-width:2.5}
.kg-algo .fc .blk.oval{fill:#dcfce7;stroke:#16a34a}
.kg-algo .fc .blk.para{fill:#fef3c7;stroke:#d97706}
.kg-algo .fc .blk.diam{fill:#fce7f3;stroke:#db2777}
.kg-algo .fc .slot{fill:var(--soft);stroke:#94a3b8;stroke-width:2;stroke-dasharray:6 5}
.kg-algo .fc .blk.new{transform-box:fill-box;transform-origin:center;animation:kga-in .45s cubic-bezier(.3,1.5,.6,1)}
.kg-algo .fc text{font:600 13px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;fill:#0f172a;text-anchor:middle;dominant-baseline:central}
.kg-algo .fc text.slt{fill:var(--ink)}
.kg-algo .fc text.lbl{font:700 12px "Golos Text",sans-serif;fill:var(--mut)}
.kg-algo .fc .edge{fill:none;stroke:#64748b;stroke-width:2}
.kg-algo .fc .tok{fill:#facc15;stroke:#b45309;stroke-width:2;filter:drop-shadow(0 0 4px #facc15)}
.kg-algo .kg-opt svg{display:block;margin:0 auto 4px;width:54px;height:30px}
.kg-algo .kg-opt{font-size:14px;padding:8px 4px;overflow-wrap:anywhere}
.kg-algo .bot{display:flex;gap:12px;align-items:flex-start;max-width:560px;margin:0 auto}
.kg-algo .bot .rb{font-size:52px;line-height:1;flex:none}
.kg-algo .rc{flex:1;min-width:0;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;font-size:15px}
.kg-algo .rc .who{font-size:14px;color:var(--mut);margin-bottom:6px}
.kg-algo .rc ol{margin:0;padding-left:24px}
.kg-algo .rc li{padding:3px 8px;margin:2px 0;border-radius:7px;transition:background .25s}
.kg-algo .rc li.cur{background:#fef3c7;color:#111}
.kg-algo .rc li.badl{background:var(--badbg)}
.kg-algo .bub{max-width:480px;margin:10px auto 0;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:8px 14px;font-weight:600;text-align:center;min-height:24px}
@keyframes kga-in{from{transform:scale(.5);opacity:0}to{transform:none;opacity:1}}
`);
const SHAPES = {oval:['Овал', 'начало и конец'], para:['Параллелограмм', 'ввод и вывод данных'], rect:['Прямоугольник', 'действие, вычисление'], diam:['Ромб', 'условие с выходами «да» и «нет»']};
const SH_ICON = {
  oval:'<svg viewBox="0 0 54 30"><rect x="3" y="5" width="48" height="20" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/></svg>',
  para:'<svg viewBox="0 0 54 30"><polygon points="12,5 51,5 42,25 3,25" fill="#fef3c7" stroke="#d97706" stroke-width="2"/></svg>',
  rect:'<svg viewBox="0 0 54 30"><rect x="5" y="5" width="44" height="20" rx="2" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/></svg>',
  diam:'<svg viewBox="0 0 54 30"><polygon points="27,2 51,15 27,28 3,15" fill="#fce7f3" stroke="#db2777" stroke-width="2"/></svg>',
};
const FCS = {
  lin:{h:300, type:'Линейный', blocks:[
      {s:'oval', x:160, y:26, w:120, h:36, t:'Начало'}, {s:'para', x:160, y:88, w:156, h:38, t:'ввод a, b'},
      {s:'rect', x:160, y:150, w:150, h:38, t:'s = a + b'}, {s:'para', x:160, y:212, w:156, h:38, t:'вывод s'},
      {s:'oval', x:160, y:274, w:120, h:36, t:'Конец'}],
    edges:[{p:[[160, 44], [160, 69]]}, {p:[[160, 107], [160, 131]]}, {p:[[160, 169], [160, 193]]}, {p:[[160, 231], [160, 256]]}],
    path:[[160, 26], [160, 88], [160, 150], [160, 212], [160, 274]], why:'Команды идут одна за другой, без условий и повторов.'},
  ifc:{h:330, type:'Разветвляющийся', blocks:[
      {s:'oval', x:160, y:26, w:120, h:36, t:'Начало'}, {s:'para', x:160, y:88, w:140, h:38, t:'ввод x'},
      {s:'diam', x:160, y:160, w:132, h:62, t:'x > 0'}, {s:'para', x:64, y:236, w:122, h:38, t:'вывод "−"'},
      {s:'para', x:256, y:236, w:122, h:38, t:'вывод "+"'}, {s:'oval', x:160, y:304, w:120, h:36, t:'Конец'}],
    edges:[{p:[[160, 44], [160, 69]]}, {p:[[160, 107], [160, 129]]}, {p:[[94, 160], [64, 160], [64, 217]]}, {p:[[226, 160], [256, 160], [256, 217]]},
      {p:[[64, 255], [64, 272], [160, 272]], a:false}, {p:[[256, 255], [256, 272], [160, 272]], a:false}, {p:[[160, 272], [160, 286]]}],
    labels:[[78, 148, 'нет'], [242, 148, 'да']],
    path:[[160, 26], [160, 88], [160, 160], [226, 160], [256, 160], [256, 236], [256, 272], [160, 272], [160, 304]], why:'Ромб-условие делит путь на две ветви: выполняется только одна из них.'},
  loop:{h:345, type:'Циклический', blocks:[
      {s:'oval', x:160, y:26, w:120, h:36, t:'Начало'}, {s:'rect', x:160, y:86, w:130, h:38, t:'i = 1'},
      {s:'diam', x:160, y:160, w:132, h:62, t:'i <= 3'}, {s:'para', x:160, y:236, w:136, h:38, t:'вывод i'},
      {s:'rect', x:160, y:296, w:136, h:38, t:'i = i + 1'}, {s:'oval', x:276, y:300, w:84, h:34, t:'Конец'}],
    edges:[{p:[[160, 44], [160, 67]]}, {p:[[160, 105], [160, 129]]}, {p:[[160, 191], [160, 217]]}, {p:[[160, 255], [160, 277]]},
      {p:[[160, 315], [160, 330], [26, 330], [26, 116], [158, 116]]}, {p:[[226, 160], [276, 160], [276, 281]]}],
    labels:[[174, 204, 'да'], [244, 148, 'нет']],
    path:(() => { const a = [[160, 26], [160, 86], [160, 160]]; for (let i = 0; i < 3; i++) a.push([160, 236], [160, 296], [160, 330], [26, 330], [26, 116], [160, 116], [160, 160]); a.push([226, 160], [276, 160], [276, 300]); return a; })(),
    why:'Стрелка возвращается назад к условию — команды повторяются, пока i <= 3 (вывод: 1, 2, 3).'},
};
const PROPS = ['Дискретность', 'Понятность', 'Определённость', 'Результативность', 'Массовость', 'Конечность'];
const BOTS = [
  {p:'Понятность', who:'Робот-пылесос знает только команды «вперёд», «назад», «налево», «направо».', steps:['вперёд', 'налево', 'приготовь борщ', 'вперёд'], bad:2, say:'❓ Команды «приготовь борщ» нет в моей системе команд!'},
  {p:'Понятность', who:'Чертёжник умеет только «опустить перо» и «сместиться на (a, b)».', steps:['опустить перо', 'сместиться на (2, 0)', 'нарисовать красивый дом'], bad:2, say:'❓ Я не умею «рисовать дом» — такой команды нет в СКИ.'},
  {p:'Определённость', who:'Робот-повар варит суп.', steps:['налить 2 л воды', 'добавить немного соли', 'варить 20 минут'], bad:1, say:'🤷 Сколько это — «немного»? Каждый раз выйдет по-разному.'},
  {p:'Определённость', who:'Робот-садовник поливает цветы.', steps:['взять лейку', 'полить цветы, какие понравятся', 'поставить лейку на место'], bad:1, say:'🤷 Какие именно цветы? Команда неоднозначна.'},
  {p:'Конечность', who:'Робот наливает воду в стакан.', steps:['взять стакан', 'налить воду', 'вернуться к шагу 2'], bad:2, say:'🔁 Наливаю… наливаю… наливаю… Алгоритм никогда не закончится!', no:['Результативность']},
  {p:'Массовость', who:'Робот-калькулятор складывает числа.', steps:['взять число 2', 'прибавить число 3', 'сказать ответ 5'], bad:0, say:'🤖 А если дадут числа 4 и 7? Алгоритм решает только одну задачу.'},
  {p:'Дискретность', who:'Робот собирает шкаф.', steps:['собрать весь шкаф сразу, одним действием'], bad:0, say:'😵 Нельзя сделать всё сразу — алгоритм должен делиться на отдельные шаги!'},
  {p:'Результативность', who:'Робот решает уравнение.', steps:['прочитать уравнение', 'подумать', 'закончить работу'], bad:2, say:'🤖 Работа закончена… а где ответ? Алгоритм не дал результата.', no:['Конечность']},
];
function fcShape(b, slot){
  const {x, y, w} = b, hh = b.h, l = x - w / 2, t = y - hh / 2, S = K.s;
  if (slot) return S('rect', {class:'slot', x:l, y:t, width:w, height:hh, rx:8});
  if (b.s === 'oval') return S('rect', {class:'blk oval', x:l, y:t, width:w, height:hh, rx:hh / 2});
  if (b.s === 'rect') return S('rect', {class:'blk', x:l, y:t, width:w, height:hh, rx:3});
  if (b.s === 'para') return S('polygon', {class:'blk para', points:`${l + 12},${t} ${l + w},${t} ${l + w - 12},${t + hh} ${l},${t + hh}`});
  return S('polygon', {class:'blk diam', points:`${x},${t} ${x + w / 2},${y} ${x},${t + hh} ${x - w / 2},${y}`});
}
function fcDraw(def, hide = -1){
  const S = K.s, svg = S('svg', {class:'fc', viewBox:`0 0 320 ${def.h}`});
  svg.append(S('defs', {}, S('marker', {id:'kga-ar', viewBox:'0 0 10 10', refX:9, refY:5, markerWidth:7, markerHeight:7, orient:'auto'}, S('path', {d:'M0 0L10 5L0 10z', fill:'#64748b'}))));
  def.edges.forEach(e => svg.append(S('polyline', {class:'edge', points:e.p.map(p => p.join(',')).join(' '), 'marker-end':e.a === false ? null : 'url(#kga-ar)'})));
  (def.labels || []).forEach(([x, y, t]) => svg.append(S('text', {class:'lbl', x, y}, t)));
  const gs = def.blocks.map((b, i) => { const g = S('g', {}, fcShape(b, i === hide), S('text', {x:b.x, y:b.y, class:i === hide ? 'slt' : null}, b.t)); svg.append(g); return g; });
  const tok = S('circle', {class:'tok', cx:0, cy:0, r:7, style:'opacity:0'});
  svg.append(tok);
  return {svg, gs, tok};
}
async function fcRun(D, path){
  let L = 0; const seg = [];
  for (let i = 1; i < path.length; i++){ const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); L += d; }
  let acc = 0; const fr = [{transform:`translate(${path[0][0]}px,${path[0][1]}px)`, offset:0}];
  seg.forEach((d, i) => { acc += d; fr.push({transform:`translate(${path[i + 1][0]}px,${path[i + 1][1]}px)`, offset:acc / L}); });
  D.tok.style.opacity = 1;
  await K.anim(D.tok, fr, {duration:Math.min(5200, L * 7), easing:'linear', fill:'forwards'});
}
ENT.game('algo', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-algo', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const bots = K.sample(BOTS, 3), fcs = shuffle(Object.keys(FCS));
    const plan = [['shape'], ['bot', bots[0]], ['type', fcs[0]], ['shape'], ['bot', bots[1]], ['shape'], ['type', fcs[1]], ['bot', bots[2]]];
    K.seq(g, plan, ([kind, arg], next) => { st.busy = false; F.clear(); ({shape, bot, type})[kind](arg, next); },
      () => g.finish({say:'Овал — начало и конец, параллелограмм — ввод и вывод, прямоугольник — действие, ромб — условие.'}));
  }
  function shape(_, done){
    const key = K.pick(Object.keys(FCS)), def = FCS[key];
    const i = K.rint(0, def.blocks.length - 1), b = def.blocks[i];
    F.ask.textContent = 'Какой блок нужен на пустом месте?';
    const D = fcDraw(def, i); F.scene.append(D.svg);
    const box = K.choose(g, st, Object.keys(SHAPES), b.s, async ok => {
      const old = D.gs[i].firstChild, nw = fcShape(b); nw.classList.add('new');
      old.replaceWith(nw); D.gs[i].lastChild.classList.remove('slt');
      F.note.innerHTML = `<b>${SHAPES[b.s][0]}</b> — ${SHAPES[b.s][1]}.`;
      await K.wait(300);
      fcRun(D, def.path);
      K.after(g, st, ok, `Это ${SHAPES[b.s][0].toLowerCase()}.`, `Нужен ${SHAPES[b.s][0].toLowerCase()}.`, done, 2600);
    }, k => SH_ICON[k] + SHAPES[k][0]);
    F.area.append(box);
    g.say('Что написано внутри: начало, ввод, вычисление или проверка условия?');
  }
  function type(key, done){
    const def = FCS[key];
    F.ask.textContent = 'Какой это алгоритм?';
    const D = fcDraw(def); F.scene.append(D.svg);
    const box = K.choose(g, st, ['Линейный', 'Разветвляющийся', 'Циклический', 'Вспомогательный'], def.type, async ok => {
      F.note.innerHTML = `<b>${def.type} алгоритм.</b> ${def.why}`;
      fcRun(D, def.path);
      K.after(g, st, ok, `${def.type} алгоритм.`, `Это ${def.type.toLowerCase()} алгоритм.`, done, 3200);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Следите за стрелками: идут прямо, разветвляются или возвращаются назад?');
  }
  function bot(B, done){
    F.ask.textContent = 'Какое свойство алгоритма нарушено?';
    const rb = h('div', {class:'rb'}, '🤖');
    const ol = h('ol', {}, ...B.steps.map(s => h('li', {}, s)));
    F.scene.append(h('div', {class:'bot'}, rb, h('div', {class:'rc'}, h('div', {class:'who'}, B.who), ol)));
    const bub = h('div', {class:'bub'}, 'Помогите! С моим алгоритмом что-то не так…');
    F.scene.append(bub);
    const list = shuffle([B.p, ...K.sample(PROPS.filter(p => p !== B.p && !(B.no || []).includes(p)), 3)]);
    const box = K.choose(g, st, list, B.p, async ok => {
      const li = [...ol.children];
      for (let i = 0; i <= B.bad; i++){
        li.forEach((x, k) => x.classList.toggle('cur', k === i));
        K.anim(rb, [{transform:'translateY(0)'}, {transform:'translateY(-10px)'}, {transform:'translateY(0)'}], 300);
        await K.wait(450);
      }
      li[B.bad].classList.remove('cur'); li[B.bad].classList.add('badl');
      if (B.p === 'Конечность') K.anim(rb, [{transform:'rotate(0)'}, {transform:'rotate(720deg)'}], {duration:1200, easing:'ease-in-out'}); else K.shake(rb);
      bub.textContent = B.say; K.pop(bub, 1.05);
      F.note.innerHTML = `<b>${B.p}</b>: ${{'Дискретность':'алгоритм разбит на отдельные шаги', 'Понятность':'команды входят в систему команд исполнителя', 'Определённость':'каждая команда однозначна', 'Результативность':'алгоритм приводит к результату', 'Массовость':'алгоритм решает целый класс задач с разными данными', 'Конечность':'выполнение заканчивается за конечное число шагов'}[B.p]}.`;
      K.after(g, st, ok, `Нарушена ${B.p.toLowerCase()}.`, `Нарушена ${B.p.toLowerCase()}.`, done, 2800);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Прочитайте шаги глазами робота: всё ли ему понятно и закончится ли работа?');
  }
  g.start();
}});

/* ===================== 5-2 Склад переменных ===================== */
K.css('kg-vars-css', `
.kg-vars .boxes{display:flex;justify-content:center;gap:22px;flex-wrap:wrap;margin:10px auto 4px;min-height:128px;align-items:flex-end}
.kg-vars .vb{position:relative;width:118px;text-align:center}
.kg-vars .vb .tag{display:inline-block;margin-bottom:7px;padding:4px 12px;border-radius:8px;background:#fff;color:#111;border:2px solid #111;font:700 15px "JetBrains Mono",ui-monospace,monospace;transform:rotate(-3deg);transition:background .3s,border-color .3s;white-space:pre}
.kg-vars .vb .tag.ok{background:#dcfce7;border-color:#16a34a}
.kg-vars .vb .tag.no{background:#fee2e2;border-color:#dc2626}
.kg-vars .vb .body{position:relative;height:74px;border-radius:6px 6px 14px 14px;background:linear-gradient(#fbbf24,#d97706);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 -7px 0 rgba(0,0,0,.15),0 6px 14px rgba(217,119,6,.25)}
.kg-vars .vb .body::before{content:'';position:absolute;left:-4px;right:-4px;top:-8px;height:12px;border-radius:5px;background:#f59e0b;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}
.kg-vars .vb .val{display:inline-block;font:800 24px "JetBrains Mono",ui-monospace,monospace;color:#fff;text-shadow:0 2px 3px rgba(0,0,0,.25)}
.kg-vars .chip{display:inline-block;padding:10px 18px;border-radius:14px;background:var(--card);border:2px solid var(--line);font:800 24px "JetBrains Mono",ui-monospace,monospace;box-shadow:0 6px 16px rgba(15,23,42,.08)}
.kg-vars .stage5{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:nowrap;margin:10px auto;min-height:80px;max-width:100%}
.kg-vars .stage5 .chip{flex:none}
.kg-vars .mach{display:inline-flex;align-items:center;gap:6px;padding:10px 16px;border-radius:16px;background:linear-gradient(135deg,#334155,#0f172a);color:#e2e8f0;font:700 16px "JetBrains Mono",ui-monospace,monospace}
.kg-vars .mach .gear{display:inline-block;font-size:26px}
.kg-vars .mach.on .gear{animation:kgv-spin .6s linear infinite}
.kg-vars .mach.on .gear+span+.gear{animation-direction:reverse}
.kg-vars .arr{font-size:24px;color:var(--mut)}
.kg-vars .chip.out{border-color:#16a34a;background:#dcfce7;color:#14532d}
.kg-vars .chip.err{border-color:#dc2626;background:#fee2e2;color:#991b1b;font-size:18px}
.kg-vars .kg-opt{font-family:"JetBrains Mono",ui-monospace,monospace}
@keyframes kgv-spin{to{transform:rotate(360deg)}}
@container (max-width:520px){ .kg-vars .vb{width:100px} .kg-vars .chip{font-size:20px;padding:8px 12px} .kg-vars .stage5{gap:5px} .kg-vars .stage5 .chip{font-size:15px;padding:7px 8px} .kg-vars .mach{font-size:13px;padding:8px} .kg-vars .mach .gear{font-size:18px} .kg-vars .arr{font-size:18px} }
`);
const VNAMES = [['my_score', 1], ['x2', 1], ['_temp', 1], ['totalSum', 1], ['n1', 1], ['Name', 1], ['max_value', 1],
  ['2nd', 0, 'имя не может начинаться с цифры'], ['1x', 0, 'имя не может начинаться с цифры'], ['my-name', 0, 'дефис нельзя — Python поймёт его как минус'],
  ['my name', 0, 'пробел внутри имени нельзя'], ['for', 0, 'for — ключевое слово Python'], ['class', 0, 'class — ключевое слово Python'],
  ['True', 0, 'True — ключевое слово Python'], ['if', 0, 'if — ключевое слово Python'], ['sum$', 0, 'знак $ в имени нельзя']];
const TVAL = [['5', 'int'], ['-12', 'int'], ['3.0', 'float'], ['2.5', 'float'], ['1e3', 'float'], ['"5"', 'str'], ["'abc'", 'str'], ['"True"', 'str'], ['True', 'bool'], ['False', 'bool'],
  ['[1, 2, 3]', 'list'], ['(1, 2)', 'tuple'], ['{"a": 1}', 'dict'], ['{1, 2}', 'set'], ['7 / 2', 'float'], ['7 // 2', 'int']];
const TYPES5 = ['int', 'float', 'str', 'bool', 'list', 'tuple', 'dict', 'set'];
const TWHY = {int:'целое число', float:'вещественное число (с точкой)', str:'строка — в кавычках', bool:'логическое значение True или False', list:'список в квадратных скобках', tuple:'кортеж в круглых скобках', dict:'словарь: пары ключ: значение', set:'множество в фигурных скобках без пар'};
const CONV = [
  {e:'int("42")', r:'42', w:['"42"', '42.0', 'ValueError'], why:'Строка "42" превращается в целое число 42.'},
  {e:'int(3.9)', r:'3', w:['4', '3.9', '3.0'], why:'int() отбрасывает дробную часть, а не округляет.'},
  {e:'int(-2.7)', r:'-2', w:['-3', '-2.7', '2'], why:'int() отбрасывает дробную часть: -2.7 → -2.'},
  {e:'float("2.5")', r:'2.5', w:['2', '"2.5"', '25'], why:'Строка "2.5" превращается в число 2.5.'},
  {e:'float(4)', r:'4.0', w:['4', '"4"', '0.4'], why:'У float всегда есть дробная часть: 4 → 4.0.'},
  {e:'str(10)', r:"'10'", w:['10', '10.0', "'1'"], why:'str() превращает число в строку.'},
  {e:'bool(0)', r:'False', w:['True', '0', 'None'], why:'Ноль — False, любое другое число — True.'},
  {e:'bool(-5)', r:'True', w:['False', '-5', '5'], why:'Любое ненулевое число — True, даже отрицательное.'},
  {e:'bool("")', r:'False', w:['True', '""', '0'], why:'Пустая строка — False.'},
  {e:'bool("0")', r:'True', w:['False', '0', '"0"'], why:'Строка "0" не пустая — значит, True!'},
  {e:'int("3.5")', r:'ValueError', w:['3', '4', '3.5'], why:'int() не понимает строку с точкой — будет ошибка ValueError.'},
  {e:'type(7 / 2)', r:"<class 'float'>", w:["<class 'int'>", '3.5', "<class 'str'>"], why:'Деление / всегда даёт float: 7 / 2 = 3.5.'},
];
const VASSIGN = [
  () => { const a = K.rint(2, 9); let B; do { B = K.rint(2, 9); } while (B === a); return {code:`a, b = ${a}, ${B}\na, b = b, a`, vars:['a', 'b'], steps:[{l:0, set:{a, b:B}}, {l:1, swap:1, set:{a:B, b:a}}], r:`a = ${B}, b = ${a}`, w:[`a = ${a}, b = ${B}`, `a = ${B}, b = ${B}`, `a = ${a}, b = ${a}`], why:'a, b = b, a меняет значения местами за одну строку.'}; },
  () => { const x = K.rint(2, 9), p = K.rint(2, 5), m = K.rint(2, 3); return {code:`x = ${x}\nx += ${p}\nx *= ${m}`, vars:['x'], steps:[{l:0, set:{x}}, {l:1, set:{x:x + p}}, {l:2, set:{x:(x + p) * m}}], r:`x = ${(x + p) * m}`, w:[`x = ${x + p * m}`, `x = ${x * m + p}`, `x = ${x + p}`], why:`x += ${p} — это x = x + ${p}, а x *= ${m} — это x = x * ${m}.`}; },
  () => { const v = K.rint(2, 9); return {code:`x = y = ${v}\ny += 1`, vars:['x', 'y'], steps:[{l:0, set:{x:v, y:v}}, {l:1, set:{y:v + 1}}], r:`x = ${v}, y = ${v + 1}`, w:[`x = ${v + 1}, y = ${v + 1}`, `x = ${v}, y = ${v}`, `x = ${v + 1}, y = ${v}`], why:'x = y = … даёт обеим переменным одно значение, а потом меняется только y.'}; },
  () => { const a = K.rint(5, 15), c = K.rint(2, 4); return {code:`a = ${a}\nb = a\na = ${c}`, vars:['a', 'b'], steps:[{l:0, set:{a}}, {l:1, set:{b:a}}, {l:2, set:{a:c}}], r:`a = ${c}, b = ${a}`, w:[`a = ${c}, b = ${c}`, `a = ${a}, b = ${a}`, `a = ${a}, b = ${c}`], why:'b = a копирует число в b. Потом a меняется, а в b остаётся старое значение.'}; },
  () => { const d = K.rint(2, 4), x = d * K.rint(3, 6) + K.rint(1, d - 1); const q = Math.floor(x / d); return {code:`x = ${x}\nx //= ${d}\nx -= 1`, vars:['x'], steps:[{l:0, set:{x}}, {l:1, set:{x:q}}, {l:2, set:{x:q - 1}}], r:`x = ${q - 1}`, w:[`x = ${q}`, `x = ${x - d - 1}`, `x = ${q + 1}`], why:`x //= ${d} — целочисленное деление: ${x} // ${d} = ${q}.`}; },
];
ENT.game('vars', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-vars', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const ok = K.pick(VNAMES.filter(n => n[1])), bad = K.pick(VNAMES.filter(n => !n[1]));
    const nm = shuffle([ok, bad]), tv = K.sample(TVAL, 2), as = K.sample(VASSIGN, 2).map(f => f()), cv = K.sample(CONV, 2);
    const plan = [['name', nm[0]], ['type', tv[0]], ['assign', as[0]], ['conv', cv[0]], ['name', nm[1]], ['type', tv[1]], ['assign', as[1]], ['conv', cv[1]]];
    K.seq(g, plan, ([kind, arg], next) => { st.busy = false; F.clear(); ({name, type, assign, conv})[kind](arg, next); },
      () => g.finish({say:'Имя: буквы, цифры и _, не с цифры и не ключевое слово. Тип Python определяет сам, а int(), float(), str(), bool() его меняют.'}));
  }
  const box = (name, val = '') => { const v = h('span', {class:'val'}, val); const b = h('div', {class:'vb'}, h('div', {class:'tag'}, name), h('div', {class:'body'}, v)); b.v = v; b.tag = b.firstChild; return b; };
  function name([n, good, why], done){
    F.ask.textContent = 'Можно так назвать переменную?';
    const b = box(n); F.scene.append(h('div', {class:'boxes'}, b));
    K.appear(b);
    const list = ['✅ Можно', '⛔ Нельзя'];
    const bx = K.choose(g, st, list, good ? list[0] : list[1], async ok => {
      if (good){
        b.tag.classList.add('ok');
        b.v.textContent = K.rint(1, 99);
        K.anim(b.v, [{transform:'translateY(-60px)', opacity:0}, {transform:'none', opacity:1}], {duration:450, easing:'cubic-bezier(.3,1.4,.6,1)'});
        F.note.innerHTML = `<code>${esc(n)}</code> — хорошее имя: буквы, цифры и _, начинается не с цифры.`;
      } else {
        b.tag.classList.add('no');
        await K.anim(b.tag, [{transform:'rotate(-3deg)'}, {transform:'translateY(-6px) rotate(-12deg)', offset:.3}, {transform:'translateY(70px) rotate(40deg)', opacity:0}], {duration:900, easing:'ease-in', fill:'forwards'});
        F.note.innerHTML = `<code>${esc(n)}</code> — нельзя: ${why}.`;
      }
      K.after(g, st, ok, good ? 'Можно!' : 'Нельзя!', good ? 'Так назвать можно.' : 'Так назвать нельзя.', done, 2200);
    });
    bx.classList.add('k2');
    F.area.append(bx);
    g.say('Имя переменной: латинские буквы, цифры и _, не начинается с цифры, не ключевое слово.');
  }
  function type([v, t], done){
    F.ask.innerHTML = 'Какой тип у значения? <span class="muted">type(…)</span>';
    const chip = h('span', {class:'chip'}, v);
    F.scene.append(h('div', {class:'stage5'}, chip));
    K.appear(chip);
    const near = {list:['tuple', 'set', 'dict'], tuple:['list', 'set', 'dict'], dict:['set', 'list', 'tuple'], set:['dict', 'list', 'tuple'], int:['float', 'str', 'bool'], float:['int', 'str', 'bool'], str:['int', 'bool', 'float'], bool:['str', 'int', 'float']}[t];
    const list = shuffle([t, ...near]);
    const bx = K.choose(g, st, list, t, async (ok, b) => {
      const right = bx.children[list.indexOf(t)];
      await K.fly(chip, right, g.root, {scale:.4});
      chip.style.visibility = 'hidden';
      K.pop(right, 1.1);
      F.note.innerHTML = `<code>${esc(v)}</code> → <b>${t}</b>: ${TWHY[t]}.`;
      K.after(g, st, ok, `Это ${t}.`, `Это ${t}.`, done, 2000);
    });
    F.area.append(bx);
    g.say('Смотрите на кавычки, точку и скобки.');
  }
  async function assign(A, done){
    F.ask.textContent = 'Что будет в переменных после выполнения?';
    const pre = pyCode(A.code); F.scene.append(pre);
    const bs = {}; A.vars.forEach(n => { bs[n] = box(n, '?'); });
    const row = h('div', {class:'boxes'}, ...Object.values(bs)); F.scene.append(row);
    const list = shuffle(uniq([A.r, ...A.w])).slice(0, 4);
    if (!list.includes(A.r)) list[0] = A.r;
    const bx = K.choose(g, st, list, A.r, async ok => {
      for (const s of A.steps){
        if (!g.alive()) return;
        markLn(pre, s.l);
        if (s.swap){
          const [p, q] = Object.keys(s.set), P = bs[p].v, Q = bs[q].v;
          const dx = Q.getBoundingClientRect().left - P.getBoundingClientRect().left;
          await Promise.all([K.anim(P, [{transform:'none'}, {transform:`translate(${dx / 2}px,-50px)`}, {transform:`translateX(${dx}px)`}], 700), K.anim(Q, [{transform:'none'}, {transform:`translate(${-dx / 2}px,40px)`}, {transform:`translateX(${-dx}px)`}], 700)]);
          P.textContent = s.set[p]; Q.textContent = s.set[q];
        } else for (const [n, v] of Object.entries(s.set)){
          const V = bs[n].v;
          await K.anim(V, [{transform:'none'}, {transform:'translateY(-30px)', opacity:0}], 180);
          V.textContent = v;
          await K.anim(V, [{transform:'translateY(30px)', opacity:0}, {transform:'none', opacity:1}], 220);
        }
        await K.wait(380);
      }
      markLn(pre, -1);
      F.note.innerHTML = A.why;
      K.after(g, st, ok, A.r + '.', A.r + '.', done, 2200);
    });
    bx.classList.add('k2');
    F.area.append(bx);
    g.say('Выполняйте строки по порядку сверху вниз.');
  }
  function conv(C, done){
    F.ask.innerHTML = `Что вернёт <code>${esc(C.e)}</code>?`;
    const fn = C.e.slice(0, C.e.indexOf('(')), arg = C.e.slice(C.e.indexOf('(') + 1, -1);
    const inp = h('span', {class:'chip'}, arg), mach = h('span', {class:'mach'}, h('span', {class:'gear'}, '⚙️'), h('span', {}, fn + '()'), h('span', {class:'gear'}, '⚙️')), out = h('span', {class:'chip', style:'visibility:hidden'}, '?');
    F.scene.append(h('div', {class:'stage5'}, inp, h('span', {class:'arr'}, '→'), mach, h('span', {class:'arr'}, '→'), out));
    const list = shuffle([C.r, ...C.w]);
    const bx = K.choose(g, st, list, C.r, async ok => {
      await K.fly(inp, mach, g.root, {scale:.3, keep:false});
      inp.style.visibility = 'hidden';
      mach.classList.add('on');
      await K.wait(900);
      mach.classList.remove('on');
      out.textContent = C.r; out.classList.add(/Error/.test(C.r) ? 'err' : 'out'); out.style.visibility = '';
      await K.anim(out, [{transform:'translateX(-40px) scale(.4)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.4,.6,1)'});
      F.note.innerHTML = C.why;
      K.after(g, st, ok, `${esc(C.e)} → ${esc(C.r)}`, `${esc(C.e)} → ${esc(C.r)}`, done, 2300);
    }, esc);
    F.area.append(bx);
    g.say('int — целое, float — дробное, str — строка, bool — True или False.');
  }
  g.start();
}});

/* ===================== 5-3 Цифровой станок ===================== */
K.css('kg-ar-css', `
.kg-ar .digs{display:flex;justify-content:center;gap:6px;margin:12px auto 4px;min-height:70px;align-items:center}
.kg-ar .dg{width:48px;height:62px;border-radius:12px;background:linear-gradient(#60a5fa,#2563eb);color:#fff;font:800 32px "JetBrains Mono",ui-monospace,monospace;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 6px 14px rgba(37,99,235,.25)}
.kg-ar .dg.keep{background:linear-gradient(#4ade80,#16a34a);box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 6px 14px rgba(22,163,74,.3)}
.kg-ar .rail{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:4px auto 0}
.kg-ar .op{padding:6px 14px;border-radius:999px;background:var(--soft);font:700 16px "JetBrains Mono",ui-monospace,monospace;transition:background .25s,color .25s}
.kg-ar .op.on{background:#f59e0b;color:#fff}
.kg-ar .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;font:700 19px "JetBrains Mono",ui-monospace,monospace;margin:10px auto;min-height:40px}
.kg-ar .chain .ar{color:var(--mut);font-weight:400}
.kg-ar .chain .fin{color:#16a34a;font-size:22px}
.kg-ar .lcd{max-width:420px;margin:8px auto;padding:12px 16px;border-radius:14px;background:#1f2937;box-shadow:inset 0 0 0 4px #374151}
.kg-ar .lcd .e{color:#9ca3af;font:600 16px "JetBrains Mono",ui-monospace,monospace;text-align:left}
.kg-ar .lcd .r{color:#a3e635;font:800 28px "JetBrains Mono",ui-monospace,monospace;text-align:right;min-height:36px;text-shadow:0 0 10px rgba(163,230,53,.5)}
.kg-ar .outbox{min-height:58px;font-size:17px}
@container (max-width:520px){ .kg-ar .dg{width:40px;height:54px;font-size:27px} .kg-ar .chain{font-size:16px} }
`);
const DIGOPS = [
  {e:'n % 10', ops:[['%', 10]], what:'последняя цифра числа'},
  {e:'n // 10', ops:[['//', 10]], what:'число без последней цифры'},
  {e:'n // 10 % 10', ops:[['//', 10], ['%', 10]], what:'цифра десятков'},
  {e:'n // 100', ops:[['//', 100]], what:'число без двух последних цифр'},
  {e:'n // 100 % 10', ops:[['//', 100], ['%', 10]], what:'цифра сотен', n4:1},
  {e:'n % 100', ops:[['%', 100]], what:'две последние цифры'},
];
const OPS5 = [
  () => { const a = K.rint(13, 39), b = K.rint(3, 7); return {e:`${a} // ${b}`, r:String(fdiv(a, b)), w:[String(fmod(a, b)), (a / b).toFixed(1), String(fdiv(a, b) + 1)], why:'// — целочисленное деление: дробная часть отбрасывается.'}; },
  () => { let a, b; do { a = K.rint(13, 39); b = K.rint(3, 7); } while (fmod(a, b) === 0); return {e:`${a} % ${b}`, r:String(fmod(a, b)), w:[String(fdiv(a, b)), String(b - fmod(a, b)), String(fmod(a, b) + 1)], why:`% — остаток: ${a} = ${b} · ${fdiv(a, b)} + ${fmod(a, b)}.`}; },
  () => { const a = 2 * K.rint(2, 5) + 1, b = 2; return {e:`-${a} // ${b}`, r:String(fdiv(-a, b)), w:[String(-Math.trunc(a / b)), String(-a / b), String(Math.trunc(a / b))], why:`// округляет вниз, к меньшему числу: -${a} / 2 = ${-a / 2} → ${fdiv(-a, b)}.`}; },
  () => { const a = 2 * K.rint(2, 5) + 1, b = 2; return {e:`-${a} % ${b}`, r:String(fmod(-a, b)), w:['-1', '0', String(b + 1)], why:`В Python остаток берёт знак делителя: -${a} = 2 · (${fdiv(-a, b)}) + ${fmod(-a, b)}.`}; },
  () => { const a = K.rint(2, 9), b = K.rint(2, 5), c = K.rint(2, 5); return {e:`${a} + ${b} * ${c}`, r:String(a + b * c), w:[String((a + b) * c), String(a + b + c), String(a * b + c)], why:'Сначала умножение, потом сложение.', steps:[`${a} + ${b * c}`]}; },
  () => { const a = K.rint(2, 9), b = K.rint(2, 5), c = K.rint(2, 5); return {e:`(${a} + ${b}) * ${c}`, r:String((a + b) * c), w:[String(a + b * c), String(a + b + c), String(a * c + b)], why:'Сначала скобки.', steps:[`${a + b} * ${c}`]}; },
  () => ({e:'2 ** 3 ** 2', r:'512', w:['64', '12', '36'], why:'** выполняется справа налево: 3 ** 2 = 9, потом 2 ** 9 = 512.', steps:['2 ** 9']}),
  () => { const b = K.rint(2, 5), q = K.rint(3, 9), a = b * q; return {e:`${a} / ${b}`, r:q + '.0', w:[String(q), String(q + 1), `${q}.5`], why:'Деление / всегда даёт float — даже если делится нацело.'}; },
  () => { const a = K.rint(2, 5); return {e:`${a} ** 2 // 3`, r:String(fdiv(a * a, 3)), w:[String(a * a), String(Math.round(a * a / 3 * 10) / 10), String(fdiv(a * a, 3) + 1)], why:'Сначала степень, потом //.', steps:[`${a * a} // 3`]}; },
];
const PRINTS = [
  () => { const a = K.rint(1, 9), b = K.rint(1, 9); return {code:`print(${a}, ${b}, sep="-")`, out:`${a}-${b}`, w:[`${a} ${b}`, `${a}${b}`, `${a}-${b}-`], why:'sep — разделитель между значениями. По умолчанию это пробел.'}; },
  () => ({code:'print("A", end="")\nprint("B")', out:'AB', w:['A\nB', 'A B', 'B\nA'], why:'end="" — после «A» нет перехода на новую строку, поэтому «B» печатается рядом.'}),
  () => { const a = K.rint(2, 9), b = K.rint(2, 9); return {code:`a = ${a}\nb = ${b}\nprint(f"{a}+{b}={a + b}")`, out:`${a}+${b}=${a + b}`, w:['{a}+{b}={a + b}', `${a}+${b}=${a}${b}`, `a+b=${a + b}`], why:'В f-строке выражения в {} заменяются значениями.'}; },
  () => ({code:'print(1, 2, 3, sep="")', out:'123', w:['1 2 3', '1, 2, 3', '6'], why:'sep="" — значения печатаются вплотную.'}),
  () => ({code:'print("2" + "3")', out:'23', w:['5', '2 3', '"2" + "3"'], why:'Строки складываются склеиванием: "2" + "3" = "23".'}),
  () => ({code:'print(1, 2, sep=", ", end="!")', out:'1, 2!', w:['1 2!', '1, 2', '1,2!'], why:'sep=", " ставится между значениями, end="!" — в конце.'}),
  () => { const a = K.rint(10, 30); return {code:`x = ${a}\nprint("x =", x)`, out:`x = ${a}`, w:[`x =${a}`, 'x = x', `"x =" ${a}`], why:'print ставит пробел между значениями.'}; },
  () => ({code:'print("Hi")\nprint()\nprint("Bye")', out:'Hi\n\nBye', w:['Hi\nBye', 'Hi Bye', 'HiBye'], why:'Пустой print() печатает пустую строку.'}),
];
const MATHS = [
  {e:'round(2.5)', r:'2', w:['3', '2.5', '2.0'], why:'Python округляет «половинки» к ближайшему чётному: round(2.5) = 2.'},
  {e:'round(3.5)', r:'4', w:['3', '3.5', '4.0'], why:'«Половинки» округляются к чётному: round(3.5) = 4.'},
  {e:'round(2.567, 2)', r:'2.57', w:['2.56', '2.6', '3'], why:'Два знака после точки: 2.567 → 2.57.'},
  {e:'math.ceil(2.1)', r:'3', w:['2', '2.1', '3.0'], why:'ceil — округление вверх.'},
  {e:'math.floor(2.9)', r:'2', w:['3', '2.9', '2.0'], why:'floor — округление вниз.'},
  {e:'math.floor(-2.5)', r:'-3', w:['-2', '-2.5', '2'], why:'Вниз — значит к меньшему числу: −3 < −2.5.'},
  {e:'math.sqrt(16)', r:'4.0', w:['4', '8', '256'], why:'sqrt возвращает float: 4.0.'},
  {e:'abs(-7)', r:'7', w:['-7', '7.0', '0'], why:'abs — модуль числа.'},
  {e:'int(7 / 2)', r:'3', w:['3.5', '4', '3.0'], why:'7 / 2 = 3.5, а int() отбрасывает дробную часть.'},
];
ENT.game('arith', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-ar', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const dg = K.sample(DIGOPS, 3), op = K.sample(OPS5, 2), pr = K.sample(PRINTS, 2);
    const plan = [['digits', dg[0]], ['ops', op[0]()], ['print', pr[0]()], ['digits', dg[1]], ['math', K.pick(MATHS)], ['ops', op[1]()], ['print', pr[1]()], ['digits', dg[2]]];
    K.seq(g, plan, ([kind, arg], next) => { st.busy = false; F.clear(); ({digits, ops, print, math})[kind](arg, next); },
      () => g.finish({say:'n % 10 — последняя цифра, n // 10 — число без последней цифры. / всегда даёт float, // и % в Python округляют вниз.'}));
  }
  function digits(D, done){
    let n;
    do { n = D.n4 || Math.random() < .4 ? K.rint(1000, 9999) : K.rint(100, 999); } while (new Set(String(n)).size < String(n).length || String(n).includes('0'));
    F.ask.innerHTML = `n = ${n}. Что получится: <code>${D.e}</code>?`;
    const row = h('div', {class:'digs'}, ...String(n).split('').map(d => h('span', {class:'dg'}, d)));
    const rail = h('div', {class:'rail'}, ...D.ops.map(([o, k]) => h('span', {class:'op'}, `${o} ${k}`)));
    F.scene.append(row, rail);
    let r = n; D.ops.forEach(([o, k]) => { r = o === '//' ? fdiv(r, k) : fmod(r, k); });
    const s = String(n), L = s.length;
    const cand = uniq([String(r), s[L - 1], s[L - 2], s[L - 3], s.slice(0, -1), s.slice(-2), s.slice(0, -2)].filter(x => x && x !== '')).filter(x => x !== String(r));
    const list = shuffle([String(r), ...shuffle(cand).slice(0, 3)]);
    const box = K.choose(g, st, list, String(r), async ok => {
      let tiles = [...row.children];
      for (let i = 0; i < D.ops.length; i++){
        const [o, k] = D.ops[i], z = String(k).length - 1;
        rail.children[i].classList.add('on');
        await K.wait(300);
        const drop = o === '//' ? tiles.slice(tiles.length - z) : tiles.slice(0, Math.max(0, tiles.length - z));
        await Promise.all(drop.map((t, j) => K.anim(t, [{transform:'none', opacity:1}, {transform:`translateY(70px) rotate(${o === '//' ? 25 : -25}deg)`, opacity:0}], {duration:550, delay:j * 70, easing:'ease-in', fill:'forwards'})));
        drop.forEach(t => t.remove());
        tiles = tiles.filter(t => !drop.includes(t));
        while (tiles.length > 1 && tiles[0].textContent === '0'){ const t = tiles.shift(); await K.anim(t, [{opacity:1}, {opacity:0}], 250); t.remove(); }
        rail.children[i].classList.remove('on');
        await K.wait(250);
      }
      tiles.forEach(t => t.classList.add('keep')); tiles.forEach(t => K.pop(t, 1.15));
      F.note.innerHTML = `<code>${D.e}</code> = <b>${r}</b> — ${D.what}. «// 10» отрезает последнюю цифру, «% 10» оставляет только её.`;
      K.after(g, st, ok, `${D.e} = ${r}`, `${D.e} = ${r}`, done, 2400);
    });
    F.area.append(box);
    g.say('Подсказка: // 10 убирает последнюю цифру, % 10 оставляет только последнюю.');
  }
  function ops(O, done){
    F.ask.innerHTML = `Чему равно <code>${esc(O.e)}</code>?`;
    const chain = h('div', {class:'chain'}, h('span', {}, O.e));
    F.scene.append(chain);
    const list = shuffle(uniq([O.r, ...O.w]).slice(0, 4));
    const box = K.choose(g, st, list, O.r, async ok => {
      for (const s of [...(O.steps || []), O.r]){
        chain.append(h('span', {class:'ar'}, '→'));
        const x = h('span', {class:s === O.r ? 'fin' : ''}, s); chain.append(x); K.appear(x);
        await K.wait(450);
      }
      F.note.innerHTML = O.why;
      K.after(g, st, ok, `${esc(O.e)} = ${O.r}`, `${esc(O.e)} = ${O.r}`, done, 2400);
    });
    F.area.append(box);
    g.say('Порядок: скобки → ** → унарный минус → * / // % → + −.');
  }
  function print(P, done){
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(P.code); F.scene.append(pre);
    const out = h('div', {class:'outbox'}, '>>> '); F.scene.append(out);
    const list = shuffle(uniq([P.out, ...P.w]));
    const box = K.choose(g, st, list, P.out, async ok => {
      markLn(pre, 0);
      await typeOut(out, P.out, 45);
      markLn(pre, -1);
      F.note.innerHTML = P.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите на консоль.', done, 2200);
    }, o => esc(o).replace(/\n/g, '<br>') || '&nbsp;');
    box.querySelectorAll('.kg-opt').forEach(b => b.classList.add('mono'));
    box.classList.add('k2');
    F.area.append(box);
    g.say('sep — между значениями, end — в конце (по умолчанию переход на новую строку).');
  }
  function math(M, done){
    F.ask.textContent = 'Что покажет Python?';
    const lcd = h('div', {class:'lcd'}, h('div', {class:'e'}, '>>> ' + (M.e.startsWith('math') ? 'import math; ' : '') + M.e), h('div', {class:'r'}, ''));
    F.scene.append(lcd);
    const list = shuffle([M.r, ...M.w]);
    const box = K.choose(g, st, list, M.r, async ok => {
      await typeOut(lcd.lastChild, M.r, 80);
      K.pop(lcd.lastChild, 1.15);
      F.note.innerHTML = M.why;
      K.after(g, st, ok, `${M.e} = ${M.r}`, `${M.e} = ${M.r}`, done, 2200);
    });
    F.area.append(box);
    g.say('round — к ближайшему (половинки к чётному), ceil — вверх, floor — вниз.');
  }
  g.start();
}});


/* ===================== 5-5 Блокнот Python ===================== */
K.css('kg-fl-css', `
.kg-fl .desk{display:flex;gap:14px;justify-content:center;align-items:flex-start;flex-wrap:wrap;max-width:640px;margin:0 auto}
.kg-fl .desk pre.pc{flex:1 1 280px;margin:0;min-width:0}
.kg-fl .paper{flex:0 0 190px;min-height:150px;background:#fffdf5;color:#1f2937;border-radius:6px 18px 6px 6px;box-shadow:0 8px 20px rgba(15,23,42,.12);padding:10px 12px 14px;background-image:repeating-linear-gradient(transparent 0 25px,#e5e7eb 25px 26px);background-position:0 36px;position:relative}
.kg-fl .paper .fn{font:700 13px "Golos Text",sans-serif;color:#64748b;margin-bottom:8px}
.kg-fl .paper .pl{font:600 15px/26px "JetBrains Mono",ui-monospace,monospace;white-space:pre;border-radius:4px;padding:0 4px;transition:background .25s;min-height:26px}
.kg-fl .paper .pl.rd{background:#fde68a}
.kg-fl .paper .cur{display:inline-block;width:2px;height:1em;background:#1f2937;vertical-align:-2px;animation:kgx-blink 1s steps(1) infinite}
.kg-fl .paper.gone{opacity:.35}
.kg-fl .paper .stamp{position:absolute;right:8px;bottom:8px;font:800 12px "Golos Text",sans-serif;padding:3px 8px;border-radius:6px;border:2px solid currentColor;transform:rotate(-8deg)}
.kg-fl .err{max-width:520px;margin:10px auto 0;padding:8px 12px;border-radius:10px;background:#fee2e2;color:#991b1b;font:700 15px "JetBrains Mono",ui-monospace,monospace;text-align:left}
@keyframes kgx-blink{50%{opacity:0}}
@container (max-width:520px){ .kg-fl .paper{flex-basis:100%} }
`);
const FWORDS = [['кот', 'пёс', 'ёж'], ['red', 'green', 'blue'], ['5', '12', '7'], ['Алматы', 'Астана', 'Тараз'], ['мяч', 'кегли', 'шайба']];
const FERRS = [
  {code:'f = open("nofile.txt", "r")', r:'Ошибка FileNotFoundError', w:['Создастся пустой файл', 'Ничего не произойдёт', 'Ошибка ValueError'], file:null, why:'В режиме "r" файл должен существовать, иначе FileNotFoundError.'},
  {code:'f = open("new.txt", "w")\nf.close()', r:'Создастся пустой файл', w:['Ошибка FileNotFoundError', 'Ничего не произойдёт', 'Ошибка TypeError'], file:'new', why:'Режим "w" создаёт файл, если его нет.'},
  {code:'f = open("out.txt", "w")\nf.write(42)', r:'Ошибка TypeError', w:['В файл запишется 42', 'Ошибка ValueError', 'Создастся пустой файл'], file:'err', why:'write() принимает только строку: нужно f.write(str(42)).'},
  {code:'with open("data.txt") as f:\n    text = f.read()\nprint(f.closed)', r:'True', w:['False', 'Ошибка', 'None'], file:'with', why:'После блока with файл закрывается сам — f.closed равно True.'},
  {code:'f = open("data.txt", "x")', r:'Ошибка FileExistsError', w:['Файл очистится', 'Создастся новый файл', 'Ничего не произойдёт'], file:'exists', why:'Режим "x" создаёт только новый файл. Если файл уже есть — FileExistsError.'},
];
ENT.game('pyfile', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-fl', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const er = K.sample(FERRS, 2), md = shuffle(['w', 'a', K.pick(['w', 'a'])]), rd = K.sample(['readline', 'readline2', 'readlines', 'read', 'for'], 3);
    const plan = [['mode', md[0]], ['read', rd[0]], ['err', er[0]], ['mode', md[1]], ['read', rd[1]], ['err', er[1]], ['mode', md[2]], ['read', rd[2]]];
    K.seq(g, plan, ([kind, arg], next) => { st.busy = false; F.clear(); ({mode, read, err})[kind](arg, next); },
      () => g.finish({say:'"r" — чтение, "w" — запись (старое стирается), "a" — дозапись в конец. write() принимает только строку.'}));
  }
  function paper(name, lines){
    const p = h('div', {class:'paper'}, h('div', {class:'fn'}, '📄 ' + name), ...lines.map(l => h('div', {class:'pl'}, l)));
    return p;
  }
  function mode(m, done){
    const W = K.pick(FWORDS), old = W.slice(0, 2), add = W[2];
    F.ask.textContent = 'Что будет в файле data.txt после программы?';
    const pre = pyCode(`f = open("data.txt", "${m}")\nf.write("${add}\\n")\nf.close()`);
    const pp = paper('data.txt', old);
    F.scene.append(h('div', {class:'desk'}, pre, pp));
    const fmt = a => a.join(' ↵ ');
    const right = m === 'w' ? [add] : [...old, add];
    const list = shuffle([[add], [...old, add], old, [add, ...old]].map(fmt));
    const box = K.choose(g, st, list, fmt(right), async ok => {
      markLn(pre, 0);
      const rows = [...pp.querySelectorAll('.pl')];
      if (m === 'w'){ await Promise.all(rows.map((r, i) => K.anim(r, [{transform:'none', opacity:1}, {transform:'translateX(-40px)', opacity:0}], {duration:450, delay:i * 120, fill:'forwards'}))); rows.forEach(r => r.remove()); }
      await K.wait(250); markLn(pre, 1);
      const row = h('div', {class:'pl'}); pp.append(row);
      for (const ch of add){ row.textContent += ch; await K.wait(110); }
      K.pop(row, 1.1); markLn(pre, 2); await K.wait(300); markLn(pre, -1);
      F.note.innerHTML = m === 'w' ? 'Режим <b>"w"</b> сначала стирает всё старое, потом пишет.' : 'Режим <b>"a"</b> (append) дописывает в конец, старое остаётся.';
      K.after(g, st, ok, 'Верно!', 'Посмотрите на файл.', done, 2300);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('↵ — переход на новую строку. Какой режим открытия файла?');
  }
  function read(kind, done){
    const W = K.pick(FWORDS);
    const C = {
      readline:{code:'f = open("data.txt")\nprint(f.readline().strip())', out:W[0], rows:[0], why:'readline() читает одну — первую — строку.'},
      readline2:{code:'f = open("data.txt")\nf.readline()\nprint(f.readline().strip())', out:W[1], rows:[0, 1], why:'Каждый readline() читает следующую строку: второй вызов вернёт вторую строку.'},
      readlines:{code:'f = open("data.txt")\nprint(len(f.readlines()))', out:'3', rows:[0, 1, 2], why:'readlines() возвращает список всех строк файла — их 3.'},
      read:{code:'f = open("data.txt")\nprint(f.read().split())', out:pyRepr(W), rows:[0, 1, 2], why:'read() читает весь файл одной строкой, split() делит её на слова.'},
      for:{code:'for line in open("data.txt"):\n    print(line.strip(), end=" ")', out:W.join(' ') + ' ', rows:[0, 1, 2], why:'for перебирает строки файла по очереди.'},
    }[kind];
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(C.code), pp = paper('data.txt', W);
    F.scene.append(h('div', {class:'desk'}, pre, pp));
    const out = h('div', {class:'outbox'}, '>>> '); F.scene.append(out);
    const opts = {readline:[W[0], W[1], W[2], pyRepr(W)], readline2:[W[1], W[0], W[2], W.join(' ')], readlines:['3', '1', pyRepr(W), W[0]], read:[pyRepr(W), W.join(' '), W[0], '3'], for:[W.join(' ') + ' ', W[0] + ' ', pyRepr(W), W.slice().reverse().join(' ') + ' ']}[kind];
    const box = K.choose(g, st, shuffle(uniq(opts)), C.out, async ok => {
      const rows = [...pp.querySelectorAll('.pl')];
      for (const i of C.rows){ rows[i].classList.add('rd'); K.pop(rows[i], 1.05); await K.wait(380); }
      await typeOut(out, C.out, 40);
      F.note.innerHTML = C.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите на консоль.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('k2');
    F.area.append(box);
    g.say('read() — весь файл, readline() — одна строка, readlines() — список строк.');
  }
  function err(E, done){
    F.ask.textContent = E.file === 'with' ? 'Что выведет программа?' : 'Что произойдёт?';
    const pre = pyCode(E.code); F.scene.append(h('div', {class:'desk'}, pre));
    const box = K.choose(g, st, shuffle([E.r, ...E.w]), E.r, async ok => {
      markLn(pre, 0);
      if (/^Ошибка/.test(E.r)){
        await K.wait(300);
        const line = E.file === 'err' ? 1 : 0; markLn(pre, line);
        const bx = h('div', {class:'err'}, '❌ ' + E.r.replace('Ошибка ', '') + (E.file === 'err' ? ": write() argument must be str, not int" : E.file === 'exists' ? ": [Errno 17] File exists: 'data.txt'" : ": [Errno 2] No such file or directory: 'nofile.txt'"));
        F.scene.append(bx); K.shake(bx);
      } else if (E.file === 'new'){
        const pp = paper('new.txt', []); F.scene.firstChild.append(pp);
        K.anim(pp, [{transform:'scale(.3) rotate(-10deg)', opacity:0}, {transform:'none', opacity:1}], {duration:500, easing:'cubic-bezier(.3,1.4,.6,1)'});
      } else {
        const out = h('div', {class:'outbox'}); F.scene.append(out);
        await typeOut(out, 'True', 60);
      }
      F.note.innerHTML = E.why;
      K.after(g, st, ok, 'Верно!', `Правильно: ${E.r}.`, done, 2400);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('"r" — файл должен существовать, "w" — создаст или очистит, "x" — только новый файл.');
  }
  g.start();
}});

/* ---------- общее для игр с движением по SVG ---------- */
const EASE = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const BOUNCE = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
/* плавно передвинуть SVG-элемент (через атрибут transform — так работает во всех браузерах) */
function tw(el, from, to, dur = 500, ease = EASE, rot = null){
  return new Promise(res => {
    if (K.calm()) dur = 1;
    const t0 = performance.now();
    const step = now => {
      if (!el.isConnected) return res();
      const k = Math.min(1, (now - t0) / dur), e = ease(k);
      el.setAttribute('transform', `translate(${from[0] + (to[0] - from[0]) * e} ${from[1] + (to[1] - from[1]) * e})` + (rot != null ? ` rotate(${rot})` : ''));
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
/* проехать по SVG-пути, поворачиваясь по ходу движения (машинка нарисована носом вверх) */
function drive(car, path, dur = 900){
  return new Promise(res => {
    if (K.calm()) dur = 1;
    const L = path.getTotalLength(), t0 = performance.now();
    const step = now => {
      if (!car.isConnected) return res();
      const k = Math.min(1, (now - t0) / dur), l = EASE(k) * L;
      const a = path.getPointAtLength(l), b = path.getPointAtLength(Math.min(L, l + 1)), c = path.getPointAtLength(Math.max(0, l - 1));
      const ang = Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI + 90;
      car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`);
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
/* дописать текст в консоль по буквам, не стирая старое */
async function typeAdd(box, text, speed = 26){ for (const ch of text){ box.textContent += ch; await K.wait(speed); } }
/* четыре разных варианта ответа, среди них верный */
function fill4(right, cands, more = () => K.rint(0, 30)){
  const r = String(right), o = uniq([r, ...cands.map(String).filter(x => x.trim() !== '')]);
  for (let i = 0; o.length < 4 && i < 60; i++){ const m = String(more()); if (m.trim() !== '' && !o.includes(m)) o.push(m); }
  return shuffle(o.slice(0, 4));
}
const TF = v => v ? 'True' : 'False';
/* реестр генераторов заданий (ENT.PYT): при разработке их ответы сверяются с настоящим Python */
const PYT = ENT.PYT = ENT.PYT || {};

/* ===================== 5-6 Развилка (if – else) ===================== */
K.css('kg-br-css', `
.kg-br .brw{display:flex;gap:14px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-br .brw pre.pc{flex:0 1 290px;margin:0}
.kg-br svg.road{flex:0 1 360px;display:block;width:100%;max-width:360px;height:auto;overflow:visible}
.kg-br .rd{fill:none;stroke:#cbd5e1;stroke-width:30;stroke-linecap:round}
.kg-br .rdm{fill:none;stroke:#fff;stroke-width:2.5;stroke-dasharray:9 9}
[data-theme=dark] .kg-br .rd{stroke:#334155}
[data-theme=dark] .kg-br .rdm{stroke:#64748b}
.kg-br .sign rect{fill:#fff;stroke:#4f46e5;stroke-width:2.5;transition:fill .3s,stroke .3s}
[data-theme=dark] .kg-br .sign rect{fill:#1e2235}
.kg-br .sign text{font:700 14px "JetBrains Mono",ui-monospace,monospace;fill:var(--ink);text-anchor:middle;font-variant-ligatures:none}
.kg-br .sign.t rect{stroke:#16a34a;fill:#dcfce7} .kg-br .sign.f rect{stroke:#ea580c;fill:#ffedd5}
[data-theme=dark] .kg-br .sign.t rect{fill:#10291f} [data-theme=dark] .kg-br .sign.f rect{fill:#2e1d10}
.kg-br .sign .in,.kg-br .house .in{transform-box:fill-box;transform-origin:center}
.kg-br .house{cursor:pointer}
.kg-br .house .wall{fill:#fff;stroke:#94a3b8;stroke-width:2}
[data-theme=dark] .kg-br .house .wall{fill:#1e2235;stroke:#64748b}
.kg-br .house .roof.t{fill:#22c55e} .kg-br .house .roof.f{fill:#f97316}
.kg-br .house .door{fill:#a16207}
.kg-br .house .pl{fill:var(--card);stroke:var(--line);stroke-width:1.5}
.kg-br .house text{font:700 13px "JetBrains Mono",ui-monospace,monospace;fill:var(--ink);text-anchor:middle;font-variant-ligatures:none}
.kg-br .house .ring{fill:none;stroke-width:4;stroke:transparent}
.kg-br .house.ok .ring{stroke:#16a34a} .kg-br .house.no .ring{stroke:#e0485a}
.kg-br .house:hover .wall{stroke:#4f46e5}
.kg-br .lbl{font:800 12px "Golos Text",sans-serif;text-anchor:middle}
.kg-br .lbl.t{fill:#16a34a} .kg-br .lbl.f{fill:#ea580c}
.kg-br .cn{font:800 11px "Golos Text",sans-serif;fill:#fff;text-anchor:middle;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2px}
.kg-br .bins{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:10px auto 0;max-width:620px}
.kg-br .bin{flex:1 1 200px;border:2px solid var(--line);border-radius:12px;padding:6px 10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kg-br .bin.t{border-color:#86efac} .kg-br .bin.f{border-color:#fdba74}
.kg-br .bin b{font:800 14px "JetBrains Mono",ui-monospace,monospace;margin-right:4px}
.kg-br .slt{display:inline-grid;place-items:center;min-width:30px;height:28px;padding:0 6px;border-radius:8px;border:2px dashed var(--line);color:var(--mut);font-weight:800}
.kg-br .slt.in{border:2px solid #16a34a;background:var(--okbg);color:var(--ok)}
.kg-br .slt.wr{border:2px solid var(--bad);background:var(--badbg);color:var(--bad)}
.kg-br .queue{text-align:center;margin-top:8px;font-size:14px;color:var(--mut)}
.kg-br .queue .slt{border-style:solid;margin:0 3px;color:var(--ink)}
.kg-py pre.pc .lamp{display:inline-block;width:11px;height:11px;border-radius:50%;background:#475569;margin-left:12px;vertical-align:-1px;transition:background .3s,box-shadow .3s}
.kg-py pre.pc .lamp.t{background:#22c55e;box-shadow:0 0 10px #22c55e}
.kg-py pre.pc .lamp.f{background:#ef4444;box-shadow:0 0 10px #ef4444}
.kg-py .kg-btns.mono .kg-opt{font-family:"JetBrains Mono",ui-monospace,monospace;white-space:pre-wrap;line-height:1.35}
`);
const CARC = ['#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#10b981', '#ec4899', '#0ea5e9'];
function carEl(label, color){
  return K.s('g', {class:'car'},
    ...[[-13, -12], [10, -12], [-13, 5], [10, 5]].map(([x, y]) => K.s('rect', {x, y, width:3, height:8, rx:1, fill:'#1f2937'})),
    K.s('rect', {x:-11, y:-17, width:22, height:34, rx:7, fill:color, stroke:'rgba(0,0,0,.25)', 'stroke-width':1.2}),
    K.s('rect', {x:-8, y:-13, width:16, height:6, rx:2, fill:'#e0f2fe'}),
    K.s('rect', {x:-7, y:10, width:14, height:4, rx:1.5, fill:'#e0f2fe', opacity:.8}),
    label != null ? K.s('text', {y:5, class:'cn', text:label}) : null);
}
const FORK = {left:'M180 190 C180 142 70 157 70 100', right:'M180 190 C180 142 290 157 290 100'};
function forkScene(cond, tOut, fOut){
  const svg = K.s('svg', {class:'road', viewBox:'0 0 360 300', role:'img', 'aria-label':'Развилка'});
  const roads = ['M180 300 L180 190', FORK.left, FORK.right];
  roads.forEach(d => svg.append(K.s('path', {d, class:'rd'})));
  roads.forEach(d => svg.append(K.s('path', {d, class:'rdm'})));
  const pl = K.s('path', {d:FORK.left, fill:'none'}), pr = K.s('path', {d:FORK.right, fill:'none'});
  svg.append(pl, pr, K.s('text', {x:118, y:200, class:'lbl t', text:'True'}), K.s('text', {x:242, y:200, class:'lbl f', text:'False'}));
  const house = (x, kind, text) => {
    const w = 18 + text.length * 8.2;
    return K.s('g', {class:'house ' + kind, transform:`translate(${x} 0)`},
      K.s('g', {class:'in'},
        K.s('rect', {class:'ring', x:-48, y:-2, width:96, height:96, rx:14}),
        K.s('rect', {class:'pl', x:-w / 2, y:1, width:w, height:24, rx:8}),
        K.s('text', {y:18, text}),
        K.s('path', {class:'roof ' + kind, d:'M-34 56 L0 30 L34 56 Z'}),
        K.s('rect', {class:'wall', x:-27, y:56, width:54, height:32, rx:2}),
        K.s('rect', {class:'door', x:-7, y:70, width:14, height:18, rx:2})));
  };
  const hl = house(70, 't', tOut), hr = house(290, 'f', fOut);
  const sign = K.s('g', {class:'sign', transform:'translate(180 128)'}), sin = K.s('g', {class:'in'});
  sign.append(sin);
  const setSign = txt => {
    const fs = txt.length > 15 ? 12 : 14, w = 20 + txt.length * fs * .61;
    sin.replaceChildren(K.s('rect', {x:-w / 2, y:-16, width:w, height:32, rx:9}), K.s('text', {y:5, style:`font-size:${fs}px`, text:txt}));
  };
  setSign(cond);
  svg.append(hl, hr, sign);
  return {svg, pl, pr, hl, hr, sign, sin, setSign};
}

const RCOND = [
  {c:'x % 2 == 0', f:x => x % 2 === 0, w:['чётное', 'нечётное'], r:[1, 30]},
  {c:'x > 10', f:x => x > 10, w:['больше', 'не больше'], r:[5, 15], edge:[10, 11]},
  {c:'x >= 18', f:x => x >= 18, w:['взрослый', 'ребёнок'], r:[12, 25], edge:[17, 18]},
  {c:'x % 5 == 0', f:x => x % 5 === 0, w:['делится', 'не делится'], r:[10, 40]},
  {c:'x > 0 and x < 10', f:x => x > 0 && x < 10, w:['цифра', 'не цифра'], r:[-3, 15], edge:[0, 10, 9, 1]},
  {c:'x < 0 or x > 100', f:x => x < 0 || x > 100, w:['ошибка', 'норма'], r:[-10, 120], edge:[0, 100, 101, -1]},
  {c:'not x > 5', f:x => !(x > 5), w:['мало', 'много'], r:[1, 10], edge:[5, 6]},
  {c:'x % 10 == 0', f:x => x % 10 === 0, w:['круглое', 'некруглое'], r:[5, 60]},
  {c:'x != 7', f:x => x !== 7, w:['не семь', 'семь'], r:[5, 9], edge:[7]},
  {c:'x // 10 == 3', f:x => Math.floor(x / 10) === 3, w:['тридцать', 'другое'], r:[25, 45], edge:[29, 30, 39, 40]},
];
function brRoad(){
  const C = K.pick(RCOND), want = Math.random() < .5;
  let x = null;
  for (let i = 0; i < 80 && x == null; i++){ const v = C.edge && Math.random() < .5 ? K.pick(C.edge) : K.rint(C.r[0], C.r[1]); if (C.f(v) === want) x = v; }
  if (x == null) x = K.rint(C.r[0], C.r[1]);
  const truth = C.f(x);
  return {code:`x = ${x}\nif ${C.c}:\n    print("${C.w[0]}")\nelse:\n    print("${C.w[1]}")`, cond:C.c, x, truth, tOut:C.w[0], fOut:C.w[1], out:truth ? C.w[0] : C.w[1], sub:C.c.replace(/\bx\b/g, x < 0 ? `(${x})` : x)};
}
const CPOOL = [
  ['x % 2 == 0', x => x % 2 === 0], ['x % 2 == 1', x => x % 2 === 1], ['x % 3 == 0', x => x % 3 === 0], ['x % 5 == 0', x => x % 5 === 0],
  ['x > 10', x => x > 10], ['x >= 10', x => x >= 10], ['x < 8', x => x < 8], ['x <= 8', x => x <= 8],
  ['x > 5 and x < 15', x => x > 5 && x < 15], ['x < 5 or x > 15', x => x < 5 || x > 15], ['x // 10 == 1', x => Math.floor(x / 10) === 1],
  ['x % 10 < 5', x => x % 10 < 5], ['not x > 12', x => !(x > 12)],
];
const CFN = Object.fromEntries(CPOOL);
function brCond(){
  for (;;){
    const R = K.pick(CPOOL), nums = K.sample(Array.from({length:20}, (_, i) => i + 1), 5).sort((a, b) => a - b);
    const key = c => nums.map(c[1]).join(), yes = nums.filter(R[1]);
    if (yes.length < 2 || yes.length > 4) continue;
    const others = shuffle(CPOOL.filter(c => key(c) !== key(R)));
    if (others.length < 3) continue;
    return {nums, yes, no:nums.filter(x => !R[1](x)), right:R[0], opts:shuffle([R[0], ...others.slice(0, 3).map(c => c[0])])};
  }
}
const OPS = {'>':(a, b) => a > b, '<':(a, b) => a < b, '>=':(a, b) => a >= b, '<=':(a, b) => a <= b, '==':(a, b) => a === b, '!=':(a, b) => a !== b};
const W3 = [['A', 'B', 'C'], ['кот', 'пёс', 'ёж'], ['1', '2', '3'], ['да', 'нет', 'конец']];
function brTwoIfs(){
  const x = K.rint(3, 15), W = K.pick(W3);
  const c = [0, 1].map(() => { const op = K.pick(Object.keys(OPS)); const n = op === '==' || op === '!=' ? K.pick([x, x, x + 1, x - 2]) : x + K.rint(-2, 2); return {op, n, v:OPS[op](x, n)}; });
  return {code:`x = ${x}\nif x ${c[0].op} ${c[0].n}:\n    print("${W[0]}")\nif x ${c[1].op} ${c[1].n}:\n    print("${W[1]}")\nprint("${W[2]}")`,
    trace:[{ln:0}, {ln:1, lamp:c[0].v}, c[0].v && {ln:2, out:W[0]}, {ln:3, lamp:c[1].v}, c[1].v && {ln:4, out:W[1]}, {ln:5, out:W[2]}].filter(Boolean),
    out:[c[0].v && W[0], c[1].v && W[1], W[2]].filter(Boolean).join('\n'),
    opts:shuffle([[W[0], W[1], W[2]], [W[0], W[2]], [W[1], W[2]], [W[2]]].map(a => a.join('\n'))),
    why:`Два отдельных <code>if</code> проверяются оба. <code>print("${W[2]}")</code> стоит без отступа — он выполняется всегда.`};
}
function brMax(){
  const a = K.rint(2, 20); let b = K.rint(2, 20); if (b === a) b = a + 3;
  const v = b > a, m = Math.max(a, b);
  return {code:`a = ${a}\nb = ${b}\nm = a\nif b > m:\n    m = b\nprint(m)`,
    trace:[{ln:0}, {ln:1}, {ln:2}, {ln:3, lamp:v}, v && {ln:4}, {ln:5, out:String(m)}].filter(Boolean),
    out:String(m), opts:fill4(m, [Math.min(a, b), a + b, Math.abs(a - b)]),
    why:`Сначала <code>m = a</code>, а если <code>b</code> больше — <code>m = b</code>. Так находят максимум: ${m}.`};
}
function brCollatz(){
  const n = K.rint(3, 25), v = n % 2 === 0, r = v ? n / 2 : 3 * n + 1;
  return {code:`n = ${n}\nif n % 2 == 0:\n    n = n // 2\nelse:\n    n = 3 * n + 1\nprint(n)`,
    trace:[{ln:0}, {ln:1, lamp:v}, v ? {ln:2} : {ln:3}, !v && {ln:4}, {ln:5, out:String(r)}].filter(Boolean),
    out:String(r), opts:fill4(r, [v ? 3 * n + 1 : Math.floor(n / 2), n, v ? r + 1 : 3 * n]),
    why:`${n} — ${v ? 'чётное, выполняется ветка <code>if</code>' : 'нечётное, выполняется ветка <code>else</code>'}.`};
}
function brNested(){
  const x = K.pick([-6, -3, 0, 4, 7, 8, 11, 12, 15]), W = K.pick(W3), p = x > 0, e = x % 2 === 0;
  return {code:`x = ${x}\nif x > 0:\n    if x % 2 == 0:\n        print("${W[0]}")\n    else:\n        print("${W[1]}")\nelse:\n    print("${W[2]}")`,
    trace:[{ln:0}, {ln:1, lamp:p}, ...(p ? [{ln:2, lamp:e}, e ? {ln:3, out:W[0]} : {ln:4}, !e && {ln:5, out:W[1]}] : [{ln:6}, {ln:7, out:W[2]}])].filter(Boolean),
    out:p ? (e ? W[0] : W[1]) : W[2], opts:shuffle([W[0], W[1], W[2], W[1] + '\n' + W[2]]),
    why:p ? `${x} > 0 — True, поэтому проверяется вложенное условие: ${x} % 2 == 0 — ${TF(e)}.` : `${x} > 0 — False, сразу выполняется внешний <code>else</code>.`};
}
function brAndOr(){
  const a = K.rint(1, 12), b = K.rint(1, 12), p = K.rint(3, 9), q = K.rint(3, 9), A = a > p, B = b > q;
  return {code:`a = ${a}\nb = ${b}\nif a > ${p} and b > ${q}:\n    print("A")\nelse:\n    print("B")\nif a > ${p} or b > ${q}:\n    print("C")`,
    trace:[{ln:0}, {ln:1}, {ln:2, lamp:A && B}, A && B ? {ln:3, out:'A'} : {ln:4}, !(A && B) && {ln:5, out:'B'}, {ln:6, lamp:A || B}, (A || B) && {ln:7, out:'C'}].filter(Boolean),
    out:(A && B ? 'A' : 'B') + (A || B ? '\nC' : ''), opts:shuffle(['A\nC', 'B\nC', 'B', 'A']),
    why:`a > ${p} — ${TF(A)}, b > ${q} — ${TF(B)}. <code>and</code> верно, только когда верны оба условия, <code>or</code> — когда верно хотя бы одно.`};
}
const BR_OUT = [brTwoIfs, brMax, brCollatz, brNested, brAndOr];
PYT.branch = [brRoad, ...BR_OUT,
  function brCondPy(){ const T = brCond(); return {code:`nums = [${T.nums.join(', ')}]\n` + T.opts.map(o => `print([x for x in nums if ${o}])`).join('\n'), out:T.opts.map(o => pyRepr(T.nums.filter(CFN[o]))).join('\n')}; }];

ENT.game('branch', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-br', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const outs = K.sample(BR_OUT, 3);
    const plan = [['road'], ['out', outs[0]], ['cond'], ['road'], ['out', outs[1]], ['cond'], ['road'], ['out', outs[2]]];
    K.seq(g, plan, ([kind, gen], next) => { st.busy = false; F.clear(); ({road, out, cond})[kind](gen, next); },
      () => g.finish({say:'<code>if</code> выполняет блок, когда условие True, <code>else</code> — когда False. <code>and</code> — оба условия, <code>or</code> — хотя бы одно, <code>not</code> — наоборот.'}));
  }
  function road(_, done){
    const T = brRoad();
    F.ask.textContent = 'Куда поедет машина? Нажмите на домик.';
    const pre = pyCode(T.code), sc = forkScene(T.cond, T.tOut, T.fOut), con = h('div', {class:'outbox'});
    F.scene.append(h('div', {class:'brw'}, pre, sc.svg));
    const car = carEl(T.x, K.pick(CARC)); car.setAttribute('transform', 'translate(180 340)'); sc.svg.append(car);
    const arrive = tw(car, [180, 340], [180, 222], 900, EASE, 0);
    [[sc.hl, true], [sc.hr, false]].forEach(([hs, side]) => {
      K.tt(hs, side === T.truth);
      hs.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = side === T.truth;
        hs.classList.add(ok ? 'ok' : 'no');
        await arrive;
        markLn(pre, 0); await K.wait(250); markLn(pre, 1);
        sc.setSign(T.sub); K.pop(sc.sin, 1.08); await K.wait(800);
        sc.setSign(TF(T.truth)); sc.sign.classList.add(T.truth ? 't' : 'f'); K.pop(sc.sin, 1.15); await K.wait(550);
        markLn(pre, T.truth ? 2 : 4);
        await tw(car, [180, 222], [180, 190], 220, t => t, 0);
        await drive(car, T.truth ? sc.pl : sc.pr, 1000);
        const home = T.truth ? sc.hl : sc.hr;
        home.classList.add('ok');
        K.anim(car, [{opacity:1}, {opacity:0}], {duration:350, fill:'forwards'});
        if (ok) K.burst(home, 10);
        F.scene.append(con); await typeOut(con, T.out, 35); markLn(pre, -1);
        F.note.innerHTML = `<code>${esc(T.sub)}</code> → <b>${TF(T.truth)}</b>, поэтому выполняется ветка <code>${T.truth ? 'if' : 'else'}</code>.`;
        K.after(g, st, ok, 'Верно!', `Машина поехала к «${esc(T.out)}».`, done, 1900);
      });
    });
    g.say('Условие True — машина едет налево (ветка <code>if</code>), False — направо (ветка <code>else</code>).');
  }
  function out(gen, done){
    const T = gen();
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(T.code), con = h('div', {class:'outbox'});
    T.code.split('\n').forEach((ln, i) => { if (/^\s*(if|elif) /.test(ln)) pre.children[i].append(h('i', {class:'lamp'})); });
    F.scene.append(pre, con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      for (const s of T.trace){
        markLn(pre, s.ln);
        if (s.lamp != null){ const l = pre.children[s.ln].querySelector('.lamp'); l.classList.add(s.lamp ? 't' : 'f'); K.pop(l, 1.5); }
        if (s.out != null) await typeAdd(con, (con.textContent ? '\n' : '') + s.out);
        await K.wait(430);
      }
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, какие лампочки загорелись.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Зелёная лампочка — условие True, красная — False.');
  }
  function cond(_, done){
    const T = brCond();
    F.ask.textContent = `Какое условие отправит к «Да» только машины ${T.yes.join(', ')}?`;
    const pre = pyCode('if ???:\n    print("Да")\nelse:\n    print("Нет")'), sc = forkScene('???', 'Да', 'Нет');
    const slots = {}, bin = (kind, title, list) => h('div', {class:'bin ' + kind}, h('b', {}, title), ...list.map(x => (slots[x] = h('span', {class:'slt'}, String(x)))));
    const bins = {t:bin('t', 'Да', T.yes), f:bin('f', 'Нет', T.no)};
    const queue = h('div', {class:'queue'}, 'Машины: ', ...T.nums.map(x => h('span', {class:'slt', 'data-n':x}, String(x))));
    F.scene.append(h('div', {class:'brw'}, pre, sc.svg), queue, h('div', {class:'bins'}, bins.t, bins.f));
    const box = K.choose(g, st, T.opts, T.right, async (ok, b) => {
      const c = T.opts[[...box.children].indexOf(b)], f = CFN[c];
      pre.children[0].innerHTML = ENT.highlight(`if ${c}:`, 'py');
      sc.setSign(c); K.pop(sc.sin, 1.1);
      await K.wait(500);
      const wrongs = [];
      await Promise.all(T.nums.map(async (x, i) => {
        await K.wait(i * 560);
        const q = queue.querySelector(`[data-n="${x}"]`); if (q) K.anim(q, [{opacity:1}, {opacity:.25}], {duration:250, fill:'forwards'});
        const car = carEl(x, CARC[i % CARC.length]); car.setAttribute('transform', 'translate(180 340)'); sc.svg.append(car);
        await tw(car, [180, 340], [180, 190], 900, EASE, 0);
        const v = f(x);
        await drive(car, v ? sc.pl : sc.pr, 850);
        K.anim(car, [{opacity:1}, {opacity:0}], {duration:300, fill:'forwards'});
        const need = T.yes.includes(x);
        if (v === need){ slots[x].classList.add('in'); K.pop(slots[x], 1.25); }
        else { wrongs.push(x); const w = h('span', {class:'slt wr'}, String(x)); (v ? bins.t : bins.f).append(w); K.shake(w); }
      }));
      F.note.innerHTML = wrongs.length ? `С условием <code>${esc(c)}</code> не туда поехали: ${wrongs.sort((a, b) => a - b).join(', ')}. Нужно <code>${esc(T.right)}</code>.` : `Условие <code>${esc(c)}</code> верно для ${T.yes.join(', ')} и неверно для ${T.no.join(', ')}.`;
      K.after(g, st, ok, 'Все машины приехали куда нужно!', 'Не все машины приехали куда нужно.', done, 2000);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Выберите условие — и машины поедут проверять его.');
  }
  g.start();
}});

/* ===================== 5-7 Горка условий (if – elif – else) ===================== */
K.css('kg-el-css', `
.kg-el .elw{display:flex;gap:14px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-el .elw pre.pc{flex:0 1 260px;margin:0}
.kg-el svg.slide{flex:0 1 360px;display:block;width:100%;max-width:360px;height:auto;overflow:visible}
.kg-el .tube{fill:#e2e8f0;stroke:#94a3b8;stroke-width:2}
[data-theme=dark] .kg-el .tube{fill:#1e293b;stroke:#475569}
.kg-el .gate rect{fill:var(--card);stroke:#a5b4fc;stroke-width:2;transition:fill .25s,stroke .25s}
.kg-el .gate text{font:700 13px "JetBrains Mono",ui-monospace,monospace;fill:var(--ink);font-variant-ligatures:none}
.kg-el .gate .res{font:800 12px "Golos Text",sans-serif}
.kg-el .gate.chk rect{stroke:#facc15;stroke-width:3.5}
.kg-el .gate.t rect{fill:#dcfce7;stroke:#16a34a} .kg-el .gate.f rect{fill:#fee2e2;stroke:#ef4444}
[data-theme=dark] .kg-el .gate.t rect{fill:#10291f} [data-theme=dark] .kg-el .gate.f rect{fill:#2e161b}
.kg-el .gate.t .res{fill:#16a34a} .kg-el .gate.f .res{fill:#ef4444}
.kg-el .cup{cursor:pointer}
.kg-el .cup .in{transform-box:fill-box;transform-origin:center}
.kg-el .cup path{fill:#fde68a;stroke:#d97706;stroke-width:2.5}
[data-theme=dark] .kg-el .cup path{fill:#3b2f12}
.kg-el .cup text{font:800 12.5px "Golos Text",sans-serif;fill:var(--ink);text-anchor:middle}
.kg-el .cup .ring{fill:none;stroke:transparent;stroke-width:4}
.kg-el .cup.ok .ring{stroke:#16a34a} .kg-el .cup.no .ring{stroke:#e0485a}
.kg-el .cup:hover path{stroke:#4f46e5}
.kg-el .ball circle{fill:#6366f1;stroke:#fff;stroke-width:2}
.kg-el .ball text{font:800 12px "Golos Text",sans-serif;fill:#fff;text-anchor:middle}
.kg-el .ball.wr circle{fill:#ef4444}
.kg-el .cnt{text-align:center;font-weight:800;font-size:15px;min-height:22px;margin-top:6px}
`);
const ECH = [
  {v:'s', rows:[['s >= 90', '5', s => s >= 90], ['s >= 75', '4', s => s >= 75], ['s >= 60', '3', s => s >= 60]], els:'2', vals:[95, 90, 89, 75, 74, 60, 59, 30]},
  {v:'x', rows:[['x > 0', 'плюс', x => x > 0], ['x < 0', 'минус', x => x < 0]], els:'ноль', vals:[7, -4, 0, 1, -1]},
  {v:'t', rows:[['t < 0', 'лёд', t => t < 0], ['t < 100', 'вода', t => t < 100]], els:'пар', vals:[-10, 0, 25, 99, 100, 150]},
  {v:'h', rows:[['h < 6', 'ночь', h => h < 6], ['h < 12', 'утро', h => h < 12], ['h < 18', 'день', h => h < 18]], els:'вечер', vals:[2, 6, 11, 12, 17, 18, 22]},
  {v:'n', rows:[['n % 15 == 0', 'FizzBuzz', n => n % 15 === 0], ['n % 3 == 0', 'Fizz', n => n % 3 === 0], ['n % 5 == 0', 'Buzz', n => n % 5 === 0]], els:'n', vals:[15, 30, 9, 12, 10, 25, 7, 8]},
  {v:'age', rows:[['age < 7', 'садик', a => a < 7], ['age < 18', 'школа', a => a < 18], ['age < 22', 'вуз', a => a < 22]], els:'работа', vals:[5, 7, 15, 18, 21, 30]},
  {v:'s', rows:[['s >= 60', '3', s => s >= 60], ['s >= 75', '4', s => s >= 75], ['s >= 90', '5', s => s >= 90]], els:'2', vals:[95, 80, 65, 40], trap:'Порядок важен: условие <code>s >= 60</code> стоит первым и забирает все оценки от 60 — до <code>s >= 90</code> дело не доходит.'},
  {v:'n', rows:[['n % 3 == 0', 'Fizz', n => n % 3 === 0], ['n % 5 == 0', 'Buzz', n => n % 5 === 0], ['n % 15 == 0', 'FizzBuzz', n => n % 15 === 0]], els:'n', vals:[15, 30, 45], trap:'Порядок важен: число, кратное 15, кратно и 3, поэтому срабатывает первое условие — до <code>n % 15 == 0</code> дело не доходит.'},
];
const EFILL = [
  {base:2, miss:1, vals:[-5, 40, 120], wrong:[['t > 100', t => t > 100], ['t < 0', t => t < 0], ['t == 100', t => t === 100], ['t > 0', t => t > 0]]},
  {base:0, miss:1, vals:[95, 80, 65, 30], wrong:[['s >= 90', s => s >= 90], ['s < 75', s => s < 75], ['s <= 75', s => s <= 75], ['s > 60', s => s > 60]]},
  {base:1, miss:1, vals:[5, -3, 0], wrong:[['x > 0', x => x > 0], ['x == 0', x => x === 0], ['x <= 0', x => x <= 0], ['x != 0', x => x !== 0]]},
  {base:3, miss:2, vals:[3, 9, 15, 21], wrong:[['h > 18', h => h > 18], ['h < 12', h => h < 12], ['h >= 18', h => h >= 18], ['h > 12', h => h > 12]]},
  {base:4, miss:0, vals:[30, 9, 10, 7], wrong:[['n % 3 == 0', n => n % 3 === 0], ['n % 5 == 0', n => n % 5 === 0], ['n == 15', n => n === 15], ['n > 15', n => n > 15]]},
  {base:5, miss:1, vals:[4, 10, 20, 40], wrong:[['age > 18', a => a > 18], ['age < 7', a => a < 7], ['age <= 7', a => a <= 7], ['age == 18', a => a === 18]]},
];
const plit = s => /^-?\d+$/.test(s) || s === 'n' ? s : `"${s}"`;
const elOut = (C, o, val) => o === 'n' ? (val == null ? 'n' : String(val)) : o;
const landIdx = (C, val, rows = C.rows) => { const i = rows.findIndex(r => r[2](val)); return i < 0 ? rows.length : i; };
function chainCode(C, val, rows = C.rows, hide = -1){
  const L = val != null ? [`${C.v} = ${val}`] : [];
  rows.forEach(([c, o], i) => L.push(`${i ? 'elif' : 'if'} ${i === hide ? '???' : c}:`, `    print(${plit(o)})`));
  L.push('else:', `    print(${plit(C.els)})`);
  return L.join('\n');
}
function elBucket(trap){
  const C = K.pick(ECH.filter(c => !!c.trap === !!trap)), val = K.pick(C.vals), idx = landIdx(C, val);
  return {C, val, idx, out:elOut(C, idx < C.rows.length ? C.rows[idx][1] : C.els, val), code:chainCode(C, val)};
}
function elCount(){
  const C = K.pick(ECH.filter(c => c.rows.length === 3)), val = K.pick(C.vals), idx = landIdx(C, val);
  return {C, val, idx, k:Math.min(idx + 1, C.rows.length), out:elOut(C, idx < C.rows.length ? C.rows[idx][1] : C.els, val), code:chainCode(C, val)};
}
function elFill(){
  const E = K.pick(EFILL), C = ECH[E.base], right = C.rows[E.miss][0];
  const want = E.vals.map(v => landIdx(C, v));
  const FN = Object.fromEntries([C.rows[E.miss], ...E.wrong].map(r => [r[0], r[r.length - 1]]));
  const rowsWith = c => C.rows.map((r, i) => i === E.miss ? [c, r[1], FN[c]] : r);
  const bad = shuffle(E.wrong.map(w => w[0]).filter(c => E.vals.some((v, k) => landIdx(C, v, rowsWith(c)) !== want[k]))).slice(0, 3);
  return {C, E, right, want, rowsWith, opts:shuffle([right, ...bad]), code:chainCode(C, null, C.rows, E.miss)};
}
PYT.elif = [() => { const T = elBucket(Math.random() < .3); return {code:T.code, out:T.out}; },
  () => { const T = elCount(); return {code:T.code, out:T.out}; },
  function elFillPy(){
    const T = elFill(), C = T.C;
    return T.opts.map(c => ({code:T.E.vals.map(v => chainCode(C, v, T.rowsWith(c))).join('\n'),
      out:T.E.vals.map(v => { const i = landIdx(C, v, T.rowsWith(c)); return elOut(C, i < C.rows.length ? C.rows[i][1] : C.els, v); }).join('\n')}));
  }];

function slideScene(C, val){
  const n = C.rows.length, Y = i => 46 + i * 64, H = Y(n) + 46;
  const svg = K.s('svg', {class:'slide', viewBox:`0 0 360 ${H}`, role:'img', 'aria-label':'Горка условий'});
  svg.append(K.s('rect', {class:'tube', x:27, y:-6, width:36, height:Y(n) + 24, rx:18}));
  const gates = [], cups = [], res = [];
  const lines = [...C.rows.map((r, i) => (i ? 'elif ' : 'if ') + r[0] + ':'), 'else:'];
  lines.forEach((label, i) => {
    const y = Y(i), w = 20 + label.length * 7.9, r = K.s('text', {class:'res', x:78 + w, y:y + 5});
    const gg = K.s('g', {class:'gate'}, K.s('rect', {x:68, y:y - 16, width:w, height:32, rx:9}), K.s('text', {x:78, y:y + 5, text:label}), r);
    gates.push(gg); res.push(r);
    const o = i < n ? C.rows[i][1] : C.els, lab = elOut(C, o, val);
    const cup = K.s('g', {class:'cup'}, K.s('g', {class:'in'},
      K.s('rect', {class:'ring', x:272, y:y - 24, width:80, height:70, rx:12}),
      K.s('path', {d:`M282 ${y - 16} L288 ${y + 16} Q289 ${y + 21} 294 ${y + 21} L330 ${y + 21} Q335 ${y + 21} 336 ${y + 16} L342 ${y - 16}`}),
      K.s('text', {x:312, y:y + 37, text:lab})));
    cups.push(cup);
    svg.append(gg, cup);
  });
  return {svg, gates, cups, res, Y, n};
}
function ballEl(val){ return K.s('g', {class:'ball'}, K.s('circle', {r:16}), K.s('text', {y:4.5, text:String(val)})); }
/* прогнать шарик: проверки сверху вниз, затем в корзину. pre — код для подсветки (или null) */
async function dropBall(sc, rows, val, o = {}){
  const idx = (() => { const i = rows.findIndex(r => r[2](val)); return i < 0 ? rows.length : i; })();
  const ball = ballEl(val), fast = !!o.fast, dx = o.dx || 0;
  ball.setAttribute('transform', 'translate(45 -40)');
  if (o.wrong) ball.classList.add('wr');
  sc.svg.append(ball);
  await tw(ball, [45, -40], [45, sc.Y(0)], fast ? 500 : 700, BOUNCE);
  for (let i = 0; i <= idx; i++){
    if (i > 0) await tw(ball, [45, sc.Y(i - 1)], [45, sc.Y(i)], fast ? 220 : 360, EASE);
    if (o.pre) markLn(o.pre, 1 + 2 * i);
    if (i < rows.length && !fast){
      const gg = sc.gates[i]; gg.classList.add('chk'); await K.wait(380);
      const v = i === idx; gg.classList.remove('chk'); gg.classList.add(v ? 't' : 'f'); sc.res[i].textContent = TF(v);
      if (o.onCheck) o.onCheck(i + 1);
      await K.wait(380);
    } else if (!fast) await K.wait(260);
  }
  if (o.pre) markLn(o.pre, 2 + 2 * idx);
  const y = sc.Y(idx);
  await tw(ball, [45, y], [312 + dx, y - 8], fast ? 480 : 650, EASE);
  await tw(ball, [312 + dx, y - 8], [312 + dx, y + 3], 200, EASE);
  K.pop(sc.cups[idx].firstChild, 1.08);
  return idx;
}

ENT.game('elif', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-el', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = shuffle(['bucket', 'bucket', 'trap']).concat(['count', 'fill']).concat(shuffle(['bucket', 'count', 'fill']));
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); (kind === 'count' ? count : kind === 'fill' ? fill : bucket)(kind === 'trap', next); },
      () => g.finish({say:'Цепочка <code>if – elif – else</code> проверяет условия сверху вниз и выполняет только первую ветку, где условие True. <code>else</code> — если не подошло ни одно.'}));
  }
  function bucket(trap, done){
    const T = elBucket(trap);
    F.ask.innerHTML = `Куда упадёт шарик <code>${T.C.v} = ${T.val}</code>? Нажмите на корзину.`;
    const pre = pyCode(T.code), sc = slideScene(T.C, T.val);
    F.scene.append(h('div', {class:'elw'}, pre, sc.svg));
    sc.cups.forEach((c, i) => {
      K.tt(c, i === T.idx);
      c.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = i === T.idx;
        c.classList.add(ok ? 'ok' : 'no');
        await dropBall(sc, T.C.rows, T.val, {pre});
        markLn(pre, -1);
        sc.cups[T.idx].classList.add('ok');
        if (ok) K.burst(sc.cups[T.idx], 10);
        F.note.innerHTML = T.C.trap || (T.idx < T.C.rows.length ? `Первое верное условие — <code>${esc(T.C.rows[T.idx][0])}</code>. Остальные уже не проверяются.` : 'Ни одно условие не верно — выполняется <code>else</code>.');
        K.after(g, st, ok, `Верно! Выведется ${esc(T.out)}.`, `Шарик упал в «${esc(T.out)}».`, done, T.C.trap ? 3200 : 2000);
      });
    });
    g.say('Шарик проверяет условия сверху вниз и падает в первую корзину, где условие True.');
  }
  function count(_, done){
    const T = elCount();
    F.ask.innerHTML = `Сколько условий проверит Python, если <code>${T.C.v} = ${T.val}</code>?`;
    const pre = pyCode(T.code), sc = slideScene(T.C, T.val), cnt = h('div', {class:'cnt'});
    F.scene.append(h('div', {class:'elw'}, pre, sc.svg), cnt);
    const list = Array.from({length:T.C.rows.length}, (_, i) => String(i + 1));
    const box = K.choose(g, st, list, String(T.k), async ok => {
      await dropBall(sc, T.C.rows, T.val, {pre, onCheck:k => { cnt.textContent = `Проверено условий: ${k}`; K.pop(cnt, 1.15); }});
      markLn(pre, -1);
      F.note.innerHTML = T.idx < T.C.rows.length ? `Условие №${T.idx + 1} верное — после него Python дальше не смотрит.` : 'Все условия ложные — проверены все, и выполнился <code>else</code> (у него нет условия).';
      K.after(g, st, ok, 'Верно!', `Проверено условий: ${T.k}.`, done, 2000);
    });
    box.classList.add('k3');
    F.area.append(box);
    g.say('Python идёт сверху вниз и останавливается на первом условии, которое True.');
  }
  function fill(_, done){
    const T = elFill(), C = T.C;
    F.ask.innerHTML = `Какое условие нужно вместо <code>???</code>, чтобы каждый шарик попал в свою корзину?`;
    const pre = pyCode(T.code), sc = slideScene({...C, rows:C.rows.map((r, i) => i === T.E.miss ? ['???', r[1], r[2]] : r)}, null);
    const want = h('div', {class:'cnt'}, T.E.vals.map((v, k) => `${C.v} = ${v} → ${elOut(C, T.want[k] < C.rows.length ? C.rows[T.want[k]][1] : C.els, v)}`).join(' · '));
    F.scene.append(want, h('div', {class:'elw'}, pre, sc.svg));
    const box = K.choose(g, st, T.opts, T.right, async (ok, b) => {
      const c = T.opts[[...box.children].indexOf(b)], rows = T.rowsWith(c);
      pre.children[2 * T.E.miss].innerHTML = ENT.highlight(`${T.E.miss ? 'elif' : 'if'} ${c}:`, 'py');
      const gl = sc.gates[T.E.miss], lab = (T.E.miss ? 'elif ' : 'if ') + c + ':', w = 20 + lab.length * 7.9;
      gl.querySelector('text').textContent = lab; gl.querySelector('rect').setAttribute('width', w); sc.res[T.E.miss].setAttribute('x', 78 + w);
      K.pop(gl, 1.04);
      const miss = [];
      await Promise.all(T.E.vals.map(async (v, k) => {
        await K.wait(k * 650);
        const got = landIdx(C, v, rows), bad = got !== T.want[k];
        if (bad) miss.push(v);
        await dropBall(sc, rows, v, {fast:true, wrong:bad, dx:(k % 3 - 1) * 9});
      }));
      F.note.innerHTML = miss.length ? `С условием <code>${esc(c)}</code> не туда попали: ${C.v} = ${miss.join(', ')}. Нужно <code>${esc(T.right)}</code>.` : `Условие <code>${esc(c)}</code> подходит: каждый шарик в своей корзине.`;
      K.after(g, st, ok, 'Верно!', 'Не все шарики попали куда нужно.', done, 2200);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Выберите условие — и шарики проверят его.');
  }
  g.start();
}});


/* ===================== 5-8 Лягушка while ===================== */
K.css('kg-wh-css', `
.kg-wh svg.pond{display:block;width:100%;max-width:460px;margin:4px auto 0;height:auto;overflow:visible}
.kg-wh .water{fill:#bae6fd} [data-theme=dark] .kg-wh .water{fill:#0c4a6e}
.kg-wh .rip{fill:none;stroke:#e0f2fe;stroke-width:2;opacity:.8} [data-theme=dark] .kg-wh .rip{stroke:#38bdf8;opacity:.35}
.kg-wh .pad .in{transform-box:fill-box;transform-origin:center}
.kg-wh .pad ellipse{fill:#22c55e;stroke:#15803d;stroke-width:2}
.kg-wh .pad text{font:800 16px "Golos Text",sans-serif;fill:#075985;text-anchor:middle} [data-theme=dark] .kg-wh .pad text{fill:#e0f2fe}
.kg-wh .inf{font:800 34px "Golos Text",sans-serif;fill:#ef4444;text-anchor:middle}
.kg-wh .wrow{display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0 2px}
.kg-wh .wc{font:700 15px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;padding:5px 12px;border-radius:10px;border:2px solid var(--line);background:var(--card);transition:background .25s,border-color .25s}
.kg-wh .wc.t{border-color:#16a34a;background:var(--okbg)} .kg-wh .wc.f{border-color:var(--bad);background:var(--badbg)}
.kg-wh .it{font-weight:700;color:var(--mut)} .kg-wh .it b{color:var(--ink);font-size:18px;display:inline-block}
.kg-wh .digs{display:flex;gap:6px;justify-content:center;align-items:center;margin:8px 0;min-height:58px}
.kg-wh .dg{width:44px;height:54px;border-radius:10px;display:grid;place-items:center;font:800 28px "JetBrains Mono",ui-monospace,monospace;background:var(--acc2);border:2px solid var(--acc);color:var(--ink)}
.kg-wh .dg.eat{background:#fde68a;border-color:#d97706;color:#1f2937}
.kg-wh .digs svg{width:50px;height:44px;overflow:visible;margin-left:8px}
.kg-wh .vars{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.kg-wh .vv{padding:5px 12px;border-radius:10px;border:2px solid var(--line);font:700 15px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:var(--card)}
.kg-wh .vv b{color:var(--acc)}
`);
function frogEl(){
  const st = {stroke:'#15803d', 'stroke-width':1.8};
  return K.s('g', {class:'frog'},
    K.s('ellipse', {cx:-12, cy:10, rx:6, ry:3.5, fill:'#22c55e', ...st}), K.s('ellipse', {cx:12, cy:10, rx:6, ry:3.5, fill:'#22c55e', ...st}),
    K.s('ellipse', {cx:0, cy:3, rx:15, ry:11, fill:'#4ade80', ...st}),
    K.s('circle', {cx:-7, cy:-8, r:5.5, fill:'#fff', ...st}), K.s('circle', {cx:7, cy:-8, r:5.5, fill:'#fff', ...st}),
    K.s('circle', {cx:-6, cy:-8, r:2.4, fill:'#111827'}), K.s('circle', {cx:8, cy:-8, r:2.4, fill:'#111827'}),
    K.s('path', {d:'M-6 5 Q0 10 6 5', fill:'none', stroke:'#15803d', 'stroke-width':1.8, 'stroke-linecap':'round'}));
}
/* прыжок по дуге (SVG, через атрибут transform) */
function hop(el, a, b, hgt = 34, dur = 460){
  return new Promise(res => {
    if (K.calm()) dur = 1;
    const t0 = performance.now();
    const step = now => {
      if (!el.isConnected) return res();
      const k = Math.min(1, (now - t0) / dur);
      el.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * hgt})`);
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
const WH = [
  () => { const a = K.rint(1, 3), N = K.pick([20, 30, 50, 64, 100]); return {v:'x', init:a, c:`x < ${N}`, f:x => x < N, body:['x = x * 2'], st:x => x * 2}; },
  () => { const a = K.rint(0, 4), k = K.rint(2, 5), N = K.rint(12, 25); return {v:'x', init:a, c:`x < ${N}`, f:x => x < N, body:[`x += ${k}`], st:x => x + k}; },
  () => { const N = K.rint(12, 30), k = K.rint(3, 6); return {v:'x', init:N, c:'x > 0', f:x => x > 0, body:[`x -= ${k}`], st:x => x - k}; },
  () => { const N = K.pick([20, 37, 50, 75, 100]); return {v:'x', init:N, c:'x > 1', f:x => x > 1, body:['x //= 2'], st:x => Math.floor(x / 2)}; },
  () => { const N = K.rint(15, 40), k = K.pick([3, 4, 5]); return {v:'x', init:N, c:`x >= ${k}`, f:x => x >= k, body:[`x -= ${k}`], st:x => x - k}; },
  () => { const a = K.rint(1, 2), N = K.pick([30, 50, 100, 200]); return {v:'x', init:a, c:`x <= ${N}`, f:x => x <= N, body:['x = x * 3'], st:x => x * 3}; },
];
function whSpec(){
  for (;;){
    const S = K.pick(WH)(), vals = [S.init];
    while (S.f(vals[vals.length - 1]) && vals.length < 12) vals.push(S.st(vals[vals.length - 1]));
    const k = vals.length - 1;
    if (k >= 2 && k <= 7 && !S.f(vals[k])) return {...S, vals, k};
  }
}
function whCode(S, o = {}){
  const body = S.body.map(b => '    ' + b);
  if (o.pre) body.unshift(`    print(${S.v}, end=" ")`);
  if (o.post) body.push(`    print(${S.v}, end=" ")`);
  return [`${S.v} = ${S.init}`, `while ${S.c}:`, ...body, ...(o.fin ? [`print(${S.v})`] : [])].join('\n');
}
const withCounter = code => 'c = 0\n' + code.replace(/^(while .*:)$/m, '$1\n    c += 1') + '\nprint(c)';
function whFinal(){ const S = whSpec(), r = S.vals[S.k]; return {kind:'final', S, vals:S.vals, code:whCode(S, {fin:true}), out:String(r), opts:fill4(r, [S.vals[S.k - 1], S.k, S.st(r)], () => r + K.rint(-6, 6))}; }
function whCount(){ const S = whSpec(), code = whCode(S); return {kind:'count', S, vals:S.vals, code, out:String(S.k), vcode:withCounter(code), opts:fill4(S.k, [S.k + 1, S.k - 1, 'бесконечно'])}; }
function whPrint(){
  const S = whSpec(), pre = Math.random() < .5, seq = pre ? S.vals.slice(0, S.k) : S.vals.slice(1), alt = pre ? S.vals.slice(1) : S.vals.slice(0, S.k), j = a => a.join(' ') + ' ';
  return {kind:'print', S, vals:S.vals, pre, code:whCode(S, pre ? {pre:true} : {post:true}), out:j(seq), opts:shuffle(uniq([j(seq), j(alt), j(S.vals), j(seq.slice(0, -1))]))};
}
const WDIG = {
  sum:{init:'s = 0', body:'s += n % 10', acc:'s', a0:0, op:(a, d) => a + d, why:'В <code>s</code> накопилась сумма цифр'},
  cnt:{init:'k = 0', body:'k += 1', acc:'k', a0:0, op:a => a + 1, why:'Цикл сделал столько шагов, сколько цифр в числе'},
  prod:{init:'p = 1', body:'p *= n % 10', acc:'p', a0:1, op:(a, d) => a * d, why:'В <code>p</code> накопилось произведение цифр'},
  rev:{init:'r = 0', body:'r = r * 10 + n % 10', acc:'r', a0:0, op:(a, d) => a * 10 + d, why:'В <code>r</code> получилось число задом наперёд (нули в начале числа не пишутся)'},
};
function whDigits(){
  const kind = K.pick(Object.keys(WDIG)), D = WDIG[kind];
  const n = kind === 'rev' && Math.random() < .35 ? K.rint(11, 99) * 100 : K.rint(102, 9876);
  const ds = String(n).split('').map(Number).reverse(), accs = [D.a0];
  ds.forEach(d => accs.push(D.op(accs[accs.length - 1], d)));
  const r = accs[accs.length - 1], len = ds.length, sum = ds.reduce((a, b) => a + b, 0);
  const near = {sum:[sum - ds[len - 1], sum + 1, len], cnt:[len + 1, len - 1, sum], prod:[sum, r === 0 ? 1 : r * 2, ds[0]],
    rev:[n, String(r).padStart(len, '0'), String(n).split('').reverse().join('').slice(1) || '1']}[kind];
  return {kind:'digits', D, n, ds, accs, code:`n = ${n}\n${D.init}\nwhile n > 0:\n    ${D.body}\n    n //= 10\nprint(${D.acc})`, out:String(r), opts:fill4(r, near, () => r + K.rint(1, 9))};
}
const WINF = [
  () => ({v:'i', init:K.rint(5, 10), c:'i > 0', f:i => i > 0, body:['i += 1'], st:i => i + 1, inf:true, why:'<code>i</code> только растёт и всегда больше 0 — условие никогда не станет False.'}),
  () => { const e = K.pick([5, 7, 9]); return {v:'i', init:0, c:`i != ${e}`, f:i => i !== e, body:['i += 2'], st:i => i + 2, inf:true, why:`<code>i</code> = 0, 2, 4, 6, … перепрыгивает через ${e}, поэтому <code>i != ${e}</code> всегда True.`}; },
  () => { const N = K.rint(5, 10); return {v:'i', init:1, c:`i < ${N}`, f:i => i < N, body:['print(i)'], st:i => i, inf:true, why:`В теле цикла <code>i</code> не меняется — условие <code>i < ${N}</code> всегда True.`}; },
  () => { const N = K.rint(20, 99); return {v:'x', init:N, c:'x < 10', f:x => x < 10, body:['x += 1'], st:x => x + 1, why:`${N} < 10 — False сразу, поэтому тело цикла не выполнится ни разу.`}; },
  () => { const N = K.rint(3, 6); return {v:'n', init:N, c:'n > 0', f:n => n > 0, body:['n -= 1'], st:n => n - 1, why:`n = ${N}, ${N - 1}, …, 1 — тело выполнится ${N} раз, при n = 0 условие станет False.`}; },
];
function whInf(){
  const S = K.pick(WINF)(), vals = [S.init];
  while (S.f(vals[vals.length - 1]) && vals.length < (S.inf ? 6 : 12)) vals.push(S.st(vals[vals.length - 1]));
  const k = vals.length - 1, ans = S.inf ? 'бесконечно' : String(k), code = whCode(S);
  return {kind:'inf', S, vals, k, code, out:ans, skip:!!S.inf, vcode:withCounter(code), opts:shuffle(uniq([ans, 'бесконечно', '0', '1', String(K.rint(2, 6))]).slice(0, 4))};
}
PYT.while = [whFinal, whCount, whPrint, whDigits, whInf];

ENT.game('while', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-wh', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['final', 'count', 'print', 'digits', ...shuffle(['inf', 'final', 'print', 'digits'])];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); task(kind, next); },
      () => g.finish({say:'<code>while</code> повторяет тело, пока условие True. Проверка идёт перед каждым повтором; если условие никогда не станет False — цикл бесконечный.'}));
  }
  function pondScene(T){
    const vals = T.vals, pos = [0];
    for (let i = 1; i < vals.length; i++) pos.push(vals[i] === vals[i - 1] ? pos[i - 1] : pos[i - 1] + 1);
    const slots = pos[pos.length - 1] + 1 + (T.S.inf ? 1 : 0), step = Math.min(52, 330 / Math.max(1, slots - 1)), x0 = 190 - step * (slots - 1) / 2;
    const X = i => x0 + pos[i] * step, PY = 80;
    const svg = K.s('svg', {class:'pond', viewBox:'0 0 380 128', role:'img', 'aria-label':'Пруд с кувшинками'});
    svg.append(K.s('rect', {class:'water', x:0, y:34, width:380, height:92, rx:24}),
      ...[[60, 116, 26], [316, 48, 20], [210, 120, 34]].map(([cx, cy, rx]) => K.s('ellipse', {class:'rip', cx, cy, rx, ry:4})));
    const padG = K.s('g'), frog = frogEl(), made = new Set();
    svg.append(padG, frog);
    const pad = (i, anim) => {
      if (made.has(pos[i])) return; made.add(pos[i]);
      const p = K.s('g', {class:'pad', transform:`translate(${X(i)} ${PY})`}, K.s('g', {class:'in'}, K.s('ellipse', {rx:Math.min(20, step / 2 - 3), ry:8}), K.s('text', {y:32, text:String(vals[i])})));
      padG.append(p);
      if (anim) K.anim(p.firstChild, [{transform:'scale(0)'}, {transform:'scale(1)'}], {duration:320, easing:'cubic-bezier(.3,1.5,.6,1)'});
    };
    pad(0, false);
    let at = 0;
    frog.setAttribute('transform', `translate(${X(0)} ${PY - 13})`);
    return {svg,
      hopTo:async i => { pad(i, true); const a = X(at), b = X(i); at = i; await hop(frog, [a, PY - 13], [b, PY - 13], a === b ? 24 : 34, 460); },
      inf:async () => { const t = K.s('text', {class:'inf', x:X(at) + step, y:PY + 12, text:'∞'}); svg.append(t); await K.anim(t, [{opacity:0}, {opacity:1}], 400); }};
  }
  function task(kind, done){
    const T = {final:whFinal, count:whCount, print:whPrint, digits:whDigits, inf:whInf}[kind]();
    F.ask.textContent = kind === 'count' || kind === 'inf' ? 'Сколько раз выполнится тело цикла?' : 'Что выведет программа?';
    const pre = pyCode(T.code), wl = T.code.split('\n').findIndex(l => /^while /.test(l));
    pre.children[wl].append(h('i', {class:'lamp'}));
    const ui = {wc:h('span', {class:'wc'}, T.code.split('\n')[wl].replace(/:$/, '')), it:h('span', {class:'it', html:'Повторов: <b>0</b>'})};
    F.scene.append(pre, h('div', {class:'wrow'}, ui.wc, ui.it));
    let sc = null;
    if (kind === 'digits'){
      const frog = K.s('svg', {viewBox:'-25 -25 50 44'}, frogEl());
      ui.digs = h('div', {class:'digs'}, ...String(T.n).split('').map(d => h('span', {class:'dg'}, d)), frog);
      ui.nv = h('span', {class:'vv', html:`n = <b>${T.n}</b>`}); ui.acc = h('span', {class:'vv', html:`${T.D.acc} = <b>${T.D.a0}</b>`});
      F.scene.append(ui.digs, h('div', {class:'vars'}, ui.nv, ui.acc));
      ui.frog = frog;
    } else { sc = pondScene(T); F.scene.append(sc.svg); }
    if (kind !== 'count' && kind !== 'inf'){ ui.con = h('div', {class:'outbox'}); F.scene.append(ui.con); }
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      if (kind === 'digits') await digRun(T, pre, wl, ui); else await frogRun(sc, pre, wl, T, ui);
      const S = T.S;
      F.note.innerHTML = kind === 'digits' ? `${T.D.why}: <b>${esc(T.out)}</b>.`
        : kind === 'inf' ? (S.why || '')
        : kind === 'print' ? (T.pre ? '<code>print</code> стоит до изменения — печатается старое значение, последнее новое уже не печатается.' : '<code>print</code> стоит после изменения — печатается уже новое значение.')
        : `Тело выполнилось ${T.vals.length - 1} раз, при <code>${S.v} = ${T.vals[T.vals.length - 1]}</code> условие стало False.`;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, как прыгала лягушка.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say(kind === 'digits' ? '<code>n % 10</code> — последняя цифра, <code>n //= 10</code> — отбросить её. Лягушка съедает цифры справа.' : kind === 'inf' ? 'Если условие никогда не станет False, цикл будет бесконечным.' : 'Пока условие True, лягушка прыгает — каждый прыжок это одно выполнение тела цикла.');
  }
  async function check(pre, wl, ui, txt, truth){
    markLn(pre, wl);
    const lamp = pre.children[wl].querySelector('.lamp');
    ui.wc.className = 'wc'; ui.wc.textContent = txt; await K.wait(380);
    ui.wc.textContent = `${txt} → ${TF(truth)}`; ui.wc.classList.add(truth ? 't' : 'f'); lamp.className = 'lamp ' + (truth ? 't' : 'f'); K.pop(ui.wc, 1.06);
    await K.wait(truth ? 360 : 650);
  }
  const count = (ui, k) => { ui.it.innerHTML = `Повторов: <b>${k}</b>`; K.pop(ui.it.querySelector('b'), 1.4); };
  async function frogRun(sc, pre, wl, T, ui){
    const S = T.S, vals = T.vals, lines = T.code.split('\n'), sub = v => S.c.replace(new RegExp('\\b' + S.v + '\\b', 'g'), v < 0 ? `(${v})` : v);
    const k = vals.length - 1;
    for (let i = 0; i < k; i++){
      await check(pre, wl, ui, `while ${sub(vals[i])}`, true);
      let cur = vals[i], hopped = false;
      for (let ln = wl + 1; ln < lines.length && /^ {4}/.test(lines[ln]); ln++){
        markLn(pre, ln);
        if (/^ {4}print/.test(lines[ln])){ if (ui.con) await typeAdd(ui.con, String(cur) + ' '); await K.wait(180); }
        else { cur = vals[i + 1]; await sc.hopTo(i + 1); hopped = true; }
      }
      if (!hopped) await sc.hopTo(i + 1);
      count(ui, i + 1);
    }
    if (S.inf){ markLn(pre, wl); ui.wc.textContent = `while ${S.c} → всегда True`; ui.wc.className = 'wc t'; await sc.inf(); await K.wait(300); }
    else {
      await check(pre, wl, ui, `while ${sub(vals[k])}`, false);
      const fin = lines.findIndex(l => /^print/.test(l));
      if (fin >= 0){ markLn(pre, fin); if (ui.con) await typeAdd(ui.con, String(vals[k])); }
    }
    markLn(pre, -1);
  }
  async function digRun(T, pre, wl, ui){
    const D = T.D, tiles = [...ui.digs.querySelectorAll('.dg')];
    let n = T.n;
    for (let i = 0; i < T.ds.length; i++){
      await check(pre, wl, ui, `while ${n} > 0`, true);
      markLn(pre, wl + 1);
      const tile = tiles[tiles.length - 1 - i];
      tile.classList.add('eat'); K.anim(ui.frog, [{transform:'none'}, {transform:'translateY(-14px)'}, {transform:'none'}], {duration:360, easing:'ease-out'});
      await K.pop(tile, 1.15);
      await K.fly(tile, ui.acc, g.root, {scale:.45, duration:520});
      ui.acc.innerHTML = `${D.acc} = <b>${T.accs[i + 1]}</b>`; K.pop(ui.acc, 1.15);
      await K.wait(250);
      markLn(pre, wl + 2);
      await K.anim(tile, [{opacity:1, transform:'none'}, {opacity:0, transform:'translateY(14px) scale(.5)'}], {duration:260, fill:'forwards'});
      tile.remove();
      n = Math.floor(n / 10); ui.nv.innerHTML = `n = <b>${n}</b>`; K.pop(ui.nv, 1.1);
      count(ui, i + 1);
      await K.wait(220);
    }
    await check(pre, wl, ui, 'while 0 > 0', false);
    markLn(pre, wl + 3); await typeAdd(ui.con, T.out); markLn(pre, -1);
  }
  g.start();
}});

/* ===================== 5-9 Бусы range ===================== */
K.css('kg-rg-css', `
.kg-rg .rcall{text-align:center;font:800 20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;margin:4px 0 8px;color:var(--acc)}
.kg-rg .beads{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:380px;margin:8px auto}
.kg-rg .bd{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:800 16px "Golos Text",sans-serif;border:2px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;padding:0;transition:transform .15s,background .2s,border-color .2s;box-shadow:inset 0 -4px 0 rgba(0,0,0,.06)}
.kg-rg .bd:hover{border-color:var(--acc)}
.kg-rg .bd.sel{background:#e0e7ff;border-color:#6366f1;transform:translateY(-5px);color:#1e1b4b}
.kg-rg .bd.ok{background:#dcfce7;border-color:#16a34a;color:#14532d}
.kg-rg .bd.miss{border-color:#f59e0b;border-style:dashed;background:#fef3c7;color:#78350f}
.kg-rg .bd.no{background:var(--badbg);border-color:var(--bad);color:var(--bad)}
.kg-rg .bd.used{opacity:.35}
.kg-rg .thread{position:relative;display:flex;gap:6px;justify-content:center;align-items:center;min-height:54px;margin:10px auto 4px;max-width:600px;padding:0 12px;flex-wrap:wrap}
.kg-rg .thread::before{content:"";position:absolute;left:3%;right:3%;top:50%;border-top:3px solid #b45309;border-radius:2px;opacity:.7}
.kg-rg .tb{position:relative;min-width:38px;height:38px;padding:0 6px;border-radius:19px;display:grid;place-items:center;font:800 15px "Golos Text",sans-serif;color:#fff;box-shadow:inset -4px -6px 0 rgba(0,0,0,.18),inset 3px 4px 0 rgba(255,255,255,.35)}
.kg-rg .tb.ch{font-family:"JetBrains Mono",ui-monospace,monospace}
.kg-rg .bowl{display:flex;justify-content:center;margin-top:6px}
.kg-rg .bowl span{padding:6px 14px;border-radius:12px;border:2px solid var(--line);font:700 16px "JetBrains Mono",ui-monospace,monospace;background:var(--card)}
.kg-rg .bowl b{color:var(--acc)}
.kg-rg .chk{display:flex;justify-content:center;margin-top:10px}
@container (max-width:520px){ .kg-rg .bd{width:36px;height:36px;font-size:15px} .kg-rg .tb{min-width:32px;height:32px;font-size:13px} }
`);
const BEADC = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
const rng = (a, b, c = 1) => { const r = []; if (c > 0) for (let i = a; i < b; i += c) r.push(i); else for (let i = a; i > b; i += c) r.push(i); return r; };
const rtxt = (a, b, c) => c === 1 ? (a === 0 ? `range(${b})` : `range(${a}, ${b})`) : `range(${a}, ${b}, ${c})`;
function rgRand(max = 12){
  for (;;){
    const neg = Math.random() < .3;
    let a, b, c;
    if (neg){ c = -K.rint(1, 3); a = K.rint(6, max); b = K.rint(-1, 4); }
    else { c = K.pick([1, 2, 2, 3, 3, 4]); a = K.pick([0, 0, 1, 2, 3, 4, 5]); b = K.rint(a + 2, max + 1); }
    const seq = rng(a, b, c);
    if (seq.length < 2 || seq.length > 6 || seq.some(x => x < 0 || x > max)) continue;
    return {a, b, c, seq, txt:rtxt(a, b, c)};
  }
}
function rgTap(){ const R = rgRand(); return {...R, code:`print(list(${R.txt}))`, out:pyRepr(R.seq)}; }
function rgPick(){
  for (;;){
    const R = rgRand(), {a, b, c} = R, d = c > 0 ? 1 : -1;
    const key = s => s.join();
    const cands = uniq([[a, b + d, c], [a, b - d, c], [b, a, c], [a, b, -c], [a + c, b, c], [a, b, c + d], [a - d, b, c], [b - d, a - d, -c]].map(x => rtxt(...x)));
    const bad = shuffle(cands.filter(t => { const m = /range\((-?\d+)(?:, (-?\d+))?(?:, (-?\d+))?\)/.exec(t), args = m.slice(1).filter(x => x != null).map(Number); const s = args.length === 1 ? rng(0, args[0]) : rng(args[0], args[1], args[2] || 1); return key(s) !== key(R.seq); })).slice(0, 3);
    if (bad.length < 3) continue;
    const opts = shuffle([R.txt, ...bad]);
    return {...R, opts, out:R.txt, vcode:`print([list(r) for r in [${opts.join(', ')}]].count(${pyRepr(R.seq)}))`, vout:'1'};
  }
}
const RGSUM = [
  {init:'s = 0', body:'s += i', acc:'s', a0:0, op:(s, i) => s + i},
  {init:'k = 0', body:'k += 1', acc:'k', a0:0, op:s => s + 1},
  {init:'s = 0', body:'s += i * i', acc:'s', a0:0, op:(s, i) => s + i * i},
  {init:'p = 1', body:'p *= i', acc:'p', a0:1, op:(s, i) => s * i, pos:true},
];
function rgSum(){
  for (;;){
    const R = rgRand(10), M = K.pick(RGSUM);
    if (M.pos && (R.seq.includes(0) || R.seq.length > 4)) continue;
    const accs = [M.a0]; R.seq.forEach(i => accs.push(M.op(accs[accs.length - 1], i)));
    const r = accs[accs.length - 1], last = R.seq[R.seq.length - 1], nxt = last + R.c;
    return {...R, M, accs, code:`${M.init}\nfor i in ${R.txt}:\n    ${M.body}\nprint(${M.acc})`, out:String(r), opts:fill4(r, [M.op(r, nxt), accs[accs.length - 2], R.seq.length], () => r + K.rint(1, 9))};
  }
}
function rgLen(){ const R = rgRand(12), n = R.seq.length; return {...R, code:`for i in ${R.txt}:\n    print(i)`, out:R.seq.join('\n'), n, opts:fill4(n, [n + 1, n - 1, Math.abs(R.b - R.a)]), vcode:`print(len(${R.txt}))`, vout:String(n)}; }
const RGWORDS = ['кот', 'Python', 'мир', 'код', 'ЕНТ', 'дом', 'abc', 'урок'];
function rgStr(){
  const w = K.pick(RGWORDS), k = K.pick(['dash', 'dbl', 'up', 'rev']);
  const C = {dash:[`for ch in "${w}":\n    print(ch, end="-")`, [...w].map(x => x + '-').join(''), [...w].join('-'), w + '-'],
    dbl:[`for ch in "${w}":\n    print(ch * 2, end="")`, [...w].map(x => x + x).join(''), w + w, [...w].map(x => x + x).join(' ')],
    up:[`s = ""\nfor ch in "${w}":\n    s = ch + s\nprint(s)`, [...w].reverse().join(''), w, [...w].reverse().join(' ')],
    rev:[`k = 0\nfor ch in "${w}":\n    k += 1\nprint(k)`, String(w.length), String(w.length + 1), String(w.length - 1)]}[k];
  return {w, k, code:C[0], out:C[1], opts:fill4(C[1], C.slice(2), () => k === 'rev' ? K.rint(1, 9) : w.toUpperCase())};
}
PYT.range = [rgTap, function rgPickPy(){ const T = rgPick(); return {code:T.vcode, out:T.vout}; }, rgSum, function rgLenPy(){ const T = rgLen(); return [{code:T.code, out:T.out}, {code:T.vcode, out:T.vout, opts:T.opts}]; }, rgStr];

ENT.game('range', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-rg', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['tap', 'pick', 'sum', 'tap', 'len', 'str', 'pick', 'sum'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({tap, pick, sum, len, str})[kind](next); },
      () => g.finish({say:'<code>range(a, b, c)</code> — от a до b, <b>не включая b</b>, с шагом c. <code>range(5)</code> = 0, 1, 2, 3, 4. Отрицательный шаг считает вниз.'}));
  }
  const bead = (txt, i, cls = '') => h('span', {class:'tb ' + cls, style:`background:${BEADC[i % BEADC.length]}`}, String(txt));
  /* нанизать бусины на нитку по одной */
  async function string(thread, list, cls, each){
    for (let i = 0; i < list.length; i++){
      const b = bead(list[i], i, cls); thread.append(b);
      K.anim(b, [{transform:'translateY(-30px) scale(.4)', opacity:0}, {transform:'none', opacity:1}], {duration:380, easing:'cubic-bezier(.3,1.5,.6,1)'});
      if (each) await each(b, i); else await K.wait(330);
    }
  }
  function tap(done){
    const T = rgTap();
    F.ask.textContent = 'Какие числа даст range? Отметьте бусины и нажмите «Проверить».';
    const thread = h('div', {class:'thread'}), beads = h('div', {class:'beads'});
    const sel = new Set();
    for (let v = 0; v <= 12; v++){
      const b = h('button', {class:'bd', type:'button', 'aria-pressed':'false'}, String(v));
      K.tt(b, T.seq.includes(v));
      b.addEventListener('click', () => { if (st.busy) return; g.clock(); sel.has(v) ? sel.delete(v) : sel.add(v); b.classList.toggle('sel', sel.has(v)); b.setAttribute('aria-pressed', sel.has(v)); });
      beads.append(b);
    }
    const go = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    F.scene.append(h('div', {class:'rcall'}, T.txt), thread, beads, h('div', {class:'chk'}, go));
    go.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock(); go.disabled = true;
      const all = [...beads.children], ok = T.seq.length === sel.size && T.seq.every(v => sel.has(v));
      await string(thread, T.seq, '', async (b, i) => { const src = all[T.seq[i]]; src.classList.remove('sel'); src.classList.add(sel.has(T.seq[i]) ? 'ok' : 'miss'); K.pop(src, 1.2); await K.wait(360); });
      sel.forEach(v => { if (!T.seq.includes(v)){ all[v].classList.remove('sel'); all[v].classList.add('no'); K.shake(all[v]); } });
      F.note.innerHTML = `<code>${T.txt}</code> → ${T.seq.join(', ')}. ` + (T.c > 0 ? `Начинаем с ${T.a}, шаг ${T.c}, число ${T.b} не входит.` : `Шаг ${T.c} — считаем вниз от ${T.a}, число ${T.b} не входит.`);
      K.after(g, st, ok, 'Верно!', 'Пунктиром — пропущенные числа, красным — лишние.', done, 2100);
    });
    g.say('range(начало, конец, шаг): конец <b>не входит</b>. range(n) — это 0, 1, …, n − 1.');
  }
  function pick(done){
    const T = rgPick();
    F.ask.textContent = 'Какой range даст такие бусы?';
    const thread = h('div', {class:'thread'});
    T.seq.forEach((v, i) => thread.append(bead(v, i)));
    const mine = h('div', {class:'thread'});
    F.scene.append(thread, mine);
    const box = K.choose(g, st, T.opts, T.out, async (ok, b) => {
      const t = T.opts[[...box.children].indexOf(b)], m = /range\((-?\d+)(?:, (-?\d+))?(?:, (-?\d+))?\)/.exec(t), args = m.slice(1).filter(x => x != null).map(Number);
      const s = args.length === 1 ? rng(0, args[0]) : rng(args[0], args[1], args[2] || 1);
      mine.before(h('div', {class:'rcall'}, t));
      if (!s.length) mine.append(h('span', {class:'muted'}, 'пусто — ни одной бусины'));
      await string(mine, s, '');
      F.note.innerHTML = ok ? `<code>${T.txt}</code> даёт ровно ${T.seq.join(', ')}.` : `<code>${esc(t)}</code> даёт ${s.length ? s.join(', ') : 'пустую последовательность'}, а нужно <code>${T.txt}</code>.`;
      K.after(g, st, ok, 'Бусы совпали!', 'Бусы не совпали.', done, 2000);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Подберите начало, конец и шаг. Помните: конец не входит.');
  }
  function sum(done){
    const T = rgSum();
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(T.code), thread = h('div', {class:'thread'}), bowl = h('span', {html:`${T.M.acc} = <b>${T.M.a0}</b>`}), con = h('div', {class:'outbox'});
    F.scene.append(pre, thread, h('div', {class:'bowl'}, bowl), con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      markLn(pre, 0); await K.wait(300);
      await string(thread, T.seq, '', async (b, i) => {
        markLn(pre, 1); await K.wait(250); markLn(pre, 2);
        await K.fly(b, bowl, g.root, {scale:.5, duration:480, keep:false});
        bowl.innerHTML = `${T.M.acc} = <b>${T.accs[i + 1]}</b>`; K.pop(bowl, 1.15); await K.wait(200);
      });
      markLn(pre, 3); await typeAdd(con, T.out); markLn(pre, -1);
      F.note.innerHTML = `<code>${T.txt}</code> → ${T.seq.join(', ')}; <code>${T.M.body}</code> для каждого: ${T.accs.slice(1).join(' → ')}.`;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, как росла переменная.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Каждая бусина — одно выполнение тела цикла: i принимает её значение.');
  }
  function len(done){
    const T = rgLen();
    F.ask.innerHTML = `Сколько раз выполнится тело цикла <code>for i in ${T.txt}</code>?`;
    const thread = h('div', {class:'thread'}), cnt = h('span', {html:'Повторов: <b>0</b>'});
    F.scene.append(thread, h('div', {class:'bowl'}, cnt));
    const box = K.choose(g, st, T.opts, String(T.n), async ok => {
      await string(thread, T.seq, '', async (b, i) => { cnt.innerHTML = `Повторов: <b>${i + 1}</b>`; K.pop(cnt, 1.12); await K.wait(330); });
      F.note.innerHTML = `<code>${T.txt}</code> → ${T.seq.join(', ')} — ${T.n} ${K.plural(T.n, ['число', 'числа', 'чисел'])}. ` + (T.c === 1 ? `Для шага 1 это b − a = ${T.b - T.a}.` : 'Конец не входит, поэтому считайте бусины.');
      K.after(g, st, ok, 'Верно!', `Тело выполнится ${T.n} раз.`, done, 2100);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Сколько бусин — столько и повторов.');
  }
  function str(done){
    const T = rgStr();
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(T.code), thread = h('div', {class:'thread'}), con = h('div', {class:'outbox'});
    F.scene.append(pre, thread, con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      const loopLn = T.code.split('\n').findIndex(l => /^for /.test(l));
      let acc = '';
      await string(thread, [...T.w], 'ch', async (b, i) => {
        markLn(pre, loopLn); await K.wait(220); markLn(pre, loopLn + 1);
        const ch = T.w[i];
        if (T.k === 'dash') await typeAdd(con, ch + '-'); else if (T.k === 'dbl') await typeAdd(con, ch + ch);
        else if (T.k === 'up'){ acc = ch + acc; con.textContent = `s = "${acc}"`; K.pop(con, 1.03); await K.wait(260); }
        else { con.textContent = `k = ${i + 1}`; await K.wait(260); }
      });
      if (T.k === 'up' || T.k === 'rev'){ markLn(pre, loopLn + 2); con.textContent = ''; await typeAdd(con, T.out); }
      markLn(pre, -1);
      F.note.innerHTML = `<code>for ch in "${esc(T.w)}"</code> перебирает символы строки по одному: ${[...T.w].join(', ')}.`;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, что печаталось на каждой бусине.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('for перебирает не только range, но и символы строки.');
  }
  g.start();
}});

/* ===================== 5-10 Звёздная вышивка (вложенные циклы) ===================== */
K.css('kg-ns-css', `
.kg-ns .nsw{display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-ns .nsw pre.pc{flex:0 1 330px;margin:0}
.kg-ns .hoopw{display:flex;flex-direction:column;align-items:center;gap:6px}
.kg-ns .hoop{display:inline-grid;gap:2px;padding:10px;border:7px solid #d6a46c;border-radius:16px;background-color:#fffdf7;background-image:linear-gradient(rgba(148,163,184,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.18) 1px,transparent 1px);background-size:9px 9px;box-shadow:0 6px 16px rgba(120,72,30,.18);min-width:90px;min-height:70px}
[data-theme=dark] .kg-ns .hoop{background-color:#1f2433;border-color:#a87a4a}
.kg-ns .hoop span{width:24px;height:26px;display:grid;place-items:center;font:800 17px "JetBrains Mono",ui-monospace,monospace;border-radius:5px;color:transparent;transition:background .2s}
.kg-ns .hoop span.on{color:var(--c,#db2777)}
.kg-ns .hoop span.cur{background:rgba(250,204,21,.45)}
.kg-ns .hoop span.skip{background:rgba(148,163,184,.25)}
.kg-ns .ij{font:700 15px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);min-height:22px}
.kg-ns .ij b{color:var(--ink)}
.kg-ns .kg-btns.pat .kg-opt{font-family:"JetBrains Mono",ui-monospace,monospace;white-space:pre;line-height:1.25;text-align:left;justify-content:center;display:flex}
.kg-ns .kg-btns.pat .kg-opt code{background:none;padding:0;font-size:15px}
`);
const THREADS = ['#db2777', '#7c3aed', '#2563eb', '#059669', '#d97706', '#dc2626'];
const nsRows = (I, J, T) => I.map(i => J(i).map(j => ({i, j, t:T(i, j)})));
const span = (a, b) => Array.from({length:Math.max(0, b - a)}, (_, k) => a + k);
const NP = {
  rect:(R, C) => ({code:`for i in range(${R}):\n    for j in range(${C}):\n        print("*", end="")\n    print()`, rows:nsRows(span(0, R), () => span(0, C), () => '*')}),
  tri:N => ({code:`for i in range(1, ${N + 1}):\n    for j in range(i):\n        print("*", end="")\n    print()`, rows:nsRows(span(1, N + 1), i => span(0, i), () => '*')}),
  down:N => ({code:`for i in range(${N}, 0, -1):\n    for j in range(i):\n        print("*", end="")\n    print()`, rows:nsRows(span(1, N + 1).reverse(), i => span(0, i), () => '*')}),
  numJ:N => ({code:`for i in range(1, ${N + 1}):\n    for j in range(1, i + 1):\n        print(j, end="")\n    print()`, rows:nsRows(span(1, N + 1), i => span(1, i + 1), (i, j) => String(j))}),
  numI:N => ({code:`for i in range(1, ${N + 1}):\n    for j in range(i):\n        print(i, end="")\n    print()`, rows:nsRows(span(1, N + 1), i => span(0, i), i => String(i))}),
  mult:(R, C) => ({code:`for i in range(1, ${R + 1}):\n    for j in range(1, ${C + 1}):\n        print(i * j, end=" ")\n    print()`, rows:nsRows(span(1, R + 1), () => span(1, C + 1), (i, j) => i * j + ' ')}),
};
const patTxt = P => P.rows.map(r => r.map(c => c.t).join('')).join('\n');
const jPat = rows => rows.join('\n');
function nsPattern(){
  const k = K.pick(Object.keys(NP));
  let P, cands;
  if (k === 'rect'){ const R = K.rint(2, 4), C = K.rint(2, 5); P = NP.rect(R, C); cands = [NP.rect(C, R), NP.rect(R, C - 1), NP.rect(R + 1, C), NP.tri(R)].map(patTxt); }
  else if (k === 'mult'){ const R = K.rint(2, 3), C = K.rint(3, 4); P = NP.mult(R, C); cands = [patTxt(NP.mult(C, R)), patTxt(NP.mult(R, C - 1)), jPat(span(1, R + 1).map(i => span(1, C + 1).map(j => i + j + ' ').join(''))), jPat(span(1, R + 1).map(i => span(1, C + 1).map(j => j + ' ').join('')))]; }
  else {
    const N = K.rint(3, 4); P = NP[k](N);
    cands = {tri:[NP.down(N), NP.tri(N - 1), NP.rect(N, N), NP.tri(N + 1)], down:[NP.tri(N), NP.down(N - 1), NP.rect(N, N), NP.down(N + 1)],
      numJ:[NP.numI(N), NP.numJ(N - 1), NP.numJ(N + 1)], numI:[NP.numJ(N), NP.numI(N - 1), NP.numI(N + 1)]}[k].map(patTxt);
    if (k === 'numJ') cands.push(jPat(span(1, N + 1).map(i => span(0, i).map(String).join(''))));
    if (k === 'numI') cands.push(jPat(span(1, N + 1).map(i => String(i))));
  }
  const out = patTxt(P);
  return {P, code:P.code, out, opts:fill4(out, cands, () => patTxt(NP.rect(K.rint(2, 4), K.rint(2, 4))))};
}
const NCNT = [
  () => { const a = K.rint(2, 5), b = K.rint(2, 5); return {a, J:() => span(0, b), code:`for i in range(${a}):\n    for j in range(${b}):\n        print("*", end="")`, alt:[a + b, a * b + 1, (a - 1) * b]}; },
  () => { const a = K.rint(3, 5); return {a, J:i => span(0, i), code:`for i in range(${a}):\n    for j in range(i):\n        print("*", end="")`, alt:[a * (a + 1) / 2, a * a, a]}; },
  () => { const a = K.rint(3, 5); return {a, J:i => span(i, a), code:`for i in range(${a}):\n    for j in range(i, ${a}):\n        print("*", end="")`, alt:[a * (a - 1) / 2, a * a, 2 * a]}; },
  () => { const a = K.rint(2, 4), b = K.rint(2, 4); return {a, J:() => span(1, b + 1), code:`for i in range(1, ${a + 1}):\n    for j in range(1, ${b + 1}):\n        print(i, j)`, alt:[a + b, (a + 1) * (b + 1), a * b * 2], I0:1}; },
];
function nsCount(){
  const C = K.pick(NCNT)(), I = span(C.I0 || 0, (C.I0 || 0) + C.a), rows = nsRows(I, C.J, () => '*'), n = rows.reduce((s, r) => s + r.length, 0);
  return {C, rows, n, code:C.code, out:String(n), opts:fill4(n, C.alt, () => n + K.rint(1, 5)), vcode:'c = 0\n' + C.code.replace(/print\(.*\)$/, 'c += 1') + '\nprint(c)', vout:String(n)};
}
const NSUM = [
  {body:'s += 1', f:() => 1},
  {body:'s += j', f:(i, j) => j},
  {body:'s += i * j', f:(i, j) => i * j},
  {body:'if i == j:\n            s += i', f:(i, j) => i === j ? i : null},
  {body:'if j > i:\n            s += 1', f:(i, j) => j > i ? 1 : null},
  {body:'s += i + j', f:(i, j) => i + j},
];
function nsSum(){
  const M = K.pick(NSUM), A = K.rint(2, 3), B = K.rint(2, 4), cells = [];
  let s = 0;
  for (const i of span(1, A + 1)) for (const j of span(1, B + 1)){ const v = M.f(i, j); if (v != null) s += v; cells.push({i, j, v, s}); }
  const added = cells.filter(c => c.v != null).length;
  return {M, A, B, cells, code:`s = 0\nfor i in range(1, ${A + 1}):\n    for j in range(1, ${B + 1}):\n        ${M.body}\nprint(s)`, out:String(s), opts:fill4(s, [A * B, s + A, added, s - 1], () => s + K.rint(2, 8))};
}
PYT.nested = [nsPattern, function nsCountPy(){ const T = nsCount(); return {code:T.vcode, out:T.vout, opts:T.opts}; }, nsSum];

ENT.game('nested', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-ns', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['pattern', 'count', 'sum', 'pattern', 'count', 'pattern', 'sum', 'pattern'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({pattern, count, sum})[kind](next); },
      () => g.finish({say:'Внутренний цикл проходит целиком на <b>каждом</b> шаге внешнего: 3 строки по 4 звёздочки — это 3 × 4 = 12 выполнений.'}));
  }
  /* пяльцы: сетка rows × cols; возвращает клетки */
  function hoop(rows, cols){
    const el = h('div', {class:'hoop', style:`grid-template-columns:repeat(${cols}, 24px)`});
    const cells = [];
    for (let r = 0; r < rows; r++){ cells.push([]); for (let c = 0; c < cols; c++){ const s = h('span'); el.append(s); cells[r].push(s); } }
    return {el, cells};
  }
  async function stitch(cell, t, color, ms = 170){
    cell.textContent = t; cell.style.setProperty('--c', color); cell.classList.add('on', 'cur');
    K.pop(cell, 1.5); await K.wait(ms); cell.classList.remove('cur');
  }
  function scene(code, hp){
    const pre = pyCode(code), ij = h('div', {class:'ij'});
    F.scene.append(h('div', {class:'nsw'}, pre, h('div', {class:'hoopw'}, hp.el, ij)));
    return {pre, ij};
  }
  const lineOf = (code, re) => code.split('\n').findIndex(l => re.test(l));
  function pattern(done){
    const T = nsPattern(), rows = T.P.rows, chars = rows.map(r => r.map(c => c.t).join('')), cols = Math.max(...chars.map(s => s.length));
    F.ask.textContent = 'Какой узор вышьет программа?';
    const hp = hoop(rows.length, cols), {pre, ij} = scene(T.code, hp);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      const inner = lineOf(T.code, /^ {8}print/), nl = lineOf(T.code, /^ {4}print\(\)/), color = K.pick(THREADS);
      for (let r = 0; r < rows.length; r++){
        let col = 0;
        markLn(pre, 0);
        if (!rows[r].length){ ij.innerHTML = `i = <b>${rows[r].i}</b>, внутренний цикл — 0 раз`; await K.wait(300); }
        for (const c of rows[r]){
          ij.innerHTML = `i = <b>${c.i}</b> · j = <b>${c.j}</b>`; markLn(pre, inner);
          for (const ch of c.t) await stitch(hp.cells[r][col++], ch === ' ' ? '' : ch, color, ch === ' ' ? 40 : 170);
        }
        markLn(pre, nl); await K.wait(220);
      }
      markLn(pre, -1);
      F.note.innerHTML = 'Внешний цикл — строки, внутренний — символы в строке. <code>print()</code> без аргументов переводит строку.';
      K.after(g, st, ok, 'Верно!', 'Посмотрите на вышивку.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('pat');
    F.area.append(box);
    g.say('Каждый <code>print(…, end="")</code> — один стежок, <code>print()</code> — новая строка.');
  }
  function count(done){
    const T = nsCount(), rows = T.rows, js = rows.flat().map(c => c.j), j0 = Math.min(...js), cols = Math.max(...js) - j0 + 1;
    F.ask.textContent = 'Сколько раз выполнится команда во внутреннем цикле?';
    const hp = hoop(rows.length, cols), {pre, ij} = scene(T.code, hp);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      const color = K.pick(THREADS); let n = 0;
      for (let r = 0; r < rows.length; r++){
        markLn(pre, 0);
        if (!rows[r].length){ ij.innerHTML = `i = <b>${rows[r].i ?? (T.C.I0 || 0) + r}</b>: внутренний цикл — 0 раз`; await K.wait(420); continue; }
        for (const c of rows[r]){ n++; markLn(pre, 2); ij.innerHTML = `i = <b>${c.i}</b> · j = <b>${c.j}</b> · раз: <b>${n}</b>`; await stitch(hp.cells[r][c.j - j0], '*', color, 190); }
      }
      markLn(pre, -1);
      F.note.innerHTML = `Сложите длины строк вышивки: ${rows.map(r => r.length).join(' + ')} = <b>${T.n}</b>.`;
      K.after(g, st, ok, 'Верно!', `Внутренняя команда выполнится ${T.n} раз.`, done, 2300);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Считайте, сколько раз внутренний цикл проходит на каждом шаге внешнего.');
  }
  function sum(done){
    const T = nsSum();
    F.ask.textContent = 'Что выведет программа?';
    const hp = hoop(T.A, T.B), {pre, ij} = scene(T.code, hp), con = h('div', {class:'outbox'});
    F.scene.append(con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      const color = K.pick(THREADS), bodyLn = lineOf(T.code, /^ {8}\S/);
      for (const c of T.cells){
        markLn(pre, bodyLn);
        const cell = hp.cells[c.i - 1][c.j - 1];
        if (c.v == null){ cell.classList.add('skip'); ij.innerHTML = `i = <b>${c.i}</b> · j = <b>${c.j}</b> · s = <b>${c.s}</b>`; await K.wait(200); continue; }
        await stitch(cell, String(c.v), color, 150);
        ij.innerHTML = `i = <b>${c.i}</b> · j = <b>${c.j}</b> · s = <b>${c.s}</b>`; await K.wait(160);
      }
      markLn(pre, lineOf(T.code, /^print/)); await typeAdd(con, T.out); markLn(pre, -1);
      F.note.innerHTML = `Клеток в пяльцах ${T.A} × ${T.B} = ${T.A * T.B} — столько раз выполняется тело внутреннего цикла. Сумма чисел в клетках: <b>${T.out}</b>.`;
      K.after(g, st, ok, 'Верно!', 'Сложите числа в клетках.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Клетка (i, j) — один проход внутреннего цикла. В клетке — что прибавилось к s.');
  }
  g.start();
}});

/* ===================== 5-11 Стоп-кран (break, continue) ===================== */
K.css('kg-bk-css', `
.kg-bk .bkw{display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-bk .bkw pre.pc{flex:0 1 330px;margin:0;font-size:13.5px}
.kg-bk .plant{flex:0 1 380px;min-width:0;position:relative;padding-top:58px}
.kg-bk .belt{position:relative;border-radius:14px;padding:10px 12px;background:repeating-linear-gradient(90deg,#94a3b8 0 12px,#cbd5e1 12px 24px);animation:kgx-belt .8s linear infinite;animation-play-state:paused;box-shadow:inset 0 -5px 0 rgba(0,0,0,.15)}
[data-theme=dark] .kg-bk .belt{background:repeating-linear-gradient(90deg,#334155 0 12px,#475569 12px 24px)}
.kg-bk .belt.run{animation-play-state:running}
@keyframes kgx-belt{to{background-position:24px 0}}
.kg-bk .items{display:flex;gap:6px;justify-content:flex-start;flex-wrap:nowrap}
.kg-bk .bx{flex:0 0 auto;min-width:40px;height:40px;padding:0 6px;border-radius:8px;display:grid;place-items:center;font:800 16px "JetBrains Mono",ui-monospace,monospace;background:#fde68a;border:2px solid #d97706;color:#1f2937;transition:transform .25s,opacity .3s,filter .3s}
.kg-bk .bx.cur{transform:translateY(-6px);box-shadow:0 6px 12px rgba(0,0,0,.18)}
.kg-bk .bx.gone{opacity:.15}
.kg-bk .bx.off{filter:grayscale(1);opacity:.45}
.kg-bk .bx.done{opacity:.4}
.kg-bk .scan{position:absolute;top:0;left:0;transform:translateX(-50%);transition:left .35s cubic-bezier(.4,1.3,.6,1);display:flex;flex-direction:column;align-items:center;pointer-events:none;z-index:1}
.kg-bk .scan .sq{font:700 13px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap;padding:4px 9px;border-radius:9px;border:2px solid #6366f1;background:var(--card);transition:background .2s,border-color .2s}
.kg-bk .scan .sq.t{border-color:#16a34a;background:var(--okbg)} .kg-bk .scan .sq.f{border-color:#94a3b8}
.kg-bk .scan i{width:3px;height:12px;background:#6366f1}
.kg-bk .bins{display:flex;justify-content:space-between;gap:10px;margin-top:10px}
.kg-bk .bin,.kg-bk .stopb{display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:10px;border:2px dashed var(--line);font-weight:700;font-size:13.5px;color:var(--mut)}
.kg-bk .bin b,.kg-bk .stopb b{font-family:"JetBrains Mono",ui-monospace,monospace;color:var(--ink)}
.kg-bk .stopb .lt{width:18px;height:18px;border-radius:50%;background:#7f1d1d;box-shadow:inset 0 -3px 0 rgba(0,0,0,.3)}
.kg-bk .stopb.on{border-color:var(--bad);color:var(--bad)} .kg-bk .stopb.on .lt{background:#ef4444;box-shadow:0 0 14px #ef4444}
.kg-bk .acc{display:flex;justify-content:center;margin-top:8px}
@container (max-width:520px){ .kg-bk .items{gap:4px} .kg-bk .bx{min-width:32px;height:36px;font-size:14px;padding:0 4px} }
.kg-bk .acc span{padding:4px 12px;border-radius:10px;border:2px solid var(--line);font:700 15px "JetBrains Mono",ui-monospace,monospace;background:var(--card)}
`);
const jn = a => a.join(' ') + (a.length ? ' ' : '');
function bkBreak(){
  for (;;){
    const xs = K.sample(span(1, 30), 6), cut = K.rint(2, 4), mx = Math.max(...xs.slice(0, cut));
    if (xs[cut] <= mx) continue;
    const t = mx + K.rint(0, Math.min(3, xs[cut] - mx - 1));
    const out = xs.slice(0, cut);
    return {xs, code:`for x in [${xs.join(', ')}]:\n    if x > ${t}:\n        break\n    print(x, end=" ")`,
      ev:xs.slice(0, cut + 1).map((x, i) => i < cut ? {x, chk:[[1, `${x} > ${t}`, false]], show:x} : {x, chk:[[1, `${x} > ${t}`, true]], stop:2}),
      out:jn(out), opts:fill4(jn(out), [jn(xs.filter(x => x <= t)), jn(xs.slice(0, cut + 1)), jn(xs.slice(0, cut - 1))], () => jn(xs)),
      why:`На числе ${xs[cut]} условие <code>x > ${t}</code> стало True — <code>break</code> остановил весь цикл, остальные числа даже не проверялись.`};
  }
}
function bkCont(){
  for (;;){
    const xs = K.sample(span(1, 20), 6), ev = xs.filter(x => x % 2 === 0);
    if (ev.length < 2 || ev.length > 4) continue;
    const od = xs.filter(x => x % 2), first = xs.findIndex(x => x % 2 === 0);
    return {xs, code:`for x in [${xs.join(', ')}]:\n    if x % 2 == 0:\n        continue\n    print(x, end=" ")`,
      ev:xs.map(x => x % 2 === 0 ? {x, chk:[[1, `${x} % 2 == 0`, true]], skip:2} : {x, chk:[[1, `${x} % 2 == 0`, false]], show:x}),
      out:jn(od), opts:fill4(jn(od), [jn(ev), jn(xs.slice(0, first)), jn(xs)], () => jn(od.slice(1))),
      why:'<code>continue</code> пропускает только текущее число (чётное) и сразу берёт следующее — цикл продолжается.'};
  }
}
function bkBoth(){
  for (;;){
    const z = K.rint(3, 5), xs = Array.from({length:6}, () => K.pick([-1, 1]) * K.rint(1, 9));
    xs[z] = 0;
    const before = xs.slice(0, z);
    if (!before.some(x => x < 0) || !before.some(x => x > 0)) continue;
    const pos = before.filter(x => x > 0), firstNeg = xs.findIndex(x => x < 0);
    return {xs, code:`for x in [${xs.join(', ')}]:\n    if x < 0:\n        continue\n    if x == 0:\n        break\n    print(x, end=" ")`,
      ev:xs.slice(0, z + 1).map(x => x < 0 ? {x, chk:[[1, `${x} < 0`, true]], skip:2} : x === 0 ? {x, chk:[[1, '0 < 0', false], [3, '0 == 0', true]], stop:4} : {x, chk:[[1, `${x} < 0`, false], [3, `${x} == 0`, false]], show:x}),
      out:jn(pos), opts:fill4(jn(pos), [jn(before), jn(xs.slice(0, firstNeg).filter(x => x > 0)), jn(xs.filter(x => x > 0))], () => jn(pos.slice(1))),
      why:'Отрицательные числа пропускает <code>continue</code>, а на нуле <code>break</code> останавливает цикл.'};
  }
}
function bkSquare(){
  const N = K.rint(10, 45), m = Math.floor(Math.sqrt(N)), out = span(1, m + 1);
  return {xs:span(1, 8), code:`for i in range(1, 8):\n    if i * i > ${N}:\n        break\n    print(i, end=" ")`,
    ev:span(1, m + 2).map(i => i <= m ? {x:i, chk:[[1, `${i * i} > ${N}`, false]], show:i} : {x:i, chk:[[1, `${i * i} > ${N}`, true]], stop:2}),
    out:jn(out), opts:fill4(jn(out), [jn(span(1, m + 2)), jn(span(1, m)), jn(span(1, 8))], () => jn(span(2, m + 1))),
    why:`${m + 1} × ${m + 1} = ${(m + 1) * (m + 1)} > ${N} — здесь сработал <code>break</code>.`};
}
function bkMod(){
  const m = K.pick([3, 4]), n = K.rint(7, 8), xs = span(1, n), out = xs.filter(i => i % m);
  return {xs, code:`for i in range(1, ${n}):\n    if i % ${m} == 0:\n        continue\n    print(i, end=" ")`,
    ev:xs.map(i => i % m === 0 ? {x:i, chk:[[1, `${i} % ${m} == 0`, true]], skip:2} : {x:i, chk:[[1, `${i} % ${m} == 0`, false]], show:i}),
    out:jn(out), opts:fill4(jn(out), [jn(xs.filter(i => i % m === 0)), jn(span(1, m)), jn(xs)], () => jn(out.slice(0, -1))),
    why:`Числа, кратные ${m}, пропускаются <code>continue</code>, остальные печатаются.`};
}
function bkFind(){
  const xs = K.sample(span(2, 40), 6), p = K.rint(1, 4), t = xs[p];
  return {xs, code:`k = 0\nfor x in [${xs.join(', ')}]:\n    k += 1\n    if x == ${t}:\n        break\nprint(k)`, acc:'k',
    ev:xs.slice(0, p + 1).map((x, i) => ({x, acc:[2, i + 1], chk:[[3, `${x} == ${t}`, i === p]], stop:i === p ? 4 : null})),
    out:String(p + 1), fin:5, opts:fill4(p + 1, [p, 6, p + 2]),
    why:`<code>k</code> считает проверенные числа. На ${t} (${p + 1}-м по счёту) цикл остановился, поэтому k = ${p + 1}.`};
}
function bkSum(){
  for (;;){
    const big = K.rint(3, 5), xs = Array.from({length:6}, () => K.pick([-1, 1, 1]) * K.rint(2, 20));
    xs[big] = K.rint(51, 90);
    const before = xs.slice(0, big);
    if (!before.some(x => x < 0) || !before.some(x => x > 0)) continue;
    const accs = []; let s = 0;
    const ev = xs.slice(0, big + 1).map(x => {
      if (x < 0) return {x, chk:[[2, `${x} < 0`, true]], skip:3};
      if (x > 50) return {x, chk:[[2, `${x} < 0`, false], [4, `${x} > 50`, true]], stop:5};
      s += x; accs.push(s); return {x, chk:[[2, `${x} < 0`, false], [4, `${x} > 50`, false]], acc:[6, s]};
    });
    const sumAll = before.reduce((a, b) => a + b, 0), sumPos = xs.filter(x => x > 0 && x <= 50).reduce((a, b) => a + b, 0);
    return {xs, code:`s = 0\nfor x in [${xs.join(', ')}]:\n    if x < 0:\n        continue\n    if x > 50:\n        break\n    s += x\nprint(s)`, acc:'s',
      ev, out:String(s), fin:7, opts:fill4(s, [sumAll, sumPos, s + xs[big]], () => s + K.rint(1, 9)),
      why:'Отрицательные числа пропущены (<code>continue</code>), а на числе больше 50 цикл остановился (<code>break</code>).'};
  }
}
const BKS = [bkBreak, bkCont, bkBoth, bkSquare, bkMod, bkFind, bkSum];
PYT.brk = BKS;

ENT.game('brk', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-bk', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = [...shuffle(BKS.slice(0, 3)), ...shuffle(BKS.slice(3)), K.pick(BKS.slice(0, 3))];
    K.seq(g, plan, (gen, next) => { st.busy = false; F.clear(); task(gen(), next); },
      () => g.finish({say:'<code>break</code> — стоп-кран: цикл заканчивается совсем. <code>continue</code> — пропустить этот шаг и перейти к следующему.'}));
  }
  function task(T, done){
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(T.code), items = h('div', {class:'items'}), sq = h('span', {class:'sq'}, 'проверка'), scan = h('div', {class:'scan'}, sq, h('i'));
    const belt = h('div', {class:'belt'}, items), bin = h('div', {class:'bin', html:'🗑 <b>continue</b>'}), stop = h('div', {class:'stopb', html:'<span class="lt"></span> <b>break</b>'});
    const boxes = T.xs.map(x => h('span', {class:'bx'}, String(x)));
    items.append(...boxes);
    const plant = h('div', {class:'plant'}, scan, belt, h('div', {class:'bins'}, bin, stop));
    const con = h('div', {class:'outbox'}), accEl = T.acc ? h('span', {html:`${T.acc} = <b>0</b>`}) : null;
    F.scene.append(h('div', {class:'bkw'}, pre, plant), ...(accEl ? [h('div', {class:'acc'}, accEl)] : []), con);
    const aim = b => { scan.style.left = (b.offsetLeft + b.offsetWidth / 2 + belt.offsetLeft) + 'px'; };
    requestAnimationFrame(() => aim(boxes[0]));
    const loopLn = T.code.split('\n').findIndex(l => /^for /.test(l));
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      belt.classList.add('run');
      for (let i = 0; i < T.ev.length; i++){
        const E = T.ev[i], b = boxes[i];
        if (i) boxes[i - 1].classList.remove('cur');
        aim(b); b.classList.add('cur'); markLn(pre, loopLn); await K.wait(300);
        if (E.acc && E.acc[0] < (E.chk[0] || [99])[0]){ markLn(pre, E.acc[0]); accEl.innerHTML = `${T.acc} = <b>${E.acc[1]}</b>`; K.pop(accEl, 1.12); await K.wait(240); }
        for (const [ln, txt, v] of E.chk){
          markLn(pre, ln); sq.className = 'sq'; sq.textContent = txt; await K.wait(240);
          sq.textContent = `${txt} → ${TF(v)}`; sq.classList.add(v ? 't' : 'f'); await K.wait(300);
          if (v) break;
        }
        if (E.skip){ markLn(pre, E.skip); await K.fly(b, bin, g.root, {scale:.4, duration:440}); b.classList.add('gone'); K.pop(bin, 1.1); await K.wait(150); continue; }
        if (E.stop){
          markLn(pre, E.stop); belt.classList.remove('run'); stop.classList.add('on'); K.pop(stop, 1.15); K.shake(b);
          boxes.slice(i + 1).forEach(x => x.classList.add('off')); await K.wait(700); break;
        }
        if (E.show != null){ markLn(pre, E.chk.length ? E.chk[E.chk.length - 1][0] + 2 : loopLn + 1); await K.fly(b, con, g.root, {scale:.5, duration:420}); await typeAdd(con, E.show + ' '); b.classList.add('done'); }
        if (E.acc && !(E.acc[0] < (E.chk[0] || [99])[0])){ markLn(pre, E.acc[0]); accEl.innerHTML = `${T.acc} = <b>${E.acc[1]}</b>`; K.pop(accEl, 1.12); b.classList.add('done'); await K.wait(320); }
      }
      belt.classList.remove('run');
      boxes.forEach(b => b.classList.remove('cur'));
      if (T.fin != null){ markLn(pre, T.fin); con.textContent = ''; await typeAdd(con, T.out); }
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, что делал стоп-кран.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Робот проверяет каждое число. <code>continue</code> — в корзину и дальше, <code>break</code> — остановить ленту.');
  }
  g.start();
}});


/* ===================== 5-12 Поезд-список ===================== */
K.css('kg-ls-css', `
.kg-ls .train{display:flex;align-items:flex-end;justify-content:center;gap:0;flex-wrap:nowrap;margin:6px auto 4px;padding:0 4px;min-height:96px}
.kg-ls .loco{font-size:40px;line-height:1;margin-right:4px;margin-bottom:16px;transform:scaleX(-1)}
.kg-ls .wg{position:relative;flex:0 0 auto;min-width:46px;height:40px;margin:20px 0 22px 8px;padding:0 6px;border-radius:9px;display:grid;place-items:center;background:#60a5fa;border:2px solid #2563eb;color:#0b1220;font:800 18px "JetBrains Mono",ui-monospace,monospace;cursor:pointer;transition:background .2s,border-color .2s,box-shadow .2s}
.kg-ls .wg::before{content:"";position:absolute;left:-10px;top:50%;width:10px;height:4px;background:#64748b}
.kg-ls .wg::after{content:"";position:absolute;bottom:-9px;left:5px;right:5px;height:12px;background:radial-gradient(circle at 7px 6px,#1f2937 5px,transparent 6px),radial-gradient(circle at calc(100% - 7px) 6px,#1f2937 5px,transparent 6px)}
.kg-ls .wg .ix,.kg-ls .wg .nx{position:absolute;left:0;right:0;text-align:center;font:700 12px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);font-style:normal}
.kg-ls .wg .ix{top:-19px} .kg-ls .wg .nx{bottom:-27px;color:#a855f7}
.kg-ls .wg.hl{background:#fde047;border-color:#ca8a04;box-shadow:0 0 0 4px rgba(250,204,21,.35)}
.kg-ls .wg.ok{background:#86efac;border-color:#16a34a}
.kg-ls .wg.no{background:#fca5a5;border-color:#dc2626}
.kg-ls .wg.dim{opacity:.45}
.kg-ls .wg.new{background:#c4b5fd;border-color:#7c3aed}
.kg-ls .wg:hover{border-color:#1e3a8a}
.kg-ls .legend{text-align:center;font-size:13px;color:var(--mut)} .kg-ls .legend b{color:#a855f7}
.kg-ls .acc{display:flex;justify-content:center;margin-top:6px}
.kg-ls .acc span{padding:4px 12px;border-radius:10px;border:2px solid var(--line);font:700 15px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:var(--card)}
@container (max-width:520px){ .kg-ls .wg{min-width:36px;height:36px;font-size:15px;margin-left:6px;padding:0 4px} .kg-ls .wg::before{left:-7px;width:7px} .kg-ls .loco{font-size:30px} }
`);
const lsRand = (n, lo = 1, hi = 9) => Array.from({length:n}, () => K.rint(lo, hi));
const LOPS = [
  a => { const v = K.rint(1, 9); return {t:`a.append(${v})`, f:x => [...x, v], bad:x => [v, ...x]}; },
  a => { const i = K.rint(0, a.length - 1), v = K.rint(10, 20); return {t:`a.insert(${i}, ${v})`, f:x => [...x.slice(0, i), v, ...x.slice(i)], bad:x => [...x.slice(0, i + 1), v, ...x.slice(i + 1)]}; },
  a => ({t:'a.pop()', f:x => x.slice(0, -1), bad:x => x.slice(1)}),
  a => ({t:'a.pop(0)', f:x => x.slice(1), bad:x => x.slice(0, -1)}),
  a => { const v = K.pick(a); return {t:`a.remove(${v})`, f:x => { const i = x.indexOf(v); return i < 0 ? null : [...x.slice(0, i), ...x.slice(i + 1)]; }, bad:x => v < x.length ? [...x.slice(0, v), ...x.slice(v + 1)] : x.filter(y => y !== v)}; },
  a => { const i = K.rint(0, a.length - 2), v = K.rint(10, 20); return {t:`a[${i}] = ${v}`, f:x => x.map((y, k) => k === i ? v : y), bad:x => x.map((y, k) => k === i + 1 ? v : y)}; },
  a => ({t:'a.sort()', f:x => [...x].sort((p, q) => p - q), bad:x => [...x].sort((p, q) => q - p)}),
  a => ({t:'a.reverse()', f:x => [...x].reverse(), bad:x => [...x].sort((p, q) => p - q)}),
];
function lsOps(){
  for (;;){
    const a0 = lsRand(K.rint(4, 5)), n = K.rint(2, 3), ops = [], states = [a0];
    let ok = true;
    for (let k = 0; k < n; k++){
      const cur = states[states.length - 1], op = K.pick(LOPS)(cur);
      if (ops.some(o => o.t === op.t)){ ok = false; break; }
      const nx = op.f(cur); if (!nx || nx.length < 2){ ok = false; break; }
      ops.push(op); states.push(nx);
    }
    if (!ok) continue;
    const right = pyRepr(states[n]);
    const alts = ops.map((_, j) => { let s = a0; ops.forEach((o, k) => { s = s && (k === j ? o.bad(s) : o.f(s)); }); return s ? pyRepr(s) : null; }).filter(Boolean);
    const opts = fill4(right, alts, () => pyRepr(shuffle(states[n])));
    if (opts.length < 4) continue;
    return {a0, ops, states, code:`a = ${pyRepr(a0)}\n${ops.map(o => o.t).join('\n')}\nprint(a)`, out:right, opts};
  }
}
function lsTap(){
  const a = lsRand(K.rint(5, 6), 1, 20), n = a.length;
  const kind = K.pick(['pos', 'neg', 'neg', 'len']);
  const i = kind === 'pos' ? K.rint(1, n - 1) : kind === 'neg' ? -K.rint(1, n - 1) : K.rint(1, 2);
  const expr = kind === 'len' ? `a[len(a) - ${i}]` : `a[${i}]`, idx = kind === 'len' ? n - i : i < 0 ? n + i : i;
  return {a, expr, idx, code:`a = ${pyRepr(a)}\nprint(${expr})`, out:String(a[idx])};
}
const LFUNC = [
  a => ['len(a)', a.length, [a.length - 1, a.length + 1, a[a.length - 1]]],
  a => { const s = a.reduce((p, q) => p + q, 0); return ['sum(a)', s, [s - a[0], a.length, Math.max(...a)]]; },
  a => { const d = Math.max(...a) - Math.min(...a); return ['max(a) - min(a)', d, [Math.max(...a), Math.min(...a), d + 1]]; },
  a => { const x = K.pick(a), i = a.indexOf(x); return [`a.index(${x})`, i, [i + 1, x, a.lastIndexOf(x) === i ? i - 1 : a.lastIndexOf(x)]]; },
  a => { const x = K.pick(a), c = a.filter(y => y === x).length; return [`a.count(${x})`, c, [c + 1, a.indexOf(x), x]]; },
  a => { const x = K.rint(1, 9), v = a.includes(x); return [`${x} in a`, v ? 'True' : 'False', [v ? 'False' : 'True', 'None', a.indexOf(x)]]; },
  a => { const v = a[1] + a[a.length - 1]; return ['a[1] + a[-1]', v, [a[0] + a[a.length - 1], a[1] + a[a.length - 2], v + 1]]; },
  a => { const s = a.slice(1, 3); return ['a[1:3]', pyRepr(s), [pyRepr(a.slice(1, 4)), pyRepr(a.slice(0, 3)), pyRepr(a.slice(2, 4))]]; },
];
function lsFunc(){
  const a = lsRand(K.rint(5, 6)), [expr, r, near] = K.pick(LFUNC)(a);
  return {a, expr, code:`a = ${pyRepr(a)}\nprint(${expr})`, out:String(r), opts:fill4(r, near, () => K.rint(0, 20))};
}
const LLOOP = [
  a => { let s = 0; const hit = a.map(x => x % 2 === 0); a.forEach(x => { if (x % 2 === 0) s += x; }); return {code:`s = 0\nfor x in a:\n    if x % 2 == 0:\n        s += x\nprint(s)`, hit, acc:'s', vals:a.map((x, i) => a.slice(0, i + 1).filter(y => y % 2 === 0).reduce((p, q) => p + q, 0)), out:s, near:[a.reduce((p, q) => p + q, 0) - s, hit.filter(Boolean).length, s + 2], why:'Складываются только чётные числа.'}; },
  a => { const t = K.rint(3, 7), hit = a.map(x => x > t), k = hit.filter(Boolean).length; return {code:`k = 0\nfor x in a:\n    if x > ${t}:\n        k += 1\nprint(k)`, hit, acc:'k', vals:a.map((x, i) => a.slice(0, i + 1).filter(y => y > t).length), out:k, near:[a.length - k, k + 1, a.filter(x => x >= t).length], why:`Считаются числа больше ${t}.`}; },
  a => { let m = a[0]; const vals = a.map(x => (m = Math.max(m, x))); return {code:`m = a[0]\nfor x in a:\n    if x > m:\n        m = x\nprint(m)`, hit:a.map((x, i) => x === vals[i] && (i === 0 || x > vals[i - 1])), acc:'m', vals, out:m, near:[Math.min(...a), a[a.length - 1], a[0]], why:'Классический поиск максимума: m запоминает самое большое число.'}; },
  a => { let im = 0; const vals = a.map((x, i) => { if (x < a[im]) im = i; return im; }); return {code:`im = 0\nfor i in range(len(a)):\n    if a[i] < a[im]:\n        im = i\nprint(im)`, hit:a.map((x, i) => vals[i] === i && i > 0 && (i === 0 || vals[i - 1] !== i)), acc:'im', vals, out:im, near:[Math.min(...a), im + 1, a.indexOf(Math.max(...a))], why:'Ищется индекс (номер) самого маленького числа, а не само число.'}; },
  a => { const hit = a.map((x, i) => i > 0 && x > a[i - 1]), k = hit.filter(Boolean).length; return {code:`k = 0\nfor i in range(1, len(a)):\n    if a[i] > a[i - 1]:\n        k += 1\nprint(k)`, hit, acc:'k', vals:a.map((x, i) => hit.slice(0, i + 1).filter(Boolean).length), out:k, near:[a.length - 1 - k, k + 1, a.length], why:'Считаются места, где число больше соседа слева.'}; },
];
function lsLoop(){
  for (;;){
    const a = lsRand(K.rint(5, 6)), L = K.pick(LLOOP)(a);
    if (L.acc === 'im' && a.filter(x => x === Math.min(...a)).length > 1) continue;
    return {a, ...L, code:`a = ${pyRepr(a)}\n${L.code}`, out:String(L.out), opts:fill4(L.out, L.near, () => K.rint(0, 25))};
  }
}
PYT.lists = [lsOps, lsTap, lsFunc, lsLoop];

ENT.game('lists', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-ls', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['tap', 'ops', 'func', 'tap', 'loop', 'ops', 'func', 'loop'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({tap, ops, func, loop})[kind](next); },
      () => g.finish({say:'Индексы списка начинаются с 0, отрицательные считают с конца: <code>a[-1]</code> — последний. <code>append</code> — в конец, <code>insert(i, x)</code> — на место i, <code>pop()</code> — убрать последний, <code>remove(x)</code> — убрать значение x.'}));
  }
  function train(a){
    const t = h('div', {class:'train'}, h('span', {class:'loco', 'aria-hidden':'true'}, '🚂'));
    const wg = a.map(v => h('div', {class:'wg'}, h('i', {class:'ix'}), h('b', {}, String(v)), h('i', {class:'nx'})));
    t.append(...wg);
    const relabel = () => { const ws = [...t.querySelectorAll('.wg')]; ws.forEach((w, i) => { w.querySelector('.ix').textContent = i; w.querySelector('.nx').textContent = i - ws.length; }); };
    relabel();
    return {t, relabel, wagons:() => [...t.querySelectorAll('.wg')]};
  }
  async function flip(T, mutate){
    const before = new Map(T.wagons().map(w => [w, w.getBoundingClientRect()]));
    mutate(); T.relabel();
    await Promise.all(T.wagons().map(w => { const a = before.get(w); if (!a) return null; const b = w.getBoundingClientRect(), dx = a.left - b.left; return dx ? K.anim(w, [{transform:`translateX(${dx}px)`}, {transform:'none'}], {duration:420, easing:'cubic-bezier(.3,1.2,.6,1)'}) : null; }));
  }
  const newWagon = v => h('div', {class:'wg new'}, h('i', {class:'ix'}), h('b', {}, String(v)), h('i', {class:'nx'}));
  async function doOp(T, op, cur, nxt){
    const ws = T.wagons(), m = /^a\.(\w+)\((.*)\)$/.exec(op.t), set = /^a\[(\d+)\] = (\d+)$/.exec(op.t);
    if (set){ const w = ws[+set[1]]; w.classList.add('hl'); await K.anim(w, [{transform:'rotateX(0)'}, {transform:'rotateX(90deg)'}], 180); w.querySelector('b').textContent = set[2]; await K.anim(w, [{transform:'rotateX(90deg)'}, {transform:'rotateX(0)'}], 180); w.classList.remove('hl'); return; }
    const [, fn, arg] = m;
    if (fn === 'append'){ const w = newWagon(arg); T.t.append(w); T.relabel(); await K.anim(w, [{transform:'translateX(80px)', opacity:0}, {transform:'none', opacity:1}], {duration:450, easing:'cubic-bezier(.3,1.2,.6,1)'}); }
    else if (fn === 'insert'){ const [i, v] = arg.split(', ').map(Number), w = newWagon(v); await flip(T, () => { const ref = T.wagons()[i]; ref ? ref.before(w) : T.t.append(w); }); await K.anim(w, [{transform:'translateY(-50px)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.4,.6,1)'}); }
    else if (fn === 'pop' || fn === 'remove'){
      const i = fn === 'pop' ? (arg === '' ? ws.length - 1 : +arg) : cur.indexOf(+arg), w = ws[i];
      w.classList.add('no'); await K.anim(w, [{transform:'none', opacity:1}, {transform:i === ws.length - 1 ? 'translateX(70px)' : 'translateY(-50px)', opacity:0}], {duration:450, fill:'forwards'});
      await flip(T, () => w.remove());
    } else if (fn === 'sort' || fn === 'reverse'){
      const order = nxt.slice(), pool = ws.slice(), sorted = [];
      order.forEach(v => { const k = pool.findIndex(w => +w.querySelector('b').textContent === v); sorted.push(pool.splice(k, 1)[0]); });
      await flip(T, () => sorted.forEach(w => T.t.append(w)));
    }
  }
  function tap(done){
    const T0 = lsTap(), T = train(T0.a);
    F.ask.innerHTML = `Нажмите на вагон <code>${T0.expr}</code>`;
    F.scene.append(h('div', {class:'xn', html:`<code>a = ${esc(pyRepr(T0.a))}</code>`}), T.t, h('div', {class:'legend', html:'сверху — индексы, снизу — <b>отрицательные индексы</b>'}));
    T.t.querySelectorAll('.ix,.nx').forEach(x => { x.style.visibility = 'hidden'; });
    T.wagons().forEach((w, i) => {
      K.tt(w, i === T0.idx);
      w.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = i === T0.idx;
        w.classList.add(ok ? 'ok' : 'no'); if (!ok) K.shake(w);
        T.t.querySelectorAll('.ix,.nx').forEach(x => { x.style.visibility = ''; K.appear(x); });
        const r = T.wagons()[T0.idx]; r.classList.add('ok'); K.pop(r, 1.15);
        F.note.innerHTML = `<code>${T0.expr}</code> = ${T0.out}: ` + (/-/.test(T0.expr) && !/len/.test(T0.expr) ? `отрицательный индекс считает с конца, <code>a[-1]</code> — последний.` : /len/.test(T0.expr) ? `len(a) = ${T0.a.length}, значит это <code>a[${T0.idx}]</code>.` : 'индексы начинаются с 0.');
        K.after(g, st, ok, 'Верно!', `Это вагон с индексом ${T0.idx}.`, done, 1900);
      });
    });
    g.say('Нумерация вагонов начинается с <b>0</b>, а отрицательные индексы считают с конца.');
  }
  function ops(done){
    const T0 = lsOps(), T = train(T0.a0), pre = pyCode(T0.code), con = h('div', {class:'outbox'});
    F.ask.textContent = 'Каким станет список?';
    F.scene.append(pre, T.t, con);
    const box = K.choose(g, st, T0.opts, T0.out, async ok => {
      markLn(pre, 0); await K.wait(300);
      for (let k = 0; k < T0.ops.length; k++){ markLn(pre, k + 1); await K.wait(250); await doOp(T, T0.ops[k], T0.states[k], T0.states[k + 1]); await K.wait(300); }
      markLn(pre, T0.ops.length + 1); await typeAdd(con, T0.out); markLn(pre, -1);
      F.note.innerHTML = T0.ops.map(o => `<code>${esc(o.t)}</code>`).join(' → ') + ` → <code>${esc(T0.out)}</code>`;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, как менялся поезд.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono', 'k2');
    F.area.append(box);
    g.say('<code>append</code> — в конец, <code>insert(i, x)</code> — на место i, <code>pop()</code> — последний, <code>pop(0)</code> — первый, <code>remove(x)</code> — по значению.');
  }
  function func(done){
    const T0 = lsFunc(), T = train(T0.a), pre = pyCode(T0.code), con = h('div', {class:'outbox'});
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(pre, T.t, con);
    const box = K.choose(g, st, T0.opts, T0.out, async ok => {
      markLn(pre, 1);
      const ws = T.wagons(), e = T0.expr; let m;
      const light = async list => { for (const i of list){ ws[i].classList.add('hl'); K.pop(ws[i], 1.12); await K.wait(220); } };
      if ((m = /^a\.(index|count)\((\d+)\)$/.exec(e)) || (m = /^(\d+) in a$/.exec(e))){ const x = +(m[2] || m[1]); await light(T0.a.map((v, i) => v === x ? i : -1).filter(i => i >= 0)); }
      else if (e === 'a[1] + a[-1]') await light([1, ws.length - 1]);
      else if (e === 'a[1:3]') await light([1, 2]);
      else if (/max/.test(e)) await light([T0.a.indexOf(Math.max(...T0.a)), T0.a.indexOf(Math.min(...T0.a))]);
      else await light(ws.map((_, i) => i));
      await typeAdd(con, T0.out); markLn(pre, -1);
      F.note.innerHTML = {'len(a)':'len — количество элементов.', 'sum(a)':'sum — сумма всех элементов.', 'a[1:3]':'Срез берёт индексы 1 и 2 — правая граница не входит.'}[e] || (/index/.test(e) ? 'index возвращает индекс первого такого элемента (с нуля).' : /count/.test(e) ? 'count считает, сколько раз элемент встречается.' : / in a/.test(e) ? 'in проверяет, есть ли элемент в списке.' : /max/.test(e) ? 'Наибольшее минус наименьшее.' : 'a[-1] — последний элемент.');
      K.after(g, st, ok, 'Верно!', 'Посмотрите на подсвеченные вагоны.', done, 2100);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Встроенные функции и методы списка: len, sum, max, min, index, count.');
  }
  function loop(done){
    const T0 = lsLoop(), T = train(T0.a), pre = pyCode(T0.code), con = h('div', {class:'outbox'}), acc = h('span', {html:`${T0.acc} = <b>?</b>`});
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(pre, T.t, h('div', {class:'acc'}, acc), con);
    const box = K.choose(g, st, T0.opts, T0.out, async ok => {
      const ws = T.wagons(), lines = T0.code.split('\n'), forLn = lines.findIndex(l => /^for /.test(l)), first = T0.acc === 'k' && /range\(1/.test(T0.code) ? 1 : 0;
      markLn(pre, forLn - 1); acc.innerHTML = `${T0.acc} = <b>${T0.acc === 'm' ? T0.a[0] : 0}</b>`; await K.wait(350);
      for (let i = first; i < ws.length; i++){
        markLn(pre, forLn); ws.forEach(w => w.classList.remove('hl')); ws[i].classList.add('hl'); await K.wait(260);
        markLn(pre, forLn + 1); await K.wait(220);
        if (T0.hit[i]){ markLn(pre, forLn + 2); ws[i].classList.add('ok'); acc.innerHTML = `${T0.acc} = <b>${T0.vals[i]}</b>`; K.pop(acc, 1.15); await K.wait(300); }
      }
      ws.forEach(w => w.classList.remove('hl'));
      markLn(pre, lines.length - 1); await typeAdd(con, T0.out); markLn(pre, -1);
      F.note.innerHTML = T0.why;
      K.after(g, st, ok, 'Верно!', 'Зелёные вагоны — где условие было True.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Контролёр идёт по вагонам слева направо и проверяет каждый.');
  }
  g.start();
}});

/* ===================== 5-13 Кинотеатр матриц ===================== */
K.css('kg-mx-css', `
.kg-mx .mxw{display:flex;gap:18px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-mx .mxw pre.pc{flex:0 1 300px;margin:0}
.kg-mx .hall{display:inline-grid;gap:6px;padding:10px 12px 12px;border-radius:16px;background:#1e1b4b;position:relative}
.kg-mx .scr{grid-column:1/-1;height:10px;margin:0 6px 8px;border-radius:0 0 50% 50%/0 0 100% 100%;background:linear-gradient(#e0e7ff,#a5b4fc);box-shadow:0 6px 18px rgba(165,180,252,.6)}
.kg-mx .lb{display:grid;place-items:center;font:700 12px "JetBrains Mono",ui-monospace,monospace;color:#a5b4fc;width:22px;height:22px}
.kg-mx .seat{width:44px;height:40px;border:0;padding:0;border-radius:12px 12px 6px 6px;background:#7c3aed;color:#fff;font:800 16px "JetBrains Mono",ui-monospace,monospace;cursor:pointer;position:relative;box-shadow:inset 0 -6px 0 rgba(0,0,0,.25);transition:background .2s,transform .2s,box-shadow .2s}
.kg-mx .seat:hover{transform:translateY(-2px)}
.kg-mx .seat.sel{background:#f59e0b;transform:translateY(-3px)}
.kg-mx .seat.lit{background:#facc15;color:#1f2937;box-shadow:0 0 14px #facc15,inset 0 -6px 0 rgba(0,0,0,.2)}
.kg-mx .seat.ok{background:#22c55e;color:#052e16}
.kg-mx .seat.no{background:#ef4444}
.kg-mx .seat.miss{background:#7c3aed;outline:3px dashed #facc15;outline-offset:2px}
.kg-mx .seat.cross{background:#a78bfa}
.kg-mx .acc{display:flex;justify-content:center;margin-top:8px}
.kg-mx .acc span{padding:4px 12px;border-radius:10px;border:2px solid var(--line);font:700 15px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:var(--card)}
.kg-mx .chk{display:flex;justify-content:center;margin-top:10px}
@container (max-width:520px){ .kg-mx .seat{width:38px;height:36px;font-size:14px} .kg-mx .hall{gap:5px;padding:8px} }
`);
const mxRand = (n, m) => Array.from({length:n}, () => Array.from({length:m}, () => K.rint(1, 9)));
const mxLit = a => 'a = [' + a.map((r, i) => (i ? '     ' : '') + pyRepr(r)).join(',\n') + ']';
function mxSeat(){
  const n = K.rint(3, 4), m = K.rint(3, 4), a = mxRand(n, m), i = K.rint(0, n - 1), j = K.rint(0, m - 1);
  const neg = Math.random() < .25, ei = neg ? i - n : i, ej = j;
  return {a, i, j, expr:`a[${ei}][${ej}]`, code:`${mxLit(a)}\nprint(a[${ei}][${ej}])`, out:String(a[i][j])};
}
const MZ = [
  {t:'главную диагональ', f:(i, j) => i === j, sq:true, why:'Главная диагональ — где номер строки равен номеру столбца: <code>i == j</code>.'},
  {t:'побочную диагональ', f:(i, j, n) => i + j === n - 1, sq:true, why:'Побочная диагональ — где <code>i + j == n - 1</code>.'},
  {t:'элементы выше главной диагонали', f:(i, j) => j > i, sq:true, why:'Выше главной диагонали — где <code>j > i</code>.'},
  {t:'элементы ниже главной диагонали', f:(i, j) => i > j, sq:true, why:'Ниже главной диагонали — где <code>i > j</code>.'},
  {t:null, row:true, why:'<code>a[i]</code> — это целая строка (ряд) с индексом i.'},
  {t:null, col:true, why:'Столбец j — это <code>a[0][j]</code>, <code>a[1][j]</code>, … — j-й элемент в каждой строке.'},
];
function mxZone(){
  const Z = K.pick(MZ), n = K.rint(3, 4), m = Z.sq ? n : K.rint(3, 4), a = mxRand(n, m);
  if (Z.row){ const r = K.rint(0, n - 1); return {a, n, m, title:`строку <code>a[${r}]</code>`, f:(i) => i === r, why:Z.why, code:`${mxLit(a)}\nprint(a[${r}])`, out:pyRepr(a[r])}; }
  if (Z.col){ const c = K.rint(0, m - 1); return {a, n, m, title:`столбец с индексом ${c}`, f:(i, j) => j === c, why:Z.why, code:`${mxLit(a)}\nprint([row[${c}] for row in a])`, out:pyRepr(a.map(r => r[c]))}; }
  const cells = []; a.forEach((r, i) => r.forEach((x, j) => { if (Z.f(i, j, n)) cells.push(x); }));
  return {a, n, m, title:Z.t, f:(i, j) => Z.f(i, j, n), why:Z.why, code:`${mxLit(a)}\nn = ${n}\nprint([a[i][j] for i in range(n) for j in range(n) if ${Z.t === 'главную диагональ' ? 'i == j' : Z.t === 'побочную диагональ' ? 'i + j == n - 1' : /выше/.test(Z.t) ? 'j > i' : 'i > j'}])`, out:pyRepr(cells)};
}
const MC = [
  (a, n, m) => { const r = n === m ? K.rint(0, 1) : 0; if (n !== m) return null; const cells = span(0, n).map(i => [i, r ? n - 1 - i : i]), s = cells.reduce((p, [i, j]) => p + a[i][j], 0);
    return {code:`s = 0\nfor i in range(${n}):\n    s += a[i][${r ? `${n - 1} - i` : 'i'}]\nprint(s)`, cells, out:s, near:[cells.reduce((p, [i]) => p + a[i][r ? i : n - 1 - i], 0), s + a[0][0], a.flat().reduce((p, q) => p + q, 0)], acc:'s', why:r ? 'Побочная диагональ: a[0][n−1], a[1][n−2], …' : 'Главная диагональ: a[0][0], a[1][1], a[2][2], …'}; },
  (a, n, m) => { const r = K.rint(0, n - 1), s = a[r].reduce((p, q) => p + q, 0); return {code:`print(sum(a[${r}]))`, cells:span(0, m).map(j => [r, j]), out:s, near:[a.map(x => x[r] ?? 0).reduce((p, q) => p + q, 0), r + 1 < n ? a[r + 1].reduce((p, q) => p + q, 0) : s + 1, s - a[r][0]], acc:null, why:`<code>a[${r}]</code> — строка с индексом ${r}, sum складывает её элементы.`}; },
  (a, n, m) => { const c = K.rint(0, m - 1), cells = span(0, n).map(i => [i, c]), s = cells.reduce((p, [i, j]) => p + a[i][j], 0); return {code:`s = 0\nfor i in range(${n}):\n    s += a[i][${c}]\nprint(s)`, cells, out:s, near:[a[Math.min(c, n - 1)].reduce((p, q) => p + q, 0), c + 1 < m ? cells.reduce((p, [i]) => p + a[i][c + 1], 0) : s + 2, s + 1], acc:'s', why:`Перебираются строки i, а столбец всё время ${c}.`}; },
  (a, n, m) => { const t = K.rint(4, 7), cells = []; a.forEach((r, i) => r.forEach((x, j) => { if (x > t) cells.push([i, j]); })); const k = cells.length;
    return {code:`k = 0\nfor row in a:\n    for x in row:\n        if x > ${t}:\n            k += 1\nprint(k)`, cells, all:true, out:k, near:[n * m - k, k + 1, a.flat().filter(x => x >= t).length], acc:'k', why:`Два цикла проходят все ${n * m} мест; считаются числа больше ${t}.`}; },
  (a, n, m) => { const i = K.rint(0, Math.min(n, m) - 1), j = K.rint(0, Math.min(n, m) - 1), v = a[i][j] + a[j][i]; return {code:`print(a[${i}][${j}] + a[${j}][${i}])`, cells:[[i, j], [j, i]], out:v, near:[2 * a[i][j], a[i][j] * a[j][i] === v ? v + 1 : a[i][j] * a[j][i], v + 1], acc:null, why:'Сначала индекс строки, потом столбца: a[строка][столбец].'}; },
  (a, n, m) => ({code:'print(len(a), len(a[0]))', cells:[], out:`${n} ${m}`, near:[`${m} ${n}`, `${n * m} ${m}`, `${n} ${n * m}`], acc:null, why:`len(a) — число строк (${n}), len(a[0]) — длина строки, то есть число столбцов (${m}).`}),
];
function mxCalc(){
  for (;;){
    const n = K.rint(3, 4), m = K.pick([n, n, K.rint(3, 4)]), a = mxRand(n, m), C = K.pick(MC)(a, n, m);
    if (!C) continue;
    return {a, n, m, ...C, code:`${mxLit(a)}\n${C.code}`, out:String(C.out), opts:fill4(C.out, C.near, () => K.rint(5, 40))};
  }
}
PYT.matrix = [mxSeat, function mxZonePy(){ const T = mxZone(); return {code:T.code, out:T.out}; }, mxCalc];

ENT.game('matrix', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-mx', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['seat', 'zone', 'calc', 'seat', 'zone', 'calc', 'zone', 'calc'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({seat, zone, calc})[kind](next); },
      () => g.finish({say:'Матрица — список строк. <code>a[i][j]</code>: сначала номер строки (ряда), потом столбца (места). Главная диагональ — <code>i == j</code>, побочная — <code>i + j == n − 1</code>.'}));
  }
  function hall(a, labels = true){
    const n = a.length, m = a[0].length, el = h('div', {class:'hall', style:`grid-template-columns:${labels ? '22px ' : ''}repeat(${m}, auto)`});
    el.append(h('div', {class:'scr', title:'Экран'}));
    if (labels){ el.append(h('span', {class:'lb'})); for (let j = 0; j < m; j++) el.append(h('span', {class:'lb'}, String(j))); }
    const seats = a.map((r, i) => { if (labels) el.append(h('span', {class:'lb'}, String(i))); return r.map(x => { const s = h('button', {class:'seat', type:'button'}, String(x)); el.append(s); return s; }); });
    return {el, seats};
  }
  async function sweep(H, cells, ms = 230){ for (const [i, j] of cells){ const s = H.seats[i][j]; s.classList.add('lit'); K.pop(s, 1.15); await K.wait(ms); } }
  function seat(done){
    const T = mxSeat(), H = hall(T.a);
    F.ask.innerHTML = `Нажмите на элемент <code>${T.expr}</code>`;
    F.scene.append(h('div', {class:'mxw'}, H.el));
    H.seats.forEach((r, i) => r.forEach((s, j) => {
      K.tt(s, i === T.i && j === T.j);
      s.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = i === T.i && j === T.j;
        s.classList.add(ok ? 'ok' : 'no'); if (!ok) K.shake(s);
        for (const x of H.seats[T.i]) { x.classList.add('cross'); await K.wait(70); }
        for (const r2 of H.seats) { r2[T.j].classList.add('cross'); await K.wait(70); }
        const r = H.seats[T.i][T.j]; r.classList.remove('cross'); r.classList.add('ok'); K.pop(r, 1.2);
        F.note.innerHTML = `<code>${T.expr}</code> — ряд ${T.i}${T.expr.includes('-') ? ` (отрицательный индекс считает с конца)` : ''}, место ${T.j}: число <b>${T.out}</b>.`;
        K.after(g, st, ok, 'Верно!', `Это ряд ${T.i}, место ${T.j}.`, done, 2000);
      });
    }));
    g.say('Первый индекс — номер ряда (строки), второй — номер места (столбца). Счёт с нуля.');
  }
  function zone(done){
    const T = mxZone(), H = hall(T.a);
    F.ask.innerHTML = `Отметьте ${T.title} и нажмите «Проверить»`;
    const go = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    F.scene.append(h('div', {class:'mxw'}, H.el), h('div', {class:'chk'}, go));
    const sel = new Set(), key = (i, j) => i * 10 + j;
    H.seats.forEach((r, i) => r.forEach((s, j) => {
      K.tt(s, !!T.f(i, j));
      s.addEventListener('click', () => { if (st.busy) return; g.clock(); const k = key(i, j); sel.has(k) ? sel.delete(k) : sel.add(k); s.classList.toggle('sel', sel.has(k)); });
    }));
    go.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock(); go.disabled = true;
      let ok = true;
      for (const [i, r] of H.seats.entries()) for (const [j, s] of r.entries()){
        const need = !!T.f(i, j), got = sel.has(key(i, j));
        s.classList.remove('sel');
        if (need){ s.classList.add(got ? 'ok' : 'miss'); if (!got) ok = false; K.pop(s, 1.12); await K.wait(90); }
        else if (got){ s.classList.add('no'); ok = false; K.shake(s); }
      }
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Пунктиром — пропущенные места, красным — лишние.', done, 2000);
    });
    g.say('Нажимайте на места, чтобы отметить их. Слева — номер ряда i, сверху — номер места j.');
  }
  function calc(done){
    const T = mxCalc(), H = hall(T.a), pre = pyCode(T.code), con = h('div', {class:'outbox'}), acc = T.acc ? h('span', {html:`${T.acc} = <b>0</b>`}) : null;
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(h('div', {class:'mxw'}, pre, H.el), ...(acc ? [h('div', {class:'acc'}, acc)] : []), con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      const lines = T.code.split('\n'), body = lines.length > T.n + 1 ? lines.length - 2 : lines.length - 1;
      markLn(pre, body);
      if (T.all){
        let k = 0;
        for (const [i, r] of H.seats.entries()) for (const [j, s] of r.entries()){
          s.classList.add('lit'); await K.wait(110);
          if (T.cells.some(([a, b]) => a === i && b === j)){ s.classList.remove('lit'); s.classList.add('ok'); k++; acc.innerHTML = `k = <b>${k}</b>`; K.pop(acc, 1.1); }
          else s.classList.remove('lit');
        }
      } else {
        let s = 0;
        for (const [i, j] of T.cells){ const x = H.seats[i][j]; x.classList.add('lit'); K.pop(x, 1.15); s += T.a[i][j]; if (acc){ acc.innerHTML = `${T.acc} = <b>${s}</b>`; K.pop(acc, 1.1); } await K.wait(330); }
      }
      markLn(pre, lines.length - 1); await typeAdd(con, T.out); markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите на подсвеченные места.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Подсвеченные места — элементы, которые берёт программа.');
  }
  g.start();
}});

/* ===================== 5-15 Телепорт вызова (процедуры) ===================== */
K.css('kg-pr-css', `
.kg-pr .prw{display:flex;gap:16px;justify-content:center;align-items:stretch;flex-wrap:wrap}
.kg-pr .prw pre.pc{flex:0 1 330px;margin:0}
.kg-pr .stk{flex:0 0 160px;display:flex;flex-direction:column-reverse;justify-content:flex-start;gap:6px;padding:8px;border-radius:14px;border:2px dashed var(--line);min-height:120px}
.kg-pr .stk .cap{order:99;font-size:12px;color:var(--mut);text-align:center;margin-bottom:auto}
.kg-pr .fr{padding:6px 10px;border-radius:10px;font:700 13.5px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:var(--acc2);border:2px solid var(--acc);text-align:center;overflow-wrap:anywhere}
.kg-pr .fr.main{background:var(--card);border-color:var(--line);color:var(--mut)}
.kg-py pre.pc .ln.call{background:rgba(168,85,247,.35);box-shadow:inset 3px 0 0 #a855f7}
.kg-py pre.pc .ln.err{background:rgba(239,68,68,.35);box-shadow:inset 3px 0 0 #ef4444}
.kg-pr .spark{display:inline-block;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#f0abfc,#a855f7);box-shadow:0 0 12px #a855f7;vertical-align:middle;margin-right:4px}
@container (max-width:520px){ .kg-pr .stk{flex:1 1 100%;min-height:0} }
`);
const PRW = [['Привет', 'Как дела?', 'Начало', 'Конец'], ['Тук-тук', 'Кто там?', 'Старт', 'Финиш'], ['Раз', 'Два', 'Ура', 'Пока']];
const PRN = ['Аня', 'Ерлан', 'Дана', 'Тимур', 'Алия'];
function prOrder(){
  const W = K.pick(PRW), out = [W[2], W[0], W[1], W[3]].join('\n');
  return {code:`def hello():\n    print("${W[0]}")\n    print("${W[1]}")\n\nprint("${W[2]}")\nhello()\nprint("${W[3]}")`,
    trace:[{ln:0}, {ln:4, out:W[2]}, {ln:5, call:'hello()'}, {ln:1, out:W[0]}, {ln:2, out:W[1]}, {ret:5}, {ln:6, out:W[3]}],
    out, opts:shuffle([out, [W[0], W[1], W[2], W[3]].join('\n'), [W[2], W[3]].join('\n'), [W[2], W[3], W[0], W[1]].join('\n')]),
    why:'Тело процедуры выполняется не там, где она описана (def), а там, где её <b>вызвали</b>.'};
}
function prStars(){
  const v = [K.rint(1, 4), K.rint(1, 4), K.rint(1, 4)], st = x => '*'.repeat(x), out = v.map(st).join('\n');
  return {code:`def line(n):\n    print("*" * n)\n\n${v.map(x => `line(${x})`).join('\n')}`,
    trace:[{ln:0}, ...v.flatMap((x, k) => [{ln:3 + k, call:`line(${x})`, args:`n = ${x}`}, {ln:1, out:st(x)}, {ret:3 + k}])],
    out, opts:fill4(out, [[...v].sort((a, b) => a - b).map(st).join('\n'), v.map(x => st(x + 1)).join('\n'), [...v].reverse().map(st).join('\n'), v.map(x => String(x)).join('\n')]),
    why:'Каждый вызов — отдельный запуск процедуры со своим значением параметра n.'};
}
function prGreet(){
  const N = K.pick(PRN), t = K.rint(2, 3), line = `Привет, ${N}`, out = Array(t).fill(line).join('\n');
  return {code:`def greet(name, times):\n    for i in range(times):\n        print("Привет,", name)\n\ngreet("${N}", ${t})`,
    trace:[{ln:0}, {ln:4, call:`greet("${N}", ${t})`, args:`name = "${N}"\ntimes = ${t}`}, ...span(0, t).flatMap(() => [{ln:1}, {ln:2, out:line}]), {ln:1}, {ret:4}],
    out, opts:fill4(out, [Array(t + 1).fill(line).join('\n'), line, Array(t).fill(`Привет,${N}`).join('\n'), Array(t).fill('Привет, name').join('\n')]),
    why:'Аргументы подставляются в параметры: name = "' + N + '", times = ' + t + '. print через запятую ставит пробел.'};
}
function prLocal(){
  const a = K.rint(1, 9), b = K.rint(10, 30), out = `${b}\n${a}`;
  return {code:`x = ${a}\ndef change():\n    x = ${b}\n    print(x)\n\nchange()\nprint(x)`,
    trace:[{ln:0}, {ln:1}, {ln:5, call:'change()', args:`x = ${b} (своя)`}, {ln:2}, {ln:3, out:String(b)}, {ret:5}, {ln:6, out:String(a)}],
    out, opts:shuffle([out, `${b}\n${b}`, `${a}\n${a}`, `${a}\n${b}`]),
    why:'Присваивание внутри процедуры создаёт <b>локальную</b> переменную x. Глобальная x не меняется.'};
}
function prNested(){
  const out = 'A\nB\nA2\nend';
  return {code:'def a():\n    print("A")\n    b()\n    print("A2")\n\ndef b():\n    print("B")\n\na()\nprint("end")',
    trace:[{ln:0}, {ln:5}, {ln:8, call:'a()'}, {ln:1, out:'A'}, {ln:2, call:'b()'}, {ln:6, out:'B'}, {ret:2}, {ln:3, out:'A2'}, {ret:8}, {ln:9, out:'end'}],
    out, opts:shuffle([out, 'A\nA2\nB\nend', 'B\nA\nA2\nend', 'A\nB\nend']),
    why:'Процедура a() вызывает b(): Python запоминает, где остановился (стек вызовов), и после b() продолжает a() со следующей строки.'};
}
function prSecret(){
  const W = K.pick(PRW), out = W[2];
  return {code:`def secret():\n    print("${W[0]}")\n\nprint("${W[2]}")`, trace:[{ln:0}, {ln:3, out:W[2]}],
    out, opts:shuffle([out, `${W[0]}\n${W[2]}`, `${W[2]}\n${W[0]}`, W[0]]), why:'Процедуру описали, но ни разу не вызвали — её тело не выполняется.'};
}
function prEarly(){
  const W = K.pick(PRW);
  return {code:`hello()\ndef hello():\n    print("${W[0]}")`, trace:[{ln:0, err:'NameError'}], out:'!!NameError', disp:'Ошибка NameError',
    opts:shuffle(['Ошибка NameError', W[0], 'Ничего не выведется', `${W[0]}\n${W[0]}`]), why:'Процедуру вызвали раньше, чем описали: в строке 1 Python ещё не знает имени hello — NameError.'};
}
const PRS = [prOrder, prStars, prGreet, prLocal, prNested, prSecret, prEarly];
PYT.proc = PRS.map(f => function(){ const T = f(); return {code:T.code, out:T.out, opts:T.disp ? null : T.opts}; });

ENT.game('proc', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-pr', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = [prOrder, prStars, prLocal, prGreet, prNested, ...K.sample([prSecret, prEarly, prStars, prLocal], 3)];
    K.seq(g, plan, (gen, next) => { st.busy = false; F.clear(); task(gen(), next); },
      () => g.finish({say:'<code>def</code> только описывает процедуру. Её тело выполняется при каждом <b>вызове</b>, а потом программа возвращается туда, откуда вызвали.'}));
  }
  function task(T, done){
    F.ask.textContent = T.disp ? 'Что произойдёт?' : 'Что выведет программа?';
    const pre = pyCode(T.code), stk = h('div', {class:'stk'}, h('div', {class:'fr main'}, 'программа'), h('div', {class:'cap'}, 'стек вызовов')), con = h('div', {class:'outbox'});
    F.scene.append(h('div', {class:'prw'}, pre, stk), con);
    const lines = T.code.split('\n'), right = T.disp || T.out;
    const box = K.choose(g, st, T.opts, right, async ok => {
      const frames = [];
      for (const s of T.trace){
        if (s.err){ markLn(pre, s.ln); pre.children[s.ln].classList.add('err'); K.shake(pre.children[s.ln]); await typeAdd(con, `${s.err}: name 'hello' is not defined`); await K.wait(400); break; }
        if (s.call){
          markLn(pre, s.ln); const ln = pre.children[s.ln]; ln.classList.add('call'); await K.wait(350);
          const name = s.call.split('(')[0], defLn = lines.findIndex(l => l.startsWith(`def ${name}(`));
          const dot = h('i', {class:'spark'}); ln.prepend(dot);
          await K.fly(dot, pre.children[defLn], g.root, {scale:1.6, duration:520, arc:10}); dot.remove(); ln.classList.remove('call');
          const fr = h('div', {class:'fr'}, s.call + (s.args ? '\n' : ''), s.args ? h('div', {class:'small muted', style:'white-space:pre-line;font-weight:600'}, s.args) : null);
          stk.append(fr); frames.push(fr); K.appear(fr);
          markLn(pre, defLn); await K.wait(300);
          continue;
        }
        if (s.ret != null){
          const fr = frames.pop(); if (fr){ await K.anim(fr, [{transform:'none', opacity:1}, {transform:'translateX(40px)', opacity:0}], {duration:300, fill:'forwards'}); fr.remove(); }
          markLn(pre, s.ret); await K.wait(250); continue;
        }
        markLn(pre, s.ln);
        if (s.out != null) await typeAdd(con, (con.textContent ? '\n' : '') + s.out);
        await K.wait(380);
      }
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Следите, куда телепортируется выполнение.', done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('При вызове выполнение «телепортируется» в процедуру, а после неё возвращается обратно.');
  }
  g.start();
}});

/* ===================== 5-16 Машина-функция ===================== */
K.css('kg-fn-css', `
.kg-fn .fnw{display:flex;gap:18px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-fn .fnw pre.pc{flex:0 1 300px;margin:0}
.kg-fn .mach{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:0;min-width:230px}
.kg-fn .inrow,.kg-fn .outrow{display:flex;gap:8px;justify-content:center;min-height:46px;align-items:center}
.kg-fn .funnel{width:90px;height:26px;background:linear-gradient(#94a3b8,#64748b);clip-path:polygon(0 0,100% 0,62% 100%,38% 100%)}
.kg-fn .box{position:relative;display:flex;align-items:center;gap:8px;padding:12px 14px;border-radius:16px;background:linear-gradient(#6366f1,#4338ca);color:#fff;box-shadow:inset 0 -6px 0 rgba(0,0,0,.2),0 8px 18px rgba(67,56,202,.3)}
.kg-fn .box code{font:700 14px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;background:rgba(255,255,255,.14);padding:4px 8px;border-radius:8px;color:#fff;white-space:pre}
.kg-fn .gear{font-size:22px;display:inline-block}
.kg-fn .box.run .gear{animation:kgx-spin .6s linear infinite}
.kg-fn .box.run .gear.g2{animation-direction:reverse}
@keyframes kgx-spin{to{transform:rotate(360deg)}}
.kg-fn .chute{width:34px;height:16px;background:#64748b;border-radius:0 0 8px 8px}
.kg-fn .ball{min-width:40px;height:40px;padding:0 8px;border-radius:20px;display:grid;place-items:center;font:800 16px "JetBrains Mono",ui-monospace,monospace;background:#fbbf24;color:#1f2937;box-shadow:inset -3px -5px 0 rgba(0,0,0,.15)}
.kg-fn .ball.out{background:#34d399}
.kg-fn .ball.none{background:#cbd5e1;color:#475569}
.kg-fn .ball.bad{background:#fca5a5}
.kg-fn .pairs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.kg-fn .pair{display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:12px;border:2px solid var(--line);font:700 15px "JetBrains Mono",ui-monospace,monospace}
.kg-fn .pair.ok{border-color:#16a34a;background:var(--okbg)} .kg-fn .pair.no{border-color:var(--bad);background:var(--badbg)}
.kg-fn .pair i{font-style:normal;color:var(--mut)}
`);
const FB = [
  ['2 * x + 1', x => 2 * x + 1], ['x * x - 1', x => x * x - 1], ['x // 2 + 3', x => Math.floor(x / 2) + 3], ['(x + 1) * 3', x => (x + 1) * 3],
  ['x % 3 + x', x => x % 3 + x], ['10 - x', x => 10 - x], ['3 * x - 2', x => 3 * x - 2], ['x * 2', x => x * 2], ['x + 3', x => x + 3], ['x * x', x => x * x],
];
const fnDef = b => `def f(x):\n    return ${b}`;
function fnCalc(){
  const [b, f] = K.pick(FB), v = K.rint(2, 7), r = f(v), others = FB.filter(x => x[0] !== b).map(x => x[1](v));
  return {b, f, v, steps:[[v, r]], code:`${fnDef(b)}\n\nprint(f(${v}))`, out:String(r), opts:fill4(r, [...K.sample(others, 2), v, r + 1])};
}
function fnCompose(){
  const [b, f] = K.pick(FB.filter(x => !/x \* x/.test(x[0]))), v = K.rint(1, 4), kind = K.pick(['ff', 'sum']);
  if (kind === 'ff'){ const r1 = f(v), r = f(r1); return {b, f, v, steps:[[v, r1], [r1, r]], chain:true, code:`${fnDef(b)}\n\nprint(f(f(${v})))`, out:String(r), opts:fill4(r, [r1, f(v) * 2, f(v + 1)], () => r + K.rint(1, 6))}; }
  const w = v + K.rint(1, 3), r = f(v) + f(w);
  return {b, f, v, steps:[[v, f(v)], [w, f(w)]], code:`${fnDef(b)}\n\nprint(f(${v}) + f(${w}))`, out:String(r), opts:fill4(r, [f(v + w), f(v) * f(w), f(v)], () => r + K.rint(1, 6))};
}
function fnGuess(){
  for (;;){
    const R = K.pick(FB), xs = K.sample([1, 2, 3, 4, 5], 3).sort((a, b) => a - b), ys = xs.map(R[1]);
    const bad = shuffle(FB.filter(c => c[0] !== R[0] && xs.some((x, i) => c[1](x) !== ys[i])));
    const near = bad.filter(c => c[1](xs[0]) === ys[0]), pick3 = uniq([...near, ...bad]).slice(0, 3);
    if (pick3.length < 3) continue;
    return {R, xs, ys, opts:shuffle([R[0], ...pick3.map(c => c[0])]), right:R[0], F:Object.fromEntries(FB)};
  }
}
function fnNone(){
  const v = K.rint(2, 9), out = `${v * 2}\nNone`;
  return {v, code:`def f(x):\n    print(x * 2)\n\ny = f(${v})\nprint(y)`, out, opts:shuffle([out, `${v * 2}\n${v * 2}`, 'None', String(v * 2)])};
}
function fnDefault(){
  const a = K.rint(2, 5), c = K.rint(2, 3), d = K.rint(2, 3), out = `${a ** 2} ${c ** d}`;
  return {a, c, d, code:`def p(a, b=2):\n    return a ** b\n\nprint(p(${a}), p(${c}, ${d}))`, out, opts:fill4(out, [`${a * 2} ${c * d}`, `${a ** 2} ${c ** 2}`, `${a} ${c ** d}`, `${a ** 2} ${d ** c}`])};
}
function fnMulti(){
  const a = K.rint(2, 6), b = K.rint(2, 6), tup = Math.random() < .5, out = tup ? `(${a + b}, ${a * b})` : `${a + b} ${a * b}`;
  return {a, b2:b, tup, code:`def calc(a, b):\n    return a + b, a * b\n\n${tup ? `print(calc(${a}, ${b}))` : `s, m = calc(${a}, ${b})\nprint(s, m)`}`, out,
    opts:fill4(out, tup ? [`${a + b} ${a * b}`, `[${a + b}, ${a * b}]`, String(a + b)] : [`(${a + b}, ${a * b})`, String(a + b), `${a * b} ${a + b}`])};
}
PYT.pyfunc = [fnCalc, fnCompose, fnNone, fnDefault, fnMulti, function fnGuessPy(){ const T = fnGuess(); return {code:'def f(x):\n    pass\n' + T.opts.map((o, k) => `def g${k}(x):\n    return ${o}`).join('\n') + `\nxs = ${pyRepr(T.xs)}\nprint([[g(x) for x in xs] for g in [${T.opts.map((_, k) => 'g' + k).join(', ')}]].count(${pyRepr(T.ys)}))`, out:'1'}; }];

ENT.game('pyfunc', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-fn', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['calc', 'guess', 'none', 'compose', 'default', 'guess', 'multi', 'compose'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); (kind === 'guess' ? guess : task)(kind, next); },
      () => g.finish({say:'Функция получает аргументы и <code>return</code> возвращает результат. Без return функция возвращает <code>None</code>. Параметр со значением по умолчанию можно не передавать.'}));
  }
  function machine(label){
    const inrow = h('div', {class:'inrow'}), outrow = h('div', {class:'outrow'}), bx = h('div', {class:'box'}, h('span', {class:'gear'}, '⚙️'), h('code', {}, label), h('span', {class:'gear g2'}, '⚙️'));
    const el = h('div', {class:'mach'}, inrow, h('div', {class:'funnel'}), bx, h('div', {class:'chute'}), outrow);
    return {el, inrow, outrow, bx};
  }
  /* шарик со входом падает в машину, выходит результат */
  async function run(M, x, y, cls = 'out', keep = false){
    const b = h('span', {class:'ball'}, String(x));
    M.inrow.replaceChildren(b); K.appear(b); await K.wait(300);
    await K.anim(b, [{transform:'none', opacity:1}, {transform:'translateY(40px) scale(.4)', opacity:0}], {duration:420, easing:'ease-in', fill:'forwards'});
    M.bx.classList.add('run'); K.shake(M.bx); await K.wait(650); M.bx.classList.remove('run');
    const o = h('span', {class:'ball ' + cls}, String(y));
    if (!keep) M.outrow.replaceChildren(o); else M.outrow.append(o);
    await K.anim(o, [{transform:'translateY(-30px) scale(.3)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.5,.6,1)'});
    return o;
  }
  function task(kind, done){
    const T = {calc:fnCalc, compose:fnCompose, none:fnNone, default:fnDefault, multi:fnMulti}[kind]();
    F.ask.textContent = 'Что выведет программа?';
    const lbl = T.b ? `return ${T.b}` : kind === 'none' ? 'print(x * 2)' : kind === 'default' ? 'return a ** b' : 'return a + b, a * b';
    const pre = pyCode(T.code), M = machine(lbl), con = h('div', {class:'outbox'});
    F.scene.append(h('div', {class:'fnw'}, pre, M.el), con);
    const lines = T.code.split('\n');
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      markLn(pre, 0); await K.wait(250);
      const callLn = lines.length - 1;
      if (T.steps){
        markLn(pre, callLn);
        for (const [x, y] of T.steps){ markLn(pre, 1); await run(M, x, y, 'out', !T.chain && T.steps.length > 1); markLn(pre, callLn); await K.wait(250); }
      } else if (kind === 'none'){
        markLn(pre, lines.length - 2); await K.wait(200); markLn(pre, 1);
        const b = h('span', {class:'ball'}, String(T.v)); M.inrow.replaceChildren(b); K.appear(b); await K.wait(300);
        await K.anim(b, [{transform:'none', opacity:1}, {transform:'translateY(40px) scale(.4)', opacity:0}], {duration:420, fill:'forwards'});
        M.bx.classList.add('run'); await K.wait(400); await typeAdd(con, String(T.v * 2)); await K.wait(300); M.bx.classList.remove('run');
        const o = h('span', {class:'ball none'}, 'None'); M.outrow.replaceChildren(o); K.appear(o); await K.wait(400);
        markLn(pre, lines.length - 1); await typeAdd(con, '\nNone'); markLn(pre, -1);
        F.note.innerHTML = 'Функция только <b>печатает</b>, но ничего не возвращает (нет <code>return</code>), поэтому <code>y = None</code>.';
        return K.after(g, st, ok, 'Верно!', 'Без return функция возвращает None.', done, 2400);
      } else if (kind === 'default'){
        markLn(pre, callLn);
        await run(M, `${T.a}`, T.a ** 2, 'out', true); await run(M, `${T.c}, ${T.d}`, T.c ** T.d, 'out', true);
      } else {
        markLn(pre, lines.findIndex(l => /= calc\(|print\(calc\(/.test(l))); await run(M, `${T.a}, ${T.b2}`, `${T.a + T.b2}, ${T.a * T.b2}`);
      }
      markLn(pre, callLn); await typeAdd(con, T.out); markLn(pre, -1);
      F.note.innerHTML = kind === 'calc' ? `f(${T.v}) = ${T.b.replace(/x/g, T.v)} = <b>${T.out}</b>` : kind === 'compose' ? (T.chain ? `Сначала внутренняя f(${T.v}) = ${T.steps[0][1]}, потом f(${T.steps[0][1]}) = ${T.out}.` : `f(${T.steps[0][0]}) + f(${T.steps[1][0]}) = ${T.steps[0][1]} + ${T.steps[1][1]} = ${T.out}`)
        : kind === 'default' ? `p(${T.a}) — b не передали, берётся b = 2: ${T.a}² = ${T.a ** 2}. p(${T.c}, ${T.d}) = ${T.c}<sup>${T.d}</sup> = ${T.c ** T.d}.`
        : T.tup ? 'return a + b, a * b возвращает кортеж — print показывает его в скобках.' : 'Кортеж из двух значений распаковывается в две переменные: s, m = …';
      K.after(g, st, ok, 'Верно!', 'Посмотрите, что выдала машина.', done, 2300);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Аргумент падает в машину, а <code>return</code> выдаёт результат.');
  }
  function guess(_, done){
    const T = fnGuess(), M = machine('return ???');
    F.ask.textContent = 'Какая функция так превращает числа?';
    const pairs = h('div', {class:'pairs'}, ...T.xs.map((x, i) => h('div', {class:'pair'}, h('span', {}, `f(${x})`), h('i', {}, '→'), h('b', {}, String(T.ys[i])))));
    F.scene.append(h('div', {class:'fnw'}, M.el), pairs);
    const box = K.choose(g, st, T.opts, T.right, async (ok, b) => {
      const c = T.opts[[...box.children].indexOf(b)], f = T.F[c];
      M.bx.querySelector('code').textContent = `return ${c}`; K.pop(M.bx, 1.05);
      for (let i = 0; i < T.xs.length; i++){
        const y = f(T.xs[i]), good = y === T.ys[i];
        await run(M, T.xs[i], y, good ? 'out' : 'bad');
        const p = pairs.children[i]; p.classList.add(good ? 'ok' : 'no'); p.append(h('i', {}, good ? ' ✓' : ` ✗ ${y}`)); K.pop(p, 1.08);
      }
      F.note.innerHTML = ok ? `<code>return ${esc(T.right)}</code> подходит ко всем парам.` : `С <code>${esc(c)}</code> не все пары совпали. Нужно <code>return ${esc(T.right)}</code>.`;
      K.after(g, st, ok, 'Верно!', 'Не все пары совпали.', done, 2200);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Подставьте каждое число в формулу и сравните с ответом.');
  }
  g.start();
}});


/* ===================== 5-17 Матрёшки рекурсии ===================== */
K.css('kg-rc-css', `
.kg-rc .rcw{display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap}
.kg-rc .rcw pre.pc{flex:0 1 300px;margin:0}
.kg-rc .dolls{display:flex;align-items:flex-end;justify-content:center;gap:4px;min-height:150px;flex-wrap:nowrap;padding:6px 0}
.kg-rc .doll{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;border-radius:48% 48% 42% 42%/38% 38% 62% 62%;background:var(--dc,#ef4444);box-shadow:inset -6px -8px 0 rgba(0,0,0,.15);color:#fff;flex:0 0 auto}
.kg-rc .doll .face{margin-top:12%;width:56%;aspect-ratio:1;border-radius:50%;background:#fde7d3;display:grid;place-items:center;font-size:.55em;color:#7c2d12}
.kg-rc .doll .lab{margin-top:6%;font:800 .42em "JetBrains Mono",ui-monospace,monospace;background:rgba(255,255,255,.9);color:#1f2937;padding:1px 5px;border-radius:6px;white-space:nowrap;font-variant-ligatures:none}
.kg-rc .doll .ret{position:absolute;top:100%;margin-top:6px;font:800 13px "JetBrains Mono",ui-monospace,monospace;white-space:nowrap;color:var(--ok);font-variant-ligatures:none}
.kg-rc .doll.base{outline:3px solid #facc15;outline-offset:3px}
.kg-rc .rets{min-height:24px}
@container (max-width:520px){ .kg-rc .dolls{gap:2px} .kg-rc .doll .ret{font-size:11px} }
`);
const DOLLC = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];
const RCV = [
  () => { const n = K.rint(3, 5); return {code:'def f(n):\n    if n == 1:\n        return 1\n    return n * f(n - 1)\n\nprint(f(' + n + '))', args:span(1, n + 1).reverse(), base:1, val:k => span(1, k + 1).reduce((a, b) => a * b, 1), how:(k, sub) => `${k} * ${sub}`, why:'Это факториал: f(n) = n · f(n − 1), а f(1) = 1.', near:v => [v / 1, v * (n + 1), span(1, n + 1).reduce((a, b) => a + b, 0)]}; },
  () => { const n = K.rint(3, 6); return {code:'def s(n):\n    if n == 0:\n        return 0\n    return n + s(n - 1)\n\nprint(s(' + n + '))', args:span(0, n + 1).reverse(), base:0, val:k => k * (k + 1) / 2, how:(k, sub) => `${k} + ${sub}`, why:'s(n) = n + s(n − 1), s(0) = 0 — сумма чисел от 1 до n.', near:v => [v + n + 1, v - n, n * n]}; },
  () => { const n = K.rint(2, 5); return {code:'def p(n):\n    if n == 0:\n        return 1\n    return 2 * p(n - 1)\n\nprint(p(' + n + '))', args:span(0, n + 1).reverse(), base:0, val:k => 2 ** k, how:(k, sub) => `2 * ${sub}`, why:'p(n) = 2 · p(n − 1), p(0) = 1 — это 2 в степени n.', near:v => [2 * n, v * 2, v / 2]}; },
  () => { const x = K.rint(102, 987), ds = String(x); return {code:'def d(n):\n    if n < 10:\n        return n\n    return n % 10 + d(n // 10)\n\nprint(d(' + x + '))', args:span(0, ds.length).map(k => Math.floor(x / 10 ** k)), base:null, val:k => String(k).split('').reduce((a, b) => a + +b, 0), how:(k, sub) => `${k % 10} + ${sub}`, why:'Каждый вызов отрезает последнюю цифру: n % 10 + d(n // 10). Это сумма цифр.', near:v => [ds.length, v + 1, +ds[0] + +ds[ds.length - 1]]}; },
];
function rcValue(){
  const R = K.pick(RCV)(), top = R.args[0], v = R.val(top);
  return {...R, out:String(v), opts:fill4(v, R.near(v).map(x => Math.round(x)), () => v + K.rint(1, 9))};
}
function rcOrder(){
  const n = K.rint(3, 4), kind = K.pick(['before', 'after', 'both']), seq = span(1, n + 1).reverse(), up = seq.slice().reverse();
  const body = kind === 'before' ? '        print(n, end=" ")\n        f(n - 1)' : kind === 'after' ? '        f(n - 1)\n        print(n, end=" ")' : '        print(n, end=" ")\n        f(n - 1)\n        print(n, end=" ")';
  const outA = kind === 'before' ? seq : kind === 'after' ? up : [...seq, ...up];
  const j = a => a.join(' ') + ' ';
  return {kind, n, code:`def f(n):\n    if n > 0:\n${body}\n\nf(${n})`, out:j(outA), opts:fill4(j(outA), [j(seq), j(up), j([...seq, ...up]), j([...seq, 0]), j([...up, ...seq])]),
    why:kind === 'before' ? 'print стоит до рекурсивного вызова — числа печатаются по пути «вниз»: n, n−1, …' : kind === 'after' ? 'print стоит после вызова — сначала все вызовы доходят до дна, а печать идёт на обратном пути: 1, 2, …' : 'Первый print работает по пути вниз, второй — на обратном пути.'};
}
function rcCalls(){
  const n = K.rint(3, 6), base = K.pick([0, 1]), k = n - base + 1;
  return {n, base, code:`def f(n):\n    print("*", end="")\n    if n == ${base}:\n        return\n    f(n - 1)\n\nf(${n})`, out:'*'.repeat(k), cnt:k, opts:fill4(String(k), [n, n + 1, k + 1, k - 1].map(String)), vcode:`c = 0\ndef f(n):\n    global c\n    c += 1\n    if n == ${base}:\n        return\n    f(n - 1)\n\nf(${n})\nprint(c)`, vout:String(k)};
}
PYT.rec = [rcValue, rcOrder, function rcCallsPy(){ const T = rcCalls(); return [{code:T.code, out:T.out}, {code:T.vcode, out:T.vout, opts:T.opts}]; }];

ENT.game('rec', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-rc', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['value', 'order', 'calls', 'value', 'order', 'value', 'calls', 'order'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({value, order, calls})[kind](next); },
      () => g.finish({say:'Рекурсия — функция вызывает саму себя с меньшим аргументом, пока не дойдёт до <b>базового случая</b>. Потом ответы возвращаются обратно, как матрёшки собираются в одну.'}));
  }
  const DOLL = [96, 84, 74, 66, 58, 52, 46];
  function doll(i, label){
    const size = DOLL[Math.min(i, DOLL.length - 1)];
    return h('div', {class:'doll', style:`--dc:${DOLLC[i % DOLLC.length]};width:${size * .72}px;height:${size}px;font-size:${size * .32}px`}, h('span', {class:'face'}, '•ᴗ•'), h('span', {class:'lab'}, label), h('span', {class:'ret'}));
  }
  /* матрёшки открываются одна за другой: вызовы вниз */
  async function down(box, labels, pre, ln){
    const ds = [];
    for (let i = 0; i < labels.length; i++){
      const d = doll(i, labels[i]); box.append(d); ds.push(d);
      if (pre) markLn(pre, ln(i));
      await K.anim(d, [{transform:'translateX(-30px) scale(.3)', opacity:0}, {transform:'none', opacity:1}], {duration:380, easing:'cubic-bezier(.3,1.4,.6,1)'});
      await K.wait(160);
    }
    return ds;
  }
  function value(done){
    const T = rcValue(), name = T.code.split('\n')[0].slice(4, 5), con = h('div', {class:'outbox'}), box = h('div', {class:'dolls'});
    F.ask.textContent = 'Что выведет программа?';
    const pre = pyCode(T.code);
    F.scene.append(h('div', {class:'rcw'}, pre, box), con);
    const opt = K.choose(g, st, T.opts, T.out, async ok => {
      const ds = await down(box, T.args.map(a => `${name}(${a})`), pre, i => i === T.args.length - 1 ? 2 : 3);
      const last = ds[ds.length - 1]; last.classList.add('base'); K.pop(last, 1.1);
      for (let i = ds.length - 1; i >= 0; i--){
        const a = T.args[i], v = T.val(a), r = ds[i].querySelector('.ret');
        r.textContent = i === ds.length - 1 ? `= ${v}` : `= ${v}`;
        r.title = i === ds.length - 1 ? '' : T.how(a, T.val(T.args[i + 1]));
        K.pop(ds[i], 1.08); markLn(pre, i === ds.length - 1 ? 2 : 3); await K.wait(420);
      }
      markLn(pre, T.code.split('\n').length - 1); await typeAdd(con, T.out); markLn(pre, -1);
      F.note.innerHTML = `${T.why} ` + T.args.slice(0, -1).map((a, i) => `${name}(${a}) = ${T.how(a, T.val(T.args[i + 1]))} = ${T.val(a)}`).slice(0, 3).join('; ') + '.';
      K.after(g, st, ok, 'Верно!', 'Посмотрите, как ответы вернулись из маленьких матрёшек.', done, 2600);
    }, o => `<code>${esc(o)}</code>`);
    opt.classList.add('mono');
    F.area.append(opt);
    g.say('Каждый вызов — матрёшка поменьше. Самая маленькая — базовый случай, он отвечает сразу.');
  }
  function order(done){
    const T = rcOrder(), con = h('div', {class:'outbox'}), box = h('div', {class:'dolls'}), pre = pyCode(T.code);
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(h('div', {class:'rcw'}, pre, box), con);
    const lines = T.code.split('\n'), pl = lines.map((l, i) => /print/.test(l) ? i : -1).filter(i => i >= 0), cl = lines.findIndex(l => /^ {8}f\(/.test(l));
    const opt = K.choose(g, st, T.opts, T.out, async ok => {
      const ds = [];
      for (let k = T.n; k >= 0; k--){
        const d = doll(T.n - k, `f(${k})`); box.append(d); ds.push(d); markLn(pre, 1);
        await K.anim(d, [{transform:'translateX(-30px) scale(.3)', opacity:0}, {transform:'none', opacity:1}], {duration:340, easing:'cubic-bezier(.3,1.4,.6,1)'});
        if (k === 0){ d.classList.add('base'); await K.wait(350); break; }
        if (T.kind !== 'after'){ markLn(pre, pl[0]); await typeAdd(con, k + ' '); K.pop(d, 1.1); }
        markLn(pre, cl); await K.wait(200);
      }
      for (let k = 1; k <= T.n; k++){
        const d = ds[T.n - k];
        if (T.kind !== 'before'){ markLn(pre, pl[pl.length - 1]); await typeAdd(con, k + ' '); K.pop(d, 1.1); d.querySelector('.ret').textContent = '↩'; await K.wait(200); }
        else { d.querySelector('.ret').textContent = '↩'; await K.wait(160); }
      }
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Смотрите, когда печатала каждая матрёшка.', done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    opt.classList.add('mono');
    F.area.append(opt);
    g.say('Важно, где стоит print: до вызова f(n − 1) или после него.');
  }
  function calls(done){
    const T = rcCalls(), con = h('div', {class:'outbox'}), box = h('div', {class:'dolls'}), pre = pyCode(T.code);
    F.ask.innerHTML = `Сколько раз будет вызвана функция <code>f</code> (вместе с первым вызовом <code>f(${T.n})</code>)?`;
    F.scene.append(h('div', {class:'rcw'}, pre, box), con);
    const opt = K.choose(g, st, T.opts, String(T.cnt), async ok => {
      for (let k = T.n, i = 0; k >= T.base; k--, i++){
        const d = doll(i, `f(${k})`); box.append(d); markLn(pre, 1); await typeAdd(con, '*');
        await K.anim(d, [{transform:'translateX(-30px) scale(.3)', opacity:0}, {transform:'none', opacity:1}], {duration:320, easing:'cubic-bezier(.3,1.4,.6,1)'});
        d.querySelector('.ret').textContent = `№${i + 1}`;
        if (k === T.base){ d.classList.add('base'); markLn(pre, 3); }
        else markLn(pre, 4);
        await K.wait(220);
      }
      markLn(pre, -1);
      F.note.innerHTML = `Вызовы: ${span(T.base, T.n + 1).reverse().map(k => `f(${k})`).join(', ')} — всего ${T.cnt}. Остановка на базовом случае n == ${T.base}.`;
      K.after(g, st, ok, 'Верно!', `Функция вызвана ${T.cnt} раз.`, done, 2300);
    });
    opt.classList.add('k2');
    F.area.append(opt);
    g.say('Каждая звёздочка — один вызов функции.');
  }
  g.start();
}});


/* ===================== 5-19 Ножницы срезов (строки) ===================== */
K.css('kg-st-css', `
.kg-st .rib{display:flex;justify-content:center;align-items:stretch;margin:22px auto 26px;width:max-content;max-width:100%}
.kg-st .tl{position:relative;width:32px;height:40px;display:grid;place-items:center;font:800 19px "JetBrains Mono",ui-monospace,monospace;background:#fef3c7;border-top:3px solid #f59e0b;border-bottom:3px solid #f59e0b;color:#1f2937;transition:background .2s,transform .3s}
.kg-st .tl .ix,.kg-st .tl .nx{position:absolute;left:0;right:0;text-align:center;font:700 11px "JetBrains Mono",ui-monospace,monospace;color:var(--mut)}
.kg-st .tl i{font-style:normal} .kg-st .tl .ix{top:-19px} .kg-st .tl .nx{bottom:-21px;color:#a855f7}
.kg-st .tl.lit{background:#fde047}
.kg-st .tl.up{background:#86efac;transform:translateY(-10px)}
.kg-st .tl.hit{background:#93c5fd}
.kg-st .gp{position:relative;width:12px;cursor:pointer;background:#fef3c7;border-top:3px solid #f59e0b;border-bottom:3px solid #f59e0b}
.kg-st .gp::after{content:"";position:absolute;left:50%;top:6px;bottom:6px;border-left:2px dotted #d97706;opacity:.5}
.kg-st .gp:first-child{border-radius:8px 0 0 8px} .kg-st .gp:last-child{border-radius:0 8px 8px 0}
.kg-st .gp:hover::after{opacity:1}
.kg-st .gp.cut::after{border-left:3px dashed #dc2626;opacity:1;top:-6px;bottom:-6px}
.kg-st .gp.cut::before{content:"✂";position:absolute;left:50%;top:-30px;transform:translateX(-50%) rotate(90deg);font-size:18px;color:#dc2626}
.kg-st .gp.ok::after{border-left-color:#16a34a}
.kg-st .gp.ok::before{color:#16a34a}
.kg-st .res{display:flex;justify-content:center;gap:3px;min-height:44px;flex-wrap:wrap}
.kg-st .res span{width:30px;height:38px;display:grid;place-items:center;font:800 18px "JetBrains Mono",ui-monospace,monospace;border-radius:8px;background:#86efac;color:#14532d}
.kg-st .chk{display:flex;justify-content:center;margin-top:6px}
@container (max-width:520px){ .kg-st .tl{width:24px;font-size:16px} .kg-st .gp{width:9px} .kg-st .tl .ix,.kg-st .tl .nx{font-size:9.5px} .kg-st .res span{width:24px;font-size:15px} }
`);
const SWORDS = ['алгоритм', 'программа', 'компьютер', 'python', 'banana', 'Астана', 'Казахстан', 'монитор', 'процессор', 'клавиши'];
const qs = s => `"${s}"`;
function stCut(){
  const s = K.pick(SWORDS), n = s.length;
  for (;;){
    const a = K.rint(0, n - 2), b = K.rint(a + 2, n), kind = K.pick(['ab', 'ab', 'neg', 'from', 'to']);
    let expr;
    if (kind === 'ab') expr = `s[${a}:${b}]`;
    else if (kind === 'neg'){ if (a === 0 || b === n) continue; expr = `s[${a - n}:${b - n}]`; }
    else if (kind === 'from'){ if (b !== n) continue; expr = `s[${a}:]`; }
    else { if (a !== 0) continue; expr = `s[:${b}]`; }
    return {s, a, b, expr, code:`s = ${qs(s)}\nprint(${expr})`, out:s.slice(a, b)};
  }
}
const pySlice = (s, a, b, c) => {
  const n = s.length, r = [];
  c = c ?? 1;
  const norm = (x, def) => x == null ? def : x < 0 ? Math.max(x + n, c < 0 ? -1 : 0) : Math.min(x, c < 0 ? n - 1 : n);
  const i0 = norm(a, c > 0 ? 0 : n - 1), i1 = norm(b, c > 0 ? n : -1);
  if (c > 0) for (let i = i0; i < i1; i += c) r.push(i); else for (let i = i0; i > i1; i += c) r.push(i);
  return r;
};
const SLC = [['::-1', null, null, -1], ['::2', null, null, 2], ['1::2', 1, null, 2], ['-3:', -3, null, 1], [':3', null, 3, 1], ['2:-1', 2, -1, 1], ['::-2', null, null, -2], ['1:-1', 1, -1, 1], ['-1', 'one', -1], ['len', 'len']];
function stSlice(){
  const s = K.pick(SWORDS), S = K.pick(SLC.filter(x => x[1] !== 'len' && x[1] !== 'one'));
  const idx = pySlice(s, S[1], S[2], S[3]), r = idx.map(i => s[i]).join(''), cands = SLC.filter(x => x !== S && x[1] !== 'len' && x[1] !== 'one').map(x => pySlice(s, x[1], x[2], x[3]).map(i => s[i]).join(''));
  return {s, expr:`s[${S[0]}]`, idx, code:`s = ${qs(s)}\nprint(s[${S[0]}])`, out:r, opts:fill4(r, [...K.sample(cands, 3), s.slice(0, -1)])};
}
const SMETH = [
  s => ['s.upper()', s.toUpperCase(), [s, s[0].toUpperCase() + s.slice(1), s.toLowerCase()], [...s].map((_, i) => i), 'upper() — все буквы заглавные.'],
  s => { const c = K.pick([...new Set(s)]), k = [...s].filter(x => x === c).length; return [`s.count("${c}")`, k, [k + 1, s.indexOf(c), s.length], [...s].map((x, i) => x === c ? i : -1).filter(i => i >= 0), `count считает, сколько раз встречается «${c}».`]; },
  s => { const c = K.pick([...new Set(s)]), i = s.indexOf(c); return [`s.find("${c}")`, i, [i + 1, s.lastIndexOf(c) === i ? -1 : s.lastIndexOf(c), s.length - i], [i], 'find возвращает индекс первого вхождения (счёт с 0).']; },
  s => { const c = K.pick(['ы', 'z', 'q', 'щ']); return [`s.find("${c}")`, -1, [0, s.length, 'Ошибка'], [], `Буквы «${c}» нет в строке — find возвращает −1.`]; },
  s => { const c = K.pick([...new Set(s)]), r = s.split(c).join('*'); return [`s.replace("${c}", "*")`, r, [s.replace(c, '*'), s, s.split(c).join('')], [...s].map((x, i) => x === c ? i : -1).filter(i => i >= 0), 'replace заменяет все вхождения.']; },
  s => [`len(s)`, s.length, [s.length - 1, s.length + 1, s.length * 2], [...s].map((_, i) => i), 'len — количество символов.'],
  s => [`s[0] + s[-1]`, s[0] + s[s.length - 1], [s[0] + s[s.length - 2], s[1] + s[s.length - 1], s.slice(0, 2)], [0, s.length - 1], 's[0] — первый символ, s[-1] — последний.'],
  s => [`s * 2`, s + s, [s, s + ' ' + s, [...s].map(x => x + x).join('')], [...s].map((_, i) => i), 'Умножение строки на число повторяет её.'],
];
function stMethod(){
  const s = K.pick(SWORDS), [expr, r, near, idx, why] = K.pick(SMETH)(s);
  const shown = typeof r === 'string' ? r : String(r);
  return {s, expr, idx, why, code:`s = ${qs(s)}\nprint(${expr})`, out:shown, opts:fill4(shown, near.map(String), () => K.rint(0, 9))};
}
PYT.strs = [stCut, stSlice, stMethod];

ENT.game('strs', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-st', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['cut', 'slice', 'method', 'cut', 'method', 'slice', 'cut', 'method'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({cut, slice, method})[kind](next); },
      () => g.finish({say:'<code>s[a:b]</code> режет строку между позициями a и b: символ с индексом b <b>не входит</b>. <code>s[::-1]</code> — строка наоборот, отрицательные индексы считают с конца.'}));
  }
  function ribbon(s, labels = true){
    const el = h('div', {class:'rib'}), tiles = [], gaps = [];
    const gap = i => { const x = h('span', {class:'gp', 'data-i':i, title:'Разрез ' + i}); gaps.push(x); return x; };
    el.append(gap(0));
    [...s].forEach((ch, i) => { const t = h('span', {class:'tl'}, labels ? h('i', {class:'ix'}, String(i)) : null, ch, labels ? h('i', {class:'nx'}, String(i - s.length)) : null); tiles.push(t); el.append(t, gap(i + 1)); });
    return {el, tiles, gaps};
  }
  function cut(done){
    const T = stCut(), R = ribbon(T.s), res = h('div', {class:'res'});
    F.ask.innerHTML = `Отрежьте <code>${T.expr}</code>: нажмите на два места разреза`;
    const go = K.tt(h('button', {class:'btn pri', type:'button'}, 'Резать ✂'), 'go');
    F.scene.append(h('div', {class:'xn', html:`<code>s = ${esc(qs(T.s))}</code>`}), R.el, res, h('div', {class:'chk'}, go));
    const marks = [];
    R.gaps.forEach((gp, i) => {
      K.tt(gp, i === T.a || i === T.b);
      gp.addEventListener('click', () => {
        if (st.busy) return; g.clock();
        const k = marks.indexOf(i);
        if (k >= 0) marks.splice(k, 1); else { marks.push(i); if (marks.length > 2) marks.shift(); }
        R.gaps.forEach((x, j) => x.classList.toggle('cut', marks.includes(j)));
      });
    });
    go.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock(); go.disabled = true;
      const ok = marks.length === 2 && Math.min(...marks) === T.a && Math.max(...marks) === T.b;
      R.gaps.forEach((x, j) => x.classList.toggle('cut', j === T.a || j === T.b));
      [R.gaps[T.a], R.gaps[T.b]].forEach(x => { x.classList.add('ok'); K.pop(x, 1.3); });
      await K.wait(400);
      for (let i = T.a; i < T.b; i++){ R.tiles[i].classList.add('up'); const c = h('span', {}, T.s[i]); res.append(c); K.appear(c); await K.wait(160); }
      F.note.innerHTML = `<code>${T.expr}</code> = <b>${esc(qs(T.out))}</b> — символы с индексами ${T.a}…${T.b - 1}, а символ с индексом ${T.b} уже не входит.`;
      K.after(g, st, ok, 'Ровно отрезано!', 'Разрезы были не там — правильные показаны зелёным.', done, 2300);
    });
    g.say('Разрезы делаются <b>между</b> буквами. Номер разреза совпадает с индексом буквы справа от него.');
  }
  function slice(done){
    const T = stSlice(), R = ribbon(T.s), res = h('div', {class:'res'}), pre = pyCode(T.code);
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(pre, R.el, res);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      markLn(pre, 1);
      for (const i of T.idx){ R.tiles[i].classList.add('lit'); K.pop(R.tiles[i], 1.2); const c = h('span', {}, T.s[i]); res.append(c); K.appear(c); await K.wait(260); }
      if (!T.idx.length) res.append(h('span', {class:'muted', style:'width:auto;background:none'}, 'пустая строка'));
      markLn(pre, -1);
      F.note.innerHTML = `<code>${T.expr}</code>: ` + (/-1\]$|-2\]$/.test(T.expr) && /::/.test(T.expr) ? 'отрицательный шаг идёт справа налево.' : /::2|1::2/.test(T.expr) ? 'шаг 2 — через одну букву.' : 'правая граница не входит, отрицательные индексы считают с конца.');
      K.after(g, st, ok, 'Верно!', 'Смотрите, какие буквы подсветились.', done, 2200);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('<code>s[начало:конец:шаг]</code>. Пропущенное начало — с края, пропущенный конец — до края.');
  }
  function method(done){
    const T = stMethod(), R = ribbon(T.s), pre = pyCode(T.code), con = h('div', {class:'outbox'});
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(pre, R.el, con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      markLn(pre, 1);
      for (const i of T.idx){ R.tiles[i].classList.add('hit'); K.pop(R.tiles[i], 1.15); await K.wait(160); }
      await typeAdd(con, T.out); markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите на подсвеченные буквы.', done, 2200);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Методы строк: upper, count, find, replace, len. Строку они не меняют, а возвращают новую.');
  }
  g.start();
}});

/* ===================== 5-20 Сундуки коллекций: кортеж, множество, словарь ===================== */
K.css('kg-cl-css', `
.kg-cl .lits{display:flex;justify-content:center;align-items:center;min-height:74px;margin:2px 0 14px}
.kg-cl .lit{display:inline-block;padding:10px 18px;border-radius:14px;background:var(--card);border:2px solid var(--line);font:800 21px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;box-shadow:0 6px 16px rgba(15,23,42,.1);white-space:nowrap;color:var(--ink)}
.kg-cl .lits .lit{animation:kcl-bob 1.8s ease-in-out infinite}
@keyframes kcl-bob{50%{transform:translateY(-7px)}}
.kg-cl .chests{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;max-width:600px;margin:0 auto}
.kg-cl .cst{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px;border:2px solid transparent;border-radius:16px;background:none;cursor:pointer;color:var(--ink);transition:border-color .2s,background .2s}
.kg-cl .cst:hover{border-color:var(--line);background:var(--bg2)}
.kg-cl .chb{position:relative;width:86px;height:70px;margin-bottom:2px}
.kg-cl .chb .lid{position:absolute;left:0;right:0;top:0;height:26px;border-radius:16px 16px 4px 4px;background:var(--cc);filter:brightness(1.15);transform-origin:6% 100%;transition:transform .35s cubic-bezier(.3,1.4,.6,1);box-shadow:inset 0 -4px 0 rgba(0,0,0,.12)}
.kg-cl .chb .bd{position:absolute;left:0;right:0;bottom:0;height:46px;border-radius:4px 4px 12px 12px;background:var(--cc);box-shadow:inset 0 -6px 0 rgba(0,0,0,.16);display:grid;place-items:center;color:#fff;font:800 16px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-shadow:0 1px 2px rgba(0,0,0,.3)}
.kg-cl .chb .lk{position:absolute;left:50%;top:19px;width:14px;height:13px;margin-left:-7px;border-radius:4px;background:#fde68a;box-shadow:0 0 0 2px rgba(0,0,0,.18);z-index:1}
.kg-cl .cst.open .lid{transform:rotate(-34deg) translate(-4px,-8px)}
.kg-cl .cst .nm{font:800 15px "JetBrains Mono",ui-monospace,monospace;line-height:1.1}
.kg-cl .cst .sb{font-size:12.5px;color:var(--mut);line-height:1.25;text-align:center}
.kg-cl .cst.ok{border-color:var(--ok);background:var(--okbg)}
.kg-cl .cst.no{border-color:var(--bad);background:var(--badbg)}
.kg-cl .vw,.kg-cl .sw,.kg-cl .dw,.kg-cl .tw{display:flex;justify-content:center;align-items:center;gap:14px 18px;flex-wrap:wrap}
.kg-cl .vw pre.pc{flex:0 1 260px;margin:0}
.kg-cl .sw pre.pc,.kg-cl .dw pre.pc,.kg-cl .tw pre.pc{flex:0 1 330px;margin:0}
.kg-cl svg.venn{display:block;width:100%;max-width:370px;height:auto;flex:1 1 300px;user-select:none;-webkit-user-select:none}
.kg-cl .venn .rg{cursor:pointer;transition:fill .25s}
.kg-cl .venn .rA{fill:rgba(59,130,246,.15)} .kg-cl .venn .rB{fill:rgba(236,72,153,.15)} .kg-cl .venn .rI{fill:rgba(139,92,246,.25)}
@media (hover:hover){ .kg-cl .venn .rg:hover{fill:rgba(250,204,21,.3)} }
.kg-cl .venn .rg.sel{fill:rgba(250,204,21,.62)}
.kg-cl .venn .rg.ok{fill:rgba(34,197,94,.5)}
.kg-cl .venn .rg.miss{fill:rgba(34,197,94,.2);stroke:#16a34a;stroke-width:3;stroke-dasharray:7 5}
.kg-cl .venn .rg.no{fill:rgba(239,68,68,.42)}
.kg-cl .venn .ring{fill:none;stroke:var(--ink);stroke-width:2.5;opacity:.7;pointer-events:none}
.kg-cl .venn text{pointer-events:none;font:800 21px "JetBrains Mono",ui-monospace,monospace;fill:var(--ink);text-anchor:middle;dominant-baseline:central}
.kg-cl .venn text.lb{font:italic 800 24px "JetBrains Mono",ui-monospace,monospace;fill:var(--mut)}
.kg-cl .resb{display:flex;justify-content:center;align-items:center;gap:6px;flex-wrap:wrap;min-height:48px;margin-top:8px;font:800 18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-cl .bl{display:inline-grid;place-items:center;min-width:36px;height:36px;padding:0 8px;border-radius:18px;background:#fde047;color:#422006;font:800 17px "JetBrains Mono",ui-monospace,monospace;box-shadow:inset 0 -3px 0 rgba(0,0,0,.14);transition:background .25s}
.kg-cl .bl.on{background:#38bdf8;color:#082f49}
.kg-cl .bl.fl{position:absolute;z-index:3;margin:0}
.kg-cl .sbox{position:relative;width:270px;max-width:100%;display:flex;flex-direction:column;align-items:center;gap:18px}
.kg-cl .src{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;min-height:36px}
.kg-cl .sbin{position:relative;align-self:stretch;min-height:100px;margin-top:8px;border-radius:6px 6px 24px 24px;background:linear-gradient(#34d399,#059669);box-shadow:inset 0 -8px 0 rgba(0,0,0,.16);padding:14px 10px 18px;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-end;justify-content:center}
.kg-cl .sbin::before{content:"";position:absolute;left:-7px;right:-7px;top:-11px;height:13px;border-radius:8px;background:#10b981;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}
.kg-cl .slab{font:700 14px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);margin-top:-10px}
.kg-cl .slab b{color:var(--ink)}
.kg-cl .word{display:flex;justify-content:center;gap:4px;flex-wrap:wrap}
.kg-cl .word span{width:30px;height:36px;display:grid;place-items:center;border-radius:8px;background:var(--bg2);font:800 18px "JetBrains Mono",ui-monospace,monospace;transition:background .2s,transform .2s}
.kg-cl .word span.on{background:#fde047;color:#111;transform:translateY(-4px)}
.kg-cl .dcol{display:flex;flex-direction:column;align-items:center;gap:12px}
.kg-cl .cab{display:flex;flex-direction:column;gap:7px;padding:10px 10px 14px;border-radius:14px;background:linear-gradient(#b45309,#78350f);box-shadow:inset 0 -6px 0 rgba(0,0,0,.22);min-width:230px;min-height:60px}
.kg-cl .cab .cap{font:700 12.5px "JetBrains Mono",ui-monospace,monospace;color:#fde68a;text-align:center;margin-bottom:-2px}
.kg-cl .drw{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:#fef3c7;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12);transition:transform .3s cubic-bezier(.3,1.4,.6,1),background .3s;color:#78350f}
.kg-cl .drw.on{transform:translateX(18px);background:#fde047}
.kg-cl .drw .hd{flex:0 0 auto;width:20px;height:6px;border-radius:3px;background:#92400e}
.kg-cl .drw .ky{flex:1;font:800 15px "JetBrains Mono",ui-monospace,monospace;white-space:nowrap}
.kg-cl .drw .vl{min-width:44px;text-align:center;padding:3px 8px;border-radius:7px;background:#fff;color:#111;font:800 16px "JetBrains Mono",ui-monospace,monospace}
.kg-cl .acc{font:700 15px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);min-height:22px}
.kg-cl .acc b{color:var(--ink);font-size:17px}
.kg-cl .outbox .er{color:#f87171}
.kg-cl .tcol{display:flex;flex-direction:column;align-items:center;gap:22px;min-width:220px}
.kg-cl .tr2{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.kg-cl .case{position:relative;display:inline-flex;gap:6px;padding:12px 14px 26px;border-radius:14px;border:3px solid #38bdf8;background:rgba(125,211,252,.16);box-shadow:inset 0 0 0 4px rgba(255,255,255,.25);transition:border-color .3s,background .3s,opacity .4s}
.kg-cl .case::after{content:"🔒";position:absolute;right:-13px;top:-15px;font-size:20px}
.kg-cl .case.crack{border-color:#ef4444;background:rgba(239,68,68,.14)}
.kg-cl .case.old{opacity:.38}
.kg-cl .case .it{position:relative;min-width:38px;height:40px;padding:0 6px;display:grid;place-items:center;border-radius:9px;background:#fef9c3;color:#713f12;font:800 18px "JetBrains Mono",ui-monospace,monospace;transition:background .25s}
.kg-cl .case .it.on{background:#86efac;color:#14532d}
.kg-cl .case .it .ix{position:absolute;bottom:-21px;left:0;right:0;text-align:center;font:700 11px "JetBrains Mono",ui-monospace,monospace;color:var(--mut)}
.kg-cl .case .it .ix.ng{color:#a855f7}
.kg-cl .tlab{font:700 13px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);text-align:center;margin-top:6px}
.kg-cl .num{display:inline-grid;place-items:center;min-width:46px;height:46px;padding:0 8px;border-radius:12px;background:#e0e7ff;color:#312e81;font:800 20px "JetBrains Mono",ui-monospace,monospace}
.kg-cl .vb2{display:flex;flex-direction:column;align-items:center;gap:4px}
.kg-cl .vb2 .bx2{min-width:52px;height:48px;display:grid;place-items:center;border-radius:6px 6px 14px 14px;background:linear-gradient(#fbbf24,#d97706);color:#fff;font:800 20px "JetBrains Mono",ui-monospace,monospace;text-shadow:0 1px 2px rgba(0,0,0,.25);box-shadow:inset 0 -5px 0 rgba(0,0,0,.15)}
.kg-cl .vb2 .tg{font:800 15px "JetBrains Mono",ui-monospace,monospace}
.kg-cl .hammer{position:absolute;right:-6px;top:-44px;font-size:34px;transform-origin:80% 80%;z-index:2}
@container (max-width:520px){
  .kg-cl .chests{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-cl .lit{font-size:18px}
  .kg-cl .case{gap:4px;padding:10px 10px 24px}
  .kg-cl .case .it{min-width:32px;font-size:16px}
  .kg-cl .cab{min-width:0;width:100%}
}
`);
const CHESTS = [
  {t:'list', nm:'список', br:'[ ]', c:'#3b82f6', sb:'изменяемый'},
  {t:'tuple', nm:'кортеж', br:'( )', c:'#f59e0b', sb:'неизменяемый'},
  {t:'set', nm:'множество', br:'{ }', c:'#16a34a', sb:'без повторов'},
  {t:'dict', nm:'словарь', br:'{k:v}', c:'#9333ea', sb:'ключ → значение'},
];
/* литерал, тип, пояснение, «ловушка» */
const CHL = [
  ['[3, 1, 4]', 'list', 'Квадратные скобки — это список.'],
  ['["a", "b"]', 'list', 'Квадратные скобки — список, даже если внутри строки.'],
  ['list("abc")', 'list', '<code>list(...)</code> создаёт список: <code>[\'a\', \'b\', \'c\']</code>.'],
  ['(3, 1, 4)', 'tuple', 'Круглые скобки и запятые — кортеж.'],
  ['tuple([1, 2])', 'tuple', '<code>tuple(...)</code> превращает список в кортеж <code>(1, 2)</code>.'],
  ['{3, 1, 4}', 'set', 'Фигурные скобки без двоеточий — множество.'],
  ['{"a": 1, "b": 2}', 'dict', 'Пары «ключ: значение» в фигурных скобках — словарь.'],
  ['dict(x=5)', 'dict', '<code>dict(...)</code> создаёт словарь <code>{\'x\': 5}</code>.'],
  ['{}', 'dict', '<code>{}</code> — это пустой <b>словарь</b>, а не множество! Пустое множество пишут <code>set()</code>.', 1],
  ['set()', 'set', 'Пустое множество пишут только так: <code>set()</code>, ведь <code>{}</code> — это словарь.', 1],
  ['(7,)', 'tuple', 'Запятая делает кортеж из одного элемента. Без запятой <code>(7)</code> — просто число 7.', 1],
  ['1, 2', 'tuple', 'Значения через запятую без скобок — тоже кортеж: <code>x = 1, 2</code> даёт <code>(1, 2)</code>.', 1],
  ['()', 'tuple', 'Пустые круглые скобки — пустой кортеж.', 1],
  ['set("мама")', 'set', '<code>set("мама")</code> — множество разных букв: <code>{\'м\', \'а\'}</code>.', 1],
  ['[]', 'list', 'Пустые квадратные скобки — пустой список.', 1],
];
const VNEED = {'|':'AIB', '&':'I', '-':'A', 'b - a':'B', '^':'AB'};
const VWHY = {'|':'<code>a | b</code> — объединение: все элементы a и b, общие — один раз.', '&':'<code>a &amp; b</code> — пересечение: только общие элементы.', '-':'<code>a - b</code> — разность: элементы a, которых нет в b.', 'b - a':'<code>b - a</code> — элементы b, которых нет в a.', '^':'<code>a ^ b</code> — симметрическая разность: элементы, которые есть только в одном из множеств.'};
const nsort = a => a.slice().sort((x, y) => x - y);
const plist = a => '[' + a.join(', ') + ']';
function clVenn(){
  const nums = K.sample(span(1, 16), 9), nA = K.rint(1, 3), nI = K.rint(1, 3), nB = K.rint(1, 3);
  const A = nums.slice(0, nA), I = nums.slice(nA, nA + nI), B = nums.slice(nA + nI, nA + nI + nB);
  const op = K.pick(Object.keys(VNEED)), need = VNEED[op], ex = op === 'b - a' ? 'b - a' : `a ${op} b`;
  const res = nsort([...(need.includes('A') ? A : []), ...(need.includes('I') ? I : []), ...(need.includes('B') ? B : [])]);
  return {A, I, B, op, ex, need, res, code:`a = {${nsort([...A, ...I]).join(', ')}}\nb = {${nsort([...I, ...B]).join(', ')}}\nprint(sorted(${ex}))`, out:plist(res)};
}
const SETW = ['банан', 'колобок', 'мама', 'шалаш', 'кукуруза', 'молоко', 'ананас', 'барабан', 'карандаш'];
function clSet(kind = K.pick(['list', 'word', 'add', 'dup'])){
  if (kind === 'list' || kind === 'dup'){
    let xs;
    do xs = Array.from({length:K.rint(6, 8)}, () => K.rint(1, 6)); while (new Set(xs).size > xs.length - 2 || new Set(xs).size < 3);
    const n = xs.length, u = new Set(xs).size;
    if (kind === 'list') return {kind, src:xs, lab:'s', code:`nums = [${xs.join(', ')}]\ns = set(nums)\nprint(len(s))`, ln:1, out:String(u), opts:fill4(u, [n, u + 1, u - 1, n - u]),
      why:`В множестве каждое значение хранится один раз: из ${n} чисел осталось ${u} разных.`};
    return {kind, src:xs, lab:'set(nums)', code:`nums = [${xs.join(', ')}]\nprint(len(nums) - len(set(nums)))`, ln:1, out:String(n - u), opts:fill4(n - u, [u, n, n - u + 1, n - u - 1]),
      why:`<code>len(nums)</code> = ${n}, <code>len(set(nums))</code> = ${u}. Разность ${n - u} — столько лишних повторов.`};
  }
  if (kind === 'word'){
    const w = K.pick(SETW), u = new Set(w).size;
    return {kind, src:[...w], lab:'s', code:`s = set("${w}")\nprint(len(s))`, ln:0, out:String(u), opts:fill4(u, [w.length, u + 1, u - 1]),
      why:`Разные буквы слова «${w}»: ${[...new Set(w)].join(', ')} — всего ${u}.`};
  }
  const base = nsort(K.sample(span(1, 10), 3)), ex = K.pick(base), nw = K.pick(span(1, 10).filter(x => !base.includes(x))), rm = K.pick(base.filter(x => x !== ex));
  const ops = shuffle([['add', ex], ['add', nw], ['remove', rm]]), s = new Set(base);
  for (const [o, v] of ops) o === 'add' ? s.add(v) : s.delete(v);
  const res = nsort([...s]);
  return {kind, base, ops, lab:'s', code:`s = {${base.join(', ')}}\n` + ops.map(([o, v]) => `s.${o}(${v})`).join('\n') + '\nprint(sorted(s))', out:plist(res),
    opts:fill4(plist(res), [plist(nsort([...res, ex])), plist(nsort([...res, rm])), plist(res.filter(x => x !== nw)), plist(nsort([...res, ex, rm]))]),
    why:`<code>add(${ex})</code> ничего не меняет — ${ex} уже есть в множестве. <code>add(${nw})</code> добавляет, <code>remove(${rm})</code> удаляет.`};
}
const DKEYS = [['яблоко', 'груша', 'слива', 'вишня', 'киви'], ['Алматы', 'Астана', 'Шымкент', 'Тараз', 'Актобе'], ['кот', 'пёс', 'ёж', 'лис', 'бобр']];
const dlit = pairs => '{' + pairs.map(([k, v]) => `"${k}": ${v}`).join(', ') + '}';
/* ключи и значения словаря так, чтобы строка d = {...} помещалась на телефоне */
function dPairs(n){
  for (;;){ const p = K.sample(K.pick(DKEYS), n + 1), pairs = p.slice(0, n).map(k => [k, K.rint(1, 9)]); if (('d = ' + dlit(pairs)).length <= 38) return {pairs, spare:p[n]}; }
}
const CW = ['банан', 'кукуруза', 'молоко', 'шалаш', 'ананас', 'колокол', 'барабан', 'карандаш'];
function clDict(kind = K.pick(['set', 'get', 'count', 'sum'])){
  if (kind === 'set'){
    const n0 = K.rint(2, 3), {pairs, spare} = dPairs(n0), [ek, ev0] = K.pick(pairs), v1 = K.rint(1, 9), v2 = K.rint(10, 30), q = K.pick(['len', 'both']);
    const ops = shuffle([[spare, v1], [ek, v2]]);
    const out = q === 'len' ? String(n0 + 1) : `${n0 + 1} ${v2}`;
    return {kind, q, pairs, ops, code:`d = ${dlit(pairs)}\n` + ops.map(([k, v]) => `d["${k}"] = ${v}`).join('\n') + (q === 'len' ? '\nprint(len(d))' : `\nprint(len(d), d["${ek}"])`), out, ek,
      opts:q === 'len' ? fill4(out, [n0 + 2, n0, n0 + 3]) : fill4(out, [`${n0 + 2} ${v2}`, `${n0 + 1} ${ev0}`, `${n0 + 2} ${ev0}`]),
      why:`<code>d["${spare}"] = ${v1}</code> добавляет новый ключ, а <code>d["${ek}"] = ${v2}</code> заменяет старое значение ${ev0}: ключи в словаре не повторяются. Ключей стало ${n0 + 1}.`};
  }
  if (kind === 'get'){
    const {pairs, spare} = dPairs(2), [k, v] = K.pick(pairs), q = K.pick(['getm', 'getp', 'in', 'err']), head = `d = ${dlit(pairs)}\n`;
    if (q === 'getm') return {kind, q, pairs, miss:spare, code:head + `print(d.get("${spare}", 0))`, out:'0', opts:fill4('0', ['None', 'Ошибка KeyError', String(pairs[0][1])]),
      why:`Ключа «${spare}» нет, поэтому <code>get</code> возвращает значение по умолчанию — 0. Ошибки не будет.`};
    if (q === 'getp') return {kind, q, pairs, k, code:head + `print(d.get("${k}", 0))`, out:String(v), opts:fill4(v, ['0', k, 'None']),
      why:`Ключ «${k}» есть, <code>get</code> возвращает его значение ${v}. Число 0 понадобилось бы, только если бы ключа не было.`};
    if (q === 'in') return {kind, q, pairs, k, v, code:head + `print("${k}" in d, ${v} in d)`, out:'True False', opts:shuffle(['True False', 'True True', 'False True', 'False False']),
      why:`Оператор <code>in</code> ищет среди <b>ключей</b> словаря: «${k}» — ключ (True), а ${v} — только значение (False).`};
    return {kind, q, pairs, miss:spare, code:head + `print(d["${spare}"])`, out:'!!KeyError', disp:'Ошибка KeyError', opts:fill4('Ошибка KeyError', ['0', 'None', 'Ошибка NameError']),
      why:`Обращение <code>d["${spare}"]</code> к несуществующему ключу вызывает <b>KeyError</b>. Безопасный способ — <code>d.get("${spare}", 0)</code>.`};
  }
  if (kind === 'count'){
    const w = K.pick(CW), cnt = {};
    for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1;
    const keys = Object.keys(cnt), q = K.pick(['one', 'len']), c = K.pick(keys.filter(x => cnt[x] > 1));
    const head = `cnt = {}\nfor ch in "${w}":\n    cnt[ch] = cnt.get(ch, 0) + 1\n`;
    if (q === 'one') return {kind, q, w, c, code:head + `print(cnt["${c}"])`, out:String(cnt[c]), opts:fill4(cnt[c], [cnt[c] + 1, cnt[c] - 1, w.length, 1].filter(x => x > 0)),
      why:`Для каждой буквы <code>cnt.get(ch, 0)</code> берёт старый счёт (0 для новой буквы) и прибавляет 1. Буква «${c}» встречается ${cnt[c]} раза.`};
    return {kind, q, w, code:head + 'print(len(cnt))', out:String(keys.length), opts:fill4(keys.length, [w.length, keys.length + 1, keys.length - 1]),
      why:`<code>len(cnt)</code> — число ключей, то есть разных букв: ${keys.join(', ')}.`};
  }
  const {pairs} = dPairs(3), s = pairs.reduce((a, [, v]) => a + v, 0), q = K.pick(['sum', 'loop', 'keys']), head = `d = ${dlit(pairs)}\n`;
  if (q === 'sum') return {kind, q, pairs, code:head + 'print(sum(d.values()))', out:String(s), opts:fill4(s, [pairs.length, s + pairs[0][1], s - pairs[0][1]]),
    why:`<code>d.values()</code> — значения ${pairs.map(p => p[1]).join(', ')}; их сумма ${s}.`};
  if (q === 'loop') return {kind, q, pairs, code:head + 's = 0\nfor k in d:\n    s = s + d[k]\nprint(s)', out:String(s), opts:fill4(s, [pairs.length, s + pairs[0][1], s - pairs[pairs.length - 1][1]]),
    why:`Цикл <code>for k in d</code> перебирает ключи, а <code>d[k]</code> даёт значение. Сумма ${pairs.map(p => p[1]).join(' + ')} = ${s}.`};
  const ks = pairs.map(p => p[0]).join(' ') + ' ';
  return {kind, q, pairs, code:head + 'for k in d:\n    print(k, end=" ")', out:ks, opts:fill4(ks, [pairs.map(p => p[1]).join(' ') + ' ', pairs.map(p => p[0] + ' ' + p[1]).join(' ') + ' ', '0 1 2 ']),
    why:'Цикл <code>for k in d</code> перебирает <b>ключи</b> словаря в порядке добавления. Значения дал бы <code>d.values()</code>, пары — <code>d.items()</code>.'};
}
function clTup(kind = K.pick(['idx', 'one', 'swap', 'cat', 'lock'])){
  if (kind === 'idx'){
    const t = K.sample(span(1, 10), 4), i = K.rint(0, 2), j = -K.rint(1, 2), J = t.length + j, r = t[i] + t[J];
    return {kind, t, i, J, code:`t = (${t.join(', ')})\nprint(t[${i}] + t[${j}])`, out:String(r), opts:fill4(r, [t[i + 1] + t[J], t[i] + t[-j], t[i] + t[J - 1]], () => r + K.rint(-4, 4)),
      why:`<code>t[${i}]</code> = ${t[i]}, <code>t[${j}]</code> = ${t[J]} (счёт с конца), сумма ${r}. Индексы у кортежа такие же, как у списка.`};
  }
  if (kind === 'one'){
    const n = K.rint(2, 9), out = `${2 * n} (${n}, ${n})`;
    return {kind, n, code:`a = (${n})\nb = (${n},)\nprint(a * 2, b * 2)`, out, opts:shuffle([out, `(${n}, ${n}) (${n}, ${n})`, `${2 * n} ${2 * n}`, `(${n}, ${n}) ${2 * n}`]),
      why:`<code>(${n})</code> — просто число в скобках, поэтому <code>a * 2</code> = ${2 * n}. <code>(${n},)</code> — кортеж из одного элемента, умножение повторяет его: <code>(${n}, ${n})</code>.`};
  }
  if (kind === 'swap'){
    if (Math.random() < .5){
      const [x, y] = K.sample(span(1, 10), 2), out = `${y} ${x}`;
      return {kind, sub:'swap', x, y, code:`a, b = ${x}, ${y}\na, b = b, a\nprint(a, b)`, out, opts:shuffle([out, `${x} ${y}`, `${y} ${y}`, `${x} ${x}`]),
        why:'Справа сначала собирается кортеж <code>(b, a)</code>, потом он распаковывается в a и b — значения меняются местами.'};
    }
    const v = K.sample(span(1, 10), 3), out = `${v[2]} ${v[0]}`;
    return {kind, sub:'unpack', v, code:`x, y, z = (${v.join(', ')})\nprint(z, x)`, out, opts:shuffle([out, `${v[0]} ${v[2]}`, `${v[1]} ${v[0]}`, `${v[2]} ${v[1]}`]),
      why:'Распаковка: x получает первый элемент кортежа, y — второй, z — третий.'};
  }
  const [a, b, c] = K.sample(span(1, 10), 3);
  if (kind === 'cat'){
    if (Math.random() < .5){
      const out = `(${a}, ${b}, ${c})`;
      return {kind, sub:'add', a, b, c, code:`t = (${a}, ${b}) + (${c},)\nprint(t)`, out, opts:shuffle([out, `(${a}, ${b}, (${c},))`, `(${a + c}, ${b})`, 'Ошибка TypeError']),
        why:'Сложение кортежей склеивает их в новый кортеж.'};
    }
    const out = `(${a}, ${b}, ${a}, ${b})`;
    return {kind, sub:'mul', a, b, code:`t = (${a}, ${b}) * 2\nprint(t)`, out, opts:shuffle([out, `(${2 * a}, ${2 * b})`, `((${a}, ${b}), (${a}, ${b}))`, `(${a}, ${a}, ${b}, ${b})`]),
      why:'Умножение на 2 повторяет кортеж два раза подряд.'};
  }
  const t = [a, b, c], x = K.rint(11, 20), i = K.rint(0, 2);
  if (Math.random() < .55){
    const ch = t.slice(); ch[i] = x;
    return {kind, sub:'assign', t, x, i, code:`t = (${t.join(', ')})\nt[${i}] = ${x}\nprint(t)`, out:'!!TypeError', disp:'Ошибка TypeError', opts:shuffle(['Ошибка TypeError', `(${ch.join(', ')})`, `(${t.join(', ')})`, `(${[x, ...t].join(', ')})`]),
      why:'Кортеж <b>неизменяемый</b>: изменить <code>t[' + i + ']</code> нельзя — TypeError, и до print программа не доходит.'};
  }
  const out = `(${[...t, x].join(', ')})`;
  return {kind, sub:'new', t, x, code:`t = (${t.join(', ')})\nt = t + (${x},)\nprint(t)`, out, opts:shuffle([out, 'Ошибка TypeError', `(${t.join(', ')})`, `(${t.join(', ')}, (${x},))`]),
    why:'Старый кортеж не меняется: <code>t + (' + x + ',)</code> создаёт <b>новый</b> кортеж, и имя t теперь указывает на него.'};
}
/* для проверки в Python: «Ошибка X» = исключение X */
const vopts = T => T.opts && T.opts.map(o => o.replace(/^Ошибка (\w+)$/, '!!$1'));
PYT.colls = [clVenn, ...['list', 'word', 'add', 'dup'].map(k => function clSetPy(){ return clSet(k); }),
  ...['set', 'get', 'count', 'sum'].map(k => function clDictPy(){ const T = clDict(k); return {code:T.code, out:T.out, opts:vopts(T)}; }),
  ...['idx', 'one', 'swap', 'cat', 'lock'].map(k => function clTupPy(){ const T = clTup(k); return {code:T.code, out:T.out, opts:vopts(T)}; })];

ENT.game('colls', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-cl', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.used = []; st.chN = 0;
    st.sq = shuffle(['list', 'word', 'add', 'dup']); st.dq = shuffle(['set', 'get', 'count', 'sum']); st.tq = shuffle(['idx', 'one', 'swap', 'cat', 'lock']);
    const plan = ['chest', 'venn', 'set', 'dict', 'chest', 'tuple', 'venn', 'dict'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({chest, venn, set:setTask, dict, tuple})[kind](next); },
      () => g.finish({say:'Кортеж <code>( )</code> не меняется, множество <code>{ }</code> хранит только разные значения, словарь <code>{ключ: значение}</code> ищет по ключу. И помните: <code>{}</code> — пустой словарь.'}));
  }
  /* полёт элемента из точки from на своё место (FLIP) */
  async function flyFrom(elm, from, dur = 560){
    const a = from.getBoundingClientRect(), b = elm.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    await K.anim(elm, [{transform:`translate(${dx}px, ${dy}px) scale(1.15)`, opacity:.4}, {transform:`translate(${dx * .5}px, ${dy * .5 - 34}px) scale(1.12)`, opacity:1, offset:.5}, {transform:'none', opacity:1}],
      {duration:dur, easing:'cubic-bezier(.45,0,.55,1)', fill:'backwards'});
  }
  const ball = v => h('span', {class:'bl'}, String(v));
  const out = async (con, text, err) => { if (err){ const s = h('span', {class:'er'}); con.append(s); await typeAdd(s, text, 16); } else await typeAdd(con, text); };

  /* ---------- в какой сундук ---------- */
  function chest(done){
    const trap = st.chN++ % 2 === 1, pool = CHL.filter(x => !!x[3] === trap && !st.used.includes(x[0]));
    const [lit, type, why] = K.pick(pool); st.used.push(lit);
    F.ask.innerHTML = 'Какого типа значение <code>x</code>? Положите карточку в нужный сундук';
    const card = h('span', {class:'lit'}, 'x = ' + lit), grid = h('div', {class:'chests'});
    const cs = CHESTS.map(C => {
      const b = h('button', {class:'cst', type:'button', style:`--cc:${C.c}`},
        h('span', {class:'chb'}, h('span', {class:'lid'}), h('span', {class:'lk'}), h('span', {class:'bd'}, C.br)),
        h('span', {class:'nm'}, C.t), h('span', {class:'sb'}, C.nm + ' · ' + C.sb));
      K.tt(b, C.t === type);
      b.addEventListener('click', () => drop(C, b));
      grid.append(b);
      return b;
    });
    F.scene.append(h('div', {class:'lits'}, card), grid);
    async function drop(C, b){
      if (st.busy) return; st.busy = true; g.clock();
      const ok = C.t === type, rb = cs[CHESTS.findIndex(x => x.t === type)];
      b.classList.add(ok ? 'ok' : 'no'); if (!ok){ K.shake(b); rb.classList.add('ok'); }
      rb.classList.add('open');
      await K.wait(260);
      const fl = K.fly(card, rb.querySelector('.bd'), g.root, {scale:.32, duration:640, arc:70});
      card.style.visibility = 'hidden';
      await fl;
      rb.classList.remove('open'); K.pop(rb, 1.08); if (ok) K.burst(rb.querySelector('.chb'), 12);
      F.note.innerHTML = why;
      K.after(g, st, ok, 'Верно!', `Это ${CHESTS.find(x => x.t === type).nm} (${type}).`, done, 2100);
    }
    g.say(trap ? 'Осторожно, тут ловушка! Смотрите на скобки и запятые.' : 'Смотрите на скобки: <code>[ ]</code> список, <code>( )</code> кортеж, <code>{ }</code> множество, <code>{ключ: значение}</code> словарь.');
  }

  /* ---------- круги Эйлера ---------- */
  const VR = {A:'M180 37.55 A80 80 0 1 0 180 162.45 A80 80 0 0 1 180 37.55 Z', I:'M180 37.55 A80 80 0 0 1 180 162.45 A80 80 0 0 1 180 37.55 Z', B:'M180 37.55 A80 80 0 1 1 180 162.45 A80 80 0 0 0 180 37.55 Z'};
  const slots = (reg, n) => {
    const x = reg === 'I' ? 180 : 95, ys = n === 1 ? [[0, 100]] : n === 2 ? [[0, 78], [0, 122]] : reg === 'I' ? [[0, 64], [0, 100], [0, 136]] : [[-7, 68], [-7, 132], [17, 100]];
    return ys.map(([dx, y]) => [reg === 'B' ? 360 - (x + dx) : x + dx, y]);
  };
  function venn(done){
    const T = clVenn(), pre = pyCode(T.code), con = h('div', {class:'outbox'}), resb = h('div', {class:'resb'});
    F.ask.innerHTML = `Закрасьте область <code>${esc(T.ex)}</code> и нажмите «Проверить»`;
    const svg = K.s('svg', {class:'venn', viewBox:'0 0 360 200', role:'img', 'aria-label':'Круги Эйлера для множеств a и b'});
    const regs = {}, sel = new Set(), texts = {A:[], I:[], B:[]};
    for (const r of ['A', 'I', 'B']){
      const p = K.s('path', {d:VR[r], class:'rg r' + r});
      K.tt(p, T.need.includes(r));
      p.addEventListener('click', () => { if (st.busy) return; g.clock(); sel.has(r) ? sel.delete(r) : sel.add(r); p.classList.toggle('sel', sel.has(r)); });
      regs[r] = p; svg.append(p);
    }
    svg.append(K.s('circle', {cx:130, cy:100, r:80, class:'ring'}), K.s('circle', {cx:230, cy:100, r:80, class:'ring'}), K.s('text', {x:44, y:28, class:'lb', text:'a'}), K.s('text', {x:316, y:28, class:'lb', text:'b'}));
    for (const r of ['A', 'I', 'B']) T[r].forEach((v, k) => { const [x, y] = slots(r, T[r].length)[k]; const t = K.s('text', {x, y, text:String(v)}); t._v = v; texts[r].push(t); svg.append(t); });
    const go = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    F.scene.append(h('div', {class:'vw'}, pre, svg), h('div', {class:'chk', style:'display:flex;justify-content:center;margin-top:6px'}, go), resb, con);
    go.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock(); go.disabled = true;
      let ok = true;
      for (const r of ['A', 'I', 'B']){
        const need = T.need.includes(r), got = sel.has(r);
        regs[r].classList.remove('sel');
        if (need) regs[r].classList.add(got ? 'ok' : 'miss');
        else if (got) regs[r].classList.add('no');
        if (need !== got) ok = false;
      }
      go.parentNode.remove();
      markLn(pre, 2);
      await K.wait(350);
      resb.append(h('span', {}, T.ex + ' →'));
      const src = ['A', 'I', 'B'].filter(r => T.need.includes(r)).flatMap(r => texts[r]).sort((p, q) => p._v - q._v);
      for (const t of src){ const b = ball(t._v); resb.append(b); await flyFrom(b, t, 480); }
      await out(con, T.out); markLn(pre, -1);
      F.note.innerHTML = VWHY[T.op];
      K.after(g, st, ok, 'Верно!', 'Зелёным — нужная область, пунктиром — пропущенная, красным — лишняя.', done, 2400);
    });
    g.say('Нажимайте на части кругов, чтобы закрасить их. Середина — общие элементы a и b.');
  }

  /* ---------- множество: повторы отскакивают ---------- */
  function setTask(done){
    const T = clSet(st.sq.pop()), pre = pyCode(T.code), con = h('div', {class:'outbox'});
    const chips = T.src ? T.src.map(v => h('span', {class:'bl'}, String(v))) : [];
    const src = T.src ? h('div', {class:'src'}, ...chips) : null, bin = h('div', {class:'sbin'}), lab = h('div', {class:'slab'});
    const sbox = h('div', {class:'sbox'}, src, bin, lab), have = new Map();
    const count = () => { lab.innerHTML = `len(${T.lab}) = <b>${have.size}</b>`; };
    if (T.base) T.base.forEach(v => { const b = ball(v); bin.append(b); have.set(String(v), b); });
    count();
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(h('div', {class:'sw'}, pre, sbox), con);
    async function put(v, from){
      const key = String(v);
      if (have.has(key)){
        const box = sbox.getBoundingClientRect(), r = from.getBoundingClientRect(), bn = bin.getBoundingClientRect();
        const b = ball(v); b.classList.add('fl'); b.style.left = (r.left - box.left + r.width / 2 - 18) + 'px'; b.style.top = (r.top - box.top + r.height / 2 - 18) + 'px'; sbox.append(b);
        const tx = bn.left + bn.width / 2 - r.left - r.width / 2, ty = bn.top - 24 - r.top - r.height / 2, side = Math.random() < .5 ? -1 : 1;
        await K.anim(b, [{transform:'none'}, {transform:`translate(${tx}px, ${ty}px)`, offset:.5}, {transform:`translate(${tx + side * 80}px, ${ty - 46}px) rotate(${side * 120}deg)`, opacity:0}], {duration:820, easing:'ease-in-out', fill:'forwards'});
        b.remove(); K.pop(have.get(key), 1.3);
      } else {
        const b = ball(v); bin.append(b); have.set(key, b); count();
        await flyFrom(b, from, 520); K.pop(b, 1.1);
      }
    }
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      if (T.src){
        markLn(pre, T.ln);
        for (const c of chips){ c.classList.add('on'); await put(c.textContent, c); c.classList.remove('on'); c.style.opacity = .35; await K.wait(60); }
      } else {
        for (const [k, [o, v]] of T.ops.entries()){
          markLn(pre, k + 1); await K.wait(250);
          if (o === 'add') await put(v, pre.children[k + 1]);
          else { const b = have.get(String(v)); have.delete(String(v)); count(); await K.anim(b, [{transform:'none'}, {transform:'translateY(-70px) scale(.5)', opacity:0}], {duration:520, fill:'forwards'}); b.remove(); }
          await K.wait(200);
        }
      }
      markLn(pre, pre.children.length - 1); await out(con, T.out); markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Смотрите: повторы отскакивают от сундука.', done, 2600);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Множество — сундук, в который каждое значение попадает только один раз.');
  }

  /* ---------- словарь: шкаф с ящиками ---------- */
  function drawer(k, v){ return h('div', {class:'drw'}, h('span', {class:'hd'}), h('span', {class:'ky'}, `"${k}"`), h('span', {class:'vl'}, String(v))); }
  function dict(done){
    const T = clDict(st.dq.pop()), pre = pyCode(T.code), con = h('div', {class:'outbox'});
    const cab = h('div', {class:'cab'}, h('div', {class:'cap'}, T.kind === 'count' ? 'cnt' : 'd')), dr = new Map(), acc = h('div', {class:'acc'});
    const add = (k, v) => { const d = drawer(k, v); cab.append(d); dr.set(k, d); return d; };
    if (T.pairs) T.pairs.forEach(([k, v]) => add(k, v));
    const word = T.w ? h('div', {class:'word'}, ...[...T.w].map(c => h('span', {}, c))) : null;
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(h('div', {class:'dw'}, pre, h('div', {class:'dcol'}, word, cab, acc)), con);
    const lines = T.code.split('\n'), last = lines.length - 1;
    const pull = async (k, on = true) => { const d = dr.get(k); d.classList.toggle('on', on); if (on){ K.pop(d.querySelector('.vl'), 1.25); await K.wait(420); } };
    const box = K.choose(g, st, T.opts, T.disp || T.out, async ok => {
      if (T.kind === 'set'){
        for (const [i, [k, v]] of T.ops.entries()){
          markLn(pre, i + 1); await K.wait(200);
          if (dr.has(k)){
            const vl = dr.get(k).querySelector('.vl'); dr.get(k).classList.add('on');
            await K.anim(vl, [{transform:'none'}, {transform:'translateY(-16px) scale(.4)', opacity:0}], {duration:260});
            vl.textContent = String(v);
            await K.anim(vl, [{transform:'translateY(-16px) scale(.4)', opacity:0}, {transform:'none', opacity:1}], {duration:300, easing:'cubic-bezier(.3,1.4,.6,1)'});
            K.float(vl, 'заменили', '#d97706'); await K.wait(350); dr.get(k).classList.remove('on');
          } else { const d = add(k, v); await flyFrom(d, pre.children[i + 1], 560); K.float(d, 'новый ключ'); await K.wait(300); }
        }
        markLn(pre, last); if (T.q === 'both') await pull(T.ek);
        acc.innerHTML = `len(d) = <b>${dr.size}</b>`; K.pop(acc, 1.1);
      } else if (T.kind === 'get'){
        markLn(pre, last); await K.wait(250);
        if (T.q === 'getp') await pull(T.k);
        else if (T.q === 'in'){ await pull(T.k); acc.innerHTML = `"${esc(T.k)}" in d → <b>True</b>`; await K.wait(500); dr.get(T.k).classList.remove('on');
          for (const d of dr.values()){ d.classList.add('on'); await K.wait(260); d.classList.remove('on'); }
          acc.innerHTML += ` · ${T.v} in d → <b>False</b>`; K.float(cab, 'ищем только среди ключей', '#d97706'); await K.wait(400); }
        else { for (const d of dr.values()){ d.classList.add('on'); await K.wait(240); d.classList.remove('on'); } K.shake(cab); K.float(cab, `нет ключа «${T.miss}»`, 'var(--bad)'); await K.wait(450); }
      } else if (T.kind === 'count'){
        const ls = [...word.children];
        for (const [i, c] of [...T.w].entries()){
          ls.forEach((x, j) => x.classList.toggle('on', j === i)); markLn(pre, 2);
          if (dr.has(c)){ const vl = dr.get(c).querySelector('.vl'); vl.textContent = String(+vl.textContent + 1); dr.get(c).classList.add('on'); K.pop(vl, 1.35); await K.wait(330); dr.get(c).classList.remove('on'); }
          else { const d = add(c, 1); await flyFrom(d, ls[i], 440); }
          await K.wait(90);
        }
        ls.forEach(x => x.classList.remove('on')); markLn(pre, last);
        if (T.q === 'one') await pull(T.c); else { acc.innerHTML = `len(cnt) = <b>${dr.size}</b>`; K.pop(acc, 1.1); }
      } else {
        if (T.q === 'keys'){ markLn(pre, 2); for (const [k] of T.pairs){ await pull(k); await out(con, k + ' '); dr.get(k).classList.remove('on'); } }
        else {
          let s = 0; markLn(pre, T.q === 'loop' ? 3 : last);
          for (const [k, v] of T.pairs){ await pull(k); s += v; acc.innerHTML = `${T.q === 'loop' ? 's' : 'сумма'} = <b>${s}</b>`; K.pop(acc, 1.1); dr.get(k).classList.remove('on'); }
        }
      }
      markLn(pre, last);
      if (T.q !== 'keys') await out(con, T.out.startsWith('!!') ? `KeyError: '${T.miss}'` : T.out, T.out.startsWith('!!'));
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите, какие ящики открывались.', done, 2600);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Словарь — шкаф: на каждом ящике ключ, внутри значение. Двух ящиков с одним ключом не бывает.');
  }

  /* ---------- кортеж: витрина под замком ---------- */
  function vitrine(items, neg){
    const c = h('div', {class:'case'}), its = items.map((v, i) => h('span', {class:'it'}, String(v), h('i', {class:'ix' + (neg ? ' ng' : '')}, String(neg ? i - items.length : i))));
    c.append(...its); return {c, its};
  }
  const vbox = (name, v) => { const x = h('div', {class:'bx2'}, v == null ? '' : String(v)); return {el:h('div', {class:'vb2'}, x, h('span', {class:'tg'}, name)), x}; };
  function tuple(done){
    const T = clTup(st.tq.pop()), pre = pyCode(T.code), con = h('div', {class:'outbox'}), col = h('div', {class:'tcol'});
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(h('div', {class:'tw'}, pre, col), con);
    let run;
    if (T.kind === 'idx'){
      const V = vitrine(T.t), N = vitrine(T.t, true);
      col.append(h('div', {}, V.c, h('div', {class:'tlab'}, 't')));
      run = async () => {
        markLn(pre, 1);
        V.its[T.i].classList.add('on'); K.pop(V.its[T.i], 1.2); await K.wait(500);
        V.its[T.J].querySelector('.ix').replaceWith(N.its[T.J].querySelector('.ix')); V.its[T.J].classList.add('on'); K.pop(V.its[T.J], 1.2); await K.wait(500);
      };
    } else if (T.kind === 'one'){
      const a = h('span', {class:'num'}, String(T.n)), B = vitrine([T.n]);
      col.append(h('div', {class:'tr2'}, h('div', {}, a, h('div', {class:'tlab'}, 'a — int')), h('div', {}, B.c, h('div', {class:'tlab'}, 'b — tuple'))));
      run = async () => {
        markLn(pre, 2);
        a.textContent = String(2 * T.n); K.pop(a, 1.3); await K.wait(450);
        const it = vitrine([T.n]).its[0]; it.querySelector('.ix').textContent = '1'; B.c.append(it); K.appear(it); await K.wait(500);
      };
    } else if (T.kind === 'swap'){
      if (T.sub === 'swap'){
        const A = vbox('a', T.x), Bx = vbox('b', T.y);
        col.append(h('div', {class:'tr2'}, A.el, Bx.el));
        run = async () => {
          markLn(pre, 1); await K.wait(250);
          const ra = A.x.getBoundingClientRect(), rb = Bx.x.getBoundingClientRect(), d = rb.left - ra.left;
          A.x.textContent = String(T.y); Bx.x.textContent = String(T.x);
          await Promise.all([K.anim(A.x, [{transform:`translateX(${d}px)`}, {transform:`translate(${d / 2}px, -40px)`}, {transform:'none'}], {duration:700, easing:'ease-in-out'}),
            K.anim(Bx.x, [{transform:`translateX(${-d}px)`}, {transform:`translate(${-d / 2}px, 40px)`}, {transform:'none'}], {duration:700, easing:'ease-in-out'})]);
          markLn(pre, 2);
        };
      } else {
        const V = vitrine(T.v), bs = ['x', 'y', 'z'].map(n => vbox(n));
        col.append(V.c, h('div', {class:'tr2'}, ...bs.map(b => b.el)));
        run = async () => {
          markLn(pre, 0);
          for (let i = 0; i < 3; i++){ bs[i].x.textContent = String(T.v[i]); V.its[i].classList.add('on'); await flyFrom(bs[i].x, V.its[i], 480); }
          markLn(pre, 1); K.pop(bs[2].x, 1.2); await K.wait(300); K.pop(bs[0].x, 1.2); await K.wait(300);
        };
      }
    } else if (T.kind === 'cat'){
      if (T.sub === 'add'){
        const V = vitrine([T.a, T.b]), W = vitrine([T.c]);
        col.append(h('div', {class:'tr2'}, V.c, h('b', {style:'font-size:22px'}, '+'), W.c));
        run = async () => {
          markLn(pre, 0);
          const it = vitrine([T.a, T.b, T.c]).its[2]; V.c.append(it); await flyFrom(it, W.its[0], 560);
          W.c.style.opacity = .25; K.pop(V.c, 1.06); await K.wait(400);
        };
      } else {
        const V = vitrine([T.a, T.b]);
        col.append(h('div', {class:'tr2'}, V.c, h('b', {style:'font-size:22px'}, '× 2')));
        run = async () => {
          markLn(pre, 0);
          const W = vitrine([T.a, T.b, T.a, T.b]);
          for (const k of [2, 3]){ V.c.append(W.its[k]); await flyFrom(W.its[k], V.its[k - 2], 460); }
          K.pop(V.c, 1.06); await K.wait(350);
        };
      }
    } else {
      const V = vitrine(T.t);
      col.append(h('div', {style:'position:relative'}, V.c, h('div', {class:'tlab'}, 't')));
      run = async () => {
        markLn(pre, 1); await K.wait(200);
        if (T.sub === 'assign'){
          const hm = h('span', {class:'hammer'}, '🔨'); V.c.append(hm);
          for (let k = 0; k < 2; k++){ await K.anim(hm, [{transform:'rotate(0)'}, {transform:'rotate(-50deg)'}, {transform:'rotate(10deg)'}], {duration:300}); K.shake(V.c); }
          V.c.classList.add('crack'); hm.remove();
          pre.children[1].classList.add('err');
          await out(con, "TypeError: 'tuple' object does not support item assignment", true);
          for (const c of pre.children) if (c !== pre.children[0] && c !== pre.children[1]) c.style.opacity = .4;
        } else {
          const W = vitrine([...T.t, T.x]);
          V.c.classList.add('old');
          const row = h('div', {}, W.c, h('div', {class:'tlab'}, 't (новый кортеж)'));
          col.append(row); K.appear(row); await K.wait(300);
          await flyFrom(W.its[3], pre.children[1], 520); K.pop(W.c, 1.05); await K.wait(300);
        }
      };
    }
    const box = K.choose(g, st, T.opts, T.disp || T.out, async ok => {
      await run();
      if (T.out !== '!!TypeError'){ markLn(pre, pre.children.length - 1); await out(con, T.out); }
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Посмотрите на витрину-кортеж.', done, 2600);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Кортеж — витрина под замком: смотреть можно, менять нельзя.');
  }
  g.start();
}});

/* ===================== 5-21 Охотник за багами (исключения) ===================== */
K.css('kg-ex-css', `
.kg-ex .cw{position:relative;max-width:520px;margin:0 auto}
.kg-ex .cw pre.pc{margin:0 auto}
.kg-ex pre.pc.tap .ln{cursor:pointer}
@media (hover:hover){ .kg-ex pre.pc.tap .ln:hover{background:rgba(56,189,248,.2)} }
.kg-ex pre.pc .ln.bad{background:rgba(239,68,68,.36);box-shadow:inset 3px 0 0 #ef4444}
.kg-ex pre.pc .ln.miss{box-shadow:inset 0 0 0 2px #f87171}
.kg-ex pre.pc .ln.catch{background:rgba(34,197,94,.3);box-shadow:inset 3px 0 0 #22c55e}
.kg-ex pre.pc .ln.pass{background:rgba(148,163,184,.25)}
.kg-ex pre.pc .ln.dead{opacity:.35}
.kg-ex .bug{position:absolute;left:0;top:0;font-size:24px;line-height:1;z-index:3;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
.kg-ex .bug i{display:inline-block;font-style:normal}
.kg-ex .stk{position:absolute;left:0;top:0;z-index:2;padding:3px 9px;border-radius:8px;background:#ef4444;color:#fff;font:800 13px "JetBrains Mono",ui-monospace,monospace;white-space:nowrap;box-shadow:0 4px 10px rgba(239,68,68,.35);pointer-events:none}
.kg-ex .stk.ok{background:#16a34a;box-shadow:0 4px 10px rgba(22,163,74,.35)}
.kg-ex .outbox .er{color:#f87171}
.kg-ex .outbox .mt{color:#94a3b8}
@container (max-width:520px){ .kg-ex .stk{font-size:11.5px;padding:2px 7px} .kg-ex .bug{font-size:20px} .kg-ex .kg-btns.k2 .kg-opt code{font-size:12px} }
`);
/* «В какой строке упадёт?»: код, строка ошибки, исключение, сообщение, ход выполнения [строка, вывод] */
const EXL = [
  () => { const a = K.rint(3, 9); return {code:`a = ${a}\nb = a - ${a}\nprint("a =", a)\nprint(a / b)\nprint("конец")`, eln:3, err:'ZeroDivisionError', msg:'division by zero', trace:[[0], [1], [2, `a = ${a}`], [3]], why:`b = ${a} − ${a} = 0, а делить на ноль нельзя.`}; },
  () => { const n = K.rint(2, 9), [v, V] = K.pick([['count', 'Count'], ['total', 'Total'], ['score', 'Score']]); return {code:`${v} = ${n}\nprint(${v} * 2)\nprint(${V} + 1)\nprint("готово")`, eln:2, err:'NameError', msg:`name '${V}' is not defined`, trace:[[0], [1, String(2 * n)], [2]], why:`Python различает большие и маленькие буквы: <code>${v}</code> и <code>${V}</code> — разные имена, а <code>${V}</code> никто не создал.`}; },
  () => { const nm = K.pick(['Ali', 'Aru', 'Dana', 'Erlan']), ag = K.rint(15, 17); return {code:`name = "${nm}"\nage = ${ag}\nprint(name, age)\nprint(name + age)`, eln:3, err:'TypeError', msg:'can only concatenate str (not "int") to str', trace:[[0], [1], [2, `${nm} ${ag}`], [3]], why:'Строку нельзя сложить с числом. Можно <code>name + str(age)</code> или <code>print(name, age)</code>.'}; },
  () => { const s = K.pick(['12a', '3.5', 'abc', '7 8']); return {code:`s = "${s}"\nprint(len(s))\nx = int(s)\nprint(x + 1)`, eln:2, err:'ValueError', msg:`invalid literal for int() with base 10: '${s}'`, trace:[[0], [1, String(s.length)], [2]], why:`Строку <code>"${s}"</code> нельзя превратить в целое число — ValueError.`}; },
  () => { const a = K.sample(span(1, 10), 3); return {code:`a = [${a.join(', ')}]\nfor i in range(4):\n    print(a[i])\nprint("конец")`, eln:2, err:'IndexError', msg:'list index out of range', trace:[[0], [1], [2, String(a[0])], [1], [2, String(a[1])], [1], [2, String(a[2])], [1], [2]], why:'В списке 3 элемента (индексы 0–2), а <code>range(4)</code> доходит до индекса 3. Три числа успеют напечататься.'}; },
  () => { const [x, y] = K.sample(span(1, 10), 2); return {code:`d = {"a": ${x}, "b": ${y}}\nprint(d["a"])\nprint(d["c"])\nprint(d["b"])`, eln:2, err:'KeyError', msg:"'c'", trace:[[0], [1, String(x)], [2]], why:'Ключа <code>"c"</code> в словаре нет — KeyError. Строка ниже уже не выполнится.'}; },
  () => { const t = K.sample(span(1, 10), 3); return {code:`t = (${t.join(', ')})\nprint(t[0])\nt[0] = ${K.rint(11, 20)}\nprint(t)`, eln:2, err:'TypeError', msg:"'tuple' object does not support item assignment", trace:[[0], [1, String(t[0])], [2]], why:'Кортеж менять нельзя — TypeError.'}; },
  () => ({code:'a = []\nprint(len(a))\nprint(sum(a) / len(a))', eln:2, err:'ZeroDivisionError', msg:'division by zero', trace:[[0], [1, '0'], [2]], why:'Список пустой: <code>len(a)</code> = 0, получается деление на ноль.'}),
];
/* «Какая ошибка?»: код, исключение, строка, пояснение, сообщение (для ошибок во время работы) */
const EXT = [
  ['x = 5\nif x = 5:\n    print("да")', 'SyntaxError', 1, 'В условии нужно <code>==</code> (сравнение), а не <code>=</code> (присваивание). Программа даже не запустится.'],
  ['print("привет"', 'SyntaxError', 0, 'Не закрыта скобка — нарушен синтаксис, программа не запустится.'],
  ['for i in range(3)\n    print(i)', 'SyntaxError', 0, 'После <code>for ...</code> нужно двоеточие.'],
  ['if 5 > 3:\nprint("да")', 'IndentationError', 1, 'Тело if должно быть с отступом — IndentationError.'],
  ['x = 10\nprint(X)', 'NameError', 1, 'Переменной <code>X</code> (с большой буквы) нет.', "name 'X' is not defined"],
  ['print("5" + 3)', 'TypeError', 0, 'Строку нельзя сложить с числом — неподходящий тип.', 'can only concatenate str (not "int") to str'],
  ['n = len(2024)', 'TypeError', 0, 'У числа нет длины: <code>len()</code> работает со строками и списками.', "object of type 'int' has no len()"],
  ['x = int("abc")', 'ValueError', 0, 'Тип правильный (строка), но значение не похоже на число — ValueError.', "invalid literal for int() with base 10: 'abc'"],
  ['x = int("3.5")', 'ValueError', 0, '<code>int()</code> не понимает строку с дробью — ValueError. Сначала <code>float()</code>, потом <code>int()</code>.', "invalid literal for int() with base 10: '3.5'"],
  ['x = 0\nprint(10 / x)', 'ZeroDivisionError', 1, 'Деление на ноль.', 'division by zero'],
  ['print(7 % 0)', 'ZeroDivisionError', 0, 'Остаток от деления на 0 тоже даёт ZeroDivisionError.', 'integer modulo by zero'],
  ['a = [1, 2]\nprint(a[2])', 'IndexError', 1, 'У списка из двух элементов индексы 0 и 1.', 'list index out of range'],
  ['s = "кот"\nprint(s[3])', 'IndexError', 1, 'В строке «кот» индексы 0–2.', 'string index out of range'],
  ['d = {"a": 1}\nprint(d["b"])', 'KeyError', 1, 'Ключа <code>"b"</code> в словаре нет.', "'b'"],
  ['f = open("nofile.txt")', 'FileNotFoundError', 0, 'Режим чтения требует, чтобы файл существовал.', "[Errno 2] No such file or directory: 'nofile.txt'"],
  ['def f(n):\n    return f(n + 1)\n\nf(1)', 'RecursionError', 1, 'Нет базового случая — рекурсия не заканчивается, и Python её останавливает.', 'maximum recursion depth exceeded'],
];
const ENEAR = {SyntaxError:['IndentationError', 'NameError', 'ValueError'], IndentationError:['SyntaxError', 'NameError', 'TypeError'], NameError:['SyntaxError', 'ValueError', 'TypeError'],
  TypeError:['ValueError', 'SyntaxError', 'NameError'], ValueError:['TypeError', 'SyntaxError', 'NameError'], ZeroDivisionError:['ValueError', 'TypeError', 'IndexError'],
  IndexError:['KeyError', 'ValueError', 'TypeError'], KeyError:['IndexError', 'NameError', 'ValueError'], FileNotFoundError:['NameError', 'ValueError', 'KeyError'], RecursionError:['SyntaxError', 'NameError', 'IndexError']};
function exLine(){ const T = K.pick(EXL)(), outs = T.trace.filter(x => x[1] != null).map(x => x[1]); return {...T, outs, out:(outs.length ? outs.join('\n') + '\n' : '') + '!!' + T.err}; }
function exType(){ const [code, err, ln, why, msg] = K.pick(EXT); return {code, err, ln, why, msg, out:'!!' + err, opts:shuffle([err, ...ENEAR[err]])}; }
const EXE = [['x = 10 / 0', 'ZeroDivisionError'], ['x = int("abc")', 'ValueError'], ['x = [1, 2][5]', 'IndexError'], ['x = {"a": 1}["b"]', 'KeyError']];
const lines = a => a.filter(x => x != null).join('\n');
/* try/except: код, ход выполнения [строка, вывод, метка], вывод, варианты */
function exTry(kind = K.pick(['caught', 'noerr', 'two', 'loop', 'raise'])){
  const J = a => a.filter(x => x != null).join('\n');
  if (kind === 'caught'){
    const [stmt, err] = K.pick(EXE), fin = Math.random() < .6, after = !fin || Math.random() < .5;
    const code = lines(['try:', '    print("A")', '    ' + stmt, '    print("B")', `except ${err}:`, '    print("C")', fin ? 'finally:' : null, fin ? '    print("D")' : null, after ? 'print("E")' : null]);
    const f = fin ? 'D' : null, e = after ? 'E' : null, ae = fin ? 8 : 6;
    const trace = [[0], [1, 'A'], [2, null, 'err'], [4, null, 'catch'], [5, 'C'], ...(fin ? [[6], [7, 'D']] : []), ...(after ? [[ae, 'E']] : [])];
    return {kind, code, trace, err, out:J(['A', 'C', f, e]), opts:fill4(J(['A', 'C', f, e]), [J(['A', 'B', 'C', f, e]), J(['C', f, e]), J(['A', 'B', f, e]), J(['A', f, e])]),
      why:`В строке 3 возникает ${err}: строка <code>print("B")</code> пропускается, выполняется except.` + (fin ? ' Блок finally выполняется всегда.' : ' После обработки программа идёт дальше.')};
  }
  if (kind === 'noerr'){
    const q = K.rint(2, 5), m = K.rint(2, 9), fin = Math.random() < .5, v = m + '.0';
    const code = lines(['try:', '    print("A")', `    x = ${q * m} / ${q}`, '    print(x)', 'except ZeroDivisionError:', '    print("C")', 'else:', '    print("B")', fin ? 'finally:' : null, fin ? '    print("D")' : null]);
    const f = fin ? 'D' : null;
    const trace = [[0], [1, 'A'], [2], [3, v], [4, null, 'pass'], [6], [7, 'B'], ...(fin ? [[8], [9, 'D']] : [])];
    return {kind, code, trace, out:J(['A', v, 'B', f]), opts:fill4(J(['A', v, 'B', f]), [J(['A', v, 'C', 'B', f]), J(['A', v, f]), J(['A', String(m), 'B', f]), J(['A', v, 'C', f])]),
      why:'Ошибки не было, поэтому except пропускается, а <b>else</b> выполняется. <code>/</code> всегда даёт дробное число: ' + v + '.' + (fin ? ' finally выполняется всегда.' : '')};
  }
  if (kind === 'two'){
    const [stmt, err] = K.pick(EXE.filter(x => x[1] !== 'ZeroDivisionError')), other = K.pick(['ZeroDivisionError', 'TypeError', 'NameError']);
    const code = lines(['try:', '    print("A")', '    ' + stmt, '    print("B")', `except ${other}:`, '    print("C")', `except ${err}:`, '    print("D")', 'print("E")']);
    const trace = [[0], [1, 'A'], [2, null, 'err'], [4, null, 'skip'], [6, null, 'catch'], [7, 'D'], [8, 'E']];
    return {kind, code, trace, err, out:J(['A', 'D', 'E']), opts:fill4(J(['A', 'D', 'E']), [J(['A', 'C', 'E']), J(['A', 'C', 'D', 'E']), J(['A', 'B', 'D', 'E']), J(['A', 'E'])]),
      why:`Возникает ${err}. Python проверяет блоки except сверху вниз: ${other} не подходит, а <code>except ${err}</code> подходит — печатается D.`};
  }
  if (kind === 'loop'){
    const xs = K.sample([1, 2, 4, 5, 10], 3), z = K.rint(1, 2); xs.splice(z, 0, 0);
    const code = `a = [${xs.join(', ')}]\nfor x in a:\n    try:\n        print(20 // x)\n    except ZeroDivisionError:\n        print("ноль")`;
    const res = xs.map(x => x ? String(20 / x) : 'ноль'), trace = [[0]];
    for (const x of xs){ trace.push([1], [2]); if (x) trace.push([3, String(20 / x)]); else trace.push([3, null, 'err'], [4, null, 'catch'], [5, 'ноль']); }
    return {kind, code, trace, err:'ZeroDivisionError', out:res.join('\n'), opts:fill4(res.join('\n'), [res.slice(0, z + 1).join('\n'), res.filter(x => x !== 'ноль').join('\n'), res.slice(0, z).join('\n') + '\nОшибка'], () => res.map(x => x === 'ноль' ? '0' : x).join('\n')),
      why:'Ошибка поймана внутри цикла: except печатает «ноль», и цикл <b>продолжается</b> со следующего числа.'};
  }
  const neg = Math.random() < .6, n = neg ? -K.rint(1, 9) : K.rint(1, 9), w = K.pick(['минус', 'n < 0']);
  const code = `n = ${n}\ntry:\n    if n < 0:\n        raise ValueError("${w}")\n    print("ок")\nexcept ValueError as e:\n    print("Ошибка:", e)`;
  const out = neg ? 'Ошибка: ' + w : 'ок';
  const trace = neg ? [[0], [1], [2], [3, null, 'err'], [5, null, 'catch'], [6, out]] : [[0], [1], [2], [4, 'ок']];
  return {kind, code, trace, err:'ValueError', out, opts:fill4(out, ['ок', 'Ошибка: ' + w, 'Ошибка: ValueError', `ValueError: ${w}`, 'ок\nОшибка: ' + w]),
    why:neg ? '<code>raise</code> вызывает исключение вручную; <code>except ValueError as e</code> ловит его, а <code>e</code> — текст сообщения.' : 'n не меньше нуля — raise не выполняется, исключения нет, блок except пропускается.'};
}
const indent = s => s.split('\n').map(l => '    ' + l).join('\n');
PYT.exc = [function exLinePy(){ const T = exLine(); return [{code:T.code, out:T.out}, {code:`try:\n${indent(T.code)}\nexcept Exception as e:\n    print(type(e).__name__ + ": " + str(e))`, out:(T.outs.length ? T.outs.join('\n') + '\n' : '') + `${T.err}: ${T.msg}`}]; },
  function exTypePy(){ const T = exType(); return [{code:T.code, out:T.out, opts:T.opts.map(o => '!!' + o)}, T.msg ? {code:`try:\n${indent(T.code)}\nexcept Exception as e:\n    print(type(e).__name__ + ": " + str(e))`, out:`${T.err}: ${T.msg}`} : {skip:1}]; },
  ...['caught', 'noerr', 'two', 'loop', 'raise'].map(k => function exTryPy(){ return exTry(k); })];

ENT.game('exc', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-ex', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.lq = shuffle(EXL.map((_, i) => i)); st.tq = shuffle(EXT.map((_, i) => i)); st.yq = shuffle(['caught', 'noerr', 'two', 'loop', 'raise']);
    const plan = ['line', 'type', 'try', 'line', 'try', 'type', 'line', 'try'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({line, type, tryTask})[kind === 'try' ? 'tryTask' : kind](next); },
      () => g.finish({say:'Ошибка во время работы останавливает программу на своей строке. <code>try</code> / <code>except</code> ловит исключение, <code>else</code> работает, если ошибки не было, а <code>finally</code> — всегда.'}));
  }
  /* место справа от текста строки внутри обёртки */
  function spot(cw, ln){
    const a = cw.getBoundingClientRect(), b = ln.getBoundingClientRect(), r = document.createRange();
    r.selectNodeContents(ln);
    const t = r.getBoundingClientRect(), right = t.width ? Math.min(t.right, b.right - 34) : b.left + 24;
    return [right - a.left + 8, b.top - a.top + b.height / 2];
  }
  function bugAt(cw, ln){
    const [x0, y] = spot(cw, ln), x = Math.min(x0, cw.clientWidth - 28), b = h('span', {class:'bug'}, h('i', {}, '🐞'));
    b.style.transform = `translate(${x}px, ${y - 13}px)`; cw.append(b);
    K.anim(b.firstChild, [{transform:'scale(0) rotate(-90deg)'}, {transform:'scale(1.4) rotate(15deg)'}, {transform:'none'}], {duration:420, easing:'ease-out'});
    return b;
  }
  async function bugMove(cw, b, ln){
    const [x0, y] = spot(cw, ln), x = Math.min(x0, cw.clientWidth - 28), from = b.style.transform, to = `translate(${x}px, ${y - 13}px)`;
    await K.anim(b, [{transform:from}, {transform:to}], {duration:620, easing:'cubic-bezier(.5,0,.3,1.3)'});
    b.style.transform = to;
  }
  function sticker(cw, ln, text, ok){
    const [x, y] = spot(cw, ln), s = h('span', {class:'stk' + (ok ? ' ok' : '')}, text);
    cw.append(s);
    let sx = x + 30, sy = y - 12;
    const W = cw.clientWidth, sw = s.offsetWidth;
    if (sx + sw > W){ sx = Math.max(0, W - sw); sy = y + 14; }
    s.style.transform = `translate(${sx}px, ${sy}px)`;
    K.anim(s, [{opacity:0, transform:s.style.transform + ' scale(.5)'}, {opacity:1, transform:s.style.transform}], {duration:300, easing:'cubic-bezier(.3,1.4,.6,1)'});
    return s;
  }
  const say = async (con, text, cls) => { const s = h('span', {class:cls || ''}); con.append(s); await typeAdd(s, text, cls ? 14 : 24); };

  /* ---------- в какой строке упадёт ---------- */
  function line(done){
    const T = EXL[st.lq.pop()](), pre = pyCode(T.code), cw = h('div', {class:'cw'}, pre), con = h('div', {class:'outbox'});
    pre.classList.add('tap');
    F.ask.textContent = 'В какой строке программа остановится с ошибкой? Нажмите на эту строку';
    F.scene.append(cw, con);
    const L = [...pre.children];
    L.forEach((ln, i) => {
      K.tt(ln, i === T.eln);
      ln.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock(); pre.classList.remove('tap');
        const ok = i === T.eln;
        if (!ok){ ln.classList.add('miss'); K.shake(ln); }
        for (const [k, o] of T.trace){ markLn(pre, k); await K.wait(330); if (o != null) await say(con, o + '\n'); }
        markLn(pre, -1); L[T.eln].classList.add('bad'); K.shake(L[T.eln]);
        const b = bugAt(cw, L[T.eln]); sticker(cw, L[T.eln], T.err);
        await K.wait(300);
        await say(con, `${T.err}: ${T.msg}`, 'er');
        L.forEach((x, j) => { if (j > T.eln && !(T.trace.some(t => t[0] === j))) x.classList.add('dead'); });
        K.pop(b, 1.2);
        F.note.innerHTML = `Строка ${T.eln + 1}: <b>${T.err}</b>. ${T.why}` + (L.length > T.eln + 1 ? ' После ошибки программа останавливается — строки ниже не выполняются.' : '');
        K.after(g, st, ok, 'Баг найден!', `Ошибка в строке ${T.eln + 1}.`, done, 2600);
      });
    });
    g.say('Мысленно выполняйте программу сверху вниз. Где Python споткнётся первым?');
  }

  /* ---------- какая ошибка ---------- */
  function type(done){
    const [code, err, ln, why, msg] = EXT[st.tq.pop()], pre = pyCode(code), cw = h('div', {class:'cw'}, pre), con = h('div', {class:'outbox'});
    F.ask.textContent = 'Какая ошибка возникнет?';
    F.scene.append(cw, con);
    const opts = shuffle([err, ...ENEAR[err]]);
    const box = K.choose(g, st, opts, err, async ok => {
      const L = [...pre.children], syn = !msg;
      if (!syn && err !== 'RecursionError') for (let k = 0; k < ln; k++){ markLn(pre, k); await K.wait(330); }
      if (err === 'RecursionError'){ markLn(pre, 3); await K.wait(330); }
      markLn(pre, -1); L[ln].classList.add('bad');
      const b = bugAt(cw, L[ln]); sticker(cw, L[ln], err); K.shake(L[ln]);
      await K.wait(300);
      await say(con, syn ? `${err}: программа не запустилась\n` : `${err}: ${msg}`, 'er');
      if (syn) await say(con, 'Python проверяет синтаксис до запуска — не выполнилась ни одна строка.', 'mt');
      K.pop(b, 1.2);
      F.note.innerHTML = why;
      K.after(g, st, ok, 'Верно!', `Это ${err}.`, done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono', 'k2');
    F.area.append(box);
    g.say(K.pick(['SyntaxError — ошибка в записи, программа не запустится. Остальные возникают во время работы.', 'TypeError — не тот тип, ValueError — тип тот, но значение не подходит.']));
  }

  /* ---------- try / except ---------- */
  function tryTask(done){
    const T = exTry(st.yq.pop()), pre = pyCode(T.code), cw = h('div', {class:'cw'}, pre), con = h('div', {class:'outbox'});
    F.ask.textContent = 'Что выведет программа?';
    F.scene.append(cw, con);
    const box = K.choose(g, st, T.opts, T.out, async ok => {
      const L = [...pre.children];
      let bug = null, tag = null;
      for (const [k, o, t] of T.trace){
        markLn(pre, k); await K.wait(t ? 260 : 360);
        if (t === 'err'){ L[k].classList.add('bad'); bug = bugAt(cw, L[k]); tag = sticker(cw, L[k], T.err); K.shake(L[k]); await K.wait(650); }
        else if (t === 'skip'){ L[k].classList.add('pass'); K.shake(L[k]); await K.wait(450); }
        else if (t === 'catch'){
          L[k].classList.add('catch');
          if (tag) tag.remove();
          if (bug){ await bugMove(cw, bug, L[k]); tag = sticker(cw, L[k], 'поймано!', true); }
          await K.wait(380);
        } else if (t === 'pass'){ L[k].classList.add('pass'); await K.wait(250); }
        if (o != null) await say(con, o + '\n');
        if (t === 'catch' && T.kind === 'loop'){ await K.wait(250); bug.remove(); bug = null; tag.remove(); tag = null; L.forEach(x => x.classList.remove('bad', 'catch')); }
      }
      markLn(pre, -1);
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', 'Проследите путь выполнения: красная строка — ошибка, зелёная — где её поймали.', done, 2800);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('После ошибки в try оставшиеся строки try пропускаются, и Python ищет подходящий except.');
  }
  g.start();
}});

/* ===================== 5-4 Детектив переменных: трассировка программ ===================== */
K.css('kg-dt5-css', `
.kg-dt5 .wr5{display:flex;gap:14px;justify-content:center;align-items:flex-start;flex-wrap:wrap;max-width:640px;margin:0 auto}
.kg-dt5 .wr5 pre.pc{flex:1 1 260px;margin:0;max-width:330px}
.kg-dt5 .sd5{flex:0 1 230px;display:flex;flex-direction:column;gap:8px;align-items:stretch;min-width:0}
.kg-dt5 .vr5{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.kg-dt5 .vx5{display:flex;flex-direction:column;align-items:center;min-width:52px;border:2px solid var(--line);border-radius:10px;padding:2px 8px 4px;background:var(--card);transition:border-color .25s,background .25s}
.kg-dt5 .vx5 small{font:700 12px/1.4 "JetBrains Mono",ui-monospace,monospace;color:var(--mut)}
.kg-dt5 .vx5 b{font:800 19px/1.2 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:23px;white-space:nowrap}
.kg-dt5 .vx5.ch{border-color:#f59e0b;background:rgba(245,158,11,.16)}
.kg-dt5 .con5{background:#0f172a;color:#a7f3d0;border-radius:10px;padding:6px 10px;min-height:22px;font:700 15px/1.4 "JetBrains Mono",ui-monospace,monospace;white-space:pre-wrap;font-variant-ligatures:none}
.kg-dt5 .con5::before{content:'>>> вывод';display:block;font:600 11px/1.3 "Golos Text",sans-serif;color:#64748b}
.kg-dt5 .cnt5{text-align:center;font-weight:800;font-size:15px;min-height:22px}
.kg-dt5 .cnt5 b{color:#7c3aed;font-size:19px}
.kg-dt5 .loop5{display:inline-block;margin-right:4px}
.kg-dt5 .loop5.sp{animation:kgdt-sp .5s ease-in-out}
@keyframes kgdt-sp{to{transform:rotate(360deg)}}
.kg-dt5 table.trc5{border-collapse:collapse;margin:8px auto 0;font:700 14px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-dt5 .trc5 th,.kg-dt5 .trc5 td{border:1px solid var(--line);padding:4px 10px;text-align:center;min-width:34px}
.kg-dt5 .trc5 th{background:var(--soft);font-size:12.5px;color:var(--mut)}
.kg-dt5 .trc5 tr.hid{opacity:0}
.kg-dt5 .trc5 tr.in{animation:kgdt-in .35s ease-out}
@keyframes kgdt-in{from{opacity:0;transform:translateY(-6px)}}
.kg-dt5 .trc5 td.q5{background:rgba(124,58,237,.14);color:#7c3aed}
.kg-dt5 .ls5{display:flex;justify-content:center;gap:5px;flex-wrap:wrap;margin:16px auto 6px;position:relative}
.kg-dt5 .ls5 span{position:relative;min-width:34px;height:36px;display:grid;place-items:center;border:2px solid var(--line);border-radius:9px;background:var(--card);font:800 17px/1 "JetBrains Mono",ui-monospace,monospace;transition:border-color .2s,background .2s}
.kg-dt5 .ls5 span.cur{border-color:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,.3)}
.kg-dt5 .ls5 span.cur::before{content:'▼';position:absolute;top:-17px;left:50%;transform:translateX(-50%);font-size:12px;color:#f59e0b}
.kg-dt5 .ls5 span.yes{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-dt5 .ls5 span.mis{border-style:dashed;color:var(--mut)}
.kg-dt5 .ch5{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px;margin:8px auto 0;font:800 16px/1 "JetBrains Mono",ui-monospace,monospace}
.kg-dt5 .ch5 span{padding:5px 9px;border-radius:9px;border:2px solid #7c3aed;background:rgba(124,58,237,.1)}
.kg-dt5 .ch5 i{font-style:normal;color:var(--mut)}
@container (max-width:520px){
  .kg-dt5 .wr5{gap:8px}
  .kg-dt5 .wr5 pre.pc{max-width:100%}
  .kg-dt5 .sd5{flex:1 1 100%}
  .kg-dt5 .vx5{min-width:44px;padding:2px 6px 3px}
  .kg-dt5 .vx5 b{font-size:16px;min-height:20px}
  .kg-dt5 .con5{font-size:13.5px}
  .kg-dt5 .trc5 th,.kg-dt5 .trc5 td{padding:3px 6px;min-width:26px;font-size:13px}
  .kg-dt5 .ls5 span{min-width:28px;height:32px;font-size:15px}
  .kg-dt5 .kg-btns.one5{grid-template-columns:minmax(0,1fr)}
}
`);
/* программы-шаблоны: код и запись выполнения по шагам {l — строка, v — переменные, it — начало повтора, out — вывод} */
function prog5(kind){
  const S = [], v = {}, put = (l, o = {}) => S.push(Object.assign({l, v:Object.assign({}, v)}, o));
  let code, out, wrong = [], names, lim, vk;
  if (kind === 'sum'){
    const a = K.rint(1, 3), b = a + K.rint(3, 5);
    code = `s = 0\nfor i in range(${a}, ${b}):\n    s = s + i\nprint(s)`; names = ['s', 'i'];
    v.s = 0; put(0);
    for (let i = a; i < b; i++){ v.i = i; put(1, {it:true}); v.s += i; put(2); }
    out = String(v.s); put(3, {out, ex:true}); wrong = [v.s + b, v.s - (b - 1), v.s - a];
  } else if (kind === 'fact'){
    const n = K.rint(3, 5);
    code = `p = 1\nfor i in range(1, ${n + 1}):\n    p = p * i\nprint(p)`; names = ['p', 'i'];
    v.p = 1; put(0);
    for (let i = 1; i <= n; i++){ v.i = i; put(1, {it:true}); v.p *= i; put(2); }
    out = String(v.p); put(3, {out, ex:true}); wrong = [v.p / n, v.p * (n + 1), n * (n + 1) / 2];
  } else if (kind === 'dbl'){
    const x0 = K.rint(1, 5), L = K.rint(20, 70);
    code = `x = ${x0}\nk = 0\nwhile x < ${L}:\n    x = x * 2\n    k = k + 1\nprint(x, k)`; names = ['x', 'k']; vk = 'x';
    v.x = x0; put(0); v.k = 0; put(1);
    while (v.x < L){ put(2, {it:true}); v.x *= 2; put(3); v.k++; put(4); }
    put(2, {ex:true}); out = `${v.x} ${v.k}`; put(5, {out}); wrong = [`${v.x / 2} ${v.k - 1}`, `${v.x} ${v.k - 1}`, `${v.x * 2} ${v.k + 1}`, `${v.x / 2} ${v.k}`];
  } else if (kind === 'dig'){
    const n0 = K.rint(102, 989);
    code = `n = ${n0}\ns = 0\nwhile n > 0:\n    s = s + n % 10\n    n = n // 10\nprint(s)`; names = ['n', 's']; vk = 'n';
    v.n = n0; put(0); v.s = 0; put(1);
    while (v.n > 0){ put(2, {it:true}); v.s += v.n % 10; put(3); v.n = Math.floor(v.n / 10); put(4); }
    put(2, {ex:true}); out = String(v.s); put(5, {out}); wrong = [String(n0).length, n0 % 10, v.s - n0 % 10, [...String(n0)].reduce((p, d) => p * +d, 1)];
  } else if (kind === 'gcd'){
    let A, B;
    for (let t = 0; t < 100; t++){ A = K.rint(8, 40); B = K.rint(8, 40); let a = A, b = B, c = 0; while (a !== b && c < 9){ if (a > b) a -= b; else b -= a; c++; } if (A !== B && c >= 2 && c <= 6) break; }
    code = `a = ${A}\nb = ${B}\nwhile a != b:\n    if a > b:\n        a = a - b\n    else:\n        b = b - a\nprint(a)`; names = ['a', 'b']; vk = 'a';
    v.a = A; put(0); v.b = B; put(1);
    while (v.a !== v.b){ put(2, {it:true}); put(3); if (v.a > v.b){ v.a -= v.b; put(4); } else { put(5); v.b -= v.a; put(6); } }
    put(2, {ex:true}); out = String(v.a); put(7, {out}); wrong = [Math.min(A, B), Math.abs(A - B), v.a * 2, 1];
  } else {
    const d = K.rint(2, 4), n0 = K.rint(7, 15);
    code = `n = ${n0}\nc = 0\nwhile n > 0:\n    n = n - ${d}\n    c = c + 1\nprint(c)`; names = ['n', 'c']; vk = 'n';
    v.n = n0; put(0); v.c = 0; put(1);
    while (v.n > 0){ put(2, {it:true}); v.n -= d; put(3); v.c++; put(4); }
    put(2, {ex:true}); out = String(v.c); put(5, {out}); wrong = [Math.floor(n0 / d), v.c + 1, n0 - d, v.c - 1];
  }
  const its = S.filter(s => s.it).length;
  /* значения переменных в конце каждого повтора */
  const itIdx = S.map((x, i) => x.it ? i : -1).filter(i => i >= 0), ex = S.findIndex(x => x.ex);
  const ends = itIdx.map((i, k) => S[(k + 1 < itIdx.length ? itIdx[k + 1] : ex) - 1].v);
  return {kind, code, S, out, wrong:wrong.map(String), names, its, ends, vk};
}
const vars5 = names => { const B = {}; const el = h('div', {class:'vr5'}, ...names.map(n => (B[n] = h('div', {class:'vx5'}, h('small', {}, n), h('b', {}, '—'))))); return {el, B}; };
/* значок летит от элемента к элементу */
async function fly5(root, from, to, text){
  if (!from.isConnected || !to.isConnected) return;
  const c = h('span', {class:'chip7 kg-ghost', style:'display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 13px/22px "JetBrains Mono",monospace;white-space:nowrap;pointer-events:none'}, text);
  K.layer(root).append(c);
  const r = from.getBoundingClientRect(), w = c.offsetWidth, hh = c.offsetHeight;
  Object.assign(c.style, {left:r.left + r.width / 2 - w / 2 + 'px', top:r.top + r.height / 2 - hh / 2 + 'px', width:w + 'px', height:hh + 'px'});
  c._r = c.getBoundingClientRect(); c._root = root;
  await K.fly(null, to, root, {ghost:c, duration:480, arc:26});
  K.pop(to);
}

ENT.game('detective', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-dt5', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    K.seq(g, ['final', 'iters', 'table', 'after', 'swap', 'count', 'order', 'bug'], (kind, next) => { st.busy = false; F.clear(); ({final, iters, table, after:afterK, swap, count, order, bug})[kind](next); },
      () => g.finish({say:'Трассировка — выполнение программы «вручную»: строка за строкой записываем, как меняются переменные. Так можно найти и ответ, и ошибку.'}));
  }
  const opt = (right, wrong, more) => fill4(right, wrong.filter(x => x !== String(right)), more);
  /* сцена: код слева, переменные и консоль справа */
  function scene(P){
    const pre = pyCode(P.code), V = vars5(P.names), con = h('div', {class:'con5'}), side = h('div', {class:'sd5'}, V.el, con);
    F.scene.append(h('div', {class:'wr5'}, pre, side));
    return {pre, V, con, side};
  }
  async function run(P, Sc, o = {}){
    const ms = o.ms || (P.S.length > 26 ? 150 : 260), upto = o.upto != null ? o.upto : P.S.length;
    let it = 0;
    for (let i = 0; i < upto; i++){
      const s = P.S[i];
      markLn(Sc.pre, s.l);
      if (s.it){ it++; if (o.onIt) o.onIt(it); }
      for (const n of P.names){
        const b = Sc.V.B[n], val = s.v[n] == null ? '—' : String(s.v[n]);
        if (b.lastChild.textContent !== val){ b.lastChild.textContent = val; b.classList.add('ch'); K.pop(b.lastChild, 1.25); setTimeout(() => b.classList.remove('ch'), ms); }
      }
      if (s.out != null){ await typeOut(Sc.con, s.out, 40); }
      await K.wait(ms);
    }
    if (o.keep !== true) markLn(Sc.pre, -1);
  }
  /* ---------- что выведет ---------- */
  function final(done){
    const P = prog5(K.pick(['sum', 'fact', 'dbl', 'dig', 'gcd']));
    F.ask.innerHTML = 'Что выведет программа?';
    const Sc = scene(P);
    const box = K.choose(g, st, opt(P.out, P.wrong, () => +P.out.split(' ')[0] + K.pick([1, -1, 2])), P.out, async ok => {
      await run(P, Sc);
      F.note.innerHTML = `Проходим строки по порядку и записываем каждое изменение переменных. После ${P.its} ${K.plural(P.its, ['повтора', 'повторов', 'повторов'])} цикла программа печатает <b>${P.out}</b>.`;
      K.after(g, st, ok, 'Верно!', `Программа выведет ${P.out}.`, done, 2600);
    });
    box.classList.add('mono'); F.area.append(box);
    g.say('Следите за каждой переменной после каждой строки.');
  }
  /* ---------- сколько повторов ---------- */
  function iters(done){
    const P = prog5(K.pick(['dbl', 'dig', 'gcd', 'dec']));
    F.ask.innerHTML = 'Сколько раз выполнится тело цикла <code>while</code>?';
    const Sc = scene(P), cnt = h('div', {class:'cnt5'});
    Sc.side.append(cnt);
    const box = K.choose(g, st, opt(P.its, [P.its + 1, P.its - 1, P.its + 2].filter(x => x >= 0)), String(P.its), async ok => {
      const lp = h('span', {class:'loop5'}, '🔁'), b = h('b', {}, '0'); cnt.replaceChildren(lp, 'повторов: ', b);
      await run(P, Sc, {onIt:k => { b.textContent = k; K.pop(b, 1.3); lp.classList.remove('sp'); void lp.offsetWidth; lp.classList.add('sp'); }});
      F.note.innerHTML = `Условие проверяется перед каждым повтором. Оно было истинным ${P.its} ${K.plural(P.its, ['раз', 'раза', 'раз'])}, а в последний раз стало ложным — цикл закончился.`;
      K.after(g, st, ok, 'Верно!', `Тело цикла выполнится ${P.its} ${K.plural(P.its, ['раз', 'раза', 'раз'])}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Считайте, сколько раз условие окажется истинным.');
  }
  /* ---------- пропуск в таблице трассировки ---------- */
  function table(done){
    const P = prog5(K.pick(['sum', 'fact', 'dbl', 'dig']));
    const cols = P.names, rows = P.ends.map((v, i) => [String(i + 1), ...cols.map(n => String(v[n]))]);
    const qr = K.rint(1, rows.length - 1), qcc = P.kind === 'sum' || P.kind === 'fact' ? 1 : K.rint(1, 2), right = rows[qr][qcc];
    F.ask.innerHTML = 'Таблица трассировки показывает значения после каждого повтора цикла. Какое число скрыто под «?»';
    F.scene.append(pyCode(P.code));
    const t = h('table', {class:'trc5'}, h('tr', {}, h('th', {}, 'повтор'), ...cols.map(n => h('th', {}, n))));
    const trs = rows.map((r, i) => h('tr', {}, ...r.map((x, j) => h('td', {class:i === qr && j === qcc ? 'q5' : ''}, i === qr && j === qcc ? '?' : x))));
    t.append(...trs); F.scene.append(t);
    const prev = +rows[qr - 1][qcc], cand = [prev, +right + 1, +right - 1, +right * 2, prev * 2].map(String);
    const box = K.choose(g, st, opt(right, cand), right, async ok => {
      trs.forEach(tr => tr.classList.add('hid'));
      for (const tr of trs){ tr.classList.remove('hid'); tr.classList.add('in'); await K.wait(300); }
      const cell = trs[qr].children[qcc]; cell.textContent = right; K.pop(cell, 1.4);
      F.note.innerHTML = `Строка «повтор ${qr + 1}»: ${cols.map(n => `${n} = ${P.ends[qr][n]}`).join(', ')}. Каждая строка получается из предыдущей по коду тела цикла.`;
      K.after(g, st, ok, 'Верно!', `Под «?» — ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Возьмите предыдущую строку и выполните тело цикла ещё раз.');
  }
  /* ---------- значение после k-го повтора ---------- */
  function afterK(done){
    let P; for (let t = 0; t < 20; t++){ P = prog5(K.pick(['sum', 'fact', 'dbl'])); if (P.its >= 3) break; }
    const k = K.rint(2, P.its - 1), nm = P.names[0], right = String(P.ends[k - 1][nm]);
    F.ask.innerHTML = `Чему будет равна переменная <code>${nm}</code> после ${k}-го повтора цикла?`;
    const Sc = scene(P), cnt = h('div', {class:'cnt5'});
    Sc.side.append(cnt);
    const stop = P.S.findIndex((s, i) => s.it && P.S.slice(0, i + 1).filter(x => x.it).length === k + 1);
    const box = K.choose(g, st, opt(right, [P.ends[k - 2] ? P.ends[k - 2][nm] : 0, P.ends[k] ? P.ends[k][nm] : +right + 1, +right + 1].map(String)), right, async ok => {
      const b = h('b', {}, '0'); cnt.replaceChildren('повтор: ', b);
      await run(P, Sc, {upto:stop, keep:true, onIt:x => { b.textContent = x; K.pop(b, 1.3); }});
      cnt.replaceChildren(`⏸ после ${k}-го повтора: ${nm} = `, h('b', {}, right));
      Sc.V.B[nm].classList.add('ch');
      F.note.innerHTML = `Останавливаемся, когда ${k}-й повтор закончился: ${P.names.map(n => `${n} = ${P.ends[k - 1][n]}`).join(', ')}.`;
      K.after(g, st, ok, 'Верно!', `После ${k}-го повтора ${nm} = ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Первый повтор — первый проход по телу цикла.');
  }
  /* ---------- обмен значений ---------- */
  function swap(done){
    const x = K.rint(2, 9), y = x + K.rint(1, 6);
    const V = K.pick([
      {c:`a = ${x}\nb = ${y}\na = b\nb = a\nprint(a, b)`, o:`${y} ${y}`, st:[[2, 'b', 'a', y], [3, 'a', 'b', y]]},
      {c:`a = ${x}\nb = ${y}\na, b = b, a\nprint(a, b)`, o:`${y} ${x}`, st:[[2, 'b', 'a', y], [2, 'a', 'b', x]]},
      {c:`a = ${x}\nb = ${y}\nt = a\na = b\nb = t\nprint(a, b)`, o:`${y} ${x}`, st:[[2, 'a', 't', x], [3, 'b', 'a', y], [4, 't', 'b', x]], t:true},
      {c:`a = ${x}\nb = ${y}\nb = a\na = b\nprint(a, b)`, o:`${x} ${x}`, st:[[2, 'a', 'b', x], [3, 'b', 'a', x]]}]);
    F.ask.innerHTML = 'Что выведет программа?';
    const pre = pyCode(V.c), names = V.t ? ['a', 'b', 't'] : ['a', 'b'], B = vars5(names), con = h('div', {class:'con5'});
    F.scene.append(h('div', {class:'wr5'}, pre, h('div', {class:'sd5'}, B.el, con)));
    const opts = uniq([V.o, `${x} ${y}`, `${y} ${x}`, `${y} ${y}`, `${x} ${x}`]).slice(0, 4);
    const box = K.choose(g, st, shuffle(opts), V.o, async ok => {
      markLn(pre, 0); B.B.a.lastChild.textContent = x; K.pop(B.B.a.lastChild); await K.wait(350);
      markLn(pre, 1); B.B.b.lastChild.textContent = y; K.pop(B.B.b.lastChild); await K.wait(350);
      for (const [l, from, to, val] of V.st){
        markLn(pre, l);
        await fly5(g.root, B.B[from], B.B[to], String(val));
        B.B[to].lastChild.textContent = val; B.B[to].classList.add('ch'); await K.wait(300); B.B[to].classList.remove('ch');
      }
      markLn(pre, pre.children.length - 1); await typeOut(con, V.o, 50); markLn(pre, -1);
      F.note.innerHTML = V.o === `${y} ${x}` ? 'Значения поменялись местами: старое значение сохранили (во временной переменной или через a, b = b, a).' : 'Первое присваивание стёрло старое значение, поэтому обе переменные стали одинаковыми. Для обмена нужна временная переменная или <code>a, b = b, a</code>.';
      K.after(g, st, ok, 'Верно!', `Программа выведет ${V.o}.`, done, 2800);
    });
    F.area.append(box);
    g.say('Присваивание стирает старое значение переменной.');
  }
  /* ---------- проход по списку ---------- */
  function count(done){
    const a = Array.from({length:K.rint(5, 7)}, () => K.rint(1, 20)), C = K.pick([
      {c:'x % 2 == 0', f:x => x % 2 === 0, t:'чётные'}, {c:`x > ${K.rint(8, 12)}`}, {c:'x % 3 == 0', f:x => x % 3 === 0, t:'кратные 3'}, {max:true}]);
    if (C.c && C.c.startsWith('x >')){ const t = +C.c.split('> ')[1]; C.f = x => x > t; C.t = `больше ${t}`; }
    const code = C.max ? `a = [${a.join(', ')}]\nm = a[0]\nfor x in a:\n    if x > m:\n        m = x\nprint(m)` : `a = [${a.join(', ')}]\nc = 0\nfor x in a:\n    if ${C.c}:\n        c = c + 1\nprint(c)`;
    const right = String(C.max ? Math.max(...a) : a.filter(C.f).length);
    F.ask.innerHTML = 'Что выведет программа?';
    const pre = pyCode(code), nm = C.max ? 'm' : 'c', B = vars5(['x', nm]), con = h('div', {class:'con5'}), ls = h('div', {class:'ls5'}, ...a.map(x => h('span', {}, String(x))));
    F.scene.append(h('div', {class:'wr5'}, pre, h('div', {class:'sd5'}, B.el, con)), ls);
    const wrong = C.max ? [a[0], a[a.length - 1], Math.min(...a), a.reduce((s, x) => s + x, 0)] : [a.length - +right, +right + 1, +right - 1, a.length];
    const box = K.choose(g, st, opt(right, wrong.map(String)), right, async ok => {
      let acc = C.max ? a[0] : 0;
      markLn(pre, 1); B.B[nm].lastChild.textContent = acc; K.pop(B.B[nm].lastChild); await K.wait(300);
      for (const [i, x] of a.entries()){
        const cell = ls.children[i];
        [...ls.children].forEach(s => s.classList.toggle('cur', s === cell));
        markLn(pre, 2); B.B.x.lastChild.textContent = x; K.pop(B.B.x.lastChild); await K.wait(260);
        markLn(pre, 3); await K.wait(220);
        const hit = C.max ? x > acc : C.f(x);
        if (hit){ markLn(pre, 4); acc = C.max ? x : acc + 1; cell.classList.add('yes'); B.B[nm].lastChild.textContent = acc; B.B[nm].classList.add('ch'); K.pop(B.B[nm].lastChild, 1.3); await K.wait(300); B.B[nm].classList.remove('ch'); }
      }
      [...ls.children].forEach(s => s.classList.remove('cur'));
      markLn(pre, 5); await typeOut(con, right, 50); markLn(pre, -1);
      F.note.innerHTML = C.max ? `Переменная m запоминает самое большое число, которое встретилось: каждый раз, когда x больше m, m заменяется. Ответ — <b>${right}</b>.` : `Счётчик c увеличивается, только когда условие истинно (${C.t}): таких чисел <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `Программа выведет ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Цикл for берёт числа списка по очереди.');
  }
  /* ---------- какие значения принимает переменная ---------- */
  function order(done){
    const P = prog5(K.pick(['dbl', 'dig', 'dec'])), seq = uniq([P.S[0].v[P.vk], ...P.S.map(s => s.v[P.vk]).filter(x => x != null)]);
    const fmt = a => a.join(' → '), right = fmt(seq);
    const w = [fmt(seq.slice(0, -1)), fmt(seq.slice(1)), fmt([...seq, P.vk === 'x' ? seq[seq.length - 1] * 2 : seq[seq.length - 1] - 1])].filter(x => x && x !== right);
    F.ask.innerHTML = `Какие значения по очереди принимает переменная <code>${P.vk}</code>?`;
    const Sc = scene(P), ch = h('div', {class:'ch5'});
    F.scene.append(ch);
    const box = K.choose(g, st, opt(right, w), right, async ok => {
      let last = null;
      await run(P, Sc, {onIt:() => {}});
      for (const [i, x] of seq.entries()){ if (i) ch.append(h('i', {}, '→')); const s = h('span', {}, String(x)); ch.append(s); K.pop(s, 1.25); await K.wait(230); last = s; }
      void last;
      F.note.innerHTML = `Первое значение даёт присваивание в начале, потом оно меняется в каждом повторе. Последнее — то, при котором условие цикла стало ложным.`;
      K.after(g, st, ok, 'Верно!', `Значения: ${right}.`, done, 2700);
    });
    box.classList.add('mono', 'k2', 'one5'); F.area.append(box);
    g.say('Не забудьте начальное и последнее значение.');
  }
  /* ---------- найти ошибку ---------- */
  function bug(done){
    const n = K.rint(4, 7), sum = n * (n + 1) / 2, wrongSum = sum - n;
    F.ask.innerHTML = `Программа должна вывести сумму чисел от 1 до ${n} (= ${sum}), но выводит ${wrongSum}. Что нужно исправить?`;
    const pre = pyCode(`s = 0\nfor i in range(1, ${n}):\n    s = s + i\nprint(s)`);
    const ls = h('div', {class:'ls5'}, ...Array.from({length:n}, (_, i) => h('span', {class:i === n - 1 ? 'mis' : ''}, String(i + 1))));
    const right = `range(1, ${n}) → range(1, ${n + 1})`;
    const opts = shuffle([right, 's = 0 → s = 1', 's = s + i → s = s + 1', `range(1, ${n}) → range(0, ${n})`]);
    F.scene.append(pre);
    const box = K.choose(g, st, opts, right, async ok => {
      markLn(pre, 1); F.scene.append(ls); ls.children[n - 1].style.visibility = 'hidden';
      for (const s of [...ls.children].slice(0, n - 1)){ s.classList.add('yes'); K.pop(s, 1.2); await K.wait(180); }
      const m = ls.children[n - 1]; m.style.visibility = ''; K.shake(m); await K.wait(500);
      pre.children[1].innerHTML = ENT.highlight(`for i in range(1, ${n + 1}):`, 'py'); K.pop(pre.children[1], 1.04);
      m.classList.remove('mis'); m.classList.add('yes'); K.pop(m, 1.4); await K.wait(300); markLn(pre, -1);
      F.note.innerHTML = `<code>range(1, ${n})</code> заканчивается на ${n - 1}: конец не входит. Чтобы ${n} тоже сложилось, нужно <code>range(1, ${n + 1})</code>. Тогда s = ${sum}.`;
      K.after(g, st, ok, 'Верно!', `Нужно ${right}.`, done, 2800);
    });
    box.classList.add('mono', 'k2', 'one5'); F.area.append(box);
    g.say('Какие числа на самом деле перебирает range?');
  }
  g.start();
}});

/* ===================== 5-14 Полка сортировки: пузырёк, выбор, вставки, поиск ===================== */
K.css('kg-so5-css', `
.kg-so5 .bs5{display:flex;justify-content:center;align-items:flex-end;gap:6px;min-height:130px;margin:6px auto 4px;max-width:520px;padding-top:14px}
.kg-so5 .br5{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;width:40px;transition:opacity .25s}
.kg-so5 .br5 i{display:block;width:100%;border-radius:8px 8px 3px 3px;background:linear-gradient(#a78bfa,#7c3aed);transition:background .25s,box-shadow .25s}
.kg-so5 .br5 b{font:800 15px/1 "JetBrains Mono",ui-monospace,monospace}
.kg-so5 .br5 em{font:800 12px/14px "JetBrains Mono",ui-monospace,monospace;font-style:normal;color:#d97706;min-height:14px;white-space:nowrap}
.kg-so5 .br5.cmp i{background:linear-gradient(#fcd34d,#f59e0b);box-shadow:0 0 10px rgba(245,158,11,.6)}
.kg-so5 .br5.ok i{background:linear-gradient(#86efac,#16a34a)}
.kg-so5 .br5.mn i{background:linear-gradient(#f9a8d4,#db2777)}
.kg-so5 .br5.dim{opacity:.25}
.kg-so5 .br5.up{transform:translateY(-22px)}
.kg-so5 .br5.hit i{background:linear-gradient(#86efac,#16a34a);box-shadow:0 0 12px #22c55e}
.kg-so5 .cnt5{text-align:center;font-weight:800;font-size:15px;min-height:22px}
.kg-so5 .cnt5 b{color:#7c3aed;font-size:19px}
.kg-so5 .lr5{display:flex;flex-direction:column;gap:6px;align-items:center;margin:8px auto}
.kg-so5 .lr5 div{display:flex;gap:3px;align-items:center;font:800 14px/1 "JetBrains Mono",ui-monospace,monospace}
.kg-so5 .lr5 span{min-width:26px;height:28px;display:grid;place-items:center;border:2px solid var(--line);border-radius:7px;background:var(--card)}
.kg-so5 .lr5 i{font-style:normal;min-width:12px;text-align:center;font-size:12px}
.kg-so5 .lr5 i.g{color:#16a34a}
.kg-so5 .lr5 i.r{color:#dc2626}
.kg-so5 .lr5 div.yes span{border-color:#16a34a;background:rgba(34,197,94,.12)}
.kg-so5 .lr5 div.no span{opacity:.55}
.kg-so5 pre.pc{max-width:420px}
.kg-so5 .con5{background:#0f172a;color:#a7f3d0;border-radius:10px;padding:6px 10px;min-height:22px;font:700 15px/1.4 "JetBrains Mono",ui-monospace,monospace;white-space:pre-wrap;font-variant-ligatures:none}
.kg-so5 .con5::before{content:'>>> вывод';display:block;font:600 11px/1.3 "Golos Text",sans-serif;color:#64748b}
@container (max-width:520px){
  .kg-so5 .bs5{gap:3px;min-height:112px}
  .kg-so5 .br5{width:26px}
  .kg-so5 .br5 b{font-size:12.5px}
  .kg-so5 .br5 em{font-size:10px}
  .kg-so5 .kg-btns.one5{grid-template-columns:minmax(0,1fr)}
  .kg-so5 .lr5 span{min-width:22px;height:25px;font-size:12px}
}
`);
const lst5 = a => '[' + a.join(', ') + ']';
const distinct5 = (n, lo = 1, hi = 30) => { const s = new Set(); while (s.size < n) s.add(K.rint(lo, hi)); return [...s]; };
const bubPass5 = a => { const b = a.slice(); for (let j = 0; j < b.length - 1; j++) if (b[j] > b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]]; return b; };
const selStep5 = (a, k) => { const b = a.slice(); for (let i = 0; i < k; i++){ let m = i; for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j; [b[i], b[m]] = [b[m], b[i]]; } return b; };
const inv5 = a => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++; return c; };
/* плавная перестановка элементов */
function flip5(els, change, ms = 320){
  const r0 = new Map(els.map(e => [e, e.getBoundingClientRect()]));
  change();
  for (const e of els){ const a = r0.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) K.anim(e, [{transform:`translate(${dx}px,${dy}px)`}, {transform:'none'}], {duration:ms, easing:'ease-in-out'}); }
}
function bars5(vals){
  const max = Math.max(...vals), el = h('div', {class:'bs5'});
  const items = vals.map(v => h('div', {class:'br5'}, h('em', {}, ''), h('i', {style:`height:${16 + Math.round(84 * v / max)}px`}), h('b', {}, String(v))));
  el.append(...items);
  const B = {el, items, vals:vals.slice()};
  B.swap = async (i, j, ms = 300) => {
    if (i === j) return;
    [B.items[i], B.items[j]] = [B.items[j], B.items[i]]; [B.vals[i], B.vals[j]] = [B.vals[j], B.vals[i]];
    flip5(B.items, () => el.append(...B.items), ms); await K.wait(ms + 40);
  };
  B.move = async (from, to, ms = 420) => {
    const [it] = B.items.splice(from, 1), [v] = B.vals.splice(from, 1);
    B.items.splice(to, 0, it); B.vals.splice(to, 0, v);
    flip5(B.items, () => el.append(...B.items), ms); await K.wait(ms + 40);
  };
  B.cls = (i, c, on = true) => B.items[i].classList.toggle(c, on);
  B.lab = (i, t) => { B.items[i].firstChild.textContent = t; };
  return B;
}

ENT.game('shelf', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-so5', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    K.seq(g, ['bubble', 'select', 'swaps', 'binary', 'linear', 'builtin', 'which', 'insert'], (kind, next) => { st.busy = false; F.clear(); ({bubble, select, swaps, binary, linear, builtin, which, insert})[kind](next); },
      () => g.finish({say:'Пузырёк меняет соседей, выбор ставит минимум в начало, вставки вставляют элемент на место. Двоичный поиск работает только в отсортированном списке и каждый раз отбрасывает половину.'}));
  }
  const opt = (right, cands, more) => fill4(right, cands.filter(x => x !== right), more || (right[0] === '[' ? () => lst5(shuffle(right.slice(1, -1).split(', ').map(Number))) : undefined));
  const choice = (opts, right, cb, cls = []) => { const box = K.choose(g, st, opts, right, cb); box.classList.add('mono', ...cls); F.area.append(box); return box; };
  const unsorted = n => { for (;;){ const a = distinct5(n); if (inv5(a) >= 3) return a; } };
  /* ---------- один проход пузырьком ---------- */
  function bubble(done){
    const a = unsorted(6), right = lst5(bubPass5(a)), B = bars5(a);
    F.ask.innerHTML = `Сортировка пузырьком. Каким станет список <code>${lst5(a)}</code> после <b>первого прохода</b>?`;
    F.scene.append(B.el);
    const sorted = a.slice().sort((x, y) => x - y);
    choice(opt(right, [lst5(sorted), lst5(selStep5(a, 1)), lst5(a.length > 1 && a[0] > a[1] ? [a[1], a[0], ...a.slice(2)] : [...a.slice(0, -2), a[a.length - 1], a[a.length - 2]]), lst5(bubPass5(bubPass5(a)))]), right, async ok => {
      for (let j = 0; j < a.length - 1; j++){
        B.cls(j, 'cmp'); B.cls(j + 1, 'cmp'); await K.wait(260);
        if (B.vals[j] > B.vals[j + 1]) await B.swap(j, j + 1);
        B.cls(j, 'cmp', false); B.cls(j + 1, 'cmp', false);
      }
      B.cls(a.length - 1, 'ok'); K.pop(B.items[a.length - 1], 1.15);
      F.note.innerHTML = `Сравниваем соседей слева направо и меняем, если левый больше. Самое большое число «всплывает» в конец: <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `После первого прохода: ${right}.`, done, 2700);
    }, ['one5', 'k2']);
    g.say('Пузырёк: сравниваем соседние пары слева направо.');
  }
  /* ---------- сортировка выбором ---------- */
  function select(done){
    let a, k; for (;;){ a = unsorted(6); k = K.rint(1, 2); if (lst5(selStep5(a, k)) !== lst5(bubPass5(a))) break; }
    const right = lst5(selStep5(a, k)), B = bars5(a);
    F.ask.innerHTML = `Сортировка выбором. Каким станет список <code>${lst5(a)}</code> после <b>${k}-го</b> шага?`;
    F.scene.append(B.el);
    choice(opt(right, [lst5(bubPass5(a)), lst5(selStep5(a, k === 1 ? 2 : 1)), lst5(a.slice().sort((x, y) => x - y)), lst5(selStep5(a, k + 1))]), right, async ok => {
      for (let i = 0; i < k; i++){
        let m = i; B.cls(m, 'mn'); B.lab(m, 'min');
        for (let j = i + 1; j < a.length; j++){
          B.cls(j, 'cmp'); await K.wait(200);
          if (B.vals[j] < B.vals[m]){ B.cls(m, 'mn', false); B.lab(m, ''); m = j; B.cls(m, 'mn'); B.lab(m, 'min'); K.pop(B.items[m], 1.1); }
          B.cls(j, 'cmp', false);
        }
        B.cls(m, 'mn', false); B.lab(m, '');
        await B.swap(i, m, 380);
        B.cls(i, 'ok'); K.pop(B.items[i], 1.12);
        await K.wait(200);
      }
      F.note.innerHTML = `На каждом шаге ищем минимум в неотсортированной части и меняем его с первым элементом этой части. После ${k}-го шага: <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `После ${k}-го шага: ${right}.`, done, 2700);
    }, ['one5', 'k2']);
    g.say('Выбор: найти минимум и поставить его в начало.');
  }
  /* ---------- сколько обменов ---------- */
  function swaps(done){
    const a = unsorted(5), n = inv5(a), B = bars5(a), cnt = h('div', {class:'cnt5'});
    F.ask.innerHTML = `Сколько обменов сделает сортировка пузырьком, чтобы упорядочить <code>${lst5(a)}</code>?`;
    F.scene.append(B.el, cnt);
    choice(opt(String(n), [n + 1, n - 1, 10, a.length - 1, n + 2].map(String)), String(n), async ok => {
      const b = h('b', {}, '0'); cnt.replaceChildren('обменов: ', b); let c = 0;
      for (let i = 0; i < a.length - 1; i++){
        for (let j = 0; j < a.length - 1 - i; j++){
          B.cls(j, 'cmp'); B.cls(j + 1, 'cmp'); await K.wait(130);
          if (B.vals[j] > B.vals[j + 1]){ await B.swap(j, j + 1, 240); b.textContent = ++c; K.pop(b, 1.3); }
          B.cls(j, 'cmp', false); B.cls(j + 1, 'cmp', false);
        }
        B.cls(a.length - 1 - i, 'ok');
      }
      B.cls(0, 'ok');
      F.note.innerHTML = `Каждый обмен исправляет ровно одну пару «большее стоит раньше меньшего». Таких пар в списке ${n} — столько и обменов.`;
      K.after(g, st, ok, 'Верно!', `Обменов: ${n}.`, done, 2700);
    });
    g.say('Считайте пары, где большее число стоит левее меньшего.');
  }
  /* ---------- двоичный поиск ---------- */
  function binary(done){
    const n = K.rint(7, 9), a = distinct5(n, 1, 60).sort((x, y) => x - y), x = K.pick(a), steps = [];
    let l = 0, r = n - 1;
    while (l <= r){ const m = (l + r) >> 1; steps.push([l, r, m]); if (a[m] === x) break; if (a[m] < x) l = m + 1; else r = m - 1; }
    const right = String(steps.length), B = bars5(a), cnt = h('div', {class:'cnt5'});
    F.ask.innerHTML = `Двоичный поиск ищет число <b>${x}</b> в списке <code>${lst5(a)}</code>. Сколько раз он сравнит x с серединой?`;
    F.scene.append(pyCode('l, r = 0, len(a) - 1\nwhile l <= r:\n    m = (l + r) // 2\n    if a[m] == x: break\n    if a[m] < x: l = m + 1\n    else: r = m - 1'), B.el, cnt);
    choice(opt(right, [steps.length + 1, steps.length - 1, a.indexOf(x) + 1, Math.ceil(n / 2)].filter(v => v > 0).map(String)), right, async ok => {
      const b = h('b', {}, '0'); cnt.replaceChildren('сравнений: ', b);
      for (const [i, [l1, r1, m]] of steps.entries()){
        B.items.forEach((it, k) => { it.classList.toggle('dim', k < l1 || k > r1); B.lab(k, [k === l1 ? 'l' : '', k === m ? 'm' : '', k === r1 ? 'r' : ''].filter(Boolean).join(' ')); });
        await K.wait(420);
        B.cls(m, a[m] === x ? 'hit' : 'cmp'); b.textContent = i + 1; K.pop(b, 1.3);
        await K.wait(520); B.cls(m, 'cmp', false);
      }
      F.note.innerHTML = `Каждый раз смотрим на середину и отбрасываем половину, где числа быть не может. Нашли ${x} за <b>${right}</b> ${K.plural(+right, ['сравнение', 'сравнения', 'сравнений'])}. Линейному поиску понадобилось бы ${a.indexOf(x) + 1}.`;
      K.after(g, st, ok, 'Верно!', `Сравнений: ${right}.`, done, 2800);
    });
    g.say('m = (l + r) // 2 — индекс середины.');
  }
  /* ---------- линейный поиск ---------- */
  function linear(done){
    const a = distinct5(7, 1, 40), miss = Math.random() < .3, x = miss ? K.pick([...Array(40).keys()].map(i => i + 1).filter(v => !a.includes(v))) : K.pick(a);
    const k = miss ? a.length : a.indexOf(x) + 1, right = String(k), B = bars5(a), cnt = h('div', {class:'cnt5'});
    F.ask.innerHTML = `Линейный поиск ищет число <b>${x}</b> в списке <code>${lst5(a)}</code>, просматривая элементы по очереди. Сколько сравнений он сделает?`;
    F.scene.append(B.el, cnt);
    choice(opt(right, [k + 1, k - 1, a.length, 1, Math.ceil(Math.log2(a.length + 1))].filter(v => v > 0).map(String)), right, async ok => {
      const b = h('b', {}, '0'); cnt.replaceChildren('сравнений: ', b);
      for (let i = 0; i < k; i++){
        B.lab(i, '▼'); B.cls(i, a[i] === x ? 'hit' : 'cmp'); b.textContent = i + 1; K.pop(b, 1.25);
        await K.wait(320);
        if (a[i] !== x){ B.cls(i, 'cmp', false); B.cls(i, 'dim'); } B.lab(i, '');
      }
      F.note.innerHTML = miss ? `Числа ${x} в списке нет, поэтому пришлось проверить все ${a.length} элементов.` : `Число ${x} стоит на ${k}-м месте: пришлось проверить ${k} ${K.plural(k, ['элемент', 'элемента', 'элементов'])}.`;
      K.after(g, st, ok, 'Верно!', `Сравнений: ${k}.`, done, 2600);
    });
    g.say('Линейный поиск идёт слева направо, пока не найдёт число.');
  }
  /* ---------- sorted, sort, reverse, key ---------- */
  function builtin(done){
    const a = distinct5(5, 1, 30), V = K.pick([
      {c:`a = ${lst5(a)}\nprint(sorted(a))`, r:a.slice().sort((x, y) => x - y)},
      {c:`a = ${lst5(a)}\na.sort(reverse=True)\nprint(a)`, r:a.slice().sort((x, y) => y - x)},
      {c:`a = ${lst5(a)}\nb = sorted(a)\nprint(b[0], b[-1])`, r:a.slice().sort((x, y) => x - y), o:s => `${s[0]} ${s[s.length - 1]}`},
      {c:`a = ${lst5(a)}\nb = sorted(a, reverse=True)\nprint(b[1])`, r:a.slice().sort((x, y) => y - x), o:s => String(s[1])}]);
    const out = V.o ? V.o(V.r) : lst5(V.r), B = bars5(a);
    const asc = a.slice().sort((x, y) => x - y), desc = asc.slice().reverse();
    const cands = V.o ? [V.o(asc), V.o(desc), V.o(a), `${a[0]} ${a[a.length - 1]}`, String(asc[1])] : [lst5(asc), lst5(desc), lst5(a), lst5(a.slice().reverse())];
    F.ask.innerHTML = 'Что выведет программа?';
    const con = h('div', {class:'con5', style:'max-width:420px;margin:6px auto 0'});
    F.scene.append(pyCode(V.c), B.el, con);
    choice(opt(out, cands), out, async ok => {
      const order = V.r.map(v => a.indexOf(v));
      const items = order.map(i => B.items[i]);
      flip5(B.items, () => B.el.append(...items), 700); await K.wait(760);
      B.items = items; B.vals = V.r.slice();
      await typeOut(con, out, 40);
      F.note.innerHTML = `<code>sorted(a)</code> возвращает новый список по возрастанию, <code>a.sort()</code> сортирует сам список. <code>reverse=True</code> — по убыванию. Индекс [-1] — последний элемент.`;
      K.after(g, st, ok, 'Верно!', `Программа выведет ${out}.`, done, 2700);
    }, ['one5', 'k2']);
    g.say('reverse=True — по убыванию.');
  }
  /* ---------- где можно искать двоичным поиском ---------- */
  function which(done){
    const s = distinct5(6, 1, 40).sort((x, y) => x - y), L = [s];
    while (L.length < 4){ const t = distinct5(6, 1, 40); if (inv5(t) > 0 && inv5(t) < 15) L.push(t); }
    L[1] = s.slice().reverse(); L[2] = (() => { const t = s.slice(); const i = K.rint(1, 4); [t[i], t[i + 1]] = [t[i + 1], t[i]]; return t; })();
    const list = shuffle(L.map(lst5)), right = lst5(s);
    F.ask.innerHTML = 'Для какого списка подойдёт <b>двоичный поиск</b> (по возрастанию)?';
    const rows = h('div', {class:'lr5'});
    F.scene.append(rows);
    choice(list, right, async ok => {
      for (const ls of list){
        const a = ls.slice(1, -1).split(', ').map(Number), row = h('div', {});
        a.forEach((v, i) => { if (i) row.append(h('i', {class:a[i - 1] <= v ? 'g' : 'r'}, a[i - 1] <= v ? '≤' : '>')); row.append(h('span', {}, String(v))); });
        row.classList.add(ls === right ? 'yes' : 'no'); rows.append(row); K.appear(row); await K.wait(300);
      }
      F.note.innerHTML = 'Двоичный поиск работает только в <b>отсортированном</b> списке: каждое число не меньше предыдущего. Одна пара не по порядку — и поиск может «проскочить» нужное число.';
      K.after(g, st, ok, 'Верно!', `Подходит ${right}.`, done, 2700);
    }, ['one5', 'k2']);
    g.say('Проверьте, что каждое следующее число не меньше предыдущего.');
  }
  /* ---------- сортировка вставками ---------- */
  function insert(done){
    let a, k, e, pos;
    for (;;){ a = distinct5(6, 1, 30); k = K.rint(2, 4); const left = a.slice(0, k).sort((x, y) => x - y); a = [...left, ...a.slice(k)]; e = a[k]; pos = left.filter(v => v < e).length; if (pos < k) break; }
    const res = a.slice(); res.splice(k, 1); res.splice(pos, 0, e);
    const right = lst5(res), B = bars5(a);
    B.items.slice(0, k).forEach(it => it.classList.add('ok'));
    F.ask.innerHTML = `Сортировка вставками: первые ${k} ${K.plural(k, ['число', 'числа', 'чисел'])} уже упорядочены (зелёные). Каким станет список после вставки числа <b>${e}</b>?`;
    F.scene.append(B.el);
    const w1 = a.slice(); [w1[k - 1], w1[k]] = [w1[k], w1[k - 1]];
    const w2 = a.slice(); w2.splice(k, 1); w2.unshift(e);
    choice(opt(right, [lst5(w1), lst5(w2), lst5(a.slice().sort((x, y) => x - y)), lst5(a)]), right, async ok => {
      B.cls(k, 'up'); B.cls(k, 'cmp'); await K.wait(350);
      for (let i = k - 1; i >= pos; i--){ B.cls(i, 'cmp'); await K.wait(220); B.cls(i, 'cmp', false); }
      await B.move(k, pos, 520);
      B.cls(pos, 'up', false); B.cls(pos, 'cmp', false); B.cls(pos, 'ok'); K.pop(B.items[pos], 1.15);
      F.note.innerHTML = `Берём ${e} и сдвигаем вправо все упорядоченные числа, которые больше него. ${e} встаёт на своё место: <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `Получится ${right}.`, done, 2700);
    }, ['one5', 'k2']);
    g.say('Вставки: очередное число вставляем в упорядоченную левую часть.');
  }
  g.start();
}});

/* ===================== 5-18 Курьер по графу: степень, маршрут, кратчайший путь, число путей, обходы ===================== */
K.css('kg-gr5-css', `
.kg-gr5 svg.gs5{display:block;width:100%;max-width:400px;height:auto;margin:0 auto;overflow:visible}
.kg-gr5 .ed5{stroke:#94a3b8;stroke-width:3.5;stroke-linecap:round;transition:stroke .25s,opacity .25s}
.kg-gr5 .ed5.on{stroke:#f59e0b;stroke-width:5}
.kg-gr5 .ed5.ok{stroke:#16a34a;stroke-width:5}
.kg-gr5 .ed5.bad{stroke:#dc2626;stroke-width:5}
.kg-gr5 .ed5.hid{opacity:0}
.kg-gr5 .wt5{font:800 13px "JetBrains Mono",ui-monospace,monospace;fill:#7c3aed;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:var(--card);stroke-width:5px}
.kg-gr5 .vx5c{fill:var(--card);stroke:#4f46e5;stroke-width:3;transition:fill .25s,stroke .25s}
.kg-gr5 .vx5c.vis{fill:#7c3aed;stroke:#5b21b6}
.kg-gr5 .vx5c.hl{fill:#fde68a;stroke:#d97706}
.kg-gr5 .vx5c.bad{fill:#fecaca;stroke:#dc2626}
.kg-gr5 .vl5{font:800 15px "Golos Text",sans-serif;fill:var(--ink);text-anchor:middle;dominant-baseline:central;pointer-events:none}
.kg-gr5 .vx5c.vis + .vl5{fill:#fff}
.kg-gr5 .vx5c.hl + .vl5,.kg-gr5 .vx5c.bad + .vl5{fill:#111}
.kg-gr5 .ct5{font:800 13px "JetBrains Mono",ui-monospace,monospace;fill:#16a34a;text-anchor:middle;dominant-baseline:central}
.kg-gr5 .bike5{font-size:22px;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.kg-gr5 .cnt5{text-align:center;font-weight:800;font-size:15px;min-height:22px}
.kg-gr5 .cnt5 b{color:#7c3aed;font-size:19px}
.kg-gr5 .q5{display:flex;justify-content:center;align-items:center;gap:5px;flex-wrap:wrap;min-height:30px;margin:4px auto;font:800 14px/1 "JetBrains Mono",ui-monospace,monospace}
.kg-gr5 .q5 small{font:700 12px "Golos Text",sans-serif;color:var(--mut)}
.kg-gr5 .q5 span{padding:4px 8px;border-radius:8px;border:2px solid #7c3aed;background:rgba(124,58,237,.1)}
.kg-gr5 table.mx5{border-collapse:collapse;margin:4px auto 6px;font:700 14px/1 "JetBrains Mono",ui-monospace,monospace}
.kg-gr5 .mx5 th,.kg-gr5 .mx5 td{border:1px solid var(--line);width:32px;height:28px;text-align:center;transition:background .2s}
.kg-gr5 .mx5 th{background:var(--soft);color:var(--mut)}
.kg-gr5 .mx5 td.on{background:#fde68a;color:#111}
.kg-gr5 .gw5{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap}
.kg-gr5 .gw5 > *{flex:1 1 220px;min-width:0}
.kg-gr5 .tg5 .tile{padding:4px}
.kg-gr5 .tg5 .tile small{font-size:12px;min-height:16px;font-weight:700}
.kg-gr5 .tg5 svg.gs5{max-width:220px}
.kg-gr5 .tg5 .tile[data-tap]{cursor:pointer}
@container (max-width:520px){
  .kg-gr5 .mx5 th,.kg-gr5 .mx5 td{width:28px;height:26px;font-size:13px}
  .kg-gr5 .wt5{font-size:15px}
  .kg-gr5 .vl5{font-size:17px}
}
`);
const POS6 = {A:[40, 105], B:[125, 35], C:[125, 175], D:[230, 35], E:[230, 175], F:[305, 105]};
const CAND6 = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'E'], ['D', 'F'], ['E', 'F']];
const DIAG6 = [['B', 'E'], ['C', 'D']];
const conn6 = (V, E) => { const seen = new Set([V[0]]), st = [V[0]]; while (st.length){ const v = st.pop(); for (const [a, b] of E) for (const [x, y] of [[a, b], [b, a]]) if (x === v && !seen.has(y)){ seen.add(y); st.push(y); } } return seen.size === V.length; };
function graph6(n, m){
  const V = 'ABCDEF'.slice(0, n).split(''), cand = [...CAND6, K.pick(DIAG6)].filter(([a, b]) => V.includes(a) && V.includes(b));
  for (;;){ const E = shuffle(cand).slice(0, Math.min(m, cand.length)); if (conn6(V, E)) return {V, E:E.map(e => [e[0], e[1]])}; }
}
const nb6 = (G, v) => G.E.flatMap(([a, b]) => a === v ? [b] : b === v ? [a] : []).sort();
const ekey6 = (a, b) => a < b ? a + b : b + a;
const reach6 = (E, s) => { const seen = new Set([s]), stk = [s]; while (stk.length){ const v = stk.pop(); for (const [a, b] of E) for (const [p, q] of [[a, b], [b, a]]) if (p === v && !seen.has(q)){ seen.add(q); stk.push(q); } } return seen; };
/* рисунок графа: вершины, рёбра (вес), стрелки; методы для анимации */
function gsvg6(G, o = {}){
  const P = o.pos || POS6, sv = K.s('svg', {class:'gs5', viewBox:o.vb || '0 0 345 210'});
  if (o.arrows) sv.append(K.s('defs', {}, K.s('marker', {id:'ar5' + o.arrows, viewBox:'0 0 10 10', refX:'10', refY:'5', markerWidth:'7', markerHeight:'7', orient:'auto-start-reverse'}, K.s('path', {d:'M0 0 L10 5 L0 10 z', fill:'#94a3b8'}))));
  const ed = {}, vx = {}, lb = {};
  for (const [a, b, w] of G.E){
    const [x1, y1] = P[a], [x2, y2] = P[b], d = Math.hypot(x2 - x1, y2 - y1), r = 20 / d;
    const line = K.s('line', {class:'ed5', x1:x1 + (x2 - x1) * (o.arrows ? r : 0), y1:y1 + (y2 - y1) * (o.arrows ? r : 0), x2:x2 - (x2 - x1) * (o.arrows ? r + .02 : 0), y2:y2 - (y2 - y1) * (o.arrows ? r + .02 : 0)});
    if (o.arrows) line.setAttribute('marker-end', `url(#ar5${o.arrows})`);
    ed[o.arrows ? a + b : ekey6(a, b)] = line; sv.append(line);
    if (w != null){ const t = K.s('text', {class:'wt5', x:(x1 + x2) / 2, y:(y1 + y2) / 2, text:String(w)}); sv.append(t); }
  }
  for (const v of G.V){ const [x, y] = P[v]; vx[v] = K.s('circle', {class:'vx5c', cx:x, cy:y, r:17}); sv.append(vx[v], K.s('text', {class:'vl5', x, y, text:v})); if (o.counts) sv.append(lb[v] = K.s('text', {class:'ct5', x, y:y - 28, text:''})); }
  const bike = K.s('text', {class:'bike5', x:0, y:0, visibility:'hidden', text:'🛵'}); sv.append(bike);
  const D = {sv, ed, vx, lb, bike, P};
  D.e = (a, b) => ed[o.arrows ? a + b : ekey6(a, b)];
  D.put = v => { bike.setAttribute('x', P[v][0]); bike.setAttribute('y', P[v][1] - 26); bike.setAttribute('visibility', 'visible'); };
  D.ride = (a, b, ms = 520) => new Promise(res => {
    const [x1, y1] = P[a], [x2, y2] = P[b], t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      bike.setAttribute('x', x1 + (x2 - x1) * e); bike.setAttribute('y', y1 + (y2 - y1) * e - 26); if (k < 1 && sv.isConnected) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  return D;
}
const wsum6 = (W, path) => path.slice(1).reduce((s, v, i) => s + W[ekey6(path[i], v)], 0);
function allPaths6(G, s, t){
  const out = [], go = (v, path) => { if (v === t){ out.push(path); return; } for (const u of nb6(G, v)) if (!path.includes(u)) go(u, [...path, u]); };
  go(s, [s]); return out;
}
function tapPick6(g, st, list, right, onPick){
  for (const el of list){
    el.dataset.tap = ''; K.tt(el, el === right);
    el.addEventListener('click', ev => { ev.stopPropagation(); if (st.busy) return; st.busy = true; g.clock(); list.forEach(x => { delete x.dataset.tap; }); onPick(el === right, el); });
  }
}

ENT.game('courier', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-py kg-gr5', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    K.seq(g, ['degree', 'route', 'shortest', 'paths', 'bfs', 'dfs', 'tree', 'edges'], (kind, next) => { st.busy = false; F.clear(); ({degree, route, shortest, paths, bfs, dfs, tree, edges})[kind](next); },
      () => g.finish({say:'Степень вершины — число её рёбер. Кратчайший путь ищем перебором маршрутов (или алгоритмом Дейкстры). Число путей в вершину = сумма путей в вершины, откуда ведут дуги. BFS идёт «волнами», DFS — вглубь.'}));
  }
  const opt = (right, cands, more) => fill4(right, cands.map(String).filter(x => x !== String(right)), more);
  const choice = (opts, right, cb, cls = []) => { const box = K.choose(g, st, opts, String(right), cb); box.classList.add(...cls); F.area.append(box); return box; };
  /* ---------- степень вершины ---------- */
  function degree(done){
    const G = graph6(6, K.rint(7, 8)), v = K.pick(G.V), inc = G.E.filter(e => e.includes(v)), d = inc.length;
    F.ask.innerHTML = `Какова <b>степень</b> вершины ${v}?`;
    const D = gsvg6(G), cnt = h('div', {class:'cnt5'});
    D.vx[v].classList.add('hl'); F.scene.append(D.sv, cnt);
    choice(opt(d, [d + 1, d - 1, G.E.length, d * 2].filter(x => x > 0)), d, async ok => {
      const b = h('b', {}, '0'); cnt.replaceChildren('рёбер у вершины: ', b);
      for (const [i, [a, c]] of inc.entries()){ D.e(a, c).classList.add('on'); b.textContent = i + 1; K.pop(b, 1.3); await K.wait(380); }
      F.note.innerHTML = `Степень вершины — число рёбер, которые из неё выходят. У ${v}: ${inc.map(([a, c]) => a + c).join(', ')} — <b>${d}</b>.`;
      K.after(g, st, ok, 'Верно!', `Степень ${v} равна ${d}.`, done, 2600);
    });
    g.say('Считайте линии, которые касаются вершины.');
  }
  /* ---------- длина маршрута ---------- */
  function route(done){
    const G = graph6(6, 8), W = {}; G.E.forEach(e => { e[2] = K.rint(1, 9); W[ekey6(e[0], e[1])] = e[2]; });
    let path; for (;;){ const P = allPaths6(G, 'A', K.pick(['D', 'E', 'F'])).filter(p => p.length >= 4); if (P.length){ path = K.pick(P); break; } }
    const s = wsum6(W, path);
    F.ask.innerHTML = `Курьер едет по маршруту <b>${path.join('–')}</b>. Какова длина маршрута?`;
    const D = gsvg6(G), cnt = h('div', {class:'cnt5'});
    F.scene.append(D.sv, cnt);
    choice(opt(s, [s + K.rint(1, 3), s - K.rint(1, 3), s - W[ekey6(path[0], path[1])], s + W[ekey6(path[path.length - 2], path[path.length - 1])]].filter(x => x > 0)), s, async ok => {
      D.put(path[0]); const b = h('b', {}, '0'); cnt.replaceChildren('пройдено: ', b); let acc = 0;
      for (let i = 1; i < path.length; i++){
        D.e(path[i - 1], path[i]).classList.add('on'); await D.ride(path[i - 1], path[i]);
        acc += W[ekey6(path[i - 1], path[i])]; b.textContent = acc; K.pop(b, 1.3); D.vx[path[i]].classList.add('hl');
      }
      F.note.innerHTML = `Складываем веса рёбер по порядку: ${path.slice(1).map((v, i) => W[ekey6(path[i], v)]).join(' + ')} = <b>${s}</b>.`;
      K.after(g, st, ok, 'Верно!', `Длина маршрута ${s}.`, done, 2600);
    });
    g.say('Сложите числа на рёбрах маршрута.');
  }
  /* ---------- кратчайший путь по матрице ---------- */
  function shortest(done){
    let G, W, best, all, t;
    for (;;){
      G = graph6(5, 6); W = {}; G.E.forEach(e => { e[2] = K.rint(1, 9); W[ekey6(e[0], e[1])] = e[2]; });
      t = K.pick(['D', 'E']); all = allPaths6(G, 'A', t).map(p => [wsum6(W, p), p]).sort((x, y) => x[0] - y[0]);
      if (all.length >= 3 && all[0][0] < all[1][0] && all[0][1].length >= 3) { best = all[0]; break; }
    }
    const V = G.V, tb = h('table', {class:'mx5'}, h('tr', {}, h('th', {}, ''), ...V.map(v => h('th', {}, v))), ...V.map(r => h('tr', {}, h('th', {}, r), ...V.map(c => h('td', {}, W[ekey6(r, c)] && r !== c ? String(W[ekey6(r, c)]) : '')))));
    F.ask.innerHTML = `По таблице расстояний найдите длину <b>кратчайшего</b> пути из A в ${t}.`;
    const D = gsvg6(G, {vb:'0 0 270 210'});
    D.sv.style.opacity = .12;
    F.scene.append(h('div', {class:'gw5'}, tb, D.sv));
    const cands = [all[1][0], all[all.length - 1][0], W[ekey6('A', t)] || best[0] + 2, best[0] - 1];
    choice(opt(best[0], cands.filter(x => x > 0)), best[0], async ok => {
      K.anim(D.sv, [{opacity:.12}, {opacity:1}], {duration:400, fill:'forwards'}); await K.wait(450);
      const cells = [...tb.querySelectorAll('tr')].slice(1).map(tr => [...tr.children].slice(1));
      D.put('A');
      for (let i = 1; i < best[1].length; i++){
        const a = best[1][i - 1], b = best[1][i], ia = V.indexOf(a), ib = V.indexOf(b);
        cells[ia][ib].classList.add('on'); cells[ib][ia].classList.add('on');
        D.e(a, b).classList.add('ok'); await D.ride(a, b);
      }
      F.note.innerHTML = `Сравниваем маршруты: ${all.slice(0, 3).map(([s, p]) => `${p.join('–')} = ${s}`).join(', ')}. Самый короткий — <b>${best[1].join('–')} = ${best[0]}</b>.`;
      K.after(g, st, ok, 'Верно!', `Кратчайший путь: ${best[0]}.`, done, 2900);
    });
    g.say('Иногда путь через другие вершины короче прямой дороги.');
  }
  /* ---------- число путей в орграфе ---------- */
  function paths(done){
    const P = {A:[25, 105], B:[105, 45], C:[105, 165], D:[190, 30], E:[190, 105], F:[190, 180], K:[315, 105]};
    let E, cnt;
    for (;;){
      E = [['A', 'B'], ['A', 'C'], ['D', 'K'], ['E', 'K'], ['F', 'K']];
      for (const e of [['B', 'D'], ['B', 'E'], ['C', 'E'], ['C', 'F'], ['B', 'C'], ['D', 'E'], ['E', 'F'], ['A', 'E']]) if (Math.random() < .55) E.push(e);
      const has = (a, b) => E.some(e => e[0] === a && e[1] === b);
      if (has('A', 'E') && has('B', 'C')) E = E.filter(e => !(e[0] === 'A' && e[1] === 'E'));
      if (!['D', 'E', 'F'].every(v => E.some(e => e[1] === v)) || !['B', 'C'].every(v => E.some(e => e[0] === v && e[1] !== 'C'))) continue;
      void has;
      const order = ['A', 'B', 'C', 'D', 'E', 'F', 'K']; cnt = {A:1};
      for (const v of order.slice(1)) cnt[v] = E.filter(e => e[1] === v).reduce((s, e) => s + cnt[e[0]], 0);
      if (cnt.K >= 4 && cnt.K <= 12) break;
    }
    const G = {V:Object.keys(P), E};
    F.ask.innerHTML = 'Сколько существует различных путей из A в K (двигаться можно только по стрелкам)?';
    const D = gsvg6(G, {pos:P, arrows:'p', counts:true});
    F.scene.append(D.sv);
    const right = cnt.K;
    choice(opt(right, [right + 1, right - 1, E.length, right + 2].filter(x => x > 0)), right, async ok => {
      for (const v of ['A', 'B', 'C', 'D', 'E', 'F', 'K']){
        const inc = E.filter(e => e[1] === v);
        inc.forEach(([a]) => D.e(a, v).classList.add('on'));
        D.vx[v].classList.add('hl'); D.lb[v].textContent = String(cnt[v]); K.pop(D.vx[v], 1.2);
        await K.wait(520);
        inc.forEach(([a]) => D.e(a, v).classList.remove('on')); D.vx[v].classList.remove('hl');
      }
      D.vx.K.classList.add('vis');
      F.note.innerHTML = `Идём от A к K: в каждую вершину пишем сумму чисел тех вершин, из которых в неё входят стрелки. A = 1, …, K = ${E.filter(e => e[1] === 'K').map(e => cnt[e[0]]).join(' + ')} = <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `Путей из A в K: ${right}.`, done, 2900);
    });
    g.say('Число путей в вершину = сумма путей во все вершины, откуда к ней идут стрелки.');
  }
  /* ---------- обходы ---------- */
  const bfsOrder = (G, s) => { const vis = [s], q = [s], steps = []; while (q.length){ const v = q.shift(), add = []; for (const u of nb6(G, v)) if (!vis.includes(u)){ vis.push(u); q.push(u); add.push(u); } steps.push([v, add, q.slice()]); } return {order:vis, steps}; };
  const dfsOrder = (G, s) => { const vis = [], moves = []; const go = v => { vis.push(v); for (const u of nb6(G, v)) if (!vis.includes(u)){ moves.push([v, u]); go(u); moves.push([u, v, true]); } }; go(s); return {order:vis, moves}; };
  const lists6 = G => G.V.map(v => `${v}: ${nb6(G, v).join(', ')}`).join('<br>');
  function walkGraph(){ for (;;){ const G = graph6(6, K.rint(7, 8)); if (bfsOrder(G, 'A').order.join('') !== dfsOrder(G, 'A').order.join('')) return G; } }
  function bfs(done){
    const G = walkGraph(), R = bfsOrder(G, 'A'), right = R.order.join(' '), dfo = dfsOrder(G, 'A').order.join(' ');
    F.ask.innerHTML = 'В каком порядке <b>поиск в ширину (BFS)</b> посетит вершины, начиная с A? Соседей берём по алфавиту.';
    const D = gsvg6(G), q = h('div', {class:'q5'});
    F.scene.append(D.sv, q);
    choice(opt(right, [dfo, G.V.join(' '), [...R.order.slice(0, 2), ...R.order.slice(2).reverse()].join(' ')], () => ['A', ...shuffle(G.V.slice(1))].join(' ')), right, async ok => {
      let n = 1; D.vx.A.classList.add('vis');
      for (const [v, add, rest] of R.steps){
        D.vx[v].classList.add('hl'); q.replaceChildren(h('small', {}, `из ${v}:`), ...add.map(u => h('span', {}, u)));
        for (const u of add){ D.e(v, u).classList.add('ok'); D.vx[u].classList.add('vis'); K.pop(D.vx[u], 1.25); n++; await K.wait(320); }
        await K.wait(260); D.vx[v].classList.remove('hl');
        q.replaceChildren(h('small', {}, 'очередь:'), ...rest.map(u => h('span', {}, u)));
        await K.wait(200);
      }
      void n;
      F.note.innerHTML = `BFS идёт «волнами»: сначала все соседи A, потом соседи соседей. Очередь хранит, кого посетить дальше. Порядок: <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `Порядок BFS: ${right}.`, done, 2900);
    }, ['k2']);
    g.say('BFS: сначала все соседи, потом соседи соседей.');
  }
  function dfs(done){
    const G = walkGraph(), R = dfsOrder(G, 'A'), right = R.order.join(' '), bfo = bfsOrder(G, 'A').order.join(' ');
    F.ask.innerHTML = 'В каком порядке <b>поиск в глубину (DFS)</b> посетит вершины, начиная с A? Соседей берём по алфавиту.';
    const D = gsvg6(G);
    F.scene.append(D.sv);
    choice(opt(right, [bfo, G.V.join(' '), ['A', ...R.order.slice(1).reverse()].join(' ')], () => ['A', ...shuffle(G.V.slice(1))].join(' ')), right, async ok => {
      D.put('A'); D.vx.A.classList.add('vis');
      for (const [a, b, back] of R.moves){
        if (!back){ D.e(a, b).classList.add('ok'); await D.ride(a, b, 460); D.vx[b].classList.add('vis'); K.pop(D.vx[b], 1.25); }
        else await D.ride(a, b, 300);
      }
      F.note.innerHTML = `DFS идёт вглубь, пока есть непосещённый сосед, а в тупике возвращается назад к развилке. Порядок: <b>${right}</b>.`;
      K.after(g, st, ok, 'Верно!', `Порядок DFS: ${right}.`, done, 2900);
    }, ['k2']);
    g.say('DFS: идём как можно дальше, а в тупике возвращаемся.');
  }
  /* ---------- какой граф — дерево ---------- */
  function tree(done){
    const V = ['A', 'B', 'C', 'D', 'E'], cand = [...CAND6, DIAG6[K.rint(0, 1)]].filter(([a, b]) => V.includes(a) && V.includes(b)).map(e => [e[0], e[1]]);
    const acyc = E => E.length === V.length - 1 && conn6(V, E);
    let T; for (;;){ T = shuffle(cand).slice(0, 4); if (acyc(T)) break; }
    const extra = cand.find(e => !T.some(x => ekey6(...x) === ekey6(...e)));
    const cyc = [...T, extra];
    let dis; for (;;){ dis = shuffle(cand).slice(0, 4); if (!conn6(V, dis)) break; }
    const forest = T.slice(0, 3);
    const L = shuffle([{E:T, ok:true, why:'дерево ✓'}, {E:cyc, why:'есть цикл'}, {E:dis, why:'цикл, не связный'}, {E:forest, why:'не связный'}]);
    F.ask.innerHTML = 'Какой из графов является <b>деревом</b>? Нажмите на него.';
    const tiles = L.map(x => { const D = gsvg6({V, E:x.E}, {vb:'0 0 270 210'}); return {x, D, el:h('div', {class:'tile'}, D.sv, h('small', {}, ''))}; });
    F.scene.append(h('div', {class:'tl t2 tg5', style:'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto'}, ...tiles.map(t => t.el)));
    const win = tiles.find(t => t.x.ok).el;
    tapPick6(g, st, tiles.map(t => t.el), win, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ win.classList.add('ok'); K.shake(el); }
      for (const t of tiles){
        const E = t.x.E;
        for (const e of E){ const onCyc = reach6(E.filter(x => x !== e), e[0]).has(e[1]); t.D.e(e[0], e[1]).classList.add(t.x.ok ? 'ok' : onCyc ? 'bad' : 'on'); }
        const comp = V.map(v => reach6(E, v)).sort((x, y) => y.size - x.size)[0];
        V.filter(v => !comp.has(v)).forEach(v => t.D.vx[v].classList.add('bad'));
        t.el.lastChild.textContent = t.x.why; K.appear(t.el.lastChild);
        await K.wait(380);
      }
      F.note.innerHTML = `<b>Дерево</b> — связный граф без циклов. У дерева из ${V.length} вершин ровно ${V.length - 1} ${K.plural(V.length - 1, ['ребро', 'ребра', 'рёбер'])}. Красным отмечены циклы и оторванные вершины.`;
      K.after(g, st, ok, 'Верно!', 'Дерево отмечено зелёным.', done, 2800);
    });
    g.say('Дерево: всё связано и нет ни одного цикла.');
  }
  /* ---------- рёбра по матрице смежности ---------- */
  function edges(done){
    const G = graph6(5, K.rint(5, 7)), V = G.V, has = (a, b) => G.E.some(e => ekey6(e[0], e[1]) === ekey6(a, b)), m = G.E.length;
    const tb = h('table', {class:'mx5'}, h('tr', {}, h('th', {}, ''), ...V.map(v => h('th', {}, v))), ...V.map(r => h('tr', {}, h('th', {}, r), ...V.map(c => h('td', {}, r !== c && has(r, c) ? '1' : '0')))));
    F.ask.innerHTML = 'Дана матрица смежности неориентированного графа. Сколько в нём <b>рёбер</b>?';
    const D = gsvg6(G, {vb:'0 0 270 210'}), cnt = h('div', {class:'cnt5'});
    Object.values(D.ed).forEach(e => e.classList.add('hid'));
    F.scene.append(h('div', {class:'gw5'}, tb, D.sv), cnt);
    choice(opt(m, [2 * m, m + 1, m - 1, V.length]), m, async ok => {
      const cells = [...tb.querySelectorAll('tr')].slice(1).map(tr => [...tr.children].slice(1)), b = h('b', {}, '0');
      cnt.replaceChildren('рёбер: ', b); let k = 0;
      for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (has(V[i], V[j])){
        cells[i][j].classList.add('on'); cells[j][i].classList.add('on');
        const e = D.e(V[i], V[j]); e.classList.remove('hid'); e.classList.add('on'); K.anim(e, [{opacity:0}, {opacity:1}], {duration:300});
        b.textContent = ++k; K.pop(b, 1.3); await K.wait(420); e.classList.remove('on');
      }
      F.note.innerHTML = `Матрица симметрична: каждое ребро записано дважды (A–B и B–A). Единиц в матрице ${2 * m}, значит рёбер <b>${m}</b>.`;
      K.after(g, st, ok, 'Верно!', `Рёбер: ${m}.`, done, 2700);
    });
    g.say('Каждое ребро в матрице встречается два раза.');
  }
  g.start();
}});

})();
