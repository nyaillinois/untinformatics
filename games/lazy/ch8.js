/* Раздел 8: игры по информационной безопасности. Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ---------- общее для игр раздела ---------- */
K.css('kg-m8-css', `
.kg-m8 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-m8 .ask code,.kg-m8 .kg-opt code,.kg-m8 .xn code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-m8 .kg-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin:12px auto 0}
.kg-m8 .kg-btns.k4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:600px}
.kg-m8 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-m8 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-m8 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-m8 .xn b{color:var(--ink)}
.kg-m8 .exm{text-align:center;font-size:15px;line-height:1.4;margin:0 auto 10px;max-width:540px;padding:8px 12px;border-radius:12px;background:rgba(124,58,237,.08);border:1px dashed #a78bfa}
.kg-m8 .tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:480px;margin:0 auto 8px}
.kg-m8 .tl.t2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:400px}
.kg-m8 .tl.t4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px}
.kg-m8 .tile{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,box-shadow .2s,opacity .25s}
.kg-m8 .tile i{font-style:normal;font-size:28px;line-height:34px}
.kg-m8 .tile b{font-size:13.5px;line-height:1.25;overflow-wrap:anywhere}
.kg-m8 .tile small{font-size:12px;color:var(--mut);line-height:1.25}
.kg-m8 .tile[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-m8 .tile[data-tap]:hover{border-color:#a78bfa;box-shadow:0 0 0 3px rgba(167,139,250,.3)} }
.kg-m8 .tile.sel{border-color:#7c3aed;background:rgba(124,58,237,.13)}
.kg-m8 .tile.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-m8 .tile.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-m8 .tile.miss{border-color:#16a34a;border-style:dashed}
.kg-m8 .tile.dim{opacity:.4}
.kg-m8 .tile .mk{position:absolute;right:-6px;top:-8px;padding:0 6px;border-radius:9px;background:#16a34a;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m8 .tile .mk.r{background:#dc2626}
.kg-m8 .chip7{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 12px/20px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-m8 .chain{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:560px;margin:8px auto 0}
.kg-m8 .chain .st9{padding:4px 10px;border-radius:9px;border:2px solid var(--line);font-size:13.5px;opacity:.35;transition:opacity .3s,border-color .3s,background .3s}
.kg-m8 .chain .st9.on{opacity:1;border-color:#7c3aed;background:rgba(124,58,237,.1)}
.kg-m8 .chain .ar9{color:var(--mut);opacity:.35;transition:opacity .3s}
.kg-m8 .chain .ar9.on{opacity:1}
@container (max-width:520px){
  .kg-m8 .kg-btns,.kg-m8 .kg-btns.k4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m8 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-m8 .kg-opt{padding:10px 6px;font-size:14px}
  .kg-m8 .tl.t4,.kg-m8 .tl:not(.t2):not(.m3){grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-m8 .tile i{font-size:24px;line-height:30px}
  .kg-m8 .tile b{font-size:12.5px}
  .kg-m8 .tile small{font-size:11px}
  .kg-m8 .exm{font-size:14px}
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

/* ===================== 8-4 Печать и ключ: ЭЦП, ключи, сертификат ===================== */
K.css('kg-es-css', `
.kg-es .desk{display:flex;justify-content:center;align-items:flex-start;gap:14px;flex-wrap:wrap;margin:0 auto 6px}
.kg-es .desk>.tl{margin:0;flex:1 1 240px;max-width:300px}
.kg-es .doc8{position:relative;width:230px;padding:12px 12px 10px;background:#fff;color:#111;border-radius:6px;box-shadow:0 6px 18px rgba(15,23,42,.18);text-align:left;font:13px/1.45 Arial,Helvetica,sans-serif}
.kg-es .doc8 h4{margin:0 0 6px;font-size:14px;text-align:center}
.kg-es .doc8 .ln8{transition:background .25s;border-radius:3px;padding:0 2px}
.kg-es .doc8 .ln8.hl{background:#fef08a}
.kg-es .doc8 .sum{font-weight:700}
.kg-es .foot8{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;margin-top:6px;min-height:70px}
.kg-es .doc8 .hash{flex:1;min-width:0;font:11px/1.45 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#475569}
.kg-es .doc8 .hash b{color:#111}
.kg-es .doc8 .hash .no{color:#dc2626}
.kg-es .doc8 .spot{flex:none;width:64px;height:64px;border:2px dashed #cbd5e1;border-radius:50%;display:grid;place-items:center;color:#94a3b8;font-size:10px;text-align:center;line-height:1.1}
.kg-es .seal{flex:none;width:70px;height:70px;pointer-events:none}
.kg-es .seal circle{fill:rgba(124,58,237,.1);stroke:#7c3aed;stroke-width:3}
.kg-es .seal text{fill:#6d28d9;font:800 13px Arial,Helvetica,sans-serif;text-anchor:middle}
.kg-es .seal.ok circle{stroke:#16a34a;fill:rgba(34,197,94,.14)}
.kg-es .seal.ok text{fill:#15803d}
.kg-es .seal.no circle{stroke:#dc2626;fill:rgba(239,68,68,.14)}
.kg-es .seal.no text{fill:#b91c1c}
.kg-es .seal .crack{stroke:#dc2626;stroke-width:3;fill:none;stroke-linecap:round}
.kg-es .tile.pk:not(.ok):not(.bad){background:linear-gradient(180deg,rgba(250,204,21,.18),transparent)}
.kg-es .tile.pb:not(.ok):not(.bad){background:linear-gradient(180deg,rgba(20,184,166,.18),transparent)}
.kg-es .status{text-align:center;font-weight:800;min-height:22px;margin-top:6px}
.kg-es .cert{width:270px;max-width:100%;margin:0 auto;border-radius:12px;background:#fff;color:#111;box-shadow:0 6px 18px rgba(15,23,42,.18);overflow:hidden;text-align:left;font:12.5px/1.4 Arial,Helvetica,sans-serif}
.kg-es .cert .chd{padding:6px 10px;background:#1e3a8a;color:#fff;font-weight:800;font-size:12.5px}
.kg-es .cert.root .chd{background:#7c3aed}
.kg-es .cert .cb{position:relative;padding:6px 10px 8px}
.kg-es .cert .fl{display:flex;gap:6px;padding:1px 3px;border-radius:4px;transition:background .3s}
.kg-es .cert .fl span{color:#64748b;flex:none}
.kg-es .cert .fl b{min-width:0;overflow-wrap:anywhere}
.kg-es .cert .fl.hl{background:#fef08a}
.kg-es .cert .stamp{display:block;width:fit-content;margin:4px 4px 0 auto;padding:2px 8px;border:2px solid #7c3aed;border-radius:8px;color:#6d28d9;font:800 11px Arial,Helvetica,sans-serif;transform:rotate(-6deg);background:#fff}
.kg-es .tree{display:flex;flex-direction:column;align-items:center;gap:4px}
.kg-es .tree .dn{font-size:18px;color:#7c3aed;line-height:1}
.kg-es .safe{display:flex;justify-content:center;align-items:center;gap:10px;margin:10px auto 0;font-size:34px;line-height:1}
.kg-es .safe small{font-size:13px;color:var(--mut)}
.kg-es .shd{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:6px auto 4px}
.kg-es .shd>div{width:120px;padding:8px 4px;border:2px solid var(--line);border-radius:14px 14px 40px 40px;text-align:center;font-size:12.5px;font-weight:700;opacity:.45;transition:opacity .3s,border-color .3s,background .3s}
.kg-es .shd>div i{display:block;font-style:normal;font-size:24px}
.kg-es .shd>div.on{opacity:1;border-color:#16a34a;background:rgba(34,197,94,.14)}
@container (max-width:520px){
  .kg-es .desk{gap:10px}
  .kg-es .desk>.tl{flex-basis:100%}
  .kg-es .doc8{width:210px}
  .kg-es .shd{gap:5px}
  .kg-es .shd>div{width:31%;padding:6px 2px;font-size:10.5px}
}
`);
/* «отпечаток» документа: короткий хеш FNV-1a */
const hash8 = s => { let x = 0x811c9dc5; for (const c of s){ x ^= c.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(16).padStart(8, '0'); };
const ESKEYS = [{k:'priv', i:'🔑', b:'Закрытый ключ', s:'есть только у владельца'}, {k:'pub', i:'🗝️', b:'Открытый ключ', s:'есть у всех'},
  {k:'root', i:'📜', b:'Корневой сертификат', s:'у удостоверяющего центра'}, {k:'sms', i:'💬', b:'SMS-код', s:'приходит на телефон'}];
const ESDOCS = [{t:'Заявление', l:['Прошу выдать справку', 'с места учёбы.'], sum:'Ученица 10 «А»'}, {t:'Платёж', l:['Перевод за обучение', 'на счёт школы.'], sum:'Сумма: 10 000 ₸'},
  {t:'Договор', l:['Аренда кабинета', 'на 1 месяц.'], sum:'Цена: 50 000 ₸'}];
const ESWHO = ['Айгерим', 'Ерлан', 'Дана', 'Нурлан', 'Аружан'];
const CERTQ = [
  {q:'Кто выдаёт сертификат ЭЦП?', o:['удостоверяющий центр (НУЦ РК)', 'интернет-провайдер', 'антивирусная компания', 'банк данных'], f:'iss', e:'Сертификат выдаёт <b>удостоверяющий центр</b>. В Казахстане это НУЦ РК — бесплатно через eGov.kz и ЦОНы.'},
  {q:'Для чего нужен корневой сертификат?', o:['им заверяют сертификаты пользователей', 'им сортируют файлы', 'им входят в электронную почту', 'в нём хранят пароли'], f:'root', e:'<b>Корневой сертификат</b> — сертификат самого удостоверяющего центра. Им заверены сертификаты пользователей, поэтому их подлинность можно проверить.'},
  {q:'Сертификат AUTH_RSA нужен для…', o:['входа на портал (например, eGov)', 'подписания документов', 'шифрования диска', 'оплаты покупок'], f:'use', e:'<b>AUTH_RSA</b> — для входа (аутентификации) на порталы. Для подписания документов — ключ RSA или GOST.'},
  {q:'Сколько обычно действует сертификат ЭЦП НУЦ РК?', o:['1 год', '1 день', '10 лет', 'бессрочно'], f:'date', e:'Сертификат действует ограниченное время — обычно <b>1 год</b>. Потом его перевыпускают.'},
];
const ESTORE = [{k:'p12', i:'💾', b:'Файл .p12 с паролем', ok:1}, {k:'card', i:'💳', b:'Смарт-карта или токен', ok:1}, {k:'id', i:'🪪', b:'Удостоверение с чипом', ok:1},
  {k:'post', i:'📢', b:'Пост в соцсети'}, {k:'mail', i:'✉️', b:'Тема письма'}, {k:'wall', i:'🖼️', b:'Обои рабочего стола'}];
const GUARQ = [
  {q:'Подписавший говорит: «Я этого не подписывал». Но подпись доказывает обратное.', r:'неотказуемость'},
  {q:'Банк уверен, что документ не меняли после того, как его подписали.', r:'целостность'},
  {q:'Банк уверен, что документ подписал именно владелец ключа, а не кто-то другой.', r:'подлинность'},
];
const TOOLQ = [
  {q:'Какая программа нужна для работы с ЭЦП на порталах РК?', o:['NCALayer', 'Paint', 'WinRAR', 'Skype'], steps:['eGov.kz: «Войти по ЭЦП»', 'NCALayer', 'ключ AUTH_RSA + пароль', '✓ вход выполнен']},
  {q:'В каком формате хранится файл с ключами ЭЦП НУЦ РК?', o:['.p12', '.docx', '.exe', '.zip'], steps:['папка с ключами', 'AUTH_RSA256_….p12', 'RSA256_….p12', '🔒 открыть только с паролем']},
  {q:'Как вставить строку подписи в Word?', o:['Вставка → Текст → Строка подписи', 'Файл → Печать', 'Главная → Шрифт', 'Вид → Масштаб'], steps:['Вставка', 'Текст', 'Строка подписи', 'Подписать → «только чтение»']},
];

ENT.game('esign', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m8 kg-es', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.cq = shuffle(CERTQ.slice()); st.gq = shuffle(GUARQ.slice()); st.tq = shuffle(TOOLQ.slice()); st.who = shuffle(ESWHO.slice());
    const plan = ['sign', 'verify', 'tamper', 'cert', 'store', 'guar', 'cert', 'tool'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({sign:keyTask, verify:keyTask, tamper, cert, store, guar, tool})[kind](kind, next); },
      () => g.finish({say:'Подписывают закрытым ключом, проверяют открытым. ЭЦП гарантирует подлинность, целостность и неотказуемость: изменили документ — подпись недействительна. Сертификат выдаёт удостоверяющий центр (НУЦ РК), корневой сертификат заверяет сертификаты пользователей. Ключи — в файле .p12, на смарт-карте или в удостоверении с чипом, под паролем; для порталов нужна программа NCALayer.'}));
  }
  /* документ: текст, отпечаток и место для печати */
  function doc(D){
    const lines = D.l.map(t => h('div', {class:'ln8'}, t)), sum = h('div', {class:'ln8 sum'}, D.sum), hs = h('div', {class:'hash'});
    const spot = h('div', {class:'spot'}, 'место для подписи');
    const el = h('div', {class:'doc8'}, h('h4', {}, D.t), ...lines, sum, h('div', {class:'foot8'}, hs, spot));
    return {el, lines:[...lines, sum], sum, hs, spot, text:() => [D.t, ...lines.map(x => x.textContent), sum.textContent].join('|')};
  }
  function seal(who){
    const s = K.s('svg', {class:'seal', viewBox:'0 0 80 80'}, K.s('circle', {cx:40, cy:40, r:35}), K.s('text', {x:40, y:37}, 'ЭЦП'), K.s('text', {x:40, y:53, style:'font-size:10px'}, who));
    return s;
  }
  async function stamp(D, who){
    const s = seal(who); D.spot.replaceWith(s);
    await K.anim(s, [{transform:'scale(2.2) rotate(-25deg)', opacity:0}, {transform:'scale(.92) rotate(-8deg)', opacity:1, offset:.7}, {transform:'rotate(-8deg)', opacity:1}], {duration:520, easing:'ease-out', fill:'forwards'});
    K.burst(s, 10);
    return s;
  }
  async function scan(D){ for (const l of D.lines){ l.classList.add('hl'); await K.wait(160); l.classList.remove('hl'); } }
  /* ---------- каким ключом подписать / проверить ---------- */
  function keyTask(kind, done){
    const sign = kind === 'sign', who = st.who.pop(), D = doc(K.pick(ESDOCS));
    F.ask.innerHTML = sign ? `${who} подписывает документ. Каким ключом? Нажмите на него.` : `Банк получил документ, подписанный ЭЦП. Чем он проверит подпись?`;
    const T = tiles(ESKEYS, 't2'); T.T.priv.classList.add('pk'); T.T.pub.classList.add('pb');
    F.scene.append(h('div', {class:'desk'}, T.el, D.el));
    const stat = h('div', {class:'status'}); F.scene.append(stat);
    let S = null, h0 = hash8(D.text());
    if (!sign){ D.hs.innerHTML = `отпечаток:<br><b>${h0}</b>`; S = seal(who); D.spot.replaceWith(S); S.style.transform = 'rotate(-8deg)'; }
    const right = T.T[sign ? 'priv' : 'pub'];
    tapPick(g, st, Object.values(T.T), right, async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ right.classList.add('ok'); K.shake(el); }
      await chipFly(g.root, right, sign ? D.spot : S, sign ? '🔑 закрытый' : '🗝️ открытый', {color:sign ? '#ca8a04' : '#0d9488', pop:false});
      await scan(D);
      if (sign){
        D.hs.innerHTML = `отпечаток:<br><b>${h0}</b>`; K.appear(D.hs);
        await stamp(D, who); stat.textContent = '✍️ документ подписан';
        F.note.innerHTML = 'Подпись создают <b>закрытым</b> ключом — он есть только у владельца. Закрытый ключ «запечатывает» отпечаток документа.';
      } else {
        D.hs.innerHTML = `в подписи: <b>${h0}</b><br>у документа: <b>${h0}</b> ✓`;
        S.classList.add('ok'); K.pop(S); stat.textContent = '✅ подпись верна';
        F.note.innerHTML = 'Подпись проверяют <b>открытым</b> ключом — он есть у всех. Отпечатки совпали: документ подписал владелец, и его не меняли.';
      }
      K.after(g, st, ok, 'Верно!', 'Правильный ключ подсвечен зелёным.', done, 2400);
    });
    g.say('ЭЦП основана на асимметричном шифровании: у владельца два разных ключа.');
  }
  /* ---------- документ изменили после подписи ---------- */
  async function tamper(kind, done){
    const who = st.who.pop() || 'Арман', D = doc(ESDOCS[K.rint(1, 2)]);
    F.ask.textContent = 'Документ подписан. Посмотрите, что случится дальше…';
    const h0 = hash8(D.text());
    D.hs.innerHTML = `отпечаток:<br><b>${h0}</b>`;
    const S = seal(who); D.spot.replaceWith(S); S.style.transform = 'rotate(-8deg)';
    const stat = h('div', {class:'status'}, '✍️ документ подписан');
    F.scene.append(h('div', {class:'desk'}, D.el), stat);
    g.say('Кто-то открыл подписанный документ…');
    await K.wait(700); if (!g.alive()) return;
    const txt = D.sum.textContent, m = txt.match(/\d[\d ]*\d/), from = m[0], to = from.replace(/^\d+/, d => d + '0');
    const pre = txt.slice(0, m.index), post = txt.slice(m.index + from.length);
    D.sum.classList.add('hl');
    for (let k = from.length; k >= 0; k--){ D.sum.textContent = pre + from.slice(0, k) + post; await K.wait(55); }
    for (let k = 1; k <= to.length; k++){ D.sum.textContent = pre + to.slice(0, k) + post; await K.wait(85); }
    K.pop(D.sum);
    stat.textContent = `✏️ сумму исправили: ${from} → ${to}`;
    await K.wait(400); if (!g.alive()) return;
    F.ask.textContent = 'Документ изменили после подписи. Что с подписью?';
    const right = 'подпись станет недействительной';
    const box = choose(g, st, shuffle([right, 'подпись обновится сама', 'ничего не изменится', 'документ удалится']), right, async ok => {
      await scan(D);
      const h1 = hash8(D.text());
      D.hs.innerHTML = `в подписи: <b>${h0}</b><br>у документа: <b class="no">${h1}</b> ≠`;
      S.classList.add('no'); S.append(K.s('path', {class:'crack', d:'M18 18 L62 62 M62 18 L18 62'})); K.shake(S);
      stat.textContent = '❌ подпись недействительна';
      F.note.innerHTML = 'ЭЦП гарантирует <b>целостность</b>: любое изменение меняет отпечаток документа, и подпись перестаёт с ним сходиться.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2500);
    });
    F.area.append(box);
  }
  /* ---------- сертификат и удостоверяющий центр ---------- */
  function cert(kind, done){
    const Q = st.cq.pop(), who = st.who.pop() || 'Дана';
    F.ask.textContent = Q.q;
    const y = 2026, d = `${String(K.rint(1, 28)).padStart(2, '0')}.${String(K.rint(1, 12)).padStart(2, '0')}`;
    const fl = (k, a, b) => h('div', {class:'fl', 'data-f':k}, h('span', {}, a), h('b', {}, b));
    const root = h('div', {class:'cert root'}, h('div', {class:'chd'}, '🏛️ Корневой сертификат НУЦ РК'), h('div', {class:'cb'}, fl('o', 'Владелец:', 'Национальный удостоверяющий центр')));
    const body = h('div', {class:'cb'}, fl('own', 'Владелец:', who), fl('key', 'Открытый ключ:', '04a1 7c…9f3e'), fl('use', 'Назначение:', Q.f === 'use' ? 'AUTH_RSA — ?' : 'AUTH_RSA — вход на портал'),
      fl('iss', 'Выдан:', Q.f === 'iss' ? '?' : 'НУЦ РК'), fl('date', 'Действует:', Q.f === 'date' ? `${d}.${y} – ?` : `${d}.${y} – ${d}.${y + 1}`));
    const user = h('div', {class:'cert'}, h('div', {class:'chd'}, '🪪 Сертификат пользователя'), body);
    const dn = h('div', {class:'dn'}, '⬇');
    F.scene.append(h('div', {class:'tree'}, root, dn, user));
    root.style.opacity = dn.style.opacity = '.35';
    const right = Q.o[0];
    const box = choose(g, st, shuffle(Q.o.slice()), right, async ok => {
      root.style.opacity = dn.style.opacity = ''; K.pop(root);
      const f = body.querySelector(`[data-f="${Q.f === 'root' ? 'iss' : Q.f}"]`);
      if (Q.f === 'iss') f.querySelector('b').textContent = 'НУЦ РК';
      if (Q.f === 'use') f.querySelector('b').textContent = 'AUTH_RSA — вход на портал';
      if (Q.f === 'date') f.querySelector('b').textContent = `${d}.${y} – ${d}.${y + 1}`;
      f.classList.add('hl'); K.pop(f);
      const s = h('div', {class:'stamp'}, 'заверено НУЦ');
      await K.wait(300);
      body.append(s); await chipFly(g.root, root, s, '📜 подпись НУЦ', {pop:false});
      K.anim(s, [{transform:'scale(1.8) rotate(-25deg)', opacity:0}, {transform:'rotate(-6deg)', opacity:1}], {duration:380, easing:'ease-out'});
      F.note.innerHTML = Q.e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${esc(right)}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Сертификат связывает открытый ключ с владельцем.');
  }
  /* ---------- где хранить ключи ---------- */
  function store(kind, done){
    F.ask.innerHTML = 'Где можно хранить ключи ЭЦП? Отметьте <b>все</b> подходящие места и нажмите «Проверить».';
    const T = tiles(shuffle(ESTORE.slice()));
    const safe = h('div', {class:'safe'}, h('span', {}, '🔐'), h('small', {}, 'сейф для ключей'));
    F.scene.append(T.el, safe);
    const good = ESTORE.filter(x => x.ok).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, async ok => {
      for (const t of good){ await chipFly(g.root, t, safe.firstChild, t.querySelector('i').textContent, {ms:480, pop:false}); K.pop(safe.firstChild); }
      Object.values(T.T).filter(t => !good.includes(t)).forEach(t => { t.classList.add('dim'); t.append(h('span', {class:'mk r'}, 'опасно')); });
      F.note.innerHTML = 'Ключи хранят в файле <b>.p12</b>, на <b>смарт-карте или токене</b>, в <b>удостоверении с чипом</b> — и всегда под паролем. Закрытый ключ нельзя показывать никому.';
      K.after(g, st, ok, 'Верно!', 'Зелёным отмечены безопасные места.', done, 2400);
    });
    g.say('Закрытый ключ — как печать и подпись в одном: его прячут.');
  }
  /* ---------- что гарантирует ЭЦП ---------- */
  function guar(kind, done){
    const Q = st.gq.pop();
    F.ask.textContent = 'Какое свойство ЭЦП здесь сработало?';
    const sh = {подлинность:'👤', целостность:'📄', неотказуемость:'✍️'};
    const shd = h('div', {class:'shd'}, ...Object.keys(sh).map(k => h('div', {'data-k':k}, h('i', {}, sh[k]), ({подлинность:'подлин\u00ADность', целостность:'целост\u00ADность', неотказуемость:'неотка\u00ADзуемость'})[k])));
    F.scene.append(h('div', {class:'exm'}, Q.q), shd);
    const box = choose(g, st, shuffle(['подлинность', 'целостность', 'неотказуемость', 'доступность']), Q.r, async ok => {
      const s = shd.querySelector(`[data-k="${Q.r}"]`); s.classList.add('on'); K.pop(s); K.burst(s, 8);
      F.note.innerHTML = 'ЭЦП гарантирует: <b>подлинность</b> — подписал именно владелец; <b>целостность</b> — документ не изменён; <b>неотказуемость</b> — автор не откажется от подписи.';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2400);
    });
    F.area.append(box);
    g.say('Подлинность — кто подписал, целостность — что не изменилось, неотказуемость — не откажешься.');
  }
  /* ---------- программа, формат, Word ---------- */
  function tool(kind, done){
    const Q = st.tq.pop(), right = Q.o[0];
    F.ask.textContent = Q.q;
    const box = choose(g, st, shuffle(Q.o.slice()), right, async ok => {
      await chainShow(F.scene, Q.steps);
      F.note.innerHTML = right === 'NCALayer' ? 'Чтобы портал (eGov, банк) мог работать с вашим ключом, на компьютер ставят программу <b>NCALayer</b>.'
        : right === '.p12' ? 'Ключи НУЦ РК хранятся в файлах формата <b>.p12</b>, открыть их можно только с паролем.'
        : 'В Word: <b>Вставка → Текст → Строка подписи</b>. Подписанный документ становится «только для чтения».';
      K.after(g, st, ok, 'Верно!', `Правильно: ${esc(right)}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Вспомните, как ЭЦП работает на практике.');
  }
  g.start();
}});

/* ===================== 8-1 Киберпатруль: вредоносные программы, фишинг, атаки ===================== */
K.css('kg-cy-css', `
.kg-cy .scn8{position:relative;max-width:480px;margin:6px auto 8px;padding:12px 8px 10px;border-radius:16px;border:2px solid var(--line);background:linear-gradient(180deg,rgba(244,63,94,.09),rgba(244,63,94,.02))}
.kg-cy .tro8{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:3px;min-height:26px;margin:0 auto 4px;font-size:13.5px;color:var(--mut)}
.kg-cy .tro8 span{font-size:18px;line-height:24px}
.kg-cy .pc8{position:relative;max-width:320px;min-height:136px;margin:0 auto;padding:8px;border:6px solid #1f2937;border-bottom-width:16px;border-radius:12px;background:linear-gradient(160deg,#dbeafe,#e0e7ff);color:#0f172a;overflow:hidden}
.kg-cy .pc8.red{background:linear-gradient(160deg,#fee2e2,#fecaca)}
.kg-cy .fl8{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 4px}
.kg-cy .fi8{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;font-size:10.5px;line-height:1.2;text-align:center;overflow-wrap:anywhere;transition:filter .3s,opacity .3s}
.kg-cy .fi8 i{font-style:normal;font-size:26px;line-height:32px}
.kg-cy .fi8 .bg8{position:absolute;right:4px;top:-5px;font-size:14px;line-height:1}
.kg-cy .fi8.sick{filter:hue-rotate(70deg) saturate(1.6)}
.kg-cy .fi8.lock{opacity:.55}
.kg-cy .cur8{position:absolute;font-size:20px;line-height:1;pointer-events:none;z-index:2}
.kg-cy .row8{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px}
.kg-cy .row8+.row8{margin-top:8px}
.kg-cy .who8{display:inline-flex;flex-direction:column;align-items:center;font-size:11px;color:var(--mut);line-height:1.2;text-align:center}
.kg-cy .who8 i{font-style:normal;font-size:32px;line-height:38px}
.kg-cy .net8{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 6px;max-width:300px;margin:0 auto}
.kg-cy .net8.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
.kg-cy .nd8{display:flex;flex-direction:column;align-items:center;font-size:10.5px;color:var(--mut)}
.kg-cy .nd8 i{position:relative;font-style:normal;font-size:30px;line-height:36px}
.kg-cy .nd8 i b{position:absolute;right:-8px;top:-6px;font-size:14px;line-height:1}
.kg-cy .pop8{position:absolute;max-width:62%;padding:4px 8px;border-radius:6px;background:#fef08a;border:2px solid #f59e0b;color:#111827;font:800 12px/1.25 Arial,Helvetica,sans-serif;box-shadow:0 4px 10px rgba(15,23,42,.25);white-space:nowrap}
.kg-cy .rw8{position:absolute;inset:14px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:8px;background:#7f1d1d;color:#fff;font:800 12.5px/1.3 Arial,Helvetica,sans-serif;text-align:center;box-shadow:0 6px 16px rgba(0,0,0,.35);padding:6px}
.kg-cy .rw8 i{font-style:normal;font-size:26px}
.kg-cy .kb8{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin-top:8px}
.kg-cy .ky8{min-width:20px;height:24px;padding:0 4px;border-radius:5px;background:#fff;border:1px solid #94a3b8;box-shadow:0 2px 0 #94a3b8;font:700 12px/22px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#0f172a;text-align:center}
.kg-cy .ky8.dn{transform:translateY(2px);box-shadow:none;background:#c7d2fe}
.kg-cy .fld8{min-height:26px;padding:3px 8px;border-radius:6px;background:#fff;border:1px solid #94a3b8;font:700 13px/20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-cy .log8{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:3px 8px;border-radius:6px;background:#111827;color:#86efac;font:700 12px/20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-cy .cap8{text-align:center;margin-top:8px;font-size:13px;line-height:1.35;color:var(--mut)}
.kg-cy .cap8 b{color:var(--ink)}
.kg-cy .msg8{position:relative;max-width:440px;margin:0 auto;padding:10px 12px 12px;border-radius:14px;background:var(--card);border:2px solid var(--line);text-align:left;font-size:15px;line-height:1.5;box-shadow:0 6px 16px rgba(15,23,42,.1)}
.kg-cy .mh8{margin-bottom:6px;padding-bottom:5px;border-bottom:1px solid var(--line);font-size:12.5px;line-height:1.3;color:var(--mut)}
.kg-cy .fr8{display:inline-block;max-width:100%;margin:2px 0;padding:1px 5px;border-radius:7px;border:2px dashed rgba(148,163,184,.7);transition:background .2s,border-color .2s}
.kg-cy .fr8[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-cy .fr8[data-tap]:hover{border-color:#a78bfa;background:rgba(167,139,250,.12)} }
.kg-cy .fr8.sel{border-style:solid;border-color:#7c3aed;background:rgba(124,58,237,.16)}
.kg-cy .fr8.ok{border-style:solid;border-color:#16a34a;background:rgba(34,197,94,.18)}
.kg-cy .fr8.bad{border-style:solid;border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-cy .fr8.miss{border-style:dashed;border-color:#16a34a;background:rgba(34,197,94,.08)}
.kg-cy .stp8{position:absolute;right:10px;bottom:-12px;padding:1px 10px;border:3px solid #dc2626;border-radius:8px;background:var(--card);color:#dc2626;font:900 15px/1.3 Arial,Helvetica,sans-serif;transform:rotate(-8deg);white-space:nowrap}
.kg-cy .dd8{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;max-width:360px;margin:0 auto}
.kg-cy .bots8{display:grid;grid-template-columns:repeat(2,30px);gap:2px 4px}
.kg-cy .bots8 span{font-size:24px;line-height:30px;text-align:center}
.kg-cy .srv8{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--mut)}
.kg-cy .srv8 i{position:relative;font-style:normal;font-size:40px;line-height:46px}
.kg-cy .ld8{width:74px;height:8px;border-radius:4px;background:rgba(148,163,184,.35);overflow:hidden}
.kg-cy .ld8 span{display:block;width:0;height:100%;background:#16a34a;transition:background .3s}
.kg-cy .ld8 span.hot{background:#dc2626}
.kg-cy .fw8{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;max-width:340px;margin:0 auto}
.kg-cy .wall8{display:flex;flex-direction:column;align-items:center;font-size:11px;color:var(--mut)}
.kg-cy .wall8 i{display:block;width:26px;height:70px;border-radius:4px;background:repeating-linear-gradient(0deg,#b45309 0 12px,#fed7aa 12px 14px),#b45309;box-shadow:inset 0 0 0 2px #92400e}
.kg-cy .db8{display:flex;flex-direction:column;gap:3px;padding:6px 8px;border-radius:8px;background:#111827;color:#e5e7eb;font:700 11px/1.35 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-align:left}
.kg-cy .db8 em{font-style:normal;color:#fbbf24}
.kg-cy .db8 span.hit,.kg-cy .sc8 .hit{background:rgba(239,68,68,.35);border-radius:4px}
.kg-cy .sc8{position:relative;display:flex;flex-direction:column;gap:4px;min-width:150px;padding:6px 8px;border-radius:8px;background:#fff;border:1px solid #cbd5e1;color:#0f172a;font-size:12px;text-align:left;overflow:hidden}
.kg-cy .sc8 div{padding:1px 4px}
.kg-cy .beam8{position:absolute;left:0;right:0;top:0;height:3px;background:#22c55e;box-shadow:0 0 10px #22c55e}
.kg-cy .chat8{display:flex;flex-direction:column;gap:5px;max-width:380px;min-height:120px;margin:0 auto;padding:8px;border-radius:14px;background:rgba(14,165,233,.08);border:2px solid var(--line)}
.kg-cy .ch8h{font-size:12.5px;font-weight:700;color:var(--mut);text-align:center}
.kg-cy .cm8{max-width:88%;align-self:flex-start;padding:4px 9px;border-radius:12px 12px 12px 3px;background:var(--card);border:1px solid var(--line);font-size:13px;line-height:1.35;text-align:left}
.kg-cy .cm8 small{display:block;font-size:11px;font-weight:700;color:#7c3aed}
.kg-cy .cm8.me{align-self:flex-end;border-radius:12px 12px 3px 12px;background:rgba(34,197,94,.14)}
.kg-cy .cm8.sys{align-self:center;background:transparent;border:0;color:var(--mut);font-size:12px;text-align:center}
@container (max-width:520px){
  .kg-cy .msg8{font-size:14px}
  .kg-cy .pc8{padding:6px}
  .kg-cy .fi8 i{font-size:22px;line-height:28px}
  .kg-cy .pop8{font-size:11px}
  .kg-cy .scn8{padding:10px 5px 8px}
  .kg-cy .nd8 i{font-size:26px;line-height:32px}
  .kg-cy .bots8{grid-template-columns:repeat(2,26px)}
  .kg-cy .bots8 span{font-size:20px;line-height:26px}
}
`);
const MAL8 = [
  {k:'virus', n:'вирус', t:'🦠', e:'<b>Вирус</b> внедряет свои копии в другие файлы. Чтобы он заработал, пользователь должен сам запустить заражённый файл.'},
  {k:'worm', n:'червь', t:'🐛', e:'<b>Червь</b> сам распространяется по сети с компьютера на компьютер — без помощи пользователя.'},
  {k:'trojan', n:'троян', t:'🐴', e:'<b>Троян</b> притворяется полезной программой, а сам ворует данные или открывает доступ злоумышленнику.'},
  {k:'spy', n:'шпионская программа', t:'👁️', e:'<b>Шпионская программа</b> (spyware) тайно собирает данные: пароли, нажатия клавиш (кейлоггер).'},
  {k:'ransom', n:'программа-вымогатель', t:'🔒', e:'<b>Программа-вымогатель</b> (ransomware) шифрует файлы и требует выкуп.'},
  {k:'adware', n:'рекламная программа', t:'📢', e:'<b>Рекламная программа</b> (adware) навязчиво показывает рекламу.'},
  {k:'botnet', n:'ботнет', t:'🤖', e:'<b>Ботнет</b> — сеть заражённых компьютеров-ботов, которыми удалённо управляет злоумышленник.'},
];
const FILES8 = [['📄', 'отчёт'], ['🖼️', 'фото'], ['🎵', 'музыка'], ['📊', 'оценки']];
const files8 = (box, list = FILES8) => { const F = list.map(([i, n]) => h('div', {class:'fi8'}, h('i', {}, i), n)); box.append(h('div', {class:'fl8'}, ...F)); return F; };
const badge8 = (el, t) => { const b = h('span', {class:'bg8'}, t); el.append(b); K.pop(b, 1.8); return b; };
const who8 = (i, t) => h('span', {class:'who8'}, h('i', {}, i), t);
const cap8 = (box, html) => { const c = h('div', {class:'cap8', html}); box.append(c); K.appear(c); return c; };
/* курсор «двойным щелчком» открывает файл */
async function click8(pc, el){
  const c = h('span', {class:'cur8'}, '👆'), r = pc.getBoundingClientRect(), t = el.getBoundingClientRect();
  pc.append(c);
  const x = t.left - r.left + t.width / 2 - 4, y = t.top - r.top + t.height / 2;
  await K.anim(c, [{transform:`translate(${r.width - 30}px, ${r.height - 10}px)`}, {transform:`translate(${x}px, ${y}px)`}], {duration:550, easing:'ease-in-out', fill:'forwards'});
  for (let k = 0; k < 2; k++){ await K.anim(el, [{transform:'scale(1)'}, {transform:'scale(.85)'}, {transform:'scale(1)'}], {duration:160}); }
  c.remove();
}
const MSC8 = {
  async virus(g, sc){
    const pc = h('div', {class:'pc8'}); sc.append(pc);
    const F = files8(pc, [['🎮', 'игра.exe'], ...FILES8.slice(0, 3)]);
    badge8(F[0], '🦠');
    await K.wait(400); await click8(pc, F[0]);
    for (const f of F.slice(1)){ if (!sc.isConnected) return; await chipFly(g.root, F[0], f, '🦠', {color:'#16a34a', ms:420, pop:false}); f.classList.add('sick'); badge8(f, '🦠'); }
    cap8(sc, 'Пользователь сам запустил файл, и программа <b>внедрила свои копии</b> в другие файлы.');
  },
  async worm(g, sc){
    const N = Array.from({length:8}, (_, k) => h('div', {class:'nd8'}, h('i', {}, '💻'), 'ПК ' + (k + 1)));
    sc.append(h('div', {class:'net8'}, ...N));
    await K.wait(300); badge8(N[0].firstChild, '🐛');
    for (let k = 1; k < N.length; k++){
      if (!sc.isConnected) return;
      await chipFly(g.root, N[k - 1], N[k], '🐛', {color:'#16a34a', ms:360, arc:14, pop:false}); badge8(N[k].firstChild, '🐛');
    }
    cap8(sc, 'Никто ничего не нажимал — программа <b>сама переползла по сети</b> на все компьютеры.');
  },
  async trojan(g, sc){
    const pc = h('div', {class:'pc8'}), hk = who8('🕵️', 'злоумышленник');
    sc.append(h('div', {class:'row8'}, pc, hk));
    pc.style.flex = '1 1 200px';
    const F = files8(pc, [['🎁', 'game.exe'], ['🔑', 'пароли'], ['💳', 'карта'], ['🖼️', 'фото']]);
    await K.wait(400); await click8(pc, F[0]);
    F[0].firstChild.textContent = '🎮'; K.pop(F[0], 1.3);
    await K.wait(300); badge8(F[0], '🥷');
    for (const f of [F[1], F[2]]){ if (!sc.isConnected) return; await chipFly(g.root, f, hk, f.firstChild.textContent, {color:'#dc2626', ms:520}); }
    cap8(sc, 'Снаружи — «бесплатная игра», внутри — программа, которая <b>ворует данные</b> для злоумышленника.');
  },
  async spy(g, sc){
    const pc = h('div', {class:'pc8'}), hk = who8('🕵️', 'злоумышленник'), fld = h('div', {class:'fld8'}), log = h('span'), lg = h('div', {class:'log8'}, '👁️', log);
    pc.append(h('div', {class:'cap8', style:'margin:0 0 4px;color:#334155'}, '🔐 Вход в почту: пароль'), fld);
    const keys = [...'qwerty7'].map(c => h('span', {class:'ky8'}, c));
    pc.append(h('div', {class:'kb8'}, ...keys));
    sc.append(pc, h('div', {class:'row8', style:'margin-top:8px'}, lg, hk));
    await K.wait(400);
    for (const k of keys){
      if (!sc.isConnected) return;
      k.classList.add('dn'); fld.textContent += '•'; log.textContent += k.textContent;
      await K.wait(220); k.classList.remove('dn');
    }
    K.pop(lg, 1.15); await K.wait(300);
    await chipFly(g.root, lg, hk, '📝 qwerty7', {color:'#dc2626', ms:620});
    cap8(sc, 'На экране — точки, а программа <b>тайно записала каждую клавишу</b> и отправила пароль.');
  },
  async ransom(g, sc){
    const pc = h('div', {class:'pc8'}); sc.append(pc);
    const F = files8(pc, [...FILES8, ['📝', 'реферат'], ['🎬', 'видео'], ['📚', 'книги'], ['📁', 'проект']]);
    await K.wait(400);
    for (const f of F){ if (!sc.isConnected) return; f.classList.add('lock'); badge8(f, '🔒'); await K.wait(170); }
    pc.classList.add('red');
    const w = h('div', {class:'rw8'}, h('i', {}, '💀'), 'Ваши файлы зашифрованы!', h('span', {}, 'Заплатите 300 $, чтобы вернуть их'));
    pc.append(w); await K.anim(w, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1)', opacity:1}], {duration:380, easing:'cubic-bezier(.3,1.4,.6,1)'});
    cap8(sc, 'Файлы <b>зашифрованы</b>, а за ключ требуют деньги.');
  },
  async adware(g, sc){
    const pc = h('div', {class:'pc8'}); sc.append(pc); files8(pc);
    const ads = ['🔥 СКИДКА 90%!', '🎰 Вы выиграли!', '🛍️ Купи сейчас!', '💊 Похудей за день!', '📱 Новый смартфон!', '🎁 Жми сюда!'];
    await K.wait(400);
    for (let k = 0; k < ads.length; k++){
      if (!sc.isConnected) return;
      const p = h('div', {class:'pop8'}, ads[k]);
      Object.assign(p.style, {left:[4, 30, 10, 38, 2, 24][k] + '%', top:[4, 26, 50, 62, 78, 40][k] + '%'});
      pc.append(p); K.anim(p, [{transform:'scale(.2)', opacity:0}, {transform:'scale(1)', opacity:1}], {duration:260, easing:'cubic-bezier(.3,1.5,.6,1)'});
      await K.wait(260);
    }
    cap8(sc, 'Окна с рекламой <b>выскакивают снова и снова</b> и мешают работать.');
  },
  async botnet(g, sc){
    const N = Array.from({length:6}, (_, k) => h('div', {class:'nd8'}, h('i', {}, '💻'), 'ПК ' + (k + 1))), hk = who8('🧑‍💻', 'хозяин ботнета');
    sc.append(h('div', {class:'row8'}, hk), h('div', {class:'net8 n3', style:'margin-top:8px'}, ...N));
    await K.wait(400);
    await Promise.all(N.map((n, k) => K.wait(k * 110).then(() => chipFly(g.root, hk, n, '⚡', {color:'#7c3aed', ms:460, pop:false})).then(() => { n.firstChild.textContent = '🤖'; K.pop(n, 1.3); })));
    await K.wait(250);
    cap8(sc, 'Заражённые компьютеры стали <b>ботами</b> и выполняют команды злоумышленника — например, вместе атакуют сайт.');
  },
};

/* ---------- найди признаки фишинга ---------- */
const PHQ8 = [
  {h:'💬 SMS от «KASPI»', p:[['Уважаемый клиент!', 0], ['Карта будет заблокирована через 1 час.', 1], ['Подтвердите данные на сайте', 0], ['kaspi-bank-secure.top', 1], ['и введите номер карты и CVV.', 1]],
    w:'Срочность, чужой адрес (у банка — kaspi.kz) и просьба ввести данные карты.'},
  {h:'✉️ Instagram &lt;security@instagrarn.com&gt;', p:[['Мы заметили вход с нового устройства.', 0], ['Если это были не вы,', 0], ['срочно смените пароль по ссылке', 1], ['instagrarn.com/login', 1]],
    w:'«rn» вместо «m»: instagrarn.com — поддельный адрес, а срочность мешает подумать.'},
  {h:'💬 Telegram · Дана (новый номер)', p:[['Привет! Это Дана.', 0], ['Пишу с нового номера.', 1], ['Срочно скинь 5 000 ₸ на эту карту,', 1], ['потом объясню.', 0], ['Никому не говори!', 1]],
    w:'Новый номер, срочная просьба о деньгах и секретность — перезвоните подруге на старый номер.'},
  {h:'✉️ Бухгалтерия &lt;buh-oplata@mail.win&gt;', p:[['Добрый день!', 0], ['Счёт на оплату во вложении:', 0], ['📎 Счёт.pdf.exe', 1], ['Оплатите сегодня, иначе штраф!', 1]],
    w:'Двойное расширение .pdf.exe — это программа, а не документ. Плюс угроза штрафом.'},
  {h:'✉️ Apple Prize &lt;win@apple-prize.win&gt;', p:[['🎉 Поздравляем!', 0], ['Вы выиграли iPhone 16!', 1], ['Оплатите только доставку — 990 ₸', 1], ['в течение 15 минут', 1], ['на сайте apple-prize.win', 1]],
    w:'Неожиданный «выигрыш», плата за доставку, таймер и чужой сайт — классический фишинг.'},
  {h:'📞 Звонок с номера +7 700 ...', p:[['Здравствуйте, я из службы безопасности банка.', 0], ['С вашей карты пытаются списать деньги!', 1], ['Продиктуйте код из SMS,', 1], ['чтобы отменить операцию.', 0]],
    w:'Банк никогда не просит коды из SMS — это социальная инженерия, а испуг нужен, чтобы вы не думали.'},
  {h:'💬 SMS от «eGov»', p:[['Вам положена выплата 42 500 ₸!', 1], ['Чтобы получить её,', 0], ['войдите с ЭЦП на сайте', 0], ['egov-kz.com', 1]],
    w:'Неожиданные деньги и поддельный адрес: настоящий портал — egov.kz.'},
];

/* ---------- атака на сервер ---------- */
async function ddosScene(g, sc, many){
  const bots = many ? Array.from({length:6}, () => h('span', {}, '🤖')) : [h('span', {}, '💻')];
  const left = h('div', {class:'bots8', style:many ? '' : 'grid-template-columns:26px'}, ...bots);
  const fill = h('span'), srv = h('i', {}, '🖥️'), user = who8('🙋', 'ученик');
  sc.append(h('div', {class:'dd8'}, h('div', {class:'who8'}, left, many ? 'боты' : 'один компьютер'), h('div', {class:'srv8'}, srv, 'сайт школы', h('div', {class:'ld8'}, fill)), user));
  await K.wait(350);
  const waves = many ? 3 : 9;
  let load = 0;
  for (let w = 0; w < waves; w++){
    if (!sc.isConnected) return;
    await Promise.all(bots.map((b, k) => K.wait(k * 50).then(() => chipFly(g.root, b, srv, '📨', {color:'#dc2626', ms:340, arc:10, pop:false}))));
    load = Math.min(100, load + (many ? 34 : 12)); fill.style.width = load + '%';
    if (load >= 100) fill.classList.add('hot');
  }
  fill.style.width = '100%'; fill.classList.add('hot');
  K.shake(srv); srv.textContent = '🔥'; K.pop(srv, 1.3);
  await K.wait(300);
  await chipFly(g.root, user, srv, '🌐 открыть сайт', {color:'#0ea5e9', ms:520, pop:false});
  K.shake(srv);
  cap8(sc, many ? 'Запросы шлют <b>сразу много</b> заражённых компьютеров — сервер не выдерживает, и сайт недоступен для учеников.' : 'Запросы шлёт <b>один</b> компьютер — сервер перегружен, и сайт недоступен для учеников.');
}

/* ---------- брандмауэр ---------- */
const PKT8 = [
  {i:'🐛', b:'Червь ищет открытый порт', bad:1}, {i:'🕵️', b:'Неизвестный пытается подключиться к ПК', bad:1}, {i:'🤖', b:'Ботнет передаёт команду боту', bad:1},
  {i:'📨', b:'Письмо от учителя', bad:0}, {i:'🌐', b:'Страница egov.kz', bad:0}, {i:'🔄', b:'Обновление антивируса', bad:0}, {i:'🎵', b:'Музыка со Spotify', bad:0},
];

/* ---------- антивирус: сигнатурный или эвристический ---------- */
async function scanScene(g, sc, sig){
  const db = h('div', {class:'db8'}, h('em', {}, '📚 база сигнатур'), h('span', {}, 'Worm.Net: 7C 11 E0'), h('span', {}, 'Trojan.A: 4F 2A 9C'), h('span', {}, 'Spy.Key: B3 0D 5A'));
  const target = sig ? h('div', {}, '⚙️ setup.exe · 4F 2A 9C') : h('div', {}, '❓ new_app.exe · 91 E4 07');
  const scan = h('div', {class:'sc8'}, h('div', {}, '📄 реферат.docx · 00 1A 3B'), target, h('div', {}, '🖼️ фото.jpg · FF D8 FF'), h('span', {class:'beam8'}));
  sc.append(h('div', {class:'row8', style:'align-items:stretch'}, db, scan));
  await K.wait(300);
  const beam = scan.lastChild;
  await K.anim(beam, [{transform:'translateY(0)'}, {transform:`translateY(${scan.clientHeight - 3}px)`}], {duration:1100, easing:'linear'});
  if (!sc.isConnected) return;
  target.classList.add('hit'); K.pop(target, 1.08);
  if (sig){
    const row = db.children[2]; row.classList.add('hit');
    await chipFly(g.root, row, target, '= совпадение', {color:'#dc2626', ms:560});
    cap8(sc, 'Код файла <b>совпал с записью в базе</b> известных вирусов.');
  } else {
    for (const t of ['⚠️ меняет 500 файлов в секунду', '⚠️ прячется от диспетчера задач']){ const l = h('div', {class:'cap8', style:'margin-top:4px;color:#dc2626'}, t); sc.append(l); K.appear(l); await K.wait(450); }
    cap8(sc, 'В базе такого кода нет, но <b>поведение подозрительное</b> — антивирус всё равно поднял тревогу.');
  }
}

/* ---------- сетевая агрессия в чате ---------- */
const CHAT8 = [
  {k:'bully', n:'кибербуллинг', hd:'💬 Чат «7Б класс»', m:[['Ержан', 'Опять Нурик пришёл в старой куртке 😂'], ['Асхат', 'Нурик, лучше вообще не приходи завтра'], ['Ержан', 'Давайте все удалим его из чата'], ['sys', 'Нурлан покинул чат 😢']],
    e:'<b>Кибербуллинг</b> — травля человека: оскорбления, угрозы и унижения через соцсети, мессенджеры, SMS.'},
  {k:'troll', n:'троллинг', hd:'💬 Форум «Программирование»', m:[['Тролль_007', 'Python — язык для глупых, а кто его учит — неудачники 😈'], ['Айгерим', 'Это неправда!'], ['Тимур', 'Ты вообще в коде что-то понимаешь?!'], ['Тролль_007', '😂 Ну вот, все поругались']],
    e:'<b>Троллинг</b> — провокация: человек специально пишет так, чтобы вызвать ссору и конфликт.'},
  {k:'flame', n:'флейм', hd:'💬 Чат «Геймеры»', m:[['Дамир', 'Android лучше!'], ['Алина', 'НЕТ, iPhone лучше!!'], ['Дамир', 'ANDROID!!! 😡'], ['Алина', 'IPHONE!!! 😡😡']],
    e:'<b>Флейм</b> — бесцельный спор в чате с негативными эмоциями, который никуда не ведёт.'},
  {k:'grief', n:'гриферство', hd:'🎮 Журнал игрового сервера', m:[['sys', 'Игрок Griefer99 зашёл на сервер'], ['sys', 'Griefer99 сломал дом игрока Аружан 🏚️'], ['sys', 'Griefer99 поджёг ферму игрока Тимур 🔥'], ['Аружан', 'Зачем?! Я строила его неделю 😭']],
    e:'<b>Гриферство</b> — намеренное нанесение вреда другим игрокам в онлайн-играх.'},
  {k:'hate', n:'хейтинг', hd:'▶️ Комментарии под видео блогера', m:[['user123', 'Ненавижу этот канал 🤮'], ['anon_kz', 'Удали аккаунт, бездарность'], ['user123', 'Самый худший блогер в мире 👎'], ['sys', '👎 ×1 200']],
    e:'<b>Хейтинг</b> — поток негативных комментариев и ненависти в адрес человека.'},
  {k:'spam', n:'спам', hd:'✉️ Входящие', m:[['bot_1', '🔥 Кроссовки −90%! jet-shop.win'], ['bot_2', '🔥 Кроссовки −90%! jet-shop.win'], ['bot_3', '🔥 Кроссовки −90%! jet-shop.win'], ['sys', '+ ещё 248 таких же писем']],
    e:'<b>Спам</b> — массовая рассылка навязчивой нежелательной рекламы.'},
  {k:'soceng', n:'социальная инженерия', hd:'💬 Личные сообщения', m:[['Админ_школы', 'Привет! Я администратор школьного чата 👋'], ['Админ_школы', 'Мы проверяем аккаунты учеников.'], ['Админ_школы', 'Пришли логин и пароль от eGov, иначе тебя удалят.'], ['me', 'Ой... сейчас пришлю']],
    e:'<b>Социальная инженерия</b> — обман людей, чтобы выманить пароли и другие секретные данные. Никому не сообщайте пароли!'},
];
async function chatScene(sc, C){
  const box = h('div', {class:'chat8'}, h('div', {class:'ch8h'}, C.hd)); sc.append(box);
  for (const [who, t] of C.m){
    await K.wait(650); if (!sc.isConnected) return;
    const m = who === 'sys' ? h('div', {class:'cm8 sys'}, t) : who === 'me' ? h('div', {class:'cm8 me'}, t) : h('div', {class:'cm8'}, h('small', {}, who), t);
    box.append(m); K.appear(m);
  }
}

ENT.game('phish', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m8 kg-cy', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false;
    st.tro = h('div', {class:'tro8'}, 'Поймано угроз: ');
    g.stage.append(st.tro);
    F = frame(g); st.go = F.go;
    st.mq = shuffle(MAL8.slice()); st.pq = shuffle(PHQ8.slice()); st.cq = shuffle(CHAT8.slice()); st.dd = K.pick([true, false]); st.sg = K.pick([true, false]);
    const plan = ['malware', 'phish', 'ddos', 'firewall', 'chat', 'malware', 'scan', 'phish'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({malware, phish, ddos, firewall, chat, scan})[kind](next); },
      () => g.finish({say:'Вредоносные программы: вирус, червь, троян, шпион, вымогатель, adware, ботнет. Фишинг выдают чужой адрес, срочность и просьба ввести пароль или код. Брандмауэр фильтрует трафик, антивирус ищет угрозы по сигнатурам и по поведению.'}));
  }
  /* пойманная угроза попадает на полку */
  function catch8(from, t, ok){
    if (!ok) return;
    const s = h('span', {}, t); st.tro.append(s);
    s.style.visibility = 'hidden';
    chipFly(g.root, from, s, t, {color:'#16a34a', ms:600}).then(() => { s.style.visibility = ''; K.pop(s, 1.5); });
  }
  const scene = () => { const sc = h('div', {class:'scn8'}); F.scene.append(sc); return sc; };
  function quiz(done, ask, list, right, play, e, hint, t){
    F.ask.textContent = ask;
    const box = choose(g, st, list, right, async (ok, b) => {
      catch8(b, t, ok);
      await play; if (!g.alive()) return;
      F.note.innerHTML = e;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say(hint);
  }
  const others = (arr, x) => shuffle(arr.filter(y => y !== x).map(y => y.n)).slice(0, 3);
  function malware(done){
    const M = st.mq.pop();
    quiz(done, 'Что за вредоносная программа хозяйничает в компьютере?', shuffle([M.n, ...others(MAL8, M)]), M.n, MSC8[M.k](g, scene()), M.e,
      'Смотрите, что она делает: размножается, ползёт по сети, ворует, шифрует, показывает рекламу или командует ботами?', M.t);
  }
  function phish(done){
    const Q = st.pq.pop();
    F.ask.textContent = 'Найдите все признаки фишинга: нажмите на подозрительные части и затем «Это фишинг!».';
    const parts = Q.p.map(([t, bad]) => ({el:h('span', {class:'fr8'}, t), bad}));
    const msg = h('div', {class:'msg8'}, h('div', {class:'mh8', html:Q.h}));
    parts.forEach((p, k) => { if (k) msg.append(' '); msg.append(p.el); });
    F.scene.append(msg);
    const good = parts.filter(p => p.bad).map(p => p.el);
    multiPick(g, st, F, parts.map(p => p.el), good, async ok => {
      catch8(msg, '🎣', ok);
      const s = h('div', {class:'stp8'}, '🎣 ФИШИНГ'); msg.append(s);
      await K.anim(s, [{transform:'rotate(-8deg) scale(2.2)', opacity:0}, {transform:'rotate(-8deg) scale(1)', opacity:1}], {duration:360, easing:'cubic-bezier(.3,1.4,.6,1)'});
      F.note.innerHTML = Q.w;
      K.after(g, st, ok, 'Верно! Все ловушки найдены.', 'Зелёным отмечены признаки фишинга.', done, 2800);
    }, 'Это фишинг!');
    g.say('Ищите чужой адрес сайта, срочность, «выигрыш» и просьбы прислать пароль, код или деньги.');
  }
  function ddos(done){
    const many = st.dd, sc = scene();
    quiz(done, 'Как называется эта атака на сайт?', shuffle(['DoS-атака', 'DDoS-атака', 'спам', 'фишинг']), many ? 'DDoS-атака' : 'DoS-атака', ddosScene(g, sc, many),
      '<b>DoS-атака</b> — атака на сервер, чтобы вывести его из строя (отказ в обслуживании). <b>DDoS</b> — распределённая: одновременно с множества компьютеров, часто из ботнета.',
      'Посчитайте, сколько компьютеров атакует.', '💥');
  }
  function firewall(done){
    F.ask.textContent = 'Вы — брандмауэр. Отметьте опасные подключения, которые нужно заблокировать.';
    const pk = shuffle([...K.sample(PKT8.filter(p => p.bad), 2), ...K.sample(PKT8.filter(p => !p.bad), 2)]);
    const net = who8('☁️', 'Интернет'), wall = h('div', {class:'wall8'}, h('i'), 'брандмауэр'), pc = who8('💻', 'ваш ПК');
    F.scene.append(h('div', {class:'fw8'}, net, wall, pc));
    const T = tiles(pk.map((p, k) => ({k:'p' + k, i:p.i, b:p.b})), 't2');
    F.area.append(T.el);
    const els = Object.values(T.T), good = els.filter((x, k) => pk[k].bad);
    multiPick(g, st, F, els, good, async ok => {
      catch8(wall, '🧱', ok);
      for (let k = 0; k < pk.length; k++){
        if (!g.alive()) return;
        if (pk[k].bad){
          await chipFly(g.root, net, wall, pk[k].i, {color:'#dc2626', ms:420, pop:false}); K.shake(wall);
          await chipFly(g.root, wall, net, '✖', {color:'#dc2626', ms:300, pop:false});
        } else await chipFly(g.root, net, pc, pk[k].i, {color:'#16a34a', ms:480});
      }
      F.note.innerHTML = '<b>Брандмауэр</b> (файервол, межсетевой экран) — барьер между компьютером и Интернетом: фильтрует трафик и блокирует подозрительные подключения.';
      K.after(g, st, ok, 'Верно! Опасное заблокировано.', 'Зелёным отмечено то, что нужно блокировать.', done, 2400);
    }, 'Заблокировать');
    g.say('Нужное — письма, сайты, обновления — пропускаем, чужие подключения — блокируем.');
  }
  function chat(done){
    const C = st.cq.pop();
    quiz(done, 'Как называется то, что происходит в переписке?', shuffle([C.n, ...others(CHAT8, C)]), C.n, chatScene(scene(), C), C.e,
      'Прочитайте сообщения: травля, провокация, пустой спор, вред в игре, ненависть, реклама или выманивание пароля?', '🚫');
  }
  function scan(done){
    const sig = st.sg;
    quiz(done, 'Антивирус нашёл угрозу. Каким методом?', shuffle(['сигнатурный', 'эвристический', 'брандмауэр', 'шифрование']), sig ? 'сигнатурный' : 'эвристический', scanScene(g, scene(), sig),
      'Методы антивируса: <b>сигнатурный</b> — по базе известных вирусов, <b>эвристический</b> — по подозрительному поведению. Антивирусы: Kaspersky, ESET NOD32, Avast, Dr.Web, Windows Defender.',
      'Нашёл ли он код в своей базе — или заметил странное поведение?', '🛡️');
  }
  g.start();
}});

/* ===================== 8-2 Крепость данных: триада безопасности, шифрование, шифр Цезаря ===================== */
K.css('kg-cz-css', `
.kg-cz .scz8{position:relative;height:118px;max-width:420px;margin:0 auto 8px;border-radius:14px;background:linear-gradient(180deg,rgba(59,130,246,.08),rgba(124,58,237,.06));border:1px solid var(--line);overflow:hidden}
.kg-cz .scz8 .e8{position:absolute;font-size:34px;line-height:1;transform:translate(-50%,-50%)}
.kg-cz .scz8 .e8.sm{font-size:22px}
.kg-cz .scz8 .lb8{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);padding:1px 8px;border-radius:8px;background:#dc2626;color:#fff;font:800 12px/18px Arial,Helvetica,sans-serif;white-space:nowrap;opacity:0}
.kg-cz .scz8 .pp8{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:250px;max-width:90%;padding:8px 10px;border-radius:8px;background:#fff;color:#111;box-shadow:0 4px 12px rgba(15,23,42,.18);font:14px/1.4 Arial,Helvetica,sans-serif;text-align:left}
.kg-cz .scz8 .pp8 .v8{display:inline-block;padding:0 3px;border-radius:4px;font-weight:800;transition:background .3s,color .3s}
.kg-cz .scz8 .pp8 .v8.bad{background:#fee2e2;color:#b91c1c}
.kg-cz .scz8 .dim8{filter:grayscale(1) brightness(.6);transition:filter .5s}
.kg-cz .tws8 .tile i svg{width:46px;height:62px;display:block}
.kg-cz .tws8 .tile b{font-size:12.5px}
.kg-cz .tw8 .bd{fill:#e2e8f0;stroke:#64748b;stroke-width:2}
.kg-cz .tw8 .dr{fill:#64748b}
.kg-cz .tw8 .crk{fill:none;stroke:#1e293b;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60}
.kg-cz .tw8 .fl{stroke:#64748b;stroke-width:2}
.kg-cz .cw8{display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;margin:0 auto 4px}
.kg-cz .whl8{width:270px;max-width:100%;display:block;flex:none;touch-action:manipulation}
.kg-cz .whl8 .w-o{fill:var(--card);stroke:var(--line);stroke-width:2}
.kg-cz .whl8 .w-i{fill:rgba(124,58,237,.12);stroke:#a78bfa;stroke-width:2}
.kg-cz .whl8 .w-c{fill:var(--bg);stroke:var(--line);stroke-width:2}
.kg-cz .whl8 text{text-anchor:middle;font-family:Arial,Helvetica,sans-serif;font-weight:800}
.kg-cz .whl8 .w-a{font-size:15px;fill:var(--ink)}
.kg-cz .whl8 .w-b{font-size:14px;fill:#7c3aed}
.kg-cz .whl8 .w-k{font-size:22px;fill:var(--ink)}
.kg-cz .whl8 .w-t{font-size:10px;fill:var(--mut);font-weight:700}
.kg-cz .whl8 .w-sp{stroke:#f59e0b;stroke-width:3;stroke-linecap:round}
.kg-cz .whl8 .w-m1,.kg-cz .whl8 .w-m2{fill:rgba(245,158,11,.3);stroke:#f59e0b;stroke-width:2}
.kg-cz .wd8{display:grid;gap:8px;justify-items:start;min-width:0}
.kg-cz .wr8{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.kg-cz .wl8{width:52px;font-size:12px;color:var(--mut);font-weight:700;text-align:right}
.kg-cz .lts8{display:flex;gap:3px;flex-wrap:wrap}
.kg-cz .lt8{display:inline-grid;place-items:center;width:26px;height:30px;border:2px solid var(--line);border-radius:7px;background:var(--card);font:800 17px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;transition:border-color .2s,background .2s}
.kg-cz .lt8.on{border-color:#f59e0b;background:rgba(245,158,11,.18)}
.kg-cz .lt8.c{color:#7c3aed}
.kg-cz .kg-opt .mn8,.kg-cz .ask .mn8{font:800 1em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;letter-spacing:1px}
.kg-cz .cns8{width:250px;max-width:100%;margin:0 auto;padding:8px;border-radius:12px;background:#0f172a;color:#a7f3d0;font:700 14px/1.3 "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;display:grid;gap:3px}
.kg-cz .cns8 .ln{padding:3px 8px;border-radius:7px;border:2px solid transparent;transition:background .2s,border-color .2s}
.kg-cz .cns8 .ln span{color:#64748b}
.kg-cz .cns8 .ln[data-tap]{cursor:pointer;background:rgba(255,255,255,.05)}
.kg-cz .cns8 .ln.ok{border-color:#22c55e;background:rgba(34,197,94,.2);color:#fff}
.kg-cz .cns8 .ln.bad{border-color:#ef4444;background:rgba(239,68,68,.2)}
.kg-cz .lock8{text-align:center;font-size:30px;line-height:1;margin-top:6px;min-height:30px}
.kg-cz .sy8 .tile{padding:10px 6px}
.kg-cz .sy8 .pth{display:flex;align-items:center;justify-content:center;gap:4px;font-size:22px;line-height:1;position:relative;width:100%}
.kg-cz .sy8 .pth .bx{display:inline-block}
.kg-cz .sy8 .ks{font-size:15px;line-height:1.2;margin-top:4px}
.kg-cz .flw8{position:relative;height:96px;max-width:420px;margin:0 auto 8px;border-radius:14px;border:1px solid var(--line);background:var(--bg);overflow:hidden}
.kg-cz .flw8 .ln8{position:absolute;left:18%;right:18%;top:50%;border-top:3px dashed var(--line)}
.kg-cz .flw8 .e8{position:absolute;top:50%;font-size:30px;line-height:1;transform:translate(-50%,-50%)}
.kg-cz .flw8 .pk8{position:absolute;top:50%;font-size:20px;line-height:1;transform:translate(-50%,-50%)}
.kg-cz .flw8 .cap8{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:12px;color:var(--mut);font-weight:700}
.kg-cz details.mch8{max-width:560px;margin:14px auto 0;border:1px solid var(--line);border-radius:14px;padding:8px 12px;background:var(--card)}
.kg-cz details.mch8>summary{cursor:pointer;font-weight:800;padding:4px 0}
.kg-cz .mch8 .cfg8{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:8px 0}
.kg-cz .mch8 input[type=text]{flex:1 1 180px;min-width:0;max-width:100%;font:700 16px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;text-transform:uppercase;padding:8px 10px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink)}
.kg-cz .mch8 input[type=range]{width:180px;max-width:100%}
.kg-cz .mch8 .lts8{justify-content:center;margin-top:6px}
@container (max-width:520px){
  .kg-cz .tws8 .tile b{font-size:11px}
  .kg-cz .tws8 .tile i svg{width:40px;height:54px}
  .kg-cz .whl8{width:228px}
  .kg-cz .wl8{width:40px;font-size:11px}
  .kg-cz .lt8{width:23px;height:28px;font-size:15px}
  .kg-cz .sy8 .pth{font-size:18px}
}
`);
const RU8 = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', EN8 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const cz8 = (s, k, A) => Array.from(s).map(c => { const i = A.indexOf(c); return i < 0 ? c : A[((i + k) % A.length + A.length) % A.length]; }).join('');
const CZW = {ru:['КОТ', 'КОД', 'ШИФР', 'БАЙТ', 'КЛЮЧ', 'СЕТЬ', 'ВИРУС', 'ЛОГИН', 'ТАЙНА', 'ЗАМОК', 'ФАЙЛ', 'САЙТ', 'ДИСК', 'ПОЧТА'],
  en:['CAT', 'CODE', 'DATA', 'KEY', 'SAFE', 'LOCK', 'BYTE', 'HACK', 'MAIL', 'FILE']};
/* события, которые бьют по одной из трёх башен */
const TRI8 = [
  {t:'avail', q:'Сайт школы не открывается: тысячи ботов одновременно шлют на него запросы (DDoS-атака).', s:'flood', fix:'🛡️ защита от DDoS'},
  {t:'avail', q:'Сервер с электронным дневником сгорел — никто не может посмотреть оценки.', s:'break', b:'🖥️', x:'🔥', m:'дневник недоступен', fix:'🖥️ резервный сервер'},
  {t:'avail', q:'В банке отключили электричество — банкомат не выдаёт деньги.', s:'break', b:'🏧', x:'⚡', m:'нет питания', fix:'🔋 ИБП'},
  {t:'integ', q:'Хакер исправил в электронном журнале оценку «3» на «5».', s:'swap', d:'Журнал. Алгебра, Ерлан: ', a:'3', b:'5', fix:'🔐 права доступа'},
  {t:'integ', q:'Письмо подменили по дороге: время встречи стало другим.', s:'swap', d:'Письмо: «Встреча в ', a:'15:00', b:'18:00', e:'»', fix:'✍️ ЭЦП и проверка'},
  {t:'integ', q:'Вирус испортил файл с рефератом — вместо текста непонятные символы.', s:'swap', d:'Реферат: ', a:'Процессор — мозг ПК', b:'П#оц%сс@р — м*зг ?К', fix:'💾 резервная копия'},
  {t:'conf', q:'Пароли пользователей сайта утекли в интернет.', s:'leak', src:'🗄️', it:'🔑', dst:'🌐', m:'пароли у всех', fix:'🔒 шифрование'},
  {t:'conf', q:'Личные данные учеников (адреса, телефоны) выложили в соцсеть.', s:'leak', src:'📋', it:'📞', dst:'📢', m:'данные открыты всем', fix:'⚖️ закон о персональных данных'},
  {t:'conf', q:'Посторонний прочитал чужую переписку через плечо.', s:'peek', fix:'🔑 пароль и блокировка экрана'},
];
const TWR8 = {avail:['Доступ\u00adность', '🕒', '#22c55e'], integ:['Целост\u00adность', '🧩', '#3b82f6'], conf:['Конфи\u00adден\u00adци\u00adаль\u00adность', '🤫', '#a855f7']};
const TRIDEF8 = {avail:'<b>Доступность</b> — информацию можно получить в любое нужное время.', integ:'<b>Целостность</b> — информация хранится в неискажённом, неизменном виде.',
  conf:'<b>Конфиденциальность</b> — информация недоступна посторонним.'};
const TERM8 = [
  {q:'Программа превратила письмо в непонятный набор символов.', r:'шифрование', a:'enc'},
  {q:'Аружан ввела ключ и прочитала секретное письмо от подруги.', r:'расшифрование', a:'dec'},
  {q:'Учёные без всякого ключа прочитали древнюю надпись на камне.', r:'дешифрование', a:'hack'},
  {q:'Хакер, не зная ключа, разгадал перехваченную шифровку.', r:'дешифрование', a:'hack'},
  {q:'Как называется наука о шифрах?', r:'криптография', a:'book'},
];
const TERMDEF8 = '<b>Шифрование</b> — открытый текст → закрытый. <b>Расшифрование</b> — обратно, с ключом. <b>Дешифрование</b> (криптоанализ) — раскрытие шифра без ключа. Наука о шифрах — <b>криптография</b>.';
const SYM8 = [
  {q:'Для шифрования и расшифрования нужен один и тот же ключ.', r:'sym'},
  {q:'Шифр Цезаря — какой это вид шифрования?', r:'sym'},
  {q:'Алгоритмы AES и DES — какое это шифрование?', r:'sym'},
  {q:'Алгоритм RSA — какое это шифрование?', r:'asym'},
  {q:'Открытым ключом шифруют, закрытым — расшифровывают.', r:'asym'},
  {q:'Шифрование с открытым ключом — это…', r:'asym'},
];
const INTEG8 = [
  {q:'Оператор по ошибке ввёл в базу неправильный номер телефона.', r:'статической', a:'edit'},
  {q:'В сохранённом документе злоумышленник изменил сумму.', r:'статической', a:'edit'},
  {q:'Один и тот же платёж отправили в банк дважды.', r:'динамической', a:'dup'},
  {q:'В поток сообщений вставили лишнее, поддельное сообщение.', r:'динамической', a:'ins'},
  {q:'Сообщение перехватили по дороге и украли.', r:'динамической', a:'steal'},
];
const PROT8 = [
  {q:'Жёсткий диск со всеми фотографиями сломался. Что спасло бы фото?', r:'резервное копирование', o:['антивирус', 'брандмауэр', 'шифр Цезаря'], sc:['💽', '💥', '🖼️'], fix:'💾'},
  {q:'Отключили свет — и несохранённый проект пропал. Что защитило бы от этого?', r:'источник бесперебойного питания', o:['антивирус', 'резервное копирование на флешку', 'брандмауэр'], sc:['💡', '⚡', '🖥️'], fix:'🔋'},
  {q:'Младший брат удалил папку с документами родителей. Что помешало бы ему?', r:'разграничение прав доступа', o:['ИБП', 'брандмауэр', 'шифр Цезаря'], sc:['🧒', '🗑️', '📁'], fix:'🔐'},
  {q:'С чужой флешки на компьютер попала вредоносная программа. Что её остановит?', r:'антивирус', o:['ИБП', 'резервное копирование', 'права доступа'], sc:['💾', '🦠', '🖥️'], fix:'🛡️'},
  {q:'Кто-то из интернета пытается подключиться к школьному компьютеру. Что его не пустит?', r:'брандмауэр', o:['ИБП', 'резервное копирование', 'шифр Цезаря'], sc:['🌐', '🕵️', '🖥️'], fix:'🧱'},
  {q:'Компания выложила данные клиентов без их согласия. Какой закон РК она нарушила?', r:'«О персональных данных и их защите»', o:['«О дорожном движении»', '«Об образовании»', '«О рекламе»'], sc:['🏢', '📋', '🌐'], fix:'⚖️'},
];
function tower8(k){
  const s = K.s('svg', {class:'tw8', viewBox:'0 0 60 80'});
  s.append(K.s('line', {class:'fl', x1:30, y1:12, x2:30, y2:2}), K.s('path', {d:'M30 2 l14 4 l-14 4z', fill:TWR8[k][2]}),
    K.s('path', {class:'bd', d:'M8 22 h7 v-8 h8 v8 h14 v-8 h8 v8 h7 v56 h-44z'}), K.s('path', {class:'dr', d:'M23 78 v-13 a7 7 0 0 1 14 0 v13z'}),
    K.s('text', {x:30, y:47, 'text-anchor':'middle', style:'font-size:17px'}, TWR8[k][1]), K.s('polyline', {class:'crk', points:'31,22 25,34 34,42 26,54 33,64'}));
  return s;
}
/* колесо Цезаря: внешнее кольцо — открытый алфавит, внутреннее (фиолетовое) — алфавит шифра, повёрнутый на k */
function wheel8(A){
  const n = A.length, C = 150, R1 = 128, R2 = 97, stp = 360 / n;
  const svg = K.s('svg', {class:'whl8', viewBox:'0 0 300 300', role:'img', 'aria-label':'Колесо шифра Цезаря'});
  svg.append(K.s('circle', {cx:C, cy:C, r:146, class:'w-o'}), K.s('circle', {cx:C, cy:C, r:113, class:'w-i'}), K.s('circle', {cx:C, cy:C, r:80, class:'w-c'}));
  const hl = K.s('g'); svg.append(hl);
  const pos = (r, deg) => { const a = deg * Math.PI / 180; return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
  const put = (t, r, deg) => { const [x, y] = pos(r, deg); t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', (y + 5).toFixed(1)); };
  const outer = Array.from(A).map((c, i) => { const t = K.s('text', {class:'w-a'}, c); put(t, R1, i * stp); svg.append(t); return t; });
  const inner = Array.from(A).map(c => { const t = K.s('text', {class:'w-b'}, c); svg.append(t); return t; });
  const lab = K.s('text', {class:'w-k', x:C, y:C + 4}, 'k = 0');
  svg.append(lab, K.s('text', {class:'w-t', x:C, y:C + 24}, 'сдвиг'));
  let rot = 0;
  const draw = () => inner.forEach((t, j) => put(t, R2, j * stp + rot));
  draw();
  const W = {el:svg, k:0, n, A};
  W.set = (k, ms = 650) => new Promise(res => {
    const from = rot, to = -k * stp; W.k = k; lab.textContent = 'k = ' + k;
    if (K.calm() || !ms){ rot = to; draw(); res(); return; }
    const t0 = performance.now();
    const f = now => {
      if (!svg.isConnected){ res(); return; }
      const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      rot = from + (to - from) * e; draw();
      if (p < 1) requestAnimationFrame(f); else res();
    };
    requestAnimationFrame(f);
  });
  /* подсветить пару: открытая буква i и буква шифра под ней */
  W.mark = i => {
    hl.replaceChildren();
    if (i == null) return [];
    const a = i * stp, [x1, y1] = pos(78, a), [x2, y2] = pos(145, a), [ax, ay] = pos(R1, a), [bx, by] = pos(R2, a);
    hl.append(K.s('line', {class:'w-sp', x1, y1, x2, y2}), K.s('circle', {class:'w-m1', cx:ax, cy:ay, r:13}), K.s('circle', {class:'w-m2', cx:bx, cy:by, r:12}));
    return [outer[i], inner[((i + W.k) % n + n) % n]];
  };
  return W;
}
const ltRow8 = (s, cls = '') => h('span', {class:'lts8'}, ...Array.from(s).map(c => h('span', {class:'lt8 ' + cls}, c)));

ENT.game('caesar', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m8 kg-cz', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.tri = shuffle(TRI8.slice()); st.term = shuffle(TERM8.slice()); st.sym = shuffle(SYM8.slice()); st.integ = shuffle(INTEG8.slice()); st.prot = shuffle(PROT8.slice());
    st.ru = shuffle(CZW.ru.slice()); st.en = shuffle(CZW.en.slice());
    const plan = ['triad', K.pick(['enc', 'dec']), 'hack', 'terms', 'triad', 'sym', K.pick(['integ', 'key']), 'protect'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({triad, enc:cipher, dec:cipher, key:cipher, hack, terms, sym, integ, protect})[kind](kind, next); },
      () => g.finish({say:'Триада безопасности: доступность, целостность, конфиденциальность. Шифрование превращает текст в закрытый, расшифрование — обратно с ключом, дешифрование — без ключа. Шифр Цезаря — симметричный: один ключ k, всего 32 варианта для русского алфавита, поэтому его легко взломать перебором.'}));
  }
  const word = ru => (ru ? st.ru : st.en).pop() || (ru ? 'КОД' : 'KEY');
  /* ---------- сценка: что случилось ---------- */
  async function scene(box, E){
    const sc = h('div', {class:'scz8'}); box.append(sc);
    const put = (t, x, y, cls = '') => { const e = h('span', {class:'e8 ' + cls, style:`left:${x}%;top:${y}%`}, t); sc.append(e); return e; };
    const label = async t => { const l = h('span', {class:'lb8'}, t); sc.append(l); await K.anim(l, [{opacity:0, transform:'translate(-50%,8px)'}, {opacity:1, transform:'translate(-50%,0)'}], {duration:300, fill:'forwards'}); };
    if (E.s === 'flood'){
      const srv = put('🖥️', 80, 45), bots = [15, 30, 45].map((y, i) => put('🤖', 12, y + 8 * i, 'sm'));
      for (let r = 0; r < 3 && sc.isConnected; r++){
        await Promise.all(bots.map((b, i) => K.wait(i * 90).then(() => chipFly(g.root, b, srv, '📨', {ms:420, arc:10, pop:false}))));
        K.shake(srv);
      }
      srv.classList.add('dim8'); await label('503: сервер перегружен');
    } else if (E.s === 'break'){
      const o = put(E.b, 50, 45); await K.wait(300);
      const x = put(E.x, 64, 30); await K.anim(x, [{transform:'translate(-50%,-50%) scale(0)'}, {transform:'translate(-50%,-50%) scale(1.3)'}, {transform:'translate(-50%,-50%) scale(1)'}], 420);
      o.classList.add('dim8'); K.shake(o); await label(E.m);
    } else if (E.s === 'swap'){
      const v = h('span', {class:'v8'}, E.a);
      sc.append(h('div', {class:'pp8'}, E.d, v, E.e || ''));
      await K.wait(500);
      const hk = put('😈', 88, 28, 'sm'); await K.anim(hk, [{transform:'translate(-50%,-50%) translateX(30px)', opacity:0}, {transform:'translate(-50%,-50%)', opacity:1}], 320);
      for (let i = 0; i < 6; i++){ v.textContent = i % 2 ? E.a : E.b; await K.wait(70); }
      v.textContent = E.b; v.classList.add('bad'); K.pop(v);
    } else if (E.s === 'leak'){
      const a = put(E.src, 18, 45), b = put(E.dst, 82, 45);
      for (let i = 0; i < 3 && sc.isConnected; i++) await chipFly(g.root, a, b, E.it, {ms:420, arc:30, pop:false, color:'transparent'});
      K.pop(b); await label(E.m);
    } else if (E.s === 'peek'){
      sc.append(h('div', {class:'pp8', style:'width:180px'}, '💬 «Мой пароль от почты…»'));
      const e = put('👀', 90, 30);
      await K.anim(e, [{transform:'translate(-50%,-50%) translateX(40px)'}, {transform:'translate(-50%,-50%)'}], 500);
      await label('чужие глаза');
    }
    return sc;
  }
  /* ---------- триада: какая башня пострадала ---------- */
  async function triad(kind, done){
    const E = st.tri.pop();
    F.ask.textContent = 'Что случилось с крепостью данных?';
    F.scene.append(h('div', {class:'exm'}, E.q));
    await scene(F.scene, E);
    if (!g.alive()) return;
    F.ask.textContent = 'Какое свойство информации нарушено? Нажмите на башню.';
    const T = tiles(Object.keys(TWR8).map(k => ({k, i:tower8(k), b:TWR8[k][0]})), 'm3 tws8');
    F.area.append(T.el);
    tapPick(g, st, Object.values(T.T), T.T[E.t], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T[E.t].classList.add('ok'); K.shake(el); }
      const tw = T.T[E.t], crk = tw.querySelector('.crk');
      await K.anim(crk, [{strokeDashoffset:60}, {strokeDashoffset:0}], {duration:450, fill:'forwards'});
      K.shake(tw);
      F.note.innerHTML = TRIDEF8[E.t];
      await K.wait(500);
      const fx = h('span', {class:'chip7'}, E.fix); F.go.append(fx); K.appear(fx);
      await K.wait(350);
      await chipFly(g.root, fx, tw, E.fix.split(' ')[0], {color:'#16a34a', pop:false});
      fx.remove();
      K.anim(crk, [{opacity:1}, {opacity:0}], {duration:400, fill:'forwards'}); K.pop(tw); K.burst(tw, 10);
      K.after(g, st, ok, 'Верно!', `Здесь нарушена ${TWR8[E.t][0].replace(/\u00ad/g, '').toLowerCase()}.`, done, 2300);
    });
    g.say('Три башни крепости — три свойства информации.');
  }
  /* ---------- шифр Цезаря: зашифровать, расшифровать, найти ключ ---------- */
  function cipher(kind, done){
    const ru = kind === 'key' ? true : Math.random() < .7, A = ru ? RU8 : EN8, n = A.length;
    const w = word(ru), k = K.rint(1, ru ? 6 : 5), c = cz8(w, k, A);
    const W = wheel8(A);
    const src = ltRow8(kind === 'dec' ? c : w, kind === 'dec' ? 'c' : ''), out = ltRow8(kind === 'key' ? c : '·'.repeat(w.length), kind === 'dec' ? '' : 'c');
    const rows = h('div', {class:'wd8'}, h('div', {class:'wr8'}, h('span', {class:'wl8'}, kind === 'dec' ? 'шифр' : 'слово'), src), h('div', {class:'wr8'}, h('span', {class:'wl8'}, kind === 'dec' ? 'слово' : 'шифр'), out));
    F.scene.append(h('div', {class:'cw8'}, W.el, rows));
    const mn = s => `<span class="mn8">${s}</span>`;
    let right, opts;
    if (kind === 'enc'){
      F.ask.innerHTML = `Зашифруйте слово ${mn(w)} шифром Цезаря с ключом <b>k = ${k}</b>.`;
      right = c; opts = fill4(c, [cz8(w, -k, A), cz8(w, k + 1, A), cz8(w, k - 1 || k + 2, A)], () => cz8(w, K.rint(1, n - 1), A));
    } else if (kind === 'dec'){
      F.ask.innerHTML = `Расшифруйте ${mn(c)}, ключ <b>k = ${k}</b>: сдвигайте назад.`;
      right = w; opts = fill4(w, [cz8(c, k, A), cz8(c, -k - 1, A), cz8(c, -k + 1, A)], () => cz8(c, -K.rint(1, n - 1), A));
    } else {
      F.ask.innerHTML = `${mn(w)} → ${mn(c)}. Какой ключ k у этого шифра?`;
      right = String(k); opts = fill4(k, [n - k, k + 1, k - 1 || k + 2]);
    }
    if (kind !== 'key') W.set(k, 900);
    const box = choose(g, st, opts, right, async ok => {
      if (kind === 'key') await W.set(k, 900);
      const tl = [...out.children], sl = [...src.children];
      for (let p = 0; p < tl.length && g.alive(); p++){
        const ch = (kind === 'dec' ? c : w)[p], idx = A.indexOf(ch);
        const i = kind === 'dec' ? ((idx - k) % n + n) % n : idx;
        const [o, inn] = W.mark(i);
        sl[p].classList.add('on');
        await K.wait(260);
        const res = kind === 'dec' ? A[i] : c[p];
        if (kind === 'key') K.pop(tl[p]);
        else { await chipFly(g.root, kind === 'dec' ? o : inn, tl[p], res, {ms:380, arc:16, pop:false, color:kind === 'dec' ? '#0f766e' : '#7c3aed'}); tl[p].textContent = res; K.pop(tl[p]); }
        sl[p].classList.remove('on');
      }
      W.mark(null);
      F.note.innerHTML = kind === 'dec' ? `Каждую букву шифра сдвигаем на ${k} <b>назад</b> по алфавиту (по кругу).`
        : kind === 'enc' ? `Каждая буква заменяется буквой, стоящей на ${k} ${K.plural(k, ['позицию', 'позиции', 'позиций'])} <b>дальше</b> по алфавиту, по кругу: после ${A[n - 1]} снова ${A[0]}.`
        : `${w[0]} → ${c[0]}: буква сдвинулась на <b>${k}</b> ${K.plural(k, ['позицию', 'позиции', 'позиций'])}. Это и есть ключ.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}.`, done, 2200);
    });
    F.area.append(box);
    g.say(kind === 'key' ? 'Сравните первую букву слова и шифра.' : 'Фиолетовое кольцо — алфавит шифра. Ищите букву на внешнем кольце.');
  }
  /* ---------- взлом перебором ---------- */
  async function hack(kind, done){
    const w = word(true), k = K.rint(2, 7), c = cz8(w, k, RU8);
    F.ask.innerHTML = `Перехвачена шифровка <span class="mn8">${c}</span>. Ключ неизвестен — переберём ключи!`;
    const W = wheel8(RU8), cns = h('div', {class:'cns8'}), lock = h('div', {class:'lock8'}, '🔒');
    F.scene.append(h('div', {class:'cw8'}, W.el, h('div', {}, cns, lock)));
    const lines = [];
    for (let t = 1; t <= 8 && g.alive(); t++){
      W.set(t, 260);
      const ln = h('div', {class:'ln'}, h('span', {}, `k=${t}: `), cz8(c, -t, RU8));
      cns.append(ln); lines.push(ln); K.appear(ln);
      await K.wait(300);
    }
    if (!g.alive()) return;
    F.ask.textContent = 'Нажмите на строку, где получилось настоящее слово.';
    tapPick(g, st, lines, lines[k - 1], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ lines[k - 1].classList.add('ok'); K.shake(el); }
      await W.set(k, 500);
      lock.textContent = '🔓'; K.pop(lock, 1.4); K.burst(lock, 12);
      F.note.innerHTML = `Ключ <b>${k}</b>, слово «${w}». В русском алфавите 33 буквы — всего 32 полезных ключа, компьютер переберёт их мгновенно. Раскрытие шифра без ключа — <b>дешифрование</b> (криптоанализ).`;
      K.after(g, st, ok, 'Шифр взломан!', `Слово — ${w}.`, done, 2600);
    });
    g.say('Перебор: пробуем все ключи подряд.');
  }
  /* ---------- шифрование, расшифрование, дешифрование ---------- */
  async function terms(kind, done){
    const Q = st.term.pop();
    F.ask.textContent = 'Как называется то, что происходит?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const sc = h('div', {class:'scz8', style:'height:96px'}), txt = h('span', {class:'v8'}), who = h('span', {class:'e8 sm', style:'left:12%;top:50%'});
    sc.append(h('div', {class:'pp8', style:'width:200px;text-align:center;font:800 18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none'}, txt), who);
    F.scene.append(sc);
    const plain = 'ВСТРЕЧА В 5', enc = cz8(plain, 3, RU8);
    const roll = async (a, b) => { for (let i = 0; i <= a.length && sc.isConnected; i++){ txt.textContent = b.slice(0, i) + a.slice(i); await K.wait(70); } };
    if (Q.a === 'enc'){ txt.textContent = plain; who.textContent = '⚙️'; await K.wait(300); await roll(plain, enc); }
    else if (Q.a === 'dec'){ txt.textContent = enc; who.textContent = '🔑'; await K.wait(300); await roll(enc, plain); }
    else if (Q.a === 'hack'){ txt.textContent = enc; who.textContent = '🕵️'; await K.wait(300); for (let i = 0; i < 3; i++){ txt.textContent = cz8(enc, -K.rint(4, 20), RU8); await K.wait(160); } txt.textContent = plain; K.pop(txt); }
    else { txt.textContent = '📚 κρυπτός + γράφω'; who.textContent = '🎓'; K.pop(txt); }
    if (!g.alive()) return;
    const box = choose(g, st, shuffle(['шифрование', 'расшифрование', 'дешифрование', 'криптография']), Q.r, ok => {
      F.note.innerHTML = TERMDEF8;
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Расшифровывают с ключом, дешифруют — без ключа.');
  }
  /* ---------- симметричное или асимметричное ---------- */
  function sym(kind, done){
    const Q = st.sym.pop();
    F.ask.innerHTML = `${Q.q} Нажмите на нужную схему.`;
    const mk = (k, keys, b) => ({k, b, i:h('span', {class:'pth'}, h('span', {}, '👩'), h('span', {class:'bx'}, '📦'), h('span', {}, '👨')), s:keys});
    const T = tiles([mk('sym', '🔑 = 🔑 один ключ', 'Сим\u00adмет\u00adрич\u00adное'), mk('asym', '🗝️ открытый + 🔑 закрытый', 'Асим\u00adмет\u00adрич\u00adное')], 't2 sy8');
    Object.values(T.T).forEach(t => t.querySelector('small').classList.add('ks'));
    F.scene.append(T.el);
    tapPick(g, st, Object.values(T.T), T.T[Q.r], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T[Q.r].classList.add('ok'); K.shake(el); }
      const t = T.T[Q.r], bx = t.querySelector('.bx'), man = bx.nextElementSibling, dx = man.getBoundingClientRect().left - bx.getBoundingClientRect().right - 2;
      bx.textContent = '🔒';
      await K.anim(bx, [{transform:'translateX(0)'}, {transform:`translateX(${dx}px)`}], {duration:700, easing:'ease-in-out', fill:'forwards'});
      bx.textContent = '🔓'; K.pop(bx, 1.4);
      F.note.innerHTML = Q.r === 'sym' ? '<b>Симметричное</b> шифрование: один и тот же ключ шифрует и расшифровывает. Примеры: AES, DES, шифр Цезаря.'
        : '<b>Асимметричное</b> (с открытым ключом): пара ключей — открытым шифруют, закрытым расшифровывают. Пример: RSA.';
      K.after(g, st, ok, 'Верно!', `Это ${Q.r === 'sym' ? 'симметричное' : 'асимметричное'} шифрование.`, done, 2400);
    });
    g.say('Один ключ на двоих — или пара разных ключей?');
  }
  /* ---------- угрозы целостности ---------- */
  async function integ(kind, done){
    const Q = st.integ.pop();
    F.ask.textContent = 'Это угроза статической или динамической целостности?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const fl = h('div', {class:'flw8'}, h('div', {class:'ln8'}));
    const a = h('span', {class:'e8', style:'left:12%'}, Q.a === 'edit' ? '🗄️' : '🖥️'), b = h('span', {class:'e8', style:'left:88%'}, Q.a === 'edit' ? '' : '🏦');
    const cap = h('div', {class:'cap8'}, Q.a === 'edit' ? 'данные хранятся' : 'данные передаются');
    fl.append(a, b, cap); F.scene.append(fl);
    const pk = (t, x) => { const e = h('span', {class:'pk8', style:`left:${x}%`}, t); fl.append(e); return e; };
    if (Q.a === 'edit'){
      a.style.left = '50%'; const d = pk('📄', 64); await K.wait(400);
      const pen = pk('✏️', 80); await K.anim(pen, [{transform:'translate(-50%,-50%)'}, {transform:'translate(-120%,-80%)'}, {transform:'translate(-50%,-50%)'}], 600);
      d.textContent = '📝'; K.shake(d);
    } else {
      const go = async (t, mark) => { const e = pk(t, 12); if (mark) e.style.filter = 'hue-rotate(140deg)';
        await K.anim(e, [{left:'12%'}, {left:'88%'}], {duration:900, easing:'linear', fill:'forwards'}); return e; };
      if (Q.a === 'dup'){ go('💸'); await K.wait(350); await go('💸', true); K.pop(b); }
      else if (Q.a === 'ins'){ go('📨'); await K.wait(300); const x = pk('😈', 50); K.pop(x); await go('📨', true); x.remove(); }
      else { const e = pk('📨', 12); await K.anim(e, [{left:'12%'}, {left:'50%'}], {duration:500, fill:'forwards'}); const x = pk('🦹', 50); await K.anim(x, [{transform:'translate(-50%,-50%)'}, {transform:'translate(-50%,-260%)'}], {duration:500, fill:'forwards'}); e.remove(); }
    }
    if (!g.alive()) return;
    const box = choose(g, st, ['статической', 'динамической'], Q.r, ok => {
      F.note.innerHTML = 'Статической целостности угрожают <b>ввод неправильной</b> и <b>изменение</b> информации. Динамической — <b>повтор</b> (дублирование), <b>введение лишней</b> информации и <b>кража</b>.';
      K.after(g, st, ok, 'Верно!', `Это угроза ${Q.r} целостности.`, done, 2500);
    });
    F.area.append(box);
    g.say('Целостность бывает статической и динамической.');
  }
  /* ---------- меры защиты ---------- */
  async function protect(kind, done){
    const Q = st.prot.pop();
    F.ask.textContent = Q.q;
    const sc = h('div', {class:'scz8', style:'height:90px'});
    const es = Q.sc.map((t, i) => { const e = h('span', {class:'e8', style:`left:${22 + i * 28}%;top:50%`}, t); sc.append(e); return e; });
    F.scene.append(sc);
    await K.wait(200); K.pop(es[1], 1.4); K.shake(es[2]);
    if (!g.alive()) return;
    const box = choose(g, st, shuffle([Q.r, ...Q.o]), Q.r, async ok => {
      const s = h('span', {class:'e8', style:'left:50%;top:50%'}, Q.fix); sc.append(s);
      await K.anim(s, [{transform:'translate(-50%,-50%) scale(3)', opacity:0}, {transform:'translate(-50%,-50%) scale(1.2)', opacity:1}], {duration:420, fill:'forwards'});
      es[1].style.opacity = .25; K.pop(es[2]); K.burst(s, 10);
      F.note.innerHTML = 'Меры защиты: <b>резервное копирование</b> — от потери данных, <b>ИБП</b> — от сбоев электросети, <b>права доступа</b> и пароли, <b>антивирус</b>, <b>брандмауэр</b>, а также законы РК «Об информатизации» и «О персональных данных и их защите».';
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Подберите защиту к беде.');
  }
  g.start();
  /* ---------- свободный режим: шифровальная машина ---------- */
  const mch = h('details', {class:'mch8'}, h('summary', {}, '🛠️ Шифровальная машина Цезаря — попробуйте сами'));
  g.root.append(mch);
  mch.addEventListener('toggle', () => {
    if (!mch.open || mch._ok) return; mch._ok = 1;
    let A = RU8, W = wheel8(A);
    const inp = h('input', {type:'text', value:'ИНФОРМАТИКА', maxlength:24, 'aria-label':'Текст для шифрования'});
    const rng = h('input', {type:'range', min:0, max:32, value:3, 'aria-label':'Ключ'});
    const out = h('div'), wb = h('div', {class:'cw8'}, W.el);
    const lang = h('button', {class:'btn', type:'button'}, 'English');
    const upd = (ms = 250) => { const k = +rng.value, s = inp.value.toUpperCase(); W.set(k, ms); out.replaceChildren(ltRow8(cz8(s, k, A) || '·', 'c')); };
    lang.onclick = () => { const en = A === RU8; A = en ? EN8 : RU8; lang.textContent = en ? 'Русский' : 'English'; inp.value = en ? 'HELLO' : 'ИНФОРМАТИКА'; rng.max = A.length - 1;
      if (+rng.value > A.length - 1) rng.value = 3; W = wheel8(A); wb.replaceChildren(W.el); upd(0); };
    inp.addEventListener('input', () => upd(0)); rng.addEventListener('input', () => upd());
    mch.append(h('div', {class:'cfg8'}, inp, lang), h('div', {class:'cfg8'}, h('span', {class:'small'}, 'ключ k'), rng), wb, out);
    upd(0);
  });
}});

/* ===================== 8-3 Пропуск в систему: шаги входа, методы идентификации, надёжный пароль ===================== */
K.css('kg-pw-css', `
.kg-pw .mt8{display:flex;justify-content:center;align-items:center;gap:14px;min-height:150px;margin:0 auto 8px}
.kg-pw .ph8{position:relative;width:132px;height:176px;border-radius:22px;border:4px solid #334155;background:#f8fafc;color:#111;box-shadow:0 6px 16px rgba(15,23,42,.2);overflow:hidden;flex:none}
.kg-pw .ph8:before{content:'';position:absolute;left:50%;top:5px;width:34px;height:5px;margin-left:-17px;border-radius:3px;background:#cbd5e1}
.kg-pw .scr8{position:absolute;inset:14px 8px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:13px/1.3 Arial,Helvetica,sans-serif;text-align:center}
.kg-pw .big8{font-size:38px;line-height:1}
.kg-pw .scan8{position:absolute;left:0;right:0;height:4px;background:#22c55e;box-shadow:0 0 10px #22c55e;top:0;opacity:0}
.kg-pw .fld8{width:100%;padding:4px 6px;border:1.5px solid #cbd5e1;border-radius:7px;background:#fff;text-align:left;min-height:24px;font:700 12.5px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;overflow:hidden;white-space:nowrap}
.kg-pw .fld8 small{display:block;font:10px Arial,Helvetica,sans-serif;color:#64748b}
.kg-pw .nt8{position:absolute;left:6px;right:6px;top:-60px;padding:6px;border-radius:10px;background:#1e293b;color:#fff;font-size:11.5px;text-align:left}
.kg-pw .bub8{padding:6px 8px;border-radius:10px;background:#e0e7ff;color:#1e1b4b;font-size:12px}
.kg-pw .pin8{display:flex;gap:4px;justify-content:center}
.kg-pw .pin8 span{width:20px;height:26px;border:1.5px solid #94a3b8;border-radius:6px;display:grid;place-items:center;font:800 15px Arial,Helvetica,sans-serif;background:#fff}
.kg-pw .dots8{width:108px;height:108px}
.kg-pw .dots8 circle{fill:#94a3b8}
.kg-pw .dots8 polyline{fill:none;stroke:#7c3aed;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
.kg-pw .gate8{position:relative;display:flex;align-items:center;gap:16px;font-size:40px;line-height:1}
.kg-pw .gate8 .rd8{width:30px;height:40px;border-radius:6px;background:#334155;display:grid;place-items:center;font-size:12px;color:#94a3b8}
.kg-pw .lg8{width:250px;max-width:100%;padding:10px;border-radius:12px;background:#fff;color:#111;box-shadow:0 6px 16px rgba(15,23,42,.18);display:grid;gap:6px;font:13px/1.35 Arial,Helvetica,sans-serif;text-align:left}
.kg-pw .lg8 h4{margin:0;font-size:14px;text-align:center}
.kg-pw .lg8 .btn8{justify-self:center;padding:4px 12px;border-radius:9px;background:#7c3aed;color:#fff;font-weight:800;font-size:12.5px}
.kg-pw .lg8 .rt8{display:flex;justify-content:space-between;gap:6px;padding:3px 6px;border-radius:6px;background:#f1f5f9}
.kg-pw .lg8 .ok8{color:#15803d;font-weight:800}
.kg-pw .lg8 .no8{color:#b91c1c;font-weight:800}
.kg-pw .srv8{display:flex;align-items:center;justify-content:center;gap:6px;font-weight:800;font-size:13px;min-height:22px}
.kg-pw .zone8 .tile{min-height:92px}
.kg-pw .itm8{display:flex;justify-content:center;margin:0 auto 10px}
.kg-pw .itm8 .tile{width:170px}
.kg-pw .odo8{display:flex;justify-content:center;gap:4px;margin:4px auto 8px}
.kg-pw .odo8 span{width:30px;height:40px;border-radius:7px;background:#0f172a;color:#a7f3d0;display:grid;place-items:center;font:800 20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-pw .cnt8{text-align:center;font-weight:800;font-size:15px;min-height:22px}
.kg-pw .cnt8 b{color:#7c3aed;font-size:18px}
.kg-pw .frm8{text-align:center;font:800 17px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;min-height:24px;margin-bottom:4px}
.kg-pw .rc8 .tile{gap:6px;padding:10px 6px}
.kg-pw .rc8 .pwv{font:800 14px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;overflow-wrap:anywhere;color:var(--ink)}
.kg-pw .rc8 .tile small{width:100%}
.kg-pw .rc8 .trk{display:block;width:100%;height:10px;border-radius:5px;background:var(--bg);border:1px solid var(--line);overflow:hidden}
.kg-pw .rc8 .trk i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f59e0b,#ef4444)}
.kg-pw .rc8 .tm{font-size:12.5px;font-weight:800;min-height:17px}
.kg-pw .rc8 .lk{font-size:24px;line-height:1}
.kg-pw .lab8{max-width:420px;margin:0 auto;display:grid;gap:8px}
.kg-pw .lab8 input{width:100%;font:700 16px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;padding:9px 10px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink)}
.kg-pw .meter8{position:relative;height:44px;margin:0 6px}
.kg-pw .meter8 .ax{position:absolute;left:0;right:0;top:30px;height:6px;border-radius:3px;background:linear-gradient(90deg,#ef4444,#f59e0b 35%,#22c55e 60%,#7c3aed)}
.kg-pw .meter8 .ic{position:absolute;top:0;font-size:15px;transform:translateX(-50%);line-height:1;opacity:.75}
.kg-pw .meter8 .rb{position:absolute;top:18px;font-size:22px;line-height:1;transform:translateX(-50%);transition:left .5s cubic-bezier(.3,1.3,.6,1);left:0}
.kg-pw .tim8{text-align:center;font-weight:800;min-height:22px}
.kg-pw .chk8{list-style:none;margin:0;padding:0;display:grid;gap:2px;font-size:13.5px}
.kg-pw .chk8 li{color:var(--mut);transition:color .3s}
.kg-pw .chk8 li.on{color:var(--ok)}
@container (max-width:520px){
  .kg-pw .mt8{gap:8px}
  .kg-pw .itm8 .tile{width:150px}
  .kg-pw .odo8 span{width:26px;height:36px;font-size:17px}
}
`);
const FLOW8 = [
  {k:'reg', q:'Арман впервые пришёл на сайт: придумывает логин и пароль, указывает e-mail.', r:'регистрация'},
  {k:'id', q:'Арман вводит свой логин — называет себя системе: «Кто я?»', r:'идентификация'},
  {k:'auth', q:'Сервер сверяет пароль: действительно ли это Арман?', r:'аутентификация'},
  {k:'authz', q:'После проверки Арману открыли его оценки, но не журнал учителя.', r:'авторизация'},
];
const METH8 = [
  {q:'Телефон разблокировали, приложив палец к сканеру.', r:'биометрия', sc:'finger'},
  {q:'Турникет пропустил человека, «узнав» его лицо.', r:'биометрия', sc:'face'},
  {q:'Сотрудник приложил пропуск-карту к турникету.', r:'специальные предметы', sc:'card'},
  {q:'Аружан нарисовала пальцем секретный узор, и телефон открылся.', r:'шифрограмма (графический пароль)', sc:'pattern'},
  {q:'Банк прислал одноразовый код в SMS, он действует 5 минут.', r:'динамический пароль', sc:'sms'},
  {q:'Ерлан вводит свой постоянный пароль, который сам меняет раз в год.', r:'статический пароль', sc:'type'},
  {q:'Сайт спросил: «Как звали вашего первого питомца?»', r:'конфиденциальная информация', sc:'ask'},
];
const METHN8 = ['биометрия', 'специальные предметы', 'шифрограмма (графический пароль)', 'динамический пароль', 'статический пароль', 'конфиденциальная информация'];
const FAC8 = [['🔢', 'PIN-код', 'know'], ['🔑', 'пароль', 'know'], ['❓', 'секретный вопрос', 'know'], ['📱', 'телефон с кодом', 'have'], ['💳', 'смарт-карта', 'have'],
  ['🔌', 'флеш-токен', 'have'], ['☝️', 'отпечаток пальца', 'are'], ['👁️', 'радужка глаза', 'are'], ['🗣️', 'голос', 'are'], ['🙂', 'лицо', 'are']];
const FACZ8 = [{k:'know', i:'🧠', b:'Знаю'}, {k:'have', i:'🎒', b:'Имею'}, {k:'are', i:'🧍', b:'Являюсь'}];
const PAIR8 = [{r:'пароль + код из SMS', o:['пароль + PIN-код', 'логин + пароль', 'два разных пароля']}, {r:'смарт-карта + отпечаток пальца', o:['две смарт-карты', 'пароль + секретный вопрос', 'логин + PIN-код']},
  {r:'PIN-код + распознавание лица', o:['PIN-код + пароль', 'секретный вопрос + пароль', 'два PIN-кода']}];
const CNT8 = [
  {q:'PIN-код из 4 цифр. Сколько всего вариантов?', A:'0123456789', N:10, L:4, r:'10⁴ = 10 000', o:['4¹⁰ ≈ 1 млн', '40', '9 999']},
  {q:'Код из 6 цифр. Сколько всего вариантов?', A:'0123456789', N:10, L:6, r:'10⁶ = 1 000 000', o:['6¹⁰ ≈ 60 млн', '60', '999 999']},
  {q:'Пароль из 3 строчных английских букв (их 26). Сколько вариантов?', A:'abcdefghijklmnopqrstuvwxyz', N:26, L:3, r:'26³ = 17 576', o:['3²⁶', '78', '2 600']},
  {q:'Пароль из 6 символов алфавита в 62 знака (26 + 26 + 10). Сколько вариантов?', A:'aZ09kQ7mX', N:62, L:6, r:'62⁶ ≈ 57 млрд', o:['6⁶²', '372', '62 000']},
  {q:'Пароль из 8 нулей и единиц. Сколько вариантов?', A:'01', N:2, L:8, r:'2⁸ = 256', o:['8² = 64', '16', '8']},
];
const RACE8 = [['qwerty123', 'Tq9#mV2!xL'], ['arman2008', 'Ar!m4n_2O08#'], ['12345678', 'Звезда+Кит+42'], ['password', 'p@Ss-W0rd-0k!'], ['iloveyou', 'ILoveYou!Almaty#24'], ['admin', 'Adm1n$Strong!']];
const COMMON8 = ['123456', 'password', 'qwerty', '111111', '12345678', 'qwerty123', '123123', 'abc123', 'iloveyou', 'admin', '1q2w3e', '000000', 'пароль', 'arman2008'];
const RULES8 = [{k:'len', i:'📏', b:'не меньше 8–12 символов', ok:1}, {k:'case', i:'🔠', b:'заглавные и строчные буквы', ok:1}, {k:'sym', i:'#️⃣', b:'цифры и спецсимволы', ok:1},
  {k:'diff', i:'🗂️', b:'разные пароли для разных сайтов', ok:1}, {k:'bday', i:'🎂', b:'дата рождения — легко запомнить'}, {k:'one', i:'1️⃣', b:'один пароль на все сайты'},
  {k:'dict', i:'📖', b:'простое слово из словаря'}, {k:'name', i:'🙋', b:'своё имя и «123»'}];
/* перебор: N — мощность алфавита, L — длина, 10 млрд вариантов в секунду, в среднем половина */
function crack8(p){
  const has = {low:/[a-z]/.test(p), up:/[A-Z]/.test(p), dig:/\d/.test(p), ru:/[а-яё]/i.test(p), sym:/[^a-zA-Z0-9а-яА-ЯёЁ]/.test(p)};
  const N = (has.low ? 26 : 0) + (has.up ? 26 : 0) + (has.dig ? 10 : 0) + (has.ru ? 66 : 0) + (has.sym ? 33 : 0);
  const common = COMMON8.includes(p.toLowerCase()) || /^(.)\1+$/.test(p);
  const L = Array.from(p).length, sec = !p || common ? 0 : Math.pow(N || 1, L) / 1e10 / 2;
  return {has, N, L, sec, common};
}
const fmtT8 = s => { if (s < 1) return 'мгновенно'; const U = [[3.15e16, 'млрд лет'], [3.15e13, 'млн лет'], [3.15e10, 'тыс. лет'], [31536000, 'лет'], [2592000, 'мес.'], [86400, 'дн.'], [3600, 'ч'], [60, 'мин'], [1, 'с']];
  for (const [k, l] of U) if (s >= k){ const v = s / k; return `≈ ${v >= 1000 ? 'больше 1000' : Math.round(v).toLocaleString('ru-RU')} ${l}`; } };
const TSCALE8 = [[0, '⚡'], [1.8, '☕'], [3.6, '🕰️'], [4.9, '📅'], [7.5, '🗓️'], [9.5, '🏛️'], [13.5, '🦕'], [17.6, '🌌']];
const tpos8 = s => Math.min(100, Math.max(0, Math.log10(s + 1) / 18 * 100));

ENT.game('password', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-m8 kg-pw', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.flow = shuffle(FLOW8.slice()); st.meth = shuffle(METH8.slice()); st.fac = shuffle(FAC8.slice()); st.cnt = shuffle(CNT8.slice()); st.race = shuffle(RACE8.slice());
    const plan = ['flow', 'method', 'factor', 'count', 'race', 'method', 'rules', 'lab'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({flow, method, factor, count, race, rules, lab})[kind](kind, next); },
      () => g.finish({say:'Вход в систему: регистрация → идентификация (кто я?) → аутентификация (докажи!) → авторизация (что можно?). Способы проверки: пароль (статический или динамический), графический пароль, специальные предметы, биометрия, секретный вопрос. 2FA — два разных фактора. Вариантов пароля N^L, поэтому длина и разные символы делают его надёжным.'}));
  }
  /* ---------- шаги входа ---------- */
  async function flow(kind, done){
    const Q = st.flow.pop();
    F.ask.textContent = 'Что происходит на этом шаге?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    const lg = h('div', {class:'lg8'}), wrap = h('div', {class:'mt8'}, lg);
    F.scene.append(wrap);
    const fld = (lab, v = '') => { const x = h('div', {class:'fld8'}, h('small', {}, lab), h('span', {}, v)); lg.append(x); return x.lastChild; };
    if (Q.k === 'reg'){
      lg.append(h('h4', {}, '📝 Новый аккаунт'));
      const a = fld('E-mail'), b = fld('Логин'), c = fld('Пароль'), bt = h('div', {class:'btn8'}, 'Создать');
      lg.append(bt);
      await typeIn(a, 'arman@mail.kz', 30); await typeIn(b, 'arman_08', 40); await typeIn(c, '••••••••', 40);
      K.pop(bt); bt.textContent = '✓ аккаунт создан';
    } else if (Q.k === 'id'){
      lg.append(h('h4', {}, '🔐 Вход'));
      const a = fld('Логин'); fld('Пароль');
      await typeIn(a, 'arman_08', 70);
      const b = h('div', {class:'bub8'}, '«Я — arman_08»'); lg.append(b); K.appear(b);
    } else if (Q.k === 'auth'){
      lg.append(h('h4', {}, '🔐 Вход'));
      fld('Логин', 'arman_08'); const c = fld('Пароль'), sv = h('div', {class:'srv8'}, '🖥️');
      lg.append(sv);
      await typeIn(c, '••••••••', 60);
      sv.textContent = '🖥️ сверяю пароль…'; await K.wait(700); sv.textContent = '🖥️ ✓ это он!'; K.pop(sv);
    } else {
      lg.append(h('h4', {}, '👋 Привет, Арман!'));
      const R = [['📒 мои оценки', 1], ['🧑‍🏫 журнал учителя', 0], ['⚙️ настройки сайта', 0]];
      for (const [t, ok] of R){ const r = h('div', {class:'rt8'}, h('span', {}, t), h('span', {class:ok ? 'ok8' : 'no8'}, ok ? '✓ можно' : '✗ нельзя')); lg.append(r); K.appear(r); await K.wait(300); }
    }
    if (!g.alive()) return;
    const box = choose(g, st, shuffle(['регистрация', 'идентификация', 'аутентификация', 'авторизация']), Q.r, async ok => {
      const ch = await chainShow(F.note, ['Регистрация', 'Идентификация', 'Аутентификация', 'Авторизация'], 260);
      const cur = [...ch.querySelectorAll('.st9')].find(x => x.textContent.toLowerCase() === Q.r);
      if (cur){ cur.style.background = 'rgba(34,197,94,.2)'; cur.style.borderColor = '#16a34a'; K.pop(cur); }
      F.note.append(h('div', {html:'Идентификация — «кто я?» (логин), аутентификация — «докажи!» (пароль, отпечаток, код), авторизация — выдача прав доступа.'}));
      K.after(g, st, ok, 'Верно!', `Это ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Четыре шага: регистрация, идентификация, аутентификация, авторизация.');
  }
  /* ---------- сценка метода идентификации ---------- */
  async function mscene(box, sc){
    const wrap = h('div', {class:'mt8'}); box.append(wrap);
    if (sc === 'card'){
      const gt = h('div', {class:'gate8'}, h('span', {}, '🧑‍💼'), h('span', {class:'rd8'}, '▣'), h('span', {}, '🚧'));
      wrap.append(gt);
      await K.wait(300); await chipFly(g.root, gt.children[0], gt.children[1], '💳', {color:'transparent', ms:520, scale:1.2});
      gt.children[1].style.background = '#16a34a'; gt.children[1].style.color = '#fff'; gt.children[1].textContent = '✓';
      K.pop(gt.children[1]); gt.children[2].textContent = '🟢'; return;
    }
    const ph = h('div', {class:'ph8'}), scr = h('div', {class:'scr8'}); ph.append(scr); wrap.append(ph);
    if (sc === 'finger' || sc === 'face'){
      const lock = h('div', {class:'big8'}, '🔒'), who = h('div', {class:'big8'}, sc === 'finger' ? '☝️' : '🙂'), scan = h('div', {class:'scan8'});
      scr.append(lock, who); ph.append(scan);
      await K.wait(250);
      await K.anim(scan, [{top:'10%', opacity:1}, {top:'90%', opacity:1}, {top:'10%', opacity:1}, {top:'90%', opacity:0}], {duration:1300});
      lock.textContent = '🔓'; K.pop(lock, 1.3);
    } else if (sc === 'pattern'){
      const P = [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]], xy = ([x, y]) => `${18 + x * 36},${18 + y * 36}`;
      const sv = K.s('svg', {class:'dots8', viewBox:'0 0 108 108'});
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) sv.append(K.s('circle', {cx:18 + x * 36, cy:18 + y * 36, r:6}));
      const pl = K.s('polyline', {points:P.map(xy).join(' '), 'stroke-dasharray':260, 'stroke-dashoffset':260});
      sv.append(pl); scr.append(sv);
      await K.anim(pl, [{strokeDashoffset:260}, {strokeDashoffset:0}], {duration:1100, fill:'forwards'});
      const ok = h('div', {style:'font-weight:800;color:#15803d'}, '🔓 открыто'); scr.append(ok); K.pop(ok);
    } else if (sc === 'sms'){
      const nt = h('div', {class:'nt8'}, '💬 Банк: ваш код 4821, действует 5 минут'), pin = h('div', {class:'pin8'}, ...[0, 1, 2, 3].map(() => h('span')));
      ph.append(nt); scr.append(h('div', {}, 'Введите код'), pin);
      await K.anim(nt, [{top:'-60px'}, {top:'16px'}], {duration:450, easing:'cubic-bezier(.3,1.3,.6,1)', fill:'forwards'});
      for (const [i, c] of [...'4821'].entries()){ await K.wait(220); pin.children[i].textContent = c; K.pop(pin.children[i]); }
    } else if (sc === 'type'){
      const f = h('div', {class:'fld8'}, h('small', {}, 'Пароль'), h('span'));
      scr.append(h('div', {class:'big8'}, '💻'), f);
      await typeIn(f.lastChild, '••••••••', 90);
    } else {
      const b = h('div', {class:'bub8'}, 'Как звали вашего первого питомца?'), f = h('div', {class:'fld8'}, h('span'));
      scr.append(b, f); await K.wait(300); await typeIn(f.firstChild, 'Барсик', 90);
    }
  }
  /* ---------- метод идентификации по сценке ---------- */
  async function method(kind, done){
    const Q = st.meth.pop() || K.pick(METH8);
    F.ask.textContent = 'Какой способ проверки личности здесь?';
    F.scene.append(h('div', {class:'exm'}, Q.q));
    await mscene(F.scene, Q.sc);
    if (!g.alive()) return;
    const opts = shuffle([Q.r, ...K.sample(METHN8.filter(x => x !== Q.r), 3)]);
    const box = choose(g, st, opts, Q.r, ok => {
      F.note.innerHTML = ({биометрия:'<b>Биометрия</b> — отпечаток пальца, лицо, радужка, голос. Один из самых надёжных, но дорогих способов.',
        'специальные предметы':'<b>Специальные предметы</b> — карточки, браслеты, электронные ключи, флеш-токены, смарт-карты.',
        'шифрограмма (графический пароль)':'<b>Шифрограмма</b> — секретная последовательность картинок или графический ключ на телефоне.',
        'динамический пароль':'<b>Динамический</b> (одноразовый) пароль меняется сам: SMS-код, временный пароль.',
        'статический пароль':'<b>Статический</b> пароль постоянный — его меняет сам пользователь, когда захочет.',
        'конфиденциальная информация':'<b>Конфиденциальная информация</b> — секретный вопрос, личные данные, известные только пользователю.'})[Q.r];
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2500);
    });
    F.area.append(box);
    g.say('Посмотрите, чем человек доказывает, что это он.');
  }
  /* ---------- факторы 2FA ---------- */
  function factor(kind, done){
    if (Math.random() < .35){
      const P = K.pick(PAIR8);
      F.ask.textContent = 'Какая пара — настоящая двухфакторная аутентификация (2FA)?';
      const T = tiles(FACZ8, 'm3 zone8'); F.scene.append(T.el);
      const box = choose(g, st, shuffle([P.r, ...P.o]), P.r, ok => {
        F.note.innerHTML = '2FA — проверка <b>двумя разными</b> способами: «то, что знаю» (пароль, PIN) + «то, что имею» (телефон, карта) или «то, чем являюсь» (отпечаток, лицо). Два пароля — это один и тот же фактор.';
        Object.values(T.T).forEach(t => K.pop(t));
        K.after(g, st, ok, 'Верно!', `Правильно: ${P.r}.`, done, 2600);
      });
      F.area.append(box);
      g.say('Факторы должны быть разными: знаю, имею, являюсь.');
      return;
    }
    const [i, b, z] = st.fac.pop();
    F.ask.innerHTML = 'К какому фактору относится этот способ? Нажмите на группу.';
    const it = tiles([{k:'x', i, b}]); it.el.className = 'itm8';
    const T = tiles(FACZ8, 'm3 zone8');
    F.scene.append(it.el, T.el);
    tapPick(g, st, Object.values(T.T), T.T[z], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T[z].classList.add('ok'); K.shake(el); }
      await chipFly(g.root, it.T.x, T.T[z], `${i} ${b}`, {color:'#7c3aed'});
      it.T.x.classList.add('dim');
      F.note.innerHTML = '«<b>Знаю</b>» — пароль, PIN, секретный вопрос. «<b>Имею</b>» — телефон, смарт-карта, токен. «<b>Являюсь</b>» — отпечаток, лицо, радужка, голос.';
      K.after(g, st, ok, 'Верно!', `Это «${FACZ8.find(x => x.k === z).b.toLowerCase()}».`, done, 2300);
    });
    g.say('Двухфакторная аутентификация соединяет два разных фактора.');
  }
  /* ---------- сколько вариантов: N^L ---------- */
  async function count(kind, done){
    const Q = st.cnt.pop();
    F.ask.textContent = Q.q;
    const odo = h('div', {class:'odo8'}, ...Array.from({length:Q.L}, () => h('span', {}, Q.A[0]))), frm = h('div', {class:'frm8'}), cnt = h('div', {class:'cnt8'});
    F.scene.append(odo, frm, cnt);
    let spin = true;
    (async () => { while (spin && odo.isConnected){ for (const s of odo.children) s.textContent = K.pick(Array.from(Q.A)); await K.wait(90); } })();
    cnt.innerHTML = '🤖 перебирает варианты…';
    const box = choose(g, st, shuffle([Q.r, ...Q.o]), Q.r, async ok => {
      frm.textContent = Q.L <= 4 ? Array(Q.L).fill(Q.N).join(' · ') : `${Q.N} · ${Q.N} · … · ${Q.N} (${Q.L} раз)`;
      await K.wait(500);
      const tot = Math.pow(Q.N, Q.L), b = h('b');
      cnt.replaceChildren('вариантов: ', b);
      await countTo(b, 0, Math.min(tot, 1e15), 1100, n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' млрд' : n.toLocaleString('ru-RU'));
      spin = false;
      F.note.innerHTML = `Каждый из ${Q.L} символов можно выбрать ${Q.N} способами: ${Q.N}<sup>${Q.L}</sup>. Общая формула: <b>N<sup>L</sup></b> (N — мощность алфавита, L — длина пароля).`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${Q.r}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Каждый символ — ещё одно колёсико замка.');
  }
  /* ---------- гонка паролей ---------- */
  function race(kind, done){
    const pair = shuffle(st.race.pop().slice()), C = pair.map(crack8), win = C[0].sec > C[1].sec ? 0 : 1;
    F.ask.textContent = 'Робот-взломщик перебирает 10 миллиардов вариантов в секунду. Какой пароль продержится дольше?';
    const T = tiles(pair.map((p, i) => ({k:i, i:h('span', {class:'lk'}, '🔒'), b:h('span', {class:'pwv'}, p), s:h('span', {class:'trk'}, h('i'))})), 't2 rc8');
    Object.values(T.T).forEach(t => t.append(h('span', {class:'tm'})));
    F.scene.append(T.el);
    tapPick(g, st, Object.values(T.T), T.T[win], async (ok, el) => {
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok){ T.T[win].classList.add('ok'); K.shake(el); }
      await Promise.all([0, 1].map(async i => {
        const t = T.T[i], bar = t.querySelector('.trk i'), p = tpos8(C[i].sec), weak = i !== win;
        await K.anim(bar, [{width:'0%'}, {width:(weak ? 100 : Math.max(12, p)) + '%'}], {duration:weak ? 700 : 1500, easing:'ease-out', fill:'forwards'});
        t.querySelector('.tm').textContent = C[i].common ? 'взломан мгновенно: есть в словаре' : (weak ? 'взломан: ' : 'продержится: ') + fmtT8(C[i].sec);
        if (weak){ t.querySelector('.lk').textContent = '🔓'; K.shake(t); } else { t.querySelector('.lk').textContent = '🛡️'; K.pop(t); K.burst(t, 10); }
      }));
      F.note.innerHTML = 'Надёжнее пароль, в котором <b>больше символов</b> и есть <b>разные виды знаков</b>: заглавные и строчные буквы, цифры, спецсимволы. Популярные пароли (qwerty, 123456) взламывают по словарю мгновенно.';
      K.after(g, st, ok, 'Верно!', 'Дольше продержится пароль с зелёной рамкой.', done, 2700);
    });
    g.say('Чем больше вариантов N^L — тем дольше перебор.');
  }
  /* ---------- правила надёжного пароля ---------- */
  function rules(kind, done){
    F.ask.innerHTML = 'Отметьте <b>все</b> правила надёжного пароля и нажмите «Проверить».';
    const pick = shuffle([...K.sample(RULES8.filter(x => x.ok), 3), ...K.sample(RULES8.filter(x => !x.ok), 3)]);
    const T = tiles(pick);
    F.scene.append(T.el);
    const good = pick.filter(x => x.ok).map(x => T.T[x.k]);
    multiPick(g, st, F, Object.values(T.T), good, async ok => {
      for (const x of pick.filter(x => !x.ok)) T.T[x.k].append(h('span', {class:'mk r'}, 'опасно'));
      for (const t of good){ t.append(h('span', {class:'mk'}, '✓')); K.pop(t); await K.wait(150); }
      F.note.innerHTML = 'Надёжный пароль: <b>8–12 символов и больше</b>, заглавные и строчные буквы, цифры, спецсимволы. Не используйте имя, дату рождения, «123456», «qwerty» и слова из словаря; для разных сайтов — <b>разные</b> пароли.';
      K.after(g, st, ok, 'Верно!', 'Зелёным отмечены правила надёжного пароля.', done, 2600);
    });
    g.say('Одних правил мало — нужны все сразу.');
  }
  /* ---------- лаборатория: свой пароль ---------- */
  function lab(kind, done){
    F.ask.innerHTML = 'Придумайте <b>ненастоящий</b> пароль, который робот будет взламывать <b>дольше 100 лет</b>.';
    const inp = K.tt(h('input', {type:'text', autocomplete:'off', spellcheck:'false', placeholder:'например, qwerty123', 'aria-label':'Пароль для проверки'}), 'lab');
    if (window.KGTEST){ inp.dataset.sol = 'Kx7#pQ2!mV9@'; inp.dataset.bad = 'qwerty'; }
    const meter = h('div', {class:'meter8'}, h('div', {class:'ax'}), ...TSCALE8.map(([v, ic]) => h('span', {class:'ic', style:`left:${v / 18 * 100}%`}, ic)));
    const rb = h('span', {class:'rb'}, '🤖'); meter.append(rb);
    const tim = h('div', {class:'tim8'}), chk = h('ul', {class:'chk8'});
    F.scene.append(h('div', {class:'lab8'}, inp, meter, tim, chk));
    const RL = [['len', 'не меньше 12 символов'], ['case', 'строчные и заглавные буквы'], ['dig', 'цифры'], ['sym', 'спецсимволы: ! @ # % …']];
    const li = RL.map(([k, t]) => h('li', {'data-k':k}, '○ ' + t)); chk.append(...li);
    let C = crack8('');
    const upd = () => {
      C = crack8(inp.value);
      rb.style.left = tpos8(C.sec) + '%';
      tim.textContent = inp.value ? (C.common ? 'взломает мгновенно — пароль слишком популярный' : 'взломает за ' + fmtT8(C.sec)) : '';
      const on = {len:C.L >= 12, case:C.has.low && C.has.up || C.has.ru && /[А-ЯЁ]/.test(inp.value) && /[а-яё]/.test(inp.value), dig:C.has.dig, sym:C.has.sym};
      li.forEach((x, i) => { const k = RL[i][0], was = x.classList.contains('on'); x.classList.toggle('on', on[k]); x.textContent = (on[k] ? '✓ ' : '○ ') + RL[i][1]; if (on[k] && !was) K.pop(x); });
    };
    inp.addEventListener('input', upd);
    const btn = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    btn.onclick = () => {
      if (st.busy) return;
      if (!inp.value){ g.say('Сначала введите пароль.'); return; }
      st.busy = true; g.clock(); btn.remove(); inp.disabled = true;
      const ok = C.sec >= 3.15e9;
      if (ok){ K.burst(rb, 14); K.confetti(F.scene, 30); } else K.shake(inp);
      F.note.innerHTML = ok ? `Отлично: ${fmtT8(C.sec)} перебора! Секрет — <b>длина</b> и <b>разные виды символов</b>: вариантов N<sup>L</sup> становится астрономически много.`
        : 'Мало! Сделайте пароль длиннее (12+ символов) и добавьте заглавные буквы, цифры и спецсимволы.';
      K.after(g, st, ok, 'Сейф выдержал!', 'Робот взломает такой пароль быстрее чем за 100 лет.', done, 2800);
    };
    F.go.append(btn);
    upd();
    g.say('Пароль никуда не отправляется — проверка идёт прямо в браузере.');
  }
  g.start();
}});

})();
