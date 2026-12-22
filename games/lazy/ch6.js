/* Раздел 6: игры по HTML; «Стройка страницы» (6-1) — в конце файла. Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ---------- общее для игр раздела: код HTML, мини-браузер, варианты ---------- */
K.css('kg-h6-css', `
.kg-h6 .ask{text-align:center;font-size:17px;font-weight:700;margin:0 auto 8px;max-width:620px;line-height:1.4}
.kg-h6 .ask code,.kg-h6 .kg-opt code{font:700 .95em "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-h6 pre.hx6{max-width:560px;margin:0 auto 10px;text-align:left;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.kg-h6 pre.hx6 .ln{display:block;padding:0 6px;margin:0 -6px;border-radius:5px;transition:background .25s,box-shadow .25s;min-height:1.6em}
.kg-h6 pre.hx6 .ln.cur{background:rgba(250,204,21,.22);box-shadow:inset 3px 0 0 #facc15}
.kg-h6 .kg-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:600px;margin:12px auto 0}
.kg-h6 .kg-btns.k2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px}
.kg-h6 .kg-opt{min-width:0;overflow-wrap:anywhere}
.kg-h6 .kg-opt.mono{font-family:"JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-h6 .go{display:flex;justify-content:center;gap:10px;margin-top:12px;min-height:44px}
.kg-h6 .xn{text-align:center;max-width:600px;margin:10px auto 0;font-size:14.5px;color:var(--mut);min-height:20px;line-height:1.45}
.kg-h6 .xn b{color:var(--ink)}
.kg-h6 .xn code{font-family:"JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-h6 .chk{display:flex;justify-content:center;margin-top:12px}
.kg-h6 .brw{position:relative;max-width:520px;margin:0 auto;border-radius:12px;border:1px solid #d1d5db;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,.12);background:#fff;text-align:left}
.kg-h6 .brw .bt{display:flex;align-items:center;gap:6px;padding:7px 10px;background:#e5e7eb;min-height:34px}
.kg-h6 .brw .bt>i{flex:0 0 10px;height:10px;border-radius:50%;background:#f87171}
.kg-h6 .brw .bt>i:nth-child(2){background:#fbbf24} .kg-h6 .brw .bt>i:nth-child(3){background:#34d399}
.kg-h6 .brw .url{flex:1;margin-left:6px;padding:3px 10px;border-radius:7px;background:#fff;color:#374151;font:12.5px "JetBrains Mono",ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .3s}
.kg-h6 .brw .url.load{background:linear-gradient(90deg,#dbeafe 0,#dbeafe var(--p,0%),#fff var(--p,0%))}
.kg-h6 .brw .tab6{flex:0 0 auto;padding:3px 10px;border-radius:7px 7px 0 0;background:#fff;color:#374151;font:12px "JetBrains Mono",ui-monospace,monospace;box-shadow:0 -2px 0 #3b82f6 inset}
.kg-h6 .pg{position:relative;padding:14px 16px;min-height:96px;background:#fff;color:#111;font:16px/1.45 Arial,Helvetica,sans-serif;text-align:left;overflow:hidden}
.kg-h6 .pg a{color:#1d4ed8;text-decoration:underline}
.kg-h6 .pg p{margin:0 0 8px}
.kg-h6 .pg h3{margin:0 0 8px;font-size:20px}
.kg-h6 .cur6{position:absolute;left:0;top:0;z-index:6;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));transform:translate(260px,150px)}
.kg-h6 .rip{position:absolute;left:0;top:0;z-index:5;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid #3b82f6;pointer-events:none}
.kg-h6 .bdg{position:absolute;right:-7px;top:-9px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#7c3aed;color:#fff;font:800 12px/20px "JetBrains Mono",ui-monospace,monospace;text-align:center;z-index:2}
:root[data-theme=dark] .kg-h6 .brw{border-color:#475569}
:root[data-theme=dark] .kg-h6 .brw .bt{background:#334155}
:root[data-theme=dark] .kg-h6 .brw .url,:root[data-theme=dark] .kg-h6 .brw .tab6{background:#1e293b;color:#cbd5e1}
@container (max-width:520px){
  .kg-h6 .kg-btns{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-h6 .kg-opt{padding:10px 6px;min-width:0}
  .kg-h6 .kg-btns.lng{grid-template-columns:minmax(0,1fr);max-width:340px}
  .kg-h6 pre.hx6{font-size:12.5px}
  .kg-h6 .pg{padding:12px}
}
`);
function htCode(src){
  const pre = h('pre', {class:'code hx6'});
  pre.innerHTML = src.replace(/^\n/, '').split('\n').map(ln => `<span class="ln">${ENT.highlight(ln, 'html') || ' '}</span>`).join('');
  return pre;
}
const markLn = (pre, i) => [...pre.children].forEach((x, k) => x.classList.toggle('cur', k === i));
function frame(g){
  const F = {ask:h('div', {class:'ask'}), scene:h('div'), area:h('div'), note:h('div', {class:'xn'}), go:h('div', {class:'go'})};
  g.stage.append(F.ask, F.scene, F.area, F.note, F.go);
  F.clear = () => [F.ask, F.scene, F.area, F.note, F.go].forEach(x => x.replaceChildren());
  return F;
}
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
/* длинные варианты кода на телефоне — в одну колонку */
const lng = (box, n = 12) => { if ([...box.children].some(b => b.querySelector('code') && b.textContent.trim().length > n)) box.classList.add('lng'); return box; };
const choose = (...a) => lng(K.choose(...a));
function fill4(right, cands, more = () => K.rint(0, 30)){
  const r = String(right), o = uniq([r, ...cands.map(String).filter(x => x.trim() !== '')]);
  for (let i = 0; o.length < 4 && i < 60; i++){ const m = String(more()); if (m.trim() !== '' && !o.includes(m)) o.push(m); }
  return shuffle(o.slice(0, 4));
}
/* мини-браузер: адресная строка и страница */
function browser(url = 'index.html', html = ''){
  const pg = h('div', {class:'pg'}), urlEl = h('span', {class:'url'}, url), bar = h('div', {class:'bt'}, h('i'), h('i'), h('i'), urlEl);
  pg.innerHTML = html;
  return {el:h('div', {class:'brw'}, bar, pg), pg, url:urlEl, bar};
}
/* курсор мыши внутри мини-браузера */
const CURSOR = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2 L4 20 L9 15.5 L12.5 22.5 L15.6 21 L12.2 14 L19 14 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
function cursorIn(B){ const c = h('span', {class:'cur6', html:CURSOR}); B.el.append(c); return c; }
async function moveTo(B, c, el, dur = 650){
  const a = B.el.getBoundingClientRect(), r = el.getBoundingClientRect();
  const to = `translate(${r.left - a.left + Math.min(r.width / 2, 40) - 4}px, ${r.top - a.top + r.height / 2 - 3}px)`;
  await K.anim(c, [{transform:getComputedStyle(c).transform}, {transform:to}], {duration:dur, easing:'cubic-bezier(.4,0,.2,1)'});
  c.style.transform = to;
}
async function clickAt(B, c){
  const a = B.el.getBoundingClientRect(), r = c.getBoundingClientRect(), rp = h('span', {class:'rip'});
  rp.style.left = (r.left - a.left + 5) + 'px'; rp.style.top = (r.top - a.top + 4) + 'px'; B.el.append(rp);
  K.anim(rp, [{transform:'scale(.3)', opacity:1}, {transform:'scale(1.4)', opacity:0}], {duration:450}).then(() => rp.remove());
  await K.anim(c.firstChild, [{transform:'scale(1)'}, {transform:'scale(.8)'}, {transform:'scale(1)'}], {duration:240});
}
const badge = (el, text) => { el.style.position = 'relative'; const b = h('span', {class:'bdg'}, String(text)); el.append(b); K.anim(b, [{transform:'scale(0)'}, {transform:'scale(1.3)'}, {transform:'none'}], {duration:300}); return b; };
const lt = s => esc(s);

/* ===================== 6-2 Типография: оформление текста ===================== */
K.css('kg-ty-css', `
.kg-ty .two{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:600px;margin:0 auto}
.kg-ty .two .lb{font-size:13px;font-weight:700;color:var(--mut);text-align:center;margin-bottom:4px}
.kg-ty .two .pg{min-height:78px;display:flex;align-items:center;font-size:22px;text-align:left}
.kg-ty .two .pg>div{width:100%}
.kg-ty .stps{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:600px;margin:14px auto 0}
.kg-ty .stp{padding:9px 12px;border-radius:10px;border:2px dashed #94a3b8;background:var(--card);color:var(--ink);font:700 14px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;cursor:pointer;transition:transform .15s,background .2s,border-color .2s}
.kg-ty .stp.sel{border-style:solid;border-color:#7c3aed;background:#ede9fe;color:#4c1d95;transform:translateY(-3px)}
.kg-ty .stp.ok{border-style:solid;border-color:var(--ok);background:var(--okbg);color:var(--ink)}
.kg-ty .stp.no{border-style:solid;border-color:var(--bad);background:var(--badbg);color:var(--ink)}
.kg-ty .mix{display:flex;justify-content:center;align-items:flex-end;gap:12px;margin:12px auto 0;min-height:110px}
.kg-ty .chn{display:flex;flex-direction:column;align-items:center;gap:4px;font:800 13px "JetBrains Mono",ui-monospace,monospace}
.kg-ty .tube{position:relative;width:28px;height:72px;border-radius:9px;background:var(--bg2);overflow:hidden;box-shadow:inset 0 0 0 2px var(--line)}
.kg-ty .tube i{position:absolute;left:0;right:0;bottom:0;height:0;background:var(--c);transition:height .6s cubic-bezier(.3,1.2,.6,1)}
.kg-ty .eq{font:800 24px "JetBrains Mono",ui-monospace,monospace;color:var(--mut);margin-bottom:26px}
.kg-ty .res{width:72px;height:72px;border-radius:16px;margin-bottom:22px;background:#000;box-shadow:inset 0 0 0 2px rgba(0,0,0,.15);transition:background .7s}
.kg-ty .sw{display:inline-block;width:16px;height:16px;border-radius:5px;vertical-align:-3px;margin-right:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.kg-ty .twins{position:relative;display:flex;justify-content:center;gap:24px;margin:6px auto 0}
.kg-ty .twc{width:170px;padding:10px;border-radius:14px;background:var(--card);border:2px solid var(--line);text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.08)}
.kg-ty .twc .cd{font:700 14px "JetBrains Mono",ui-monospace,monospace;color:#7c3aed;margin-bottom:6px;font-variant-ligatures:none}
.kg-ty .twc .rd{font:22px Arial,Helvetica,sans-serif;color:#111;background:#fff;border-radius:8px;padding:8px 4px;min-height:46px}
.kg-ty .twc .kd{font-size:12.5px;color:var(--mut);margin-top:6px}
.kg-ty .pg .ln6{position:relative;padding:2px 6px;margin:0 -6px;border-radius:8px;cursor:pointer;transition:background .2s}
@media (hover:hover){ .kg-ty .pg .ln6:hover{background:#e0f2fe} }
.kg-ty .pg .ln6.ok{background:#dcfce7} .kg-ty .pg .ln6.no{background:#fee2e2}
.kg-ty .pg .tagl{position:absolute;right:4px;top:50%;transform:translateY(-50%);padding:1px 7px;border-radius:7px;background:#111827;color:#fde68a;font:700 12px "JetBrains Mono",ui-monospace,monospace;white-space:nowrap}
.kg-ty .pg .ln6.al{padding:6px 8px;border:2px dashed transparent}
.kg-ty .pg .ln6.al p{margin:0}
@container (max-width:520px){ .kg-ty .two{grid-template-columns:1fr} .kg-ty .twc{width:140px} .kg-ty .twins{gap:12px} }
`);
const T62W = ['Абай', 'Сәлем!', 'Python', 'Алматы', 'Наурыз', 'Байтерек'];
const COLN = {red:'красный', green:'зелёный', blue:'синий', purple:'фиолетовый', orange:'оранжевый'};
const HEXC = [['#FF0000', 'красный'], ['#00FF00', 'зелёный'], ['#0000FF', 'синий'], ['#FFFF00', 'жёлтый'], ['#FFFFFF', 'белый'], ['#000000', 'чёрный'], ['#FF00FF', 'пурпурный'], ['#00FFFF', 'голубой'], ['#808080', 'серый']];
const TWINS = [['b', 'strong', 'жирный'], ['i', 'em', 'курсив'], ['s', 'del', 'зачёркнутый'], ['u', 'ins', 'подчёркнутый']];
const ALW = {left:'по левому краю', center:'по центру', right:'по правому краю', justify:'по ширине'};
const wrapIn = (word, list) => list.reduceRight((acc, s) => s.o + acc + s.c, word);

ENT.game('typo', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-ty', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const plan = ['stamp', 'hex', 'twin', 'size', 'stamp', 'align', 'hex', 'twin'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({stamp, hex, twin, size, align})[kind](next); },
      () => g.finish({say:'<code>&lt;b&gt;</code> и <code>&lt;strong&gt;</code> — жирный, <code>&lt;i&gt;</code> и <code>&lt;em&gt;</code> — курсив. Цвет <code>#RRGGBB</code>: по две цифры на красный, зелёный и синий. <code>size</code> у font — от 1 до 7.'}));
  }
  /* ---------- печатный станок ---------- */
  function stamp(done){
    const col = K.pick(Object.keys(COLN)), word = K.pick(T62W);
    const S = [
      {k:'c', o:'<center>', c:'</center>', w:'по центру'}, {k:'f', o:`<font color="${col}">`, c:'</font>', w:COLN[col]},
      {k:'b', o:'<b>', c:'</b>', w:'жирный'}, {k:'i', o:'<i>', c:'</i>', w:'курсив'}, {k:'u', o:'<u>', c:'</u>', w:'подчёркнутый'}, {k:'s', o:'<s>', c:'</s>', w:'зачёркнутый'}];
    let need;
    do need = K.sample(S, K.rint(2, 3)); while (!need.some(x => 'bius'.includes(x.k)));
    need.sort((a, b) => S.indexOf(a) - S.indexOf(b));
    const tB = browser('образец.html', `<div>${wrapIn(word, need)}</div>`), rB = browser('мой.html', `<div>${esc(word)}</div>`);
    F.ask.textContent = 'Выберите штампы, чтобы надпись стала как на образце, и нажмите «Печатать»';
    const sel = new Set(), btns = S.map(s => {
      const b = K.tt(h('button', {class:'stp', type:'button'}, s.o), need.includes(s));
      b.addEventListener('click', () => { if (st.busy) return; g.clock(); sel.has(s) ? sel.delete(s) : sel.add(s); b.classList.toggle('sel', sel.has(s)); });
      return b;
    });
    const go = K.tt(h('button', {class:'btn pri', type:'button'}, 'Печатать 🖨'), 'go');
    F.scene.append(h('div', {class:'two'}, h('div', {}, h('div', {class:'lb'}, 'Образец'), tB.el), h('div', {}, h('div', {class:'lb'}, 'Ваша печать'), rB.el)), h('div', {class:'stps'}, ...btns), h('div', {class:'chk'}, go));
    go.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock(); go.disabled = true;
      const mine = S.filter(s => sel.has(s));
      let html = esc(word);
      for (const s of mine.slice().reverse()){
        const b = btns[S.indexOf(s)];
        await K.fly(b, rB.pg, g.root, {scale:.9, duration:460, arc:50});
        html = s.o + html + s.c; rB.pg.innerHTML = `<div>${html}</div>`;
        K.anim(rB.el, [{transform:'translateY(0)'}, {transform:'translateY(5px)'}, {transform:'translateY(0)'}], {duration:200});
        await K.wait(180);
      }
      const ok = mine.length === need.length && mine.every(s => need.includes(s));
      btns.forEach((b, i) => { const s = S[i]; b.classList.remove('sel'); if (need.includes(s)) b.classList.add('ok'); else if (sel.has(s)) b.classList.add('no'); });
      if (ok) K.burst(rB.pg, 14);
      F.area.append(htCode(wrapIn(word, need)));
      F.note.innerHTML = 'На образце: ' + need.map(s => `<code>${lt(s.o)}</code> — ${s.w}`).join(', ') + '.';
      K.after(g, st, ok, 'Точно как на образце!', 'Нужные штампы подсвечены зелёным.', done, 2600);
    });
    g.say('Нажимайте на штампы, чтобы выбрать их. Каждый тег — своё оформление.');
  }
  /* ---------- смеситель цвета #RRGGBB ---------- */
  function hex(done){
    const [hx, nm] = K.pick(HEXC), others = K.sample(HEXC.filter(x => x[0] !== hx), 3), toName = Math.random() < .55;
    const word = K.pick(['Казахстан', 'Информатика', 'Абай']);
    const B = browser('index.html', '');
    const mix = h('div', {class:'mix'}), tubes = ['#ef4444', '#22c55e', '#3b82f6'].map((c, i) => {
      const t = h('span', {class:'tube'}, h('i', {style:`--c:${c}`})), x = h('span', {}, '??');
      mix.append(h('div', {class:'chn'}, x, t, h('b', {}, 'RGB'[i])));
      return {t, x};
    });
    const res = h('span', {class:'res'});
    mix.append(h('span', {class:'eq'}, '='), res);
    if (toName){
      F.ask.innerHTML = `Каким цветом будет текст?`;
      F.scene.append(htCode(`<font color="${hx}">${word}</font>`), mix);
    } else {
      F.ask.innerHTML = 'Каким кодом задан цвет этой надписи?';
      B.pg.innerHTML = `<div style="text-align:center;font:bold 30px Arial;padding:10px 0;color:${hx};${hx === '#FFFFFF' ? 'background:#6b7280;border-radius:10px' : ''}">${word}</div>`;
      F.scene.append(B.el, mix);
    }
    const list = shuffle(toName ? [nm, ...others.map(x => x[1])] : [hx, ...others.map(x => x[0])]), right = toName ? nm : hx;
    const sw = v => toName ? `<span style="white-space:nowrap"><span class="sw" style="background:${HEXC.find(x => x[1] === v)[0]}"></span>${esc(v)}</span>` : `<code>${v}</code>`;
    const box = choose(g, st, list, right, async ok => {
      const parts = [hx.slice(1, 3), hx.slice(3, 5), hx.slice(5, 7)];
      for (const [i, p] of parts.entries()){ tubes[i].x.textContent = p; tubes[i].t.firstChild.style.height = (parseInt(p, 16) / 255 * 100) + '%'; K.pop(tubes[i].x, 1.3); await K.wait(380); }
      res.style.background = hx; K.pop(res, 1.15); await K.wait(500);
      if (toName){ B.pg.innerHTML = `<div style="text-align:center;font:bold 30px Arial;padding:10px 0;${hx === '#FFFFFF' ? 'background:#6b7280;border-radius:10px' : ''}"><font color="${hx}">${word}</font></div>`; F.area.append(B.el); K.appear(B.el); }
      F.note.innerHTML = `<code>${hx}</code>: красный ${parts[0]}, зелёный ${parts[1]}, синий ${parts[2]} (FF — максимум, 00 — ноль, 80 — половина). Получается <b>${nm}</b>.`;
      K.after(g, st, ok, 'Верно!', `Это ${nm}.`, done, 2600);
    }, sw);
    F.area.append(box);
    g.say('#RRGGBB — три пары шестнадцатеричных цифр: сколько красного, зелёного и синего.');
  }
  /* ---------- близнецы: физический и логический тег ---------- */
  function twin(done){
    const [p, l, look] = K.pick(TWINS), l2p = Math.random() < .5, word = K.pick(['Важно', 'Внимание', 'Ответ']);
    const given = l2p ? l : p, want = l2p ? p : l;
    F.ask.innerHTML = l2p ? `Логический тег <code>&lt;${l}&gt;</code> выглядит так же, как какой физический тег?` : `Какой логический тег выглядит так же, как <code>&lt;${p}&gt;</code>?`;
    const card = (tag, kind) => { const c = h('div', {class:'twc'}, h('div', {class:'cd'}, tag ? `<${tag}>` : '?'), h('div', {class:'rd', html:tag ? `<${tag}>${word}</${tag}>` : ''}), h('div', {class:'kd'}, kind)); return c; };
    const A = card(given, l2p ? 'логический' : 'физический'), Bc = card(null, l2p ? 'физический' : 'логический');
    F.scene.append(h('div', {class:'twins'}, A, Bc));
    const list = shuffle((l2p ? TWINS.map(t => t[0]) : TWINS.map(t => t[1])).map(t => `<${t}>`));
    const box = choose(g, st, list, `<${want}>`, async ok => {
      const nb = card(want, l2p ? 'физический' : 'логический'); Bc.replaceWith(nb); K.appear(nb); await K.wait(600);
      const d = (nb.getBoundingClientRect().left - A.getBoundingClientRect().left) / 2;
      await Promise.all([K.anim(A, [{transform:'none'}, {transform:`translateX(${d}px)`}], {duration:500, easing:'ease-in-out', fill:'forwards'}), K.anim(nb, [{transform:'none', opacity:1}, {transform:`translateX(${-d}px)`, opacity:.55}], {duration:500, easing:'ease-in-out', fill:'forwards'})]);
      K.pop(A, 1.06); await K.wait(700);
      await Promise.all([K.anim(A, [{transform:`translateX(${d}px)`}, {transform:'none'}], {duration:420, fill:'forwards'}), K.anim(nb, [{transform:`translateX(${-d}px)`, opacity:.55}, {transform:'none', opacity:1}], {duration:420, fill:'forwards'})]);
      F.note.innerHTML = `<code>&lt;${p}&gt;</code> и <code>&lt;${l}&gt;</code> выглядят одинаково (${look}). Физический тег задаёт только вид, логический ещё и смысл: ${l === 'strong' ? 'важный текст' : l === 'em' ? 'выделение' : l === 'del' ? 'удалённый текст' : 'добавленный текст'}.`;
      K.after(g, st, ok, 'Близнецы найдены!', `Пара: &lt;${p}&gt; и &lt;${l}&gt;.`, done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Физическое форматирование — только внешний вид, логическое — ещё и смысл текста.');
  }
  /* ---------- линейка размеров font size ---------- */
  function size(done){
    const sizes = K.sample([1, 2, 3, 4, 5, 6, 7], 4), t = K.pick(sizes), word = K.pick(['Текст', 'Абай', 'HTML']);
    const B = browser('sizes.html', '');
    F.ask.innerHTML = `Нажмите на строку, у которой <code>&lt;font size="${t}"&gt;</code>`;
    const rows = sizes.map(s => { const r = h('div', {class:'ln6', html:`<font size="${s}">${word}</font>`}); r._s = s; return K.tt(r, s === t); });
    B.pg.append(...rows);
    F.scene.append(B.el);
    rows.forEach(r => r.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock();
      const ok = r._s === t;
      r.classList.add(ok ? 'ok' : 'no'); if (!ok) K.shake(r);
      for (const x of rows.slice().sort((a, b) => a._s - b._s)){ const l = h('span', {class:'tagl'}, `size="${x._s}"`); x.append(l); K.appear(l); if (x._s === t && !ok) x.classList.add('ok'); await K.wait(260); }
      F.note.innerHTML = `Размер шрифта <code>size</code> — от 1 (самый мелкий) до 7 (самый крупный), по умолчанию 3. Здесь размеры ${sizes.slice().sort((a, b) => a - b).join(', ')}.`;
      K.after(g, st, ok, 'Верно!', `Строка с size="${t}" подсвечена зелёным.`, done, 2300);
    }));
    g.say('Сравните строки: чем больше size, тем крупнее буквы.');
  }
  /* ---------- выравнивание абзацев ---------- */
  function align(done){
    const kinds = shuffle(K.sample(['left', 'center', 'right', 'justify'], 3)), t = K.pick(kinds);
    const LONG = 'Абай Құнанбаев — великий казахский поэт, философ и просветитель. Его «Слова назидания» читают и сегодня.';
    const B = browser('abai.html', '');
    F.ask.innerHTML = `Нажмите на абзац с <code>&lt;p align="${t}"&gt;</code>`;
    const rows = kinds.map(k => { const r = h('div', {class:'ln6 al', html:`<p align="${k}">${k === 'justify' ? LONG : K.pick(['Абай Құнанбаев', 'Слова назидания', 'Поэт и философ'])}</p>`}); r._k = k; return K.tt(r, k === t); });
    B.pg.append(...rows);
    F.scene.append(B.el);
    rows.forEach(r => r.addEventListener('click', async () => {
      if (st.busy) return; st.busy = true; g.clock();
      const ok = r._k === t;
      r.classList.add(ok ? 'ok' : 'no'); if (!ok) K.shake(r);
      for (const x of rows){ const l = h('span', {class:'tagl', style:'top:-8px;transform:none'}, `align="${x._k}"`); x.append(l); K.appear(l); x.style.borderColor = '#94a3b8'; if (x._k === t && !ok) x.classList.add('ok'); await K.wait(260); }
      F.note.innerHTML = kinds.map(k => `<code>${k}</code> — ${ALW[k]}`).join(', ') + '. Устаревший тег <code>&lt;center&gt;</code> тоже ставит текст по центру.';
      K.after(g, st, ok, 'Верно!', `Абзац ${ALW[t]} подсвечен зелёным.`, done, 2500);
    }));
    g.say('left — влево, right — вправо, center — по центру, justify — по ширине (ровные оба края).');
  }
  g.start();
}});

/* ===================== 6-3 Навигатор: ссылки, списки, индексы ===================== */
K.css('kg-lk-css', `
.kg-lk .pg.tall{height:170px;overflow:hidden}
.kg-lk .pg .anc{background:#fef08a;border-radius:6px;transition:background .5s}
.kg-lk .mailw{position:absolute;right:12px;bottom:12px;z-index:4;width:210px;border-radius:10px;background:#fff;color:#111;box-shadow:0 10px 30px rgba(0,0,0,.25);font:13px Arial,Helvetica,sans-serif;overflow:hidden}
.kg-lk .mailw b{display:block;background:#2563eb;color:#fff;padding:5px 9px;font-size:12.5px}
.kg-lk .mailw div{padding:4px 9px;border-bottom:1px solid #e5e7eb}
.kg-lk .env{position:absolute;z-index:6;font-size:28px;left:0;top:0;pointer-events:none}
.kg-lk .pg li.hl{background:#fef08a;border-radius:4px}
.kg-lk .fx{font-size:26px;text-align:center;padding:10px 0}
.kg-lk .fx sub,.kg-lk .fx sup,.kg-lk .kg-opt sub,.kg-lk .kg-opt sup{color:#7c3aed;font-weight:700}
.kg-lk .kg-opt .rf{font:20px Arial,Helvetica,sans-serif}
.kg-lk .sw{display:inline-block;width:15px;height:15px;border-radius:4px;vertical-align:-2px;margin-right:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
`);
const LNK = [
  () => { const u = K.pick(['https://edu.kz', 'https://abai.kz', 'https://egov.kz']); return {code:`<a href="${u}">Портал</a>`, r:'откроется другой сайт', fx:'site', u}; },
  () => { const u = K.pick(['page2.html', 'about.html', 'tests.html']); return {code:`<a href="${u}">Далее</a>`, r:'откроется другая страница этого сайта', fx:'page', u}; },
  () => { const u = K.pick(['top', 'start', 'glava1']); return {code:`<a href="#${u}">Наверх</a>`, r:'переход к закладке на этой же странице', fx:'anchor', u}; },
  () => { const u = K.pick(['info@edu.kz', 'teacher@school.kz']); return {code:`<a href="mailto:${u}">Написать</a>`, r:'откроется окно нового письма', fx:'mail', u}; },
  () => { const u = K.pick(['doc.pdf', 'rules.pdf', 'map.html']); return {code:`<a href="${u}" target="_blank">Открыть</a>`, r:'откроется в новой вкладке', fx:'tab', u}; },
];
const ROM = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n];
const OLT = {'1':n => n + '.', 'A':n => String.fromCharCode(64 + n) + '.', 'a':n => String.fromCharCode(96 + n) + '.', 'I':n => ROM(n) + '.', 'i':n => ROM(n).toLowerCase() + '.'};
const IDXF = ['H<sub>2</sub>O', 'CO<sub>2</sub>', 'H<sub>2</sub>SO<sub>4</sub>', 'x<sup>2</sup> + y<sup>2</sup>', '2<sup>10</sup> = 1024', '10<sup>3</sup> = 1000', '1011<sub>2</sub> = 11<sub>10</sub>', 'a<sub>1</sub> + a<sub>2</sub>', 'E = mc<sup>2</sup>', 'S = a<sup>2</sup>'];
const swapSS = s => s.replace(/<(\/?)(sub|sup)>/g, (m, sl, t) => `<${sl}${t === 'sub' ? 'sup' : 'sub'}>`);
const retag = (s, t) => s.replace(/<(\/?)(sub|sup)>/g, `<$1${t}>`);
const BCOL = [['blue', 'синий'], ['purple', 'фиолетовый'], ['red', 'красный'], ['green', 'зелёный'], ['orange', 'оранжевый'], ['brown', 'коричневый']];

ENT.game('links', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-lk', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.lq = shuffle(LNK.map((_, i) => i));
    const plan = ['link', 'list', 'index', 'link', 'body', 'list', 'index', 'link'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({link, list, index, body})[kind](next); },
      () => g.finish({say:'Ссылка — <code>&lt;a href="…"&gt;</code>: другой сайт, файл, <code>#закладка</code> или <code>mailto:</code>. Списки: <code>&lt;ol&gt;</code> нумерованный (type, start), <code>&lt;ul&gt;</code> маркированный. <code>&lt;sup&gt;</code> — верхний индекс, <code>&lt;sub&gt;</code> — нижний.'}));
  }
  /* ---------- куда ведёт ссылка ---------- */
  function link(done){
    const L = LNK[st.lq.pop()](), all = LNK.map(f => f().r), list = shuffle([L.r, ...K.sample(all.filter(x => x !== L.r), 3)]);
    const tall = L.fx === 'anchor';
    const content = tall ? `<h3><span class="anc">Глава 1</span></h3><p>Компьютер состоит из процессора, памяти и устройств ввода-вывода.</p><p>Процессор выполняет команды программы.</p><p>Память хранит данные и программы.</p><p>${L.code}</p>`
      : `<h3>Мой сайт</h3><p>Здесь собраны материалы для подготовки к ЕНТ.</p><p>${L.code}</p>`;
    const B = browser('index.html', content);
    if (tall) B.pg.classList.add('tall');
    F.ask.textContent = 'Что произойдёт при щелчке по ссылке?';
    F.scene.append(htCode(L.code), B.el);
    if (tall) requestAnimationFrame(() => { B.pg.scrollTop = B.pg.scrollHeight; });
    const box = choose(g, st, list, L.r, async ok => {
      const a = B.pg.querySelector('a'), c = cursorIn(B);
      await moveTo(B, c, a); await clickAt(B, c);
      if (L.fx === 'site' || L.fx === 'page'){
        B.url.textContent = L.u; B.url.classList.add('load');
        for (let p = 0; p <= 100; p += 10){ B.url.style.setProperty('--p', p + '%'); await K.wait(40); }
        B.url.classList.remove('load');
        B.pg.innerHTML = L.fx === 'site' ? `<h3>${L.u.replace('https://', '')}</h3><p>Добро пожаловать на портал!</p><p><a>Новости</a> · <a>Контакты</a></p>` : `<h3>${L.u}</h3><p>Это другая страница того же сайта.</p><p><a>Назад</a></p>`;
        K.appear(B.pg); c.remove();
      } else if (L.fx === 'anchor'){
        const from = B.pg.scrollTop;
        for (let k = 1; k <= 14; k++){ B.pg.scrollTop = from * (1 - k / 14); await K.wait(30); }
        B.url.textContent = 'index.html#' + L.u; c.remove();
        const an = B.pg.querySelector('.anc'); K.pop(an, 1.2);
      } else if (L.fx === 'mail'){
        const env = h('span', {class:'env'}, '✉️'), r0 = a.getBoundingClientRect(), rb = B.el.getBoundingClientRect();
        env.style.transform = `translate(${r0.left - rb.left}px, ${r0.top - rb.top - 10}px)`; B.el.append(env);
        await K.anim(env, [{transform:env.style.transform}, {transform:`translate(${rb.width - 70}px, ${rb.height - 150}px) scale(1.4)`}], {duration:600, easing:'ease-in-out', fill:'forwards'});
        env.remove(); c.remove();
        const w = h('div', {class:'mailw'}, h('b', {}, 'Новое письмо'), h('div', {}, 'Кому: ' + L.u), h('div', {}, 'Тема:'), h('div', {style:'height:30px;border:0'}));
        B.el.append(w); K.appear(w);
      } else {
        const tab = h('span', {class:'tab6'}, L.u); B.bar.append(tab); c.remove();
        await K.anim(tab, [{transform:'translateY(20px)', opacity:0}, {transform:'none', opacity:1}], {duration:400, easing:'cubic-bezier(.3,1.4,.6,1)'});
        K.pop(tab, 1.15);
      }
      F.note.innerHTML = {site:'Адрес начинается с https:// — это ссылка на другой сайт.', page:'Просто имя файла — переход на другую страницу этого же сайта.', anchor:`<code>#${L.u}</code> — закладка (якорь) на этой же странице: браузер прокручивает к элементу с этим именем.`, mail:'<code>mailto:</code> открывает почтовую программу с готовым адресом получателя.', tab:'<code>target="_blank"</code> открывает ссылку в новой вкладке.'}[L.fx];
      K.after(g, st, ok, 'Верно!', `Правильно: ${L.r}.`, done, 2600);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Смотрите на адрес в href: сайт, файл, #закладка или mailto.');
  }
  /* ---------- нумерация списков ---------- */
  function list(done){
    const ITEMS = K.sample(['Процессор', 'Память', 'Монитор', 'Клавиатура', 'Принтер'], 3);
    let code, right, opts, render, ask, why, hl = -1;
    if (Math.random() < .72){
      const type = K.pick(Object.keys(OLT)), start = K.rint(1, 5), k = K.rint(2, 3), n = start + k - 1;
      const at = (type !== '1' ? ` type="${type}"` : '') + (start !== 1 ? ` start="${start}"` : '');
      code = `<ol${at}>\n` + ITEMS.map(x => `  <li>${x}</li>`).join('\n') + '\n</ol>';
      right = OLT[type](n); hl = k - 1;
      opts = fill4(right, [OLT[type](n + 1), OLT[type](k), ...Object.keys(OLT).filter(t => t !== type).map(t => OLT[t](n))]);
      ask = `Какой номер будет у ${k === 2 ? 'второго' : 'третьего'} пункта списка?`;
      why = `type="${type}" — ${({'1':'арабские цифры', A:'заглавные буквы', a:'строчные буквы', I:'римские цифры', i:'строчные римские цифры'})[type]}` + (start !== 1 ? `, start="${start}" — счёт начинается с ${start}` : ', счёт с 1') + `. ${k === 2 ? 'Второй' : 'Третий'} пункт получает номер ${n}: <b>${right}</b>`;
      render = `<ol${at}>` + ITEMS.map(x => `<li>${x}</li>`).join('') + '</ol>';
    } else {
      const MK = {disc:'● закрашенный круг', circle:'○ пустой круг', square:'■ квадрат'}, type = K.pick(Object.keys(MK));
      code = `<ul type="${type}">\n` + ITEMS.slice(0, 2).map(x => `  <li>${x}</li>`).join('\n') + '\n</ul>';
      right = MK[type]; opts = shuffle([...Object.values(MK), '1. 2. цифры']);
      ask = 'Каким маркером будут отмечены пункты?';
      why = '<code>&lt;ul&gt;</code> — маркированный список: <code>disc</code> ●, <code>circle</code> ○, <code>square</code> ■.';
      render = `<ul type="${type}">` + ITEMS.slice(0, 2).map(x => `<li>${x}</li>`).join('') + '</ul>';
    }
    const B = browser('list.html', ''), pre = htCode(code);
    F.ask.textContent = ask;
    F.scene.append(pre);
    const box = choose(g, st, opts, right, async ok => {
      F.scene.append(B.el); K.appear(B.el);
      const tmp = h('div', {html:render}), lst = tmp.firstChild, lis = [...lst.children];
      lst.replaceChildren(); B.pg.append(lst);
      for (const [i, li] of lis.entries()){ markLn(pre, i + 1); lst.append(li); K.appear(li); if (i === hl) li.classList.add('hl'); await K.wait(380); }
      markLn(pre, -1);
      F.note.innerHTML = why;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right}`, done, 2500);
    });
    F.area.append(box);
    g.say('Нумерованный список &lt;ol&gt;: type — вид номера, start — с какого номера начать.');
  }
  /* ---------- верхний и нижний индекс ---------- */
  function index(done){
    const f = K.pick(IDXF), wrong = [swapSS(f), retag(f, 's'), retag(f, 'small')], showCode = Math.random() < .5;
    const B = browser('formula.html', `<div class="fx">${showCode ? '?' : f}</div>`);
    let box;
    if (showCode){
      F.ask.textContent = 'Как будет выглядеть эта запись в браузере?';
      F.scene.append(htCode(f));
      box = choose(g, st, shuffle([f, ...wrong]), f, done2, o => `<span class="rf">${o}</span>`);
    } else {
      F.ask.textContent = 'Каким кодом получена эта запись?';
      F.scene.append(B.el);
      box = choose(g, st, shuffle([f, ...wrong]), f, done2, o => `<code>${esc(o)}</code>`);
      box.classList.add('k2', 'mono');
    }
    async function done2(ok){
      if (showCode){ F.scene.append(B.el); K.appear(B.el); B.pg.firstChild.innerHTML = f; }
      await K.wait(300);
      for (const x of B.pg.querySelectorAll('sub, sup')){
        const up = x.tagName === 'SUP';
        await K.anim(x, [{transform:`translateY(${up ? 10 : -10}px) scale(1.5)`}, {transform:'none'}], {duration:420, easing:'cubic-bezier(.3,1.4,.6,1)'});
      }
      F.note.innerHTML = '<code>&lt;sup&gt;</code> — верхний индекс (степень), <code>&lt;sub&gt;</code> — нижний (химия, основание системы счисления).';
      K.after(g, st, ok, 'Верно!', 'Сравните: sup поднимает, sub опускает.', done, 2400);
    }
    F.area.append(box);
    g.say('sup — от слова superscript (над строкой), sub — subscript (под строкой).');
  }
  /* ---------- цвета ссылок в body ---------- */
  function body(done){
    const [cl, cv, ca, ct] = K.sample(BCOL, 4), q = K.pick(['vlink', 'alink', 'link', 'text']);
    const code = `<body bgcolor="lightyellow" text="${ct[0]}"\n      link="${cl[0]}" vlink="${cv[0]}" alink="${ca[0]}">`;
    const right = {vlink:cv, alink:ca, link:cl, text:ct}[q];
    F.ask.textContent = {vlink:'Каким цветом станет ссылка, по которой уже переходили?', alink:'Каким цветом ссылка будет в момент щелчка?', link:'Каким цветом будет ссылка, по которой ещё не переходили?', text:'Каким цветом будет обычный текст страницы?'}[q];
    F.scene.append(htCode(code));
    const B = browser('index.html', '');
    const list = shuffle([cl, cv, ca, ct].map(x => x[0]));
    const box = choose(g, st, list, right[0], async ok => {
      B.pg.style.background = 'lightyellow'; B.pg.style.color = ct[0];
      B.pg.innerHTML = `<p>Обычный текст страницы.</p><p><a style="color:${cl[0]}">Ссылка на урок</a></p>`;
      F.scene.append(B.el); K.appear(B.el); await K.wait(400);
      const a = B.pg.querySelector('a'), c = cursorIn(B);
      await moveTo(B, c, a); a.style.color = ca[0]; await clickAt(B, c); await K.wait(500);
      a.style.color = cv[0]; K.pop(a, 1.15); c.remove();
      F.note.innerHTML = `<code>text</code> — цвет текста (${ct[1]}), <code>link</code> — непосещённая ссылка (${cl[1]}), <code>alink</code> — в момент щелчка (${ca[1]}), <code>vlink</code> — посещённая (${cv[1]}).`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${right[0]} (${right[1]}).`, done, 2600);
    }, o => `<span class="sw" style="background:${o}"></span><code>${o}</code>`);
    F.area.append(box);
    g.say('link — ещё не посещённая, vlink (visited) — посещённая, alink (active) — в момент щелчка.');
  }
  g.start();
}});

/* ===================== 6-4 Конструктор таблиц ===================== */
K.css('kg-tb-css', `
.kg-tb .tw6{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-start}
.kg-tb .tw6 pre.hx6{flex:1 1 300px;margin:0}
.kg-tb .tw6 .brw{flex:1 1 260px;margin:0}
.kg-tb .pg table td,.kg-tb .pg table th{position:relative;min-width:34px;text-align:center}
.kg-tb .pg td.yl{background:#fde047}
.kg-tb .pg tr.lit>*{background:#e0f2fe}
.kg-tb .pg td.yl.lit{background:#fde047}
`);
const TBW = ['42', '17', '8', '95', '33', '61', '20', '7', '56', '84', '12', '3'];
/* таблица R×C с одним объединением: строки ячеек {t, cs, rs, th} */
function tbGen(merge = K.pick(['none', 'col', 'row'])){
  const R = K.rint(2, 4), C = K.rint(2, 4), head = R >= 3 && Math.random() < .5, rows = [];
  let mr = -1, mc = -1, sp = 1;
  if (merge === 'col'){ sp = K.rint(2, Math.min(3, C)); mr = K.rint(head ? 1 : 0, R - 1); mc = K.rint(0, C - sp); }
  if (merge === 'row'){ const r0 = head ? 1 : 0; if (R - r0 < 2){ merge = 'none'; } else { sp = K.rint(2, Math.min(3, R - r0)); mr = K.rint(r0, R - sp); mc = K.rint(0, C - 1); } }
  const words = shuffle(TBW.slice());
  let w = 0;
  for (let r = 0; r < R; r++){
    const row = [];
    for (let c = 0; c < C; c++){
      if (head && r === 0){ row.push({t:'ABCD'[c], th:true}); continue; }
      if (merge === 'col' && r === mr && c > mc && c < mc + sp) continue;
      if (merge === 'row' && c === mc && r > mr && r < mr + sp) continue;
      const cell = {t:words[w++ % words.length]};
      if (merge === 'col' && r === mr && c === mc) cell.cs = sp;
      if (merge === 'row' && r === mr && c === mc) cell.rs = sp;
      row.push(cell);
    }
    rows.push(row);
  }
  const cellHtml = x => { const tg = x.th ? 'th' : 'td'; return `<${tg}${x.cs ? ` colspan="${x.cs}"` : ''}${x.rs ? ` rowspan="${x.rs}"` : ''}>${x.t}</${tg}>`; };
  const code = '<table border="1" cellpadding="6">\n' + rows.map(r => '  <tr>' + r.map(cellHtml).join('') + '</tr>').join('\n') + '\n</table>';
  const td = rows.flat().filter(x => !x.th).length, all = rows.flat().length;
  return {R, C, head, rows, merge, sp, mr, mc, code, td, all, cellHtml};
}
const TATTR = [
  {a:'border', v:[1, 7], why:'<code>border</code> — толщина рамки таблицы в пикселях.'},
  {a:'cellpadding', v:[2, 16], why:'<code>cellpadding</code> — отступ от рамки ячейки до текста: ячейки «раздуваются» изнутри.'},
  {a:'cellspacing', v:[0, 12], why:'<code>cellspacing</code> — расстояние между ячейками.'},
  {a:'width', v:['45%', '100%'], why:'<code>width</code> — ширина таблицы (в пикселях или процентах).'},
  {a:'bgcolor', v:['white', 'lightblue'], why:'<code>bgcolor</code> — цвет фона таблицы.'},
  {a:'align', v:['left', 'right'], why:'<code>align</code> — где стоит таблица на странице: left, center, right.'},
];

ENT.game('tables', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-tb', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.cq = shuffle(['tr', 'td', 'cols', 'cells']); st.aq = shuffle(TATTR.map((_, i) => i));
    const plan = ['count', 'span', 'attr', 'count', 'attr', 'span', 'count', 'attr'];
    K.seq(g, plan, (kind, next) => { st.busy = false; st.loop = null; F.clear(); ({count, span:spanT, attr})[kind](next); },
      () => g.finish({say:'<code>&lt;tr&gt;</code> — строка, <code>&lt;td&gt;</code> — ячейка, <code>&lt;th&gt;</code> — ячейка-заголовок. <code>colspan</code> объединяет ячейки по горизонтали, <code>rowspan</code> — по вертикали.'}));
  }
  function render(T, upto = T.rows.length){
    const tb = h('table', {border:'1', cellpadding:'6'});
    T.rows.slice(0, upto).forEach(r => { const tr = h('tr'); tr.innerHTML = r.map(T.cellHtml).join(''); tb.append(tr); });
    return tb;
  }
  /* ---------- сборка таблицы по строкам ---------- */
  function count(done){
    const q = st.cq.pop(), T = tbGen(q === 'cols' ? K.pick(['col', 'row']) : undefined), pre = htCode(T.code), B = browser('table.html', '');
    const right = {tr:T.R, td:T.td, cols:T.C, cells:T.all}[q];
    F.ask.innerHTML = {tr:'Сколько строк будет в таблице?', td:'Сколько тегов <code>&lt;td&gt;</code> в этом коде?', cols:'Сколько столбцов будет в таблице?', cells:'Сколько ячеек (td и th) будет в таблице?'}[q];
    F.scene.append(h('div', {class:'tw6'}, pre, B.el));
    const box = choose(g, st, fill4(right, [T.R, T.C, T.td, T.all, T.R * T.C, right + 1, right - 1].filter(x => x > 0)), String(right), async ok => {
      const tb = h('table', {border:'1', cellpadding:'6'}); B.pg.append(tb);
      let k = 0;
      for (const [i, r] of T.rows.entries()){
        markLn(pre, i + 1);
        const tr = h('tr'); tb.append(tr);
        if (q === 'tr'){ tr.innerHTML = r.map(T.cellHtml).join(''); K.appear(tr); badge(tr.firstChild, i + 1); }
        else for (const x of r){
          const tmp = document.createElement('table'); tmp.innerHTML = '<tr>' + T.cellHtml(x) + '</tr>';
          const cell = tmp.querySelector('td,th');
          tr.append(cell); K.appear(cell);
          if (q === 'td' && !x.th) badge(cell, ++k);
          if (q === 'cells') badge(cell, ++k);
          await K.wait(120);
        }
        await K.wait(260);
      }
      if (q === 'cols'){ const first = [...tb.rows].find(r => [...r.cells].every(c => !c.colSpan || c.colSpan === 1) && r.cells.length === T.C) || tb.rows[0]; [...first.cells].forEach((c, j) => badge(c, j + 1)); }
      markLn(pre, -1);
      F.note.innerHTML = {tr:`Строк столько, сколько тегов <code>&lt;tr&gt;</code>: ${T.R}.`, td:`Считаем только <code>&lt;td&gt;</code>${T.head ? ' (заголовки <code>&lt;th&gt;</code> не в счёт)' : ''}: ${T.td}.`, cols:`Столбцов ${T.C}: в строке без объединения ${T.C} ${K.plural(T.C, ['ячейка', 'ячейки', 'ячеек'])}${T.merge === 'col' ? `, а ячейка с <code>colspan="${T.sp}"</code> занимает сразу ${T.sp} столбца` : T.merge === 'row' ? `, а ячейка с <code>rowspan="${T.sp}"</code> занимает место и в строках ниже` : ''}.`, cells:`Всего ячеек ${T.all}: каждая пара тегов <code>td</code> или <code>th</code> — одна ячейка, объединённая ячейка считается один раз.`}[q];
      K.after(g, st, ok, 'Верно!', `Ответ: ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Каждый &lt;tr&gt; — строка таблицы, каждый &lt;td&gt; или &lt;th&gt; внутри — ячейка.');
  }
  /* ---------- объединённая ячейка ---------- */
  function spanT(done){
    const T = tbGen(K.pick(['col', 'row'])), B = browser('table.html', ''), tb = render(T);
    B.pg.append(tb);
    const cell = tb.querySelector('[colspan],[rowspan]'); cell.classList.add('yl');
    const right = `${T.merge === 'col' ? 'colspan' : 'rowspan'}="${T.sp}"`;
    F.ask.textContent = 'Какой атрибут у жёлтой ячейки?';
    F.scene.append(B.el);
    const box = choose(g, st, shuffle(['colspan="2"', 'rowspan="2"', 'colspan="3"', 'rowspan="3"']), right, async ok => {
      const col = T.merge === 'col';
      await K.anim(cell, [{transform:col ? `scaleX(${1 / T.sp})` : `scaleY(${1 / T.sp})`, transformOrigin:col ? 'left center' : 'center top'}, {transform:'none', transformOrigin:col ? 'left center' : 'center top'}], {duration:700, easing:'cubic-bezier(.3,1.3,.6,1)'});
      K.pop(cell, 1.05);
      const pre = htCode(T.code); F.area.append(pre); markLn(pre, T.mr + 1);
      F.note.innerHTML = col ? `Ячейка растянута по горизонтали на ${T.sp} столбца — <code>colspan="${T.sp}"</code>. В её строке на ${T.sp - 1} <code>td</code> меньше.` : `Ячейка растянута вниз на ${T.sp} строки — <code>rowspan="${T.sp}"</code>. В строках ниже для неё уже нет своего <code>td</code>.`;
      K.after(g, st, ok, 'Верно!', `Это ${right}.`, done, 2600);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('k2', 'mono');
    F.area.append(box);
    g.say('colspan — объединение столбцов (вширь), rowspan — объединение строк (вниз).');
  }
  /* ---------- какой атрибут меняется ---------- */
  function attr(done){
    const A = TATTR[st.aq.pop()], T = tbGen('none'), B = browser('table.html', ''), tb = render(T);
    B.pg.append(tb); B.pg.style.minHeight = '150px';
    const set = v => tb.setAttribute(A.a, v);
    set(A.v[0]);
    F.ask.textContent = 'Какой атрибут тега <table> меняется в этой таблице?';
    F.scene.append(B.el);
    const loop = st.loop = {on:true};
    (async () => {
      const [a, b] = A.v, num = typeof a === 'number';
      while (loop.on && g.alive()){
        if (num){ for (let v = a; v <= b && loop.on; v++){ set(v); await K.wait(55); } }
        else { set(b); }
        await K.wait(800); if (!loop.on) break;
        if (num){ for (let v = b; v >= a && loop.on; v--){ set(v); await K.wait(40); } }
        else set(a);
        await K.wait(600);
      }
    })();
    const others = K.sample(TATTR.filter(x => x !== A).map(x => x.a), 3);
    if (A.a === 'cellpadding' && !others.includes('cellspacing')) others[0] = 'cellspacing';
    if (A.a === 'cellspacing' && !others.includes('cellpadding')) others[0] = 'cellpadding';
    const box = choose(g, st, shuffle([A.a, ...others]), A.a, async ok => {
      loop.on = false; await K.wait(120); set(A.v[1]); K.pop(tb, 1.04);
      F.area.append(htCode('<table ' + tb.getAttributeNames().map(n => `${n}="${tb.getAttribute(n)}"`).join(' ') + '>'));
      F.note.innerHTML = A.why;
      K.after(g, st, ok, 'Верно!', `Меняется ${A.a}.`, done, 2600);
    }, o => `<code>${o}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Следите: меняется рамка, отступы внутри ячеек, промежутки между ячейками, ширина, фон или место таблицы?');
  }
  g.start();
}});

/* ===================== 6-5 Фотостудия: рисунки ===================== */
K.css('kg-im-css', `
.kg-im .pg{min-height:150px}
.kg-im .pg img{transition:none}
.kg-im .broken{display:inline-flex;align-items:center;gap:6px;padding:6px 9px;border:1px solid #9ca3af;color:#374151;font:14px Arial,Helvetica,sans-serif;border-radius:3px;background:#f9fafb}
.kg-im .tip{position:absolute;z-index:5;padding:3px 8px;border-radius:4px;background:#fffbe6;border:1px solid #a3a3a3;color:#111;font:13px Arial,Helvetica,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.2);pointer-events:none}
.kg-im .tree{position:relative;max-width:360px;margin:0 auto;padding:10px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);font:600 15px "JetBrains Mono",ui-monospace,monospace;line-height:1.95}
.kg-im .tree .nd{position:relative;display:table;padding:0 8px;border-radius:7px;white-space:nowrap;transition:background .25s}
.kg-im .tree .nd.me{background:#dbeafe;color:#1e3a8a}
.kg-im .tree .nd.goal{background:#fef08a;color:#713f12}
.kg-im .tree .nd.on{box-shadow:inset 0 0 0 2px #7c3aed}
.kg-im .walker{position:absolute;left:0;top:0;font-size:20px;z-index:3;pointer-events:none}
.kg-im .fmt{display:flex;justify-content:center;align-items:center;gap:12px;min-height:120px}
.kg-im .fmt .ph{width:150px;height:96px;border-radius:8px;background:linear-gradient(#38bdf8,#0ea5e9 45%,#f59e0b 46%,#fbbf24 60%,#0369a1 61%,#075985)}
.kg-im .fmt .chk8{width:120px;height:96px;border-radius:8px;background:conic-gradient(#e5e7eb 25%,#fff 0 50%,#e5e7eb 0 75%,#fff 0) 0 0/16px 16px;display:grid;place-items:center}
.kg-im .fmt .chk8 i{width:60px;height:60px;border-radius:50%;background:#7c3aed;box-shadow:inset -8px -8px 0 rgba(0,0,0,.2)}
.kg-im .fmt .gif{font-size:64px;line-height:1}
.kg-im .fmt .lbl{font:700 13px "JetBrains Mono",ui-monospace,monospace;color:#374151;text-align:center;margin-top:4px}
`);
const PIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="110" viewBox="0 0 160 110"><rect width="160" height="110" fill="#7dd3fc"/><circle cx="126" cy="28" r="14" fill="#fde047"/><path d="M0 110 L0 80 L38 44 L64 70 L96 34 L160 94 L160 110 Z" fill="#16a34a"/><path d="M84 47 L96 34 L108 47 L101 44 L96 50 L90 44 Z" fill="#fff"/><rect y="98" width="160" height="12" fill="#15803d"/></svg>');
const IATTR = [
  {a:'border', why:'<code>border</code> — толщина рамки вокруг рисунка.'},
  {a:'width', why:'<code>width</code> — ширина рисунка (высота меняется пропорционально, если её не задать).'},
  {a:'alt', why:'<code>alt</code> — текст, который виден, если рисунок не загрузился (его читают и программы для незрячих).'},
  {a:'title', why:'<code>title</code> — всплывающая подсказка при наведении мыши.'},
  {a:'align', why:'<code>align="left"</code> — рисунок прижимается влево, а текст обтекает его справа.'},
  {a:'hspace', why:'<code>hspace</code> — пустое место слева и справа от рисунка.'},
];
const PTEXT = 'Абай Құнанбаев — великий казахский поэт и просветитель. Он переводил стихи русских поэтов и писал музыку.';
const PATHS = [
  {page:'index', goal:'cat', right:'images/cat.png', wrong:['cat.png', '../images/cat.png', 'site/images/cat.png']},
  {page:'index', goal:'logo', right:'logo.png', wrong:['../logo.png', 'images/logo.png', 'site/logo.png']},
  {page:'about', goal:'cat', right:'../images/cat.png', wrong:['images/cat.png', '../cat.png', 'cat.png']},
  {page:'about', goal:'logo', right:'../logo.png', wrong:['logo.png', '../../logo.png', 'pages/logo.png']},
];
const FMTS = [['фотография моря с плавными переходами цвета', 'JPEG', 'JPEG сжимает фотографии очень компактно (с небольшой потерей качества).'],
  ['логотип с прозрачным фоном без потери качества', 'PNG', 'PNG сжимает без потерь и умеет прозрачность.'],
  ['анимированный смайлик', 'GIF', 'GIF поддерживает анимацию (но только 256 цветов).'],
  ['значок, который остаётся чётким при любом увеличении', 'SVG', 'SVG — векторная графика: рисунок задан фигурами, а не пикселями, поэтому не «рассыпается».']];

ENT.game('imgs', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-im', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.aq = shuffle(IATTR.map((_, i) => i)); st.pq = shuffle(PATHS.map((_, i) => i)); st.fq = shuffle(FMTS.map((_, i) => i));
    const plan = ['attr', 'path', 'format', 'attr', 'path', 'attr', 'format', 'path'];
    K.seq(g, plan, (kind, next) => { st.busy = false; st.loop = null; F.clear(); ({attr, path, format})[kind](next); },
      () => g.finish({say:'<code>&lt;img src="…" alt="…"&gt;</code>: src — путь к файлу, alt — текст вместо рисунка, width/height — размер, border — рамка, align — обтекание текстом. <code>..</code> в пути — подняться в папку выше.'}));
  }
  /* ---------- атрибут рисунка ---------- */
  function attr(done){
    const A = IATTR[st.aq.pop()], B = browser('abai.html', '');
    const wrapTxt = A.a === 'align' || A.a === 'hspace';
    B.pg.innerHTML = `<img src="${PIC}" width="140"${A.a === 'hspace' ? ' align="left"' : ''}>` + (wrapTxt ? `<span>${PTEXT}</span>` : '<p style="margin-top:6px">Пейзаж Казахстана</p>');
    const img = B.pg.querySelector('img');
    F.ask.textContent = 'Какой атрибут тега <img> здесь меняется?';
    F.scene.append(B.el);
    const loop = st.loop = {on:true};
    let alt = null, tip = null, cur = null;
    const step = async on => {
      if (A.a === 'border'){ for (let v = on ? 0 : 6; on ? v <= 6 : v >= 0; v += on ? 1 : -1){ img.setAttribute('border', v); await K.wait(60); } }
      else if (A.a === 'width'){ for (let v = on ? 140 : 70; on ? v >= 70 : v <= 140; v += on ? -5 : 5){ img.setAttribute('width', v); await K.wait(30); } }
      else if (A.a === 'alt'){ if (on){ img.style.display = 'none'; alt = h('span', {class:'broken'}, h('b', {style:'color:#dc2626'}, '✕'), 'Пейзаж Казахстана'); img.after(alt); K.appear(alt); } else { if (alt) alt.remove(); img.style.display = ''; } }
      else if (A.a === 'title'){
        if (on){ cur = cur || cursorIn(B); await moveTo(B, cur, img, 500); const a = B.el.getBoundingClientRect(), r = img.getBoundingClientRect(); tip = h('span', {class:'tip'}, 'Пейзаж Казахстана'); tip.style.left = (r.left - a.left + r.width / 2) + 'px'; tip.style.top = (r.top - a.top + r.height / 2 + 24) + 'px'; B.el.append(tip); K.appear(tip); }
        else { if (tip) tip.remove(); if (cur){ await K.anim(cur, [{transform:cur.style.transform}, {transform:'translate(300px, 160px)'}], {duration:400}); cur.style.transform = 'translate(300px, 160px)'; } }
      }
      else if (A.a === 'align'){ if (on) img.setAttribute('align', 'left'); else img.removeAttribute('align'); K.pop(img, 1.03); }
      else { for (let v = on ? 0 : 24; on ? v <= 24 : v >= 0; v += on ? 2 : -2){ img.setAttribute('hspace', v); await K.wait(45); } }
    };
    (async () => { while (loop.on && g.alive()){ await step(true); await K.wait(900); if (!loop.on) break; await step(false); await K.wait(700); } })();
    const box = choose(g, st, shuffle([A.a, ...K.sample(IATTR.filter(x => x !== A).map(x => x.a), 3)]), A.a, async ok => {
      loop.on = false; await K.wait(400);
      F.area.append(htCode(`<img src="pejzazh.png" ${A.a}="${{border:6, width:70, alt:'Пейзаж Казахстана', title:'Пейзаж Казахстана', align:'left', hspace:24}[A.a]}">`));
      F.note.innerHTML = A.why;
      K.after(g, st, ok, 'Верно!', `Это ${A.a}.`, done, 2600);
    }, o => `<code>${o}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Посмотрите внимательно, что происходит с рисунком.');
  }
  /* ---------- путь к файлу ---------- */
  function path(done){
    const P = PATHS[st.pq.pop()];
    const N = {site:['📁 site', 0], index:['📄 index.html', 1], logo:['🖼 logo.png', 1], images:['📁 images', 1], cat:['🖼 cat.png', 2], pages:['📁 pages', 1], about:['📄 about.html', 2]};
    const order = ['site', 'index', 'logo', 'images', 'cat', 'pages', 'about'], tree = h('div', {class:'tree'}), nodes = {};
    for (const k of order){ const n = h('span', {class:'nd', style:`margin-left:${N[k][1] * 22}px`}, N[k][0]); nodes[k] = n; tree.append(n); }
    nodes[P.page].classList.add('me'); nodes[P.goal].classList.add('goal');
    F.ask.innerHTML = `Страница <b>${P.page}.html</b> (синяя) показывает рисунок <b>${P.goal}.png</b> (жёлтый). Что написать в <code>src</code>?`;
    F.scene.append(tree, htCode('<img src="?">'));
    const box = choose(g, st, shuffle([P.right, ...P.wrong]), P.right, async ok => {
      const wk = h('span', {class:'walker'}, '🐾'); tree.append(wk);
      const at = n => { const a = tree.getBoundingClientRect(), r = n.getBoundingClientRect(); return `translate(${r.right - a.left + 6}px, ${r.top - a.top + 4}px)`; };
      let here = P.page === 'index' ? 'site' : 'pages';
      wk.style.transform = at(nodes[here]); K.appear(wk);
      const hop = async k => { await K.anim(wk, [{transform:wk.style.transform}, {transform:at(nodes[k])}], {duration:450, easing:'ease-in-out'}); wk.style.transform = at(nodes[k]); nodes[k].classList.add('on'); await K.wait(200); };
      nodes[here].classList.add('on'); await K.wait(350);
      for (const seg of P.right.split('/')){
        if (seg === '..') here = 'site';
        else here = seg.replace('.png', '').replace('.html', '');
        await hop(here);
      }
      K.burst(nodes[P.goal], 10);
      const B = browser(P.page + '.html', `<img src="${PIC}" width="120" alt="${P.goal}">`);
      F.area.prepend(B.el); K.appear(B.el);
      F.note.innerHTML = `Путь отсчитывается от папки, где лежит страница${P.right.startsWith('..') ? ': <code>..</code> — подняться в папку выше (site)' : ''}. Правильно: <code>${P.right}</code>.`;
      K.after(g, st, ok, 'Рисунок найден!', `Правильно: ${P.right}`, done, 2600);
    }, o => `<code>${o.replace(/\//g, '/<wbr>')}</code>`);
    box.classList.add('k2', 'mono');
    F.area.append(box);
    g.say('Относительный путь начинается от папки страницы. ".." — шаг в папку выше, "/" разделяет папки.');
  }
  /* ---------- формат файла ---------- */
  function format(done){
    const [need, right, why] = FMTS[st.fq.pop()];
    F.ask.innerHTML = `Какой формат лучше всего подходит: <b>${need}</b>?`;
    const stage = h('div', {class:'fmt'});
    F.scene.append(stage);
    const box = choose(g, st, shuffle(['JPEG', 'PNG', 'GIF', 'SVG']), right, async ok => {
      let demo;
      if (right === 'JPEG') demo = h('div', {}, h('div', {class:'ph'}), h('div', {class:'lbl'}, 'sea.jpg'));
      else if (right === 'PNG') demo = h('div', {}, h('div', {class:'chk8'}, h('i')), h('div', {class:'lbl'}, 'logo.png'));
      else if (right === 'GIF') demo = h('div', {}, h('div', {class:'gif'}, '😀'), h('div', {class:'lbl'}, 'smile.gif'));
      else demo = h('div', {}, h('div', {html:'<svg width="60" height="60" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" fill="#f59e0b"/></svg>'}), h('div', {class:'lbl'}, 'star.svg'));
      stage.append(demo); K.appear(demo);
      if (right === 'GIF'){ const f = demo.firstChild; for (const e of ['😉', '😄', '😆', '😀', '😉', '😄']){ await K.wait(220); f.textContent = e; } }
      if (right === 'SVG') await K.anim(demo.firstChild, [{transform:'scale(1)'}, {transform:'scale(2.2)'}, {transform:'scale(1)'}], {duration:1400, easing:'ease-in-out'});
      if (right === 'PNG') await K.anim(demo.firstChild.firstChild, [{transform:'rotate(0)'}, {transform:'rotate(360deg)'}], {duration:900});
      if (right === 'JPEG') await K.anim(demo.firstChild, [{filter:'blur(6px)'}, {filter:'none'}], {duration:700});
      F.note.innerHTML = why;
      K.after(g, st, ok, 'Верно!', `Лучше всего ${right}.`, done, 2400);
    }, o => `<code>${o}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('JPEG — фото, PNG — прозрачность без потерь, GIF — анимация, SVG — векторная графика.');
  }
  g.start();
}});


/* ===================== 6-7 Пульт JavaScript: скрипты и события ===================== */
K.css('kg-js-css', `
.kg-js .pg{min-height:150px}
.kg-js .ovl{position:absolute;left:0;right:0;top:34px;bottom:0;z-index:4;background:rgba(15,23,42,.35);display:flex;align-items:flex-start;justify-content:center;padding-top:16px}
.kg-js .dlg{width:240px;max-width:90%;border-radius:10px;background:#fff;color:#111;box-shadow:0 12px 30px rgba(0,0,0,.35);font:14px Arial,Helvetica,sans-serif;overflow:hidden}
.kg-js .dlg .dt{padding:8px 12px 2px;font-weight:700;font-size:13px;color:#374151}
.kg-js .dlg .dm{padding:4px 12px 10px}
.kg-js .dlg .di{margin:0 12px 10px;padding:5px 8px;border:1px solid #9ca3af;border-radius:5px;min-height:28px}
.kg-js .dlg .db{display:flex;justify-content:flex-end;gap:8px;padding:8px 12px;background:#f3f4f6}
.kg-js .dlg .db span{padding:4px 14px;border-radius:6px;background:#2563eb;color:#fff;font-weight:700;font-size:13px}
.kg-js .dlg .db span.sec{background:#e5e7eb;color:#111}
.kg-js .cons{border-top:1px solid #d1d5db;background:#1f2937;color:#e5e7eb;font:13px "JetBrains Mono",ui-monospace,monospace;padding:6px 10px;min-height:56px}
.kg-js .cons b{color:#93c5fd;font-weight:600}
.kg-js .pg .tg6{position:relative;cursor:pointer;border-radius:6px;transition:background .2s,color .3s,outline-color .2s;outline:2px dashed transparent;outline-offset:3px}
@media (hover:hover){ .kg-js .pg .tg6:hover{outline-color:#38bdf8} }
.kg-js .pg .tg6.ok{outline-color:#16a34a} .kg-js .pg .tg6.no{outline-color:#dc2626}
.kg-js .pg button,.kg-js .pg input{font:14px Arial,Helvetica,sans-serif}
.kg-js .pg input.typing{outline:2px solid #3b82f6}
.kg-js .sjs{position:absolute;right:10px;bottom:10px;z-index:3;padding:4px 10px;border-radius:8px;background:#facc15;color:#422006;font:700 12.5px "JetBrains Mono",ui-monospace,monospace}
.kg-js .dw6{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-start}
.kg-js .dw6 pre.hx6{flex:1 1 280px;margin:0}
.kg-js .dw6 .brw{flex:1 1 240px;margin:0}
`);
const MSG = ['Сәлем!', 'Привет!', 'Добро пожаловать!', 'Готово!'];
const EVS = [
  {ev:'onclick', code:m => `<button onclick="alert('${m}')">Нажми</button>`, page:'<button class="tg6">Нажми</button>', r:'при щелчке по кнопке', act:'click'},
  {ev:'onmouseover', code:m => `<p onmouseover="alert('${m}')">Наведи на меня</p>`, page:'<p><span class="tg6">Наведи на меня</span></p>', r:'при наведении курсора на абзац', act:'hover'},
  {ev:'onmouseout', code:m => `<p onmouseout="alert('${m}')">Текст</p>`, page:'<p><span class="tg6">Текст</span></p>', r:'когда курсор уходит с абзаца', act:'out'},
  {ev:'onload', code:m => `<body onload="alert('${m}')">`, page:'<h3>Моя страница</h3><p>Обычный текст.</p>', r:'сразу после загрузки страницы', act:'load'},
  {ev:'onchange', code:m => `<input type="text" onchange="alert('${m}')">`, page:'<input class="tg6" type="text" size="16">', r:'после изменения текста в поле', act:'change'},
  {ev:'onsubmit', code:m => `<form onsubmit="alert('${m}')">\n  <input type="submit" value="Отправить">\n</form>`, page:'<form><button class="tg6" type="button">Отправить</button></form>', r:'при отправке формы', act:'submit'},
];
const DLG = [
  {k:'alert', code:m => `alert("${m}")`, r:'окно с сообщением и кнопкой ОК'},
  {k:'confirm', code:m => `confirm("${m}")`, r:'окно с кнопками ОК и Отмена'},
  {k:'prompt', code:m => `prompt("${m}")`, r:'окно с полем для ввода'},
  {k:'write', code:m => `document.write("${m}")`, r:'текст прямо на странице'},
  {k:'log', code:m => `console.log("${m}")`, r:'запись в консоли разработчика'},
];
const DOMQ = [
  {code:id => `document.getElementById("${id}").style.color = "red";`, fx:'color', why:'<code>style.color</code> меняет цвет текста элемента.'},
  {code:id => `document.getElementById("${id}").innerHTML = "Новый текст";`, fx:'text', why:'<code>innerHTML</code> заменяет содержимое элемента.'},
  {code:id => `document.getElementById("${id}").style.background = "yellow";`, fx:'bg', why:'<code>style.background</code> меняет фон элемента.'},
];
const JSQ = [
  {q:'Как подключить к странице внешний файл скрипта app.js?', r:'<script src="app.js"></script>', w:['<script href="app.js"></script>', '<link src="app.js">', '<js file="app.js">'], why:'Внешний скрипт подключают тегом <code>&lt;script&gt;</code> с атрибутом <code>src</code>.'},
  {q:'JavaScript — это…', r:'язык скриптов для web-страниц', w:['то же самое, что Java', 'язык разметки страниц', 'язык стилей оформления'], why:'JavaScript — язык программирования скриптов для браузера. С Java его роднит только название.'},
  {q:'Где выполняется скрипт JavaScript, вставленный в страницу?', r:'в браузере пользователя', w:['на принтере', 'только на сервере базы данных', 'в редакторе Word'], why:'Скрипт приходит вместе со страницей и выполняется браузером.'},
  {q:'Какой тег нужен, чтобы вставить скрипт прямо в страницу?', r:'<script>', w:['<java>', '<style>', '<code>'], why:'Код JavaScript пишут внутри <code>&lt;script&gt;…&lt;/script&gt;</code>.'},
];

ENT.game('jsev', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-js', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.eq = shuffle(EVS.map((_, i) => i)); st.dq = shuffle(DLG.map((_, i) => i)); st.jq = shuffle(JSQ.map((_, i) => i)); st.mq = shuffle(DOMQ.map((_, i) => i));
    const plan = ['event', 'dialog', 'dom', 'event', 'dialog', 'dom', 'lang', 'event'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({event, dialog, dom, lang})[kind](next); },
      () => g.finish({say:'Скрипт делает страницу живой. События: <code>onclick</code> — щелчок, <code>onmouseover</code> — наведение, <code>onload</code> — загрузка. Окна: <code>alert</code> — сообщение, <code>confirm</code> — ОК/Отмена, <code>prompt</code> — ввод.'}));
  }
  /* окно браузера: alert / confirm / prompt */
  function dialogEl(kind, msg){
    const btns = kind === 'alert' ? [h('span', {}, 'ОК')] : [h('span', {class:'sec'}, 'Отмена'), h('span', {}, 'ОК')];
    return h('div', {class:'ovl'}, h('div', {class:'dlg'}, h('div', {class:'dt'}, 'Сообщение страницы'), h('div', {class:'dm'}, msg), kind === 'prompt' ? h('div', {class:'di'}) : null, h('div', {class:'db'}, ...btns)));
  }
  async function showDlg(B, kind, msg){
    const d = dialogEl(kind, msg); B.el.append(d);
    await K.anim(d.firstChild, [{transform:'scale(.6)', opacity:0}, {transform:'none', opacity:1}], {duration:300, easing:'cubic-bezier(.3,1.4,.6,1)'});
    return d;
  }
  /* ---------- когда сработает событие ---------- */
  function event(done){
    const E = EVS[st.eq.pop()], m = K.pick(MSG), B = browser('index.html', E.page);
    F.ask.textContent = 'Когда появится окно с сообщением?';
    F.scene.append(htCode(E.code(m)), B.el);
    const list = shuffle([E.r, ...K.sample(EVS.filter(x => x !== E).map(x => x.r), 3)]);
    const box = choose(g, st, list, E.r, async ok => {
      const t = B.pg.querySelector('.tg6') || B.pg.querySelector('h3'), c = cursorIn(B);
      if (E.act === 'load'){
        c.remove(); B.url.classList.add('load');
        for (let p = 0; p <= 100; p += 10){ B.url.style.setProperty('--p', p + '%'); await K.wait(45); }
        B.url.classList.remove('load'); B.pg.innerHTML = E.page; K.appear(B.pg);
      } else {
        await moveTo(B, c, t);
        if (E.act === 'click' || E.act === 'submit') await clickAt(B, c);
        if (E.act === 'out'){ await K.wait(400); await K.anim(c, [{transform:c.style.transform}, {transform:'translate(30px, 150px)'}], {duration:500}); c.style.transform = 'translate(30px, 150px)'; }
        if (E.act === 'change'){ await clickAt(B, c); t.classList.add('typing'); for (const ch of 'Абай'){ t.value += ch; await K.wait(110); } await K.anim(c, [{transform:c.style.transform}, {transform:'translate(40px, 130px)'}], {duration:400}); c.style.transform = 'translate(40px, 130px)'; await clickAt(B, c); t.classList.remove('typing'); }
      }
      await K.wait(200);
      const d = await showDlg(B, 'alert', m);
      await K.wait(900); if (c.isConnected) c.remove();
      await K.anim(d, [{opacity:1}, {opacity:0}], {duration:250}); d.remove();
      F.note.innerHTML = `<code>${E.ev}</code> — ${E.r}.`;
      K.after(g, st, ok, 'Верно!', `Правильно: ${E.r}.`, done, 2400);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('Имя события подсказывает: on + click (щелчок), mouseover (курсор над элементом), load (загрузка)…');
  }
  /* ---------- какая команда показала окно ---------- */
  function dialog(done){
    const D = DLG[st.dq.pop()], m = K.pick(MSG), B = browser('index.html', '<h3>Моя страница</h3><p>Здесь работает скрипт.</p>');
    F.ask.textContent = 'Какая команда JavaScript дала такой результат?';
    F.scene.append(B.el);
    const show = async () => {
      if (D.k === 'write'){ const p = h('p', {style:'font-size:20px;color:#7c3aed;font-weight:bold'}); B.pg.append(p); for (const ch of m){ p.textContent += ch; await K.wait(60); } return p; }
      if (D.k === 'log'){ const cn = h('div', {class:'cons', html:'<b>Console</b><br>'}); B.el.append(cn); K.appear(cn); const t = h('span'); cn.append('> ', t); for (const ch of m){ t.textContent += ch; await K.wait(60); } return cn; }
      return showDlg(B, D.k, m);
    };
    requestAnimationFrame(() => { show(); });
    const list = shuffle([D, ...K.sample(DLG.filter(x => x !== D), 3)]).map(x => x.code(m));
    const box = choose(g, st, list, D.code(m), async ok => {
      const pre = htCode(`<script>\n  ${D.code(m)};\n</script>`); F.area.prepend(pre); markLn(pre, 1);
      const old = B.el.querySelector('.ovl'); if (old){ await K.anim(old, [{opacity:1}, {opacity:0}], {duration:200}); old.remove(); await K.wait(250); await showDlg(B, D.k, m); }
      else K.pop(B.el.querySelector('.cons') || B.pg.lastChild, 1.08);
      F.note.innerHTML = `<code>${esc(D.code(m))}</code> — ${D.r}.`;
      K.after(g, st, ok, 'Верно!', `Это ${D.k === 'write' ? 'document.write' : D.k === 'log' ? 'console.log' : D.k}.`, done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('k2', 'mono');
    F.area.append(box);
    g.say('alert — только сообщение, confirm — ОК и Отмена, prompt — поле ввода, document.write — текст на странице.');
  }
  /* ---------- какой элемент изменит скрипт ---------- */
  function dom(done){
    const ids = K.sample(['title', 'city', 'name', 'info', 'note', 'year'], 3), D = DOMQ[st.mq.pop()], who = K.pick(ids);
    const texts = shuffle(['Мой Казахстан', 'Город: Алматы', 'Ученик: Аружан', 'Год: 2027', 'Абай — поэт']).slice(0, 3);
    const tags = ['h3', 'p', 'p'], order = shuffle([0, 1, 2]);
    const html = order.map(i => `<${tags[i]} id="${ids[i]}">${texts[i]}</${tags[i]}>`).join('\n');
    const B = browser('index.html', order.map(i => `<${tags[i]}><span class="tg6" data-id="${ids[i]}">${texts[i]}</span></${tags[i]}>`).join(''));
    F.ask.textContent = 'Нажмите на элемент страницы, который изменит этот скрипт';
    F.scene.append(h('div', {class:'dw6'}, htCode(html + '\n<script>\n  ' + D.code(who) + '\n</script>'), B.el));
    const els = [...B.pg.querySelectorAll('.tg6')];
    els.forEach(x => {
      K.tt(x, x.dataset.id === who);
      x.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = x.dataset.id === who, t = els.find(y => y.dataset.id === who);
        x.classList.add(ok ? 'ok' : 'no'); if (!ok) K.shake(x);
        const tag = h('span', {class:'sjs'}, '⚙️ скрипт работает'); B.el.append(tag); K.appear(tag);
        await K.wait(500);
        if (D.fx === 'color') t.style.color = 'red';
        else if (D.fx === 'bg') t.style.background = 'yellow';
        else { t.textContent = ''; for (const ch of 'Новый текст'){ t.textContent += ch; await K.wait(55); } }
        K.pop(t, 1.12); if (!ok) t.classList.add('ok');
        await K.wait(300); tag.remove();
        F.note.innerHTML = `<code>getElementById("${who}")</code> находит элемент с <code>id="${who}"</code>. ${D.why}`;
        K.after(g, st, ok, 'Верно!', `Скрипт меняет элемент с id="${who}".`, done, 2500);
      });
    });
    g.say('Ищите в коде страницы элемент с тем же id, что в getElementById.');
  }
  /* ---------- вопросы о JavaScript ---------- */
  function lang(done){
    const Q = JSQ[st.jq.pop()], B = browser('index.html', '<h3>Моя страница</h3><p>Скоро здесь появится скрипт.</p>');
    F.ask.textContent = Q.q;
    F.scene.append(B.el);
    const box = choose(g, st, shuffle([Q.r, ...Q.w]), Q.r, async ok => {
      const tag = h('span', {class:'sjs'}, '<script> подключён ✓'); B.el.append(tag);
      await K.anim(tag, [{transform:'translateY(40px)', opacity:0}, {transform:'none', opacity:1}], {duration:400, easing:'cubic-bezier(.3,1.4,.6,1)'});
      const p = B.pg.querySelector('p'); p.textContent = ''; for (const ch of 'Сәлем! Страница ожила.'){ p.textContent += ch; await K.wait(40); }
      F.note.innerHTML = Q.why;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2300);
    }, o => /^</.test(o) ? `<code>${esc(o)}</code>` : esc(o));
    box.classList.add('k2');
    F.area.append(box);
    g.say('JavaScript живёт в браузере и подключается тегом &lt;script&gt;.');
  }
  g.start();
}});

/* ===================== 6-8 Медиаплеер: звук и видео ===================== */
K.css('kg-md-css', `
.kg-md .pl6{position:relative;width:100%;max-width:330px;aspect-ratio:16/9;margin:0 auto;border-radius:8px;overflow:hidden;background:#0f172a;color:#fff}
.kg-md .pl6 .scn{position:absolute;inset:0;background:linear-gradient(#38bdf8,#0ea5e9 55%,#16a34a 56%,#15803d)}
.kg-md .pl6 .scn i{position:absolute;width:26px;height:26px;border-radius:50%;background:#fde047;top:16%;left:10%}
.kg-md .pl6 .post{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(135deg,#7c3aed,#db2777);font:800 20px Arial,Helvetica,sans-serif;text-align:center;z-index:2}
.kg-md .pl6 .big{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(0,0,0,.55);display:grid;place-items:center;font-size:22px;z-index:3}
.kg-md .pl6 .ctr{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:center;gap:8px;padding:6px 9px;background:linear-gradient(transparent,rgba(0,0,0,.75));font-size:14px}
.kg-md .pl6 .prg{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.35);overflow:hidden}
.kg-md .pl6 .prg i{display:block;height:100%;width:0;background:#ef4444}
.kg-md .pl6 .vol{position:absolute;right:10px;top:8px;z-index:3;font-size:20px}
.kg-md .pl6 .lp{position:absolute;left:10px;top:8px;z-index:3;font:800 18px Arial,Helvetica,sans-serif}
.kg-md .pl6 .tagp{position:absolute;left:10px;top:8px;z-index:3;padding:2px 7px;border-radius:6px;background:#ef4444;font:700 12px Arial,Helvetica,sans-serif}
.kg-md .aud{display:flex;align-items:center;gap:10px;max-width:330px;margin:0 auto;padding:8px 12px;border-radius:24px;background:#f1f5f9;color:#111;font:14px Arial,Helvetica,sans-serif}
.kg-md .eqz{display:flex;align-items:flex-end;gap:3px;height:26px}
.kg-md .eqz i{width:5px;background:#7c3aed;border-radius:2px;height:20%}
.kg-md .yt{display:grid;place-items:center;max-width:330px;aspect-ratio:16/9;margin:0 auto;border-radius:10px;background:#111}
.kg-md .yt b{width:64px;height:44px;border-radius:12px;background:#ef4444;display:grid;place-items:center;color:#fff;font-size:20px}
.kg-md .files{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
.kg-md .fch{padding:8px 12px;border-radius:10px;background:#e0e7ff;color:#312e81;font:700 14px "JetBrains Mono",ui-monospace,monospace}
.kg-md .fch.ok{background:#bbf7d0;color:#14532d}
.kg-md .emp{color:#64748b;font:600 14px Arial,Helvetica,sans-serif}
.kg-md .pl6 .emp{position:absolute;inset:0 0 30px;display:grid;place-items:center;padding:0 10px;color:#cbd5e1;text-align:center;z-index:2}
.kg-md .emp.bad6{color:#dc2626;font-weight:700}
.kg-md .pl6 .emp.bad6{color:#fca5a5}
.kg-md .pdf{width:110px;height:140px;margin:0 auto;border-radius:6px;background:#fff;border:1px solid #d1d5db;position:relative;box-shadow:0 4px 10px rgba(0,0,0,.12)}
.kg-md .pdf b{position:absolute;left:8px;top:8px;padding:2px 6px;border-radius:4px;background:#dc2626;color:#fff;font:800 12px Arial,Helvetica,sans-serif}
.kg-md .pdf i{position:absolute;left:10px;right:10px;height:5px;border-radius:3px;background:#e5e7eb}
`);
const MATTR = [
  {a:'controls', why:'<code>controls</code> показывает панель управления: кнопку воспроизведения, полосу прогресса, громкость.'},
  {a:'poster', why:'<code>poster</code> — картинка-обложка, которая видна, пока видео не запустили.'},
  {a:'loop', why:'<code>loop</code> — повторять видео заново, когда оно закончилось.'},
  {a:'muted', why:'<code>muted</code> — видео без звука.'},
  {a:'autoplay', why:'<code>autoplay</code> — видео начинает играть само, сразу после загрузки страницы.'},
];
const MTAG = [
  {need:'вставить на страницу видео с YouTube', r:'<iframe>', why:'<code>&lt;iframe&gt;</code> встраивает другую страницу, например плеер YouTube или карту.'},
  {need:'вставить песню с панелью управления', r:'<audio>', why:'<code>&lt;audio controls&gt;</code> — звук с панелью управления.'},
  {need:'вставить свой видеоролик lesson.mp4', r:'<video>', why:'<code>&lt;video src="lesson.mp4"&gt;</code> — видео прямо на странице.'},
  {need:'указать несколько форматов одного видео, чтобы браузер выбрал подходящий', r:'<source>', why:'Несколько <code>&lt;source&gt;</code> внутри video: браузер берёт первый формат, который понимает.'},
  {need:'вставить PDF-документ старым способом', r:'<embed>', why:'<code>&lt;embed&gt;</code> и <code>&lt;object&gt;</code> — старые способы вставки PDF и мультимедиа.'},
];
const MFMT = {audio:[['song.mp3', 'anthem.wav', 'music.ogg'], ['film.mp4', 'photo.jpg', 'page.html', 'logo.png', 'clip.webm']], video:[['lesson.mp4', 'clip.webm'], ['song.mp3', 'photo.jpg', 'text.docx', 'logo.png', 'anthem.wav']]};

ENT.game('media', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-md', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.aq = shuffle(MATTR.map((_, i) => i)); st.tq = shuffle(MTAG.map((_, i) => i)); st.fq = shuffle(['audio', 'video', K.pick(['audio', 'video'])]);
    const plan = ['attr', 'tag', 'format', 'attr', 'tag', 'attr', 'format', 'tag'];
    K.seq(g, plan, (kind, next) => { st.busy = false; st.loop = null; F.clear(); ({attr, tag, format})[kind](next); },
      () => g.finish({say:'<code>&lt;video&gt;</code> и <code>&lt;audio&gt;</code>: controls — панель, autoplay — сам запускается, loop — повтор, muted — без звука, poster — обложка. YouTube встраивают через <code>&lt;iframe&gt;</code>.'}));
  }
  function player(){
    const scn = h('div', {class:'scn'}, h('i')), prg = h('span', {class:'prg'}, h('i')), ctr = h('div', {class:'ctr'}, h('span', {}, '▶'), prg, h('span', {}, '🔊'), h('span', {}, '⛶'));
    return {el:h('div', {class:'pl6'}, scn), scn, prg:prg.firstChild, ctr};
  }
  async function run(P, ms, stop){ const t0 = performance.now(); while (performance.now() - t0 < ms){ if (stop && !stop.on) return; P.prg.style.width = ((performance.now() - t0) / ms * 100) + '%'; P.scn.firstChild.style.transform = `translateX(${(performance.now() - t0) / ms * 220}px)`; await K.wait(40); } }
  /* ---------- какой атрибут видео ---------- */
  function attr(done){
    const A = MATTR[st.aq.pop()], B = browser('lesson.html', ''), P = player();
    B.pg.append(P.el);
    F.ask.textContent = 'Какой атрибут тега <video> включили?';
    F.scene.append(B.el);
    const loop = st.loop = {on:true};
    (async () => {
      while (loop.on && g.alive()){
        if (A.a === 'controls'){ P.el.append(P.ctr); K.anim(P.ctr, [{transform:'translateY(100%)'}, {transform:'none'}], {duration:400}); await run(P, 1600, loop); await K.wait(400); P.ctr.remove(); P.prg.style.width = '0'; await K.wait(700); }
        else if (A.a === 'poster'){ const po = h('div', {class:'post'}, 'Урок 1: HTML'), bg = h('div', {class:'big'}, '▶'); P.el.append(po, bg); await K.wait(1300); if (!loop.on) break; po.remove(); bg.remove(); await run(P, 1300, loop); await K.wait(300); }
        else if (A.a === 'loop'){ const lp = h('span', {class:'lp'}, '↻'); P.el.append(P.ctr, lp); await run(P, 1300, loop); K.pop(lp, 1.6); await K.wait(250); lp.remove(); P.ctr.remove(); }
        else if (A.a === 'muted'){ const v = h('span', {class:'vol'}, '🔊'); P.el.append(v); await K.wait(900); v.textContent = '🔇'; K.pop(v, 1.5); await run(P, 1300, loop); v.remove(); await K.wait(300); }
        else { const t = h('span', {class:'tagp'}, 'играет сразу'); B.url.classList.add('load'); for (let p = 0; p <= 100; p += 20){ B.url.style.setProperty('--p', p + '%'); await K.wait(60); } B.url.classList.remove('load'); P.el.append(t); await run(P, 1400, loop); t.remove(); P.prg.style.width = '0'; await K.wait(500); }
      }
    })();
    const box = choose(g, st, shuffle([A.a, ...K.sample(MATTR.filter(x => x !== A).map(x => x.a), 3)]), A.a, async ok => {
      loop.on = false; await K.wait(300);
      F.area.append(htCode(`<video src="lesson.mp4" width="320" ${A.a === 'poster' ? 'poster="cover.jpg"' : A.a}>`));
      F.note.innerHTML = A.why;
      K.after(g, st, ok, 'Верно!', `Это ${A.a}.`, done, 2400);
    }, o => `<code>${o}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Посмотрите на плеер: появилась панель, обложка, повтор, выключенный звук или видео запускается само?');
  }
  /* ---------- какой тег нужен ---------- */
  function tag(done){
    const T = MTAG[st.tq.pop()], B = browser('media.html', '');
    F.ask.innerHTML = `Какой тег нужен, чтобы <b>${T.need}</b>?`;
    const box = choose(g, st, shuffle([T.r, ...K.sample(MTAG.filter(x => x !== T).map(x => x.r), 3)]), T.r, async ok => {
      F.scene.append(B.el); K.appear(B.el);
      if (T.r === '<iframe>'){ const y = h('div', {class:'yt'}, h('b', {}, '▶')); B.pg.append(y); K.appear(y); await K.wait(300); K.pop(y.firstChild, 1.3); }
      else if (T.r === '<audio>'){ const bars = [0, 1, 2, 3, 4, 5].map(() => h('i')), a = h('div', {class:'aud'}, h('span', {}, '▶'), h('span', {class:'eqz'}, ...bars), h('span', {}, 'anthem.mp3'), h('span', {}, '🔊')); B.pg.append(a); K.appear(a);
        for (let k = 0; k < 8; k++){ bars.forEach(b => { b.style.height = (20 + Math.random() * 80) + '%'; }); await K.wait(130); } }
      else if (T.r === '<video>'){ const P = player(); P.el.append(P.ctr); B.pg.append(P.el); K.appear(P.el); await run(P, 1200); }
      else if (T.r === '<source>'){ const f1 = h('span', {class:'fch'}, 'film.webm'), f2 = h('span', {class:'fch'}, 'film.mp4'); B.pg.append(h('div', {class:'files'}, f1, f2)); K.appear(f1); K.appear(f2, 120); await K.wait(500); f2.classList.add('ok'); f2.textContent += ' ✓'; K.pop(f2, 1.2); }
      else { const d = h('div', {class:'pdf'}, h('b', {}, 'PDF'), ...[40, 54, 68, 82, 96].map(y => h('i', {style:`top:${y}px`}))); B.pg.append(d); K.appear(d); }
      F.note.innerHTML = T.why;
      K.after(g, st, ok, 'Верно!', `Нужен ${esc(T.r)}.`, done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('audio — звук, video — видео, iframe — чужая страница внутри своей, source — вариант файла, embed — старый способ.');
  }
  /* ---------- какой файл подойдёт ---------- */
  function format(done){
    const kind = st.fq.pop(), [good, bad] = MFMT[kind], right = K.pick(good), wrong = K.sample(bad, 3);
    F.ask.innerHTML = `Какой файл можно вставить в тег <code>&lt;${kind}&gt;</code>?`;
    const B = browser('media.html', '');
    let P = null, bars = null, target;
    const fn = h('span', {class:'emp'}, 'файл не выбран');
    if (kind === 'audio'){ bars = [0, 1, 2, 3, 4, 5].map(() => h('i')); target = h('div', {class:'aud'}, h('span', {}, '▶'), h('span', {class:'eqz'}, ...bars), fn); }
    else { P = player(); P.scn.style.opacity = '0'; P.el.append(P.ctr, fn); target = P.el; }
    B.pg.append(target); F.scene.append(B.el);
    const list = shuffle([right, ...wrong]);
    const box = choose(g, st, list, right, async (ok, btn) => {
      const put = async (b, file) => { await K.fly(b, target, g.root, {scale:.45, duration:520}); K.pop(target, 1.04); fn.classList.remove('bad6'); fn.textContent = file; };
      if (!ok){
        const file = btn.textContent.trim();
        await put(btn, file); fn.classList.add('bad6'); fn.textContent = `✕ ${file} не подходит`; K.shake(target);
        await K.wait(1000); await put(box.children[list.indexOf(right)], right);
      } else await put(btn, right);
      if (kind === 'audio'){ for (let k = 0; k < 8; k++){ bars.forEach(b => { b.style.height = (20 + Math.random() * 80) + '%'; }); await K.wait(130); } }
      else { await K.wait(250); fn.remove(); await K.anim(P.scn, [{opacity:0}, {opacity:1}], {duration:300}); P.scn.style.opacity = ''; await run(P, 1200); }
      F.note.innerHTML = kind === 'audio' ? 'Звуковые форматы: <b>MP3, WAV, OGG</b>. MP4 и WebM — это видео.' : 'Видеоформаты: <b>MP4, WebM, OGG</b>. MP3 и WAV — это звук.';
      K.after(g, st, ok, 'Верно!', `Подходит ${right}.`, done, 2300);
    }, o => `<code>${o}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Звук: mp3, wav, ogg. Видео: mp4, webm. Выберите файл — он «загрузится» в плеер.');
  }
  g.start();
}});

/* ===================== 6-9 Конструктор анкеты: формы ===================== */
K.css('kg-fm-css', `
.kg-fm .pg{font-size:14.5px}
.kg-fm .pg .fr{display:flex;align-items:center;gap:8px;margin:0 0 9px;flex-wrap:wrap}
.kg-fm .pg .sl{position:relative;display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:8px;outline:2px dashed transparent;outline-offset:1px;cursor:pointer;transition:outline-color .2s,background .2s}
.kg-fm .pg .sl>*{pointer-events:none}
@media (hover:hover){ .kg-fm .pg .sl:hover{outline-color:#38bdf8} }
.kg-fm .pg .sl.ok{outline-color:#16a34a;background:#dcfce7} .kg-fm .pg .sl.no{outline-color:#dc2626;background:#fee2e2}
.kg-fm .pg input,.kg-fm .pg select,.kg-fm .pg textarea,.kg-fm .pg button{font:14px Arial,Helvetica,sans-serif}
.kg-fm .pg textarea{resize:none}
.kg-fm .srv{position:absolute;right:12px;bottom:12px;font-size:30px;z-index:3}
.kg-fm .env{position:absolute;left:0;top:0;font-size:26px;z-index:4;pointer-events:none}
.kg-fm .url .pw{background:#fecaca;color:#991b1b;border-radius:4px;padding:0 2px}
.kg-fm .dw6{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-start}
.kg-fm .dw6 pre.hx6{flex:1 1 280px;margin:0}
.kg-fm .dw6 .brw{flex:1 1 240px;margin:0}
`);
const FEL = [
  {k:'text', tag:'<input type="text">', html:'<input type="text" value="Аружан" size="12">', lab:'Имя:', need:'ввести имя в одну строку'},
  {k:'password', tag:'<input type="password">', html:'<input type="password" value="secret12" size="12">', lab:'Пароль:', need:'ввести пароль так, чтобы символы были скрыты'},
  {k:'radio', tag:'<input type="radio">', html:'<input type="radio" name="kq" checked> М <input type="radio" name="kq"> Ж', lab:'Пол:', need:'выбрать ровно один вариант из нескольких'},
  {k:'checkbox', tag:'<input type="checkbox">', html:'<input type="checkbox" checked> спорт <input type="checkbox"> музыка', lab:'Хобби:', need:'отметить сразу несколько увлечений'},
  {k:'select', tag:'<select>', html:'<select><option>Алматы</option><option>Астана</option></select>', lab:'Город:', need:'выбрать город из раскрывающегося списка'},
  {k:'textarea', tag:'<textarea>', html:'<textarea rows="2" cols="18">Мне понравилось…</textarea>', lab:'Отзыв:', need:'написать длинный отзыв в несколько строк'},
  {k:'submit', tag:'<input type="submit">', html:'<input type="button" value="Отправить">', lab:'', need:'сделать кнопку, которая отправляет данные формы'},
  {k:'reset', tag:'<input type="reset">', html:'<input type="button" value="Очистить">', lab:'', need:'сделать кнопку, которая очищает все поля формы'},
];
const METHQ = [
  {q:'Форма отправлена с <code>method="get"</code>. Где будут видны введённые данные?', r:'в адресной строке браузера', w:['нигде: они скрыты внутри запроса', 'в новой вкладке', 'в файле на компьютере'], m:'get', why:'При GET данные приписываются к адресу: <code>reg.php?name=…&amp;pass=…</code> — их видно (и пароль тоже!).'},
  {q:'Какой метод выбрать для формы входа с паролем?', r:'method="post"', w:['method="get"', 'method="send"', 'method="mail"'], m:'post', why:'POST передаёт данные внутри запроса, они не видны в адресной строке. Для паролей — только POST.'},
  {q:'Что указывают в атрибуте <code>action</code> тега <code>&lt;form&gt;</code>?', r:'адрес программы, которая обработает данные', w:['способ отправки: GET или POST', 'имя поля ввода', 'текст на кнопке'], m:'post', why:'<code>action="reg.php"</code> — куда отправить данные, <code>method</code> — как отправить.'},
];

ENT.game('forms', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-fm', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.fq = shuffle(FEL.filter(x => x.k !== 'text').map(x => x.k)); st.nq = shuffle(FEL.filter(x => x.k !== 'text').map(x => x.k)); st.mq = shuffle(METHQ.map((_, i) => i));
    const plan = ['find', 'need', 'method', 'find', 'radio', 'need', 'find', 'method'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({find, need, method, radio})[kind](next); },
      () => g.finish({say:'radio — один вариант из группы (одинаковый name), checkbox — сколько угодно, password прячет символы, textarea — много строк, select — список. GET показывает данные в адресе, POST — нет.'}));
  }
  function form(list){
    const f = h('form', {onsubmit:e => e.preventDefault()}), slots = {};
    for (const E of list){
      const sl = h('span', {class:'sl', html:E.html}); slots[E.k] = sl;
      f.append(h('div', {class:'fr'}, E.lab ? h('span', {}, E.lab) : null, sl));
    }
    return {f, slots};
  }
  async function demo(B, E, sl){
    const ctl = sl.querySelector('input,select,textarea');
    if (E.k === 'password'){ ctl.value = ''; for (const ch of 'kz2027'){ ctl.value += ch; await K.wait(110); } }
    else if (E.k === 'text'){ ctl.value = ''; for (const ch of 'Аружан'){ ctl.value += ch; await K.wait(90); } }
    else if (E.k === 'radio'){ const r = sl.querySelectorAll('input'); r[1].checked = true; K.pop(r[1], 1.5); await K.wait(450); r[0].checked = true; K.pop(r[0], 1.5); await K.wait(300); }
    else if (E.k === 'checkbox'){ const r = sl.querySelectorAll('input'); r[1].checked = true; K.pop(r[1], 1.5); await K.wait(450); }
    else if (E.k === 'select'){ const s = sl.querySelector('select'); s.selectedIndex = 1; K.pop(s, 1.15); await K.wait(400); }
    else if (E.k === 'textarea'){ ctl.value = ''; for (const ch of 'Урок был\nочень интересный!'){ ctl.value += ch; await K.wait(45); } }
    else if (E.k === 'reset'){ B.pg.querySelectorAll('input[type=text],input[type=password],textarea').forEach(x => { x.value = ''; }); B.pg.querySelectorAll('input[type=checkbox]').forEach(x => { x.checked = false; }); K.pop(sl, 1.2); await K.wait(400); }
    else { const env = h('span', {class:'env'}, '✉️'), a = B.el.getBoundingClientRect(), r = sl.getBoundingClientRect(); env.style.transform = `translate(${r.left - a.left}px, ${r.top - a.top}px)`; B.el.append(env);
      await K.anim(env, [{transform:env.style.transform}, {transform:`translate(${a.width - 60}px, -10px) scale(.6)`, opacity:.2}], {duration:700, easing:'ease-in', fill:'forwards'}); env.remove(); }
  }
  /* ---------- найдите элемент формы ---------- */
  function find(done){
    const k = st.fq.pop(), E = FEL.find(x => x.k === k), B = browser('anketa.html', ''), {f, slots} = form(FEL);
    B.pg.append(f);
    F.ask.innerHTML = `Нажмите на элемент, который создаёт <code>${esc(E.tag)}</code>`;
    F.scene.append(B.el);
    Object.entries(slots).forEach(([kk, sl]) => {
      K.tt(sl, kk === k);
      sl.addEventListener('click', async () => {
        if (st.busy) return; st.busy = true; g.clock();
        const ok = kk === k;
        sl.classList.add(ok ? 'ok' : 'no'); if (!ok){ K.shake(sl); slots[k].classList.add('ok'); }
        await demo(B, E, slots[k]);
        F.area.append(htCode(E.tag));
        F.note.innerHTML = `<code>${esc(E.tag)}</code> — ${E.need.replace(/^сделать /, '')}.`;
        K.after(g, st, ok, 'Верно!', 'Нужный элемент подсвечен зелёным.', done, 2500);
      });
    });
    g.say('Вспомните, как выглядит каждый элемент: кружок, квадратик-флажок, поле с точками, список со стрелкой…');
  }
  /* ---------- что нужно для задачи ---------- */
  function need(done){
    const k = st.nq.pop(), E = FEL.find(x => x.k === k), B = browser('anketa.html', '');
    F.ask.innerHTML = `Нужно <b>${E.need}</b>. Какой элемент формы подойдёт?`;
    const others = K.sample(FEL.filter(x => x !== E), 3);
    const box = choose(g, st, shuffle([E, ...others].map(x => x.tag)), E.tag, async ok => {
      const {f, slots} = form(E.k === 'reset' ? FEL.filter(x => ['text', 'checkbox', 'reset'].includes(x.k)) : [E]);
      B.pg.append(f); F.scene.append(B.el); K.appear(B.el); await K.wait(300);
      await demo(B, E, slots[E.k]);
      F.note.innerHTML = `<code>${esc(E.tag)}</code> — ${E.need.replace(/^сделать /, '')}.`;
      K.after(g, st, ok, 'Верно!', `Подходит ${esc(E.tag)}.`, done, 2400);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('k2', 'mono');
    F.area.append(box);
    g.say('radio — один из группы, checkbox — несколько, password — скрытые символы, textarea — много строк.');
  }
  /* ---------- GET или POST ---------- */
  function method(done){
    const Q = METHQ[st.mq.pop()], B = browser('reg.html', '');
    const {f} = form(FEL.filter(x => ['text', 'password', 'submit'].includes(x.k)));
    B.pg.append(f);
    F.ask.innerHTML = Q.q;
    F.scene.append(htCode(`<form action="reg.php" method="${Q.m}">`), B.el);
    const box = choose(g, st, shuffle([Q.r, ...Q.w]), Q.r, async ok => {
      const btn = B.pg.querySelector('input[type=button]'), c = cursorIn(B);
      await moveTo(B, c, btn); await clickAt(B, c); c.remove();
      if (Q.m === 'get'){
        B.url.innerHTML = 'reg.php?name=Аружан&amp;pass=<span class="pw">secret12</span>'; B.url.classList.add('load');
        for (let p = 0; p <= 100; p += 20){ B.url.style.setProperty('--p', p + '%'); await K.wait(60); }
        B.url.classList.remove('load'); K.pop(B.url, 1.08);
      } else {
        const srv = h('span', {class:'srv'}, '🖥️'), env = h('span', {class:'env'}, '✉️🔒'), a = B.el.getBoundingClientRect(), r = btn.getBoundingClientRect();
        B.el.append(srv); env.style.transform = `translate(${r.left - a.left}px, ${r.top - a.top}px)`; B.el.append(env);
        await K.anim(env, [{transform:env.style.transform}, {transform:`translate(${a.width - 80}px, ${a.height - 70}px) scale(.7)`}], {duration:800, easing:'ease-in-out', fill:'forwards'});
        env.remove(); K.pop(srv, 1.3); B.url.textContent = 'reg.php';
      }
      F.note.innerHTML = Q.why;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2600);
    });
    box.classList.add('k2');
    F.area.append(box);
    g.say('GET — данные в адресной строке, POST — внутри запроса, незаметно.');
  }
  /* ---------- сколько можно отметить ---------- */
  function radio(done){
    const kind = K.pick(['same', 'two', 'check']), opts3 = ['Python', 'HTML', 'SQL'];
    const names = kind === 'same' ? ['lang', 'lang', 'lang'] : kind === 'two' ? ['a', 'a', 'b'] : ['x', 'y', 'z'];
    const type = kind === 'check' ? 'checkbox' : 'radio';
    const code = opts3.map((o, i) => `<input type="${type}" name="${names[i]}"> ${o}`).join('\n');
    const right = kind === 'same' ? 1 : kind === 'two' ? 2 : 3;
    F.ask.textContent = 'Сколько вариантов можно отметить одновременно?';
    const B = browser('anketa.html', '');
    F.scene.append(htCode(code));
    const box = choose(g, st, fill4(right, [1, 2, 3, 0]), String(right), async ok => {
      const pref = 'kr' + K.rint(100, 999);
      B.pg.innerHTML = opts3.map((o, i) => `<label style="margin-right:12px"><input type="${type}" name="${pref + names[i]}"> ${o}</label>`).join('');
      F.scene.append(B.el); K.appear(B.el);
      const ins = [...B.pg.querySelectorAll('input')], c = cursorIn(B);
      for (const x of ins){ await moveTo(B, c, x, 450); await clickAt(B, c); x.checked = true; K.pop(x, 1.5); await K.wait(250); }
      await K.wait(200); c.remove();
      F.note.innerHTML = kind === 'same' ? 'У всех переключателей одинаковый <code>name</code> — это одна группа, отмечен может быть только <b>один</b>.' : kind === 'two' ? 'Две группы переключателей (name="a" и name="b") — в каждой по одному, всего <b>2</b>.' : 'Флажки checkbox независимы — можно отметить <b>все три</b>.';
      K.after(g, st, ok, 'Верно!', `Можно отметить ${right}.`, done, 2600);
    });
    F.area.append(box);
    g.say('Переключатели radio с одинаковым name — одна группа: выбор одного снимает другой.');
  }
  g.start();
}});

/* ===================== 6-6 Стилист CSS: селекторы, свойства, каскад ===================== */
K.css('kg-cs-css', `
.kg-cs .pg h1{font-size:22px;margin:0 0 6px;line-height:1.25}
.kg-cs .pg h2{font-size:18px;margin:0 0 6px;line-height:1.25}
.kg-cs .pg p,.kg-cs .pg div{margin:0 0 6px}
.kg-cs .pg h1,.kg-cs .pg h2,.kg-cs .pg p,.kg-cs .pg div,.kg-cs .pg a{border-radius:4px;outline:2px dashed transparent;outline-offset:2px;transition:color .5s,background-color .5s,outline-color .2s,box-shadow .3s,padding .5s}
.kg-cs .pg [data-t]{cursor:pointer}
@media (hover:hover){ .kg-cs .pg [data-t]:hover{outline-color:#c4b5fd} }
.kg-cs .pg .sel{outline:2px solid #7c3aed;background-color:rgba(124,58,237,.1)}
.kg-cs .pg .miss{outline:2px dashed #16a34a}
.kg-cs .pg .wrong{outline:2px solid #dc2626}
.kg-cs .pg .glow{box-shadow:0 0 0 3px #facc15,0 0 12px 3px rgba(250,204,21,.65)}
.kg-cs .brush{position:absolute;left:0;top:0;z-index:6;font-size:24px;line-height:1;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}
.kg-cs .vs{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:600px;margin:0 auto 10px}
.kg-cs .vs .lb{font-size:13px;font-weight:700;color:var(--mut);text-align:center;margin-bottom:4px}
.kg-cs .vs .pg{min-height:96px;display:flex;align-items:center;border-radius:12px;border:1px solid #d1d5db;position:relative}
.kg-cs .vs .pg.goal{box-shadow:0 0 0 3px #facc15}
.kg-cs .smp{width:100%;margin:0;font-size:18px;transition:color .6s,background-color .6s,font-size .6s,padding .6s,margin .6s}
.kg-cs .gh6{position:absolute;inset:0;display:grid;place-items:center;color:#9ca3af;font:italic 14px Arial,Helvetica,sans-serif}
.kg-cs .ptag{display:block;width:max-content;max-width:100%;margin:-4px auto 10px;padding:4px 10px;border-radius:8px;font-size:13.5px;font-weight:700}
.kg-cs .ptag.iv{background:var(--badbg);color:var(--bad)}
.kg-cs .ptag.wv{background:var(--warnbg);color:var(--warn)}
.kg-cs .cssf{max-width:560px;margin:0 auto 8px}
.kg-cs .cssf .fnm{font-size:13px;font-weight:700;color:var(--mut);margin:0 0 3px 4px}
.kg-cs .cssf pre.hx6{margin-bottom:0}
.kg-cs .cans{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;min-height:36px;margin:10px auto 8px}
.kg-cs .can{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:var(--card);border:2px solid var(--c);color:var(--ink);font:700 13px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap}
.kg-cs .can::before{content:"";width:12px;height:12px;border-radius:50%;background:var(--c)}
.kg-cs .can.off{opacity:.35}
.kg-cs .can b{font-size:12px;color:var(--mut)}
.kg-cs .pg .cp{font-size:24px;font-weight:700;margin:6px 0;color:#111;transition:color .45s,opacity .3s}
.kg-cs .pg .cp.hid{opacity:.25}
.kg-cs .pg.styled h2{color:#7c3aed}
.kg-cs .pg.styled p{background-color:#fef3c7;padding:4px 8px;border-radius:6px}
.kg-cs .pg .inl{color:#dc2626}
@container (max-width:520px){ .kg-cs .smp{font-size:16px} .kg-cs .vs{gap:8px} .kg-cs .vs .pg{min-height:84px;padding:10px} }
`);
const PAGES6 = [
  {html:'<h1>Устройства ПК</h1><h2 class="computer">Процессор</h2><p><a href="#">Ссылка</a> на страницу о памяти компьютера</p><p class="computer">Память хранит данные и программы</p><div id="main">Главный блок страницы</div><h2>Монитор</h2>',
    sels:['h2', '.computer', 'h2.computer', 'p.computer', '#main', 'p a', 'p', 'h1']},
  {html:'<h1 id="top">Школа №1</h1><p class="info">Расписание звонков на неделю</p><p><a href="#">Уроки</a> и домашние задания для всех классов</p><h2 class="info">Кружки</h2><div><a href="#">Контакты</a> и адрес школы внизу страницы</div>',
    sels:['.info', 'p.info', '#top', 'p a', 'div a', 'a', 'p', 'h2']},
];
const PAINT6 = [['color', 'red'], ['color', 'blue'], ['background-color', 'yellow'], ['color', 'green'], ['background-color', 'lightgreen']];
const DECL = [
  {r:'color: red', w:['font-color: red', 'text-color: red', 'color = red'], why:'<code>color</code> — цвет текста.'},
  {r:'background-color: yellow', w:['bgcolor: yellow', 'color: yellow', 'background-colour: yellow'], why:'<code>background-color</code> — цвет фона, а <code>color</code> — цвет самого текста.'},
  {r:'text-align: center', w:['align: center', 'text-align: middle', 'font-align: center'], why:'<code>text-align</code> — выравнивание текста: left, center, right, justify.'},
  {r:'font-size: 28px', w:['text-size: 28px', 'font-height: 28px', 'size: 28px'], why:'<code>font-size</code> — размер шрифта, px — пиксели.'},
  {r:'font-weight: bold', w:['font-style: bold', 'text-weight: bold', 'weight: bold'], why:'<code>font-weight: bold</code> — жирный. А <code>font-style</code> отвечает за курсив.'},
  {r:'font-style: italic', w:['font-weight: italic', 'text-style: italic', 'font-italic: yes'], why:'<code>font-style: italic</code> — курсив.'},
  {r:'text-decoration: underline', w:['text-underline: yes', 'font-decoration: underline', 'underline: true'], why:'<code>text-decoration: underline</code> — подчёркнутый текст.'},
  {r:'text-decoration: line-through', w:['text-decoration: strike', 'font-style: line-through', 'strike: yes'], why:'<code>text-decoration: line-through</code> — зачёркнутый текст.'},
  {r:'border: 3px solid black', w:['frame: 3px solid black', 'border-line: 3px', 'border = 3px solid'], why:'<code>border</code> — рамка: толщина, вид линии (solid — сплошная) и цвет.'},
  {r:'display: none', w:['display: hidden', 'visible: no', 'show: none'], why:'<code>display: none</code> — элемент скрыт и не занимает места.'},
  {r:'padding: 16px', w:['margin: 16px', 'spacing: 16px', 'inner: 16px'], base:'background-color:#fde68a', why:'<code>padding</code> — внутренний отступ (фон растёт), <code>margin</code> — внешний.'},
];
const CPAL = [['red', 'красный'], ['blue', 'синий'], ['green', 'зелёный'], ['orange', 'оранжевый'], ['purple', 'фиолетовый']];
const CASC = [['ext', 'int', 'inl'], ['ext', 'int'], ['int', 'ext'], ['int', 'inl'], ['ext', 'inl'], ['int', 'ext', 'inl']];
const LINKQ = [
  {q:'Как подключить к странице внешний файл стилей style.css?', r:'<link rel="stylesheet" href="style.css">', w:['<style src="style.css">', '<css href="style.css">', '<script src="style.css">'], how:'ext',
    why:'Внешний файл подключают в <code>&lt;head&gt;</code> тегом <code>&lt;link rel="stylesheet" href="style.css"&gt;</code>. Один файл оформляет сразу много страниц.'},
  {q:'Где пишут внутренний (глобальный) стиль страницы?', r:'в теге <style> внутри <head>', w:['в атрибуте style у тега', 'в отдельном файле .css', 'в теге <script>'], how:'int',
    why:'Внутренний стиль — тег <code>&lt;style&gt;</code> в <code>&lt;head&gt;</code>: он действует на всю страницу.'},
  {q:'Какой это способ подключения CSS: `<p style="color: red">`?', r:'встроенный (inline)', w:['внутренний (глобальный)', 'внешний (связанный)', 'это не CSS, а JavaScript'], how:'inl',
    why:'Атрибут <code>style</code> у тега — встроенный стиль: он действует только на этот элемент.'},
  {q:'Как записать комментарий в CSS?', r:'/* комментарий */', w:['<!-- комментарий -->', '// комментарий', '# комментарий'], how:'cm',
    why:'Комментарий CSS: <code>/* … */</code>, браузер его пропускает. <code>&lt;!-- --&gt;</code> — комментарий HTML.'},
  {q:'Что такое CSS?', r:'каскадные таблицы стилей', w:['язык разметки страниц', 'язык программирования сервера', 'формат картинок'], how:'def',
    why:'CSS — Cascading Style Sheets, каскадные таблицы стилей. HTML отвечает за структуру страницы, CSS — за её внешний вид.'},
];
function cssCode(src){
  const pre = h('pre', {class:'code hx6'});
  pre.innerHTML = src.split('\n').map(ln => `<span class="ln">${ENT.highlight(ln, 'css') || ' '}</span>`).join('');
  return pre;
}
async function typeLn(pre, i, text, lang = 'css'){
  const ln = pre.children[i]; ln.classList.add('cur');
  for (let k = 1; k <= text.length; k++){ ln.innerHTML = ENT.highlight(text.slice(0, k), lang) || ' '; if (k % 2 === 0 || k === text.length) await K.wait(26); }
}
/* «код с обратными кавычками» → текст с <code> */
const bt = s => s.split('`').map((x, i) => i % 2 ? `<code>${esc(x)}</code>` : esc(x)).join('');
/* применить объявление «свойство: значение», если браузер его понимает */
function applyDecl(el, d){
  const i = d.indexOf(':');
  if (i < 0) return false;
  const p = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
  if (!/^[a-z-]+$/.test(p) || !CSS.supports(p, v)) return false;
  el.style.setProperty(p, v);
  return true;
}
function selWhy(s){
  if (s.includes(' ')){ const [a, b] = s.split(' '); return `<code>${s}</code> — элементы &lt;${b}&gt; внутри &lt;${a}&gt; (пробел значит «внутри»).`; }
  if (s[0] === '#') return `<code>${s}</code> — идентификатор: элемент с id="${s.slice(1)}" (такой id на странице один).`;
  if (s[0] === '.') return `<code>${s}</code> — класс: все элементы с class="${s.slice(1)}", любого тега.`;
  if (s.includes('.')){ const [t, c] = s.split('.'); return `<code>${s}</code> — только теги &lt;${t}&gt; с class="${c}".`; }
  return `<code>${s}</code> — селектор тега: все элементы &lt;${s}&gt;.`;
}
async function brushTo(B, br, el, dur = 420){
  const a = B.el.getBoundingClientRect(), r = el.getBoundingClientRect();
  const to = `translate(${r.left - a.left + Math.min(r.width, 150) - 12}px, ${r.top - a.top - 16}px)`;
  await K.anim(br, [{transform:getComputedStyle(br).transform}, {transform:to}], {duration:dur, easing:'cubic-bezier(.4,0,.2,1)'});
  br.style.transform = to;
}

/* страница для селекторов: мини-браузер, её код и строка кода для каждого элемента */
function pageOf(T){
  const B = browser('index.html', T.html), tops = [...B.pg.children];
  const pre = htCode(tops.map(e => e.outerHTML).join('\n'));
  B.pg.addEventListener('click', ev => { if (ev.target.closest('a')) ev.preventDefault(); });
  const all = [...B.pg.querySelectorAll('*')];
  const sync = cls => tops.forEach((t, i) => pre.children[i].classList.toggle('cur', t.classList.contains(cls) || !!t.querySelector('.' + cls)));
  /* что выберет селектор внутри самой страницы (как будто она — body) */
  const pick = q => { try { const m = [...B.pg.querySelectorAll(':scope ' + q)]; return all.filter(e => m.includes(e)); } catch (err){ return null; } };
  return {B, pre, all, sync, pick};
}
ENT.game('css', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-cs', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    st.used = new Set(); st.dq = shuffle(DECL.map((_, i) => i)); st.cq = shuffle(CASC.map((_, i) => i)); st.lq = shuffle(LINKQ.map((_, i) => i));
    const plan = ['spot', 'decl', 'cascade', 'sel', 'decl', 'spot', 'link', 'cascade'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({spot, decl, cascade, sel, link})[kind](next); },
      () => g.finish({say:'Правило CSS: <code>селектор { свойство: значение; }</code>. Тег — <code>h2</code>, класс — <code>.name</code>, id — <code>#name</code>, пробел — «внутри». Встроенный стиль сильнее внутреннего и внешнего, а из равных побеждает последний.'}));
  }
  /* страница и селектор, которого ещё не было в этом раунде */
  function pickPage(){
    for (let i = 0; i < 40; i++){
      const T = K.pick(PAGES6), s = K.pick(T.sels);
      if (!st.used.has(s)){ st.used.add(s); return [T, s]; }
    }
    const T = K.pick(PAGES6); return [T, K.pick(T.sels)];
  }
  /* ---------- какие элементы выберет селектор ---------- */
  function spot(done){
    const [T, s] = pickPage(), [prop, val] = K.pick(PAINT6), {B, pre, all, sync, pick} = pageOf(T);
    F.ask.innerHTML = `Отметьте на странице все элементы, которые выберет селектор <code>${esc(s)}</code>, и нажмите «Проверить».`;
    F.scene.append(cssCode(`${s} { ${prop}: ${val}; }`), pre, B.el);
    const hit = pick(s);
    for (const e of all){
      e.dataset.t = ''; K.tt(e, hit.includes(e));
      e.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); if (st.busy) return; e.classList.toggle('sel'); sync('sel'); });
    }
    const btn = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
    btn.onclick = async () => {
      if (st.busy) return;
      const picked = all.filter(e => e.classList.contains('sel'));
      if (!picked.length){ g.say('Сначала отметьте элементы на странице.'); return; }
      st.busy = true; g.clock(); btn.disabled = true;
      const ok = picked.length === hit.length && picked.every(e => hit.includes(e));
      all.forEach(e => e.classList.remove('sel')); sync('sel');
      const br = h('span', {class:'brush'}, '🖌️'); br.style.transform = `translate(${B.el.clientWidth - 34}px, 40px)`; B.el.append(br); K.appear(br);
      for (const e of hit){
        await brushTo(B, br, e);
        e.style.setProperty(prop, val);
        if (!picked.includes(e)) e.classList.add('miss');
        K.burst(e, 6); await K.wait(260);
      }
      picked.filter(e => !hit.includes(e)).forEach(e => { e.classList.add('wrong'); K.shake(e); });
      await K.anim(br, [{opacity:1}, {opacity:0}], {duration:250}); br.remove();
      F.note.innerHTML = selWhy(s);
      K.after(g, st, ok, 'Точно!', 'Зелёный пунктир — пропущенные, красная рамка — лишние.', done, 2600);
    };
    F.go.append(btn);
    g.say('Тег пишут просто (h2), класс — с точкой (.name), id — с решёткой (#name), пробел значит «внутри».');
  }
  /* ---------- допишите объявление по образцу ---------- */
  function decl(done){
    const D = DECL[st.dq.pop()];
    F.ask.textContent = 'Какое объявление превратит абзац в образец?';
    const mk = () => h('p', {class:'smp', style:D.base || ''}, 'Привет, CSS!');
    const now = mk(), goal = mk(), pNow = h('div', {class:'pg'}, now), pGoal = h('div', {class:'pg goal'}, goal);
    applyDecl(goal, D.r);
    if (D.r === 'display: none') pGoal.append(h('span', {class:'gh6'}, 'абзаца не видно'));
    F.scene.append(h('div', {class:'vs'}, h('div', {}, h('div', {class:'lb'}, 'Сейчас'), pNow), h('div', {}, h('div', {class:'lb'}, 'Образец'), pGoal)));
    const pre = cssCode('p {\n  ?\n}');
    F.scene.append(pre);
    const list = shuffle([D.r, ...D.w]);
    const box = choose(g, st, list, D.r, async (ok, b) => {
      const pick = list[[...box.children].indexOf(b)];
      await typeLn(pre, 1, `  ${pick};`);
      if (!ok){
        const valid = applyDecl(now, pick);
        const tag = h('span', {class:'ptag ' + (valid ? 'wv' : 'iv')}, valid ? 'Браузер применил это, но получилось не как на образце' : 'Браузер не знает такой записи и пропустит строку');
        pre.after(tag); K.appear(tag); K.shake(pNow);
        await K.wait(1500);
        now.setAttribute('style', D.base || ''); tag.remove();
        await typeLn(pre, 1, `  ${D.r};`);
      }
      await K.wait(150);
      applyDecl(now, D.r);
      if (D.r === 'display: none') pNow.append(h('span', {class:'gh6'}, 'абзаца не видно'));
      await K.wait(650); K.burst(pNow, 8);
      F.note.innerHTML = `${D.why} Между свойством и значением — двоеточие, в конце — точка с запятой.`;
      K.after(g, st, ok, 'Как на образце!', `Нужно: ${esc(D.r)}.`, done, 2500);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('k2', 'mono');
    F.area.append(box);
    g.say('Объявление CSS: <code>свойство: значение;</code>');
  }
  /* ---------- каскад: чей стиль победит ---------- */
  function cascade(done){
    const src = CASC[st.cq.pop()], cols = K.sample(CPAL, src.length), C = {};
    src.forEach((s, i) => { C[s] = cols[i]; });
    const head = src.filter(s => s !== 'inl').map(s => s === 'ext' ? '  <link rel="stylesheet" href="style.css">' : `  <style> p { color: ${C.int[0]}; } </style>`);
    const code = `<head>\n${head.join('\n')}\n</head>\n<body>\n  <p${C.inl ? ` style="color: ${C.inl[0]}"` : ''}>Привет!</p>\n</body>`;
    const order = [...src.filter(s => s !== 'inl'), ...(C.inl ? ['inl'] : [])], win = order[order.length - 1], right = C[win][1];
    F.ask.textContent = 'Каким цветом будет текст абзаца?';
    if (C.ext) F.scene.append(h('div', {class:'cssf'}, h('div', {class:'fnm'}, '📄 style.css'), cssCode(`p { color: ${C.ext[0]}; }`)));
    const pre = htCode(code);
    F.scene.append(h('div', {class:'cssf'}, h('div', {class:'fnm'}, '📄 index.html'), pre));
    const B = browser('index.html', '<p class="cp hid">Привет!</p>'), p = B.pg.firstChild, cans = h('div', {class:'cans'});
    F.scene.append(cans, B.el);
    const LBL = {ext:'style.css', int:'<style>', inl:'style="…"'};
    const others = CPAL.map(c => c[1]).filter(n => !src.some(s => C[s][1] === n));
    const list = shuffle(uniq([...src.map(s => C[s][1]), 'чёрный', ...shuffle(others)]).slice(0, 4));
    const box = choose(g, st, list, right, async ok => {
      p.classList.remove('hid');
      const ch = order.map((s, i) => h('span', {class:'can off', style:`--c:${C[s][0]}`}, h('b', {}, `${i + 1}`), LBL[s]));
      cans.append(...ch);
      for (let i = 0; i < order.length; i++){
        ch[i].classList.remove('off'); K.pop(ch[i], 1.1);
        await K.fly(ch[i], p, g.root, {scale:.6, duration:480});
        p.style.color = C[order[i]][0]; K.pop(p, 1.08);
        await K.wait(380);
        if (i < order.length - 1) ch[i].classList.add('off');
      }
      K.burst(p, 10);
      F.note.innerHTML = C.inl ? 'Встроенный стиль (атрибут <code>style</code>) ближе всего к тегу — он сильнее и <code>&lt;style&gt;</code>, и файла .css.'
        : 'У внутреннего <code>&lt;style&gt;</code> и внешнего .css сила одинаковая, поэтому побеждает тот, что записан ниже (применён последним).';
      K.after(g, st, ok, 'Верно!', `Текст будет: ${right}.`, done, 2700);
    });
    F.area.append(box);
    g.say('Стили применяются по очереди, и следующий перекрашивает предыдущий. Встроенный style="…" применяется последним.');
  }
  /* ---------- какой селектор выбирает подсвеченные элементы ---------- */
  function sel(done){
    const [T, s] = pickPage(), {B, pre:code, all, sync, pick:setOf} = pageOf(T);
    const key = q => setOf(q).map(e => all.indexOf(e)).join(',');
    const tricks = [];
    if (s[0] === '.' || s[0] === '#') tricks.push((s[0] === '.' ? '#' : '.') + s.slice(1), s.slice(1));
    else if (s.includes(' ')){ const [a, b] = s.split(' '); tricks.push(`${b} ${a}`, a); }
    else if (s.includes('.')){ const [t, c] = s.split('.'); tricks.push(`${t}#${c}`, `.${c}`); }
    else tricks.push(`.${s}`, `#${s}`);
    const rk = key(s), wrong = uniq([...tricks, ...shuffle(T.sels)]).filter(q => q !== s && setOf(q) && key(q) !== rk).slice(0, 3);
    const hit = setOf(s);
    hit.forEach(e => e.classList.add('glow')); sync('glow');
    F.ask.textContent = 'Какой селектор выбирает именно подсвеченные элементы?';
    const pre = cssCode('? { color: red; }');
    F.scene.append(code, B.el, pre);
    const list = shuffle([s, ...wrong]);
    const box = choose(g, st, list, s, async (ok, b) => {
      const pick = list[[...box.children].indexOf(b)];
      await typeLn(pre, 0, `${pick} { color: red; }`);
      const got = setOf(pick);
      const br = h('span', {class:'brush'}, '🖌️'); br.style.transform = `translate(${B.el.clientWidth - 34}px, 40px)`; B.el.append(br); K.appear(br);
      for (const e of got){ await brushTo(B, br, e, 380); e.style.color = 'red'; await K.wait(160); }
      if (!got.length){ const tag = h('span', {class:'ptag iv'}, 'Этот селектор не выбрал ни одного элемента'); pre.after(tag); K.appear(tag); }
      await K.anim(br, [{opacity:1}, {opacity:0}], {duration:250}); br.remove();
      if (!ok){
        got.filter(e => !hit.includes(e)).forEach(e => e.classList.add('wrong'));
        hit.filter(e => !got.includes(e)).forEach(e => e.classList.add('miss'));
      }
      F.note.innerHTML = selWhy(s);
      K.after(g, st, ok, 'Верно!', `Нужен селектор ${esc(s)}.`, done, 2600);
    }, o => `<code>${esc(o)}</code>`);
    box.classList.add('mono');
    F.area.append(box);
    g.say('Сравните подсвеченные элементы с кодом страницы: общий тег, класс или id?');
  }
  /* ---------- способы подключения CSS ---------- */
  function link(done){
    const Q = LINKQ[st.lq.pop()];
    F.ask.innerHTML = bt(Q.q);
    const B = browser('index.html', '<h2>Мой сайт</h2><p>Добро пожаловать!</p><p>Здесь всё о CSS.</p>'), cans = h('div', {class:'cans'});
    F.scene.append(cans, B.el);
    const box = choose(g, st, shuffle([Q.r, ...Q.w]), Q.r, async ok => {
      if (Q.how === 'inl'){
        const c = h('span', {class:'can', style:'--c:#dc2626'}, 'style="color: red"'); cans.append(c); K.appear(c); await K.wait(300);
        const p1 = B.pg.children[1];
        await K.fly(c, p1, g.root, {scale:.6, duration:520}); c.classList.add('off'); p1.classList.add('inl'); K.pop(p1, 1.06);
      } else if (Q.how === 'cm'){
        const pre = cssCode('/* заголовки сайта */\nh2 { color: purple; }');
        cans.replaceWith(pre); K.appear(pre); await K.wait(500);
        pre.children[0].classList.add('cur'); await K.wait(700); pre.children[0].classList.remove('cur');
        pre.children[1].classList.add('cur'); B.pg.firstChild.style.color = 'purple'; K.pop(B.pg.firstChild, 1.08);
      } else {
        const c = h('span', {class:'can', style:'--c:#7c3aed'}, Q.how === 'int' ? '<style>' : 'style.css'); cans.append(c); K.appear(c); await K.wait(300);
        await K.fly(c, B.el, g.root, {scale:.6, duration:560}); c.classList.add('off');
        B.pg.classList.add('styled'); K.pop(B.el, 1.03);
      }
      await K.wait(500);
      F.note.innerHTML = Q.why;
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 2500);
    }, o => /^[<\/#]/.test(o) ? `<code>${esc(o)}</code>` : esc(o));
    box.classList.add('k2');
    F.area.append(box);
    g.say('Три способа: атрибут style у тега, тег &lt;style&gt; в head и внешний файл .css через &lt;link&gt;.');
  }
  g.start();
}});

/* ===================== 6-1 Стройка страницы: теги и структура документа ===================== */
K.css('kg-pb6-css', `
.kg-pb6 .duo61{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:12px;max-width:660px;margin:0 auto;align-items:start}
.kg-pb6 .duo61 pre.hx6{margin:0;font-size:13px;max-width:none}
.kg-pb6 .duo61 .brw{margin:0;max-width:none}
.kg-pb6 pre.code{font-variant-ligatures:none}
.kg-pb6 .slot61{display:inline-block;min-width:3.2ch;padding:0 3px;border-radius:5px;border:2px dashed #facc15;color:#facc15;text-align:center;line-height:1.2;animation:kgb61 1.1s ease-in-out infinite}
.kg-pb6 .slot61.ok{border-style:solid;border-color:#4ade80;color:#f7768e;animation:none}
@keyframes kgb61{50%{border-color:rgba(250,204,21,.3)}}
.kg-pb6 .brw .tab6{max-width:46%;min-width:26px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
.kg-pb6 .wip61{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:92px;color:#64748b;font-size:14px;text-align:center}
.kg-pb6 .wip61 i{font-style:normal;font-size:30px;line-height:1}
.kg-pb6 .tl61{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;max-width:480px;margin:12px auto 0}
.kg-pb6 .tile61{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:54px;padding:8px 4px;border:2px solid var(--line);border-radius:12px;background:var(--card);text-align:center;transition:border-color .2s,background .2s,transform .15s}
.kg-pb6 .tile61 code{font:700 15px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:var(--ink);overflow-wrap:anywhere}
.kg-pb6 .tile61 code.cl61{color:#16a34a;font-size:13.5px}
.kg-pb6 .tile61 small{font-size:11.5px;color:var(--mut);line-height:1.2}
.kg-pb6 .tile61[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-pb6 .tile61[data-tap]:hover{border-color:#a78bfa} }
.kg-pb6 .tile61.sel{border-color:#7c3aed;background:rgba(124,58,237,.13);transform:translateY(-2px)}
.kg-pb6 .tile61.ok{border-color:#16a34a;background:rgba(34,197,94,.16)}
.kg-pb6 .tile61.bad{border-color:#dc2626;background:rgba(239,68,68,.16)}
.kg-pb6 .tile61.miss{border-color:#16a34a;border-style:dashed}
.kg-pb6 .mk61{position:absolute;right:-6px;top:-9px;padding:0 6px;border-radius:9px;background:#0ea5e9;color:#fff;font:800 10.5px/17px Arial,Helvetica,sans-serif;white-space:nowrap;pointer-events:none}
.kg-pb6 .mk61.s{background:#f59e0b}
.kg-pb6 .chip61{display:inline-block;padding:0 8px;border-radius:9px;background:#7c3aed;color:#fff;font:800 13px/22px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;white-space:nowrap;pointer-events:none}
.kg-pb6 .box61{display:flex;align-items:center;justify-content:center;gap:8px;max-width:360px;margin:0 auto;padding:7px 12px;border-radius:12px;border:2px dashed #38bdf8;background:rgba(14,165,233,.08);font-size:14px;text-align:center}
.kg-pb6 .box61 i{font-style:normal;font-size:22px;line-height:1}
.kg-pb6 .anat61{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:6px 3px;max-width:600px;margin:4px auto 12px;padding:14px 10px 8px;border-radius:14px;background:var(--code);color:var(--codeink)}
.kg-pb6 .pt61{display:inline-flex;flex-direction:column;align-items:center;gap:3px;min-width:0}
.kg-pb6 .pt61 code{display:block;padding:3px 7px;border-radius:8px;border:2px solid transparent;font:700 17px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;transition:border-color .2s,background .2s}
.kg-pb6 .pt61.r-tag code{color:#f7768e} .kg-pb6 .pt61.r-at code{color:#bb9af7} .kg-pb6 .pt61.r-st code{color:#9ece6a} .kg-pb6 .pt61.r-tx code{color:#e7ebf3}
.kg-pb6 .pt61[data-tap] code{border:2px dashed rgba(148,163,184,.5);cursor:pointer}
@media (hover:hover){ .kg-pb6 .pt61[data-tap]:hover code{border-color:#facc15} }
.kg-pb6 .pt61 small{font-size:11px;font-weight:700;color:#fde68a;opacity:0;transform:translateY(-4px);transition:opacity .3s,transform .3s;white-space:nowrap}
.kg-pb6 .pt61.on small{opacity:1;transform:none}
.kg-pb6 .pt61.ok code{border:2px solid #4ade80;background:rgba(74,222,128,.18)}
.kg-pb6 .pt61.no code{border:2px solid #f87171;background:rgba(248,113,113,.2)}
.kg-pb6 .pq61{font:700 17px/35px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#f7768e;padding:0 1px}
.kg-pb6 .hs61{position:relative;max-width:400px;margin:34px auto 4px;display:flex;flex-direction:column;gap:8px}
.kg-pb6 .att61,.kg-pb6 .shp61{position:relative;border-radius:12px;padding:8px 10px;min-height:62px;text-align:left}
.kg-pb6 .att61{border:2px dashed #94a3b8;background:rgba(148,163,184,.12)}
.kg-pb6 .att61::before{content:'';position:absolute;left:-8px;right:-8px;top:-32px;height:30px;background:#94a3b8;clip-path:polygon(50% 0,100% 100%,0 100%);opacity:.55}
.kg-pb6 .shp61{border:2px solid #38bdf8;background:rgba(56,189,248,.1)}
.kg-pb6 .rf61{display:flex;align-items:baseline;gap:4px 8px;flex-wrap:wrap}
.kg-pb6 .rf61 b{font:800 14px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;color:#7c3aed}
.kg-pb6 .rf61 small{font-size:12px;color:var(--mut)}
.kg-pb6 .in61{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;min-height:24px}
.kg-pb6 .cc61{padding:1px 8px;border-radius:8px;background:var(--card);border:1px solid var(--line);font:700 13px/20px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-pb6 .att61 .cc61{opacity:.8;border-style:dashed}
.kg-pb6 .hl61{display:flex;align-items:center;gap:8px;padding:3px 8px;margin:0 -8px 2px;border-radius:8px;font-family:Arial,Helvetica,sans-serif;font-weight:700;line-height:1.25;color:#111;transition:background .2s}
.kg-pb6 .hl61>span{min-width:0;overflow-wrap:anywhere}
.kg-pb6 .hl61[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-pb6 .hl61[data-tap]:hover{background:#e0f2fe} }
.kg-pb6 .hl61.ok{background:#dcfce7} .kg-pb6 .hl61.no{background:#fee2e2}
.kg-pb6 .hl61 .lb61{margin-left:auto;flex:0 0 auto;padding:1px 7px;border-radius:7px;background:#111827;color:#fde68a;font:700 12px/18px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none;opacity:0;transition:opacity .3s}
.kg-pb6 .hl61.on .lb61{opacity:1}
.kg-pb6 .ws61{display:inline-block;white-space:pre-wrap;font:15px/1.35 Arial,Helvetica,sans-serif;text-align:left}
.kg-pb6 pre.vac61{position:relative;max-width:520px;margin:0 auto 10px;padding-top:26px;white-space:pre-wrap;font-size:16px;line-height:1.7}
.kg-pb6 .mk6s,.kg-pb6 .mk6n{display:inline-block;color:#facc15;font-weight:700}
.kg-pb6 .mk6n{color:#38bdf8}
.kg-pb6 .vc61{position:absolute;left:8px;top:2px;font-size:22px;line-height:1;transition:left .35s ease,top .35s ease;pointer-events:none;z-index:2}
.kg-pb6 .vl61{display:block;font:16px/1.4 Arial,Helvetica,sans-serif;color:#111}
.kg-pb6 .vp61{margin:0 0 8px}
.kg-pb6 .pg hr{margin:6px 0 8px}
.kg-pb6 .nb61{display:inline-block;min-width:18px;height:18px;margin-right:6px;padding:0 4px;border-radius:9px;background:#7c3aed;color:#fff;font:800 11px/18px Arial,Helvetica,sans-serif;text-align:center;vertical-align:1px}
.kg-pb6 .q61{color:#94a3b8;font-size:30px;font-weight:800;text-align:center;line-height:60px}
.kg-pb6 .tq61{border-radius:5px;transition:background .25s,box-shadow .25s,opacity .25s}
.kg-pb6 .tq61.c0{background:rgba(250,204,21,.3);box-shadow:0 0 0 1px #facc15}
.kg-pb6 .tq61.c1{background:rgba(56,189,248,.3);box-shadow:0 0 0 1px #38bdf8}
.kg-pb6 .tq61.c2{background:rgba(74,222,128,.3);box-shadow:0 0 0 1px #4ade80}
.kg-pb6 .tq61.c3{background:rgba(244,114,182,.3);box-shadow:0 0 0 1px #f472b6}
.kg-pb6 .tq61.c4{background:rgba(251,146,60,.32);box-shadow:0 0 0 1px #fb923c}
.kg-pb6 .tq61.c5{background:rgba(167,139,250,.34);box-shadow:0 0 0 1px #a78bfa}
.kg-pb6 .tq61.dim61{opacity:.4}
.kg-pb6 .n61{display:inline-block;min-width:15px;height:15px;margin:0 2px;padding:0 3px;border-radius:8px;background:#7c3aed;color:#fff;font:800 10px/15px Arial,Helvetica,sans-serif;font-style:normal;text-align:center;vertical-align:4px}
.kg-pb6 .cnt61{display:flex;justify-content:center;align-items:center;gap:8px;margin:0 auto 8px;font-weight:800;font-size:15px}
.kg-pb6 .cnt61 b{display:inline-block;min-width:34px;padding:1px 8px;border-radius:10px;background:#7c3aed;color:#fff;font:800 18px/26px "JetBrains Mono",ui-monospace,monospace;text-align:center}
.kg-pb6 pre.hx6.rel61{position:relative}
.kg-pb6 .cm.inv61{opacity:.22;text-decoration:line-through;transition:opacity .5s}
.kg-pb6 .uv61{position:absolute;left:0;top:0;font-size:22px;line-height:1;transition:left .3s ease,top .3s ease;pointer-events:none;z-index:2}
.kg-pb6 pre.hx6 .ln[data-tap]{cursor:pointer}
@media (hover:hover){ .kg-pb6 pre.hx6 .ln[data-tap]:hover{background:rgba(56,189,248,.2)} }
.kg-pb6 pre.hx6 .ln.bad61{background:rgba(248,113,113,.28);box-shadow:inset 3px 0 0 #f87171}
.kg-pb6 pre.hx6 .ln.fix61{background:rgba(74,222,128,.2);box-shadow:inset 3px 0 0 #4ade80}
.kg-pb6 pre.hx6 .ln.no61{background:rgba(250,204,21,.18)}
.kg-pb6 .tml61{position:relative;max-width:560px;margin:38px auto 6px;display:flex;justify-content:space-between}
.kg-pb6 .tml61::before{content:'';position:absolute;left:10%;right:10%;top:12px;height:4px;border-radius:2px;background:linear-gradient(90deg,#7c3aed,#38bdf8)}
.kg-pb6 .yr61{position:relative;flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
.kg-pb6 .yr61 i{width:22px;height:22px;border-radius:50%;background:var(--card);border:3px solid #7c3aed;box-sizing:border-box;transition:background .3s,transform .3s}
.kg-pb6 .yr61.on i{background:#facc15;transform:scale(1.3)}
.kg-pb6 .yr61 b{font:800 12.5px "JetBrains Mono",ui-monospace,monospace;font-variant-ligatures:none}
.kg-pb6 .yr61 small{font-size:11px;color:var(--mut);text-align:center;line-height:1.15;overflow-wrap:anywhere}
.kg-pb6 .cap61{position:absolute;top:-34px;left:0;font-size:24px;line-height:1;transition:left 1s cubic-bezier(.4,0,.2,1);pointer-events:none}
.kg-pb6 .fact61{max-width:460px;margin:10px auto 0;padding:9px 12px;border-radius:12px;background:rgba(250,204,21,.14);border:1px solid #facc15;font-size:14px;text-align:center;line-height:1.4}
:root[data-theme=dark] .kg-pb6 .tile61 code.cl61{color:#4ade80}
:root[data-theme=dark] .kg-pb6 .rf61 b{color:#c4b5fd}
@container (max-width:520px){
  .kg-pb6 .duo61{grid-template-columns:minmax(0,1fr)}
  .kg-pb6 .duo61 pre.hx6{font-size:12px;padding:10px 12px}
  .kg-pb6 .tl61{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kg-pb6 .tile61 code{font-size:14px}
  .kg-pb6 .pt61 code{font-size:14.5px;padding:2px 5px}
  .kg-pb6 .pq61{font-size:14.5px;line-height:30px}
  .kg-pb6 .anat61{padding:12px 6px 8px}
  .kg-pb6 pre.vac61{font-size:14px}
  .kg-pb6 .yr61 b{font-size:11px}
  .kg-pb6 .yr61 small{font-size:10px}
}
`);
const W61 = ['Абай', 'Алматы', 'Астана', 'Наурыз', 'Каспий', 'Домбра', 'Шымкент', 'Тараз', 'Байтерек', 'Сәлем!'];
/* выбор нажатием: list — элементы, right — верный; onPick(ok, el) */
function tap61(g, st, list, right, onPick){
  for (const el of list){
    el.dataset.tap = ''; K.tt(el, el === right);
    el.addEventListener('click', ev => {
      ev.stopPropagation();
      if (st.busy || el.dataset.tap == null) return; st.busy = true; g.clock();
      list.forEach(x => { delete x.dataset.tap; });
      onPick(el === right, el);
    });
  }
}
/* отметить несколько и нажать «Проверить»; onCheck(ok, picked) */
function multi61(g, st, F, list, good, onCheck){
  for (const el of list){
    el.dataset.tap = ''; K.tt(el, good.includes(el));
    el.addEventListener('click', () => { if (st.busy || el.dataset.tap == null) return; el.classList.toggle('sel'); });
  }
  const btn = K.tt(h('button', {class:'btn pri', type:'button'}, 'Проверить'), 'go');
  btn.onclick = () => {
    if (st.busy) return;
    const picked = list.filter(x => x.classList.contains('sel'));
    if (!picked.length){ g.say('Сначала отметьте теги.'); return; }
    st.busy = true; g.clock(); btn.remove(); list.forEach(x => { delete x.dataset.tap; x.classList.remove('sel'); });
    const ok = picked.length === good.length && picked.every(x => good.includes(x));
    picked.forEach(x => x.classList.add(good.includes(x) ? 'ok' : 'bad'));
    good.filter(x => !picked.includes(x)).forEach(x => x.classList.add('miss'));
    onCheck(ok, picked);
  };
  F.go.append(btn);
}
/* значок с текстом летит от from к to */
async function chip61(root, from, to, text, o = {}){
  if (!from.isConnected || !to.isConnected) return;
  const c = h('span', {class:'chip61 kg-ghost'}, text);
  K.layer(root).append(c);
  const r = from.getBoundingClientRect(), w = c.offsetWidth, hh = c.offsetHeight;
  Object.assign(c.style, {left:r.left + r.width / 2 - w / 2 + 'px', top:r.top + r.height / 2 - hh / 2 + 'px', width:w + 'px', height:hh + 'px'});
  c._r = c.getBoundingClientRect(); c._root = root;
  await K.fly(null, to, root, {ghost:c, scale:1, duration:o.ms || 520, arc:o.arc != null ? o.arc : 30});
  if (o.pop !== false) K.pop(to);
}
async function type61(el, text, ms = 45){
  if (K.calm()){ el.textContent = text; return; }
  el.textContent = '';
  for (const c of Array.from(text)){ if (!el.isConnected) return; el.textContent += c; await K.wait(ms); }
}
/* плавная перестановка элементов */
function flip61(els, change, ms = 420){
  const r0 = new Map(els.map(e => [e, e.getBoundingClientRect()]));
  change();
  for (const e of els){ const a = r0.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) K.anim(e, [{transform:`translate(${dx}px,${dy}px)`}, {transform:'none'}], {duration:ms, easing:'cubic-bezier(.3,1.2,.5,1)'}); }
}
const tg61 = n => `<code>&lt;${n}&gt;</code>`;
/* строка кода: комментарии серым целиком, остальное — обычная подсветка */
const hl61 = s => s.split(/(<!--[\s\S]*?-->)/).map((p, i) => i % 2 ? `<span class="cm">${esc(p)}</span>` : ENT.highlight(p, 'html')).join('');
function code61(lines){
  const pre = h('pre', {class:'code hx6'});
  pre.innerHTML = lines.map(s => `<span class="ln">${hl61(s) || ' '}</span>`).join('');
  return pre;
}
/* «браузер»: вкладка с заголовком страницы */
function brw61(url, tabText){
  const B = browser(url, '');
  B.tab = h('span', {class:'tab6'}, tabText);
  B.bar.insertBefore(B.tab, B.url);
  return B;
}
async function load61(B){
  B.url.classList.add('load');
  for (let p = 0; p <= 100; p += 20){ B.url.style.setProperty('--p', p + '%'); await K.wait(70); }
  B.url.classList.remove('load');
}

const SK61 = {
  html:'<code>&lt;html&gt;</code> … <code>&lt;/html&gt;</code> — начало и конец всего документа. Внутри — <code>&lt;head&gt;</code> и <code>&lt;body&gt;</code>.',
  head:'<code>&lt;head&gt;</code> — служебная часть документа: в ней <code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;style&gt;</code>. В окне браузера её не видно.',
  title:'<code>&lt;title&gt;</code> — текст на <b>вкладке</b> браузера. Он стоит внутри <code>&lt;head&gt;</code>.',
  body:'<code>&lt;body&gt;</code> — тело документа: всё, что видно в окне браузера.'};
const PAIR61 = ['p', 'b', 'i', 'u', 's', 'h1', 'h2', 'title', 'body', 'head', 'html', 'table', 'a', 'center', 'font'];
const SOLO61 = ['br', 'hr', 'img', 'meta', 'input'];
const AN61 = [
  {t:'hr', a:[['width', '60%'], ['align', 'right']]},
  {t:'hr', a:[['size', '6'], ['color', 'red']]},
  {t:'font', a:[['color', 'green'], ['size', '5']], c:'Сәлем!'},
  {t:'font', a:[['face', 'Arial'], ['color', 'blue']], c:'Каспий'},
  {t:'p', a:[['align', 'center']], c:'Абай'},
  {t:'h1', a:[['align', 'right']], c:'Алматы'},
  {t:'img', a:[['src', 'tau.jpg'], ['width', '120']]},
  {t:'body', a:[['bgcolor', 'yellow']], c:'Наурыз'}];
const HD61 = [['title', 'текст вкладки'], ['meta', 'кодировка'], ['style', 'стили CSS'], ['link', 'подключение файла']];
const BD61 = [['h1', 'заголовок'], ['p', 'абзац'], ['img', 'картинка'], ['table', 'таблица'], ['br', 'перенос строки'], ['hr', 'линия'], ['b', 'жирный текст'], ['a', 'ссылка']];
const HSZ61 = [0, 32, 24, 18.7, 16, 13.3, 10.7];
const SP61 = [['Алматы', '—', 'город', 'яблок'], ['Сәлем,', 'әлем!'], ['Учим', 'язык', 'HTML'], ['Абай', '—', 'великий', 'поэт'], ['Каспий', '—', 'море'], ['Привет,', 'мир!']];
const OKL61 = [w => `<h1>${w}</h1>`, w => `<p>${w}</p>`, w => `<b>${w}</b>`, w => `<i>${w}</i>`, () => '<br>', () => '<hr>', w => `<p align="center">${w}</p>`, w => `<u>${w}</u>`, w => `<h3>${w}</h3>`, w => `<!-- ${w} -->`];
const BUG61 = [
  {b:w => `<b>${w}<b>`, f:w => `<b>${w}</b>`, why:'закрывающий тег пишется со слешем: <code>&lt;/b&gt;</code>.'},
  {b:w => `<p>${w}<\\p>`, f:w => `<p>${w}</p>`, why:'в закрывающем теге нужен слеш <code>/</code>, а не обратный слеш <code>\\</code>.'},
  {b:w => `<-- ${w} -->`, f:w => `<!-- ${w} -->`, why:'комментарий начинается с <code>&lt;!--</code> — с восклицательным знаком.'},
  {b:w => `<h1>${w}</h2>`, f:w => `<h1>${w}</h1>`, why:'закрывающий тег должен совпадать с открывающим: <code>&lt;h1&gt;…&lt;/h1&gt;</code>.'},
  {b:w => `<p ${w}</p>`, f:w => `<p>${w}</p>`, why:'открывающий тег закрывается угловой скобкой: <code>&lt;p&gt;</code>.'},
  {b:w => `<b><i>${w}</b></i>`, f:w => `<b><i>${w}</i></b>`, why:'теги закрываются в обратном порядке: сначала внутренний <code>&lt;/i&gt;</code>, потом <code>&lt;/b&gt;</code>.'}];
const CNT61 = [w => `<h1>${w}</h1>`, w => `<h2>${w}</h2>`, w => `<p>${w}<br>${w}</p>`, w => `<p><b>${w}</b></p>`, w => `<i>${w}</i><hr>`, () => '<img src="a.png"><br>', () => '<hr>', w => `<u>${w}</u>`, w => `<p>${w}</p><br>`, w => `<b>${w}</b><br>`];
const TL61 = [['1991', 'HTML'], ['1993', 'браузер Mosaic'], ['1995', 'HTML 2.0'], ['1999', 'HTML 4.01'], ['2014', 'HTML5']];
const FACT61 = [
  {q:'Кто создал язык HTML?', a:'Тим Бернерс-Ли', o:['Билл Гейтс', 'Гвидо ван Россум', 'Стив Джобс'], y:0, f:'1991 год: <b>Тим Бернерс-Ли</b> придумал HTML, чтобы связывать документы ссылками.'},
  {q:'В каком году появился язык HTML?', a:'1991', o:['1985', '1995', '2001'], y:0, f:'HTML появился в <b>1991</b> году. Его автор — Тим Бернерс-Ли.'},
  {q:'HTML — это…', a:'язык гипертекстовой разметки', o:['язык программирования процессора', 'протокол передачи данных', 'графический редактор'], y:0, f:'HTML — <b>язык гипертекстовой разметки</b>: теги объясняют браузеру, как показать текст.'},
  {q:'Как расшифровывается HTML?', a:'HyperText Markup Language', o:['High Tech Modern Language', 'Home Tool Markup Language', 'Hyper Transfer Mail Line'], y:0, f:'<b>H</b>yper<b>T</b>ext <b>M</b>arkup <b>L</b>anguage — язык гипертекстовой разметки.'},
  {q:'Программа для просмотра web-страниц — это…', a:'браузер', o:['текстовый процессор', 'компилятор', 'архиватор'], y:1, f:'Web-страницы открывают в <b>браузере</b>. Mosaic (1993) — один из первых популярных браузеров.'},
  {q:'Какое расширение у файла web-страницы?', a:'.html', o:['.doc', '.exe', '.txt'], y:0, f:'Web-документ — текстовый файл с тегами, расширение <b>.html</b> или <b>.htm</b>.'},
  {q:'Как называется современная версия языка HTML?', a:'HTML5', o:['HTML 2.0', 'HTML 4.01', 'HTML 1.0'], y:4, f:'Текущая версия — <b>HTML5</b>.'},
  {q:'Теги <code>&lt;BR&gt;</code> и <code>&lt;br&gt;</code> — это…', a:'один и тот же тег', o:['разные теги', '&lt;BR&gt; — ошибка', 'перенос двух строк'], y:4, f:'Теги <b>не чувствительны к регистру</b>: <code>&lt;BR&gt;</code> = <code>&lt;br&gt;</code>.'}];

ENT.game('pagebuild', {mount(el, ctx){
  const g = K.game(el, ctx, {cls:'kg-h6 kg-pb6', total:8, start:build});
  const st = {};
  let F;
  function build(){
    st.busy = false; F = frame(g); st.go = F.go;
    const odd = g.round % 2 === 1;
    const plan = ['skeleton', 'zip', 'anatomy', 'attic', 'heads', odd ? 'spaces' : 'lines', odd ? 'comment' : 'fix', odd ? 'count' : 'facts'];
    K.seq(g, plan, (kind, next) => { st.busy = false; F.clear(); ({skeleton, zip, anatomy, attic, heads, spaces, lines, comment, fix, count, facts})[kind](next); },
      () => g.finish({say:'Документ: <code>&lt;html&gt;</code>, внутри <code>&lt;head&gt;</code> (служебная часть, <code>&lt;title&gt;</code> — текст вкладки) и <code>&lt;body&gt;</code> (всё, что видно). Парный тег закрывается слешем, одинарные <code>&lt;br&gt;</code>, <code>&lt;hr&gt;</code>, <code>&lt;img&gt;</code> — нет. Атрибут: <code>имя="значение"</code> в открывающем теге.'}));
  }
  /* ---------- скелет документа: какого тега не хватает ---------- */
  function skeleton(done){
    const miss = K.pick(['html', 'head', 'title', 'body']);
    const ttl = K.pick(['Мой сайт', 'Школа', 'Наурыз', 'ЕНТ', 'Алматы']), hd = K.pick(W61.filter(w => w !== ttl && w.length < 8)), tx = K.pick(['Учим HTML', 'Привет, мир!', 'Сәлем, әлем!']);
    const src = ['<!DOCTYPE html>', '<html>', ' <head>', `  <title>${ttl}</title>`, ' </head>', ' <body>', `  <h1>${hd}</h1>`, `  <p>${tx}</p>`, ' </body>', '</html>'];
    const pre = code61(src.map(s => s.replace(new RegExp(`<(/?)${miss}>`, 'g'), '<$1§>')));
    pre.innerHTML = pre.innerHTML.replace(/§/g, '<span class="slot61">?</span>');
    const slots = [...pre.querySelectorAll('.slot61')];
    const B = brw61('index.html', '?');
    B.pg.append(h('div', {class:'wip61'}, h('i', {}, '🚧'), 'Страница строится…'));
    F.ask.textContent = 'В скелете страницы не хватает одного тега. Какого?';
    F.scene.append(h('div', {class:'duo61'}, pre, B.el));
    const list = shuffle([miss, ...K.sample(['html', 'head', 'title', 'body', 'header', 'meta'].filter(x => x !== miss), 3)]);
    const box = choose(g, st, list, miss, async ok => {
      const rb = box.children[list.indexOf(miss)];
      for (const [i, s] of slots.entries()){
        await chip61(g.root, rb, s, i ? `</${miss}>` : `<${miss}>`, {ms:480});
        s.textContent = miss; s.classList.add('ok');
      }
      for (let i = 0; i < pre.children.length; i++){ markLn(pre, i); await K.wait(90); }
      markLn(pre, -1);
      await load61(B);
      B.pg.replaceChildren();
      await type61(B.tab, ttl, 55);
      const a = h('h3', {}, hd), b = h('p', {}, tx);
      B.pg.append(a, b); K.appear(a); K.appear(b, 140);
      F.note.innerHTML = SK61[miss];
      K.after(g, st, ok, 'Скелет собран — страница открылась!', `Не хватало тега ${tg61(miss)}.`, done, 2800);
    }, tg61);
    F.area.append(box);
    g.say('Главные парные теги страницы: html, head, title, body.');
  }
  /* ---------- застёжки: парные и одинарные теги ---------- */
  function zip(done){
    const nS = K.rint(2, 3), list = shuffle([...K.sample(SOLO61, nS).map(n => ({n, s:true})), ...K.sample(PAIR61, 6 - nS).map(n => ({n, s:false}))]);
    F.ask.innerHTML = 'Отметьте <b>одинарные</b> теги — у них нет закрывающей пары.';
    const store = h('div', {class:'box61'}, h('i', {}, '🔗'), h('span', {}, 'Склад закрывающих тегов'));
    const T = list.map(x => h('div', {class:'tile61'}, h('code', {}, `<${x.n}>`)));
    F.scene.append(store, h('div', {class:'tl61'}, ...T));
    multi61(g, st, F, T, T.filter((t, i) => list[i].s), async ok => {
      for (const [i, t] of T.entries()){
        const x = list[i];
        if (x.s){ t.append(h('span', {class:'mk61 s'}, 'одинарный')); K.pop(t); await K.wait(220); continue; }
        const c = h('code', {class:'cl61', style:'visibility:hidden'}, `</${x.n}>`);
        t.append(c);
        await chip61(g.root, store, c, `</${x.n}>`, {ms:440, pop:false});
        c.style.visibility = ''; t.append(h('span', {class:'mk61'}, 'парный')); K.pop(t);
      }
      F.note.innerHTML = 'Одинарные теги не закрываются: <code>&lt;br&gt;</code>, <code>&lt;hr&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;input&gt;</code>. У парного есть закрывающий тег со слешем: <code>&lt;b&gt;…&lt;/b&gt;</code>.';
      K.after(g, st, ok, 'Верно!', 'Одинарные теги отмечены зелёным.', done, 2800);
    });
    g.say('Отметьте нужные плитки и нажмите «Проверить».');
  }
  /* ---------- анатомия тега: тег, атрибут, значение ---------- */
  function anatomy(done){
    const T = K.pick(AN61), kind = K.pick(['name', 'attr', 'val', ...(T.c ? ['cont'] : [])]), j = K.rint(0, T.a.length - 1);
    const parts = [], row = h('div', {class:'anat61'});
    const P = (txt, role, r) => { const e = h('span', {class:'pt61 ' + r}, h('code', {}, txt), h('small', {}, role)); parts.push(e); return e; };
    const Q = txt => h('span', {class:'pq61'}, txt);
    const nameEl = P(T.t, 'тег', 'r-tag'), atEls = [], vEls = [];
    row.append(Q('<'), nameEl);
    for (const [a, v] of T.a){ const ae = P(a, 'атрибут', 'r-at'), ve = P(`"${v}"`, 'значение', 'r-st'); atEls.push(ae); vEls.push(ve); row.append(ae, Q('='), ve); }
    row.append(Q('>'));
    let contEl = null;
    if (T.c){ contEl = P(T.c, 'содержимое', 'r-tx'); row.append(contEl, Q(`</${T.t}>`)); }
    const [a0, v0] = T.a[j];
    const ask = {name:'Нажмите на <b>имя тега</b>.', attr:T.a.length > 1 ? `Нажмите на <b>атрибут</b>, у которого значение <code>"${v0}"</code>.` : 'Нажмите на <b>атрибут</b>.',
      val:`Нажмите на <b>значение</b> атрибута <code>${a0}</code>.`, cont:'Нажмите на <b>содержимое</b> элемента — текст между тегами.'}[kind];
    const right = {name:nameEl, attr:atEls[j], val:vEls[j], cont:contEl}[kind];
    F.ask.innerHTML = ask;
    const B = browser('index.html', '');
    B.pg.append(h('div', {class:'q61'}, '?'));
    F.scene.append(row, B.el);
    tap61(g, st, parts, right, async (ok, e) => {
      e.classList.add(ok ? 'ok' : 'no'); if (!ok){ K.shake(e); right.classList.add('ok'); }
      for (const p of parts){ p.classList.add('on'); K.pop(p); await K.wait(170); }
      const at = T.a.map(([a, v]) => ` ${a}="${v}"`).join('');
      B.pg.style.background = '';
      if (T.t === 'img') B.pg.innerHTML = `<img src="${PIC}" width="120" alt="">`;
      else if (T.t === 'body'){ B.pg.innerHTML = `<p>${esc(T.c)}</p>`; B.pg.style.background = T.a[0][1]; }
      else if (T.t === 'hr') B.pg.innerHTML = `<p>Текст</p><hr${at}><p>Текст</p>`;
      else if (T.t === 'h1') B.pg.innerHTML = `<h1${at} style="font-size:28px;margin:4px 0">${esc(T.c)}</h1>`;
      else B.pg.innerHTML = `<${T.t}${at}>${esc(T.c)}</${T.t}>`;
      K.appear(B.pg);
      F.note.innerHTML = `Тег <code>${T.t}</code>; ` + T.a.map(([a, v]) => `атрибут <code>${a}</code> со значением <code>"${v}"</code>`).join(', ') + '. Атрибуты пишут только в открывающем теге: <code>имя="значение"</code>.';
      K.after(g, st, ok, 'Верно!', 'Правильная часть подсвечена зелёным.', done, 2900);
    });
    g.say('Нажмите на нужную часть тега.');
  }
  /* ---------- чердак и витрина: head и body ---------- */
  function attic(done){
    const nH = K.rint(2, 3), list = shuffle([...K.sample(HD61, nH).map(x => ({x, hd:true})), ...K.sample(BD61, 6 - nH).map(x => ({x, hd:false}))]);
    const wantHead = Math.random() < .7;
    F.ask.innerHTML = `Какие теги размещают внутри ${tg61(wantHead ? 'head' : 'body')}? Отметьте все.`;
    const att = h('div', {class:'att61'}, h('div', {class:'rf61'}, h('b', {}, '<head>'), h('small', {}, 'чердак: служебная часть, в окне не видна')), h('div', {class:'in61'}));
    const shop = h('div', {class:'shp61'}, h('div', {class:'rf61'}, h('b', {}, '<body>'), h('small', {}, 'витрина: всё, что видно в окне')), h('div', {class:'in61'}));
    const T = list.map(({x}) => h('div', {class:'tile61'}, h('code', {}, `<${x[0]}>`)));
    F.scene.append(h('div', {class:'hs61'}, att, shop), h('div', {class:'tl61'}, ...T));
    multi61(g, st, F, T, T.filter((t, i) => list[i].hd === wantHead), async ok => {
      for (const [i, t] of T.entries()){
        const {x, hd} = list[i], c = h('code', {class:'cc61', style:'visibility:hidden'}, `<${x[0]}>`);
        (hd ? att : shop).lastChild.append(c);
        t.append(h('small', {}, x[1]));
        await chip61(g.root, t, c, `<${x[0]}>`, {ms:430, pop:false});
        c.style.visibility = ''; K.pop(c);
      }
      F.note.innerHTML = 'В <code>&lt;head&gt;</code> — служебные теги: <code>&lt;title&gt;</code> (текст вкладки), <code>&lt;meta&gt;</code>, <code>&lt;style&gt;</code>, <code>&lt;link&gt;</code>. Всё, что видно на странице, — в <code>&lt;body&gt;</code>.';
      K.after(g, st, ok, 'Всё разложено по этажам!', 'Нужные теги отмечены зелёным.', done, 3000);
    });
    g.say('Чердак head не виден в окне браузера, а витрина body — видна.');
  }
  /* ---------- лестница заголовков h1–h6 ---------- */
  function heads(done){
    const lv = K.sample([1, 2, 3, 4, 5, 6], 3), ws = K.sample(['Абай', 'Алматы', 'Наурыз', 'Каспий', 'Домбра', 'Тараз', 'Астана', 'Шымкент'], 3), want = K.pick(lv);
    const B = browser('zagolovki.html', '');
    const L = lv.map((l, i) => h('div', {class:'hl61', style:`font-size:${HSZ61[l]}px`}, h('span', {}, ws[i]), h('code', {class:'lb61'}, `<h${l}>`)));
    B.pg.append(...L);
    const right = L[lv.indexOf(want)];
    F.ask.innerHTML = `Нажмите в браузере на заголовок, написанный тегом ${tg61('h' + want)}.`;
    F.scene.append(B.el);
    tap61(g, st, L, right, async (ok, e) => {
      e.classList.add(ok ? 'ok' : 'no'); if (!ok){ K.shake(e); right.classList.add('ok'); }
      for (const x of L){ x.classList.add('on'); K.pop(x.lastChild); await K.wait(230); }
      await K.wait(300);
      flip61(L, () => L.slice().sort((a, b) => lv[L.indexOf(a)] - lv[L.indexOf(b)]).forEach(x => B.pg.append(x)), 650);
      F.note.innerHTML = 'Заголовков <b>6 уровней</b>: <code>&lt;h1&gt;</code> — самый крупный, <code>&lt;h6&gt;</code> — самый мелкий. Чем больше цифра, тем мельче заголовок.';
      K.after(g, st, ok, 'Верно!', `Тегом ${tg61('h' + want)} написан «${ws[lv.indexOf(want)]}».`, done, 2900);
    });
    g.say('Чем больше цифра в теге, тем мельче заголовок.');
  }
  /* ---------- пылесос пробелов ---------- */
  function spaces(done){
    const words = K.pick(SP61), n = words.length, gaps = [];
    for (let i = 0; i < n - 1; i++) gaps.push(Math.random() < .4 ? '\n' + ' '.repeat(K.rint(2, 3)) : ' '.repeat(K.rint(1, 4)));
    if (!gaps.some(x => x.includes('\n'))) gaps[K.rint(0, n - 2)] = '\n' + ' '.repeat(K.rint(2, 3));
    const flat = gaps.findIndex(x => !x.includes('\n'));
    if (flat >= 0 && !gaps.some(x => !x.includes('\n') && x.length > 1)) gaps[flat] = '   ';
    const raw = words.map((w, i) => w + (gaps[i] || '')).join('');
    const right = words.join(' '), list = shuffle([right, raw.replace(/\n/g, ' ').replace(/ {5,}/g, '    '), raw.split('\n').map(s => s.trim().replace(/ +/g, ' ')).join('\n'), words.join('')]);
    F.ask.innerHTML = 'В коде много пробелов и переносов строк. Как браузер покажет этот текст?';
    const pre = h('pre', {class:'code vac61'}), G = [];
    pre.append(h('span', {html:ENT.highlight('<p>', 'html')}));
    words.forEach((w, i) => {
      pre.append(h('span', {}, w));
      if (i < n - 1){
        const gp = h('span', {});
        for (const ch of gaps[i]) if (ch === '\n') gp.append(h('span', {class:'mk6n'}, '↵'), '\n'); else gp.append(h('span', {class:'mk6s'}, '·'));
        pre.append(gp); G.push(gp);
      }
    });
    pre.append(h('span', {html:ENT.highlight('</p>', 'html')}));
    const vac = h('span', {class:'vc61'}, '🧹'); pre.append(vac);
    const B = browser('index.html', '');
    B.pg.append(h('div', {class:'q61'}, '?'));
    F.scene.append(pre, B.el);
    const box = choose(g, st, list, right, async ok => {
      for (const gp of G){
        const pr = pre.getBoundingClientRect(), r = gp.getBoundingClientRect();
        vac.style.left = Math.max(0, r.left - pr.left - 4) + 'px'; vac.style.top = Math.max(0, r.top - pr.top - 22) + 'px';
        await K.wait(360);
        const marks = [...gp.children];
        for (const m of marks.slice(1)){ await K.anim(m, [{transform:'scale(1)', opacity:1}, {transform:'scale(0)', opacity:0}], {duration:120}); m.remove(); }
        [...gp.childNodes].forEach(x => { if (x.nodeType === 3) x.remove(); });
        const m0 = gp.firstChild;
        if (m0 && m0.classList.contains('mk6n')){ m0.className = 'mk6s'; m0.textContent = '·'; }
        if (m0) K.pop(m0, 1.5);
        await K.wait(120);
      }
      vac.style.left = (pre.clientWidth - 30) + 'px';
      B.pg.replaceChildren(h('p', {}, right)); K.appear(B.pg.firstChild);
      F.note.innerHTML = 'Браузер заменяет любую цепочку пробелов и переводов строк <b>одним пробелом</b>. Новую строку даёт только <code>&lt;br&gt;</code> или новый абзац <code>&lt;p&gt;</code>.';
      K.after(g, st, ok, 'Верно — лишние пробелы исчезли!', 'Браузер оставляет между словами по одному пробелу.', done, 2900);
    }, x => `<span class="ws61">${esc(x)}</span>`);
    box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('Пылесос браузера убирает лишние пробелы. Что останется?');
  }
  /* ---------- строки на странице: p, br и переносы в коде ---------- */
  function lines(done){
    let G;
    for (let t = 0; t < 300; t++){
      const ws = K.sample(['Абай', 'Алматы', 'Астана', 'Тараз', 'Каспий', 'Наурыз', 'Домбра', 'Шымкент', 'Сәлем!', 'HTML', 'Python', 'Байтерек'], 8);
      const nb = K.rint(2, 3), blocks = [];
      let k = 0;
      for (let b = 0; b < nb; b++){
        const m = K.rint(2, 3), words = ws.slice(k, k + m); k += m;
        blocks.push({p:b < nb - 1 || Math.random() < .6, words, seps:words.slice(1).map(() => K.pick([' ', '\n', '<br>', '<br>\n'])), hr:b > 0 && Math.random() < .3});
      }
      const all = blocks.flatMap(b => b.seps);
      if (!all.some(s => s.includes('<br>')) || !all.includes('\n')) continue;
      let src = '';
      const vis = [];
      for (const b of blocks){
        if (b.hr){ src += '<hr>\n'; vis.push({hr:true}); }
        let s = b.p ? '<p>' : '', cur = [b.words[0]];
        b.words.forEach((w, i) => { if (i){ s += b.seps[i - 1] + w; if (b.seps[i - 1].includes('<br>')){ vis.push({t:cur.join(' '), p:b.p}); cur = [w]; } else cur.push(w); } else s += w; });
        vis.push({t:cur.join(' '), p:b.p, last:true});
        src += s + (b.p ? '</p>' : '') + '\n';
      }
      const code = src.trim().split('\n'), right = vis.filter(x => !x.hr).length;
      const textLines = code.filter(s => /[A-Za-zА-Яа-яӘәҚқ!]/.test(s.replace(/<[^>]*>/g, ''))).length;
      const noBr = blocks.length, nlBr = right + all.filter(s => s === '\n').length;
      if (textLines === right && nlBr === right) continue;
      G = {code, vis, right, cands:[textLines, noBr, nlBr, right + 1, right - 1]};
      break;
    }
    F.ask.innerHTML = 'Сколько строк текста увидит пользователь на странице?';
    const pre = code61(G.code), B = browser('index.html', '');
    B.pg.append(h('div', {class:'q61'}, '?'));
    F.scene.append(h('div', {class:'duo61'}, pre, B.el));
    const list = fill4(G.right, G.cands.filter(x => x > 0), () => K.rint(1, 8));
    const box = choose(g, st, list, String(G.right), async ok => {
      B.pg.replaceChildren();
      let n = 0;
      for (const x of G.vis){
        if (x.hr){ const e = h('hr'); B.pg.append(e); K.appear(e); await K.wait(260); continue; }
        const e = h('div', {class:'vl61' + (x.last && x.p ? ' vp61' : '')}, h('span', {class:'nb61'}, String(++n)), x.t);
        B.pg.append(e); K.appear(e); await K.wait(420);
      }
      F.note.innerHTML = 'Перенос строки в коде браузер не видит. Новую строку дают <code>&lt;br&gt;</code> и новый абзац <code>&lt;p&gt;</code>; <code>&lt;hr&gt;</code> рисует линию.';
      K.after(g, st, ok, `Верно, ${G.right} ${K.plural(G.right, ['строка', 'строки', 'строк'])}!`, `На странице ${G.right} ${K.plural(G.right, ['строка', 'строки', 'строк'])}.`, done, 3000);
    });
    F.area.append(box);
    g.say('Считайте строки так, как их нарисует браузер, а не как они записаны в коде.');
  }
  /* ---------- невидимые чернила: комментарии ---------- */
  function comment(done){
    let C;
    for (let t = 0; t < 200; t++){
      const ws = K.sample(W61.filter(w => w !== 'Сәлем!'), 6), kinds = shuffle(['vis', 'vis', 'full', 'inline']);
      const code = [], vis = [], all = [], inl = [];
      let k = 0;
      for (const kd of kinds){
        const w = ws[k++], tg = K.pick(['p', 'h2', 'b']);
        if (kd === 'vis'){ code.push(`<${tg}>${w}</${tg}>`); vis.push(w); all.push(w); }
        else if (kd === 'full'){ code.push(`<!-- <${tg}>${w}</${tg}> -->`); all.push(w); }
        else { const w2 = ws[k++]; code.push(`<p>${w} <!-- ${w2} --></p>`); vis.push(w); all.push(w, w2); inl.push(w); }
      }
      const right = vis.join(', '), wrong = uniq([all.join(', '), vis.filter(w => !inl.includes(w)).join(', '), all.filter(w => !vis.includes(w)).join(', '), all.filter(w => !inl.includes(w)).join(', ')]).filter(x => x && x !== right);
      if (wrong.length < 3) continue;
      C = {code, vis, right, list:shuffle([right, ...wrong.slice(0, 3)])};
      break;
    }
    F.ask.innerHTML = 'Какие слова увидит пользователь в окне браузера?';
    const pre = code61(['<body>', ...C.code.map(s => ' ' + s), '</body>']);
    pre.classList.add('rel61');
    const uv = h('span', {class:'uv61', style:'opacity:0'}, '🔦'); pre.append(uv);
    const B = browser('index.html', '');
    B.pg.append(h('div', {class:'q61'}, '?'));
    F.scene.append(h('div', {class:'duo61'}, pre, B.el));
    const box = choose(g, st, C.list, C.right, async ok => {
      uv.style.opacity = '1';
      for (const c of pre.querySelectorAll('.cm')){
        const pr = pre.getBoundingClientRect(), r = c.getBoundingClientRect();
        uv.style.left = Math.max(0, r.left - pr.left + r.width / 2 - 11) + 'px'; uv.style.top = Math.max(0, r.top - pr.top - 20) + 'px';
        await K.wait(380); c.classList.add('inv61'); await K.wait(320);
      }
      uv.style.opacity = '0';
      B.pg.replaceChildren();
      for (const w of C.vis){ const e = h('p', {}, ''); B.pg.append(e); await type61(e, w, 55); }
      F.note.innerHTML = 'Всё между <code>&lt;!--</code> и <code>--&gt;</code> — комментарий. Браузер его не показывает, даже если внутри теги.';
      K.after(g, st, ok, 'Верно — невидимые чернила не видны!', 'Комментарии браузер пропускает.', done, 2900);
    }, esc);
    box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('Комментарий <code>&lt;!-- … --&gt;</code> — это невидимые чернила.');
  }
  /* ---------- найди ошибку в коде ---------- */
  function fix(done){
    const ws = K.sample(W61, 4), bug = K.pick(BUG61), okL = K.sample(OKL61, 3).map((f, i) => f(ws[i])), pos = K.rint(0, 3);
    const body = okL.slice(); body.splice(pos, 0, bug.b(ws[3]));
    const pre = code61(['<body>', ...body.map(s => ' ' + s), '</body>']);
    const L = [...pre.children].slice(1, -1), right = L[pos];
    F.ask.innerHTML = 'В одной строке кода ошибка. Нажмите на эту строку.';
    const B = browser('index.html', '');
    B.pg.append(h('div', {class:'wip61'}, h('i', {}, '🐞'), 'Страница с ошибкой'));
    F.scene.append(h('div', {class:'duo61'}, pre, B.el));
    tap61(g, st, L, right, async (ok, e) => {
      if (!ok){ e.classList.add('no61'); K.shake(e); }
      right.classList.add('bad61'); K.shake(right);
      await K.wait(700);
      right.classList.remove('bad61'); right.classList.add('fix61');
      right.innerHTML = hl61(' ' + bug.f(ws[3])); K.pop(right, 1.04);
      await load61(B);
      B.pg.innerHTML = [...okL.slice(0, pos), bug.f(ws[3]), ...okL.slice(pos)].join('\n');
      B.pg.querySelectorAll('h1').forEach(x => { x.style.cssText = 'font-size:26px;margin:2px 0 6px'; });
      K.appear(B.pg);
      F.note.innerHTML = 'Ошибка: ' + bug.why;
      K.after(g, st, ok, 'Верно — ошибка исправлена!', 'Строка с ошибкой исправлена и подсвечена зелёным.', done, 3000);
    });
    g.say('Проверьте слеши, скобки и пары тегов.');
  }
  /* ---------- считаем парные и одинарные теги ---------- */
  function count(done){
    const ws = K.sample(W61, 4), head = Math.random() < .75, mode = Math.random() < .7 ? 'pair' : 'solo';
    const body = K.sample(CNT61, K.rint(2, 3)).map((f, i) => f(ws[i + 1]));
    const lines = ['<html>', ...(head ? [`<head><title>${ws[0]}</title></head>`] : []), '<body>', ...body, '</body>', '</html>'];
    const toks = [], stack = [], pairs = [], solos = [];
    const pre = h('pre', {class:'code hx6'});
    pre.innerHTML = lines.map(s => '<span class="ln">' + s.split(/(<[^>]+>)/).filter(Boolean).map(p => {
      if (p[0] !== '<') return esc(p);
      const i = toks.length, m = p.match(/^<(\/?)([a-z0-9]+)/i), nm = m[2].toLowerCase();
      toks.push(p);
      if (m[1]){ const o = stack.pop(); pairs.push([o, i]); }
      else if (SOLO61.includes(nm)) solos.push(i);
      else stack.push(i);
      return `<span class="tq61" data-i="${i}">${ENT.highlight(p, 'html')}</span>`;
    }).join('') + '</span>').join('');
    pairs.sort((a, b) => a[0] - b[0]);
    const E = i => pre.querySelector(`[data-i="${i}"]`), np = pairs.length, ns = solos.length, right = mode === 'pair' ? np : ns;
    F.ask.innerHTML = `Сколько <b>${mode === 'pair' ? 'парных' : 'одинарных'}</b> тегов в этом коде?`;
    const cnt = h('b', {}, '0');
    F.scene.append(h('div', {class:'cnt61', style:'visibility:hidden'}, h('span', {}, mode === 'pair' ? 'Пар тегов:' : 'Одинарных:'), cnt), pre);
    pre.style.maxWidth = '460px'; pre.style.margin = '0 auto 8px';
    const list = fill4(right, mode === 'pair' ? [np + ns, 2 * np, np - 1, np + 1] : [np, ns + 1, ns - 1, np + ns], () => K.rint(1, 12));
    const box = choose(g, st, list, String(right), async ok => {
      cnt.parentNode.style.visibility = '';
      const run = mode === 'pair' ? pairs : solos.map(i => [i]);
      (mode === 'pair' ? solos.map(i => [i]) : pairs).forEach(p => p.forEach(i => E(i).classList.add('dim61')));
      for (const [k, p] of run.entries()){
        p.forEach(i => E(i).classList.add('c' + k % 6));
        E(p[0]).after(h('i', {class:'n61'}, String(k + 1)));
        cnt.textContent = k + 1; K.pop(cnt, 1.25);
        await K.wait(420);
      }
      F.note.innerHTML = mode === 'pair'
        ? `Парных тегов — <b>${np}</b>: ${pairs.map(p => tg61(toks[p[0]].match(/^<([a-z0-9]+)/i)[1])).join(', ')}. Пару (открывающий + закрывающий) считают один раз; одинарные <code>&lt;br&gt;</code>, <code>&lt;hr&gt;</code>, <code>&lt;img&gt;</code> не считаются.`
        : `Одинарных тегов — <b>${ns}</b>: ${solos.map(i => tg61(toks[i].match(/^<([a-z0-9]+)/i)[1])).join(', ')}. У них нет закрывающего тега.`;
      K.after(g, st, ok, 'Верно!', `Правильный ответ — ${right}.`, done, 3000);
    });
    F.area.append(box);
    g.say(mode === 'pair' ? 'Пара — это открывающий и закрывающий тег. Считайте пару один раз.' : 'Одинарный тег не имеет закрывающей пары.');
  }
  /* ---------- машина времени: факты об HTML ---------- */
  function facts(done){
    const Q = K.pick(FACT61), tml = h('div', {class:'tml61'}), cap = h('span', {class:'cap61'}, '🚀');
    const N = TL61.map(([y, s]) => h('div', {class:'yr61'}, h('i'), h('b', {}, y), h('small', {}, s)));
    tml.append(...N, cap);
    F.ask.innerHTML = Q.q;
    const fact = h('div', {class:'fact61', style:'visibility:hidden'});
    F.scene.append(tml, fact);
    requestAnimationFrame(() => { cap.style.transition = 'none'; cap.style.left = (tml.clientWidth - 26) + 'px'; requestAnimationFrame(() => { cap.style.transition = ''; }); });
    const list = shuffle([Q.a, ...Q.o]);
    const box = choose(g, st, list, Q.a, async ok => {
      const n = N[Q.y];
      cap.style.left = (n.offsetLeft + n.offsetWidth / 2 - 12) + 'px';
      await K.wait(1000);
      n.classList.add('on'); K.pop(n);
      fact.innerHTML = Q.f; fact.style.visibility = ''; K.appear(fact);
      K.after(g, st, ok, 'Верно!', 'Правильный ответ подсвечен зелёным.', done, 3000);
    }, x => x);
    box.classList.add('k2', 'lng');
    F.area.append(box);
    g.say('Машина времени ждёт ответа, чтобы отправиться в нужный год.');
  }
  g.start();
}});

})();
