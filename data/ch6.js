(function(){
const {S, M, P, CTX} = ENT;
const H = (q, code, o, e, more) => Object.assign(S(q, o, e, more), {c: code, lang:'html'});
const E = ENT.esc;
// варианты-теги экранируются автоматически (html:false), поэтому пишем их как есть
ENT.chapter({
id:6, color:'#e2732d', icon:'🧩',
title:'Web-проектирование: HTML и CSS',
intro:'Структура HTML-документа, теги форматирования текста, списки, таблицы, изображения и ссылки, каскадные таблицы стилей CSS, скрипты JavaScript и мультимедиа.',
topics:[
/* ------------------------------------------------------------------ */
{id:'6-1', title:'HTML-теги и структура web-страницы', game:'pagebuild', games:['htmlplay'],
theory:`
<h3>HTML</h3>
<p><b>HTML</b> (HyperText Markup Language) — <b>язык гипертекстовой разметки</b> web-страниц. Web-документ — это текстовый файл с <b>тегами</b>, расширение <b>.html</b> или <b>.htm</b>. Его можно создать в Блокноте, Notepad++, VS Code и открыть в <b>браузере</b> (Chrome, Firefox, Edge, Safari).</p>
<p>HTML создал <b>Тим Бернерс-Ли</b> (1991). Текущая версия — <b>HTML5</b>.</p>
<h3>Теги, элементы, атрибуты</h3>
<ul><li><b>Тег</b> — команда разметки в угловых скобках: <code>&lt;p&gt;</code>.</li>
<li><b>Парные теги</b> имеют открывающий <code>&lt;tag&gt;</code> и закрывающий <code>&lt;/tag&gt;</code> (со слешем): <code>&lt;b&gt;…&lt;/b&gt;</code>.</li>
<li><b>Одинарные (непарные) теги</b> не закрываются: <code>&lt;br&gt;</code>, <code>&lt;hr&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;input&gt;</code>.</li>
<li><b>Элемент</b> = открывающий тег + содержимое + закрывающий тег.</li>
<li><b>Атрибут</b> — дополнительная информация в открывающем теге: <code>имя="значение"</code>.</li></ul>
<pre class="code" data-lang="html">&lt;hr align="right" size="3"&gt;
 тег  атрибут  значение</pre>
<h3>Структура документа</h3>
<pre class="code" data-lang="html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
  &lt;head&gt;
    &lt;meta charset="utf-8"&gt;
    &lt;title&gt;Заголовок окна браузера&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    Содержимое страницы — всё, что видно в окне
  &lt;/body&gt;
&lt;/html&gt;</pre>
<ol><li>Документ начинается тегом <code>&lt;html&gt;</code> и заканчивается <code>&lt;/html&gt;</code>.</li>
<li><code>&lt;head&gt;</code> — служебная часть (заголовок документа): <code>&lt;title&gt;</code> — текст на <b>вкладке браузера</b>, <code>&lt;meta&gt;</code>, <code>&lt;style&gt;</code>, <code>&lt;link&gt;</code>, <code>&lt;script&gt;</code>.</li>
<li><code>&lt;body&gt;</code> — тело документа, отображаемое содержимое.</li></ol>
<p>Четыре парных тега <b>html, head, title, body</b> определяют основную структуру документа.</p>
<h3>Заголовки и абзацы</h3>
<table><tr><th>Тег</th><th>Назначение</th></tr>
<tr><td>&lt;h1&gt; … &lt;h6&gt;</td><td>заголовки 6 уровней; <b>h1 — самый крупный</b>, h6 — самый мелкий</td></tr>
<tr><td>&lt;p&gt;</td><td>абзац (параграф)</td></tr>
<tr><td>&lt;br&gt;</td><td>перенос на новую строку</td></tr>
<tr><td>&lt;hr&gt;</td><td>горизонтальная линия; атрибуты width, size, color, align</td></tr>
<tr><td>&lt;!-- … --&gt;</td><td>комментарий (не отображается)</td></tr></table>
<div class="key"><p>Браузер игнорирует лишние пробелы и переводы строк в коде — для новой строки нужен <code>&lt;br&gt;</code> или новый <code>&lt;p&gt;</code>. Теги не чувствительны к регистру: &lt;BR&gt; = &lt;br&gt;.</p></div>
`,
qs:[
S('HTML — это:', ['язык гипертекстовой разметки','язык программирования процессора','протокол передачи данных','графический редактор']),
S('Расширение web-документа:', ['.html','.doc','.exe','.txt']),
S('Программа для просмотра web-страниц:', ['браузер','текстовый процессор','компилятор','архиватор']),
S('Создатель языка HTML:', ['Тим Бернерс-Ли','Билл Гейтс','Гвидо ван Россум','Стив Джобс']),
S('Тег — это:', ['команда разметки в угловых скобках','атрибут страницы','имя файла','адрес сайта']),
S('Атрибут — это:', ['дополнительная информация об элементе в открывающем теге','закрывающий тег','комментарий','текст страницы']),
S('Закрывающий тег отличается от открывающего:', ['символом / перед именем','символом #','восклицательным знаком','ничем']),
S('Одинарный (непарный) тег:', ['<br>','<p>','<b>','<title>']),
S('Тег, с которого начинается HTML-документ:', ['<html>','<head>','<body>','<title>']),
S('Тег, задающий текст на вкладке (в заголовке окна) браузера:', ['<title>','<h1>','<head>','<header>']),
S('Тег, содержимое которого отображается в окне браузера:', ['<body>','<head>','<title>','<meta>']),
S('Тег самого крупного заголовка:', ['<h1>','<h6>','<head>','<big>']),
S('Сколько уровней заголовков в HTML?', ['6','3','5','7'], undefined, {shuffle:false, o:['3','5','6','7'], a:2}),
S('Тег абзаца:', ['<p>','<a>','<br>','<hr>']),
S('Тег переноса строки:', ['<br>','<p>','<hr>','<lb>']),
S('Тег горизонтальной линии:', ['<hr>','<br>','<line>','<h>']),
S('Как записывается комментарий в HTML?', ['<!-- текст -->','// текст','# текст','/* текст */']),
H('Сколько парных тегов в коде?', '<html>\n<head><title>Сайт</title></head>\n<body>\n<h1>Привет</h1><br><hr>\n</body>\n</html>', ['5','7','4','6'], 'Парные: html, head, title, body, h1. Одинарные: br, hr.'),
M('Укажите одинарные теги.', ['<br>','<hr>','<img>'], ['<p>','<b>','<html>']),
M('Какие теги размещают внутри <head>?', ['<title>','<meta>','<style>'], ['<h1>','<table>','<br>']),
P('Сопоставьте тег и назначение.', [['<title>','заголовок вкладки браузера'],['<body>','содержимое страницы'],['<h1>','крупный заголовок'],['<br>','перенос строки']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-2', title:'Оформление текста в web-документе',
theory:`
<h3>Физическое и логическое форматирование</h3>
<p><b>Физическое</b> форматирование задаёт внешний вид текста для пользователя, <b>логическое</b> — подчёркивает смысл (важно для поисковиков и экранных дикторов).</p>
<table><tr><th>Физическое</th><th>Логическое</th><th>Результат</th></tr>
<tr><td>&lt;b&gt;</td><td>&lt;strong&gt;</td><td><b>жирный</b> (strong — важный текст)</td></tr>
<tr><td>&lt;i&gt;</td><td>&lt;em&gt;</td><td><i>курсив</i> (em — выделение)</td></tr>
<tr><td>&lt;s&gt; (&lt;strike&gt;)</td><td>&lt;del&gt;</td><td><s>зачёркнутый</s> (del — удалённый текст)</td></tr>
<tr><td>&lt;u&gt;</td><td>&lt;ins&gt;</td><td><u>подчёркнутый</u> (ins — добавленный текст)</td></tr></table>
<h3>Выравнивание: атрибут align</h3>
<table><tr><th>Запись</th><th>Действие</th></tr>
<tr><td>&lt;p align="left"&gt;</td><td>по левому краю</td></tr>
<tr><td>&lt;p align="right"&gt;</td><td>по правому краю</td></tr>
<tr><td>&lt;p align="center"&gt;</td><td>по центру</td></tr>
<tr><td>&lt;p align="justify"&gt;</td><td>по ширине</td></tr>
<tr><td>&lt;center&gt;…&lt;/center&gt;</td><td>выравнивание по центру (устаревший тег)</td></tr></table>
<h3>Тег font</h3>
<table><tr><th>Атрибут</th><th>Назначение</th></tr>
<tr><td>&lt;font size="…"&gt;</td><td>размер шрифта от <b>1 до 7</b> (по умолчанию 3)</td></tr>
<tr><td>&lt;font face="…"&gt;</td><td>гарнитура (название шрифта): Arial, Times New Roman</td></tr>
<tr><td>&lt;font color="…"&gt;</td><td>цвет текста</td></tr></table>
<p>Цвет задаётся: названием (<code>green</code>), шестнадцатеричным кодом <b>#RRGGBB</b> (<code>#00FF00</code>) или <code>rgb(0, 255, 0)</code>.</p>
<pre class="code" data-lang="html">&lt;center&gt;
  &lt;font size="7" color="#800000"&gt;Мой Казахстан!&lt;/font&gt;&lt;br&gt;
  &lt;font size="5" face="Arial" color="green"&gt;Независимая страна&lt;/font&gt;
&lt;/center&gt;</pre>
<h3>Цвет в формате RGB</h3>
<p>#RRGGBB: по 2 шестнадцатеричные цифры (00–FF) на красный, зелёный и синий. <code>#FF0000</code> — красный, <code>#00FF00</code> — зелёный, <code>#0000FF</code> — синий, <code>#FFFFFF</code> — белый, <code>#000000</code> — чёрный, <code>#FFFF00</code> — жёлтый.</p>
<div class="warn"><p>Теги &lt;font&gt; и &lt;center&gt; и атрибут align устарели в HTML5 (сейчас используют CSS), но на ЕНТ их спрашивают.</p></div>
`,
qs:[
S('Тег жирного шрифта (физическое форматирование):', ['<b>','<i>','<u>','<s>']),
S('Тег курсива:', ['<i>','<b>','<u>','<em>']),
S('Тег подчёркнутого текста:', ['<u>','<s>','<ins>','<i>']),
S('Тег зачёркнутого текста (физическое форматирование):', ['<s>','<u>','<b>','<del>']),
S('Логический тег, выделяющий важный текст жирным:', ['<strong>','<b>','<em>','<big>']),
S('Логический тег выделения курсивом:', ['<em>','<i>','<strong>','<ins>']),
S('Логический тег, обозначающий удалённый из документа текст:', ['<del>','<s>','<ins>','<u>']),
S('Значение атрибута align для выравнивания по ширине:', ['justify','center','width','full']),
S('Атрибут тега font, задающий размер шрифта:', ['size','face','color','height']),
S('Атрибут тега font, задающий название шрифта:', ['face','size','font','name']),
S('Диапазон значений атрибута size тега font:', ['от 1 до 7','от 1 до 6','от 0 до 100','от 8 до 72']),
S('Какой цвет задаёт код #FF0000?', ['красный','зелёный','синий','чёрный']),
S('Какой цвет задаёт код #FFFFFF?', ['белый','чёрный','серый','жёлтый']),
S('Тег, выравнивающий содержимое по центру:', ['<center>','<middle>','<align>','<c>']),
H('Как будет выглядеть текст?', '<p align="right"><b><i>ЕНТ</i></b></p>', ['жирный курсив, справа','жирный, по центру','курсив, слева','подчёркнутый, справа']),
M('Укажите теги логического форматирования.', ['<strong>','<em>','<del>'], ['<b>','<i>','<u>']),
M('Укажите способы задать зелёный цвет текста.', ['color="green"','color="#00FF00"','color="rgb(0, 255, 0)"'], ['color="#FF0000"','color="g"','color="rgb(255, 0, 0)"']),
P('Сопоставьте тег физического форматирования с логическим аналогом.', [['<b>','<strong>'],['<i>','<em>'],['<s>','<del>'],['<u>','<ins>']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-3', title:'Дополнительное форматирование: списки, индексы, ссылки',
theory:`
<h3>Верхний и нижний индекс</h3>
<p><code>&lt;sup&gt;</code> — верхний индекс (степень): 2&lt;sup&gt;10&lt;/sup&gt; → 2<sup>10</sup>. <code>&lt;sub&gt;</code> — нижний индекс: H&lt;sub&gt;2&lt;/sub&gt;O → H<sub>2</sub>O, 101101&lt;sub&gt;2&lt;/sub&gt; → 101101<sub>2</sub>.</p>
<h3>Списки</h3>
<table><tr><th>Тег</th><th>Назначение</th></tr>
<tr><td>&lt;ul&gt;</td><td><b>маркированный</b> (неупорядоченный) список; атрибут type: disc (●), circle (○), square (■)</td></tr>
<tr><td>&lt;ol&gt;</td><td><b>нумерованный</b> (упорядоченный) список; type: 1, A, a, I, i; start — с какого номера начать</td></tr>
<tr><td>&lt;li&gt;</td><td>элемент (пункт) списка</td></tr>
<tr><td>&lt;dl&gt;, &lt;dt&gt;, &lt;dd&gt;</td><td>список определений: термин и его описание</td></tr></table>
<pre class="code" data-lang="html">&lt;ol type="I" start="3"&gt;
  &lt;li&gt;Процессор&lt;/li&gt;     &lt;!-- III. --&gt;
  &lt;li&gt;Память&lt;/li&gt;        &lt;!-- IV. --&gt;
&lt;/ol&gt;
&lt;ul type="square"&gt;
  &lt;li&gt;Python&lt;/li&gt;
&lt;/ul&gt;</pre>
<h3>Гиперссылки</h3>
<p>Ссылка создаётся тегом <code>&lt;a&gt;</code> (anchor — якорь) с атрибутом <b>href</b> — адрес перехода.</p>
<pre class="code" data-lang="html">&lt;a href="https://edu.kz"&gt;Портал&lt;/a&gt;            &lt;!-- внешняя ссылка --&gt;
&lt;a href="page2.html"&gt;Далее&lt;/a&gt;                &lt;!-- другой файл сайта --&gt;
&lt;a name="top"&gt;&lt;/a&gt; … &lt;a href="#top"&gt;Наверх&lt;/a&gt; &lt;!-- якорь внутри страницы --&gt;
&lt;a href="mailto:info@educon.kz"&gt;Написать&lt;/a&gt;  &lt;!-- электронная почта --&gt;
&lt;a href="doc.pdf" target="_blank"&gt;PDF&lt;/a&gt;      &lt;!-- открыть в новой вкладке --&gt;</pre>
<p>Атрибуты тега <code>&lt;body&gt;</code> для цвета: <b>bgcolor</b> — фон страницы, <b>text</b> — цвет текста, <b>link</b> — цвет непосещённой ссылки, <b>vlink</b> — посещённой, <b>alink</b> — активной (в момент щелчка). <b>background</b> — фоновый рисунок.</p>
<h3>Спецсимволы</h3>
<p><code>&amp;nbsp;</code> — неразрывный пробел, <code>&amp;lt;</code> — &lt;, <code>&amp;gt;</code> — &gt;, <code>&amp;copy;</code> — ©, <code>&amp;amp;</code> — &amp;.</p>
<h3>Бегущая строка</h3>
<p><code>&lt;marquee&gt;текст&lt;/marquee&gt;</code> — бегущая строка; атрибуты direction (left, right, up, down), behavior, scrollamount (устаревший тег).</p>
`,
qs:[
S('Тег верхнего индекса:', ['<sup>','<sub>','<top>','<up>']),
S('Тег нижнего индекса:', ['<sub>','<sup>','<low>','<down>']),
S('Как записать H₂O в HTML?', ['H<sub>2</sub>O','H<sup>2</sup>O','H_2O','H<small>2</small>O']),
S('Тег маркированного списка:', ['<ul>','<ol>','<li>','<dl>']),
S('Тег нумерованного списка:', ['<ol>','<ul>','<li>','<nl>']),
S('Тег элемента списка:', ['<li>','<ul>','<ol>','<el>']),
S('Атрибут, задающий начальный номер нумерованного списка:', ['start','begin','first','type']),
S('Значение type списка <ol> для нумерации римскими цифрами:', ['I','A','1','r']),
S('Значение type для маркированного списка с квадратными маркерами:', ['square','circle','disc','box']),
S('Тег гиперссылки:', ['<a>','<link>','<href>','<url>']),
S('Атрибут тега <a>, задающий адрес перехода:', ['href','src','link','url']),
S('Ссылка на адрес электронной почты:', ['<a href="mailto:info@educon.kz">','<a href="email:info@educon.kz">','<a mail="info@educon.kz">','<mail>info@educon.kz</mail>']),
S('Как открыть ссылку в новой вкладке?', ['target="_blank"','new="tab"','open="new"','href="_new"']),
S('Атрибут тега <body>, задающий цвет фона страницы:', ['bgcolor','background','color','fon']),
S('Атрибут тега <body>, задающий фоновый рисунок:', ['background','bgcolor','img','src']),
S('Атрибут тега <body>, задающий цвет посещённой ссылки:', ['vlink','link','alink','text']),
S('Спецсимвол неразрывного пробела:', ['&nbsp;','&sp;','&space;','&lt;']),
H('Как будут пронумерованы пункты?', '<ol type="A" start="2">\n  <li>Python</li>\n  <li>HTML</li>\n</ol>', ['B. Python  C. HTML','A. Python  B. HTML','2. Python  3. HTML','II. Python  III. HTML']),
M('Укажите атрибуты тега <body>, задающие цвета.', ['bgcolor','link','vlink'], ['href','src','size']),
P('Сопоставьте тег и назначение.', [['<ul>','маркированный список'],['<ol>','нумерованный список'],['<li>','пункт списка'],['<a>','гиперссылка']], undefined, {x:['таблица']}),
]},
/* ------------------------------------------------------------------ */
{id:'6-4', title:'Создание таблиц',
theory:`
<h3>Теги таблицы</h3>
<table><tr><th>Тег</th><th>Назначение</th></tr>
<tr><td>&lt;table&gt;</td><td>таблица</td></tr>
<tr><td>&lt;tr&gt;</td><td>строка (table row)</td></tr>
<tr><td>&lt;td&gt;</td><td>ячейка (table data)</td></tr>
<tr><td>&lt;th&gt;</td><td>ячейка-заголовок (жирный текст по центру)</td></tr>
<tr><td>&lt;caption&gt;</td><td>название таблицы</td></tr></table>
<h3>Атрибуты &lt;table&gt;</h3>
<table><tr><th>Атрибут</th><th>Назначение</th></tr>
<tr><td>border</td><td>толщина рамки в пикселях</td></tr>
<tr><td>bordercolor</td><td>цвет рамки</td></tr>
<tr><td>bgcolor</td><td>цвет фона таблицы</td></tr>
<tr><td>background</td><td>фоновый рисунок таблицы</td></tr>
<tr><td>width, height</td><td>ширина, высота (в пикселях или %)</td></tr>
<tr><td>align</td><td>выравнивание таблицы: left, center, right</td></tr>
<tr><td>cellpadding</td><td>отступ от рамки ячейки до текста</td></tr>
<tr><td>cellspacing</td><td>расстояние между ячейками</td></tr></table>
<h3>Объединение ячеек</h3>
<ul><li><b>colspan="n"</b> — ячейка растягивается на n <b>столбцов</b> (объединение по горизонтали).</li>
<li><b>rowspan="n"</b> — ячейка растягивается на n <b>строк</b> (по вертикали).</li></ul>
<pre class="code" data-lang="html">&lt;table border="1" bgcolor="bisque" width="50%"&gt;
  &lt;caption&gt;Расписание&lt;/caption&gt;
  &lt;tr&gt;&lt;th&gt;День&lt;/th&gt;&lt;th&gt;Урок&lt;/th&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td rowspan="2"&gt;Пн&lt;/td&gt;&lt;td&gt;Информатика&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td&gt;Математика&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td colspan="2"&gt;Итого: 2 урока&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;</pre>
<div class="key"><p>Количество строк = количество тегов &lt;tr&gt;. Количество ячеек в строке = количество &lt;td&gt;/&lt;th&gt; (с учётом colspan).</p></div>
`,
qs:[
S('Тег строки таблицы:', ['<tr>','<td>','<th>','<row>']),
S('Тег ячейки таблицы:', ['<td>','<tr>','<tc>','<cell>']),
S('Тег ячейки-заголовка таблицы:', ['<th>','<td>','<thead>','<h1>']),
S('Тег названия таблицы:', ['<caption>','<title>','<th>','<name>']),
S('Атрибут, задающий толщину рамки таблицы:', ['border','bordercolor','cellspacing','width']),
S('Атрибут, задающий цвет рамки таблицы:', ['bordercolor','bgcolor','color','border']),
S('Атрибут, задающий фоновый рисунок таблицы:', ['background','bgcolor','img','src']),
S('Атрибут объединения ячеек по горизонтали (по столбцам):', ['colspan','rowspan','span','merge']),
S('Атрибут объединения ячеек по вертикали (по строкам):', ['rowspan','colspan','vspan','merge']),
S('Атрибут, задающий отступ от рамки ячейки до её содержимого:', ['cellpadding','cellspacing','padding','border']),
S('Атрибут, задающий расстояние между ячейками:', ['cellspacing','cellpadding','space','margin']),
H('Сколько строк в таблице?', '<table border="1">\n<tr><td>1</td><td>2</td></tr>\n<tr><td>3</td><td>4</td></tr>\n<tr><td colspan="2">5</td></tr>\n</table>', ['3','5','2','4']),
H('Сколько ячеек (тегов td) в таблице?', '<table>\n<tr><td>A</td><td>B</td><td>C</td></tr>\n<tr><td>D</td><td colspan="2">E</td></tr>\n</table>', ['5','6','4','2']),
M('Укажите атрибуты тега <table>.', ['border','bgcolor','cellpadding'], ['href','src','alt']),
P('Сопоставьте тег и назначение.', [['<table>','таблица'],['<tr>','строка'],['<td>','ячейка'],['<th>','ячейка-заголовок']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-5', title:'Добавление рисунка на web-страницу',
theory:`
<h3>Тег img</h3>
<p>Изображение вставляется <b>одинарным</b> тегом <code>&lt;img&gt;</code>. Обязательный атрибут — <b>src</b> (путь к файлу).</p>
<table><tr><th>Атрибут</th><th>Назначение</th></tr>
<tr><td>src</td><td>путь к графическому файлу: <code>src="image.png"</code></td></tr>
<tr><td>alt</td><td>альтернативный текст, если рисунок не загрузился (и для незрячих)</td></tr>
<tr><td>width, height</td><td>ширина и высота</td></tr>
<tr><td>border</td><td>толщина рамки вокруг рисунка</td></tr>
<tr><td>align</td><td>выравнивание / обтекание текстом: left, right, top, middle, bottom</td></tr>
<tr><td>hspace, vspace</td><td>отступы по горизонтали и вертикали</td></tr>
<tr><td>title</td><td>всплывающая подсказка при наведении</td></tr></table>
<pre class="code" data-lang="html">&lt;h2&gt;Абай Құнанбаев&lt;/h2&gt;
&lt;img src="abai.jpg" alt="Портрет Абая" width="200" border="2" align="left"&gt;
&lt;body background="fon.jpg"&gt;   &lt;!-- фоновый рисунок страницы --&gt;</pre>
<h3>Рисунок-ссылка</h3>
<pre class="code" data-lang="html">&lt;a href="https://abai.kz"&gt;&lt;img src="abai.jpg" alt="Абай"&gt;&lt;/a&gt;</pre>
<h3>Пути к файлам</h3>
<ul><li><b>Относительный</b>: <code>images/photo.jpg</code> (папка images рядом со страницей), <code>../photo.jpg</code> (папка выше).</li>
<li><b>Абсолютный</b>: <code>https://site.kz/img/photo.jpg</code>.</li></ul>
<p>Форматы изображений для веба: <b>JPEG</b> (фотографии), <b>PNG</b> (прозрачность, без потерь), <b>GIF</b> (анимация, 256 цветов), <b>SVG</b> (векторная графика), WebP.</p>
`,
qs:[
S('Тег для вставки изображения:', ['<img>','<pic>','<image>','<src>']),
S('Обязательный атрибут тега <img>, задающий путь к файлу:', ['src','href','alt','link']),
S('Атрибут, задающий текст, который показывается, если рисунок не загрузился:', ['alt','title','src','text']),
S('Атрибут, задающий толщину рамки вокруг изображения:', ['border','frame','line','width']),
S('Атрибут тега <img> для обтекания рисунка текстом слева/справа:', ['align','float','wrap','side']),
S('Тег <img> является:', ['одинарным','парным','необязательно закрываемым парным','блочным контейнером']),
S('Формат изображений, поддерживающий анимацию:', ['GIF','JPEG','BMP','TXT']),
S('Векторный формат изображений для веба:', ['SVG','JPEG','PNG','GIF']),
S('Как задать фоновый рисунок всей страницы?', ['<body background="fon.jpg">','<body bgcolor="fon.jpg">','<img background="fon.jpg">','<fon src="fon.jpg">']),
H('Что делает код?', '<a href="https://abai.kz"><img src="abai.jpg" alt="Абай"></a>', ['рисунок становится ссылкой','вставляет два рисунка','выводит текст «Абай» вместо ссылки','ничего не отображает']),
S('Путь <code>../photo.jpg</code> означает файл:', ['в папке уровнем выше','в той же папке','в корне диска','на другом сайте']),
M('Укажите атрибуты тега <img>.', ['src','alt','width'], ['href','colspan','start']),
P('Сопоставьте атрибут <img> и назначение.', [['src','путь к файлу'],['alt','альтернативный текст'],['width','ширина'],['border','рамка']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-6', title:'Использование CSS', game:'css', games:['htmlplay'],
theory:`
<h3>CSS</h3>
<p><b>CSS</b> (Cascading Style Sheets) — <b>каскадные таблицы стилей</b>, язык описания внешнего вида HTML-документа. HTML отвечает за структуру, CSS — за оформление.</p>
<h3>Синтаксис</h3>
<div class="formula">селектор { свойство: значение; свойство: значение; }</div>
<ul><li><b>Селектор</b> — к каким элементам применяется стиль.</li>
<li><b>Свойство</b> — параметр оформления (цвет, размер…); после него ставится <b>двоеточие</b>.</li>
<li>Объявления разделяются <b>точкой с запятой</b>, блок — в <b>фигурных скобках</b>.</li></ul>
<h3>Три способа подключения</h3>
<table><tr><th>Способ</th><th>Как</th></tr>
<tr><td><b>Встроенный (inline)</b></td><td>атрибут <b>style</b> у тега: <code>&lt;p style="color: purple; font-size: 20px"&gt;</code></td></tr>
<tr><td><b>Внутренний (глобальный)</b></td><td>тег <b>&lt;style&gt;</b> в &lt;head&gt;</td></tr>
<tr><td><b>Внешний (связанный)</b></td><td>отдельный файл <b>.css</b>, подключается тегом <code>&lt;link rel="stylesheet" href="style.css"&gt;</code></td></tr></table>
<p>При конфликте приоритет у более «близкого» стиля: встроенный &gt; внутренний/внешний (при равенстве — последний объявленный). Отсюда «каскад».</p>
<h3>Селекторы</h3>
<pre class="code" data-lang="css">h1 { color: navy; }              /* селектор тега */
.computer { color: red; }        /* класс: &lt;h2 class="computer"&gt; */
h2.computer { font-size: 24px; } /* тег с классом */
#main { width: 800px; }          /* идентификатор: &lt;div id="main"&gt; */
p a { color: green; }            /* ссылки внутри абзацев */
a:hover { color: orange; }       /* псевдокласс: при наведении */
* { margin: 0; }                 /* все элементы */</pre>
<h3>Основные свойства</h3>
<table><tr><th>Свойство</th><th>Назначение</th></tr>
<tr><td>color</td><td>цвет текста</td></tr>
<tr><td>background-color, background-image</td><td>цвет / рисунок фона</td></tr>
<tr><td>font-size, font-family, font-weight, font-style</td><td>размер, шрифт, жирность (bold), курсив (italic)</td></tr>
<tr><td>text-align</td><td>выравнивание текста: left, center, right, justify</td></tr>
<tr><td>text-decoration</td><td>underline, line-through, none</td></tr>
<tr><td>width, height</td><td>размеры</td></tr>
<tr><td>margin / padding</td><td>внешний / внутренний отступ</td></tr>
<tr><td>border</td><td>рамка: <code>border: 2px solid black</code></td></tr>
<tr><td>display</td><td>block, inline, none (скрыть), flex</td></tr></table>
<div class="key"><p>Класс — точка (<code>.name</code>), может повторяться на странице. Идентификатор — решётка (<code>#name</code>), уникален. Комментарий в CSS — <code>/* … */</code>.</p></div>
`,
qs:[
S('CSS — это:', ['каскадные таблицы стилей','язык программирования','протокол передачи','система управления базами данных']),
S('Атрибут тега для встроенного (inline) стиля:', ['style','css','class','font']),
S('Тег для внутренней таблицы стилей:', ['<style>','<css>','<link>','<script>']),
S('Тег для подключения внешнего файла стилей:', ['<link>','<style>','<a>','<script>']),
S('Расширение внешнего файла стилей:', ['.css','.html','.js','.style']),
S('Какой символ ставится между свойством и значением в CSS?', [':','=',';',',']),
S('Чем разделяются объявления (свойство: значение) в CSS?', [';',',',':','.']),
S('Селектор класса начинается с символа:', ['.','#','*','@']),
S('Селектор идентификатора начинается с символа:', ['#','.','$','&']),
S('Свойство CSS, задающее цвет текста:', ['color','font-color','text-color','bgcolor']),
S('Свойство CSS, задающее цвет фона:', ['background-color','color','bgcolor','fill']),
S('Свойство CSS для выравнивания текста по центру:', ['text-align: center','align: center','text: center','center: true']),
S('Свойство CSS для размера шрифта:', ['font-size','text-size','size','font-weight']),
S('Свойство CSS для подчёркивания текста:', ['text-decoration: underline','font-style: underline','text-line: under','underline: true']),
S('Как в CSS записать комментарий?', ['/* текст */','<!-- текст -->','# текст','// текст']),
H('Какого цвета будет текст абзаца?', '<style> p { color: blue; } </style>\n<p style="color: red">Привет</p>', ['красного','синего','чёрного','фиолетового'], 'Встроенный стиль (атрибут style) имеет приоритет над стилем из &lt;style&gt;.'),
H('К каким элементам применится стиль?', '.note { color: green; }', ['ко всем элементам с class="note"','к элементу с id="note"','ко всем тегам <note>','ни к каким']),
M('Укажите способы подключения CSS к HTML.', ['атрибут style','тег <style>','тег <link>'], ['тег <css>','атрибут href у <p>','тег <script>']),
P('Сопоставьте селектор и то, что он выбирает.', [['p','все абзацы'],['.menu','элементы с class="menu"'],['#top','элемент с id="top"'],['a:hover','ссылка под курсором']]),
P('Сопоставьте CSS-свойство и назначение.', [['color','цвет текста'],['margin','внешний отступ'],['padding','внутренний отступ'],['border','рамка']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-7', title:'Использование готовых скриптов (JavaScript)',
theory:`
<h3>Скрипты</h3>
<p><b>Скрипт</b> — небольшая программа, встроенная в web-страницу, которая делает её <b>интерактивной</b> (реагирует на действия пользователя). Основной язык скриптов в браузере — <b>JavaScript</b> (не путать с Java!).</p>
<p>Скрипт вставляется тегом <code>&lt;script&gt;</code>: внутри страницы или из внешнего файла <b>.js</b>.</p>
<pre class="code" data-lang="html">&lt;script&gt;
  alert("Сәлем!");                  // окно с сообщением
  document.write("Текст на странице");
  let name = prompt("Ваше имя?");   // окно ввода
&lt;/script&gt;
&lt;script src="script.js"&gt;&lt;/script&gt;  &lt;!-- внешний скрипт --&gt;</pre>
<h3>События</h3>
<p>Скрипт можно запускать по событию через атрибут тега:</p>
<table><tr><th>Событие</th><th>Когда</th></tr>
<tr><td>onclick</td><td>щелчок мышью</td></tr>
<tr><td>onmouseover / onmouseout</td><td>наведение / уход курсора</td></tr>
<tr><td>onload</td><td>страница загрузилась</td></tr>
<tr><td>onchange</td><td>изменилось значение поля</td></tr>
<tr><td>onsubmit</td><td>отправка формы</td></tr></table>
<pre class="code" data-lang="html">&lt;button onclick="alert('Нажато!')"&gt;Нажми&lt;/button&gt;
&lt;p id="t"&gt;Текст&lt;/p&gt;
&lt;script&gt;
  document.getElementById("t").style.color = "red";
  document.getElementById("t").innerHTML = "Новый текст";
&lt;/script&gt;</pre>
<p>Готовые скрипты (часы, слайдеры, калькуляторы, счётчики) берут из библиотек (например, jQuery) и вставляют на страницу.</p>
<div class="key"><p><code>alert()</code> — сообщение, <code>prompt()</code> — ввод, <code>confirm()</code> — подтверждение «ОК/Отмена», <code>document.write()</code> — вывод на страницу, <code>console.log()</code> — вывод в консоль разработчика.</p></div>
`,
qs:[
S('Основной язык скриптов для web-страниц в браузере:', ['JavaScript','Java','Python','Pascal']),
S('Тег для вставки скрипта:', ['<script>','<js>','<code>','<style>']),
S('Расширение внешнего файла JavaScript:', ['.js','.java','.jsp','.script']),
S('Как подключить внешний скрипт?', ['<script src="script.js"></script>','<link href="script.js">','<script href="script.js">','<js file="script.js">']),
S('Функция JavaScript, выводящая окно с сообщением:', ['alert()','prompt()','print()','write()']),
S('Функция JavaScript, выводящая окно для ввода данных:', ['prompt()','alert()','input()','confirm()']),
S('Событие щелчка мышью:', ['onclick','onload','onmouseover','onchange']),
S('Событие окончания загрузки страницы:', ['onload','onclick','onstart','onsubmit']),
S('Событие наведения курсора на элемент:', ['onmouseover','onmouseout','onclick','onfocus']),
S('Что выведет на страницу document.write("5" + 3)?', ['53','8','ошибка','5 3']),
S('Метод для доступа к элементу по его id:', ['document.getElementById()','document.write()','alert()','getClass()']),
S('Скрипт делает web-страницу:', ['интерактивной','статичной','невидимой','векторной']),
M('Укажите события JavaScript.', ['onclick','onload','onmouseover'], ['onprint','onstyle','onhtml']),
P('Сопоставьте функцию JavaScript и действие.', [['alert()','окно с сообщением'],['prompt()','окно ввода'],['confirm()','окно «ОК / Отмена»'],['document.write()','вывод на страницу']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-8', title:'Добавление мультимедиа в HTML',
theory:`
<h3>Звук и видео в HTML5</h3>
<pre class="code" data-lang="html">&lt;audio src="anthem.mp3" controls autoplay loop&gt;&lt;/audio&gt;

&lt;video src="lesson.mp4" width="640" height="360" controls poster="cover.jpg"&gt;
  Ваш браузер не поддерживает видео.
&lt;/video&gt;

&lt;video controls&gt;
  &lt;source src="film.mp4" type="video/mp4"&gt;
  &lt;source src="film.webm" type="video/webm"&gt;
&lt;/video&gt;</pre>
<table><tr><th>Атрибут</th><th>Назначение</th></tr>
<tr><td>src</td><td>путь к файлу</td></tr>
<tr><td>controls</td><td>показать панель управления (play, громкость)</td></tr>
<tr><td>autoplay</td><td>воспроизвести автоматически</td></tr>
<tr><td>loop</td><td>повторять</td></tr>
<tr><td>muted</td><td>без звука</td></tr>
<tr><td>poster</td><td>картинка-обложка видео до запуска</td></tr>
<tr><td>width, height</td><td>размер видео</td></tr></table>
<p>Тег <code>&lt;source&gt;</code> задаёт несколько вариантов файла — браузер выберет поддерживаемый формат.</p>
<h3>Встраивание внешнего содержимого</h3>
<ul><li><code>&lt;iframe src="https://www.youtube.com/embed/…"&gt;&lt;/iframe&gt;</code> — встроить другую страницу, например видео YouTube или карту.</li>
<li><code>&lt;embed&gt;</code>, <code>&lt;object&gt;</code> — старые способы вставки мультимедиа и PDF.</li>
<li><code>&lt;bgsound src="music.mid"&gt;</code> — фоновый звук (устаревший тег Internet Explorer).</li></ul>
<p>Форматы: звук — <b>MP3, WAV, OGG</b>; видео — <b>MP4, WebM, OGG</b>.</p>
`,
qs:[
S('Тег HTML5 для вставки звука:', ['<audio>','<sound>','<music>','<mp3>']),
S('Тег HTML5 для вставки видео:', ['<video>','<movie>','<media>','<film>']),
S('Атрибут, отображающий панель управления плеером:', ['controls','autoplay','loop','panel']),
S('Атрибут для автоматического воспроизведения:', ['autoplay','autostart','play','controls']),
S('Атрибут для повторного воспроизведения:', ['loop','repeat','again','cycle']),
S('Атрибут <video>, задающий картинку-обложку до запуска:', ['poster','cover','img','preview']),
S('Тег для указания нескольких вариантов медиафайла:', ['<source>','<file>','<src>','<option>']),
S('Тег для встраивания другой страницы (например, видео YouTube):', ['<iframe>','<frame>','<embed-page>','<link>']),
S('Формат видео, поддерживаемый всеми браузерами:', ['MP4','DOC','MP3','PNG']),
S('Атрибут, отключающий звук видео:', ['muted','silent','nosound','volume']),
M('Укажите атрибуты тегов <audio> и <video>.', ['controls','autoplay','loop'], ['href','colspan','alt']),
M('Укажите аудиоформаты.', ['MP3','WAV','OGG'], ['MP4','JPEG','HTML']),
P('Сопоставьте тег и назначение.', [['<audio>','звук'],['<video>','видео'],['<iframe>','встроенная страница'],['<source>','вариант медиафайла']]),
]},
/* ------------------------------------------------------------------ */
{id:'6-9', title:'Формы и элементы ввода', extra:true,
theory:`
<h3>Форма</h3>
<p><b>Форма</b> (<code>&lt;form&gt;</code>) собирает данные пользователя и отправляет их на сервер. Атрибуты: <b>action</b> — адрес обработчика, <b>method</b> — способ отправки: <b>GET</b> (данные в адресной строке) или <b>POST</b> (в теле запроса, для паролей и больших данных).</p>
<pre class="code" data-lang="html">&lt;form action="reg.php" method="post"&gt;
  Имя: &lt;input type="text" name="name" placeholder="Айдана"&gt;&lt;br&gt;
  Пароль: &lt;input type="password" name="pass"&gt;&lt;br&gt;
  &lt;input type="radio" name="g" value="m"&gt; М
  &lt;input type="radio" name="g" value="f"&gt; Ж&lt;br&gt;
  &lt;input type="checkbox" name="news" checked&gt; Подписка&lt;br&gt;
  &lt;select name="city"&gt;&lt;option&gt;Алматы&lt;/option&gt;&lt;option&gt;Астана&lt;/option&gt;&lt;/select&gt;
  &lt;textarea name="msg" rows="3" cols="30"&gt;&lt;/textarea&gt;
  &lt;input type="submit" value="Отправить"&gt;
&lt;/form&gt;</pre>
<table><tr><th>Элемент</th><th>Назначение</th></tr>
<tr><td>input type="text"</td><td>однострочное текстовое поле</td></tr>
<tr><td>input type="password"</td><td>поле пароля (символы скрыты)</td></tr>
<tr><td>input type="radio"</td><td>переключатель — выбор <b>одного</b> варианта из группы (одинаковый name)</td></tr>
<tr><td>input type="checkbox"</td><td>флажок — можно выбрать <b>несколько</b></td></tr>
<tr><td>input type="submit" / "reset"</td><td>кнопка отправки / сброса формы</td></tr>
<tr><td>input type="email", "number", "date", "file"</td><td>поля HTML5 со встроенной проверкой</td></tr>
<tr><td>&lt;select&gt; + &lt;option&gt;</td><td>раскрывающийся список</td></tr>
<tr><td>&lt;textarea&gt;</td><td>многострочное текстовое поле</td></tr>
<tr><td>&lt;button&gt;</td><td>кнопка</td></tr>
<tr><td>&lt;label&gt;</td><td>подпись к полю</td></tr></table>
`,
qs:[
S('Тег формы:', ['<form>','<input>','<field>','<table>']),
S('Атрибут <form>, задающий адрес обработчика данных:', ['action','method','href','src']),
S('Метод отправки формы, при котором данные видны в адресной строке:', ['GET','POST','PUT','SEND']),
S('Поле, в котором вводимые символы скрыты:', ['<input type="password">','<input type="hidden">','<input type="text">','<textarea>']),
S('Элемент для выбора одного варианта из нескольких:', ['<input type="radio">','<input type="checkbox">','<textarea>','<input type="text">']),
S('Элемент, позволяющий отметить несколько вариантов:', ['<input type="checkbox">','<input type="radio">','<input type="submit">','<select>']),
S('Многострочное текстовое поле:', ['<textarea>','<input type="text">','<text>','<p>']),
S('Раскрывающийся список:', ['<select>','<list>','<ul>','<dropdown>']),
S('Кнопка отправки формы:', ['<input type="submit">','<input type="reset">','<input type="send">','<a href="submit">']),
M('Укажите значения атрибута type тега <input>.', ['text','password','checkbox'], ['table','paragraph','image-map']),
P('Сопоставьте элемент формы и назначение.', [['radio','один вариант из группы'],['checkbox','несколько вариантов'],['textarea','многострочный текст'],['select','раскрывающийся список']]),
]},
]});
// В этом разделе в текстах вопросов и в соответствиях встречаются теги — показываем их как текст.
ENT.chapters[5].topics.forEach(t => t.qs.forEach(function fix(q){
  if (q.qs) return q.qs.forEach(fix);
  q.q = E(q.q);
  if (q.m) q.m = q.m.map(([l, r]) => [E(l), E(r)]);
  if (q.x) q.x = q.x.map(E);
}));
})();
