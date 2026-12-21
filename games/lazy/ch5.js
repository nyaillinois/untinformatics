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
  const r = String(right), o = uniq([r, ...cands.map(String)]);
  for (let i = 0; o.length < 4 && i < 60; i++){ const m = String(more()); if (!o.includes(m)) o.push(m); }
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

})();
