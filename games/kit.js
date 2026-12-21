/* Набор для игр (ENT.K): оболочка раунда со счётом, звёздами и рекордами,
   эффекты (частицы, конфетти, полёт, тряска), перетаскивание мышью и пальцем, SVG-помощник.
   Сами игры лежат в games/lazy/chN.js и загружаются при первом открытии (см. games/catalog.js). */
(function(){
'use strict';
const {h, shuffle, esc} = ENT;
const K = ENT.K = {h, esc, shuffle};
const NS = 'http://www.w3.org/2000/svg';
K.calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* стили игры добавляются один раз, когда её файл загрузился */
K.css = (id, text) => {
  if (document.getElementById(id)) return;
  const s = document.createElement('style'); s.id = id; s.textContent = text; document.head.append(s);
};

K.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
K.pick = a => a[Math.floor(Math.random() * a.length)];
K.sample = (a, n) => shuffle(a).slice(0, n);
K.fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
K.wait = ms => new Promise(r => setTimeout(r, K.calm() ? Math.min(ms, 60) : ms));
K.plural = (n, f) => ENT.plural(n, f);

/* SVG-элемент: K.s('circle', {cx:5, cy:5, r:3, class:'x'}, ...дети) */
K.s = (tag, attrs = {}, ...kids) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)){
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
};

/* анимация, которая возвращает обещание */
K.anim = (el, frames, opt) => {
  if (!el || !el.animate) return Promise.resolve();
  const o = typeof opt === 'number' ? {duration:opt} : {...opt};
  if (K.calm()) o.duration = 1;
  const a = el.animate(frames, o);
  return new Promise(r => { a.onfinish = () => r(a); a.oncancel = () => r(a); });
};
K.shake = el => K.anim(el, [{transform:'translateX(0)'}, {transform:'translateX(-8px)'}, {transform:'translateX(7px)'}, {transform:'translateX(-5px)'}, {transform:'translateX(3px)'}, {transform:'translateX(0)'}], {duration:420});
K.pop = (el, s = 1.12) => K.anim(el, [{transform:'scale(1)'}, {transform:`scale(${s})`}, {transform:'scale(1)'}], {duration:320, easing:'ease-out'});
K.appear = (el, d = 0) => K.anim(el, [{transform:'translateY(10px) scale(.96)', opacity:0}, {transform:'none', opacity:1}], {duration:320, delay:d, easing:'cubic-bezier(.3,1.3,.6,1)', fill:'backwards'});

/* слой эффектов поверх страницы */
let fx = null;
const fxLayer = () => {
  if (!fx || !fx.isConnected){ fx = h('div', {class:'kg-fx', 'aria-hidden':'true'}); document.body.append(fx); }
  return fx;
};
const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
const COLORS = ['#f5b301', '#22c55e', '#3b82f6', '#f472b6', '#a78bfa', '#38bdf8', '#fb923c'];
K.burst = (el, n = 12, colors = COLORS) => {
  if (!el || K.calm()) return;
  const [x, y] = center(el), L = fxLayer();
  for (let i = 0; i < n; i++){
    const p = h('i', {class:'kg-p', style:`left:${x}px;top:${y}px;background:${colors[i % colors.length]}`});
    L.append(p);
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
    p.animate([{transform:'translate(-50%,-50%) scale(1)', opacity:1}, {transform:`translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.3) rotate(${Math.random() * 360}deg)`, opacity:0}],
      {duration:550 + Math.random() * 300, easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish = () => p.remove();
  }
};
K.confetti = (el, n = 46) => {
  if (!el || K.calm()) return;
  const r = el.getBoundingClientRect(), L = fxLayer();
  for (let i = 0; i < n; i++){
    const x = r.left + Math.random() * r.width, y = Math.max(0, r.top - 10);
    const p = h('i', {class:'kg-p', style:`left:${x}px;top:${y}px;background:${COLORS[i % COLORS.length]};width:${6 + Math.random() * 5}px;height:${8 + Math.random() * 6}px`});
    L.append(p);
    const dx = (Math.random() - .5) * 160, dy = 160 + Math.random() * 220;
    p.animate([{transform:'translate(0,0) rotate(0)', opacity:1}, {transform:`translate(${dx * .5}px, ${-40 - Math.random() * 50}px) rotate(${180 + Math.random() * 180}deg)`, opacity:1, offset:.3},
      {transform:`translate(${dx}px, ${dy}px) rotate(${540 + Math.random() * 360}deg)`, opacity:0}], {duration:1300 + Math.random() * 700, easing:'cubic-bezier(.25,.6,.5,1)', delay:Math.random() * 200}).onfinish = () => p.remove();
  }
};
/* всплывающий текст «+1» над элементом */
K.float = (el, text, color = 'var(--ok)') => {
  if (!el) return;
  const [x, y] = center(el), L = fxLayer();
  const t = h('b', {class:'kg-float', style:`left:${x}px;top:${y}px;color:${color}`}, text);
  L.append(t);
  K.anim(t, [{transform:'translate(-50%,-50%) scale(.6)', opacity:0}, {transform:'translate(-50%,-110%) scale(1.1)', opacity:1, offset:.3}, {transform:'translate(-50%,-220%) scale(1)', opacity:0}], {duration:900, easing:'ease-out'}).then(() => t.remove());
};

/* «призрак» — копия элемента поверх страницы; стили игры сохраняются через слой с теми же классами */
K.layer = root => {
  if (!root._layer || !root._layer.isConnected){
    root._layer = h('div', {class:root.className + ' kg-layer', 'aria-hidden':'true'});
    document.body.append(root._layer);
  }
  return root._layer;
};
const tidy = root => { const l = root && root._layer; if (l && !l.children.length) l.remove(); };
K.ghost = (el, root, r = el.getBoundingClientRect()) => {
  const g = el.cloneNode(true);
  g.classList.add('kg-ghost'); g.classList.remove('kg-lift', 'sel', 'over');
  g.removeAttribute('id');
  Object.assign(g.style, {left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
  g._r = r; g._root = root;
  K.layer(root).append(g);
  return g;
};
/* полёт копии элемента к цели; keep — не удалять копию в конце */
K.fly = async (el, to, root, o = {}) => {
  const g = o.ghost || K.ghost(el, root);
  const r = g._r, tr = to.getBoundingClientRect();
  const dx = tr.left + tr.width / 2 - (r.left + r.width / 2), dy = tr.top + tr.height / 2 - (r.top + r.height / 2);
  const s = o.scale != null ? o.scale : .6;
  const from = g.style.transform || 'translate(0,0)';
  await K.anim(g, [{transform:from}, {transform:`translate(${dx * .5}px, ${dy * .5 - (o.arc != null ? o.arc : 40)}px) scale(${(1 + s) / 2})`, offset:.5}, {transform:`translate(${dx}px, ${dy}px) scale(${s})`}],
    {duration:o.duration || 520, easing:'cubic-bezier(.45,0,.55,1)', fill:'forwards'});
  if (!o.keep){ g.remove(); tidy(root); }
  return g;
};
/* вернуть копию на место элемента */
K.back = async (el, g) => {
  const now = el.getBoundingClientRect(), r = g._r;
  await K.anim(g, [{transform:g.style.transform || 'none'}, {transform:`translate(${now.left - r.left}px, ${now.top - r.top}px)`}], {duration:380, easing:'cubic-bezier(.3,1.4,.6,1)', fill:'forwards'});
  const root = g._root; g.remove(); tidy(root);
  el.classList.remove('kg-lift');
};

/* Перетаскивание: K.drag(el, {root, targets:()=>[...], drop(target, ghost, el), tap(el), can(), start()})
   drop возвращает true, если элемент принят (тогда копию убирает сама игра или K.fly), иначе копия возвращается. */
K.drag = (el, o) => {
  let d = null, over = null;
  const setOver = t => { if (t === over) return; if (over) over.classList.remove('over'); over = t; if (t) t.classList.add('over'); };
  const targetAt = (x, y) => {
    const hit = document.elementFromPoint(x, y);
    if (!hit) return null;
    return o.targets().find(t => t === hit || t.contains(hit)) || null;
  };
  const move = () => { d.ghost.style.transform = `translate(${d.x - d.x0}px, ${d.y - d.y0}px) rotate(-3deg) scale(1.04)`; setOver(targetAt(d.x, d.y)); };
  const scroll = () => {
    if (!d || !d.ghost) return;
    const edge = 60, H = innerHeight;
    const v = d.y > H - edge ? Math.min(14, (d.y - (H - edge)) / 3) : d.y < edge ? -Math.min(14, (edge - d.y) / 3) : 0;
    if (v){ scrollBy(0, v); move(); }
    requestAnimationFrame(scroll);
  };
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    if (d || (e.pointerType === 'mouse' && e.button !== 0) || (o.can && !o.can(el))) return;
    d = {pid:e.pointerId, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, r:el.getBoundingClientRect(), ghost:null};
    try { el.setPointerCapture(e.pointerId); } catch(_){}
  });
  el.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.pid) return;
    d.x = e.clientX; d.y = e.clientY;
    if (!d.ghost){
      if (Math.hypot(d.x - d.x0, d.y - d.y0) < 7) return;
      d.ghost = K.ghost(el, o.root, d.r); el.classList.add('kg-lift');
      if (o.start) o.start(el);
      scroll();
    }
    e.preventDefault(); move();
  });
  const end = e => {
    if (!d || e.pointerId !== d.pid) return;
    const d0 = d; d = null;
    try { el.releasePointerCapture(e.pointerId); } catch(_){}
    if (!d0.ghost) return;
    el._dragged = true; setTimeout(() => { el._dragged = false; }, 0);
    const t = e.type === 'pointercancel' ? null : targetAt(d0.x, d0.y);
    setOver(null);
    const ok = t && o.drop ? o.drop(t, d0.ghost, el) : false;
    if (!ok) K.back(el, d0.ghost);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('click', e => { if (el._dragged) return; if (o.tap) o.tap(el, e); });
};

/* Оболочка раунда.
   o: {cls, total, hud:['round','done','score','lives','mistakes','time'], lives, doneLabel,
       start(g) — построить раунд, stars(g), summary(g), nextLabel, record:'time'|'score'|false} */
K.game = (el, ctx, o = {}) => {
  const root = h('div', {class:'kg ' + (o.cls || '')});
  const top = h('div', {class:'kg-top'});
  const stage = h('div', {class:'kg-stage'});
  const msg = h('div', {class:'kg-msg', 'aria-live':'polite'});
  const end = h('div', {class:'kg-end', style:'display:none'});
  root.append(top, stage, msg, end);
  el.append(root);
  const hud = o.hud || ['round', o.total ? 'done' : null, 'mistakes', 'time'].filter(Boolean);
  let timer = null;
  const g = {root, top, stage, msg, end, ctx, round:0, done:0, total:o.total || 0, score:0, mistakes:0, lives:o.lives || 0, t0:0, over:false};
  g.alive = () => root.isConnected;
  g.elapsed = () => g.t0 ? Math.round((Date.now() - g.t0) / 1000) : 0;
  g.draw = () => {
    const P = [];
    for (const k of hud){
      if (k === 'round') P.push(`<span>Раунд <b>${g.round}</b></span>`);
      else if (k === 'done') P.push(`<span>${o.doneLabel || 'Готово'} <b>${g.done}</b> из ${g.total}</span>`);
      else if (k === 'score') P.push(`<span>Очки <b>${g.score}</b></span>`);
      else if (k === 'lives') P.push(`<span class="kg-lives" aria-label="Жизни: ${g.lives}">${'❤️'.repeat(Math.max(0, g.lives))}${'🤍'.repeat(Math.max(0, (o.lives || 0) - g.lives))}</span>`);
      else if (k === 'mistakes') P.push(`<span>Ошибок <b>${g.mistakes}</b></span>`);
      else if (k === 'time') P.push(`<span>⏱ <b>${K.fmt(g.elapsed())}</b></span>`);
      else if (typeof k === 'function') P.push(k(g));
    }
    top.innerHTML = P.join('');
  };
  g.clock = () => {
    if (g.t0) return;
    g.t0 = Date.now();
    timer = setInterval(() => { if (!g.alive()){ clearInterval(timer); return; } g.draw(); }, 500);
  };
  g.stop = () => { clearInterval(timer); timer = null; };
  g.say = (html, tone) => { msg.className = 'kg-msg' + (tone ? ' ' + tone : ''); msg.innerHTML = `<span>${html}</span>`; };
  g.ok = (html, pts = 1) => { g.score += pts; g.done++; g.draw(); if (html) g.say('✓ ' + html, 'ok'); };
  g.bad = (html, life = true) => { g.mistakes++; if (life && o.lives) g.lives--; g.draw(); if (html) g.say('✗ ' + html, 'bad'); };
  g.start = () => {
    g.round++; g.done = 0; g.score = 0; g.mistakes = 0; g.lives = o.lives || 0; g.t0 = 0; g.over = false; g.stop();
    end.style.display = 'none'; stage.style.display = '';
    stage.replaceChildren(); g.say(o.intro || '');
    g.draw();
    if (o.start) o.start(g);
  };
  g.finish = (x = {}) => {
    if (g.over) return; g.over = true;
    g.stop();
    const time = g.elapsed(), m = g.mistakes;
    const stars = x.stars != null ? x.stars : o.stars ? o.stars(g) : (m === 0 ? 3 : m <= 2 ? 2 : 1);
    ctx.save('rounds', (ctx.load('rounds') || 0) + 1);
    let recLine = '';
    const rec = x.record || o.record || 'time';
    if (rec === 'time'){
      let best = ctx.load('bestTime') || 0, perfect = ctx.load('perfect') || 0, nw = false;
      if (stars === 3){ perfect++; ctx.save('perfect', perfect); if (!best || time < best){ best = time; nw = true; ctx.save('bestTime', best); } }
      recLine = best ? `Лучшее время на три звезды: ${K.fmt(best)}${nw ? ' — новый рекорд! 🎉' : ''} · таких раундов: ${perfect}` : 'Пройдите раунд на три звезды, и здесь появится ваш рекорд времени.';
    } else if (rec === 'score'){
      let best = ctx.load('bestScore') || 0, nw = false;
      if (g.score > best){ best = g.score; nw = true; ctx.save('bestScore', best); }
      recLine = `Рекорд: ${best} ${K.plural(best, ['очко', 'очка', 'очков'])}${nw && best ? ' — новый рекорд! 🎉' : ''}`;
    }
    stage.style.display = 'none'; end.style.display = '';
    const next = h('button', {class:'btn pri', type:'button', onclick:() => g.start()}, x.next || o.nextLabel || 'Следующий раунд →');
    const st = h('div', {class:'kg-stars', 'aria-label':`${stars} из 3`});
    for (let i = 0; i < 3; i++) st.append(h('i', {class:i < stars ? '' : 'off'}, '★'));
    end.replaceChildren(st,
      h('div', {class:'big'}, x.title || (stars === 3 ? `Раунд ${g.round} — отлично!` : `Раунд ${g.round} пройден`)),
      h('p', {}, x.summary || (o.summary ? o.summary(g) : `Ошибок: ${m} · время ${K.fmt(time)}`)),
      recLine ? h('p', {class:'small muted'}, recLine) : null,
      next);
    if (x.say != null) g.say(x.say, stars === 3 ? 'ok' : '');
    if (stars === 3) setTimeout(() => K.confetti(st), 150);
    next.focus({preventScroll:true});
  };
  /* цикл анимации, который сам останавливается, когда игру закрыли */
  g.loop = fn => {
    let last = performance.now(), stopped = false;
    const step = now => {
      if (stopped || !g.alive()) return;
      const dt = Math.min(50, now - last); last = now;
      if (fn(dt, now) === false) return;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return () => { stopped = true; };
  };
  g.draw();
  return g;
};

/* шаг задания: при верном ответе — пауза и дальше, при ошибке — кнопка «Дальше» в st.go */
K.after = (g, st, ok, okMsg, badMsg, done, wait = 1700) => {
  if (ok){ g.ok(okMsg); K.wait(wait).then(() => { st.busy = false; if (g.alive()) done(); }); }
  else { g.bad(badMsg); st.go.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { st.busy = false; done(); }}, 'Дальше →')); }
};
/* варианты ответа с подсветкой правильного; onDone(ok, button) */
K.choose = (g, st, list, right, onDone, fmt = x => x) => {
  const box = K.opts(list.map(fmt), (i, b) => {
    if (st.busy) return; st.busy = true; g.clock();
    [...box.children].forEach(c => { c.disabled = true; });
    const ok = list[i] === right;
    b.classList.add(ok ? 'ok' : 'bad');
    if (!ok){ const r = list.indexOf(right); if (r >= 0) box.children[r].classList.add('ok'); K.shake(b); }
    onDone(ok, b);
  });
  if (window.KGTEST) box.dataset.right = list.indexOf(right);
  return box;
};
/* метка для автотестов (только при window.KGTEST): 1 — верная цель, 0 — неверная, 'go' — кнопка проверки */
K.tt = (el, v) => { if (window.KGTEST) el.dataset.kt = v === true ? 1 : v === false ? 0 : v; return el; };
/* выполнить задания по порядку: plan — список, run(item, next), end() */
K.seq = (g, plan, run, end) => {
  let k = 0;
  const next = () => { if (!g.alive()) return; if (k >= plan.length) return end(); run(plan[k++], next, k); };
  next();
};

/* кнопки-варианты: K.opts(list, onPick) → контейнер; onPick(i, button) */
K.opts = (list, onPick, cls = '') => {
  const box = h('div', {class:'kg-btns ' + cls});
  list.forEach((t, i) => box.append(h('button', {class:'kg-opt', type:'button', html:t, onclick:e => onPick(i, e.currentTarget)})));
  return box;
};
})();
