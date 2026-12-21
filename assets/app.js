/* Информатика ЕНТ — ядро сайта (без сборки, работает на GitHub Pages).
   Данные: data/chN.js вызывают ENT.chapter({...}).
   Игры: games/*.js вызывают ENT.game(id, {...}).
   Генераторы задач: ENT.gen(id, fn) — каждый раз новая задача. */
(function(){
'use strict';
const ENT = window.ENT = {chapters:[], games:{}, gens:{}, topics:{}};
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const LET = 'АБВГДЕЖЗ';
ENT.$ = $; ENT.$$ = $$;

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
ENT.esc = esc;
/* объяснения к задачам: data/explain-*.js, ключ — id задачи; текст без HTML, `код` в обратных кавычках */
const EXPL = ENT.EXPL = {};
ENT.explain = o => Object.assign(EXPL, o);
const fmtExpl = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>');
const h = (tag, attrs={}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs||{})){
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)){
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
};
ENT.h = h;
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.random()*a.length|0];
ENT.shuffle = shuffle; ENT.rnd = rnd; ENT.pick = pick;
const toText = s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent; };
ENT.toText = toText;
const plural = (n, f) => { const m10=n%10, m100=n%100; return f[(m10===1&&m100!==11)?0:(m10>=2&&m10<=4&&(m100<10||m100>=20))?1:2]; };
ENT.plural = plural;
let toastT;
ENT.toast = msg => { let t = $('.toast'); if(!t){t=h('div',{class:'toast'});document.body.append(t);} t.textContent=msg; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),1800); };

/* ---------- syntax highlight ---------- */
const PYKW = new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const PYBI = new Set('print input int float str bool len range list dict set tuple sum max min abs round sorted reversed enumerate zip map filter open type ord chr bin oct hex pow divmod any all isinstance append split join upper lower strip replace find count index pop insert remove sort reverse keys values items get format math random sqrt randint choice'.split(' '));
function hlPy(src){
  let out = '', i = 0;
  const re = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[fFrR]?"(?:\\.|[^"\\\n])*"|[fFrR]?'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)/g;
  let m;
  while ((m = re.exec(src))){
    out += esc(src.slice(i, m.index)); i = re.lastIndex;
    if (m[1]) out += `<span class="cm">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="st">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="nu">${m[3]}</span>`;
    else if (PYKW.has(m[4])) out += `<span class="kw">${m[4]}</span>`;
    else if (PYBI.has(m[4])) out += `<span class="bi">${m[4]}</span>`;
    else out += m[4];
  }
  return out + esc(src.slice(i));
}
function hlHtml(src){
  return esc(src)
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g,'<span class="cm">$1</span>')
    .replace(/(&lt;\/?)([a-zA-Z0-9]+)/g,'$1<span class="tg">$2</span>')
    .replace(/\s([a-zA-Z-]+)=(&quot;[^&]*?&quot;)/g,' <span class="at">$1</span>=<span class="st">$2</span>');
}
const SQLKW = /\b(SELECT|FROM|WHERE|AND|OR|NOT|ORDER|BY|ASC|DESC|GROUP|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|ALTER|ADD|PRIMARY|KEY|FOREIGN|REFERENCES|JOIN|INNER|LEFT|ON|AS|LIKE|IN|BETWEEN|IS|NULL|DISTINCT|COUNT|SUM|AVG|MIN|MAX|LIMIT|INTEGER|TEXT|REAL|VARCHAR|INT|DATE|CHAR|BOOLEAN|FLOAT)\b/g;
function hlSql(src){
  /* строки в кавычках и комментарии -- — отдельно, иначе экранированная кавычка &#39; ломается подсветкой чисел */
  return String(src).split(/('(?:[^']|'')*'|--[^\n]*)/).map((part, i) => i % 2 ? `<span class="${part.startsWith('--') ? 'cm' : 'st'}">${esc(part)}</span>`
    : esc(part).replace(SQLKW,'<span class="kw">$1</span>').replace(/(^|[^&#\w])(\d+(?:\.\d+)?)\b/g,'$1<span class="nu">$2</span>')).join('');
}
function hlCss(src){
  return esc(src).replace(/(\/\*[\s\S]*?\*\/)/g,'<span class="cm">$1</span>').replace(/([a-z-]+)(\s*:)/g,'<span class="at">$1</span>$2').replace(/(^|[^&#\w])(#[0-9a-fA-F]{3,6}\b|\d+(?:px|em|%|rem)?\b)/g,'$1<span class="nu">$2</span>');
}
function highlight(src, lang){
  if (lang === 'html') return hlHtml(src);
  if (lang === 'sql') return hlSql(src);
  if (lang === 'css') return hlCss(src);
  if (lang === 'text') return esc(src);
  return hlPy(src);
}
ENT.highlight = highlight;
function codeBlock(src, lang){ return h('pre',{class:'code',html:highlight(src, lang)}); }
ENT.codeBlock = codeBlock;
function enhance(root){
  // <pre class="code" data-lang="py"> → подсветка; data-game → встроенная игра
  $$('pre.code[data-lang]', root).forEach(p => { p.innerHTML = highlight(p.textContent.replace(/^\n/,''), p.dataset.lang); });
  $$('table', root).forEach(t => { if (!t.closest('.tw') && !t.classList.contains('tt') && !t.closest('.game')) { const w = h('div',{class:'tw'}); t.replaceWith(w); w.append(t); } });
  $$('[data-game]', root).forEach(el => mountGame(el.dataset.game, el, true));
}
ENT.enhance = enhance;

/* ---------- storage ---------- */
const KEY = 'ent-inf-v1';
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ S = {}; }
S.ans ||= {}; S.seen ||= {}; S.games ||= {}; S.exams ||= []; S.ctests ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} if (ENT.afterSave) ENT.afterSave(); };
ENT.state = S; ENT.save = save;
/* заменить состояние целиком (вход другого ученика, загрузка из облака) */
ENT.replaceState = obj => { Object.keys(S).forEach(k => { if (k !== 'theme') delete S[k]; }); Object.assign(S, obj || {}); S.ans ||= {}; S.seen ||= {}; S.games ||= {}; S.exams ||= []; S.ctests ||= {}; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };

/* ---------- registration ---------- */
ENT.chapter = def => {
  def.topics.forEach((t, i) => {
    t.ch = def; t.idx = i; t.qs ||= [];
    ENT.topics[t.id] = t;
  });
  ENT.chapters[def.id - 1] = def;
};
ENT.game = (id, def) => {
  const g = ENT.games[id] = Object.assign(ENT.games[id] || {}, def, {id});
  const t = g.topic && ENT.topics[g.topic];
  if (t){ t.games ||= []; if (!t.games.includes(id)) t.games.push(id); t.game ||= id; }
};
/* игры темы: сначала основная (t.game), потом остальные */
const topicGames = t => [...new Set([t.game, ...(t.games || [])])].filter(id => id && ENT.games[id]);
ENT.topicGames = topicGames;
/* загрузка файла игры по требованию */
const loading = {};
ENT.loadScript = src => loading[src] ||= new Promise((ok, fail) => {
  const s = document.createElement('script'); s.src = src;
  s.onload = ok; s.onerror = () => { delete loading[src]; s.remove(); fail(new Error('Не загрузился ' + src)); };
  document.head.append(s);
});
ENT.gen = (id, fn) => { ENT.gens[id] = fn; };
/* Короткие конструкторы задач для файлов данных.
   S: одиночный выбор, первый вариант — верный (варианты перемешиваются при показе).
   M: несколько ответов: right[] верные, wrong[] неверные (всего обычно 6).
   P: соответствие: pairs [[левое, правое], ...], x — лишние правые варианты.
   CTX: контекстное задание: текст + несколько S-вопросов. */
ENT.S = (q, o, e, more) => Object.assign({q, o, a:0, e}, more||{});
ENT.M = (q, right, wrong, e, more) => Object.assign({q, o:right.concat(wrong), a:right.map((_,i)=>i), e}, more||{});
ENT.P = (q, m, e, more) => Object.assign({q, m, e}, more||{});
ENT.CTX = (ctx, qs, title) => ({ctx, qs, title});

/* expand a topic's static questions into flat list with ids (контекстные → по одному) */
function flatQs(t){
  if (t._flat) return t._flat;
  const out = [];
  t.qs.forEach((q, i) => {
    if (q.ctx){
      q.qs.forEach((sq, j) => out.push(Object.assign({}, sq, {id:`${t.id}:${i}.${j}`, ctx:q.ctx, ctxTitle:q.title, topic:t, ctxn:j+1, ctxof:q.qs.length})));
    } else out.push(Object.assign({}, q, {id:`${t.id}:${i}`, topic:t}));
  });
  return t._flat = out;
}
ENT.flatQs = flatQs;
const qType = q => q.m ? 'match' : Array.isArray(q.a) ? 'multi' : 'single';
const qPoints = q => qType(q) === 'single' ? 1 : 2;

function topicStats(t){
  const qs = flatQs(t); let done=0, ok=0;
  qs.forEach(q => { const a = S.ans[q.id]; if (a){ done++; if (a.s === 1) ok++; } });
  return {n:qs.length, done, ok};
}
function chapterStats(c){
  let n=0, done=0, ok=0;
  c.topics.forEach(t => { const s = topicStats(t); n+=s.n; done+=s.done; ok+=s.ok; });
  return {n, done, ok};
}
ENT.topicStats = topicStats;

/* ---------- question rendering ---------- */
/* q: {q, c?, lang?, o, a, e} | multi: a=[...] | match: m=[[left,right]...], x=[extra rights] */
function renderQ(q, opts={}){
  const type = qType(q);
  const mode = opts.mode || 'instant';   // instant | exam
  const card = h('div',{class:'q', id: opts.anchor || null});
  const meta = h('div',{class:'qm'});
  if (opts.num != null) meta.append(h('b',{},`Задача ${opts.num}`));
  if (opts.showTopic && q.topic) meta.append(h('span',{},`${q.topic.id.replace('-','.')} · ${q.topic.title}`));
  if (type === 'multi') meta.append(h('span',{class:'pill acc'},'один или несколько ответов · 2 балла'));
  if (type === 'match') meta.append(h('span',{class:'pill acc'},'на соответствие · 2 балла'));
  if (q.ctx) meta.append(h('span',{class:'pill'},`контекстное ${q.ctxn}/${q.ctxof}`));
  if (q.gen) meta.append(h('span',{class:'pill gen-badge'},'новая задача каждый раз'));
  const prev = S.ans[q.id];
  if (mode === 'instant' && prev && !q.gen) meta.append(h('span',{class:'pill',style:`color:var(${prev.s===1?'--ok':prev.s===0.5?'--warn':'--bad'})`}, prev.s===1?'решено верно':prev.s===0.5?'частично':'была ошибка'));
  card.append(meta);
  if (q.ctx) card.append(h('div',{class:'ctx',html:(q.ctxTitle?`<b>${q.ctxTitle}</b><br>`:'') + q.ctx}));
  card.append(h('div',{class:'qt',html:q.q}));
  if (q.c) card.append(codeBlock(q.c, q.lang));
  const state = {sel: type==='single' ? null : type==='multi' ? new Set() : [], done:false, score:0};
  card._state = state; card._q = q;
  const fb = h('div');
  const act = h('div',{class:'qact'});

  const finish = (score) => {
    state.done = true; state.score = score; card.classList.add('done');
    if (!q.gen && q.id){ S.ans[q.id] = {s:score, t:Date.now()}; save(); }
    if (opts.onAnswer) opts.onAnswer(score);
  };
  const explain = (score) => {
    if (mode !== 'instant' && !opts.reveal) return;
    const cls = score===1?'ok':score===0.5?'part':'bad';
    const title = score===1?'Верно!':score===0.5?'Частично верно (1 балл из 2)':'Неверно';
    fb.className = 'fb ' + cls;
    const opt = i => '<b>' + (q.html ? q.o[i] : esc(q.o[i])) + '</b>';
    let right = '';
    if (score < 1 && type === 'single') right = `<div class="fb-ans">Правильный ответ: ${opt(q.a)}</div>`;
    if (score < 1 && type === 'multi') right = `<div class="fb-ans">Правильные ответы: ${q.a.map(opt).join(', ')}</div>`;
    const e = q.e || (q.id && EXPL[q.id] ? fmtExpl(EXPL[q.id]) : '');
    fb.innerHTML = `<b>${title}</b>${right}${e ? `<div class="fb-e">${e}</div>` : ''}`;
  };

  if (type === 'single' || type === 'multi'){
    let order = q.o.map((_, i) => i);
    if (q.shuffle !== false && opts.shuffleOpts !== false) order = shuffle(order);
    const isMono = q.mono || (q.c && q.o.every(o => String(o).length < 24));
    const box = h('div',{class:'opts' + (isMono?' mono':'') + (q.o.length>4 && q.o.every(o=>String(o).length<28)?' two':'')});
    const btns = [];
    order.forEach((oi, k) => {
      const b = h('button',{class:'opt' + (type==='multi'?' multi':''), type:'button'},
        h('span',{class:'l'}, LET[k]), h('span',{class:'v', html: q.html ? q.o[oi] : esc(q.o[oi])}));
      b._oi = oi;
      b.addEventListener('click', () => {
        if (state.done) return;
        if (type === 'single'){
          state.sel = oi;
          btns.forEach(x => x.classList.toggle('sel', x._oi === oi));
          if (mode === 'instant') check();
          else { finishExam(); }
        } else {
          state.sel.has(oi) ? state.sel.delete(oi) : state.sel.add(oi);
          b.classList.toggle('sel');
          if (mode !== 'instant') finishExam();
        }
      });
      btns.push(b); box.append(b);
    });
    card.append(box);
    const scoreOf = () => {
      if (type === 'single') return state.sel === q.a ? 1 : 0;
      const right = new Set(q.a); let err = 0;
      for (const s of state.sel) if (!right.has(s)) err++;
      for (const r of right) if (!state.sel.has(r)) err++;
      return err === 0 ? 1 : err === 1 ? 0.5 : 0;
    };
    const paint = () => {
      const right = new Set(type==='single'?[q.a]:q.a);
      btns.forEach(b => {
        b.classList.remove('sel');
        const chosen = type==='single' ? state.sel === b._oi : state.sel.has(b._oi);
        if (right.has(b._oi)) b.classList.add(chosen ? 'ok' : (type==='multi' ? 'miss' : 'ok'));
        else if (chosen) b.classList.add('bad');
      });
    };
    const check = () => { const sc = scoreOf(); paint(); finish(sc); explain(sc); };
    const finishExam = () => { state.answered = type==='single' ? state.sel!=null : state.sel.size>0; state.score = scoreOf(); if (opts.onPick) opts.onPick(); };
    card._reveal = () => { paint(); state.done = true; card.classList.add('done'); explain(state.score); };
    card._score = () => scoreOf();
    if (type === 'multi' && mode === 'instant'){
      const cb = h('button',{class:'btn pri',type:'button'},'Проверить');
      cb.addEventListener('click', () => { if (!state.sel.size) return ENT.toast('Выберите хотя бы один вариант'); cb.remove(); check(); });
      act.append(cb, h('span',{class:'small muted'},'Правильных ответов может быть несколько'));
    }
  } else {
    // match
    const rights = q.m.map(p => p[1]);
    const pool = shuffle([...new Set(rights.concat(q.x || []))]);
    const box = h('div',{class:'match'});
    const sels = [];
    q.m.forEach((p, i) => {
      const s = h('select',{}, h('option',{value:''},'— выберите —'), ...pool.map(r => h('option',{value:r}, toText(r))));
      s.addEventListener('change', () => { state.sel[i] = s.value; if (mode !== 'instant'){ state.answered = state.sel.filter(Boolean).length>0; state.score = scoreOf(); if (opts.onPick) opts.onPick(); } });
      sels.push(s);
      const row = h('div',{class:'mrow'}, h('div',{class:'ml',html:`<b>${i+1}.</b> ${p[0]}`}), s);
      box.append(row);
    });
    card.append(box);
    const scoreOf = () => { let err = 0; q.m.forEach((p,i)=>{ if (state.sel[i] !== p[1]) err++; }); return err===0?1:err===1?0.5:0; };
    const paint = () => q.m.forEach((p,i) => {
      const s = sels[i]; s.disabled = true; const ok = state.sel[i] === p[1];
      s.classList.add(ok ? 'ok' : 'bad');
      if (!ok) s.parentNode.append(h('div',{class:'right'},'✓ ' + toText(p[1])));
    });
    card._reveal = () => { paint(); state.done = true; card.classList.add('done'); explain(state.score); };
    card._score = () => scoreOf();
    if (mode === 'instant'){
      const cb = h('button',{class:'btn pri',type:'button'},'Проверить');
      cb.addEventListener('click', () => {
        if (state.sel.filter(Boolean).length < q.m.length) return ENT.toast('Сопоставьте все пункты');
        cb.remove(); const sc = scoreOf(); paint(); finish(sc); explain(sc);
      });
      act.append(cb);
    }
  }
  card.append(act, fb);
  if (q.gen && mode === 'instant' && opts.regen){
    const nb = h('button',{class:'btn ghost small',type:'button'},'↻ Другая задача');
    nb.addEventListener('click', () => { card.replaceWith(opts.regen()); });
    act.append(nb);
  }
  return card;
}
ENT.renderQ = renderQ;

function makeGenQ(gid, topic){
  const g = ENT.gens[gid]; if (!g) return null;
  const q = g(); q.gen = gid; q.topic = topic; q.id = null;
  if (q.o && q.a == null) throw new Error('gen without answer ' + gid);
  return q;
}
ENT.makeGenQ = makeGenQ;

/* ---------- routing ---------- */
const app = () => $('#app');
const routes = [];
const route = (re, fn) => routes.push([re, fn]);
function go(){
  const hash = decodeURIComponent(location.hash.slice(1)) || '/';
  for (const [re, fn] of routes){
    const m = hash.match(re);
    if (m){
      cleanup(); const el = app(); el.innerHTML = '';
      fn(el, ...m.slice(1));
      $$('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') !== '#/' && hash.startsWith(a.getAttribute('href').slice(1))));
      if (!hash.includes('?keep')) window.scrollTo(0,0);
      return;
    }
  }
  location.hash = '#/';
}
let cleanups = [];
ENT.onLeave = fn => cleanups.push(fn);
function cleanup(){ cleanups.forEach(f => { try{f();}catch(e){} }); cleanups = []; }
window.addEventListener('hashchange', go);

const setAcc = c => { document.documentElement.style.setProperty('--acc', c ? c.color : '#4f5bd5'); document.documentElement.style.setProperty('--acc2', c ? `color-mix(in srgb, ${c.color} 12%, var(--card))` : ''); };

/* ---------- pages ---------- */
route(/^\/$/, el => {
  setAcc(null); document.title = 'Информатика ЕНТ — разделы, теория, тесты, игры';
  let n=0, done=0, ok=0, topics=0;
  ENT.chapters.forEach(c => { const s = chapterStats(c); n+=s.n; done+=s.done; ok+=s.ok; topics+=c.topics.length; });
  const pct = n ? Math.round(done/n*100) : 0;
  el.append(h('div',{class:'wrap'},
    h('section',{class:'hero'},
      h('div',{},
        h('h1',{html:'Информатика<br>к <em>ЕНТ</em> без лишнего'}),
        h('p',{},`10 разделов, ${topics} тем: короткая теория как в учебнике, тесты всех форматов ЕНТ и мини-игры, которые объясняют сложное.`),
        h('div',{class:'row'},
          h('a',{class:'btn pri',href:'#/c/1'},'Начать с 1 раздела'),
          h('a',{class:'btn',href:'#/exam'},'Пробный ЕНТ · 40 заданий'),
          h('a',{class:'btn ghost',href:'#/games'},'Игры'))),
      h('div',{class:'stat'},
        h('div',{class:'small muted'},'Мой прогресс'),
        h('div',{class:'big'}, `${pct}%`),
        h('div',{class:'bar',style:'margin-top:12px'}, h('i',{style:`width:${pct}%`})),
        h('div',{class:'grid3'},
          h('div',{},h('b',{},String(done)),h('span',{},'решено задач')),
          h('div',{},h('b',{},done?Math.round(ok/done*100)+'%':'—'),h('span',{},'точность')),
          h('div',{},h('b',{},String(n)),h('span',{},'задач в банке'))))),
    h('div',{class:'sec-h'}, h('h2',{},'Разделы'), h('span',{class:'muted small'},'по учебнику EduCon')),
    h('div',{class:'chapters'}, ENT.chapters.map(c => {
      const s = chapterStats(c), p = s.n ? Math.round(s.done/s.n*100) : 0;
      const a = h('a',{class:'ch',href:`#/c/${c.id}`,style:`--acc:${c.color};--acc2:color-mix(in srgb, ${c.color} 12%, var(--card))`},
        h('div',{class:'ico'}, c.icon),
        h('div',{class:'n'}, String(c.id)),
        h('h3',{}, c.title),
        h('div',{class:'small muted'}, c.topics.map(t=>t.title).slice(0,4).join(' · ') + (c.topics.length>4?' …':'')),
        h('div',{class:'bar'}, h('i',{style:`width:${p}%`})),
        h('div',{class:'meta'}, h('span',{},`${c.topics.length} ${plural(c.topics.length,['тема','темы','тем'])}`), h('span',{},`${s.done}/${s.n} задач`)));
      return a;
    })),
    h('div',{class:'sec-h'}, h('h2',{},'Мини-игры'), h('a',{href:'#/games',class:'small'},'все игры →')),
    gamesGrid(Object.values(ENT.games).filter(g => g.featured)),
  ));
});

/* игры раздела по порядку тем; игры без темы — в конце */
const byTopic = list => list.slice().sort((a, b) => (a.topic ? +a.topic.split('-')[1] : 99) - (b.topic ? +b.topic.split('-')[1] : 99));
function gamesGrid(list){
  return h('div',{class:'games'}, list.map(g => h('a',{class:'gm',href:`#/g/${g.id}`}, h('div',{class:'e'}, g.emoji||'🎮'), h('div',{}, h('b',{},g.title), h('span',{}, g.short||'')))));
}

route(/^\/c\/(\d+)$/, (el, cid) => {
  const c = ENT.chapters[cid-1]; if (!c) return location.hash = '#/';
  setAcc(c); document.title = `${c.id}. ${c.title} — Информатика ЕНТ`;
  const s = chapterStats(c);
  const gamesHere = byTopic(Object.values(ENT.games).filter(g => g.chapter == c.id));
  el.append(h('div',{class:'wrap'},
    h('div',{class:'crumbs'}, h('a',{href:'#/'},'Главная'), '›', h('span',{},`Раздел ${c.id}`)),
    h('div',{class:'chhead'}, h('div',{class:'n'}, String(c.id)), h('div',{}, h('div',{class:'pill acc'}, `Раздел ${c.id} · ${s.n} задач`), h('h1',{style:'margin-top:10px'}, c.title))),
    c.intro ? h('p',{class:'muted',style:'max-width:70ch;margin:-6px 0 22px',html:c.intro}) : null,
    h('div',{class:'row',style:'margin-bottom:22px'},
      h('a',{class:'btn pri',href:`#/t/${c.topics[0].id}`},'Начать изучение'),
      h('a',{class:'btn',href:`#/ctest/${c.id}`},'Тест по разделу (20 заданий)')),
    h('div',{class:'topics'}, c.topics.map(t => {
      const ts = topicStats(t), p = ts.n ? Math.round(ts.done/ts.n*100) : 0;
      return h('a',{class:'tp',href:`#/t/${t.id}`},
        h('div',{class:'k'}, t.id.replace('-','.')),
        h('div',{}, h('b',{}, t.title), h('div',{class:'tags'},
          t.extra ? h('span',{class:'pill'},'дополнительно к ЕНТ') : null,
          h('span',{class:'pill'}, `${ts.n}${t.gen&&t.gen.length?'+∞':''} ${plural(ts.n,['задача','задачи','задач'])}`),
          topicGames(t).length ? h('span',{class:'pill acc'}, topicGames(t).length > 1 ? `🎮 ${topicGames(t).length} игры` : '🎮 игра') : null)),
        h('div',{class:'pr'}, h('div',{class:'bar'}, h('i',{style:`width:${p}%`})), h('div',{class:'small muted',style:'margin-top:4px'}, `${ts.done}/${ts.n} решено`)));
    })),
    gamesHere.length ? [h('div',{class:'sec-h'}, h('h2',{},'Игры раздела')), gamesGrid(gamesHere)] : null
  ));
});

route(/^\/t\/([\d]+-[\d]+)(?:\/(\w+))?/, (el, tid, tab) => {
  const t = ENT.topics[tid]; if (!t) return location.hash = '#/';
  const c = t.ch; setAcc(c);
  document.title = `${t.title} — Информатика ЕНТ`;
  S.seen[tid] = 1; save();
  tab ||= 'theory';
  const prevT = c.topics[t.idx-1] || (ENT.chapters[c.id-2] && ENT.chapters[c.id-2].topics.slice(-1)[0]);
  const nextT = c.topics[t.idx+1] || (ENT.chapters[c.id] && ENT.chapters[c.id].topics[0]);
  const flat = flatQs(t);
  const genCount = (t.gen||[]).length;
  const side = h('aside',{class:'side'}, h('h4',{}, `Раздел ${c.id}`), h('a',{href:`#/c/${c.id}`,style:'font-weight:600;color:var(--ink)'}, c.title),
    h('div',{style:'height:8px'}),
    c.topics.map(x => { const st = topicStats(x); return h('a',{href:`#/t/${x.id}`,class: x===t?'on':''}, h('span',{class:'d' + (st.n&&st.done===st.n?' f':st.done?' p':'')}), h('span',{}, `${x.id.replace('-','.')} ${x.title}`)); }));
  const body = h('div',{});
  const tabs = h('div',{class:'tabs'});
  const tabDefs = [['theory','Теория'],['test','Тест', `${flat.length}${genCount?' +∞':''}`]];
  const tg = topicGames(t);
  if (tg.length) tabDefs.push(['game', tg.length > 1 ? 'Игры' : 'Игра', tg.length > 1 ? String(tg.length) : null]);
  tabDefs.forEach(([k, label, cnt]) => tabs.append(h('button',{class: k===tab?'on':'', onclick:()=>{ location.hash = `#/t/${tid}/${k}?keep`; }}, label, cnt ? h('span',{}, cnt) : null)));
  const content = h('div',{});
  body.append(
    h('div',{class:'crumbs'}, h('a',{href:'#/'},'Главная'), '›', h('a',{href:`#/c/${c.id}`},`Раздел ${c.id}`), '›', h('span',{}, t.id.replace('-','.'))),
    h('div',{class:'thead'}, h('div',{class:'row'}, h('span',{class:'pill acc'}, `Тема ${t.id.replace('-','.')}`), t.extra ? h('span',{class:'pill'},'дополнительно к ЕНТ') : null), h('h1',{}, t.title)),
    tabs, content,
    h('div',{class:'row',style:'margin-top:34px;border-top:1px solid var(--line);padding-top:18px'},
      prevT ? h('a',{class:'btn ghost',href:`#/t/${prevT.id}`}, '← ' + prevT.title) : null, h('div',{class:'sp'}),
      tab==='theory' ? h('a',{class:'btn pri',href:`#/t/${tid}/test`}, 'К тесту →') : nextT ? h('a',{class:'btn pri',href:`#/t/${nextT.id}`}, nextT.title + ' →') : null)
  );
  el.append(h('div',{class:'wrap'}, h('div',{class:'tlay'}, side, body)));
  if (tab === 'theory'){
    const th = h('div',{class:'th',html:t.theory || '<p class="muted">Теория скоро появится.</p>'});
    content.append(th); enhance(th);
    if (tg.length) content.append(h('div',{class:'note',style:'margin-top:22px'}, tg.length > 1 ? '🎮 Закрепите тему в играх: ' : '🎮 Закрепите тему в игре: ',
      tg.map((id, i) => [i ? ', ' : '', h('a',{href:`#/t/${tid}/game/${id}`}, ENT.games[id].title)])));
  } else if (tab === 'game'){
    const want = (location.hash.match(/\/game\/([\w-]+)/) || [])[1];
    let cur = tg.includes(want) ? want : tg[0];
    const g = h('div');
    if (tg.length > 1){
      const sel = h('div',{class:'gsel',role:'tablist'});
      const pick = id => { cur = id; $$('button', sel).forEach(b => b.classList.toggle('on', b.dataset.g === id)); mountGame(id, g); };
      tg.forEach(id => sel.append(h('button',{type:'button',class:id === cur ? 'on' : '','data-g':id,onclick:() => pick(id)}, h('span',{}, ENT.games[id].emoji || '🎮'), ENT.games[id].title)));
      content.append(sel);
    }
    content.append(g); mountGame(cur, g);
  } else {
    content.append(testList(t));
  }
});

function testList(t){
  const wrap = h('div');
  const flat = flatQs(t);
  let filter = 'all', shuffled = false, order = flat;
  const tools = h('div',{class:'qtools'});
  const seg = h('div',{class:'seg'});
  [['all','Все'],['new','Нерешённые'],['bad','Мои ошибки']].forEach(([k,l]) => seg.append(h('button',{class:k===filter?'on':'',onclick:e=>{filter=k;$$('button',seg).forEach(b=>b.classList.remove('on'));e.currentTarget.classList.add('on');draw();}}, l)));
  const stat = h('span',{class:'small muted'});
  tools.append(seg, h('button',{class:'btn',onclick:()=>{order = shuffle(flat); shuffled=true; draw();}},'Перемешать'),
    h('button',{class:'btn ghost',onclick:()=>{ if(!confirmReset()) return; flat.forEach(q=>delete S.ans[q.id]); save(); draw(); }},'Сбросить'), h('div',{class:'sp'}), stat);
  const list = h('div');
  wrap.append(tools, list);
  function draw(){
    list.innerHTML = '';
    const s = topicStats(t);
    stat.textContent = `решено ${s.done} из ${s.n} · верно ${s.ok}`;
    let items = order.filter(q => filter==='all' || (filter==='new' ? !S.ans[q.id] : (S.ans[q.id] && S.ans[q.id].s < 1)));
    if (!items.length && !(t.gen||[]).length) list.append(h('div',{class:'empty'}, filter==='bad' ? 'Ошибок нет — отлично!' : 'Здесь пусто.'));
    // генераторы — в начале, если есть
    if (filter !== 'bad' && t.gen && t.gen.length){
      list.append(h('h3',{style:'font-size:17px;margin:4px 0 12px'}, 'Тренажёр: бесконечные задачи'));
      t.gen.forEach(gid => {
        const mk = () => renderQ(makeGenQ(gid, t), {mode:'instant', shuffleOpts:true, regen: mk});
        list.append(mk());
      });
      if (items.length) list.append(h('h3',{style:'font-size:17px;margin:22px 0 12px'}, 'Задачи в формате ЕНТ'));
    }
    items.forEach((q, i) => list.append(renderQ(q, {num: flat.indexOf(q)+1, mode:"instant", onAnswer: () => { const s = topicStats(t); stat.textContent = `решено ${s.done} из ${s.n} · верно ${s.ok}`; }})));
  }
  draw();
  return wrap;
}
const confirmReset = () => true; // без модальных окон: сброс сразу

/* ---------- exam / chapter test ---------- */
function allQs(filterFn){
  const out = [];
  ENT.chapters.forEach(c => c.topics.forEach(t => flatQs(t).forEach(q => { if (!filterFn || filterFn(q)) out.push(q); })));
  return out;
}
function buildExam(){
  // структура профильного предмета ЕНТ: 25 одиночный выбор + 5 контекстных + 5 соответствие + 5 множественный выбор = 50 баллов
  const all = allQs(q => !q.noexam);
  const singles = all.filter(q => qType(q)==='single' && !q.ctx);
  const matches = all.filter(q => qType(q)==='match');
  const multis = all.filter(q => qType(q)==='multi');
  // контекст: группы
  const groups = {};
  all.filter(q => q.ctx).forEach(q => { const k = q.id.split('.')[0]; (groups[k] ||= []).push(q); });
  // одиночные — равномерно по разделам
  const byCh = {};
  singles.forEach(q => (byCh[q.topic.ch.id] ||= []).push(q));
  const chs = Object.keys(byCh);
  const picked = new Set(); const S25 = [];
  let guard = 0;
  while (S25.length < 25 && guard++ < 2000){
    for (const cid of shuffle(chs)){
      if (S25.length >= 25) break;
      const q = pick(byCh[cid]); if (!picked.has(q)){ picked.add(q); S25.push(q); }
    }
  }
  let ctx = [];
  for (const g of shuffle(Object.values(groups))){ if (ctx.length >= 5) break; ctx = ctx.concat(g.slice(0, 5 - ctx.length)); }
  return [...shuffle(S25), ...ctx, ...shuffle(matches).slice(0,5), ...shuffle(multis).slice(0,5)];
}
function buildChapterTest(c){
  const all = allQs(q => q.topic.ch === c && !q.ctx);
  const sing = shuffle(all.filter(q=>qType(q)==='single')).slice(0,14);
  const rest = shuffle(all.filter(q=>qType(q)!=='single')).slice(0,6);
  return shuffle(sing.concat(rest)).slice(0,20);
}

function runTest(el, title, qs, minutes, onDone){
  let cur = 0, finished = false;
  const cards = qs.map((q, i) => renderQ(q, {num:i+1, mode:'exam', showTopic:true, anchor:`q${i+1}`, onPick:()=>{ paintNav(); }}));
  const nav = h('div',{class:'qnav'}, qs.map((q,i) => h('button',{onclick:()=>{ cards[i].scrollIntoView({behavior:'smooth',block:'start'}); }}, String(i+1))));
  const timer = h('span',{class:'timer'});
  const finishBtn = h('button',{class:'btn pri',onclick:()=>finish()},'Завершить');
  const total = qs.reduce((s,q)=>s+qPoints(q),0);
  const head = h('div',{class:'exam-top'}, h('b',{}, title), minutes ? timer : null, h('div',{class:'sp'}), finishBtn);
  const res = h('div');
  el.append(h('div',{class:'wrap'}, res, head, h('div',{style:'margin-bottom:16px'}, nav), h('div',{}, cards)));
  function paintNav(){ $$('button', nav).forEach((b,i)=>{ const st = cards[i]._state; b.classList.toggle('a', !!st.answered); }); }
  let end = minutes ? Date.now() + minutes*60000 : 0, iv;
  if (minutes){
    const tick = () => { const left = Math.max(0, end - Date.now()); const m = Math.floor(left/60000), s = Math.floor(left/1000)%60; timer.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; if (!left) finish(); };
    tick(); iv = setInterval(tick, 1000); ENT.onLeave(() => clearInterval(iv));
  }
  function finish(){
    if (finished) return; finished = true; clearInterval(iv);
    let pts = 0;
    cards.forEach((c, i) => {
      const q = qs[i]; const st = c._state;
      const sc = st.answered ? c._score() : 0; st.score = sc;
      pts += sc * qPoints(q);
      if (q.id){ S.ans[q.id] = {s:sc, t:Date.now()}; }
      c._reveal();
      const b = $$('button', nav)[i]; b.classList.remove('a'); b.classList.add(sc===1?'ok':sc===0.5?'part':'bad');
    });
    save();
    finishBtn.remove();
    const pct = Math.round(pts/total*100);
    res.append(h('div',{class:'result'}, h('div',{class:'muted'}, title), h('div',{class:'big'}, `${pts} / ${total}`), h('div',{class:'muted',style:'margin:6px 0 16px'}, `${pct}% · ${pct>=85?'Отличный результат!':pct>=60?'Хорошо, но есть что подтянуть':'Повторите теорию тем с ошибками'}`),
      h('div',{class:'row',style:'justify-content:center'}, h('button',{class:'btn pri',onclick:()=>go()},'Пройти ещё раз'), h('a',{class:'btn',href:'#/mistakes'},'Работа над ошибками'))));
    if (onDone) onDone(pts, total);
    window.scrollTo({top:0,behavior:'smooth'});
  }
}

route(/^\/exam$/, el => {
  setAcc(null); document.title = 'Пробный ЕНТ по информатике';
  const best = S.exams.length ? Math.max(...S.exams.map(e=>e.p)) : null;
  el.append(h('div',{class:'wrap'}, h('div',{class:'intro'},
    h('div',{class:'pill acc'},'Пробный ЕНТ'),
    h('h1',{style:'font-size:clamp(30px,4vw,44px);margin:12px 0'},'Профильный предмет: информатика'),
    h('p',{class:'muted'},'Тест собирается случайно из всего банка задач по структуре ЕНТ:'),
    h('ul',{}, h('li',{},'25 заданий с выбором одного ответа — по 1 баллу'), h('li',{},'5 контекстных заданий (текст + вопросы) — по 1 баллу'), h('li',{},'5 заданий на установление соответствия — по 2 балла'), h('li',{},'5 заданий с выбором одного или нескольких ответов — по 2 балла (1 ошибка = 1 балл)')),
    h('p',{},'Итого ', h('b',{},'40 заданий, 50 баллов'), '. Время — 60 минут. Ответы и разбор показываются после завершения.'),
    best != null ? h('p',{class:'muted'}, `Лучший результат: ${best} из 50 · попыток: ${S.exams.length}`) : null,
    h('button',{class:'btn pri',onclick:()=>{ el.innerHTML=''; runTest(el, 'Пробный ЕНТ', buildExam(), 60, (p)=>{ S.exams.push({p, t:Date.now()}); save(); }); }}, 'Начать тест'))));
});

route(/^\/ctest\/(\d+)$/, (el, cid) => {
  const c = ENT.chapters[cid-1]; if (!c) return; setAcc(c);
  document.title = `Тест: ${c.title}`;
  runTest(el, `Раздел ${c.id}: тест`, buildChapterTest(c), 0, (p, max) => { (S.ctests[c.id] ||= []).push({p, max, t:Date.now()}); save(); });
});

route(/^\/mistakes$/, el => {
  setAcc(null); document.title = 'Работа над ошибками';
  const qs = allQs(q => S.ans[q.id] && S.ans[q.id].s < 1);
  el.append(h('div',{class:'wrap',style:'max-width:860px'},
    h('h1',{style:'font-size:34px;margin-bottom:8px'},'Работа над ошибками'),
    h('p',{class:'muted'}, qs.length ? `${qs.length} ${plural(qs.length,['задача','задачи','задач'])} с ошибками. Решите их заново — верный ответ уберёт задачу из списка.` : 'Ошибок пока нет. Решайте тесты — задачи с ошибками появятся здесь.'),
    qs.map((q,i) => renderQ(q, {num:i+1, mode:'instant', showTopic:true, shuffleOpts:true}))));
});

route(/^\/games$/, el => {
  setAcc(null); document.title = 'Мини-игры — Информатика ЕНТ';
  el.append(h('div',{class:'wrap'}, h('h1',{style:'font-size:clamp(30px,4vw,44px);margin-bottom:8px'},'Мини-игры'), h('p',{class:'muted',style:'margin-bottom:24px'},'Играйте и разбирайтесь: каждая игра закрывает тему, которая встречается на ЕНТ.'),
    ENT.chapters.map(c => { const gs = byTopic(Object.values(ENT.games).filter(g => g.chapter == c.id)); return gs.length ? [h('div',{class:'sec-h'}, h('h2',{style:'font-size:19px'}, `${c.id}. ${c.title}`)), gamesGrid(gs)] : null; })));
});

route(/^\/g\/([\w-]+)$/, (el, gid) => {
  const g = ENT.games[gid]; if (!g) return location.hash = '#/games';
  const c = ENT.chapters[g.chapter-1]; setAcc(c);
  document.title = `${g.title} — игра`;
  const box = h('div');
  el.append(h('div',{class:'wrap',style:'max-width:900px'},
    h('div',{class:'crumbs'}, h('a',{href:'#/games'},'Игры'), '›', h('span',{}, g.title)),
    box,
    g.topic ? h('p',{class:'small muted'}, 'Теория: ', h('a',{href:`#/t/${g.topic}`}, ENT.topics[g.topic] ? ENT.topics[g.topic].title : g.topic)) : null));
  mountGame(gid, box);
});

function mountGame(gid, el, inline){
  const g = ENT.games[gid];
  if (!g){ el.innerHTML = ''; return; }
  const box = h('div',{class:'game'});
  box.append(h('div',{class:'gh'}, h('span',{style:'font-size:24px'}, g.emoji||'🎮'), h('h3',{}, g.title), inline ? h('a',{class:'pill acc',href:`#/g/${gid}`},'на весь экран') : null));
  if (g.desc) box.append(h('p',{class:'gdesc',html:g.desc}));
  const stage = h('div'); box.append(stage);
  el.replaceChildren(box);
  const run = () => {
    try { g.mount(stage, {save: (k,v)=>{ S.games[gid+':'+k]=v; save(); }, load: k => S.games[gid+':'+k]}); }
    catch(e){ console.error(e); stage.textContent = 'Ошибка игры: ' + e.message; }
  };
  if (g.mount) return run();
  if (!g.src){ stage.textContent = 'Игра скоро появится.'; return; }
  stage.append(h('div',{class:'kg-load'}, h('span',{class:'kg-spin'}), 'Загружаем игру…'));
  ENT.loadScript(g.src).then(() => {
    if (!stage.isConnected) return;
    stage.replaceChildren();
    if (g.mount) run(); else stage.textContent = 'Не удалось запустить игру.';
  }, () => {
    if (!stage.isConnected) return;
    stage.replaceChildren(h('div',{class:'kg-load'}, 'Не удалось загрузить игру. Проверьте интернет. ', h('button',{class:'btn',type:'button',onclick:() => mountGame(gid, el, inline)},'Повторить')));
  });
}
ENT.mountGame = mountGame;

/* ---------- theme & boot ---------- */
const th = S.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = th;
ENT.toggleTheme = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; S.theme = n; save(); };
ENT.route = route; ENT.setAcc = setAcc; ENT.go = go; ENT.chapterStats = chapterStats;
ENT.start = () => {
  ENT.chapters = ENT.chapters.filter(Boolean);
  if (ENT.beforeStart) ENT.beforeStart();
  go();
};
})();
