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

})();
