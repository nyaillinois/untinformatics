/* Генераторы задач: каждый вызов — новая задача в формате ЕНТ (4 варианта, один верный).
   ENT.gen(id, () => ({q, o, a, e, mono?, html?})) */
(function(){
'use strict';
const {rnd, pick, shuffle, esc} = ENT;
const SUB = {'2':'₂','8':'₈','10':'₁₀','16':'₁₆','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','9':'₉'};
const sub = b => SUB[b] || ('(' + b + ')');

/* q: текст (HTML), right: верный ответ, wrong: массив неверных (лишние/повторы отбрасываются),
   при нехватке для числового ответа добавляются соседние числа */
function mk(q, right, wrong, e, more){
  const r = String(right), o = [r];
  const add = w => { const s = String(w); if (s !== 'NaN' && s !== 'undefined' && !o.includes(s) && o.length < 4) o.push(s); };
  wrong.forEach(add);
  if (more && more.fill) for (let t = 0; t < 40 && o.length < 4; t++) add(more.fill());
  let k = 1;
  if (typeof right === 'number') while (o.length < 4){ for (const c of [right + k, right - k]) if (c >= 0) add(c); k++; }
  const res = Object.assign({q, o, a:0, e: e || '', mono:true}, more || {});
  delete res.fill;
  if (o.length < 4) res._retry = true;
  return res;
}
/* регистрация с повтором, если не удалось набрать 4 разных варианта */
const gen = (id, fn) => ENT.gen(id, () => { let q; for (let t = 0; t < 30; t++){ q = fn(); if (q && !q._retry) return q; } return q; });
const pow2 = n => 2 ** n;
const fmt = x => String(x).replace('.', ',');

/* ================= 2-1 Единицы ================= */
const UN = ['бит','байт','Кбайт','Мбайт','Гбайт'];
const UF = [1, 8, 8*1024, 8*1024**2, 8*1024**3];
gen('units', () => {
  const v = rnd(0, 2);
  if (v === 0){ // из большего в меньшее
    const i = rnd(2, 4), j = rnd(Math.max(0, i - 2), i - 1), n = pick([1,2,3,4,5,6,8,10,16,32]);
    const ans = n * UF[i] / UF[j];
    const lv = i - Math.max(j, 1);
    const w = [ans / 1024 ** lv * 1000 ** lv, ans * 8, ans / 8, ans * 1024].filter(Number.isInteger);
    return mk(`${n} ${UN[i]} = ? ${UN[j]}`, ans, w, `1 ${UN[i]} = ${UF[i]/UF[j]} ${UN[j]}, значит ${n} · ${UF[i]/UF[j]} = ${ans}.`);
  }
  if (v === 1){ // из меньшего в большее
    const i = rnd(2, 4), j = rnd(Math.max(0, i - 2), i - 1), n = pick([1,2,4,8,16,32,64,128]);
    const val = n * UF[i] / UF[j];
    return mk(`${val} ${UN[j]} = ? ${UN[i]}`, n, [n * 2, n / 2, n * 8, n * 1024].filter(x => x !== n), `Делим на ${UF[i]/UF[j]}: ${val} / ${UF[i]/UF[j]} = ${n}.`);
  }
  const a = rnd(14, 26), units = [['Кбайт', 13], ['Мбайт', 23]].filter(u => a >= u[1]);
  const [u, p] = pick(units);
  return mk(`2<sup>${a}</sup> бит = ? ${u}`, pow2(a - p), [pow2(a - p + 3), pow2(a - p - 1), pow2(a - p + 1), pow2(a - 10)].filter(x => x >= 1),
    `1 ${u} = 2<sup>${p}</sup> бит (2<sup>3</sup> бит в байте · 2<sup>${p-3}</sup>). 2<sup>${a}</sup> / 2<sup>${p}</sup> = 2<sup>${a-p}</sup> = ${pow2(a-p)}.`);
});
gen('units_cmp', () => {
  for (let t = 0; t < 50; t++){
    const items = [];
    const seen = new Set();
    while (items.length < 4){
      const i = rnd(0, 3), n = pick([1,2,3,4,8,16,512,1024,2048,8192]);
      const bits = n * UF[i];
      if (seen.has(bits)) continue; seen.add(bits); items.push([`${n} ${UN[i]}`, bits]);
    }
    items.sort((x, y) => y[1] - x[1]);
    if (items[0][1] === items[1][1]) continue;
    const big = Math.random() < 0.6;
    const r = big ? items[0] : items[3];
    return {q:`Какой объём информации ${big ? 'наибольший' : 'наименьший'}?`, o:[r[0], ...items.filter(x => x !== r).map(x => x[0])], a:0,
      e:'Переведём всё в биты: ' + items.map(x => `${x[0]} = ${x[1].toLocaleString('ru')} бит`).join('; ') + '.'};
  }
});

/* ================= 2-2 Объём информации ================= */
gen('hartley', () => {
  const i = rnd(2, 8), N = pow2(i);
  if (Math.random() < 0.5)
    return mk(`Сколько бит информации несёт сообщение о том, что из ${N} равновероятных вариантов выбран один?`, i, [i + 1, i - 1, N / 2, N],
      `Формула Хартли: N = 2<sup>i</sup>. ${N} = 2<sup>${i}</sup>, i = ${i} бит.`);
  return mk(`Сообщение о выборе одного из равновероятных вариантов несёт ${i} бит информации. Сколько было вариантов?`, N, [i * 2, N / 2, N * 2, i * i],
    `N = 2<sup>i</sup> = 2<sup>${i}</sup> = ${N}.`);
});
gen('vol_text', () => {
  const pages = pick([4,8,16,32]), lines = pick([32,64]), chars = pick([32,64,128]), bits = pick([8,16]);
  const total = pages * lines * chars, kb = total * bits / 8 / 1024;
  const enc = bits === 8 ? '8-битной кодировке (КОИ-8 / ASCII)' : '16-битной кодировке Unicode';
  return mk(`Текст содержит ${pages} страниц, на каждой ${lines} строк по ${chars} символов. Текст записан в ${enc}. Определите информационный объём текста в Кбайтах.`,
    kb, [kb * 8, kb * 2, kb / 2, total * bits / 8 / 1000], `${pages} · ${lines} · ${chars} = ${total} символов · ${bits/8} байт = ${total * bits / 8} байт = ${kb} Кбайт.`);
});
gen('vol_alpha', () => {
  let N; do { N = rnd(5, 120); } while (Number.isInteger(Math.log2(N)) && Math.random() < 0.6);
  const i = Math.ceil(Math.log2(N)), L = pick([10,20,25,40,50,64,100,128]);
  const asBytes = (L * i) % 8 === 0 && Math.random() < 0.4;
  const ans = asBytes ? L * i / 8 : L * i;
  return mk(`Алфавит содержит ${N} символов. Каков информационный объём сообщения из ${L} символов в ${asBytes ? 'байтах' : 'битах'}?`,
    ans, (asBytes ? [L * (i - 1) / 8, L * i, L, L * (i + 1) / 8] : [L * (i - 1), L * (i + 1), L * N, L * 8]).filter(Number.isInteger),
    `2<sup>${i-1}</sup> = ${pow2(i-1)} &lt; ${N} ≤ 2<sup>${i}</sup> = ${pow2(i)}, значит на символ нужно i = ${i} бит. ${L} · ${i} = ${L*i} бит${asBytes ? ` = ${ans} байт` : ''}.`);
});
gen('vol_img', () => {
  const W = pick([64,128,256,512,1024]), H = pick([64,128,256,512]), i = pick([1,2,4,8,16,24]);
  const kb = W * H * i / 8 / 1024;
  if (!Number.isInteger(kb)) return ENT.gens.vol_img();
  const col = i === 24 ? 'в 24-битном цвете (True Color)' : `с палитрой из ${pow2(i)} цветов`;
  if (Math.random() < 0.7)
    return mk(`Растровое изображение размером ${W}×${H} пикселей сохранено ${col}. Каков информационный объём изображения в Кбайтах?`,
      kb, [kb * 8, W * H * pow2(i) / 8 / 1024, kb * 2, kb / 2].filter(x => Number.isInteger(x) && x > 0),
      `${i === 24 ? 'Глубина цвета 24 бита' : `${pow2(i)} = 2<sup>${i}</sup>, глубина цвета i = ${i} бит`}. ${W} · ${H} · ${i} = ${W*H*i} бит = ${W*H*i/8} байт = ${kb} Кбайт.`);
  if (i > 16) return ENT.gens.vol_img();
  return mk(`Изображение ${W}×${H} пикселей занимает ${kb} Кбайт. Какое максимальное количество цветов в палитре?`,
    pow2(i), [i, pow2(i + 1), pow2(i) / 2, i * 2].filter(x => x >= 2),
    `${kb} Кбайт = ${kb * 8192} бит. На пиксель: ${kb*8192} / (${W}·${H}) = ${i} бит. Цветов: 2<sup>${i}</sup> = ${pow2(i)}.`);
});
gen('vol_sound', () => {
  const f = pick([8,11,16,22,32,44,48]), b = pick([8,16,24]), t = pick([1,2,5,10,20,30,60]), ch = pick([1,2]);
  const bytes = f * 1000 * b * t * ch / 8;
  return mk(`Звук записан с частотой дискретизации ${f} кГц, глубиной кодирования ${b} бит, ${ch === 1 ? 'моно' : 'стерео'}. Длительность ${t} с. Каков объём файла в байтах (без сжатия)?`,
    bytes, [bytes * 8, ch === 1 ? bytes * 2 : bytes / 2, f * b * t * ch / 8, Math.round(bytes * 1.024)],
    `A = f · b · t · k = ${f*1000} · ${b} · ${t} · ${ch} = ${f*1000*b*t*ch} бит = ${bytes} байт${ch === 2 ? " (стерео — 2 канала)" : ""}.`);
});
gen('vol_time', () => {
  const a = rnd(1, 8), b = rnd(10, 20);
  const sizeKB = pow2(a), speed = pow2(b);
  const t = sizeKB * 8192 / speed;
  if (!(t >= 1 && Number.isInteger(t))) return ENT.gens.vol_time();
  return mk(`Файл размером ${sizeKB} Кбайт передаётся со скоростью ${speed} бит/с. Сколько секунд займёт передача?`,
    t, [t * 8, t / 8, sizeKB * 1000 * 8 / speed, t * 2].filter(x => Number.isInteger(x) && x > 0),
    `t = V / v = ${sizeKB} · 2<sup>13</sup> бит / 2<sup>${b}</sup> бит/с = 2<sup>${a + 13 - b}</sup> = ${t} с.`);
});

/* ================= 2-4 Системы счисления ================= */
const toB = (n, b) => n.toString(b).toUpperCase();
const flipBit = s => { const i = rnd(0, s.length - 1); return s.slice(0, i) + (s[i] === '1' ? '0' : '1') + s.slice(i + 1); };
gen('dec2bin', () => {
  const n = rnd(9, 255), r = toB(n, 2);
  return mk(`Переведите число ${n}${sub(10)} в двоичную систему счисления.`, r, [flipBit(r), toB(n + 1, 2), r.split('').reverse().join(''), toB(n - 1, 2), flipBit(r)],
    `Делим на 2 и записываем остатки снизу вверх: ${n} = ${r}${sub(2)}.`, {fill:() => flipBit(r)});
});
gen('bin2dec', () => {
  const n = rnd(9, 255), r = toB(n, 2);
  const terms = r.split('').map((d, i) => d === '1' ? `2<sup>${r.length - 1 - i}</sup>` : null).filter(Boolean).join(' + ');
  return mk(`Переведите число ${r}${sub(2)} в десятичную систему.`, n, [n + 1, n - 1, parseInt(r.split('').reverse().join(''), 2), n + pow2(rnd(1, 4)), n * 2],
    `${terms} = ${n}.`);
});
gen('dec2oct', () => {
  const n = rnd(20, 511), r = toB(n, 8);
  return mk(`Переведите число ${n}${sub(10)} в восьмеричную систему.`, r, [toB(n + 1, 8), toB(n, 8).split('').reverse().join(''), toB(n - 8, 8), String(n % 100 + 10)],
    `Делим на 8 и записываем остатки снизу вверх: ${n}${sub(10)} = ${r}${sub(8)}.`, {fill:() => toB(n + rnd(-12, 12), 8)});
});
gen('dec2hex', () => {
  const n = rnd(26, 1000), r = toB(n, 16);
  return mk(`Переведите число ${n}${sub(10)} в шестнадцатеричную систему.`, r, [toB(n + 1, 16), toB(n - 16, 16), toB(n, 16).split('').reverse().join(''), toB(n + 16, 16)],
    `Делим на 16, остатки 10–15 записываем буквами A–F: ${n}${sub(10)} = ${r}${sub(16)}.`, {fill:() => toB(n + rnd(-20, 20), 16)});
});
gen('hex2dec', () => {
  const n = rnd(26, 1000), r = toB(n, 16);
  return mk(`Переведите число ${r}${sub(16)} в десятичную систему.`, n, [n + 1, n - 16, n + 10, parseInt(r.split('').reverse().join(''), 16)],
    r.split('').map((d, i) => `${parseInt(d, 16)}·16<sup>${r.length - 1 - i}</sup>`).join(' + ') + ` = ${n}.`);
});
gen('bin2hex', () => {
  const n = rnd(40, 4095), b = toB(n, 2), r = toB(n, 16);
  const pad = b.padStart(Math.ceil(b.length / 4) * 4, '0').match(/.{4}/g).join(' ');
  return mk(`Переведите двоичное число ${b}${sub(2)} в шестнадцатеричную систему.`, r, [toB(n + 1, 16), toB(n ^ 16, 16), toB(n, 8), toB(n - 1, 16)],
    `Разбиваем на тетрады справа налево: ${pad} → ${r}${sub(16)}.`, {fill:() => toB(n + rnd(-20, 20), 16)});
});
gen('oct2bin', () => {
  const n = rnd(20, 511), o = toB(n, 8), r = toB(n, 2);
  return mk(`Переведите число ${o}${sub(8)} в двоичную систему.`, r, [flipBit(r), toB(n + 1, 2), toB(parseInt(o, 10) > 0 ? parseInt(o, 10) : n + 2, 2), flipBit(r)],
    `Каждую восьмеричную цифру заменяем триадой: ${o.split('').map(d => d + '→' + parseInt(d).toString(2).padStart(3, '0')).join(', ')}.`, {fill:() => flipBit(r)});
});
gen('count_ones', () => {
  const n = rnd(30, 1023), r = toB(n, 2), c = r.split('1').length - 1;
  return mk(`Сколько единиц в двоичной записи числа ${n}${sub(10)}?`, c, [c + 1, c - 1, c + 2, r.length - c],
    `${n} = ${r}${sub(2)} — единиц: ${c}.`);
});
gen('cmp_bases', () => {
  for (let t = 0; t < 50; t++){
    const base = rnd(40, 200);
    const vals = shuffle([base, base + rnd(1, 6), base - rnd(1, 6), base + rnd(7, 15)]);
    if (new Set(vals).size < 4) continue;
    const bases = shuffle([2, 8, 16, 10]);
    const items = vals.map((v, i) => [toB(v, bases[i]) + sub(bases[i]), v]);
    const big = Math.random() < 0.6;
    const sorted = items.slice().sort((x, y) => y[1] - x[1]);
    const r = big ? sorted[0] : sorted[3];
    return {q:`Укажите ${big ? 'наибольшее' : 'наименьшее'} число.`, o:[r[0], ...items.filter(x => x !== r).map(x => x[0])], a:0, mono:true,
      e:'В десятичной системе: ' + items.map(x => `${x[0]} = ${x[1]}`).join(', ') + '.'};
  }
});
gen('base_find', () => {
  const b = rnd(3, 9), d1 = rnd(1, b - 1), d0 = rnd(0, b - 1), N = d1 * b + d0;
  return mk(`Десятичное число ${N} в некоторой системе счисления записывается как ${d1}${d0}. Определите основание системы.`, b, [b + 1, b - 1, b + 2, 10],
    `${d1}·b + ${d0} = ${N} → b = (${N} − ${d0}) / ${d1} = ${b}.`);
});

/* ================= 2-5 ASCII ================= */
gen('ascii_shift', () => {
  const up = Math.random() < 0.5, base = up ? 65 : 97;
  const i = rnd(0, 20), j = rnd(0, 25);
  if (i === j) return ENT.gens.ascii_shift();
  const c1 = String.fromCharCode(base + i), c2 = String.fromCharCode(base + j);
  if (Math.random() < 0.6)
    return mk(`В таблице ASCII код буквы «${c1}» равен ${base + i}. Каков код буквы «${c2}»?`, base + j, [base + j + 1, base + j - 1, base + j + (up ? 32 : -32), base + i + j],
      `Латинские буквы идут по алфавиту подряд: ${c2} на ${j - i} позиций ${j > i ? 'дальше' : 'раньше'} ${c1}: ${base + i} ${j > i ? '+' : '−'} ${Math.abs(j - i)} = ${base + j}.`);
  const k = base + j;
  return mk(`Код буквы «${c1}» в ASCII равен ${base + i}. Какая буква имеет код ${k}?`, c2,
    [String.fromCharCode(k + 1), String.fromCharCode(k - 1), String.fromCharCode(up ? k + 32 : k - 32), String.fromCharCode(base + ((j + 2) % 26))],
    `${k} − ${base + i} = ${k - base - i}: сдвигаемся от «${c1}» на ${k - base - i} букв → «${c2}».`, {fill:() => String.fromCharCode(base + rnd(0, 25))});
});

/* ================= 2-7 Логика ================= */
const imp = (a, b) => (!a || b) ? 1 : 0;
const LT = [
  ['(A ∨ B) ∧ ¬C', (A,B,C) => (A||B) && !C],
  ['¬A ∧ (B ∨ C)', (A,B,C) => !A && (B||C)],
  ['A ∧ B ∨ ¬C', (A,B,C) => (A&&B) || !C],
  ['¬(A ∨ B) ∨ C', (A,B,C) => !(A||B) || C],
  ['(A → B) ∧ C', (A,B,C) => imp(A,B) && C],
  ['A ∨ ¬B ∧ C', (A,B,C) => A || (!B && C)],
  ['¬(A ∧ B) ∧ C', (A,B,C) => !(A&&B) && C],
  ['(A ≡ B) ∨ ¬C', (A,B,C) => (A===B) || !C],
  ['A ∧ ¬B ∧ ¬C', (A,B,C) => A && !B && !C],
  ['(¬A ∨ B) ∧ (A ∨ C)', (A,B,C) => (!A||B) && (A||C)],
  ['¬A → (B ∧ C)', (A,B,C) => imp(!A, B&&C)],
  ['(A ∨ B) → C', (A,B,C) => imp(A||B, C)],
  ['¬(A → B) ∨ C', (A,B,C) => !imp(A,B) || C],
  ['(A ∧ ¬B) ∨ (B ∧ C)', (A,B,C) => (A&&!B) || (B&&C)],
];
const ROWS = [];
for (let i = 0; i < 8; i++) ROWS.push([(i >> 2) & 1, (i >> 1) & 1, i & 1]);
const ev = (f, r) => f(!!r[0], !!r[1], !!r[2]) ? 1 : 0;
const LOGIC_E = 'Порядок действий: скобки, ¬ (НЕ), ∧ (И), ∨ (ИЛИ), → (импликация), ≡ (эквивалентность). A → B ложно только при 1 → 0.';
gen('truth_val', () => {
  const [s, f] = pick(LT);
  if (Math.random() < 0.45){
    const r = pick(ROWS), v = ev(f, r);
    return {q:`Чему равно значение выражения <b>F = ${s}</b> при A = ${r[0]}, B = ${r[1]}, C = ${r[2]}?`, o:[String(v), String(1 - v)], a:0, mono:true, e:LOGIC_E};
  }
  const want = Math.random() < 0.5 ? 1 : 0;
  const good = ROWS.filter(r => ev(f, r) === want), bad = ROWS.filter(r => ev(f, r) !== want);
  if (!good.length || bad.length < 3) return ENT.gens.truth_val();
  const g = pick(good), bs = shuffle(bad).slice(0, 3);
  const lab = r => `A=${r[0]}, B=${r[1]}, C=${r[2]}`;
  return {q:`При каком наборе значений выражение <b>F = ${s}</b> ${want ? 'истинно' : 'ложно'}?`, o:[lab(g), ...bs.map(lab)], a:0, mono:true,
    e:`Проверьте каждый набор подстановкой. ${LOGIC_E}`};
});
gen('truth_rows', () => {
  const n = rnd(2, 7);
  if (Math.random() < 0.7)
    return mk(`Сколько строк (наборов значений, без заголовка) в таблице истинности логического выражения с ${n} переменными?`, pow2(n), [2 * n, n * n, pow2(n + 1), pow2(n) - 1],
      `Число строк = 2<sup>n</sup> = 2<sup>${n}</sup> = ${pow2(n)}.`);
  const ops = rnd(1, 4);
  return mk(`Логическое выражение содержит ${n} переменных и ${ops} логических операций. Сколько столбцов в его таблице истинности (по одному на каждую переменную и операцию)?`, n + ops, [n * ops, pow2(n), n + ops + 1, n],
    `Столбцы = переменные + операции = ${n} + ${ops} = ${n + ops}.`);
});
gen('truth_count', () => {
  const [s, f] = pick(LT);
  const cnt = ROWS.filter(r => ev(f, r)).length;
  const want = Math.random() < 0.6;
  const ans = want ? cnt : 8 - cnt;
  return mk(`Сколько существует наборов значений переменных (A, B, C), при которых выражение <b>F = ${s}</b> ${want ? 'истинно' : 'ложно'}?`, ans, [8 - ans, ans + 1, ans - 1, ans + 2].filter(x => x >= 0 && x <= 8),
    `Всего 2<sup>3</sup> = 8 наборов. Таблица: ` + ROWS.map(r => `${r.join('')}→${ev(f, r)}`).join(', ') + '.');
});

/* ================= 2-9 Схемы ================= */
const GATES = {'И':(a,b)=>a&b, 'ИЛИ':(a,b)=>a|b};
gen('circuit_eval', () => {
  const g1 = pick(['И','ИЛИ']), g2 = pick(['И','ИЛИ']), notAt = pick(['none','A','out','mid']);
  const sym = {'И':'∧','ИЛИ':'∨'};
  let a1 = notAt === 'A' ? '¬A' : 'A';
  let mid = `(${a1} ${sym[g1]} B)`;
  if (notAt === 'mid') mid = `¬${mid}`;
  let F = `${mid} ${sym[g2]} C`;
  if (notAt === 'out') F = `¬(${F})`;
  const desc = `Сигналы ${notAt === 'A' ? '¬A (A через элемент НЕ)' : 'A'} и B поступают на элемент <b>${g1}</b>; ` +
    (notAt === 'mid' ? 'его выход проходит через элемент <b>НЕ</b>; ' : '') +
    `полученный сигнал и C поступают на элемент <b>${g2}</b>` + (notAt === 'out' ? '; выход проходит через элемент <b>НЕ</b>.' : '.');
  const calc = (A, B, C) => { let x = notAt === 'A' ? 1 - A : A; let m = GATES[g1](x, B); if (notAt === 'mid') m = 1 - m; let o = GATES[g2](m, C); if (notAt === 'out') o = 1 - o; return o; };
  if (Math.random() < 0.5){
    const A = rnd(0,1), B = rnd(0,1), C = rnd(0,1), v = calc(A, B, C);
    return {q:`Логическая схема: ${desc}<br>Что будет на выходе при A = ${A}, B = ${B}, C = ${C}?`, o:[String(v), String(1 - v)], a:0, mono:true,
      e:`Схема соответствует формуле F = ${F}. Подставьте значения по шагам.`};
  }
  const wrong = [F.replace(sym[g1], sym[g1] === '∧' ? '∨' : '∧'), F.replace(` ${sym[g2]} C`, ` ${sym[g2] === '∧' ? '∨' : '∧'} C`), notAt === 'none' ? `¬(${F})` : `(A ${sym[g1]} B) ${sym[g2]} C`, `A ${sym[g1]} (B ${sym[g2]} C)`];
  return mk(`Какая формула соответствует логической схеме? ${desc}`, F, wrong, `Идём от входов к выходу: F = ${F}.`, {fill:() => `${pick(['A','¬A'])} ${pick(['∧','∨'])} (B ${pick(['∧','∨'])} C)`});
});

/* ================= 3-2 Пропускная способность ================= */
gen('net_vol', () => {
  const b = rnd(10, 20), t = pick([4,8,16,32,64]), v = pow2(b);
  const bits = v * t, kb = bits / 8192;
  if (!Number.isInteger(kb) || kb < 1) return ENT.gens.net_vol();
  return mk(`Скорость передачи данных ${v} бит/с. Какой объём (в Кбайтах) можно передать за ${t} секунд?`, kb, [kb * 8, bits / 1024, kb / 2, kb * 2].filter(x => Number.isInteger(x) && x > 0),
    `V = v · t = ${v} · ${t} = ${bits} бит; / 8 / 1024 = ${kb} Кбайт.`);
});
gen('net_time', () => { const q = ENT.gens.vol_time(); return q; });
gen('net_speed', () => {
  const a = rnd(2, 10), t = pick([2,4,8,16,32]);
  const bits = pow2(a) * 8192, v = bits / t;
  if (!Number.isInteger(v)) return ENT.gens.net_speed();
  return mk(`Файл размером ${pow2(a)} Кбайт передан за ${t} с. Какова скорость передачи в бит/с?`, v, [v / 8, v * 2, pow2(a) * 1000 * 8 / t, v / 2].filter(x => Number.isInteger(x) && x > 0),
    `v = V / t = ${pow2(a)} · 8 · 1024 / ${t} = ${v} бит/с.`);
});

/* ================= 3-5 IP ================= */
const ipStr = a => a.join('.');
gen('ip_valid', () => {
  const ok = () => [rnd(1, 223), rnd(0, 255), rnd(0, 255), rnd(1, 254)];
  const good = ipStr(ok());
  const b1 = ok(); b1[rnd(0, 3)] = rnd(256, 999);
  const b2 = ok().slice(0, 3);
  const b3 = ok().concat([rnd(0, 255)]);
  const b4 = ok(); b4[rnd(1, 2)] = rnd(256, 300);
  const b5 = ipStr(ok()).replace('.', ',');
  const wrong = shuffle([ipStr(b1), ipStr(b2), ipStr(b3), ipStr(b4), b5]).slice(0, 3);
  const inverse = Math.random() < 0.3;
  if (inverse){
    const g2 = [good, ipStr(ok()), ipStr(ok())];
    return {q:'Какая запись НЕ может быть IP-адресом?', o:[wrong[0], ...g2], a:0, mono:true, e:'IP-адрес (IPv4) — 4 числа от 0 до 255, разделённые точками.'};
  }
  return {q:'Какая из записей может быть IP-адресом?', o:[good, ...wrong], a:0, mono:true, e:'IP-адрес (IPv4) — ровно 4 числа от 0 до 255, разделённые точками.'};
});
const MASKS = [128,192,224,240,248,252];
gen('ip_net', () => {
  const pos = rnd(2, 3), m = pick(MASKS);
  const ip = [pick([10,172,192]), rnd(0, 255), rnd(0, 255), rnd(1, 254)];
  const mask = [255, 255, pos === 2 ? m : 255, pos === 3 ? m : 0];
  const net = ip.map((x, i) => x & mask[i]);
  const w1 = ip.map((x, i) => i === pos ? (x | (255 - m)) : i > pos ? 255 : net[i]);
  const w2 = ip.map((x, i) => i === pos ? x : i > pos ? 0 : x);
  const w3 = ip.map((x, i) => i === pos ? m : i > pos ? 0 : x);
  return mk(`IP-адрес узла ${ipStr(ip)}, маска ${ipStr(mask)}. Определите адрес сети.`, ipStr(net), [ipStr(w1), ipStr(w2), ipStr(w3), ipStr(net.map((x, i) => i === pos ? Math.min(255, x + (256 - m)) : x))],
    `Адрес сети = IP AND маска (поразрядно). ${ip[pos]} = ${ip[pos].toString(2).padStart(8,'0')}, ${m} = ${m.toString(2)}, AND → ${net[pos].toString(2).padStart(8,'0')} = ${net[pos]}.` + (pos === 2 ? ' Последний байт маски 0 → в адресе сети 0.' : ''));
});
gen('ip_hosts', () => {
  const n = rnd(20, 30), h = 32 - n, tot = pow2(h);
  const dotted = [0,1,2,3].map(i => { const bits = Math.max(0, Math.min(8, n - i * 8)); return 256 - pow2(8 - bits); });
  const useDot = Math.random() < 0.6;
  return mk(`Маска сети ${useDot ? ipStr(dotted) : '/' + n}. Сколько компьютеров (узлов) можно адресовать в этой сети? (адрес сети и широковещательный адрес не выдаются)`,
    tot - 2, [tot, tot - 1, pow2(h - 1), pow2(n) - 2],
    `${useDot ? `Маска ${ipStr(dotted)} = ${n} единиц, ` : ''}на узлы остаётся ${h} бит: 2<sup>${h}</sup> − 2 = ${tot - 2}.`);
});
gen('ip_hostnum', () => {
  const m = pick(MASKS), last = rnd(1, 254);
  const ip = [192, 168, rnd(0, 255), last];
  const num = last & (255 - m);
  if (num === 0 || num === 255 - m) return ENT.gens.ip_hostnum();
  return mk(`IP-адрес компьютера ${ipStr(ip)}, маска 255.255.255.${m}. Каков номер компьютера в сети?`, num, [last, last & m, 255 - m, num + 1],
    `Номер компьютера = IP AND (НЕ маска). ${last} = ${last.toString(2).padStart(8,'0')}, НЕ ${m} = ${(255 - m).toString(2).padStart(8,'0')} → ${num}.`);
});
gen('ip_restore', () => {
  const LETTERS = 'АБВГ';
  for (let t = 0; t < 200; t++){
    const ip = ipStr([rnd(1, 223), rnd(0, 255), rnd(0, 255), rnd(0, 255)]);
    const cuts = new Set(); while (cuts.size < 3) cuts.add(rnd(1, ip.length - 1));
    const cs = [...cuts].sort((a, b) => a - b);
    const frags = [ip.slice(0, cs[0]), ip.slice(cs[0], cs[1]), ip.slice(cs[1], cs[2]), ip.slice(cs[2])];
    if (frags.some(f => f.length > 4)) continue;
    const perm = shuffle([0,1,2,3]);           // perm[k] = индекс фрагмента под буквой k
    const lab = frags.map((_, i) => perm.indexOf(i)); // буква для фрагмента i
    const valid = s => { const p = s.split('.'); return p.length === 4 && p.every(x => /^(0|[1-9]\d{0,2})$/.test(x) && +x <= 255); };
    const perms = [];
    const rec = (cur, used) => { if (cur.length === 4){ perms.push(cur.slice()); return; } for (let i = 0; i < 4; i++) if (!used[i]){ used[i] = 1; cur.push(i); rec(cur, used); cur.pop(); used[i] = 0; } };
    rec([], [0,0,0,0]);
    const okP = perms.filter(p => valid(p.map(k => frags[perm[k]]).join('')));
    if (okP.length !== 1) continue;
    const ans = okP[0].map(k => LETTERS[k]).join('');
    const wrong = shuffle(perms.filter(p => p !== okP[0])).slice(0, 3).map(p => p.map(k => LETTERS[k]).join(''));
    const shown = [0,1,2,3].map(k => `<b>${LETTERS[k]}</b>: <code>${frags[perm[k]]}</code>`).join('&nbsp;&nbsp; ');
    return {q:`Петя записал IP-адрес на листке, но листок порвали на 4 части: ${shown}. Восстановите IP-адрес — укажите последовательность букв.`,
      o:[ans, ...wrong], a:0, mono:true, e:`Верный адрес: ${ip}. Каждое число от 0 до 255, без ведущих нулей, ровно 4 числа.`};
  }
  return ENT.gens.ip_valid();
});

/* ================= 4 Электронные таблицы ================= */
const COLS = 'ABCDEFGH';
const tableHtml = (vals, cols, rows) => {
  let s = '<table class="grid-sheet"><tr><th></th>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr>';
  for (let r = 0; r < rows; r++) s += `<tr><th>${r + 1}</th>` + cols.map(c => `<td>${vals[c + (r + 1)] ?? ''}</td>`).join('') + '</tr>';
  return s + '</table>';
};
gen('xl_range', () => {
  const c1 = rnd(0, 3), c2 = rnd(c1, 6), r1 = rnd(1, 5), r2 = rnd(r1, 12);
  if (c1 === c2 && r1 === r2) return ENT.gens.xl_range();
  const w = c2 - c1 + 1, hh = r2 - r1 + 1, n = w * hh;
  return mk(`Сколько ячеек входит в диапазон ${COLS[c1]}${r1}:${COLS[c2]}${r2}?`, n, [w + hh, n + w, (w + 1) * hh, w * (hh - 1)].filter(x => x > 0),
    `Столбцов ${COLS[c1]}…${COLS[c2]}: ${w}, строк ${r1}…${r2}: ${hh}. ${w} · ${hh} = ${n}.`);
});
gen('xl_formula', () => {
  const A = rnd(2, 9), B = rnd(2, 9), C = rnd(1, 6);
  const T = [
    [`=A1+B1*C1`, A + B * C, (A + B) * C],
    [`=(A1+B1)*C1`, (A + B) * C, A + B * C],
    [`=A1^2-B1`, A * A - B, 2 * A - B],
    [`=A1*B1-C1*2`, A * B - C * 2, A * (B - C) * 2],
    [`=(A1+B1+C1)*2`, (A + B + C) * 2, A + B + C * 2],
    [`=A1+B1^2`, A + B * B, (A + B) ** 2],
    [`=A1*(B1+C1)-B1`, A * (B + C) - B, A * B + C - B],
  ];
  const [f, v, w] = pick(T);
  return mk(`В ячейках: A1 = ${A}, B1 = ${B}, C1 = ${C}. Чему равно значение формулы <code>${f}</code>?`, v, [w, v + 1, v - 2, v * 2],
    `Порядок действий: скобки, ^ (степень), * и /, + и −. Результат: ${v}.`);
});
function shiftF(f, dc, dr){ return f.replace(/\$?[A-H]\$?\d+/g, ref => {
  const m = ref.match(/(\$?)([A-H])(\$?)(\d+)/);
  const c = m[1] ? '$' + m[2] : COLS[COLS.indexOf(m[2]) + dc];
  const rn = +m[4] + dr;
  const r = m[3] ? '$' + m[4] : (rn >= 1 ? String(rn) : '#');
  return (c || '#') + r;
}); }
gen('xl_copy', () => {
  for (let t = 0; t < 30; t++){
    const r1 = () => { const c = COLS[rnd(0, 2)], r = rnd(1, 4); const k = rnd(0, 3); return (k === 1 || k === 3 ? '$' : '') + c + (k >= 2 ? '$' : '') + r; };
    const op = pick(['+','*','-']);
    const f = `=${r1()}${op}${r1()}`;
    const fc = rnd(2, 4), fr = rnd(1, 4), tc = fc + rnd(-1, 2), tr = fr + rnd(-1, 3);
    if (tc < 0 || tr < 1 || (tc === fc && tr === fr)) continue;
    const dc = tc - fc, dr = tr - fr;
    const ans = shiftF(f, dc, dr);
    if (ans.includes('#')) continue;
    const allRel = shiftF(f.replace(/\$/g, ''), dc, dr), none = f, swapped = shiftF(f, dr, dc);
    if (allRel.includes('#') || swapped.includes('#')) continue;
    return mk(`В ячейке ${COLS[fc]}${fr} записана формула <code>${f}</code>. Её скопировали в ячейку ${COLS[tc]}${tr}. Какой вид примет формула?`, ans, [allRel, none, swapped, shiftF(f.replace(/\$/g, ''), dc + 1, dr)].filter(x => !x.includes('#')),
      `Сдвиг: на ${dc} столбц. и ${dr} строк. Части со знаком $ не меняются, остальные сдвигаются.`, {fill:() => shiftF(f, rnd(-1, 2), rnd(-1, 2))});
  }
  return ENT.gens.xl_range();
});
gen('xl_copy_val', () => {
  const vals = {};
  ['A','B'].forEach(c => { for (let r = 1; r <= 4; r++) vals[c + r] = rnd(1, 9); });
  const T = [['=A1*$B$1', (r) => vals['A' + r] * vals.B1], ['=A1+B$1', (r) => vals['A' + r] + vals.B1], ['=$A$1*B1', (r) => vals.A1 * vals['B' + r]], ['=A1+B1', (r) => vals['A' + r] + vals['B' + r]], ['=$A1*2+B1', (r) => vals['A' + r] * 2 + vals['B' + r]]];
  const [f, fn] = pick(T); const r = rnd(2, 4);
  const v = fn(r), w1 = vals['A' + r] + vals['B' + r], w2 = fn(1), w3 = vals['A' + r] * vals['B' + r];
  return mk(`Дан фрагмент таблицы. В ячейку C1 записали формулу <code>${f}</code> и скопировали её в ячейку C${r}. Какое значение будет в C${r}?` + tableHtml(vals, ['A','B'], 4),
    v, [w1, w2, w3, v + 1], `В C${r} формула станет ${shiftF(f, 0, r - 1)} → ${v}.`);
});
gen('xl_func', () => {
  const vals = {}; const arr = [];
  for (let r = 1; r <= 5; r++){ const x = rnd(1, 20); vals['A' + r] = x; arr.push(x); }
  const k = rnd(3, 5), sl = arr.slice(0, k);
  const sum = sl.reduce((a, b) => a + b, 0);
  const F = [['СУММ', sum], ['МАКС', Math.max(...sl)], ['МИН', Math.min(...sl)], ['СЧЁТ', k]];
  if (sum % k === 0) F.push(['СРЗНАЧ', sum / k]);
  const [fn, v] = pick(F);
  const others = F.filter(x => x[0] !== fn).map(x => x[1]);
  return mk(`Чему равно значение формулы <code>=${fn}(A1:A${k})</code>?` + tableHtml(vals, ['A'], 5), v, [...others, v + 1, sum + arr[k] || 0],
    `${fn} по диапазону A1:A${k} (${sl.join(', ')}) = ${v}.`);
});
gen('xl_if', () => {
  const A = rnd(1, 20), B = rnd(1, 20);
  if (A === B) return ENT.gens.xl_if();
  const T = [
    [`=ЕСЛИ(A1>B1;A1-B1;B1*2)`, A > B ? A - B : B * 2, A > B ? B * 2 : A - B],
    [`=ЕСЛИ(A1+B1>20;"да";"нет")`, A + B > 20 ? 'да' : 'нет', A + B > 20 ? 'нет' : 'да'],
    [`=ЕСЛИ(A1<B1;A1*B1;A1+B1)`, A < B ? A * B : A + B, A < B ? A + B : A * B],
    [`=ЕСЛИ(И(A1>5;B1>5);1;0)`, (A > 5 && B > 5) ? 1 : 0, (A > 5 && B > 5) ? 0 : 1],
    [`=ЕСЛИ(ИЛИ(A1>15;B1>15);A1;B1)`, (A > 15 || B > 15) ? A : B, (A > 15 || B > 15) ? B : A],
  ];
  const [f, v, w] = pick(T);
  const extra = typeof v === 'number' ? [v + 1, A + B, A * B, Math.abs(A - B)] : ['ЛОЖЬ', 'ИСТИНА'];
  return mk(`A1 = ${A}, B1 = ${B}. Чему равно значение формулы <code>${f}</code>?`, v, [w, ...extra],
    `ЕСЛИ(условие; значение_если_истина; значение_если_ложь). Условие ${(f.includes('A1>B1') ? A > B : f.includes('A1<B1') ? A < B : f.includes('A1+B1>20') ? A + B > 20 : f.includes('И(') ? (A > 5 && B > 5) : (A > 15 || B > 15)) ? 'истинно' : 'ложно'} → ${v}.`);
});
gen('xl_countif', () => {
  const vals = {}; const arr = [];
  for (let r = 1; r <= 6; r++){ const x = rnd(1, 15); vals['A' + r] = x; arr.push(x); }
  const t = rnd(4, 11), op = pick(['>','<','>=','=']);
  const test = x => op === '>' ? x > t : op === '<' ? x < t : op === '>=' ? x >= t : x === t;
  const cnt = arr.filter(test).length;
  const useSum = Math.random() < 0.35;
  const v = useSum ? arr.filter(test).reduce((a, b) => a + b, 0) : cnt;
  const fn = useSum ? 'СУММЕСЛИ' : 'СЧЁТЕСЛИ';
  return mk(`Чему равно значение формулы <code>=${fn}(A1:A6;"${esc(op)}${t}")</code>?` + tableHtml(vals, ['A'], 6), v,
    useSum ? [cnt, v + t, arr.reduce((a, b) => a + b, 0) - v, v + 1] : [6 - cnt, cnt + 1, cnt - 1, arr.filter(x => x > t || x === t).length],
    `Подходят значения ${op}${t}: ${arr.filter(test).join(', ') || 'нет'} → ${v}.`);
});

/* ================= 5 Python: трассировка ================= */
const pyT = [
  () => { const a = rnd(1, 5), b = rnd(a + 3, a + 9); let s = 0; for (let i = a; i < b; i++) s += i;
    return {c:`s = 0\nfor i in range(${a}, ${b}):\n    s += i\nprint(s)`, v:s, w:[s + b, s - a, s + b - a], e:`range(${a}, ${b}) даёт ${a}…${b - 1} (${b} не входит). Сумма = ${s}.`}; },
  () => { const a = rnd(0, 3), k = rnd(2, 4), b = a + k * rnd(3, 5) + rnd(0, 1); let s = 0, c = 0; for (let i = a; i < b; i += k){ s += i; c++; }
    return {c:`s = 0\nfor i in range(${a}, ${b}, ${k}):\n    s += i\nprint(s)`, v:s, w:[s + b, s - a + k, c], e:`i принимает значения ${[...Array(c)].map((_, j) => a + j * k).join(', ')}. Сумма = ${s}.`}; },
  () => { const x0 = rnd(1, 5), m = pick([2,3]), lim = rnd(30, 200); let x = x0, c = 0; while (x < lim){ x *= m; c++; }
    return {c:`x = ${x0}\nk = 0\nwhile x < ${lim}:\n    x = x * ${m}\n    k += 1\nprint(k)`, v:c, w:[c + 1, c - 1, x], e:`x: ${x0}${(() => { let s = '', y = x0; while (y < lim){ y *= m; s += ' → ' + y; } return s; })()}. Цикл выполнился ${c} раз.`}; },
  () => { const n = rnd(100, 99999); let s = 0, t = n; while (t > 0){ s += t % 10; t = Math.floor(t / 10); }
    return {c:`n = ${n}\ns = 0\nwhile n > 0:\n    s += n % 10\n    n //= 10\nprint(s)`, v:s, w:[String(n).length, s + 1, n % 10], e:`Программа считает сумму цифр: ${String(n).split('').join(' + ')} = ${s}.`}; },
  () => { let a = rnd(12, 90), b = rnd(12, 90); const a0 = a, b0 = b; while (a !== b){ if (a > b) a -= b; else b -= a; }
    return {c:`a = ${a0}\nb = ${b0}\nwhile a != b:\n    if a > b:\n        a -= b\n    else:\n        b -= a\nprint(a)`, v:a, w:[Math.abs(a0 - b0) || 1, a * 2, Math.min(a0, b0)], e:`Это алгоритм Евклида: НОД(${a0}, ${b0}) = ${a}.`}; },
  () => { const n = rnd(12, 60); let k = 0; for (let i = 1; i <= n; i++) if (n % i === 0) k++;
    return {c:`n = ${n}\nk = 0\nfor i in range(1, n + 1):\n    if n % i == 0:\n        k += 1\nprint(k)`, v:k, w:[k - 1, k + 1, k - 2], e:`Считаются делители числа ${n}: ${[...Array(n)].map((_, i) => i + 1).filter(i => n % i === 0).join(', ')} — всего ${k}.`}; },
  () => { const a = rnd(20, 99), b = rnd(3, 9);
    return {c:`a = ${a}\nb = ${b}\nprint(a // b, a % b)`, v:`${Math.floor(a / b)} ${a % b}`, w:[`${a % b} ${Math.floor(a / b)}`, `${(a / b).toFixed(1)} ${a % b}`, `${Math.floor(a / b) + 1} ${a % b}`], e:`// — целочисленное деление (${Math.floor(a / b)}), % — остаток (${a % b}).`}; },
  () => { const L = [...Array(6)].map(() => rnd(1, 20)); let s = 0; L.forEach(x => { if (x % 2 === 0) s += x; });
    return {c:`a = [${L.join(', ')}]\ns = 0\nfor x in a:\n    if x % 2 == 0:\n        s += x\nprint(s)`, v:s, w:[L.reduce((p, q) => p + q, 0) - s, L.filter(x => x % 2 === 0).length, L.reduce((p, q) => p + q, 0)], e:`Складываются чётные: ${L.filter(x => x % 2 === 0).join(' + ') || '0'} = ${s}.`}; },
  () => { const L = [...Array(5)].map(() => rnd(1, 30)); let m = L[0], im = 0; L.forEach((x, i) => { if (x > m){ m = x; im = i; } });
    return {c:`a = [${L.join(', ')}]\nm = 0\nfor i in range(len(a)):\n    if a[i] > a[m]:\n        m = i\nprint(m)`, v:im, w:[Math.max(...L), im + 1, L.indexOf(Math.min(...L))], e:`Ищется индекс максимального элемента (${Math.max(...L)}) — индексы с 0: ${im}.`}; },
  () => { const n = rnd(3, 6); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    return {c:`p = 1\nfor i in range(1, ${n + 1}):\n    p *= i\nprint(p)`, v:f, w:[f / n, f * (n + 1), n * (n + 1) / 2], e:`Произведение 1·2·…·${n} = ${n}! = ${f}.`}; },
  () => { const s = pick(['информатика','программа','алгоритм','компьютер','база данных']), ch = pick([...new Set(s.replace(' ', ''))]); const c = s.split(ch).length - 1;
    return {c:`s = "${s}"\nk = 0\nfor c in s:\n    if c == "${ch}":\n        k += 1\nprint(k)`, v:c, w:[c + 1, s.length, c - 1].filter(x => x >= 0), e:`Считаются буквы «${ch}» в строке: ${c}.`}; },
];
gen('py_trace', () => {
  const t = pick(pyT)();
  return mk('Что выведет программа?', t.v, t.w, t.e, {c:t.c, lang:'py', fill: typeof t.v === 'string' ? () => `${rnd(0, 20)} ${rnd(0, 9)}` : null});
});

/* ================= 5-18 Графы ================= */
gen('graph_path', () => {
  const V = 'ABCDE';
  for (let t = 0; t < 100; t++){
    const W = [...Array(5)].map(() => Array(5).fill(0));
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (Math.random() < 0.6){ const w = rnd(1, 9); W[i][j] = W[j][i] = w; }
    if (W[0][4] && Math.random() < 0.5) W[0][4] = W[4][0] = 0;
    // Дейкстра
    const d = Array(5).fill(Infinity), used = Array(5).fill(false); d[0] = 0;
    for (let k = 0; k < 5; k++){ let u = -1; for (let i = 0; i < 5; i++) if (!used[i] && (u < 0 || d[i] < d[u])) u = i; if (d[u] === Infinity) break; used[u] = true; for (let v = 0; v < 5; v++) if (W[u][v] && d[u] + W[u][v] < d[v]) d[v] = d[u] + W[u][v]; }
    if (d[4] === Infinity || d[4] < 4) continue;
    const direct = W[0][4];
    if (direct && direct === d[4]) continue;
    let s = '<table class="grid-sheet"><tr><th></th>' + [...V].map(c => `<th>${c}</th>`).join('') + '</tr>';
    for (let i = 0; i < 5; i++) s += `<tr><th>${V[i]}</th>` + W[i].map((w, j) => `<td style="text-align:center">${i === j ? '' : (w || '')}</td>`).join('') + '</tr>';
    s += '</table>';
    return mk(`Между населёнными пунктами A, B, C, D, E построены дороги, длина которых (в км) приведена в таблице. Определите длину кратчайшего пути из A в E (передвигаться можно только по дорогам из таблицы).` + s,
      d[4], [direct || d[4] + 2, d[4] + 1, d[4] - 1, d[4] + 3].filter(x => x > 0),
      `Перебираем маршруты (или алгоритм Дейкстры): кратчайшие расстояния от A — ${[...V].map((c, i) => `${c}: ${d[i] === Infinity ? '∞' : d[i]}`).join(', ')}.`);
  }
});

/* ================= 7 SQL ================= */
const STUD = [[1,'Алтынай','Сембекова',18,'Алматы'],[2,'Арман','Жаксылык',17,'Астана'],[3,'Мырзабек','Сагелдиев',18,'Шымкент'],[4,'Мадияр','Мырзабекулы',16,'Алматы'],[5,'Аружан','Ахметова',17,'Алматы']];
gen('sql_count', () => {
  const conds = [
    [`age > 16`, r => r[3] > 16], [`age >= 17`, r => r[3] >= 17], [`age = 18`, r => r[3] === 18], [`age < 18`, r => r[3] < 18],
    [`city = 'Алматы'`, r => r[4] === 'Алматы'], [`city <> 'Алматы'`, r => r[4] !== 'Алматы'],
    [`name LIKE 'А%'`, r => r[1][0] === 'А'], [`surname LIKE '%ова'`, r => r[2].endsWith('ова')], [`name LIKE 'М%'`, r => r[1][0] === 'М'],
    [`id > 2`, r => r[0] > 2], [`age BETWEEN 16 AND 17`, r => r[3] >= 16 && r[3] <= 17],
  ];
  const c1 = pick(conds);
  let where = c1[0], f = c1[1];
  if (Math.random() < 0.5){
    let c2; do { c2 = pick(conds); } while (c2 === c1);
    const op = pick(['AND','OR']);
    where = `${c1[0]} ${op} ${c2[0]}`; f = op === 'AND' ? (r => c1[1](r) && c2[1](r)) : (r => c1[1](r) || c2[1](r));
  }
  const rows = STUD.filter(f);
  return mk(`Сколько записей вернёт запрос к таблице Students?<pre class="code" data-lang="sql">SELECT * FROM Students WHERE ${esc(where)};</pre>` + ENT.STUD_TABLE,
    rows.length, [rows.length + 1, rows.length - 1, 5 - rows.length, rows.length + 2].filter(x => x >= 0 && x <= 5),
    rows.length ? `Подходят записи с id: ${rows.map(r => r[0]).join(', ')}.` : 'Ни одна запись не подходит.');
});
})();
