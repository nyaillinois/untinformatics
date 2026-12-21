/* Игра темы 1-1 «Устройства по стаканчикам»: анимированные устройства перетаскиваются
   (или выбираются нажатием) в один из четырёх стаканчиков: ввод, вывод, обработка, хранение.
   Стили — в assets/app.css, раздел «Игра „Устройства“». */
(function(){
'use strict';
const {h, shuffle} = ENT;

const CATS = [
  {name:'Ввод', hint:'данные → в компьютер', color:'#3b82f6', what:'устройство ввода'},
  {name:'Вывод', hint:'результат → человеку', color:'#f97316', what:'устройство вывода'},
  {name:'Обработка', hint:'считает и управляет', color:'#8b5cf6', what:'устройство обработки'},
  {name:'Хранение', hint:'хранит файлы', color:'#10b981', what:'устройство хранения'},
];

/* k — рисунок, t — название, c — стаканчик (индекс в CATS), e — объяснение */
const DEV = [
  {k:'keyboard', t:'Клавиатура', c:0, e:'вводит текст, символы и команды.'},
  {k:'mouse', t:'Мышь', c:0, e:'двигает курсор и передаёт компьютеру щелчки — команды.'},
  {k:'scanner', t:'Сканер', c:0, e:'переводит текст и картинки с бумаги в цифровой вид.'},
  {k:'mic', t:'Микрофон', c:0, e:'вводит звук в компьютер.'},
  {k:'webcam', t:'Веб-камера', c:0, e:'вводит видеоизображение.'},
  {k:'joystick', t:'Джойстик', c:0, e:'передаёт команды управления в играх и тренажёрах.'},
  {k:'tablet', t:'Графический планшет', c:0, e:'вводит рисунки и рукописный текст специальным пером.'},
  {k:'touchpad', t:'Тачпад', c:0, e:'сенсорная панель ноутбука, заменяет мышь.'},
  {k:'camera', t:'Цифровой фотоаппарат', c:0, e:'передаёт снимки в компьютер.'},
  {k:'trackball', t:'Трекбол', c:0, e:'шар вращают пальцем, и курсор двигается без мыши.'},
  {k:'gamepad', t:'Геймпад', c:0, e:'игровой пульт: кнопками и стиками передаёт команды в игру.'},
  {k:'wheel', t:'Игровой руль', c:0, e:'передаёт компьютеру повороты руля в гонках и тренажёрах.'},
  {k:'barcode', t:'Сканер штрихкодов', c:0, e:'считывает штрихкод товара и передаёт его код в компьютер.'},
  {k:'lightpen', t:'Световое перо', c:0, e:'указывает точки прямо на экране и вводит их в компьютер.'},
  {k:'fingerprint', t:'Сканер отпечатков пальцев', c:0, e:'считывает отпечаток пальца, чтобы компьютер узнал человека.'},
  {k:'midi', t:'MIDI-клавиатура', c:0, e:'музыкальная клавиатура: вводит ноты в компьютер.'},
  {k:'sensor', t:'Датчик температуры', c:0, e:'измеряет температуру и передаёт данные в компьютер.'},
  {k:'monitor', t:'Монитор', c:1, e:'показывает изображение на экране.'},
  {k:'printer', t:'Принтер', c:1, e:'выводит текст и картинки на бумагу.'},
  {k:'speakers', t:'Колонки', c:1, e:'выводят звук.'},
  {k:'headphones', t:'Наушники', c:1, e:'выводят звук для одного слушателя.'},
  {k:'projector', t:'Проектор', c:1, e:'выводит изображение на большой экран.'},
  {k:'plotter', t:'Плоттер', c:1, e:'печатает большие чертежи, схемы и плакаты.'},
  {k:'printer3d', t:'3D-принтер', c:1, e:'печатает объёмные предметы слой за слоем по модели из компьютера.'},
  {k:'ledboard', t:'Электронное табло', c:1, e:'показывает бегущую строку, счёт матча или расписание.'},
  {k:'braille', t:'Брайлевский дисплей', c:1, e:'выводит текст выпуклыми точками, незрячие люди читают его пальцами.'},
  {k:'cpu', t:'Процессор (ЦП)', c:2, e:'«мозг» компьютера, выполняет вычисления и управляет остальными устройствами.'},
  {k:'board', t:'Материнская плата', c:2, e:'соединяет процессор, память и все остальные устройства между собой.'},
  {k:'gpu', t:'Видеокарта', c:2, e:'обрабатывает графику и формирует изображение для монитора.'},
  {k:'sound', t:'Звуковая карта', c:2, e:'обрабатывает звук и создаёт звуковой сигнал для колонок.'},
  {k:'hdd', t:'Жёсткий диск (HDD)', c:3, e:'хранит файлы на магнитных дисках, даже когда компьютер выключен.'},
  {k:'ssd', t:'SSD-накопитель', c:3, e:'быстрый накопитель на микросхемах памяти, хранит файлы.'},
  {k:'flash', t:'Флешка', c:3, e:'переносной накопитель для хранения и переноса файлов.'},
  {k:'dvd', t:'DVD-диск', c:3, e:'оптический диск, на нём хранят фильмы, музыку и файлы.'},
  {k:'sdcard', t:'Карта памяти', c:3, e:'хранит фото и файлы в телефоне и фотоаппарате.'},
  {k:'ram', t:'Оперативная память (ОЗУ)', c:3, e:'хранит программы и данные, с которыми сейчас работает процессор; при выключении очищается.'},
  {k:'tape', t:'Магнитная лента', c:3, e:'хранит архивы и резервные копии на длинной магнитной ленте.'},
  {k:'floppy', t:'Дискета', c:3, e:'старый магнитный носитель на 1,44 МБ, на нём хранили файлы.'},
];

/* ---------- анимированные рисунки (viewBox 64×64) ---------- */
const keys = () => {
  let s = '';
  const row = (y, delays) => [9, 17, 25, 33, 41, 49].forEach((x, i) => {
    const d = delays[i];
    s += `<rect class="k${d != null ? ' press' : ''}" x="${x}" y="${y}" width="6" height="5" rx="1.2"${d != null ? ` style="animation-delay:${d}s"` : ''}/>`;
  });
  row(24, [null, 0, null, 0.9, null, null]);
  row(31, [0.45, null, null, null, 1.35, null]);
  s += `<rect class="k" x="9" y="38" width="6" height="5" rx="1.2"/><rect class="k press" x="17" y="38" width="30" height="5" rx="1.2" style="animation-delay:1.8s"/><rect class="k" x="49" y="38" width="6" height="5" rx="1.2"/>`;
  return s;
};
const SVG = {
  keyboard: `<path class="s" d="M32 19 C32 11 40 12 40 4"/><rect class="o" x="4" y="19" width="56" height="29" rx="5"/>${keys()}`,
  mouse: `<g class="nudge"><path class="s" d="M32 12 C32 6 39 6 41 1"/><rect class="o" x="19" y="12" width="26" height="45" rx="13"/><path class="a click" d="M31 14 A12 12 0 0 0 20.5 25 V29.5 H31 Z"/><path class="s" d="M19.5 30 H44.5 M32 12.5 V30"/><rect class="d wheel" x="30" y="17" width="4" height="8" rx="2"/></g>`,
  scanner: `<rect class="o" x="6" y="15" width="52" height="7" rx="2.5" transform="rotate(-7 6 22)"/><rect class="o" x="6" y="24" width="52" height="24" rx="4"/><rect class="d" x="10" y="28" width="44" height="11" rx="1.5"/><rect class="a scan" x="9" y="27" width="7" height="13" rx="2" opacity=".35"/><rect class="a scan" x="11" y="28" width="3" height="11" rx="1"/><circle class="g blink" cx="50" cy="44" r="1.8"/><path class="s" d="M12 44 H30"/>`,
  mic: `<path class="as wave" d="M7 9 C2 16 2 26 7 33" style="animation-delay:0s"/><path class="as wave" d="M13 14 C10 18 10 24 13 28" style="animation-delay:.35s"/><path class="as wave" d="M57 9 C62 16 62 26 57 33" style="animation-delay:0s"/><path class="as wave" d="M51 14 C54 18 54 24 51 28" style="animation-delay:.35s"/><rect class="o" x="24" y="5" width="16" height="29" rx="8"/><path class="s" d="M27.5 13 H36.5 M27.5 18.5 H36.5 M27.5 24 H36.5"/><path class="s" d="M18 26 C18 36 24 42 32 42 C40 42 46 36 46 26"/><path class="s" d="M32 42 V53 M23 55 H41"/>`,
  webcam: `<path class="s" d="M32 42 V50"/><rect class="o" x="19" y="50" width="26" height="6" rx="3"/><circle class="o" cx="32" cy="25" r="17"/><circle class="d" cx="32" cy="25" r="9.5"/><circle class="a pulse" cx="32" cy="25" r="4.5"/><circle cx="28.5" cy="21.5" r="1.8" fill="#fff" opacity=".85"/><circle class="r blink" cx="45" cy="13.5" r="2.2"/>`,
  joystick: `<path class="o" d="M9 45 Q9 39 15 39 H49 Q55 39 55 45 V51 Q55 57 49 57 H15 Q9 57 9 51 Z"/><ellipse class="d" cx="32" cy="42" rx="7" ry="2.6"/><g class="swing" style="transform-box:view-box;transform-origin:32px 42px"><path d="M32 42 V16" style="fill:none;stroke:var(--dv-s);stroke-width:4.5;stroke-linecap:round"/><circle class="r" cx="32" cy="12.5" r="6.5"/><circle cx="30" cy="10.5" r="1.8" fill="#fff" opacity=".7"/></g><circle class="y blink" cx="46" cy="48" r="3"/><circle class="a" cx="18" cy="48" r="2.6"/>`,
  tablet: `<rect class="o" x="4" y="15" width="47" height="37" rx="5"/><rect class="d" x="10" y="20" width="35" height="27" rx="2"/><path class="as draw" d="M14 40 C19 28 24 44 29 33 C33 25 37 38 42 28"/><g class="pen"><path d="M48 22 L60 8" style="fill:none;stroke:var(--dv-s);stroke-width:5.5;stroke-linecap:round"/><path class="d" d="M42 28 L45.5 21.5 L48.5 24.5 Z"/></g>`,
  touchpad: `<rect class="o" x="5" y="10" width="54" height="44" rx="6"/><rect class="m" x="10" y="15" width="44" height="27" rx="3" opacity=".55"/><path class="s" d="M10 47.5 H54 M32 47.5 V51"/><circle class="a finger" cx="20" cy="33" r="4.5" opacity=".9"/>`,
  camera: `<rect class="o" x="13" y="13.5" width="7" height="5" rx="1.5"/><path class="o" d="M8 22 Q8 18 12 18 H22 L25 13 H39 L42 18 H52 Q56 18 56 22 V48 Q56 52 52 52 H12 Q8 52 8 48 Z"/><circle class="d" cx="32" cy="35" r="11"/><circle class="m" cx="32" cy="35" r="6.5"/><circle cx="29.5" cy="32.5" r="1.8" fill="#fff" opacity=".8"/><rect class="y" x="45" y="22" width="7" height="4" rx="1"/><path class="flash" d="M48.5 17 V12 M55 19 L58.5 15.5 M42 19 L38.5 15.5" style="fill:none;stroke:var(--dv-y);stroke-width:2.4;stroke-linecap:round"/><circle class="flash" cx="48.5" cy="24" r="6" style="fill:var(--dv-y)" opacity=".5"/>`,
  monitor: `<path class="s" d="M32 44 V51"/><rect class="o" x="19" y="51" width="26" height="5" rx="2.5"/><rect class="o" x="4" y="7" width="56" height="37" rx="4"/><rect class="d" x="8.5" y="11.5" width="47" height="28" rx="2"/><rect class="a ln" x="13" y="16" width="26" height="3.2" rx="1.6"/><rect class="a ln" x="13" y="22.5" width="35" height="3.2" rx="1.6" style="animation-delay:.35s;opacity:.75"/><rect class="a ln" x="13" y="29" width="19" height="3.2" rx="1.6" style="animation-delay:.7s;opacity:.55"/>`,
  printer: `<rect class="w" x="18" y="5" width="28" height="16"/><g class="pout"><rect class="w" x="16" y="36" width="32" height="20"/><path d="M20 44 H40 M20 48.5 H36 M20 53 H42" style="fill:none;stroke:var(--dv-a);stroke-width:2;stroke-linecap:round"/></g><rect class="o" x="5" y="18" width="54" height="25" rx="5"/><rect class="d" x="14" y="36" width="36" height="3.5" rx="1.75"/><circle class="g blink" cx="50" cy="25" r="2.2"/><path class="s" d="M11 26 H22"/>`,
  speakers: `<path class="as out" d="M44 30 Q48 39 44 48" style="animation-delay:0s"/><path class="as out" d="M50 25 Q56 39 50 53" style="animation-delay:.25s"/><path class="as out" d="M56 20 Q64 39 56 58" style="animation-delay:.5s"/><rect class="o" x="9" y="7" width="29" height="50" rx="5"/><circle class="d" cx="23.5" cy="18.5" r="5"/><circle class="d" cx="23.5" cy="39" r="11"/><circle class="m pulse" cx="23.5" cy="39" r="5" style="animation-duration:.45s"/>`,
  headphones: `<path d="M13 38 V30 A19 19 0 0 1 51 30 V38" style="fill:none;stroke:var(--dv-s);stroke-width:4.5;stroke-linecap:round"/><rect class="o" x="7" y="33" width="13" height="21" rx="5"/><rect class="o" x="44" y="33" width="13" height="21" rx="5"/><g class="note"><ellipse class="a" cx="27" cy="45" rx="3.2" ry="2.4"/><path d="M30 45 V35 L34.5 37" style="fill:none;stroke:var(--dv-a);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"/></g><g class="note" style="animation-delay:1.1s"><ellipse class="a" cx="35" cy="50" rx="3.2" ry="2.4"/><path d="M38 50 V40 L42.5 42" style="fill:none;stroke:var(--dv-a);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"/></g>`,
  projector: `<path class="a beam" d="M45 30 L64 16 L64 52 L45 38 Z"/><rect class="o" x="3" y="23" width="43" height="23" rx="5"/><circle class="d" cx="38" cy="34.5" r="7.5"/><circle class="a pulse" cx="38" cy="34.5" r="3.5"/><path class="s" d="M9 29.5 H23 M9 34.5 H23 M9 39.5 H23"/><path class="s" d="M10 46 V50 M39 46 V50"/>`,
  plotter: `<path class="s" d="M12 40 L8 58 M52 40 L56 58 M10 51 H54"/><rect class="w" x="8" y="25" width="48" height="17"/><path class="as draw2" d="M12 37 L20 31 L28 37 L36 31 L44 37 L52 31"/><rect class="o" x="3" y="12" width="58" height="13" rx="4"/><g class="carr"><rect class="d" x="9" y="21" width="7" height="10" rx="1.5"/></g>`,
  cpu: `<path class="s" d="M20 4 V12 M28 4 V12 M36 4 V12 M44 4 V12 M20 52 V60 M28 52 V60 M36 52 V60 M44 52 V60 M4 20 H12 M4 28 H12 M4 36 H12 M4 44 H12 M52 20 H60 M52 28 H60 M52 36 H60 M52 44 H60"/><path class="as blink" d="M28 4 V12 M52 36 H60" style="animation-delay:.2s"/><path class="as blink" d="M36 52 V60 M4 28 H12" style="animation-delay:.9s"/><rect class="o" x="12" y="12" width="40" height="40" rx="5"/><rect class="d" x="19" y="19" width="26" height="26" rx="3"/><rect class="a pulse" x="24" y="24" width="16" height="16" rx="2.5" opacity=".9" style="animation-duration:1.6s"/><text x="32" y="35" text-anchor="middle" font-size="7.5" font-weight="800" font-family="Golos Text,Arial,sans-serif" fill="#0b1220">CPU</text>`,
  board: `<rect class="o" x="5" y="5" width="54" height="54" rx="4"/><path class="as flow" d="M29 21 H36 M21 29 V39 M43 33 V39 H50 M29 26 H33 V33 H36"/><rect class="d" x="12" y="12" width="17" height="17" rx="2"/><rect class="m" x="15.5" y="15.5" width="10" height="10" rx="1.5"/><rect class="m" x="36" y="10" width="3" height="23" rx="1"/><rect class="m" x="42" y="10" width="3" height="23" rx="1"/><rect class="m" x="48" y="10" width="3" height="23" rx="1"/><rect class="d" x="11" y="40" width="30" height="3.6" rx="1"/><rect class="d" x="11" y="48" width="30" height="3.6" rx="1"/><rect class="m" x="46" y="42" width="8" height="8" rx="1"/><circle class="g blink" cx="50" cy="53.5" r="1.6"/>`,
  gpu: `<rect class="m" x="2" y="10" width="4" height="40" rx="1"/><rect class="y" x="17" y="43" width="30" height="6" rx="1"/><path d="M21 44 V49 M25 44 V49 M29 44 V49 M33 44 V49 M37 44 V49 M41 44 V49" style="stroke:var(--dv-b);stroke-width:1.6"/><rect class="o" x="5" y="13" width="56" height="31" rx="4"/><g class="spin"><circle class="d" cx="21" cy="28.5" r="10.5"/><ellipse class="m" cx="21" cy="22.5" rx="2.8" ry="5.2"/><ellipse class="m" cx="21" cy="22.5" rx="2.8" ry="5.2" transform="rotate(120 21 28.5)"/><ellipse class="m" cx="21" cy="22.5" rx="2.8" ry="5.2" transform="rotate(240 21 28.5)"/></g><g class="spin" style="animation-duration:1.2s"><circle class="d" cx="45" cy="28.5" r="10.5"/><ellipse class="m" cx="45" cy="22.5" rx="2.8" ry="5.2"/><ellipse class="m" cx="45" cy="22.5" rx="2.8" ry="5.2" transform="rotate(120 45 28.5)"/><ellipse class="m" cx="45" cy="22.5" rx="2.8" ry="5.2" transform="rotate(240 45 28.5)"/></g><circle class="a" cx="21" cy="28.5" r="2.4"/><circle class="a" cx="45" cy="28.5" r="2.4"/>`,
  sound: `<rect class="y" x="12" y="44" width="26" height="5" rx="1"/><rect class="m" x="54" y="11" width="5.5" height="38" rx="1"/><rect class="o" x="4" y="15" width="50" height="30" rx="3"/><rect class="d" x="9" y="21" width="12" height="12" rx="1.5"/><rect class="a eq" x="26" y="22" width="3.4" height="17" rx="1" style="animation-delay:0s"/><rect class="a eq" x="31.5" y="22" width="3.4" height="17" rx="1" style="animation-delay:.3s"/><rect class="a eq" x="37" y="22" width="3.4" height="17" rx="1" style="animation-delay:.15s"/><rect class="a eq" x="42.5" y="22" width="3.4" height="17" rx="1" style="animation-delay:.45s"/><rect class="a eq" x="48" y="22" width="3.4" height="17" rx="1" style="animation-delay:.25s"/><circle cx="56.8" cy="20" r="1.9" fill="#f472b6"/><circle class="g" cx="56.8" cy="29" r="1.9"/><circle cx="56.8" cy="38" r="1.9" fill="#60a5fa"/>`,
  hdd: `<rect class="o" x="8" y="4" width="48" height="56" rx="5"/><g class="spin" style="animation-duration:.9s"><circle class="m" cx="30" cy="26" r="17"/><path d="M30 12 A14 14 0 0 1 44 26" style="fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;opacity:.75"/></g><circle class="d" cx="30" cy="26" r="4"/><g class="arm" style="transform-box:view-box;transform-origin:47px 50px"><path d="M47 50 L35 31" style="fill:none;stroke:var(--dv-s);stroke-width:3.6;stroke-linecap:round"/><circle class="d" cx="47" cy="50" r="4.2"/></g><circle class="d" cx="13" cy="9" r="1.4"/><circle class="d" cx="51" cy="9" r="1.4"/><circle class="d" cx="13" cy="55" r="1.4"/>`,
  ssd: `<rect class="o" x="6" y="9" width="52" height="46" rx="5"/><rect class="d" x="12" y="15" width="40" height="14" rx="2"/><text x="32" y="25.5" text-anchor="middle" font-size="9" font-weight="800" font-family="Golos Text,Arial,sans-serif" fill="#38bdf8">SSD</text><rect class="m chip" x="12" y="34" width="11" height="14" rx="1.5"/><rect class="m chip" x="26.5" y="34" width="11" height="14" rx="1.5" style="animation-delay:.3s"/><rect class="m chip" x="41" y="34" width="11" height="14" rx="1.5" style="animation-delay:.6s"/>`,
  flash: `<g class="bob"><rect class="m" x="24" y="4" width="16" height="14" rx="1.5"/><rect class="d" x="27.5" y="8" width="3.2" height="3.2"/><rect class="d" x="33.3" y="8" width="3.2" height="3.2"/><rect class="o" x="19" y="17" width="26" height="40" rx="5.5"/><rect class="a" x="23.5" y="23" width="17" height="14" rx="2.5" opacity=".9"/><circle class="r blink" cx="32" cy="48" r="2.3" style="animation-duration:.6s"/></g>`,
  dvd: `<g class="spin" style="animation-duration:1.4s"><circle class="m" cx="32" cy="32" r="26"/><path d="M32 6 A26 26 0 0 1 58 32 H44 A12 12 0 0 0 32 20 Z" style="fill:var(--dv-a);opacity:.5"/><path d="M32 58 A26 26 0 0 1 6 32 H20 A12 12 0 0 0 32 44 Z" style="fill:#a78bfa;opacity:.45"/></g><circle class="s" cx="32" cy="32" r="26"/><circle class="d" cx="32" cy="32" r="8.5"/><circle cx="32" cy="32" r="3.6" style="fill:var(--card)"/>`,
  sdcard: `<g class="tilt"><path class="o" d="M17 5 H42 L51 14 V55 Q51 59 47 59 H18 Q14 59 14 55 V8 Q14 5 17 5 Z"/><path d="M20 8 V16 M25.5 8 V16 M31 8 V16 M36.5 8 V16 M42 10 V16" style="fill:none;stroke:var(--dv-y);stroke-width:3.2"/><rect class="a" x="19.5" y="24" width="26" height="27" rx="3"/><text x="32.5" y="42" text-anchor="middle" font-size="12" font-weight="800" font-family="Golos Text,Arial,sans-serif" fill="#fff">SD</text></g>`,
  trackball: `<path class="o" d="M5 46 Q5 35 16 34 H48 Q59 35 59 46 V51 Q59 57 53 57 H11 Q5 57 5 51 Z"/><rect class="m" x="9" y="47" width="11" height="5" rx="2.5"/><rect class="m" x="44" y="47" width="11" height="5" rx="2.5"/><circle class="d" cx="32" cy="32" r="17"/><g class="spin" style="animation-duration:2.8s"><circle class="a" cx="32" cy="31" r="14"/><path d="M21 26 Q32 33 43 26 M20.5 36 Q32 43 43.5 36" style="fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;opacity:.5"/></g><circle cx="27" cy="25" r="3.4" fill="#fff" opacity=".75"/>`,
  gamepad: `<path class="s" d="M32 20 C32 12 40 12 40 4"/><path class="o" d="M15 20 H49 Q59 20 60.5 32 L62 46 Q62.5 55 55 55 Q50 55 46.5 48 L43.5 42 H20.5 L17.5 48 Q14 55 9 55 Q1.5 55 2 46 L3.5 32 Q5 20 15 20 Z"/><path class="d" d="M9 29.5 H12.5 V26 H16 V29.5 H19.5 V33 H16 V36.5 H12.5 V33 H9 Z"/><circle class="a tb" cx="50" cy="25.5" r="2.7"/><circle class="r tb" cx="55.5" cy="31" r="2.7" style="animation-delay:.4s"/><circle class="g tb" cx="44.5" cy="31" r="2.7" style="animation-delay:.8s"/><circle class="y tb" cx="50" cy="36.5" r="2.7" style="animation-delay:1.2s"/><circle class="d" cx="25" cy="36.5" r="3.8"/><circle class="d" cx="38" cy="36.5" r="3.8"/><circle class="m nudge" cx="25" cy="36.5" r="2.2"/><circle class="m nudge" cx="38" cy="36.5" r="2.2" style="animation-delay:-1.3s"/>`,
  wheel: `<path class="s" d="M32 40 V52"/><rect class="o" x="14" y="52" width="36" height="7" rx="3"/><g class="steer" style="transform-box:view-box;transform-origin:32px 29px"><circle cx="32" cy="29" r="21" style="fill:none;stroke:var(--dv-s);stroke-width:7"/><circle cx="32" cy="29" r="21" style="fill:none;stroke:var(--dv-m);stroke-width:2.5"/><path d="M12 31 H25 M39 31 H52 M32 36 V49" style="fill:none;stroke:var(--dv-s);stroke-width:4.5;stroke-linecap:round"/><circle class="a" cx="32" cy="30" r="7"/><rect class="r" x="29.5" y="5" width="5" height="7" rx="1.5"/></g>`,
  barcode: `<rect class="w" x="28" y="40" width="32" height="18" rx="2"/><path d="M31 43 V55 M36 43 V55 M41 43 V55 M43 43 V55 M48 43 V55 M53 43 V55 M55 43 V55" style="stroke:#0f172a;stroke-width:1.2"/><path d="M33.2 43 V55 M38.2 43 V55 M45.4 43 V55 M50.4 43 V55 M57.2 43 V55" style="stroke:#0f172a;stroke-width:2.4"/><path class="beam" d="M38 16 L60 42 L30 42 Z" style="fill:#ef4444"/><path class="blink" d="M29.5 49 H58.5" style="fill:none;stroke:#ef4444;stroke-width:2;stroke-linecap:round;animation-duration:.7s"/><path class="s" d="M14 43 C14 52 6 52 6 60"/><path class="o" d="M8 8 H34 Q39 8 39 13 V19 Q39 24 34 24 H22 L19 40 Q18.5 43 15.5 43 H12.5 Q9.5 43 10 40 L12.5 24 H8 Q4 24 4 20 V12 Q4 8 8 8 Z"/><path class="m" d="M23 24 H27 Q27 30 23 31 Z"/><rect class="r" x="36" y="11" width="3" height="10" rx="1"/>`,
  lightpen: `<path class="s" d="M24 42 V50"/><rect class="o" x="12" y="50" width="24" height="6" rx="3"/><rect class="o" x="2" y="6" width="44" height="36" rx="4"/><rect class="d" x="6" y="10" width="36" height="28" rx="2"/><path d="M11 31 L17 25 L22 28" style="fill:none;stroke:var(--dv-a);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.7"/><circle class="ring" cx="28" cy="22" r="5" style="fill:none;stroke:var(--dv-y);stroke-width:2"/><path class="s" d="M61 61 C61 51 55 51 52 46"/><g class="tap"><path d="M30 24 L50 44" style="fill:none;stroke:var(--dv-s);stroke-width:5;stroke-linecap:round"/><path d="M30 24 L33.5 27.5" style="fill:none;stroke:var(--dv-y);stroke-width:5;stroke-linecap:round"/></g>`,
  fingerprint: `<rect class="o" x="10" y="4" width="44" height="56" rx="9"/><rect class="d" x="16" y="10" width="32" height="38" rx="6"/><path d="M24 40 V30 Q24 22 32 22 Q40 22 40 30 V36 M28 42 V30 Q28 26 32 26 Q36 26 36 30 V42 M32 30 V44 M20 34 V30 Q20 18 32 18 Q44 18 44 30 V38" style="fill:none;stroke:var(--dv-a);stroke-width:2;stroke-linecap:round;opacity:.9"/><rect class="g scany" x="16" y="10" width="32" height="3" rx="1.5" opacity=".85"/><circle class="g blink" cx="32" cy="54" r="2.4"/>`,
  midi: `<g class="note"><ellipse class="a" cx="40" cy="12" rx="3.2" ry="2.4"/><path d="M43 12 V3 L47.5 5" style="fill:none;stroke:var(--dv-a);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"/></g><g class="note" style="animation-delay:1.1s"><ellipse class="a" cx="50" cy="14" rx="3.2" ry="2.4"/><path d="M53 14 V5 L57.5 7" style="fill:none;stroke:var(--dv-a);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"/></g><rect class="o" x="3" y="18" width="58" height="40" rx="5"/><circle class="m" cx="10" cy="24" r="2.3"/><circle class="m" cx="17" cy="24" r="2.3"/><rect class="d" x="36" y="21.5" width="20" height="5" rx="1.5"/><rect class="w" x="7" y="29" width="6.4" height="24" rx="1"/><rect class="w kp" x="14.2" y="29" width="6.4" height="24" rx="1"/><rect class="w" x="21.4" y="29" width="6.4" height="24" rx="1"/><rect class="w kp" x="28.6" y="29" width="6.4" height="24" rx="1" style="animation-delay:.6s"/><rect class="w" x="35.8" y="29" width="6.4" height="24" rx="1"/><rect class="w kp" x="43" y="29" width="6.4" height="24" rx="1" style="animation-delay:1.2s"/><rect class="w" x="50.2" y="29" width="6.4" height="24" rx="1"/><rect class="d" x="11.7" y="29" width="4.2" height="14" rx="1"/><rect class="d" x="18.9" y="29" width="4.2" height="14" rx="1"/><rect class="d" x="33.3" y="29" width="4.2" height="14" rx="1"/><rect class="d" x="40.5" y="29" width="4.2" height="14" rx="1"/><rect class="d" x="47.7" y="29" width="4.2" height="14" rx="1"/>`,
  sensor: `<path class="as wave" d="M47 10 Q52 15 47 20"/><path class="as wave" d="M52 6 Q59 15 52 24" style="animation-delay:.35s"/><path class="s" d="M14 14 H18 M14 22 H18 M14 30 H18 M14 38 H18"/><rect class="o" x="22" y="4" width="16" height="44" rx="8"/><circle class="o" cx="30" cy="50" r="10"/><rect class="d" x="27.5" y="10" width="5" height="40" rx="2.5"/><circle class="r" cx="30" cy="50" r="6"/><rect class="r rise" x="27.5" y="12" width="5" height="40" rx="2.5" style="transform-origin:center bottom"/>`,
  printer3d: `<path class="s" d="M7 57 V5 H57 V57 M7 13 H57"/><rect class="o" x="4" y="51" width="56" height="8" rx="2.5"/><g class="grow" style="transform-origin:center bottom"><path class="a" d="M22 51 L25 33 H39 L42 51 Z"/><path d="M23.4 45 H40.6 M24.3 39 H39.7" style="fill:none;stroke:#fff;stroke-width:1.4;opacity:.45"/></g><g class="head"><rect class="d" x="25" y="9" width="14" height="10" rx="2"/><path class="d" d="M29.5 19 H34.5 L32 24 Z"/><circle class="r blink" cx="32" cy="25.5" r="1.5" style="animation-duration:.5s"/></g>`,
  ledboard: `<path class="s" d="M14 46 V59 M50 46 V59"/><rect class="o" x="2" y="10" width="60" height="37" rx="4"/><rect x="6" y="14" width="52" height="29" rx="2" style="fill:#0b1220"/><svg x="6" y="14" width="52" height="29" viewBox="0 0 52 29"><g class="marq"><text x="52" y="20" font-size="15" font-weight="800" font-family="JetBrains Mono,monospace" fill="#fbbf24">ЕНТ ★ ИНФОРМАТИКА</text></g></svg><path d="M6 17 H58 M6 20 H58 M6 23 H58 M6 26 H58 M6 29 H58 M6 32 H58 M6 35 H58 M6 38 H58 M6 41 H58" style="stroke:#0b1220;stroke-width:.9;opacity:.55"/>`,
  braille: `<rect class="o" x="3" y="26" width="58" height="26" rx="5"/><rect class="d" x="8" y="31" width="48" height="16" rx="3"/>${(() => {
    const pat = ['101100', '110010', '100110', '111001'];
    let s = '';
    pat.forEach((p, c) => [...p].forEach((on, i) => {
      const x = 14 + c * 12 + (i > 2 ? 4.6 : 0), y = 34.5 + (i % 3) * 4.6;
      s += on === '1' ? `<circle class="y pop" cx="${x}" cy="${y}" r="1.7" style="animation-delay:${c * .5}s"/>` : `<circle class="m" cx="${x}" cy="${y}" r="1.1" opacity=".55"/>`;
    }));
    return s;
  })()}<g class="read"><rect x="10" y="3" width="11" height="27" rx="5.5" style="fill:#f6cfa8;stroke:var(--dv-s);stroke-width:2"/><rect x="12.5" y="21" width="6" height="5" rx="2" style="fill:#fff;opacity:.7"/></g>`,
  ram: `<path class="as flow" d="M8 11 H56"/><rect class="o" x="3" y="17" width="58" height="27" rx="2.5"/><rect class="m chip" x="7" y="21" width="10" height="13" rx="1.2"/><rect class="m chip" x="20" y="21" width="10" height="13" rx="1.2" style="animation-delay:.25s"/><rect class="m chip" x="34" y="21" width="10" height="13" rx="1.2" style="animation-delay:.5s"/><rect class="m chip" x="47" y="21" width="10" height="13" rx="1.2" style="animation-delay:.75s"/><text x="32" y="41.5" text-anchor="middle" font-size="5.5" font-weight="800" font-family="Golos Text,Arial,sans-serif" style="fill:var(--dv-a)">RAM</text><rect class="y" x="5" y="44" width="25" height="6" rx="1"/><rect class="y" x="34" y="44" width="25" height="6" rx="1"/><path d="M8 44 V50 M11 44 V50 M14 44 V50 M17 44 V50 M20 44 V50 M23 44 V50 M26 44 V50 M37 44 V50 M40 44 V50 M43 44 V50 M46 44 V50 M49 44 V50 M52 44 V50 M55 44 V50" style="stroke:var(--dv-b);stroke-width:1.2"/>`,
  tape: `<rect class="o" x="3" y="12" width="58" height="40" rx="5"/><rect class="d" x="9" y="17" width="46" height="21" rx="3"/><path d="M17 34 L14 46 H50 L47 34" style="fill:none;stroke:#b45309;stroke-width:2.2;stroke-linejoin:round"/><rect class="m" x="27" y="43.5" width="10" height="5" rx="1"/><g class="spin" style="animation-duration:1.8s"><circle class="m" cx="20" cy="27.5" r="7.5"/><path d="M20 21 V34 M13.5 27.5 H26.5" style="stroke:var(--dv-d);stroke-width:2.2"/><circle class="d" cx="20" cy="27.5" r="2.3"/></g><g class="spin" style="animation-duration:1.8s"><circle class="m" cx="44" cy="27.5" r="7.5"/><path d="M44 21 V34 M37.5 27.5 H50.5" style="stroke:var(--dv-d);stroke-width:2.2"/><circle class="d" cx="44" cy="27.5" r="2.3"/></g>`,
  floppy: `<path class="o" d="M7 5 H49 L58 14 V57 Q58 59 56 59 H9 Q7 59 7 57 Z"/><rect x="19" y="8" width="7" height="11" rx="1" style="fill:#92400e"/><g class="shut"><rect class="m" x="15" y="5" width="22" height="17" rx="1"/><rect class="d" x="30" y="8" width="5" height="11" rx="1"/></g><rect class="w" x="13" y="30" width="38" height="25" rx="2"/><path d="M18 37 H46 M18 43 H40" style="fill:none;stroke:var(--dv-a);stroke-width:2;stroke-linecap:round"/><text x="32" y="52" text-anchor="middle" font-size="6.5" font-weight="800" font-family="Golos Text,Arial,sans-serif" fill="#64748b">1,44 МБ</text>`,
};
const pic = k => `<svg class="dv-ic" viewBox="0 0 64 64" aria-hidden="true">${SVG[k]}</svg>`;
ENT.devicePic = pic;

const CUP = `<svg viewBox="0 0 120 112" aria-hidden="true"><path class="c-body" d="M12 24 L25 100 Q26.5 108 34 108 H86 Q93.5 108 95 100 L108 24"/><ellipse class="c-rim" cx="60" cy="24" rx="48" ry="11"/><ellipse class="c-in" cx="60" cy="24" rx="41" ry="7"/><path class="c-shine" d="M27 38 L33 86"/></svg>`;

const ROUND = 8;          // устройств в раунде: по 2 из каждого стаканчика
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

ENT.game('devices', {title:'Устройства по стаканчикам', emoji:'🖱️', chapter:1, topic:'1-1', featured:true, short:'Разложи устройства по четырём стаканчикам',
  desc:'Каждое устройство показано в работе. Перетащите его в нужный стаканчик. На телефоне можно просто нажать на устройство, а потом на стаканчик.',
  mount(el, ctx){
    const root = h('div',{class:'dv'});
    const top = h('div',{class:'dv-top'});
    const tray = h('div',{class:'dv-tray'});
    const end = h('div',{class:'dv-end',style:'display:none'});
    const msg = h('div',{class:'dv-msg'});
    const cupsBox = h('div',{class:'dv-cups'});
    root.append(top, tray, end, msg, cupsBox);
    el.append(root);

    /* стаканчики */
    const cups = CATS.map((c, i) => {
      const items = h('div',{class:'dv-items'});
      const box = h('div',{class:'dv-cupbox',html:CUP}); box.append(items);
      const b = h('button',{class:'dv-cup',type:'button','aria-label':'Стаканчик «' + c.name + '»',style:`--cc:${c.color}`},
        box, h('span',{class:'dv-label'}, c.name), h('span',{class:'dv-hint'}, c.hint));
      b._c = i; b._items = items; b._box = box;
      b.addEventListener('click', () => {
        if (busy) return;
        if (!selected){ say('Сначала выберите устройство: нажмите на него или перетащите сюда.'); return; }
        const card = selected; unselect(); startClock(); fly(card, b, null);
      });
      cupsBox.append(b);
      return b;
    });

    /* очереди: в каждом раунде по 2 устройства из каждой группы, все устройства по кругу */
    const queues = CATS.map((_, i) => []);
    const take = c => { if (!queues[c].length) queues[c] = shuffle(DEV.filter(d => d.c === c)); return queues[c].pop(); };

    let round = 0, placed = 0, mistakes = 0, t0 = 0, timer = null, busy = false, selected = null, drag = null;
    const elapsed = () => t0 ? Math.round((Date.now() - t0) / 1000) : 0;
    const drawTop = () => {
      top.innerHTML = `<span>Раунд <b>${round}</b></span><span>На месте <b>${placed}</b> из ${ROUND}</span><span>Ошибок <b>${mistakes}</b></span><span>⏱ <b>${fmt(elapsed())}</b></span>`;
    };
    const startClock = () => {
      if (t0) return;
      t0 = Date.now();
      timer = setInterval(() => { if (!root.isConnected){ clearInterval(timer); return; } drawTop(); }, 500);
    };
    const stopClock = () => { clearInterval(timer); timer = null; };
    const say = (html, cls) => { msg.className = 'dv-msg' + (cls ? ' ' + cls : ''); msg.innerHTML = `<span>${html}</span>`; };
    const hintText = 'Перетащите каждое устройство в его стаканчик. Можно и так: нажмите на устройство, а потом на стаканчик.';

    const select = card => {
      unselect(); selected = card; card.classList.add('sel');
      cups.forEach(c => c.classList.add('armed'));
      say(`Выбрано: <b>${ENT.esc(card._d.t)}</b>. Теперь нажмите на нужный стаканчик.`);
    };
    function unselect(){
      if (selected) selected.classList.remove('sel');
      selected = null; cups.forEach(c => c.classList.remove('armed'));
    }

    const newRound = () => {
      round++; placed = 0; mistakes = 0; t0 = 0; stopClock(); unselect();
      const deck = shuffle(CATS.flatMap((_, c) => [take(c), take(c)]));
      tray.replaceChildren(...deck.map(makeCard));
      tray.style.display = ''; end.style.display = 'none';
      say(hintText); drawTop();
    };

    function makeCard(d){
      const card = h('button',{class:'dv-card',type:'button','aria-label':d.t},
        h('span',{class:'dv-pic',html:pic(d.k)}), h('span',{class:'dv-name'}, d.t));
      card._d = d;
      card.addEventListener('dragstart', e => e.preventDefault());
      card.addEventListener('click', () => {
        if (card._dragged || busy || card.classList.contains('gone')) return;
        if (selected === card){ unselect(); say(hintText); } else select(card);
      });
      card.addEventListener('pointerdown', e => {
        if (busy || drag || card.classList.contains('gone') || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const r = card.getBoundingClientRect();
        drag = {card, pid:e.pointerId, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, r, ghost:null, over:null};
        try { card.setPointerCapture(e.pointerId); } catch(_){}
      });
      card.addEventListener('pointermove', e => {
        if (!drag || drag.card !== card || e.pointerId !== drag.pid) return;
        drag.x = e.clientX; drag.y = e.clientY;
        if (!drag.ghost){
          if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 7) return;
          unselect(); startClock();
          drag.ghost = makeGhost(card, drag.r);
          card.classList.add('lift');
          autoScroll();
        }
        e.preventDefault();
        moveGhost();
      });
      const finish = e => {
        if (!drag || drag.card !== card || e.pointerId !== drag.pid) return;
        const d0 = drag; drag = null;
        try { card.releasePointerCapture(e.pointerId); } catch(_){}
        if (!d0.ghost) return;                      // это было нажатие — сработает click
        card._dragged = true; setTimeout(() => { card._dragged = false; }, 0);
        hover(null);
        const cup = e.type === 'pointercancel' ? null : cupAt(d0.x, d0.y);
        if (cup) fly(card, cup, d0.ghost);
        else flyBack(card, d0.ghost, false);
      };
      card.addEventListener('pointerup', finish);
      card.addEventListener('pointercancel', finish);
      return card;
    }

    function makeGhost(card, r){
      const g = card.cloneNode(true);
      g.classList.remove('sel', 'lift', 'bad'); g.classList.add('dv-ghost');
      Object.assign(g.style, {left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
      g.removeAttribute('aria-label'); g.setAttribute('aria-hidden', 'true');
      g._r = r;
      document.body.append(g);
      return g;
    }
    function moveGhost(){
      const g = drag.ghost;
      g.style.transform = `translate(${drag.x - drag.x0}px, ${drag.y - drag.y0}px) rotate(-5deg) scale(1.05)`;
      hover(cupAt(drag.x, drag.y));
    }
    /* прокрутка страницы, когда палец у края экрана */
    function autoScroll(){
      if (!drag || !drag.ghost) return;
      const edge = 56, H = innerHeight;
      const v = drag.y > H - edge ? Math.min(14, (drag.y - (H - edge)) / 3) : drag.y < edge ? -Math.min(14, (edge - drag.y) / 3) : 0;
      if (v){ scrollBy(0, v); moveGhost(); }
      requestAnimationFrame(autoScroll);
    }
    function cupAt(x, y){
      const t = document.elementFromPoint(x, y);
      const c = t && t.closest ? t.closest('.dv-cup') : null;
      return c && cups.includes(c) ? c : null;
    }
    let overCup = null;
    function hover(c){
      if (c === overCup) return;
      if (overCup) overCup.classList.remove('over');
      overCup = c; if (c) c.classList.add('over');
    }

    /* полёт карточки в стаканчик или обратно */
    function fly(card, cup, ghost){
      busy = true;
      const g = ghost || makeGhost(card, card.getBoundingClientRect());
      card.classList.add('lift');
      const r = g._r;
      const cr = cup._box.getBoundingClientRect();
      const dx = cr.left + cr.width / 2 - (r.left + r.width / 2);
      const dy = cr.top + cr.height * 0.2 - (r.top + r.height / 2);
      const d = card._d, ok = d.c === cup._c;
      if (!ok){
        // долетает до стаканчика, стаканчик «отказывается», карточка возвращается
        const a = g.animate([{transform:g.style.transform || 'none'}, {transform:`translate(${dx}px, ${dy - 18}px) scale(.55)`}], {duration:260, easing:'ease-in', fill:'forwards'});
        a.onfinish = () => {
          cup.classList.remove('no'); void cup.offsetWidth; cup.classList.add('no');
          setTimeout(() => cup.classList.remove('no'), 600);
          g.style.transform = `translate(${dx}px, ${dy - 18}px) scale(.55)`; a.cancel();
          flyBack(card, g, true);
        };
        mistakes++; drawTop();
        say(`✗ Не туда. <b>${ENT.esc(d.t)}</b> — ${CATS[d.c].what}: ${ENT.esc(d.e)}`, 'bad');
        return;
      }
      const a = g.animate([{transform:g.style.transform || 'none', opacity:1}, {transform:`translate(${dx}px, ${dy - 26}px) scale(.5)`, opacity:1, offset:.55}, {transform:`translate(${dx}px, ${dy + 6}px) scale(.22)`, opacity:.15}],
        {duration:480, easing:'cubic-bezier(.45,0,.55,1)', fill:'forwards'});
      a.onfinish = () => {
        g.remove();
        card.classList.remove('lift'); card.classList.add('gone'); card.disabled = true;
        cup.classList.remove('gulp'); void cup.offsetWidth; cup.classList.add('gulp'); setTimeout(() => cup.classList.remove('gulp'), 550);
        addMini(cup, d); burst(cup);
        placed++; drawTop(); busy = false;
        if (placed >= ROUND) setTimeout(finishRound, 650);
      };
      say(`✓ Верно! <b>${ENT.esc(d.t)}</b> — ${CATS[d.c].what}: ${ENT.esc(d.e)}`, 'ok');
    }
    function flyBack(card, g, wrong){
      const now = card.getBoundingClientRect(), r = g._r;   // страница могла прокрутиться
      const home = `translate(${now.left - r.left}px, ${now.top - r.top}px)`;
      const a = g.animate([{transform:g.style.transform || 'none'}, {transform:home}], {duration:wrong ? 420 : 260, easing:'cubic-bezier(.3,1.4,.6,1)', fill:'forwards'});
      a.onfinish = () => {
        g.remove(); card.classList.remove('lift');
        if (wrong){ card.classList.remove('bad'); void card.offsetWidth; card.classList.add('bad'); setTimeout(() => card.classList.remove('bad'), 500); }
        busy = false;
      };
      if (!wrong) busy = true;
    }
    function addMini(cup, d){
      const m = h('div',{class:'dv-mini',title:d.t,html:pic(d.k)});
      cup._items.append(m);
      while (cup._items.children.length > 6) cup._items.firstChild.remove();
      m.animate([{transform:'translateY(-60%) scale(.5)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'cubic-bezier(.3,1.5,.6,1)'});
    }
    function burst(cup){
      const colors = [CATS[cup._c].color, '#facc15', '#22c55e', '#f472b6', '#38bdf8'];
      for (let i = 0; i < 10; i++){
        const p = h('span',{class:'dv-burst',style:`background:${colors[i % colors.length]}`});
        cup._box.append(p);
        const ang = (-160 + Math.random() * 140) * Math.PI / 180, dist = 26 + Math.random() * 30;
        p.animate([{transform:'translate(-50%,-50%) scale(1)', opacity:1}, {transform:`translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(.4)`, opacity:0}],
          {duration:600 + Math.random() * 250, easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish = () => p.remove();
      }
    }

    function finishRound(){
      stopClock();
      const time = elapsed();
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const rounds = (ctx.load('rounds') || 0) + 1; ctx.save('rounds', rounds);
      let best = ctx.load('bestTime') || 0, perfect = ctx.load('perfect') || 0, rec = false;
      if (!mistakes){ perfect++; ctx.save('perfect', perfect); if (!best || time < best){ best = time; rec = true; ctx.save('bestTime', best); } }
      tray.style.display = 'none'; end.style.display = '';
      const next = h('button',{class:'btn pri',type:'button',onclick:newRound},'Следующий раунд →');
      end.replaceChildren(
        h('div',{class:'dv-stars','aria-label':`${stars} из 3`}, '★'.repeat(stars) + '☆'.repeat(3 - stars)),
        h('div',{class:'big-task'}, mistakes ? `Раунд ${round} пройден!` : `Раунд ${round} — без ошибок!`),
        h('p',{}, `${ROUND} устройств · ошибок: ${mistakes} · время ${fmt(time)}`),
        h('p',{class:'small muted'}, best ? `Лучшее время без ошибок: ${fmt(best)}${rec ? ' — новый рекорд! 🎉' : ''} · раундов без ошибок: ${perfect}` : 'Пройдите раунд без ошибок — и здесь появится ваш рекорд времени.'),
        next);
      say(mistakes ? 'Посмотрите на стаканчики: в каждом лежат устройства своей группы. В следующем раунде будут другие устройства.' : 'Отлично! В следующем раунде будут другие устройства.', mistakes ? '' : 'ok');
      next.focus({preventScroll:true});
    }

    document.addEventListener('keydown', function esc(e){
      if (!root.isConnected){ document.removeEventListener('keydown', esc); return; }
      if (e.key === 'Escape' && selected){ unselect(); say(hintText); }
    });
    newRound();
  }});
})();
