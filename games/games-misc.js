/* Карточки терминов (повторение терминов любого раздела).
   Игры разделов 8–10 теперь в games/lazy/ch8.js, ch9.js, ch10.js. */
(function(){
'use strict';
const {h, rnd, pick, shuffle, esc, toast} = ENT;
const G = ENT.G;

/* ================= Карточки терминов (из заданий на соответствие) ================= */
const KT = ENT.K;
KT.css('tm-css', `
.tm-bar{height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:6px auto 0;max-width:520px}
.tm-bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,#a78bfa,#22c55e);transition:width .4s}
.tm-flip{max-width:520px;margin:8px auto}
.tm-piles{display:flex;justify-content:center;gap:40px;margin-top:14px}
.tm-pile{display:grid;justify-items:center;gap:3px;font-size:13px;font-weight:700;color:var(--mut)}
.tm-stack{position:relative;width:70px;height:48px}
.tm-stack i{position:absolute;inset:0;border-radius:9px;border:1px solid var(--line);background:var(--card);font-style:normal;display:grid;place-items:center;font-size:20px}
.tm-stack i:nth-child(1){transform:translate(-5px,5px) rotate(-6deg)}
.tm-stack i:nth-child(2){transform:translate(4px,3px) rotate(5deg)}
.tm-pile b{font-size:18px;color:var(--ink)}
.tm-end{display:grid;gap:8px;justify-items:center}
`);
ENT.game('terms', {title:'Карточки терминов', emoji:'🗂️', chapter:9, featured:true, short:'Повторяй термины любого раздела',
  desc:'Карточки собраны из заданий на соответствие. Нажмите на карточку, чтобы перевернуть, и отметьте, знали ли вы ответ. Карточки «Не знал» отправятся в стопку «Повторить» — пройдите их ещё раз.',
  mount(el, ctx){
    let ch = 9, deck = [], i = 0, known = 0, again = [], total = 0, busy = false;
    const chips = h('div',{class:'chips',style:'margin-bottom:10px'});
    const flip = h('div',{class:'flip tm-flip'}, h('div',{class:'in'}, h('div',{class:'f'}), h('div',{class:'bk'})));
    const prog = h('div',{class:'small muted',style:'text-align:center'}), bar = h('div',{class:'tm-bar'}, h('i'));
    const pile = (ic, t) => { const c = h('b',{},'0'), s = h('div',{class:'tm-stack'}, h('i'), h('i'), h('i',{}, ic)); return {el:h('div',{class:'tm-pile'}, s, t, c), s, c, n:0}; };
    const pA = pile('🔁','Повторить'), pB = pile('✅','Знаю');
    const bNo = h('button',{class:'btn',onclick:() => next(false)},'Не знал'), bYes = h('button',{class:'btn pri',onclick:() => next(true)},'Знал ✓');
    const btns = h('div',{class:'row',style:'justify-content:center;margin-top:10px'}, bNo, bYes);
    const piles = h('div',{class:'tm-piles'}, pA.el, pB.el), endBox = h('div',{class:'tm-end'});
    el.append(chips, prog, bar, flip, endBox, btns, piles);
    flip.addEventListener('click', () => { if (i < deck.length) flip.classList.toggle('on'); });
    const setPile = (P, n) => { P.n = n; P.c.textContent = n; };
    const face = (f, b) => { flip.querySelector('.f').textContent = f; flip.querySelector('.bk').textContent = b; };
    /* перевернуть карточку обратно без анимации, чтобы не мелькнул ответ следующей */
    const unflip = () => { const inn = flip.querySelector('.in'); inn.style.transition = 'none'; flip.classList.remove('on'); void inn.offsetWidth; inn.style.transition = ''; };
    const build = () => {
      const c = ENT.chapters.find(x => x.id === ch); const set = new Map();
      (c ? c.topics : []).forEach(t => t.qs.forEach(q => (q.m || []).forEach(([l, r]) => { const L = ENT.toText(l), R = ENT.toText(r); if (L.length < 60 && !set.has(L)) set.set(L, R); })));
      deck = shuffle([...set.entries()]); total = deck.length; i = 0; known = 0; again = []; setPile(pA, 0); setPile(pB, 0); show();
      chips.replaceChildren(...ENT.chapters.map(c => h('button',{class:'chipb' + (c.id === ch ? ' on' : ''),title:c.title,onclick:() => { ch = c.id; build(); }}, `${c.icon || ''} ${c.id}`)));
    };
    const show = () => {
      unflip(); endBox.replaceChildren(); flip.style.display = ''; btns.style.display = '';
      bar.firstChild.style.width = (total ? Math.round(known / total * 100) : 0) + '%';
      if (!deck.length){ face('Нет карточек', ''); prog.textContent = ''; btns.style.display = 'none'; return; }
      if (i >= deck.length) return finish();
      prog.textContent = `${i + 1} из ${deck.length} · раздел ${ch}`;
      face(deck[i][0], deck[i][1]);
      KT.appear(flip);
    };
    const finish = () => {
      flip.style.display = 'none'; btns.style.display = 'none'; prog.textContent = '';
      const b = ctx.load('best') || {}; b[ch] = Math.max(b[ch] || 0, known); ctx.save('best', b);
      if (again.length){
        endBox.append(h('div',{class:'big-task'}, `Знаете ${known} из ${total}`), h('p',{class:'muted',style:'margin:0'}, `В стопке «Повторить» ${again.length} ${ENT.plural(again.length, ['карточка','карточки','карточек'])}.`),
          h('button',{class:'btn pri',onclick:() => { deck = shuffle(again); again = []; i = 0; setPile(pA, 0); show(); }}, `🔁 Повторить ${again.length}`));
      } else {
        endBox.append(h('div',{class:'big-task'}, total ? 'Все карточки выучены! 🎉' : ''), h('button',{class:'btn',onclick:build},'Начать заново'));
        if (total) KT.confetti(endBox, 50);
      }
      KT.appear(endBox);
    };
    const next = ok => {
      if (busy || i >= deck.length) return;
      busy = true;
      const P = ok ? pB : pA, card = deck[i];
      if (ok) known++; else again.push(card);
      KT.fly(flip, P.s, el, {scale:.22, duration:480, arc:60}).then(() => { setPile(P, P.n + 1); KT.pop(P.s, 1.2); if (ok) KT.burst(P.s, 8); });
      i++;
      setTimeout(() => { busy = false; if (el.isConnected) show(); }, 120);
    };
    build();
  }});
})();
