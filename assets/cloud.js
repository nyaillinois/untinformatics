/* Учётные записи (Supabase): регистрация учеников, вход, синхронизация прогресса,
   панель учителя. Работает, только если в cloud-config.js указаны url и key;
   без них сайт работает как раньше, прогресс хранится только в браузере. */
(function(){
'use strict';
const {h, esc, toast, plural} = ENT;
const CFG = Object.assign({}, window.ENT_CLOUD);
/* адрес проекта без хвостов вроде /rest/v1/ (частая ошибка при копировании) */
CFG.url = String(CFG.url || '').trim().replace(/\/(rest|auth)\/v1.*$/i, '').replace(/\/+$/, '');
CFG.key = String(CFG.key || '').trim();
const ON = !!(CFG.url && CFG.key && /^https:\/\//.test(CFG.url));
const DOMAIN = 'ent-inf.kz';             // логин превращается в техническую почту login@ent-inf.kz (письма не отправляются)
const C = ENT.cloud = {on:ON, user:null, profile:null, ready:false};
let sb = null;

/* ---------- утилиты ---------- */
const loginToEmail = l => `${l.toLowerCase()}@${DOMAIN}`;
const LOGIN_RE = /^[a-z0-9_.-]{3,30}$/i;
const ago = t => {
  if (!t) return '—';
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 90) return 'только что';
  if (s < 3600) return `${Math.round(s / 60)} мин назад`;
  if (s < 86400) return `${Math.round(s / 3600)} ч назад`;
  const d = Math.round(s / 86400);
  return d < 31 ? `${d} ${plural(d, ['день','дня','дней'])} назад` : new Date(t).toLocaleDateString('ru');
};
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const ERR = m => {
  m = String(m || '');
  if (/already registered|already exists|duplicate/i.test(m)) return 'Такой логин уже занят. Придумайте другой.';
  if (/invalid login credentials/i.test(m)) return 'Неверный логин или пароль.';
  if (/password should be at least|weak password|password.*characters/i.test(m)) return 'Пароль слишком короткий: нужно не меньше 6 символов.';
  if (/email not confirmed/i.test(m)) return 'Учётная запись не подтверждена. Учитель должен выключить подтверждение email в настройках Supabase.';
  if (/rate limit|too many/i.test(m)) return 'Слишком много попыток. Подождите минуту и попробуйте снова.';
  if (/only admin/i.test(m)) return 'Это может делать только учитель.';
  if (/same.*password|different from the old/i.test(m)) return 'Новый пароль совпадает со старым.';
  if (/failed to fetch|network/i.test(m)) return 'Нет связи с сервером. Проверьте интернет.';
  return m || 'Что-то пошло не так.';
};
/* «Пройден»: решено не меньше 80% задач раздела */
const DONE_AT = 0.8;

/* ---------- прогресс: слияние и сводка ---------- */
function merge(a, b){
  a = a || {}; b = b || {};
  const r = {ans:Object.assign({}, a.ans), seen:Object.assign({}, b.seen, a.seen), games:Object.assign({}, b.games, a.games), exams:[], ctests:{}};
  for (const [k, v] of Object.entries(b.ans || {})) if (!r.ans[k] || (v.t || 0) > (r.ans[k].t || 0)) r.ans[k] = v;
  const uniq = arr => { const m = new Map(); arr.forEach(e => e && m.set(e.t + ':' + e.p, e)); return [...m.values()].sort((x, y) => x.t - y.t); };
  r.exams = uniq([...(a.exams || []), ...(b.exams || [])]);
  new Set([...Object.keys(a.ctests || {}), ...Object.keys(b.ctests || {})]).forEach(c => { r.ctests[c] = uniq([...((a.ctests || {})[c] || []), ...((b.ctests || {})[c] || [])]); });
  return r;
}
function summary(){
  const S = ENT.state; let n = 0, done = 0, ok = 0; const ch = {}, topics = {};
  ENT.chapters.forEach(c => {
    let cn = 0, cd = 0, co = 0;
    c.topics.forEach(t => { const s = ENT.topicStats(t); topics[t.id] = [s.done, s.ok, s.n]; cn += s.n; cd += s.done; co += s.ok; });
    ch[c.id] = [cd, co, cn]; n += cn; done += cd; ok += co;
  });
  const last = Math.max(0, ...Object.values(S.ans).map(a => a.t || 0), ...S.exams.map(e => e.t || 0));
  const ct = {}; Object.entries(S.ctests || {}).forEach(([k, v]) => { if (v.length) ct[k] = {best:Math.max(...v.map(x => x.p)), max:v[v.length - 1].max || 20, n:v.length}; });
  return {v:1, n, done, ok, ch, topics, exams:S.exams.slice(-30), ct, games:Object.keys(S.games || {}).length, last};
}
const payload = () => { const S = ENT.state; return {ans:S.ans, seen:S.seen, games:S.games, exams:S.exams, ctests:S.ctests}; };

/* ---------- синхронизация ---------- */
let pushT = null, pushing = false, again = false;
async function push(){
  if (!sb || !C.user) return;
  if (pushing){ again = true; return; }
  pushing = true;
  try {
    const {error} = await sb.from('progress').upsert({user_id:C.user.id, data:payload(), summary:summary(), updated_at:new Date().toISOString()});
    setSync(error ? 'err' : 'ok');
  } catch(e){ setSync('err'); }
  pushing = false;
  if (again){ again = false; schedule(); }
}
function schedule(){ clearTimeout(pushT); setSync('wait'); pushT = setTimeout(push, 1500); }
window.addEventListener('pagehide', () => { if (pushT){ clearTimeout(pushT); push(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pushT){ clearTimeout(pushT); pushT = null; push(); } });
let syncState = '';
function setSync(s){ syncState = s; const el = document.getElementById('acct'); if (el) el.dataset.sync = s; }

async function afterLogin(user){
  C.user = user;
  const [{data:prof}, {data:prog}] = await Promise.all([
    sb.from('profiles').select('id,login,full_name,grp,role').eq('id', user.id).maybeSingle(),
    sb.from('progress').select('data').eq('user_id', user.id).maybeSingle()]);
  C.profile = prof || {login:(user.email || '').split('@')[0], full_name:'', grp:'', role:'student'};
  const S = ENT.state;
  const remote = (prog && prog.data) || {};
  const local = (S.owner && S.owner !== user.id) ? {} : S;   // чужой локальный прогресс не смешиваем
  const merged = merge(local, remote);
  merged.owner = user.id; merged.theme = S.theme;
  ENT.replaceState(merged);
  ENT.afterSave = schedule;
  await push();
  drawNav();
}

/* ---------- запуск ---------- */
function loadLib(){
  if (window.supabase && window.supabase.createClient) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'assets/vendor/supabase.js'; s.onload = res; s.onerror = () => rej(new Error('lib')); document.head.append(s); });
}
async function init(){
  if (!ON){ C.ready = true; return; }
  try {
    await loadLib();
    sb = window.supabase.createClient(CFG.url, CFG.key, {auth:{persistSession:true, autoRefreshToken:true, storageKey:'ent-inf-auth'}});
    C.sb = sb;
    const {data} = await sb.auth.getSession();
    if (data && data.session) await afterLogin(data.session.user);
  } catch(e){ console.warn('cloud init', e); }
  C.ready = true; drawNav();
  const hs = location.hash;
  if (/^#\/(login|me|admin)/.test(hs) || hs === '' || hs === '#/') ENT.go();
}

/* ---------- навигация ---------- */
function drawNav(){
  const nav = document.querySelector('.nav'); if (!nav || !ON) return;
  let a = document.getElementById('acct');
  if (!a){ a = h('a',{id:'acct',class:'acct'}); nav.insertBefore(a, nav.querySelector('.themeb')); }
  let t = document.getElementById('admlink');
  if (C.user){
    a.href = '#/me'; a.title = 'Мой кабинет';
    a.textContent = (C.profile && (C.profile.full_name || C.profile.login) || 'Кабинет').split(' ')[0];
    if (C.profile && C.profile.role === 'admin'){
      if (!t){ t = h('a',{id:'admlink',href:'#/admin'},'Ученики'); nav.insertBefore(t, a); }
    } else if (t) t.remove();
  } else { a.href = '#/login'; a.textContent = 'Войти'; a.title = ''; if (t) t.remove(); }
  a.dataset.sync = syncState;
  const fs = document.getElementById('foot-save'); if (fs) fs.textContent = C.user ? 'прогресс сохраняется в вашей учётной записи' : 'прогресс сохраняется в этом браузере';
  const hash = location.hash.slice(1);
  [a, t].forEach(x => x && x.classList.toggle('on', hash.startsWith(x.getAttribute('href').slice(1))));
}

/* баннер на главной для тех, кто не вошёл */
function banner(){
  if (!ON || !C.ready || C.user) return;
  const hs = location.hash; if (!(hs === '' || hs === '#/')) return;
  const w = document.querySelector('#app .wrap'); if (!w || w.querySelector('.login-banner')) return;
  w.prepend(h('div',{class:'note login-banner',style:'margin:22px 0 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap'},
    h('span',{}, '👋 Войдите или зарегистрируйтесь, чтобы прогресс сохранялся на любом устройстве и учитель видел ваши результаты.'),
    h('a',{class:'btn pri',href:'#/login',style:'margin-left:auto'},'Войти')));
}
window.addEventListener('hashchange', () => { drawNav(); banner(); });

/* ---------- страница входа / регистрации ---------- */
ENT.route(/^\/login$/, el => {
  ENT.setAcc(null); document.title = 'Вход — Информатика ЕНТ';
  const wrap = h('div',{class:'wrap',style:'max-width:460px'}); el.append(wrap);
  if (!ON){
    wrap.append(h('h1',{style:'font-size:32px;margin:30px 0 10px'},'Вход'), h('p',{class:'muted'},'Учётные записи ещё не подключены. Учителю: откройте файл README.md и выполните шаги из раздела «Регистрация учеников и кабинет учителя».'));
    return;
  }
  if (!C.ready){ wrap.append(h('p',{class:'muted',style:'margin-top:40px'},'Загрузка…')); return; }
  if (C.user){ location.hash = C.profile && C.profile.role === 'admin' ? '#/admin' : '#/me'; return; }
  let mode = 'in';
  const card = h('div',{class:'auth-card'});
  wrap.append(h('h1',{style:'font-size:32px;margin:30px 0 16px'},'Вход и регистрация'), card);
  const draw = () => {
    card.innerHTML = '';
    const seg = h('div',{class:'seg',style:'margin-bottom:16px'},
      h('button',{type:'button',class:mode === 'in' ? 'on' : '',onclick:() => { mode = 'in'; draw(); }},'Вход'),
      h('button',{type:'button',class:mode === 'up' ? 'on' : '',onclick:() => { mode = 'up'; draw(); }},'Регистрация'));
    const field = (id, label, attrs) => h('label',{class:'fld'}, h('span',{}, label), h('input',Object.assign({id, class:'inp', autocomplete:'off'}, attrs)));
    const msg = h('div',{class:'small',style:'min-height:20px;margin-top:8px;color:var(--bad)'});
    const btn = h('button',{class:'btn pri',type:'submit',style:'width:100%;justify-content:center;margin-top:6px'}, mode === 'in' ? 'Войти' : 'Зарегистрироваться');
    const form = h('form',{novalidate:true},
      mode === 'up' ? field('reg-name','Фамилия и имя',{placeholder:'Например: Сейткали Аружан', maxlength:80}) : null,
      mode === 'up' ? field('reg-grp','Класс или группа',{placeholder:'Например: 11А', maxlength:20}) : null,
      field('auth-login','Логин (латиницей)',{placeholder:'aruzhan11', autocapitalize:'none', spellcheck:'false', maxlength:30, autocomplete:'username'}),
      field('auth-pass','Пароль',{type:'password', placeholder:'не меньше 6 символов', autocomplete:mode === 'in' ? 'current-password' : 'new-password'}),
      btn, msg);
    form.addEventListener('submit', async e => {
      e.preventDefault(); msg.textContent = '';
      const login = form.querySelector('#auth-login').value.trim().toLowerCase();
      const pass = form.querySelector('#auth-pass').value;
      if (!LOGIN_RE.test(login)){ msg.textContent = 'Логин: 3–30 символов, латинские буквы, цифры, точка, _ или -.'; return; }
      if (pass.length < 6){ msg.textContent = 'Пароль: не меньше 6 символов.'; return; }
      let name = '', grp = '';
      if (mode === 'up'){
        name = form.querySelector('#reg-name').value.trim().replace(/\s+/g, ' ');
        grp = form.querySelector('#reg-grp').value.trim().toUpperCase().replace(/\s+/g, '');
        if (name.length < 3){ msg.textContent = 'Введите фамилию и имя, чтобы учитель вас узнал.'; return; }
      }
      btn.disabled = true; btn.textContent = 'Подождите…';
      try {
        let res;
        if (mode === 'up') res = await sb.auth.signUp({email:loginToEmail(login), password:pass, options:{data:{login, full_name:name, grp}}});
        else res = await sb.auth.signInWithPassword({email:loginToEmail(login), password:pass});
        if (res.error) throw res.error;
        if (!res.data.session){ msg.textContent = 'Учётная запись создана, но вход не выполнен: учителю нужно выключить «Confirm email» в настройках Supabase (см. README).'; btn.disabled = false; btn.textContent = mode === 'in' ? 'Войти' : 'Зарегистрироваться'; return; }
        await afterLogin(res.data.session.user);
        toast(mode === 'up' ? 'Готово! Вы зарегистрированы' : 'Вы вошли');
        location.hash = C.profile.role === 'admin' ? '#/admin' : '#/me';
      } catch(err){ msg.textContent = ERR(err.message); btn.disabled = false; btn.textContent = mode === 'in' ? 'Войти' : 'Зарегистрироваться'; }
    });
    card.append(seg, form, h('p',{class:'small muted',style:'margin-top:14px'}, mode === 'in' ? 'Забыли пароль? Попросите учителя: он задаст вам новый пароль в своём кабинете.' : 'Прогресс, который вы уже набрали в этом браузере, перейдёт в вашу учётную запись.'));
    setTimeout(() => { const f = card.querySelector('input'); f && f.focus({preventScroll:true}); });
  };
  draw();
});

/* ---------- общие блоки отчёта ---------- */
function chapterBlocks(sum, open){
  const ch = (sum && sum.ch) || {}, tp = (sum && sum.topics) || {}, ct = (sum && sum.ct) || {};
  return h('div',{class:'rep'}, ENT.chapters.map(c => {
    const [d, o, nn] = ch[c.id] || [0, 0, ENT.chapterStats(c).n];
    const p = pct(d, nn), acc = d ? pct(o, d) : null, passed = nn && d / nn >= DONE_AT;
    const det = h('details',{class:'rep-ch',style:`--acc:${c.color}`, open:open ? true : null},
      h('summary',{},
        h('span',{class:'rep-n'}, String(c.id)),
        h('span',{class:'rep-t'}, c.title, passed ? h('span',{class:'pill',style:'margin-left:8px;color:var(--ok)'},'✓ пройден') : null),
        h('span',{class:'rep-bar'}, h('i',{style:`width:${p}%`})),
        h('span',{class:'rep-v'}, `${p}%`),
        h('span',{class:'rep-a small muted'}, acc == null ? '—' : `верно ${acc}%`)),
      h('div',{class:'tw'}, h('table',{},
        h('tr',{}, h('th',{},'Тема'), h('th',{},'Решено'), h('th',{},'Верно')),
        c.topics.map(t => { const [td, to, tn] = tp[t.id] || [0, 0, ENT.topicStats(t).n]; return h('tr',{}, h('td',{}, `${t.id.replace('-', '.')} ${t.title}`), h('td',{}, `${td} / ${tn}`), h('td',{style:td ? `color:var(${to / td >= .7 ? '--ok' : to / td >= .4 ? '--warn' : '--bad'})` : ''}, td ? pct(to, td) + '%' : '—')); }))),
      ct[c.id] ? h('p',{class:'small muted',style:'margin:6px 0 0'}, `Тест по разделу: лучший результат ${ct[c.id].best} из ${ct[c.id].max} · попыток ${ct[c.id].n}`) : null);
    return det;
  }));
}
function examBlock(sum){
  const ex = (sum && sum.exams) || [];
  if (!ex.length) return h('p',{class:'muted'},'Пробный ЕНТ ещё не сдавался.');
  const best = Math.max(...ex.map(e => e.p));
  return h('div',{},
    h('p',{}, `Лучший результат: `, h('b',{}, `${best} из 50`), ` · попыток: ${ex.length}`),
    h('div',{class:'exbars'}, ex.slice(-15).map(e => h('div',{title:`${e.p} из 50 · ${new Date(e.t).toLocaleDateString('ru')}`}, h('i',{style:`height:${Math.max(4, e.p / 50 * 100)}%`}), h('span',{}, String(e.p))))));
}
function kpis(items){ return h('div',{class:'kpis'}, items.map(([v, l]) => h('div',{}, h('b',{}, String(v)), h('span',{}, l)))); }

/* ---------- кабинет ученика ---------- */
ENT.route(/^\/me$/, el => {
  ENT.setAcc(null); document.title = 'Мой кабинет — Информатика ЕНТ';
  const wrap = h('div',{class:'wrap',style:'max-width:900px'}); el.append(wrap);
  if (!ON || !C.ready){ wrap.append(h('p',{class:'muted',style:'margin-top:40px'}, ON ? 'Загрузка…' : 'Учётные записи не подключены.')); return; }
  if (!C.user){ location.hash = '#/login'; return; }
  const p = C.profile || {}, s = summary();
  wrap.append(
    h('div',{class:'me-head'},
      h('div',{}, h('div',{class:'pill acc'}, p.role === 'admin' ? 'Учитель' : (p.grp ? `Ученик · ${p.grp}` : 'Ученик')), h('h1',{style:'font-size:34px;margin:10px 0 4px'}, p.full_name || p.login), h('div',{class:'muted small'}, `логин: ${p.login}`)),
      h('div',{class:'row'},
        p.role === 'admin' ? h('a',{class:'btn pri',href:'#/admin'},'Мои ученики') : null,
        h('button',{class:'btn',onclick:async () => { clearTimeout(pushT); await push(); await sb.auth.signOut(); C.user = null; C.profile = null; ENT.afterSave = null; ENT.replaceState({theme:ENT.state.theme}); drawNav(); toast('Вы вышли'); location.hash = '#/'; }},'Выйти'))),
    kpis([[`${pct(s.done, s.n)}%`, 'решено задач'], [s.done ? pct(s.ok, s.done) + '%' : '—', 'верных ответов'], [ENT.chapters.filter(c => { const [d,,n] = s.ch[c.id]; return n && d / n >= DONE_AT; }).length + ' / 10', 'разделов пройдено'], [s.exams.length ? Math.max(...s.exams.map(e => e.p)) : '—', 'лучший пробный ЕНТ']]),
    h('p',{class:'small muted'}, syncState === 'err' ? '⚠ Не удалось сохранить на сервере, повторим при следующем ответе.' : 'Прогресс сохраняется автоматически, учитель видит эти результаты.'),
    h('h2',{class:'rep-h'},'Разделы'), chapterBlocks(s),
    h('h2',{class:'rep-h'},'Пробный ЕНТ'), examBlock(s),
    pwBox('Сменить мой пароль', async pw => sb.auth.updateUser({password:pw}), 'Пароль изменён'));
});

/* смена пароля: своего (ученик) или ученика (учитель) */
function pwBox(title, run, okText){
  const inp = h('input',{class:'inp',type:'text',placeholder:'не меньше 6 символов',autocomplete:'new-password',style:'max-width:220px;font-size:15px'});
  const btn = h('button',{class:'btn',onclick:async () => {
    const pw = inp.value;
    if (pw.length < 6){ toast('Пароль: не меньше 6 символов'); return; }
    btn.disabled = true;
    try { const {error} = await run(pw); if (error) throw error; inp.value = ''; toast(okText); }
    catch(e){ toast(ERR(e.message)); }
    btn.disabled = false;
  }},'Сохранить пароль');
  return h('details',{class:'rep-ch pwbox',style:'margin-top:26px'}, h('summary',{}, h('span',{class:'rep-t'}, '🔑 ' + title)), h('div',{class:'row',style:'margin-top:10px'}, inp, btn));
}

/* ---------- панель учителя ---------- */
let roster = null, rosterT = 0;
async function loadRoster(force){
  if (roster && !force && Date.now() - rosterT < 30000) return roster;
  const {data, error} = await sb.from('profiles').select('id,login,full_name,grp,role,created_at,progress(summary,updated_at)').order('full_name');
  if (error) throw error;
  roster = (data || []).map(r => { const pr = Array.isArray(r.progress) ? r.progress[0] : r.progress; return Object.assign({}, r, {sum:(pr && pr.summary) || {}, upd:pr && pr.updated_at}); });
  rosterT = Date.now();
  return roster;
}
const heat = v => v == null ? 'var(--bg2)' : `color-mix(in srgb, var(--ok) ${Math.round(12 + v * 0.75)}%, var(--card))`;
const view = {grp:'', q:'', sort:'name'};

ENT.route(/^\/admin(?:\/s\/([\w-]+))?$/, (el, sid) => {
  ENT.setAcc(null); document.title = 'Ученики — Информатика ЕНТ';
  const wrap = h('div',{class:'wrap'}); el.append(wrap);
  if (!ON || !C.ready){ wrap.append(h('p',{class:'muted',style:'margin-top:40px'}, ON ? 'Загрузка…' : 'Учётные записи не подключены. См. README.md.')); return; }
  if (!C.user){ location.hash = '#/login'; return; }
  if (!C.profile || C.profile.role !== 'admin'){ wrap.append(h('p',{style:'margin-top:40px'},'Эта страница доступна только учителю.')); return; }
  const box = h('div',{}, h('p',{class:'muted',style:'margin-top:40px'},'Загружаем учеников…'));
  wrap.append(box);
  loadRoster(!sid).then(list => { box.innerHTML = ''; sid ? studentPage(box, list.find(r => r.id === sid)) : rosterPage(box, list); })
    .catch(e => { box.innerHTML = ''; box.append(h('div',{class:'fb bad',style:'margin-top:30px'}, h('b',{},'Не удалось загрузить'), ERR(e.message))); });
});

function rosterPage(box, all){
  const students = all.filter(r => r.role !== 'admin');
  const groups = [...new Set(students.map(r => r.grp).filter(Boolean))].sort();
  const head = h('div',{class:'adm-head'},
    h('div',{}, h('div',{class:'pill acc'},'Кабинет учителя'), h('h1',{style:'font-size:34px;margin:10px 0 0'},'Мои ученики')),
    h('div',{class:'row'}, h('button',{class:'btn',onclick:() => { roster = null; ENT.go(); }},'↻ Обновить'), h('button',{class:'btn',onclick:() => csv(list())},'Скачать таблицу (CSV)')));
  const tools = h('div',{class:'row',style:'margin:16px 0'},
    h('select',{id:'adm-grp',class:'inp',style:'max-width:180px;font-size:15px',onchange:e => { view.grp = e.target.value; draw(); }},
      h('option',{value:''},'Все классы'), groups.map(g => h('option',{value:g, selected:g === view.grp ? true : null}, g))),
    h('input',{id:'adm-q',class:'inp',placeholder:'Поиск по имени или логину',style:'max-width:260px;font-size:15px',value:view.q,oninput:e => { view.q = e.target.value.toLowerCase(); draw(); }}),
    h('select',{id:'adm-sort',class:'inp',style:'max-width:220px;font-size:15px',onchange:e => { view.sort = e.target.value; draw(); }},
      [['name','По имени'],['prog','По прогрессу'],['acc','По точности'],['exam','По пробному ЕНТ'],['last','По активности']].map(([v, l]) => h('option',{value:v, selected:v === view.sort ? true : null}, l))));
  const stats = h('div'); const tbl = h('div');
  box.append(head, stats, tools, tbl);
  const list = () => {
    let L = students.filter(r => (!view.grp || r.grp === view.grp) && (!view.q || (r.full_name + ' ' + r.login).toLowerCase().includes(view.q)));
    const key = {name:r => r.full_name.toLowerCase(), prog:r => -pct(r.sum.done || 0, r.sum.n || 1), acc:r => -(r.sum.done ? r.sum.ok / r.sum.done : -1), exam:r => -bestExam(r), last:r => -(r.sum.last || 0)}[view.sort];
    return L.slice().sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; });
  };
  const draw = () => {
    const L = list();
    const week = Date.now() - 7 * 86400000;
    const avgP = L.length ? Math.round(L.reduce((s, r) => s + pct(r.sum.done || 0, r.sum.n || 1), 0) / L.length) : 0;
    const ex = L.map(bestExam).filter(x => x >= 0);
    stats.replaceChildren(kpis([[L.length, plural(L.length, ['ученик','ученика','учеников'])], [L.filter(r => (r.sum.last || 0) > week).length, 'активны за 7 дней'], [avgP + '%', 'средний прогресс'], [ex.length ? Math.round(ex.reduce((a, b) => a + b, 0) / ex.length) + ' / 50' : '—', 'средний пробный ЕНТ']]),
      L.length ? h('div',{class:'adm-avg'}, h('span',{class:'small muted'},'Класс по разделам:'), ENT.chapters.map(c => { const v = L.length ? Math.round(L.reduce((s, r) => { const x = (r.sum.ch || {})[c.id]; return s + (x ? pct(x[0], x[2]) : 0); }, 0) / L.length) : 0; return h('span',{class:'hc',title:`${c.id}. ${c.title}: в среднем решено ${v}%`,style:`background:${heat(v)}`}, h('b',{}, String(c.id)), `${v}%`); })) : null);
    if (!students.length){ tbl.replaceChildren(h('div',{class:'note'}, 'Пока никто не зарегистрировался. Дайте ученикам ссылку на сайт: они нажимают «Войти» → «Регистрация» и указывают фамилию, имя и класс.')); return; }
    tbl.replaceChildren(h('div',{class:'tw'}, h('table',{class:'adm'},
      h('tr',{}, h('th',{},'Ученик'), h('th',{},'Класс'), h('th',{},'Решено'), h('th',{},'Верно'), ENT.chapters.map(c => h('th',{class:'c',title:c.title}, String(c.id))), h('th',{},'ЕНТ'), h('th',{},'Активность')),
      L.map(r => {
        const s = r.sum, b = bestExam(r);
        return h('tr',{class:'clk',tabindex:0,onclick:() => location.hash = `#/admin/s/${r.id}`,onkeydown:e => { if (e.key === 'Enter') location.hash = `#/admin/s/${r.id}`; }},
          h('td',{}, h('b',{}, r.full_name || r.login), h('div',{class:'small muted'}, r.login)),
          h('td',{}, r.grp || '—'),
          h('td',{}, `${pct(s.done || 0, s.n || 1)}%`, h('div',{class:'small muted'}, `${s.done || 0} задач`)),
          h('td',{}, s.done ? pct(s.ok, s.done) + '%' : '—'),
          ENT.chapters.map(c => { const x = (s.ch || {})[c.id]; const v = x && x[2] ? pct(x[0], x[2]) : null; return h('td',{class:'c'}, h('span',{class:'hc',style:`background:${heat(x && x[0] ? v : null)}`,title:x ? `${c.title}: решено ${x[0]} из ${x[2]}, верно ${x[0] ? pct(x[1], x[0]) : 0}%` : c.title}, v == null || !x[0] ? '·' : (x[0] / x[2] >= DONE_AT ? '✓' : v))); }),
          h('td',{}, b >= 0 ? String(b) : '—'),
          h('td',{class:'small'}, ago(s.last || r.upd)));
      }))),
      h('p',{class:'small muted'}, `Цифра в клетке — процент решённых задач раздела, ✓ — раздел пройден (решено от ${Math.round(DONE_AT * 100)}% задач). Нажмите на ученика, чтобы увидеть темы, ошибки и пробные ЕНТ.`));
  };
  draw();
}
const bestExam = r => (r.sum.exams && r.sum.exams.length) ? Math.max(...r.sum.exams.map(e => e.p)) : -1;
function csv(L){
  const rows = [['ФИО','Логин','Класс','Решено %','Задач решено','Верно %', ...ENT.chapters.map(c => `Раздел ${c.id} %`), 'Лучший пробный ЕНТ', 'Последняя активность']];
  L.forEach(r => { const s = r.sum; rows.push([r.full_name, r.login, r.grp, pct(s.done || 0, s.n || 1), s.done || 0, s.done ? pct(s.ok, s.done) : '', ...ENT.chapters.map(c => { const x = (s.ch || {})[c.id]; return x ? pct(x[0], x[2]) : 0; }), bestExam(r) >= 0 ? bestExam(r) : '', s.last ? new Date(s.last).toLocaleString('ru') : '']); });
  const text = '\ufeff' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = h('a',{href:URL.createObjectURL(new Blob([text], {type:'text/csv;charset=utf-8'})), download:`ученики-${new Date().toISOString().slice(0, 10)}.csv`});
  document.body.append(a); a.click(); a.remove();
}
function studentPage(box, r){
  if (!r){ box.append(h('p',{style:'margin-top:40px'},'Ученик не найден. '), h('a',{href:'#/admin'},'← ко всем ученикам')); return; }
  const s = r.sum || {};
  let armed = false;
  const del = h('button',{class:'btn ghost',style:'color:var(--bad)',onclick:async () => {
    if (!armed){ armed = true; del.textContent = 'Нажмите ещё раз, чтобы удалить навсегда'; setTimeout(() => { armed = false; del.textContent = 'Удалить ученика'; }, 4000); return; }
    const {error} = await sb.rpc('admin_delete_user', {uid:r.id});
    if (error){ toast(ERR(error.message)); return; }
    roster = null; toast('Ученик удалён'); location.hash = '#/admin';
  }},'Удалить ученика');
  const grpIn = h('input',{id:'stu-grp',class:'inp',value:r.grp || '',style:'max-width:120px;font-size:15px',maxlength:20});
  const saveGrp = h('button',{class:'btn',onclick:async () => { const g = grpIn.value.trim().toUpperCase(); const {error} = await sb.from('profiles').update({grp:g}).eq('id', r.id); if (error) toast(ERR(error.message)); else { r.grp = g; toast('Класс изменён'); } }},'Сохранить класс');
  box.append(
    h('div',{class:'crumbs',style:'margin-top:22px'}, h('a',{href:'#/admin'},'Мои ученики'), '›', h('span',{}, r.full_name || r.login)),
    h('div',{class:'me-head'},
      h('div',{}, h('div',{class:'pill acc'}, r.grp ? `Класс ${r.grp}` : 'Без класса'), h('h1',{style:'font-size:34px;margin:10px 0 4px'}, r.full_name || r.login), h('div',{class:'muted small'}, `логин: ${r.login} · зарегистрирован ${new Date(r.created_at).toLocaleDateString('ru')} · активность: ${ago(s.last || r.upd)}`)),
      h('div',{class:'row'}, grpIn, saveGrp)),
    kpis([[`${pct(s.done || 0, s.n || 1)}%`, `решено (${s.done || 0} из ${s.n || '—'})`], [s.done ? pct(s.ok, s.done) + '%' : '—', 'верных ответов'], [ENT.chapters.filter(c => { const x = (s.ch || {})[c.id]; return x && x[2] && x[0] / x[2] >= DONE_AT; }).length + ' / 10', 'разделов пройдено'], [bestExam(r) >= 0 ? bestExam(r) + ' / 50' : '—', 'лучший пробный ЕНТ']]),
    h('h2',{class:'rep-h'},'Разделы и темы'), chapterBlocks(s),
    h('h2',{class:'rep-h'},'Пробный ЕНТ'), examBlock(s),
    pwBox('Новый пароль для ученика', async pw => sb.rpc('admin_set_password', {uid:r.id, new_password:pw}), 'Пароль изменён. Сообщите его ученику.'),
    h('div',{style:'margin:30px 0 10px'}, del));
}

ENT.beforeStart = () => { init(); };
const _go = ENT.go;
ENT.go = () => { _go(); drawNav(); banner(); };
})();
