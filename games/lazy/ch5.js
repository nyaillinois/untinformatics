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

})();
