/* Игры разделов 8–10: фишинг, шифр Цезаря, надёжность пароля, машинное обучение,
   нейрон, блокчейн, VR/AR, этапы стартапа, краудфандинг, карточки терминов. */
(function(){
'use strict';
const {h, rnd, pick, shuffle, esc, toast} = ENT;
const G = ENT.G;

/* ================= 8-1 Фишинг ================= */
const PH = [
  ['SMS: «Ваша карта заблокирована! Перейдите по ссылке kaspi-bank-secure.top и введите данные карты»', 0, 'Поддельный домен, срочность и просьба ввести данные карты.'],
  ['Письмо: «Вы выиграли iPhone! Оплатите доставку 990 ₸ по ссылке в течение часа»', 0, 'Неожиданный «выигрыш» и просьба заплатить — классика мошенничества.'],
  ['Звонок: «Я из службы безопасности банка, продиктуйте код из SMS»', 0, 'Банк никогда не просит коды из SMS. Это социальная инженерия.'],
  ['Сообщение от друга: «Срочно скинь 5000 на эту карту, потом объясню» (с нового номера)', 0, 'Аккаунт друга могли взломать — перезвоните ему на старый номер.'],
  ['Сайт egov-kz.com просит войти с ЭЦП, чтобы «получить выплату»', 0, 'Официальный адрес — egov.kz, а не egov-kz.com.'],
  ['Письмо «Обновите пароль Instagram» со ссылкой instagrarn.com', 0, '«rn» вместо «m» — поддельный домен.'],
  ['Вложение «Счёт_на_оплату.pdf.exe» от незнакомого отправителя', 0, 'Двойное расширение .pdf.exe — это программа, а не документ.'],
  ['Уведомление в приложении Kaspi.kz о покупке, которую вы только что сделали', 1, 'Официальное приложение и ожидаемое событие.'],
  ['Письмо от школы с расписанием, отправленное с официального адреса школы, без ссылок', 1, 'Знакомый отправитель, нет просьб ввести данные.'],
  ['Вход на https://egov.kz через официальное приложение eGov Mobile', 1, 'Официальный адрес и приложение.'],
  ['SMS-код подтверждения, который пришёл сразу после того, как вы сами нажали «Войти»', 1, 'Вы сами запросили код — но никому его не сообщайте.'],
  ['Сообщение от учителя в школьном чате с файлом домашнего задания .docx, о котором говорили на уроке', 1, 'Ожидаемый файл от знакомого человека.'],
].map(([t, b, e]) => ({t, b, e}));
ENT.game('phish', {title:'Фишинг или нет?', emoji:'🎣', chapter:8, topic:'8-1', short:'Распознай мошенническое сообщение',
  desc:'Прочитайте сообщение и решите: это фишинг (мошенничество) или безопасно? Обращайте внимание на адрес сайта, срочность и просьбы ввести пароль или код.',
  mount(el, ctx){ G.sortGame(el, ctx, {items:PH, bins:['🎣 Фишинг','✅ Безопасно'], prompt:'Что это?'}); }});

/* ================= 8-2 Шифр Цезаря ================= */
const RU = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const caesar = (s, k, A) => [...s.toUpperCase()].map(c => { const i = A.indexOf(c); return i < 0 ? c : A[((i + k) % A.length + A.length) % A.length]; }).join('');
ENT.game('caesar', {title:'Шифр Цезаря', emoji:'🔐', chapter:8, topic:'8-2', short:'Шифруй и взламывай сдвигом алфавита',
  desc:'Каждая буква сдвигается на k позиций по алфавиту (по кругу). Двигайте ползунок, чтобы увидеть шифр. В режиме «Взлом» найдите слово и ключ.',
  mount(el, ctx){
    const seg = h('div',{class:'seg'}); let mode = 'play';
    const box = h('div',{style:'margin-top:12px'});
    [['play','Шифровать'],['dec','Расшифровать'],['hack','Взлом (ключ неизвестен)']].forEach(([k, l]) => seg.append(h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); }}, l)));
    el.append(seg, box);
    const WR = ['ИНФОРМАТИКА','КОМПЬЮТЕР','ПАРОЛЬ','СЕТЬ','БАЙТ','ШИФР','КЛЮЧ','ДАННЫЕ','ПРОЦЕССОР','АЛГОРИТМ'], WE = ['CODE','DATA','SAFE','KEY','BYTE','LOGIN','VIRUS','CLOUD'];
    function draw(){
      box.innerHTML = '';
      if (mode === 'play'){
        let A = RU; const inp = h('input',{class:'inp mono',value:'ИНФОРМАТИКА',style:'max-width:100%'}); const k = h('input',{type:'range',min:1,max:32,value:3,style:'width:220px'});
        const lab = h('b',{},'3'); const out = h('div',{class:'big-task mono'}); const strip = h('div',{class:'mono small',style:'overflow:auto;white-space:nowrap;padding:8px;background:var(--bg2);border-radius:10px'});
        const aSel = h('div',{class:'seg'}, [['RU','Русский'],['EN','English']].map(([x, l]) => h('button',{class:x === 'RU' ? 'on' : '',onclick:e => { A = x === 'RU' ? RU : EN; k.max = A.length - 1; [...aSel.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); inp.value = x === 'RU' ? 'ИНФОРМАТИКА' : 'CAT'; upd(); }}, l)));
        const upd = () => { lab.textContent = k.value; out.textContent = caesar(inp.value, +k.value, A); strip.innerHTML = [...A].map(c => `${c}→<b>${caesar(c, +k.value, A)}</b>`).join('  '); };
        inp.addEventListener('input', upd); k.addEventListener('input', upd);
        box.append(aSel, h('div',{class:'row',style:'margin:10px 0'}, inp), h('div',{class:'row'}, 'Ключ k = ', lab, k), out, strip); upd();
      } else if (mode === 'dec'){
        G.inputRound(box, ctx, () => { const ru = Math.random() < 0.7; const w = pick(ru ? WR : WE), kk = rnd(1, 5); return {q:`<span class="mono">${caesar(w, kk, ru ? RU : EN)}</span><br><span class="small muted">ключ k = ${kk}, сдвигайте назад</span>`, ans:w, check:v => v.toUpperCase() === w, e:''}; }, {ph:'исходное слово'});
      } else {
        const sc = G.scoreLine(); let w, kk;
        const cipher = h('div',{class:'big-task mono'}); const k = h('input',{type:'range',min:0,max:32,value:0,style:'width:260px'}); const lab = h('b',{},'0'); const try_ = h('div',{class:'big-task mono',style:'color:var(--mut)'}); const fb = G.fb();
        const nw = () => { w = pick(WR); kk = rnd(2, 12); cipher.textContent = caesar(w, kk, RU); k.value = 0; upd(); fb.style.display = 'none'; };
        const upd = () => { lab.textContent = k.value; try_.textContent = caesar(caesar(w, kk, RU), -k.value, RU); };
        k.addEventListener('input', upd);
        box.append(sc.el, h('p',{class:'muted'},'Подбирайте ключ ползунком, пока не появится осмысленное слово — так работает «взлом перебором».'), cipher, h('div',{class:'row',style:'justify-content:center'}, 'Пробуем k = ', lab, k), try_,
          h('div',{class:'row',style:'justify-content:center'}, h('button',{class:'btn pri',onclick:() => { const ok = +k.value === kk; sc.hit(ok); G.showFb(fb, ok, ok ? `Слово «${w}», ключ ${kk}. Всего 32 варианта ключа — поэтому шифр Цезаря легко взломать.` : 'Слово ещё не читается — двигайте ползунок.'); if (ok) setTimeout(nw, 1800); }},'Это слово!'), h('button',{class:'btn ghost',onclick:nw},'Другое')), fb);
        nw();
      }
    }
    draw();
  }});

/* ================= 8-3 Надёжность пароля ================= */
ENT.game('password', {title:'Насколько надёжен пароль?', emoji:'🔑', chapter:8, topic:'8-3', short:'Время взлома перебором',
  desc:'Введите пароль (не настоящий!) и посмотрите, сколько времени понадобится на его перебор со скоростью 10 миллиардов вариантов в секунду. Пароль никуда не отправляется.',
  mount(el){
    const inp = h('input',{class:'inp mono',placeholder:'например, qwerty123',autocomplete:'off',style:'max-width:100%;width:100%'});
    const bar = h('div',{class:'bar',style:'height:12px;margin:12px 0'}, h('i',{style:'width:0'}));
    const out = h('div'); const tips = h('ul');
    const COMMON = ['123456','password','qwerty','111111','12345678','qwerty123','123123','abc123','iloveyou','admin','1q2w3e','000000','пароль'];
    const fmt = s => { if (s < 1) return 'мгновенно'; const U = [[31536000 * 1e6,'млн лет'],[31536000 * 1000,'тыс. лет'],[31536000,'лет'],[2592000,'мес.'],[86400,'дн.'],[3600,'ч'],[60,'мин'],[1,'с']]; for (const [k, l] of U) if (s >= k) return `≈ ${Math.round(s / k).toLocaleString('ru')} ${l}`; };
    const upd = () => {
      const p = inp.value; let N = 0;
      const has = {low:/[a-z]/.test(p), up:/[A-Z]/.test(p), dig:/\d/.test(p), ru:/[а-яё]/i.test(p), sym:/[^a-zA-Z0-9а-яА-ЯёЁ]/.test(p)};
      if (has.low) N += 26; if (has.up) N += 26; if (has.dig) N += 10; if (has.ru) N += 66; if (has.sym) N += 33;
      const common = COMMON.includes(p.toLowerCase());
      const comb = p ? Math.pow(N || 1, p.length) : 0, sec = common ? 0 : comb / 1e10 / 2;
      const score = !p ? 0 : common ? 5 : Math.min(100, Math.log10(comb + 1) * 6);
      bar.firstChild.style.width = score + '%'; bar.firstChild.style.background = score < 40 ? 'var(--bad)' : score < 70 ? 'var(--warn)' : 'var(--ok)';
      out.innerHTML = p ? `<div class="formula">Алфавит: <b>${N}</b> символов, длина: <b>${p.length}</b> → вариантов N<sup>L</sup> = ${N}<sup>${p.length}</sup> ≈ ${comb.toExponential(1).replace('e+', '·10^')}<br>Время подбора: <b>${common ? 'мгновенно — пароль в списке самых популярных!' : fmt(sec)}</b></div>` : '';
      const T = [[p.length >= 12, 'Длина не меньше 12 символов'], [has.low && has.up, 'Есть строчные и заглавные буквы'], [has.dig, 'Есть цифры'], [has.sym, 'Есть спецсимволы: ! @ # % …'], [!common && !/^(.)\1+$/.test(p), 'Не простой и не популярный пароль']];
      tips.innerHTML = T.map(([ok, t]) => `<li style="color:var(${ok ? '--ok' : '--mut'})">${ok ? '✓' : '○'} ${t}</li>`).join('');
    };
    inp.addEventListener('input', upd);
    el.append(inp, bar, out, tips, h('p',{class:'small muted'},'Мощность алфавита N в степени длины L — это то же самое, что формула N = 2^i из раздела 2: чем больше вариантов, тем дольше перебор.'));
    upd();
  }});

/* ================= 9-1 Виды машинного обучения ================= */
const ML = [
  ['Почта сама определяет, спам письмо или нет, на основе тысяч размеченных писем', 0], ['Распознать на фото кошку или собаку (обучение на подписанных фото)', 0], ['Банк решает: выдать кредит или отказать', 0], ['Определить, какая цифра написана от руки', 0],
  ['Предсказать цену квартиры по площади и району', 1], ['Спрогнозировать температуру воздуха на завтра', 1], ['Оценить стоимость телефона на kaspi.kz по характеристикам', 1], ['Предсказать, сколько баллов ЕНТ наберёт ученик', 1],
  ['Разбить покупателей на группы по похожим покупкам (группы заранее неизвестны)', 2], ['Сгруппировать новости по темам без готовых рубрик', 2], ['Найти похожие песни для плейлиста без жанровых меток', 2],
  ['Робот учится ходить, получая «награду» за каждый шаг без падения', 3], ['Программа учится играть в шахматы, играя сама с собой', 3], ['Беспилотник учится парковаться методом проб и ошибок', 3],
].map(([t, b]) => ({t, b}));
ENT.game('mlsort', {title:'Какая это задача ML?', emoji:'🤖', chapter:9, topic:'9-1', short:'Классификация, регрессия, кластеризация…',
  desc:'Классификация — предсказать категорию, регрессия — предсказать число, кластеризация — разбить на группы без готовых классов, обучение с подкреплением — учиться на наградах.',
  mount(el, ctx){ G.sortGame(el, ctx, {items:ML, bins:['Классификация','Регрессия','Кластеризация','С подкреплением'], prompt:'Какая это задача?'}); }});

/* ================= 9-2 Искусственный нейрон ================= */
ENT.game('neuron', {title:'Искусственный нейрон', emoji:'🧠', chapter:9, topic:'9-2', featured:true, short:'Подбери веса — научи нейрон логике',
  desc:'Нейрон умножает входы на веса и складывает (сумматор). Если взвешенная сумма ≥ порога, на выходе 1. Подберите веса и порог, чтобы нейрон работал как логический элемент И или ИЛИ.',
  mount(el, ctx){
    let x = [1, 0], w = [0.5, 0.5], th = 0.8, goal = 'И';
    const GOALS = {'И':(a, b) => a & b, 'ИЛИ':(a, b) => a | b, 'НЕ A (вес B = 0)':(a) => 1 - a};
    const gs = h('div',{class:'chips',style:'margin-bottom:10px'});
    const svgBox = h('div'); const ctl = h('div',{class:'row',style:'justify-content:center;gap:18px'}); const res = h('div',{class:'formula',style:'text-align:center'}); const tt = h('div');
    el.append(gs, svgBox, ctl, res, tt);
    const slider = (label, get, set, min, max) => { const s = h('input',{type:'range',min, max, step:0.1, value:get(), style:'width:150px'}); const v = h('b',{}, String(get())); s.addEventListener('input', () => { set(+s.value); v.textContent = (+s.value).toFixed(1); draw(); }); return h('label',{class:'small',style:'display:grid;justify-items:center'}, h('span',{}, label, ' = ', v), s); };
    ctl.append(slider('w₁', () => w[0], v => w[0] = v, -1, 1), slider('w₂', () => w[1], v => w[1] = v, -1, 1), slider('порог', () => th, v => th = v, -1, 2));
    const out = (a, b) => (a * w[0] + b * w[1] >= th - 1e-9) ? 1 : 0;
    function draw(){
      gs.replaceChildren(h('span',{class:'small muted'},'Цель: '), ...Object.keys(GOALS).map(g => h('button',{class:'chipb' + (g === goal ? ' on' : ''),onclick:() => { goal = g; draw(); }}, g)));
      const s = x[0] * w[0] + x[1] * w[1], o = out(...x);
      const xs = (i, y) => `<g class="sw" data-x="${i}"><circle cx="50" cy="${y}" r="24" fill="${x[i] ? 'var(--acc)' : 'var(--bg2)'}" stroke="var(--ink)" stroke-width="2"/><text x="50" y="${y + 5}" text-anchor="middle" ${x[i] ? 'style="fill:#fff"' : ''}>x${i + 1}=${x[i]}</text></g>`;
      svgBox.innerHTML = `<svg class="circuit" viewBox="0 0 520 190">${xs(0, 50)}${xs(1, 140)}
        <path class="wire${x[0] ? ' on' : ''}" d="M74 50 L220 90" style="stroke-width:${1 + Math.abs(w[0]) * 6}"/><path class="wire${x[1] ? ' on' : ''}" d="M74 140 L220 100" style="stroke-width:${1 + Math.abs(w[1]) * 6}"/>
        <text x="140" y="58">w₁=${w[0].toFixed(1)}</text><text x="140" y="140">w₂=${w[1].toFixed(1)}</text>
        <circle class="gate" cx="260" cy="95" r="40"/><text x="260" y="90" text-anchor="middle">Σ = ${s.toFixed(1)}</text><text x="260" y="110" text-anchor="middle" style="font-size:11px">≥ ${th.toFixed(1)}?</text>
        <path class="wire${o ? ' on' : ''}" d="M300 95 H420"/><text x="330" y="85" style="font-size:12px">активация</text>
        <circle class="lamp${o ? ' on' : ''}" cx="450" cy="95" r="24"/><text x="450" y="145" text-anchor="middle">y = ${o}</text></svg>`;
      svgBox.querySelectorAll('[data-x]').forEach(g => g.addEventListener('click', () => { x[+g.dataset.x] ^= 1; draw(); }));
      res.innerHTML = `net = x₁·w₁ + x₂·w₂ = ${x[0]}·${w[0].toFixed(1)} + ${x[1]}·${w[1].toFixed(1)} = <b>${s.toFixed(2)}</b> → y = ${o}`;
      const rows = [[0,0],[0,1],[1,0],[1,1]]; const f = GOALS[goal];
      const okAll = rows.every(r => out(...r) === f(...r));
      tt.innerHTML = `<table class="tt"><tr><th>x₁</th><th>x₂</th><th>нужно</th><th>нейрон</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${f(...r)}</td><td class="${out(...r) === f(...r) ? 'okc' : 'badc'}">${out(...r)}</td></tr>`).join('')}</table>` +
        `<p style="text-align:center">${okAll ? `<b style="color:var(--ok)">Нейрон обучен работать как «${goal}»! ✓</b>` : '<span class="muted">Меняйте веса и порог, пока все строки не станут зелёными — так «обучают» нейрон.</span>'}</p>`;
      if (okAll){ const s0 = ctx.load('solved') || []; if (!s0.includes(goal)){ s0.push(goal); ctx.save('solved', s0); toast('Нейрон обучен!'); } }
    }
    draw();
  }});

/* ================= 9-3 Блокчейн ================= */
const hash = s => { let h1 = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 16777619) >>> 0; } let h2 = h1 ^ 0x5bd1e995; for (let i = s.length - 1; i >= 0; i--){ h2 ^= s.charCodeAt(i); h2 = Math.imul(h2, 2246822519) >>> 0; } return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 12); };
ENT.game('blockchain', {title:'Цепочка блоков', emoji:'⛓️', chapter:9, topic:'9-3', featured:true, short:'Подделай блок — и цепочка порвётся',
  desc:'Каждый блок хранит данные, хеш предыдущего блока и свой хеш. Правильный хеш должен начинаться с «00» (его находят «майнингом» — подбором числа nonce). Измените данные в любом блоке и посмотрите, что станет с цепочкой.',
  mount(el){
    const B = [['Генезис-блок'], ['Арман → Аружан: 5 монет'], ['Аружан → Мадияр: 2 монеты'], ['Мадияр → Алтынай: 1 монета']].map(([d], i) => ({d, nonce:0}));
    const mine = i => { const prev = i ? hash(full(i - 1)) : '000000000000'; let n = 0; while (!hash(i + prev + B[i].d + n).startsWith('00')) n++; B[i].nonce = n; };
    const full = i => { const prev = i ? hash(full(i - 1)) : '000000000000'; return i + prev + B[i].d + B[i].nonce; };
    B.forEach((_, i) => mine(i));
    const row = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px'});
    const msg = h('div',{style:'text-align:center;margin-top:10px'});
    el.append(row, msg);
    function draw(focus){
      row.innerHTML = ''; let broken = -1;
      B.forEach((b, i) => {
        const prev = i ? hash(full(i - 1)) : '000000000000'; const hh = hash(full(i)); const ok = hh.startsWith('00');
        if (!ok && broken < 0) broken = i;
        const ta = h('textarea',{rows:2,style:'width:100%;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:14px/1.4 inherit;padding:6px'}); ta.value = b.d;
        ta.addEventListener('input', () => { b.d = ta.value; draw(i); });
        const card = h('div',{style:`border:2px solid ${ok ? 'var(--ok)' : 'var(--bad)'};background:${ok ? 'var(--okbg)' : 'var(--badbg)'};border-radius:14px;padding:10px;font-size:13px`},
          h('b',{}, `Блок #${i}`), h('div',{class:'small muted'},'Данные (транзакции):'), ta,
          h('div',{class:'mono small'}, `nonce: ${b.nonce}`), h('div',{class:'mono small'}, `пред. хеш: ${prev}`), h('div',{class:'mono small'}, 'хеш: ', h('b',{}, hh)),
          ok ? h('div',{class:'small',style:'color:var(--ok)'},'✓ блок валиден') : h('button',{class:'btn',style:'margin-top:6px;min-height:34px;padding:4px 10px',onclick:() => { mine(i); draw(); }},'⛏ Майнить'));
        row.append(card);
        if (focus === i){ setTimeout(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; }); }
      });
      msg.innerHTML = broken < 0 ? '<b style="color:var(--ok)">Вся цепочка валидна.</b> Попробуйте изменить сумму в блоке #1.' : `<b style="color:var(--bad)">Цепочка нарушена начиная с блока #${broken}.</b> Изменение одного блока меняет его хеш, и все следующие блоки становятся неверными. Чтобы подделать запись, пришлось бы заново «майнить» все блоки — быстрее, чем вся сеть. Поэтому блокчейн надёжен.`;
    }
    draw();
  }});

/* ================= 9-5 VR или AR ================= */
const VA = [
  ['Шлем Oculus Rift: человек полностью в искусственном 3D-мире', 0], ['Виртуальная экскурсия по музею в VR-очках', 0], ['Тренажёр для хирургов в полностью смоделированной операционной', 0], ['Сенсорама Хейлига — виртуальная поездка на мотоцикле', 0], ['Онлайн-мир, где пользователи в шлемах встречаются как аватары', 0],
  ['Pokémon GO: покемоны поверх изображения с камеры', 1], ['Маски и фильтры в Instagram на вашем лице', 1], ['Линия офсайда, нарисованная поверх трансляции футбола', 1], ['Приложение показывает, как диван будет стоять в вашей комнате', 1], ['Навёл камеру на QR-код — над упаковкой появилась 3D-модель', 1], ['Очки Google Glass выводят подсказки поверх реального мира', 1],
].map(([t, b]) => ({t, b}));
ENT.game('vrar', {title:'VR или AR?', emoji:'🥽', chapter:9, topic:'9-5', short:'Виртуальная или дополненная реальность',
  desc:'VR полностью заменяет мир искусственным. AR добавляет виртуальные элементы к реальному миру.',
  mount(el, ctx){ G.sortGame(el, ctx, {items:VA, bins:['VR — виртуальная','AR — дополненная'], prompt:'Какая это технология?'}); }});

/* ================= 10-1 Этапы стартапа ================= */
const STG = [['Pre-seed','есть только чётко сформированная идея'],['Seed','изучение рынка, план, подготовка к запуску'],['Прототип','рабочая модель с основными функциями'],['Альфа-версия','тестирование и устранение недостатков'],['Закрытая бета','тест небольшой группой пользователей'],['Открытая бета','выход на рынок, раскрутка, продажи']];
ENT.game('stages', {title:'Этапы стартапа по порядку', emoji:'🚀', chapter:10, topic:'10-1', short:'Расставь 6 этапов развития',
  desc:'Нажимайте на этапы в правильном порядке — от идеи до выхода на рынок.',
  mount(el, ctx){
    const sc = G.scoreLine(); sc.setBest(ctx.load('best')); sc.onBest = b => ctx.save('best', Math.max(b, ctx.load('best') || 0));
    const pool = h('div',{class:'chips',style:'justify-content:center;margin:12px 0'}); const line = h('ol',{style:'max-width:520px;margin:0 auto'}); const fb = G.fb();
    const btns = h('div',{class:'row',style:'justify-content:center;margin-top:8px'});
    let mode = 'name';
    const seg = h('div',{class:'seg'}, [['name','По названиям'],['desc','По описаниям']].map(([k, l]) => h('button',{class:k === mode ? 'on' : '',onclick:e => { mode = k; [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); start(); }}, l)));
    el.append(h('div',{class:'row',style:'justify-content:space-between'}, seg, sc.el), pool, line, btns, fb);
    let order, cards;
    const start = () => { order = []; cards = shuffle(STG.map((s, i) => i)); fb.style.display = 'none'; draw(); btns.replaceChildren(h('button',{class:'btn ghost',onclick:start},'Заново')); };
    const draw = () => {
      pool.replaceChildren(...cards.filter(i => !order.includes(i)).map(i => h('button',{class:'chipb',onclick:() => { order.push(i); draw(); if (order.length === STG.length) fin(); }}, mode === 'name' ? STG[i][0] : STG[i][1])));
      line.replaceChildren(...order.map((i, k) => h('li',{style:'padding:6px 0;border-bottom:1px solid var(--line)'}, h('b',{}, STG[i][0]), h('span',{class:'muted'}, ' — ' + STG[i][1]), h('button',{class:'btn ghost',style:'min-height:28px;padding:0 8px;margin-left:6px',onclick:() => { order.splice(k, 1); draw(); }},'×'))));
    };
    const fin = () => {
      const ok = order.every((v, i) => v === i); sc.hit(ok);
      [...line.children].forEach((li, k) => li.style.background = order[k] === k ? 'var(--okbg)' : 'var(--badbg)');
      G.showFb(fb, ok, ok ? 'Pre-seed → Seed → Прототип → Альфа → Закрытая бета → Открытая бета.' : 'Правильно: Pre-seed → Seed → Прототип → Альфа-версия → Закрытая бета → Открытая бета.');
      btns.replaceChildren(h('button',{class:'btn pri',onclick:start},'Ещё раз'));
    };
    start();
  }});

/* ================= 10-2 Модели краудфандинга ================= */
const CR = [
  ['Вкладчик просто помогает проекту, ничего не получая взамен', 0], ['Сбор денег на лечение животных из приюта', 0],
  ['За 5000 ₸ вкладчик получает фирменную футболку и имя в титрах', 1], ['Музыкант дарит вкладчикам автограф и благодарность', 1],
  ['Вкладчик оплачивает игру заранее и получает её первым по сниженной цене', 2], ['Предзаказ умных часов до начала продаж', 2],
  ['Вкладчик даёт деньги в долг и получает их обратно с процентами', 3], ['Стартап берёт займ у сотни людей под 10% годовых', 3],
  ['Вкладчик получает долю (акции) компании', 4], ['Инвесторы-люди становятся совладельцами стартапа', 4],
].map(([t, b]) => ({t, b}));
ENT.game('crowd', {title:'Модели краудфандинга', emoji:'💸', chapter:10, topic:'10-2', short:'5 моделей Брэдфорда',
  desc:'Стивен Брэдфорд выделил 5 моделей краудфандинга. Определите модель по описанию.',
  mount(el, ctx){ G.sortGame(el, ctx, {items:CR, bins:['Благотворительность','Нефинанс. вознаграждение','Предзаказ','Заёмный капитал','Акционерный капитал'], prompt:'Какая модель?'}); }});

/* ================= Карточки терминов (из заданий на соответствие) ================= */
ENT.game('terms', {title:'Карточки терминов', emoji:'🗂️', chapter:9, featured:true, short:'Повторяй термины любого раздела',
  desc:'Карточки собраны из заданий на соответствие. Нажмите на карточку, чтобы перевернуть, и отметьте, знали ли вы ответ.',
  mount(el, ctx){
    let ch = 9, deck = [], i = 0, known = 0;
    const chips = h('div',{class:'chips',style:'margin-bottom:10px'});
    const flip = h('div',{class:'flip'}, h('div',{class:'in'}, h('div',{class:'f'}), h('div',{class:'bk'})));
    const prog = h('div',{class:'small muted',style:'text-align:center'});
    const btns = h('div',{class:'row',style:'justify-content:center;margin-top:10px'},
      h('button',{class:'btn',onclick:() => next(false)},'Не знал'), h('button',{class:'btn pri',onclick:() => next(true)},'Знал ✓'));
    el.append(chips, prog, flip, btns);
    flip.addEventListener('click', () => flip.classList.toggle('on'));
    const build = () => {
      const c = ENT.chapters.find(x => x.id === ch); const set = new Map();
      (c ? c.topics : []).forEach(t => t.qs.forEach(q => (q.m || []).forEach(([l, r]) => { const L = ENT.toText(l), R = ENT.toText(r); if (L.length < 60 && !set.has(L)) set.set(L, R); })));
      deck = shuffle([...set.entries()]); i = 0; known = 0; show();
      chips.replaceChildren(...ENT.chapters.map(c => h('button',{class:'chipb' + (c.id === ch ? ' on' : ''),title:c.title,onclick:() => { ch = c.id; build(); }}, `${c.icon || ''} ${c.id}`)));
    };
    const show = () => {
      flip.classList.remove('on');
      if (!deck.length){ flip.querySelector('.f').textContent = 'Нет карточек'; return; }
      if (i >= deck.length){ flip.querySelector('.f').textContent = `Готово! Знали ${known} из ${deck.length}`; flip.querySelector('.bk').textContent = 'Выберите раздел, чтобы начать снова'; prog.textContent = ''; const b = ctx.load('best') || {}; b[ch] = Math.max(b[ch] || 0, known); ctx.save('best', b); return; }
      prog.textContent = `${i + 1} из ${deck.length} · раздел ${ch}`;
      setTimeout(() => { flip.querySelector('.f').textContent = deck[i][0]; flip.querySelector('.bk').textContent = deck[i][1]; }, flip.classList.contains('on') ? 250 : 0);
    };
    const next = ok => { if (i >= deck.length){ build(); return; } if (ok) known++; i++; show(); };
    build();
  }});
})();
