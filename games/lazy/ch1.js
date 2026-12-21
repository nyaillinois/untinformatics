/* Раздел 1: игры «Процессор изнутри» (1-2), «Пирамида памяти» (1-3), «Конвейер программ» (1-4),
   «Файловый лабиринт» (1-5), «Машина времени» (1-6). Загружается по требованию, общий набор — games/kit.js. */
(function(){
'use strict';
const K = ENT.K, {h, esc, shuffle} = K;

/* ===================== 1-2 Процессор изнутри ===================== */
K.css('kg-cpu-css', `
.kg-cpu .steps{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 12px;counter-reset:st}
.kg-cpu .steps span{counter-increment:st;padding:5px 12px;border-radius:999px;background:var(--bg2);color:var(--mut);font-size:13px;font-weight:600;transition:background .25s,color .25s}
.kg-cpu .steps span::before{content:counter(st) ". "}
.kg-cpu .steps span.on{background:var(--acc);color:#fff;animation:kc-pulse 1.4s ease-in-out infinite}
.kg-cpu .steps span.ok{background:var(--okbg);color:var(--ok)}
.kg-cpu .chip{position:relative;background:linear-gradient(160deg,#1e293b,#0b1220);color:#e2e8f0;border-radius:18px;padding:14px;display:grid;grid-template-columns:1fr 1.25fr;gap:12px;margin:0 8px 16px}
.kg-cpu .chip::before,.kg-cpu .chip::after{content:'';position:absolute;top:20px;bottom:20px;width:7px;background:repeating-linear-gradient(#94a3b8 0 4px,transparent 4px 11px);border-radius:2px}
.kg-cpu .chip::before{left:-8px}.kg-cpu .chip::after{right:-8px}
.kg-cpu .chip .tag{position:absolute;left:50%;top:-10px;transform:translateX(-50%);background:#0b1220;border:1.5px solid #334155;color:#94a3b8;font-size:11px;font-weight:700;letter-spacing:.08em;padding:1px 10px;border-radius:999px}
.kg-cpu .unit{border-radius:14px;padding:10px;background:#ffffff0d;border:1.5px solid #ffffff1f;position:relative;transition:box-shadow .25s,border-color .25s}
.kg-cpu .unit h5{margin:0 0 8px;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:#94a3b8;display:flex;justify-content:space-between;gap:6px}
.kg-cpu .unit h5 b{color:#e2e8f0}
.kg-cpu .uu{border-color:#3b82f680;cursor:pointer}
.kg-cpu .uu.act{box-shadow:0 0 0 3px #3b82f6aa,0 0 26px #3b82f655}
.kg-cpu .alu{border-color:#a78bfa80}
.kg-cpu .alu.act{box-shadow:0 0 0 3px #a78bfaaa,0 0 26px #a78bfa55}
.kg-cpu .reg{font-family:"JetBrains Mono",monospace;background:#0b1220;border:1.5px dashed #475569;border-radius:10px;min-height:40px;display:flex;align-items:center;justify-content:center;padding:4px 8px;font-size:14px;font-weight:700;text-align:center}
.kg-cpu .reg.full{border-style:solid;border-color:#38bdf8;color:#7dd3fc}
.kg-cpu .dec{font-size:12.5px;color:#cbd5e1;min-height:36px;margin-top:6px;line-height:1.35}
.kg-cpu .pc{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:12px;color:#94a3b8}
.kg-cpu .pc b{font-family:"JetBrains Mono",monospace;font-size:16px;color:#fbbf24;background:#0b1220;border:1.5px solid #f59e0b;border-radius:8px;padding:1px 9px;display:inline-block}
.kg-cpu .row{display:flex;align-items:center;gap:6px;justify-content:center}
.kg-cpu .slot{width:52px;min-height:40px;font-size:16px}
.kg-cpu .slot.res{border-color:#22c55e;color:#86efac}
.kg-cpu .op{font-size:20px;font-weight:800;color:#c4b5fd;min-width:16px;text-align:center}
.kg-cpu .gears{display:flex;align-items:center;justify-content:center;gap:2px;margin-top:8px}
.kg-cpu .gears svg{width:30px;height:30px}
.kg-cpu .gears.run svg:first-child{animation:kc-spin .7s linear infinite}
.kg-cpu .gears.run svg:last-child{animation:kc-spin .7s linear infinite reverse}
.kg-cpu .go{margin-left:6px;border:0;border-radius:10px;padding:8px 12px;background:#7c3aed;color:#fff;font:inherit;font-weight:700;font-size:13px;cursor:pointer}
.kg-cpu .go:disabled{background:#334155;color:#64748b;cursor:default}
.kg-cpu .resv{cursor:grab;touch-action:none}
.kg-cpu .memh{font-size:13px;font-weight:700;color:var(--mut);margin:0 0 6px 2px;letter-spacing:.04em;text-transform:uppercase}
.kg-cpu .mem{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.kg-cpu .cell{border:2px solid var(--line);border-radius:12px;background:var(--card);padding:5px 4px 7px;text-align:center;cursor:grab;touch-action:none;transition:transform .15s,border-color .15s,box-shadow .15s;font:inherit;color:var(--ink)}
.kg-cpu .cell .ad{display:block;font-size:11px;color:var(--mut);font-weight:600}.kg-cpu .cell .ad i{font-style:normal}
.kg-cpu .cell .v{display:block;font-family:"JetBrains Mono",monospace;font-weight:800;font-size:17px;min-height:24px;line-height:24px}
.kg-cpu .cell.cmd .v{font-size:12.5px;color:#2563eb;line-height:1.3;min-height:24px;white-space:nowrap}
.kg-cpu .cell.halt .v{color:var(--bad);font-size:13px}
.kg-cpu .cell.at{border-color:#f59e0b;box-shadow:0 0 0 3px #f59e0b33}
.kg-cpu .cell.sel,.kg-cpu .resv.sel{outline:3px solid var(--ink);outline-offset:2px;transform:translateY(-3px)}
.kg-cpu .cell.new .v{color:var(--ok)}
.kg-cpu .reg.resv.sel{outline-color:#e2e8f0}
[data-theme=dark] .kg-cpu .cell.cmd .v{color:#60a5fa}
@container (max-width:560px){.kg-cpu .chip{grid-template-columns:1fr;margin:0 6px 14px}}
@container (max-width:400px){.kg-cpu .hide-n{display:none}.kg-cpu .slot{width:42px;font-size:15px}.kg-cpu .row{gap:4px}.kg-cpu .op{font-size:17px;min-width:12px}.kg-cpu .chip{padding:12px 10px}.kg-cpu .cell .ad i{display:none}.kg-cpu .cell .ad::before{content:'№'}.kg-cpu .steps span{font-size:12px;padding:4px 9px}.kg-cpu .steps{gap:5px}.kg-cpu .mem{gap:6px}}
@keyframes kc-pulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--acc) 45%,transparent)}50%{box-shadow:0 0 0 6px transparent}}
@keyframes kc-spin{to{transform:rotate(360deg)}}
`);
const GEAR = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="none" stroke="#a78bfa" stroke-width="6" stroke-dasharray="4.1 4.1"/><circle cx="16" cy="16" r="8" fill="#a78bfa"/><circle cx="16" cy="16" r="3" fill="#1e293b"/></svg>';
const OPS = {
  'СЛОЖ': {s:'+', f:(a, b) => a + b, v:'Сложить'},
  'ВЫЧ': {s:'−', f:(a, b) => a - b, v:'Вычесть'},
  'УМН': {s:'×', f:(a, b) => a * b, v:'Умножить'},
};
const code = c => `${c.op} ${c.a},${c.b}→${c.d}`;
const decoded = c => `${OPS[c.op].v} числа из ячеек <b>${c.a}</b> и <b>${c.b}</b>, результат записать в ячейку <b>${c.d}</b>.`;
function program(){
  for (;;){
    const vals = {4:K.rint(2, 9), 5:K.rint(2, 9), 6:K.rint(2, 9), 7:K.rint(2, 9)};
    const sim = {...vals}, cmds = [];
    const pairs = shuffle([[4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7]]);
    let okp = true;
    for (const op of shuffle(Object.keys(OPS))){
      let [a, b] = shuffle(pairs.pop());
      if (op === 'ВЫЧ' && sim[a] < sim[b]) [a, b] = [b, a];
      const d = K.pick([4, 5, 6, 7].filter(x => x !== a && x !== b));
      const r = OPS[op].f(sim[a], sim[b]);
      if (r > 99) okp = false;
      sim[d] = r; cmds.push({op, a, b, d});
    }
    if (okp) return {vals, cmds};
  }
}
ENT.game('cpu', {mount(el, ctx){
  const STEPS = ['Выборка', 'Декодирование', 'Выполнение', 'Запись'];
  let mem, pc, step, cmd, A, B, R, sel, busy, cells, rk, dec, pcEl, uu, alu, slotA, slotB, slotR, opEl, gears, goBtn, steps;
  const g = K.game(el, ctx, {cls:'kg-cpu', total:3, doneLabel:'Команд', start:build,
    summary:g => `3 команды выполнены · ошибок: ${g.mistakes} · время ${K.fmt(g.elapsed())}`});

  function build(){
    const p = program();
    mem = [code(p.cmds[0]), code(p.cmds[1]), code(p.cmds[2]), 'СТОП', p.vals[4], p.vals[5], p.vals[6], p.vals[7]];
    pc = 0; step = 0; cmd = null; A = B = R = null; sel = null; busy = false;
    steps = h('div', {class:'steps'}, STEPS.map(s => h('span', {}, s)));
    rk = h('div', {class:'reg'}, '—');
    dec = h('div', {class:'dec'});
    pcEl = h('b', {}, '0');
    uu = h('div', {class:'unit uu', role:'button', tabindex:'0', 'aria-label':'Устройство управления'},
      h('h5', {}, h('span', {}, 'УУ — управление'), h('span', {class:'hide-n'}, 'регистр команд')), rk, dec,
      h('div', {class:'pc'}, 'Счётчик команд (СК):', pcEl));
    uu.addEventListener('click', clickUU);
    uu.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); clickUU(); } });
    slotA = h('div', {class:'reg slot'}, 'A'); slotB = h('div', {class:'reg slot'}, 'B');
    slotR = h('div', {class:'reg slot res resv'}, '?');
    opEl = h('span', {class:'op'}, '∘');
    gears = h('div', {class:'gears', html:GEAR + GEAR});
    goBtn = h('button', {class:'go', type:'button', disabled:true, onclick:compute}, 'Вычислить');
    gears.append(goBtn);
    alu = h('div', {class:'unit alu'}, h('h5', {}, h('span', {}, 'АЛУ — вычисления'), h('span', {class:'hide-n'}, 'регистры')),
      h('div', {class:'row'}, slotA, opEl, slotB, h('span', {class:'op'}, '='), slotR), gears);
    alu.addEventListener('click', e => { if (e.target.closest('.go') || e.target.closest('.resv')) return; clickALU(); });
    const chip = h('div', {class:'chip'}, h('span', {class:'tag'}, 'ПРОЦЕССОР'), uu, alu);
    cells = mem.map((v, i) => {
      const c = h('button', {class:'cell', type:'button', 'aria-label':'Ячейка ' + i}, h('span', {class:'ad'}, h('i', {}, 'ячейка '), String(i)), h('span', {class:'v', html:show(v)}));
      K.drag(c, {root:g.root, can:() => !busy && (step === 0 || step === 2), targets:() => step === 0 ? [uu] : [alu],
        drop:(t, ghost) => move(i, t, ghost), tap:() => tapCell(i)});
      return c;
    });
    K.drag(slotR, {root:g.root, can:() => !busy && step === 3 && R != null, targets:() => cells,
      drop:(t, ghost) => write(cells.indexOf(t), ghost), tap:() => { if (step === 3 && R != null){ select('R'); g.say('Теперь нажмите на ячейку, куда записать результат.'); } }});
    g.stage.append(steps, chip, h('div', {class:'memh'}, 'Оперативная память'), h('div', {class:'mem'}, cells));
    paint();
    setStep(0);
  }
  const show = v => typeof v === 'string' && v.includes(' ') ? esc(v).replace(' ', '<br>') : esc(String(v));
  const fill = (i, v) => { mem[i] = v; cells[i].querySelector('.v').innerHTML = show(v); paint(); };
  function paint(){
    cells.forEach((c, i) => {
      const isCmd = i < 4;
      c.classList.toggle('cmd', isCmd && i < 3); c.classList.toggle('halt', i === 3);
      c.classList.toggle('at', i === pc && step === 0);
    });
  }
  function select(s){
    sel = s;
    cells.forEach((c, i) => c.classList.toggle('sel', s === i));
    slotR.classList.toggle('sel', s === 'R');
  }
  function setStep(s, fact){
    step = s; select(null);
    [...steps.children].forEach((x, i) => { x.className = i < s ? 'ok' : i === s ? 'on' : ''; });
    uu.classList.toggle('act', s === 1); alu.classList.toggle('act', s === 2);
    paint();
    const pre = fact ? `✓ ${fact}<br>` : '';
    if (s === 0) g.say(pre + `Счётчик команд показывает адрес <b>${pc}</b>. Перетащите команду из ячейки ${pc} в устройство управления (или нажмите на ячейку, потом на УУ).`, fact ? 'ok' : '');
    if (s === 1) g.say(pre + 'Кто расшифрует команду? Нажмите на нужный блок процессора.', fact ? 'ok' : '');
    if (s === 2) g.say(pre + `Перенесите в АЛУ числа из ячеек <b>${cmd.a}</b> и <b>${cmd.b}</b>.`, fact ? 'ok' : '');
    if (s === 3) g.say(pre + `Перетащите результат <b>${R}</b> из АЛУ в ячейку <b>${cmd.d}</b>.`, fact ? 'ok' : '');
  }
  function tapCell(i){
    if (busy) return;
    if (step === 0 || step === 2){ select(sel === i ? null : i); if (sel === i) g.say(step === 0 ? 'Теперь нажмите на устройство управления (УУ).' : 'Теперь нажмите на АЛУ.'); return; }
    if (step === 3){ if (sel === 'R') write(i, null); else g.say(`Сначала нажмите на результат <b>${R}</b> в АЛУ, потом на ячейку.`); return; }
    if (step === 1) g.say('Сейчас нужно расшифровать команду: нажмите на блок процессора, который этим занимается.');
  }
  function clickUU(){
    if (busy) return;
    if (step === 0 && typeof sel === 'number') return move(sel, uu, null);
    if (step === 1) return decode();
    if (step === 2){ g.say('Числа нужно отнести в АЛУ: устройство управления только командует.'); return; }
  }
  function clickALU(){
    if (busy) return;
    if (step === 2 && typeof sel === 'number') return move(sel, alu, null);
    if (step === 1){ g.bad('АЛУ только считает. Команды расшифровывает <b>устройство управления (УУ)</b>.'); K.shake(alu); return; }
    if (step === 0){ g.say('Сначала команду нужно взять из памяти и положить в устройство управления.'); return; }
  }
  function move(i, target, ghost){
    if (busy) return false;
    select(null);
    g.clock();
    if (step === 0){
      if (target !== uu){ g.say('Команды попадают в устройство управления (УУ).'); return false; }
      if (i !== pc){
        g.bad(i > 3 ? `В ячейке ${i} лежит число, а не команда. Счётчик команд показывает адрес <b>${pc}</b>.` : `Счётчик команд показывает адрес <b>${pc}</b>, а не ${i}.`);
        K.shake(uu); return false;
      }
      busy = true;
      K.fly(cells[i], rk, g.root, {ghost, scale:.8}).then(() => {
        cmd = progCmd(i); rk.textContent = mem[i]; rk.classList.add('full'); K.pop(rk);
        busy = false;
        setStep(1, '<b>Выборка</b>: команда считана из памяти по адресу из счётчика команд.');
      });
      return true;
    }
    if (step === 2){
      if (target !== alu){ g.say('Числа для вычислений нужны в АЛУ.'); return false; }
      const toA = i === cmd.a && A == null, toB = i === cmd.b && B == null;
      if (!toA && !toB){
        g.bad(i < 4 ? 'Это ячейка с командой, а АЛУ нужны числа.' : (i === cmd.a || i === cmd.b) ? 'Это число уже в АЛУ.' : `По команде нужны числа из ячеек <b>${cmd.a}</b> и <b>${cmd.b}</b>.`);
        K.shake(alu); return false;
      }
      busy = true;
      const slot = toA ? slotA : slotB;
      K.fly(cells[i], slot, g.root, {ghost, scale:.7}).then(() => {
        if (toA) A = mem[i]; else B = mem[i];
        slot.textContent = String(mem[i]); slot.classList.add('full'); K.pop(slot);
        busy = false;
        if (A != null && B != null){ goBtn.disabled = false; g.say('Оба числа в АЛУ. Нажмите «Вычислить».'); K.pop(goBtn, 1.15); }
      });
      return true;
    }
    return false;
  }
  const progCmd = i => { const m = /^(\S+) (\d),(\d)→(\d)$/.exec(mem[i]); return {op:m[1], a:+m[2], b:+m[3], d:+m[4]}; };
  async function decode(){
    busy = true;
    uu.classList.add('act');
    dec.innerHTML = '';
    await K.wait(250);
    opEl.textContent = OPS[cmd.op].s;
    dec.innerHTML = decoded(cmd);
    K.appear(dec);
    busy = false;
    if (g.alive()) setStep(2, '<b>Декодирование</b>: устройство управления перевело команду в сигналы, понятные процессору.');
  }
  async function compute(){
    if (busy || A == null || B == null || step !== 2) return;
    busy = true; goBtn.disabled = true;
    gears.classList.add('run');
    await K.wait(900);
    gears.classList.remove('run');
    R = OPS[cmd.op].f(A, B);
    slotR.textContent = String(R); slotR.classList.add('full'); K.pop(slotR, 1.25); K.burst(slotR, 10);
    busy = false;
    if (g.alive()) setStep(3, `<b>Выполнение</b>: АЛУ вычислило ${A} ${OPS[cmd.op].s} ${B} = ${R}. АЛУ выполняет арифметические и логические операции.`);
  }
  function write(i, ghost){
    if (busy || step !== 3 || i < 0) return false;
    select(null);
    if (i !== cmd.d){
      g.bad(i < 4 ? 'Не затирайте команды! ' + `Результат нужно записать в ячейку <b>${cmd.d}</b>.` : `Команда велела записать результат в ячейку <b>${cmd.d}</b>.`);
      K.shake(cells[i]); return false;
    }
    busy = true;
    K.fly(slotR, cells[i], g.root, {ghost, scale:.9}).then(async () => {
      fill(i, R); cells[i].classList.add('new'); K.pop(cells[i]); K.burst(cells[i], 8);
      setTimeout(() => cells[i].classList.remove('new'), 1400);
      [slotA, slotB].forEach(s => { s.textContent = s === slotA ? 'A' : 'B'; s.classList.remove('full'); });
      slotR.textContent = '?'; slotR.classList.remove('full'); opEl.textContent = '∘';
      rk.textContent = '—'; rk.classList.remove('full'); dec.innerHTML = '';
      A = B = R = null;
      pc++; pcEl.textContent = String(pc); K.pop(pcEl, 1.4);
      g.ok();
      const fact = `<b>Запись</b>: результат сохранён в ячейке ${i}. Счётчик команд увеличился на 1.`;
      busy = false;
      if (pc < 3) return setStep(0, fact);
      busy = true;
      g.say('✓ ' + fact, 'ok');
      await K.wait(1200);
      busy = false;
      if (!g.alive()) return;
      {
        [...steps.children].forEach(x => { x.className = 'ok'; });
        cells[3].classList.add('at'); K.pop(cells[3]);
        g.say('Счётчик команд дошёл до команды <b>СТОП</b> — программа выполнена!', 'ok');
        await K.wait(1300);
        if (g.alive()) g.finish({say:'Так работает процессор по принципу программного управления: команды выполняются одна за другой.'});
      }
    });
    return true;
  }
  g.start();
}});

/* ===================== 1-3 Пирамида памяти ===================== */
K.css('kg-mem-css', `
.kg-mem{--dv-b:#eef2f7;--dv-s:#334155;--dv-d:#1e293b;--dv-m:#b9c3d2;--dv-a:#0ea5e9;--dv-y:#f5b301}
[data-theme=dark] .kg-mem{--dv-b:#2a3243;--dv-s:#cbd5e1;--dv-d:#0b0f17;--dv-m:#5d6a82;--dv-a:#38bdf8;--dv-y:#facc15}
.kg-mem .pyr{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:stretch;max-width:560px;margin:0 auto 14px}
.kg-mem .side{display:flex;flex-direction:column;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:700;color:var(--mut);writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.04em}
.kg-mem .side.r{transform:none}
.kg-mem .side i{font-style:normal;font-size:16px}
.kg-mem .levels{display:flex;flex-direction:column;align-items:center;gap:4px}
.kg-mem .lv{height:52px;display:flex;align-items:center;justify-content:center;gap:6px;background:var(--bg2);border:0;color:var(--mut);font:inherit;font-size:13px;font-weight:700;transition:background .3s,filter .3s;position:relative;cursor:pointer}
.kg-mem .lv.over{filter:brightness(1.08);outline:none;background:color-mix(in srgb,var(--acc) 22%,var(--bg2))}
.kg-mem .lv.full{color:#fff;cursor:default}
.kg-mem .lv .n{opacity:.5;font-size:12px}
.kg-mem .lv .dv-ic{width:26px;height:26px;flex:none}
.kg-mem .lv span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kg-mem .shelf{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:64px}
.kg-mem .blk{display:flex;align-items:center;gap:8px;border:2px solid var(--line);background:var(--card);border-radius:14px;padding:6px 12px 6px 8px;font:inherit;font-weight:700;font-size:14px;color:var(--ink);cursor:grab;touch-action:none;transition:transform .15s,border-color .15s}
.kg-mem .blk .dv-ic{width:34px;height:34px}
.kg-mem .blk.sel{border-color:var(--ink);transform:translateY(-3px)}
.kg-mem .blk.gone{display:none}
.kg-mem .chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-width:560px;margin:0 auto;position:relative}
.kg-mem .ch{border:2px solid var(--line);background:var(--card);border-radius:14px;padding:8px 6px 10px;text-align:center;font:inherit;color:var(--ink);cursor:pointer;position:relative;transition:border-color .2s,transform .15s,opacity .6s,filter .6s}
.kg-mem .ch .dv-ic{width:44px;height:44px;margin:0 auto}
.kg-mem .ch b{display:block;font-size:13px;line-height:1.2;margin:4px 0 6px;min-height:31px;display:flex;align-items:center;justify-content:center}
.kg-mem .bits{display:flex;gap:3px;justify-content:center}
.kg-mem .bits i{width:9px;height:12px;border-radius:2px;background:#22c55e;box-shadow:0 0 6px #22c55e88}
.kg-mem .bits i.z{background:#15803d;opacity:.55;box-shadow:none}
.kg-mem .ch.mark{border-color:var(--bad);transform:translateY(-2px)}
.kg-mem .ch .tag{position:absolute;top:6px;right:6px;background:var(--bad);color:#fff;font-size:10.5px;font-weight:800;border-radius:999px;padding:1px 7px;display:none}
.kg-mem .ch.mark .tag{display:block}
.kg-mem .ch.dead .bits i{background:#64748b;box-shadow:none;opacity:.35}
.kg-mem .ch.kept{border-color:var(--ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 25%,transparent)}
.kg-mem .ch .res{display:inline-block;margin-top:8px;font-size:11px;font-weight:800;border-radius:999px;padding:1px 9px;white-space:nowrap;color:#fff;filter:none}
.kg-mem .ch.dead{filter:none;opacity:1}.kg-mem .ch.dead .dv-ic,.kg-mem .ch.dead b{filter:grayscale(1);opacity:.5}
.kg-mem .ch.mark.dead,.kg-mem .ch.mark.kept{transform:none}
.kg-mem .power{display:flex;justify-content:center;margin:16px 0 4px}
.kg-mem .pbtn{width:74px;height:74px;border-radius:50%;border:0;background:radial-gradient(circle at 35% 30%,#fb7185,#e11d48);color:#fff;font-size:34px;cursor:pointer;box-shadow:0 6px 0 #9f1239,0 10px 24px #e11d4855;transition:transform .1s,box-shadow .1s}
.kg-mem .pbtn:active{transform:translateY(4px);box-shadow:0 2px 0 #9f1239}
.kg-mem .pbtn:disabled{filter:grayscale(.8);cursor:default}
.kg-mem .night{position:absolute;inset:-8px;border-radius:18px;background:#020617;opacity:0;pointer-events:none;transition:opacity .5s}
.kg-mem .night.on{opacity:.45}
.kg-mem .hint{display:none;text-align:center;font-size:12px;font-weight:700;color:var(--mut);margin:-4px 0 8px}
@container (max-width:480px){.kg-mem .bits{gap:2px}.kg-mem .bits i{width:7px;height:10px}.kg-mem .ch{padding:8px 4px 10px}.kg-mem .ch b{hyphens:auto;-webkit-hyphens:auto;overflow-wrap:anywhere}.kg-mem .ch .tag{font-size:9.5px;padding:1px 5px;top:4px;right:4px}.kg-mem .pyr{grid-template-columns:1fr}.kg-mem .side{display:none}.kg-mem .hint{display:block}.kg-mem .lv .dv-ic{display:none}.kg-mem .lv{font-size:11.5px;height:44px}.kg-mem .lv .dv-ic{width:20px;height:20px}.kg-mem .chips{gap:8px}.kg-mem .ch b{font-size:11.5px}.kg-mem .blk{font-size:13px;padding:5px 10px 5px 6px}.kg-mem .blk .dv-ic{width:28px;height:28px}}
`);
const REG_SVG = '<svg class="dv-ic" viewBox="0 0 64 64" aria-hidden="true"><rect class="o" x="6" y="10" width="52" height="44" rx="6"/><rect class="a chip" x="12" y="17" width="40" height="8" rx="2"/><rect class="m chip" x="12" y="28" width="40" height="8" rx="2" style="animation-delay:.3s"/><rect class="m chip" x="12" y="39" width="40" height="8" rx="2" style="animation-delay:.6s"/></svg>';
const CACHE_SVG = '<svg class="dv-ic" viewBox="0 0 64 64" aria-hidden="true"><rect class="o" x="8" y="8" width="48" height="48" rx="6"/><rect class="d" x="15" y="15" width="34" height="34" rx="3"/><text x="32" y="38" text-anchor="middle" font-size="15" font-weight="800" font-family="Golos Text,Arial,sans-serif" style="fill:var(--dv-y)">L2</text><path class="s" d="M8 22 H2 M8 32 H2 M8 42 H2 M56 22 H62 M56 32 H62 M56 42 H62"/></svg>';
const ROM_SVG = '<svg class="dv-ic" viewBox="0 0 64 64" aria-hidden="true"><rect class="o" x="10" y="14" width="44" height="36" rx="4"/><path class="s" d="M16 14 V8 M24 14 V8 M32 14 V8 M40 14 V8 M48 14 V8 M16 50 V56 M24 50 V56 M32 50 V56 M40 50 V56 M48 50 V56"/><text x="32" y="37" text-anchor="middle" font-size="11" font-weight="800" font-family="Golos Text,Arial,sans-serif" style="fill:var(--dv-a)">ROM</text></svg>';
const CMOS_SVG = '<svg class="dv-ic" viewBox="0 0 64 64" aria-hidden="true"><circle class="o" cx="32" cy="32" r="22"/><circle class="m" cx="32" cy="32" r="16"/><text x="32" y="37" text-anchor="middle" font-size="13" font-weight="800" font-family="Golos Text,Arial,sans-serif" style="fill:var(--dv-d)">3V</text><path class="y blink" d="M44 8 L38 20 H44 L40 30" style="fill:none;stroke:var(--dv-y);stroke-width:2.6;stroke-linecap:round"/></svg>';
const VRAM_SVG = '<svg class="dv-ic" viewBox="0 0 64 64" aria-hidden="true"><rect class="o" x="4" y="14" width="56" height="32" rx="4"/><rect class="m chip" x="10" y="20" width="12" height="12" rx="1.5"/><rect class="m chip" x="26" y="20" width="12" height="12" rx="1.5" style="animation-delay:.3s"/><rect class="m chip" x="42" y="20" width="12" height="12" rx="1.5" style="animation-delay:.6s"/><rect class="y" x="16" y="46" width="32" height="5" rx="1"/><text x="32" y="42" text-anchor="middle" font-size="6.5" font-weight="800" font-family="Golos Text,Arial,sans-serif" style="fill:var(--dv-a)">VRAM</text></svg>';
const memPic = k => ({reg:REG_SVG, cache:CACHE_SVG, rom:ROM_SVG, cmos:CMOS_SVG, vram:VRAM_SVG})[k] || ENT.devicePic(k);
const LEVELS = [
  [{k:'reg', t:'Регистры', e:'Регистры — самые быстрые: они прямо внутри процессора, но их совсем мало.'}],
  [{k:'cache', t:'Кэш-память', e:'Кэш — сверхбыстрая память между процессором и ОЗУ.'}],
  [{k:'ram', t:'ОЗУ', e:'ОЗУ — рабочая память: здесь программы, которые выполняются прямо сейчас.'}],
  [{k:'ssd', t:'SSD', e:'SSD — внешняя память: медленнее ОЗУ, зато хранит намного больше.'}, {k:'hdd', t:'Жёсткий диск', e:'Жёсткий диск — большой объём, но он медленнее ОЗУ.'}],
  [{k:'flash', t:'Флешка', e:'Флешки и диски — переносная память: медленнее всех, зато всегда с собой.'}, {k:'dvd', t:'DVD-диск', e:'Оптические диски читаются лазером — это самый медленный уровень.'}, {k:'tape', t:'Магнитная лента', e:'Магнитная лента — для архивов: очень медленно, зато огромный объём.'}],
];
const LV_COL = ['#7c3aed', '#6366f1', '#0ea5e9', '#14b8a6', '#22c55e'];
const POWER = [
  {k:'ram', t:'ОЗУ', v:1, e:'ОЗУ энергозависимая: при выключении всё стирается.'},
  {k:'cache', t:'Кэш-память', v:1, e:'кэш тоже энергозависимый и очищается без питания.'},
  {k:'reg', t:'Регистры', v:1, e:'регистры — ячейки внутри процессора, без питания они очищаются.'},
  {k:'vram', t:'Видеопамять', v:1, e:'видеопамять хранит картинку для экрана и очищается без питания.'},
  {k:'rom', t:'ПЗУ (ROM)', v:0, e:'ПЗУ энергонезависимая: программы запуска (BIOS) сохраняются.'},
  {k:'cmos', t:'CMOS-память', v:0, e:'CMOS питается от батарейки и хранит дату, время и настройки BIOS.'},
  {k:'hdd', t:'Жёсткий диск', v:0, e:'жёсткий диск хранит данные на магнитных дисках без питания.'},
  {k:'ssd', t:'SSD', v:0, e:'SSD — флеш-память, данные сохраняются без питания.'},
  {k:'flash', t:'Флешка', v:0, e:'флешка хранит файлы и без питания.'},
  {k:'dvd', t:'DVD-диск', v:0, e:'на DVD данные записаны лазером и не стираются.'},
];
ENT.game('memory', {mount(el, ctx){
  let phase, sel, busy, slots, blocks, placed, chips;
  const g = K.game(el, ctx, {cls:'kg-mem', start:build,
    summary:g => `Ошибок: ${g.mistakes} · время ${K.fmt(g.elapsed())}`});

  function build(){
    phase = 1; sel = null; busy = false; placed = 0;
    const lv = LEVELS.map(opts => K.pick(opts));
    const pyr = h('div', {class:'pyr'});
    const levels = h('div', {class:'levels'});
    const W0 = 38, step = 62 / 5;
    slots = lv.map((x, i) => {
      const top = W0 + step * i, bot = W0 + step * (i + 1), ins = (bot - top) / 2 / bot * 100;
      const s = h('button', {class:'lv', type:'button', style:`width:${bot}%;padding:0 ${(ins * bot / 100 + 1.5).toFixed(2)}%;clip-path:polygon(${ins}% 0,${100 - ins}% 0,100% 100%,0 100%)`, 'aria-label':'Уровень ' + (i + 1)}, h('span', {class:'n'}, String(i + 1)));
      s._i = i; s._lv = x;
      s.addEventListener('click', () => { if (phase === 1 && sel) place(sel, s, null); });
      levels.append(s);
      return s;
    });
    pyr.append(h('div', {class:'side'}, h('i', {}, '⚡'), 'быстрее и дороже'), levels, h('div', {class:'side r'}, 'больше объём', h('i', {}, '📦')));
    g.stage.append(h('div', {class:'hint'}, '⚡ вверху быстрее и дороже · внизу больше объём 📦'));
    blocks = shuffle(lv.map((x, i) => ({...x, i}))).map(x => {
      const b = h('button', {class:'blk', type:'button', html:memPic(x.k) + `<span>${esc(x.t)}</span>`});
      b._x = x;
      K.drag(b, {root:g.root, can:() => phase === 1 && !busy, targets:() => slots.filter(s => !s.classList.contains('full')),
        drop:(t, ghost) => place(b, t, ghost), tap:() => { if (phase !== 1 || busy) return; select(sel === b ? null : b); if (sel) g.say(`Выбрано: <b>${esc(x.t)}</b>. Нажмите на уровень пирамиды.`); }});
      return b;
    });
    g.stage.append(pyr, h('div', {class:'shelf'}, blocks));
    g.say('Постройте пирамиду памяти: наверху самая быстрая память (ближе всего к процессору), внизу — самая медленная, но вместительная. Перетащите блоки или нажмите на блок, а потом на уровень.');
  }
  function select(b){ sel = b; blocks.forEach(x => x.classList.toggle('sel', x === b)); }
  function place(b, slot, ghost){
    if (busy || slot.classList.contains('full')) return false;
    g.clock(); select(null);
    const x = b._x;
    if (x.i !== slot._i){
      g.bad(`<b>${esc(x.t)}</b> — не ${slot._i + 1}-й уровень. Чем выше уровень, тем быстрее память и тем ближе она к процессору.`);
      K.shake(slot); return false;
    }
    busy = true;
    K.fly(b, slot, g.root, {ghost, scale:.7}).then(() => {
      b.classList.add('gone');
      slot.classList.add('full'); slot.style.background = LV_COL[slot._i];
      slot.innerHTML = memPic(x.k) + `<span>${esc(x.t)}</span>`;
      K.pop(slot, 1.06); K.burst(slot, 8);
      placed++; busy = false;
      g.say('✓ ' + x.e, 'ok');
      if (placed === 5) setTimeout(() => { if (g.alive()) pyramidDone(); }, 900);
    });
    return true;
  }
  async function pyramidDone(){
    for (const s of slots){ K.pop(s, 1.05); await K.wait(110); }
    g.say('Пирамида готова! Чем ближе память к процессору, тем она быстрее, дороже и меньше по объёму.', 'ok');
    g.stage.append(h('div', {class:'power'}, h('button', {class:'btn pri', type:'button', onclick:e => { e.currentTarget.parentNode.remove(); phase2(); }}, 'Дальше: выключаем компьютер ⏻')));
  }
  function phase2(){
    phase = 2;
    const vol = K.sample(POWER.filter(p => p.v), K.rint(2, 3)), keep = K.sample(POWER.filter(p => !p.v), 6 - vol.length);
    const box = h('div', {class:'chips'});
    chips = shuffle([...vol, ...keep]).map(p => {
      const bits = h('span', {class:'bits'}, [...Array(6)].map(() => h('i', {class:Math.random() < .5 ? 'z' : ''})));
      const c = h('button', {class:'ch', type:'button', 'aria-pressed':'false', html:memPic(p.k)}, h('b', {}, p.t), bits, h('span', {class:'tag'}, 'сотрётся'));
      c._p = p;
      c.addEventListener('click', () => { if (phase !== 2 || busy) return; g.clock(); const on = !c.classList.contains('mark'); c.classList.toggle('mark', on); c.setAttribute('aria-pressed', String(on)); K.pop(c, 1.05); });
      box.append(c);
      return c;
    });
    const night = h('div', {class:'night'}); box.append(night);
    const pbtn = h('button', {class:'pbtn', type:'button', 'aria-label':'Выключить компьютер', onclick:() => powerOff(pbtn, night)}, '⏻');
    g.stage.replaceChildren(h('div', {class:'kg-q'}, 'Какая память сотрётся, если выключить компьютер?'), box, h('div', {class:'power'}, pbtn));
    g.say('Отметьте память, в которой данные пропадут без питания (энергозависимую), и нажмите красную кнопку.');
  }
  async function powerOff(pbtn, night){
    if (busy) return;
    busy = true; pbtn.disabled = true; g.clock();
    night.classList.add('on');
    await K.wait(500);
    const wrong = [];
    for (const c of chips){
      const p = c._p, marked = c.classList.contains('mark');
      if (p.v){
        c.classList.add('dead'); K.burst(c.querySelector('.bits'), 10, ['#22c55e', '#86efac', '#64748b']);
      } else c.classList.add('kept');
      const ok = marked === !!p.v;
      c.append(h('span', {class:'res', style:`background:${ok ? 'var(--ok)' : 'var(--bad)'}`}, p.v ? 'стёрта' : 'цела'));
      if (!ok){ wrong.push(p); g.mistakes++; }
      await K.wait(260);
    }
    g.draw();
    await K.wait(400);
    night.classList.remove('on');
    if (!wrong.length) g.say('✓ Всё верно! Без питания стирается только энергозависимая память: ОЗУ, кэш, регистры, видеопамять.', 'ok');
    else g.say('✗ ' + wrong.map(p => `<b>${esc(p.t)}</b>: ${esc(p.e)}`).join('<br>'), 'bad');
    g.stage.append(h('div', {class:'power'}, h('button', {class:'btn pri', type:'button', onclick:() => g.finish()}, 'Итоги раунда →')));
  }
  g.start();
}});

/* ===================== 1-4 Конвейер программ ===================== */
K.css('kg-soft-css', `
.kg-soft .belt{position:relative;height:150px;border-radius:16px;background:linear-gradient(180deg,var(--bg2),color-mix(in srgb,var(--bg2) 70%,var(--line)));overflow:hidden;margin-bottom:14px}
.kg-soft .track{position:absolute;left:0;right:0;bottom:16px;height:20px;background:repeating-linear-gradient(90deg,#475569 0 16px,#334155 16px 32px);animation:ks-belt .6s linear infinite;animation-play-state:paused}
.kg-soft .belt.run .track{animation-play-state:running}
.kg-soft .rollers{position:absolute;left:0;right:0;bottom:6px;height:12px;background:radial-gradient(circle at 12px 6px,#94a3b8 0 5px,transparent 5.5px) 0 0/40px 12px repeat-x}
.kg-soft .pit{position:absolute;right:0;bottom:0;width:26px;height:46px;background:linear-gradient(90deg,transparent,#0f172a55);border-radius:0 0 16px 0}
.kg-soft .pit::after{content:'⚠';position:absolute;right:5px;top:-22px;font-size:16px}
.kg-soft .it{position:absolute;left:0;bottom:36px;width:96px;height:98px;border-radius:16px;background:var(--card);border:2px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:7px 4px 4px;gap:4px;box-shadow:0 4px 10px #0f172a1a;cursor:pointer;will-change:transform;font:inherit;color:var(--ink)}
.kg-soft .it .lg{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:17px;letter-spacing:-.02em;flex:none}
.kg-soft .it b{font-size:11.5px;line-height:1.15;text-align:center;overflow-wrap:anywhere}
.kg-soft .it.act{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 30%,transparent),0 6px 14px #0f172a26}
.kg-soft .it.act::after{content:'▼';position:absolute;top:-17px;left:50%;transform:translateX(-50%);color:var(--acc);font-size:13px;animation:ks-bob .8s ease-in-out infinite}
.kg-soft .bins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.kg-soft .bin{border:2px solid var(--line);border-radius:16px;background:var(--card);padding:12px 6px 10px;text-align:center;cursor:pointer;font:inherit;color:var(--ink);position:relative;transition:border-color .2s,transform .1s}
.kg-soft .bin:active{transform:scale(.97)}
.kg-soft .bin .i{font-size:30px;line-height:1;display:block}
.kg-soft .bin b{display:block;font-size:14.5px;margin-top:6px}
.kg-soft .bin small{display:block;color:var(--mut);font-size:12px;line-height:1.25;margin-top:2px}
.kg-soft .bin kbd{position:absolute;top:6px;left:8px;font-size:11px;color:var(--mut);border:1px solid var(--line);border-radius:5px;padding:0 5px}
.kg-soft .bin.hint{border-color:var(--ok);background:var(--okbg)}
.kg-soft .start{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--card) 55%,transparent);z-index:2}
@container (max-width:520px){.kg-soft .it{width:80px;height:90px}.kg-soft .it .lg{width:38px;height:38px;font-size:15px}.kg-soft .it b{font-size:10.5px}.kg-soft .bin b{font-size:12.5px;overflow-wrap:anywhere;hyphens:auto}.kg-soft .bin small{font-size:10.5px}.kg-soft .bin kbd{display:none}.kg-soft .bin .i{font-size:26px}}
@keyframes ks-belt{to{background-position:32px 0}}
@keyframes ks-bob{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-4px)}}
`);
const SOFT_CATS = [
  {n:'Системное', i:'⚙️', hint:'управляет компьютером', what:'системное ПО'},
  {n:'Прикладное', i:'🧩', hint:'решает задачи пользователя', what:'прикладное ПО'},
  {n:'Инструментальное', i:'🛠️', hint:'создаёт новые программы', what:'инструментальное ПО'},
];
const SOFT = [
  ['Windows', 'Win', '#0ea5e9', 0, 'операционная система.'], ['Linux', 'Lx', '#f59e0b', 0, 'операционная система.'], ['macOS', 'Mac', '#64748b', 0, 'операционная система компьютеров Apple.'],
  ['Android', 'And', '#22c55e', 0, 'операционная система смартфонов.'], ['iOS', 'iOS', '#334155', 0, 'операционная система iPhone.'],
  ['Драйвер принтера', 'Дрв', '#475569', 0, 'позволяет операционной системе управлять принтером.'], ['Антивирус', 'АВ', '#ef4444', 0, 'служебная программа: защищает компьютер.'],
  ['Архиватор WinRAR', 'RAR', '#7c3aed', 0, 'служебная программа: сжимает файлы в архив.'], ['Дефрагментатор диска', 'Дфр', '#0891b2', 0, 'утилита для обслуживания диска.'],
  ['Microsoft Word', 'W', '#2563eb', 1, 'текстовый процессор.'], ['Excel', 'X', '#16a34a', 1, 'электронные таблицы.'], ['PowerPoint', 'P', '#ea580c', 1, 'программа для презентаций.'],
  ['Paint', 'Pt', '#db2777', 1, 'графический редактор.'], ['Photoshop', 'Ps', '#1d4ed8', 1, 'графический редактор.'], ['Браузер', 'Web', '#0284c7', 1, 'программа для просмотра веб-страниц.'],
  ['Калькулятор', '±', '#475569', 1, 'прикладная программа общего назначения.'], ['Access', 'A', '#b91c1c', 1, 'СУБД — программа для работы с базами данных.'],
  ['Бухгалтерская программа', '₸', '#ca8a04', 1, 'программа специального назначения.'], ['Электронный словарь', 'Сл', '#9333ea', 1, 'программа специального назначения.'],
  ['Компьютерная игра', '🎮', '#e11d48', 1, 'игры — тоже прикладные программы.'], ['Блокнот', 'Txt', '#0f766e', 1, 'простой текстовый редактор.'],
  ['Python IDLE', 'Py', '#3776ab', 2, 'среда, в которой пишут программы на Python.'], ['PyCharm', 'PC', '#16a34a', 2, 'среда разработки программ на Python.'],
  ['Delphi', 'D', '#b91c1c', 2, 'система программирования.'], ['C++ Builder', 'C++', '#7c3aed', 2, 'система программирования.'],
  ['Visual Basic', 'VB', '#6d28d9', 2, 'система программирования (не прикладная программа!).'], ['Visual C++', 'VC', '#4338ca', 2, 'система программирования.'],
  ['Компилятор', '010', '#0f172a', 2, 'переводит текст программы в машинный код.'],
].map(([t, l, c, k, e]) => ({t, l, c, k, e}));
ENT.game('soft', {mount(el, ctx){
  const N = 15;
  let belt, bins, items, deck, spawned, handled, speed, nextAt, streak, running, W, IW;
  const g = K.game(el, ctx, {cls:'kg-soft', total:N, doneLabel:'Разложено', lives:3,
    hud:['round', 'done', 'lives', () => streak >= 3 ? `<span>Серия <b>${streak}</b> 🔥</span>` : ''],
    start:build, stars:g => g.lives >= 3 ? 3 : g.lives === 2 ? 2 : 1,
    summary:g => `Верно: ${g.score} из ${N} · ошибок: ${g.mistakes}`});

  function build(){
    items = []; spawned = 0; handled = 0; streak = 0; running = false;
    deck = shuffle([0, 1, 2].flatMap(k => K.sample(SOFT.filter(x => x.k === k), 5)));
    belt = h('div', {class:'belt'}, h('div', {class:'track'}), h('div', {class:'rollers'}), h('div', {class:'pit'}));
    const startBtn = h('div', {class:'start'}, h('button', {class:'btn pri', type:'button', onclick:() => { startBtn.remove(); g.root.scrollIntoView({block:'start', behavior:'smooth'}); go(); }}, '▶ Запустить конвейер'));
    belt.append(startBtn);
    bins = SOFT_CATS.map((c, i) => {
      const b = h('button', {class:'bin', type:'button'}, h('kbd', {}, String(i + 1)), h('span', {class:'i'}, c.i), h('b', {}, c.n), h('small', {}, c.hint));
      b.addEventListener('click', () => send(i));
      return b;
    });
    g.stage.append(belt, h('div', {class:'bins'}, bins));
    g.say('Программы поедут по конвейеру. Отправляйте в ящик ту, что ближе к краю (над ней стрелка ▼). Можно нажать на любую программу, чтобы выбрать её. Клавиши 1, 2, 3 тоже работают.');
  }
  function go(){
    W = belt.clientWidth; IW = W < 520 ? 80 : 96;
    speed = W / 7.5; nextAt = performance.now() + 300; running = true;
    belt.classList.add('run'); g.clock();
    const track = belt.querySelector('.track');
    const loopStop = g.loop((dt, now) => {
      if (!running) return false;
      if (spawned < N && now >= nextAt){
        const last = items.filter(x => x.st === 'belt').reduce((m, x) => Math.min(m, x.x), Infinity);
        if (last > IW * .25) spawn(); else nextAt = now + 120;
      }
      for (const it of items) if (it.st === 'belt'){
        it.x += speed * dt / 1000;
        it.el.style.transform = `translateX(${it.x}px)`;
        if (it.x > W - IW * .45) fall(it);
      }
      track.style.animationDuration = (32 / speed) + 's';
      mark();
    });
    void loopStop;
  }
  function spawn(){
    const d = deck[spawned++];
    const el = h('button', {class:'it', type:'button', 'aria-label':d.t}, h('span', {class:'lg', style:`background:${d.c}`}, d.l), h('b', {}, d.t));
    const it = {d, el, x:-IW, st:'belt'};
    el.style.transform = `translateX(${it.x}px)`;
    el.addEventListener('click', () => { if (it.st === 'belt'){ chosen = it; mark(); g.say(`Выбрано: <b>${esc(d.t)}</b>. Нажмите на нужный ящик.`); } });
    belt.append(el); items.push(it);
    const k = Math.min(1, spawned / N);
    nextAt = performance.now() + 2500 - 900 * k;
  }
  let chosen = null;
  const front = () => {
    if (chosen && chosen.st === 'belt') return chosen;
    chosen = null;
    let best = null;
    for (const it of items) if (it.st === 'belt' && (!best || it.x > best.x)) best = it;
    return best;
  };
  function mark(){ const f = front(); for (const it of items) it.el.classList.toggle('act', it === f); }
  function fall(it){
    it.st = 'gone';
    if (chosen === it) chosen = null;
    K.anim(it.el, [{transform:`translateX(${it.x}px)`}, {transform:`translateX(${it.x + 40}px) translateY(60px) rotate(50deg)`, opacity:0}], {duration:600, easing:'ease-in', fill:'forwards'}).then(() => it.el.remove());
    streak = 0;
    g.bad(`Не успели! <b>${esc(it.d.t)}</b> — ${SOFT_CATS[it.d.k].what}: ${esc(it.d.e)}`);
    handled++; check();
  }
  function send(i){
    if (!running) return;
    const it = front();
    if (!it){ g.say('Подождите: программа ещё не приехала.'); return; }
    it.st = 'fly'; if (chosen === it) chosen = null;
    const bin = bins[i], ok = it.d.k === i;
    K.fly(it.el, bin, g.root, {scale:.35, duration:420});
    it.el.style.visibility = 'hidden'; setTimeout(() => it.el.remove(), 450);
    if (ok){
      streak++;
      g.ok(`<b>${esc(it.d.t)}</b> — ${SOFT_CATS[i].what}: ${esc(it.d.e)}`);
      setTimeout(() => { K.pop(bin, 1.08); K.burst(bin, 10); K.float(bin, streak >= 3 ? `+1 🔥${streak}` : '+1'); }, 380);
      speed *= 1.03;
    } else {
      streak = 0;
      g.bad(`<b>${esc(it.d.t)}</b> — это ${SOFT_CATS[it.d.k].what}: ${esc(it.d.e)}`);
      setTimeout(() => { K.shake(bin); const r = bins[it.d.k]; r.classList.add('hint'); setTimeout(() => r.classList.remove('hint'), 900); }, 380);
    }
    handled++; check();
  }
  function check(){
    if (g.lives <= 0 || handled >= N){
      running = false;
      belt.classList.remove('run');
      for (const it of items) if (it.st === 'belt'){ it.st = 'gone'; K.anim(it.el, [{opacity:1}, {opacity:0}], 300).then(() => it.el.remove()); }
      const lost = g.lives <= 0;
      setTimeout(() => { if (g.alive()) g.finish(lost ? {stars:1, title:'Конвейер остановлен', say:'Жизни закончились. Запомните: ОС, драйверы и утилиты — системное ПО; Word, Excel, игры — прикладное; Python IDLE, Delphi — инструментальное.'} : {say:'Все программы разложены!'}); }, 900);
    }
  }
  document.addEventListener('keydown', function key(e){
    if (!g.alive()){ document.removeEventListener('keydown', key); return; }
    if (['1', '2', '3'].includes(e.key) && running && !e.target.closest('input,textarea')) send(+e.key - 1);
  });
  g.start();
}});

/* ===================== 1-5 Файловый лабиринт ===================== */
K.css('kg-files-css', `
.kg-files .card{border:1.5px solid var(--line);border-radius:16px;background:var(--card);padding:12px;margin-bottom:12px}
.kg-files .tree{position:relative;font-size:14px;padding:4px 0}
.kg-files .row{position:relative;display:flex;align-items:center;min-height:32px;padding-left:calc(var(--d) * 20px + 4px)}
.kg-files .row::before{content:'';position:absolute;left:calc(var(--d) * 20px - 11px);top:-4px;height:20px;width:10px;border-left:1.5px solid var(--line);border-bottom:1.5px solid var(--line);border-bottom-left-radius:4px}
.kg-files .row[style*="--d:0"]::before{display:none}
.kg-files .nm{display:inline-flex;align-items:center;gap:7px;border:1.5px solid transparent;background:none;border-radius:9px;padding:3px 8px 3px 5px;font:inherit;color:var(--ink);cursor:pointer;transition:background .25s,border-color .25s,box-shadow .25s;white-space:nowrap}
.kg-files .nm:hover{background:var(--bg2)}
.kg-files .nm svg{width:22px;height:22px;flex:none}
.kg-files .file .nm{cursor:default}
.kg-files .nm.lit{background:color-mix(in srgb,var(--acc) 16%,transparent);border-color:color-mix(in srgb,var(--acc) 55%,transparent)}
.kg-files .nm.goal{background:#fef3c7;border-color:#f59e0b;animation:kf-pulse 1.2s ease-in-out infinite;color:#111}
.kg-files .nm.ok{background:var(--okbg);border-color:var(--ok)}
.kg-files .nm.bad{background:var(--badbg);border-color:var(--bad)}
.kg-files .ava{position:absolute;left:0;top:0;width:28px;height:28px;display:grid;place-items:center;font-size:20px;transition:transform .45s cubic-bezier(.4,1.3,.6,1);z-index:2;pointer-events:none;filter:drop-shadow(0 2px 3px #0003)}
.kg-files .addr{display:flex;align-items:center;gap:0;border:2px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--bg2);font-family:"JetBrains Mono",monospace;font-size:14.5px;min-height:46px;flex-wrap:wrap;margin:4px 0 12px;word-break:break-all}
.kg-files .addr .lbl{font-family:"Golos Text",sans-serif;font-size:12px;color:var(--mut);font-weight:700;margin-right:10px}
.kg-files .addr i{margin:0 1px}
.kg-files .addr i{font-style:normal;color:var(--acc);font-weight:800}
.kg-files .addr span.p{animation:kf-in .3s cubic-bezier(.3,1.5,.6,1)}
.kg-files .addr .cur{width:2px;height:20px;background:var(--ink);animation:kf-blink 1s steps(1) infinite}
.kg-files .chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.kg-files .chip{border:2px solid var(--line);background:var(--card);border-radius:10px;padding:7px 12px;font:inherit;font-weight:700;font-size:14px;color:var(--ink);cursor:pointer;transition:transform .15s,border-color .15s}
.kg-files .chip:hover{border-color:var(--acc)}
.kg-files .chip.used{opacity:.3;pointer-events:none}
.kg-files .task{font-weight:700;text-align:center;margin:2px 0 10px;line-height:1.4}
.kg-files .task code{font-size:.95em}
.kg-files .mask{text-align:center;font-size:15px;margin:0 0 10px}
.kg-files .mask code{font-size:22px;font-weight:800;padding:3px 12px;border-radius:10px;background:var(--code);color:#fde68a;letter-spacing:.04em}
.kg-files .sieve{position:relative;padding:4px 0 0}
.kg-files .tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;position:relative;z-index:1}
.kg-files .tile{border:2px solid var(--line);background:var(--card);border-radius:12px;padding:8px 4px;font:inherit;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;transition:border-color .15s,transform .15s}
.kg-files .tile svg{width:30px;height:30px}
.kg-files .tile span{font-family:"JetBrains Mono",monospace;font-size:12.5px;font-weight:700;overflow-wrap:anywhere;text-align:center}
.kg-files .tile.mark{border-color:var(--acc);transform:translateY(-3px);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 22%,transparent)}
.kg-files .tile.ok{border-color:var(--ok);background:var(--okbg)}
.kg-files .tile.bad{border-color:var(--bad);background:var(--badbg)}
.kg-files .mesh{height:18px;margin:10px 0 0;border-radius:6px;background:repeating-linear-gradient(90deg,#94a3b8 0 2px,transparent 2px 12px),repeating-linear-gradient(0deg,#94a3b8 0 2px,transparent 2px 6px);opacity:.7}
.kg-files .basket{min-height:58px;border:2px dashed var(--line);border-top:0;border-radius:0 0 16px 16px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:8px;color:var(--mut);font-size:12.5px}
.kg-files .basket .tile{pointer-events:none;padding:4px 6px;flex-direction:row}
.kg-files .basket .tile svg{width:18px;height:18px}
.kg-files .go{display:flex;justify-content:center;margin-top:10px}
@container (max-width:520px){.kg-files .tiles{grid-template-columns:repeat(3,minmax(0,1fr))}.kg-files .row{padding-left:calc(var(--d) * 15px + 2px)}.kg-files .row::before{left:calc(var(--d) * 15px - 9px);width:7px}.kg-files .tree{font-size:13px}.kg-files .nm svg{width:19px;height:19px}.kg-files .addr{font-size:13px}}
@keyframes kf-pulse{0%,100%{box-shadow:0 0 0 0 #f59e0b66}50%{box-shadow:0 0 0 6px #f59e0b00}}
@keyframes kf-in{from{transform:translateY(-10px) scale(.7);opacity:0}}
@keyframes kf-blink{50%{opacity:0}}
`);
const FOLDER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6.5 Q2 4.5 4 4.5 H9 L11 6.5 H20 Q22 6.5 22 8.5 V18 Q22 20 20 20 H4 Q2 20 2 18 Z" fill="#fbbf24"/><path d="M2 9 H22 V18 Q22 20 20 20 H4 Q2 20 2 18 Z" fill="#f59e0b"/></svg>';
const DRIVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="2.5" fill="#64748b"/><rect x="4" y="9" width="16" height="5" rx="1" fill="#cbd5e1"/><circle cx="18" cy="15.8" r="1" fill="#22c55e"/></svg>';
const EXT_COL = {txt:'#64748b', doc:'#2563eb', docx:'#2563eb', rtf:'#2563eb', pdf:'#dc2626', pptx:'#ea580c', xlsx:'#16a34a', py:'#3776ab', mp3:'#9333ea', wav:'#9333ea', jpg:'#059669', jpeg:'#059669', png:'#059669', bmp:'#059669', gif:'#059669', exe:'#334155', zip:'#a16207', rar:'#a16207', mp4:'#db2777', avi:'#db2777', html:'#e11d48', tat:'#64748b', text:'#64748b', tst:'#64748b'};
const fileIcon = name => {
  const ext = (name.split('.').pop() || '').toLowerCase(), c = EXT_COL[ext] || '#64748b';
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2 H14 L19 7 V21 Q19 22 18 22 H5 Q4 22 4 21 V3 Q4 2 5 2 Z" fill="#fff" stroke="${c}" stroke-width="1.6"/><path d="M14 2 V7 H19" fill="none" stroke="${c}" stroke-width="1.6"/><rect x="5.5" y="13" width="12" height="6" rx="1.5" fill="${c}"/><text x="11.5" y="17.6" text-anchor="middle" font-size="4.6" font-weight="800" fill="#fff" font-family="Arial,sans-serif">${esc(ext.slice(0, 4).toUpperCase())}</text></svg>`;
};
/* деревья: [имя, [дети]] или 'файл.расш' */
const TREES = [
  ['C:', [['Школа', [['Информатика', [['Python', ['test.py', 'game.py']], ['Презентации', ['urok.pptx']]]], ['Математика', ['algebra.docx']]]], ['Фото', ['cat.jpg']], ['Музыка', ['song.mp3']]]],
  ['D:', [['Учёба', [['10 класс', [['Физика', ['lab1.docx']], ['Химия', ['table.xlsx']]]], ['11 класс', [['Информатика', ['ent.pdf']], ['Литература', ['essay.doc']]]]]], ['Проекты', ['site.html']]]],
  ['C:', [['Users', [['Asel', [['Документы', ['cv.docx']], ['Загрузки', ['setup.exe']]]], ['Timur', [['Игры', ['chess.exe']], ['Видео', ['film.mp4']]]]]], ['Windows', ['notepad.exe']]]],
  ['E:', [['Архив', [['2023', [['Отчёты', ['report.pdf']], ['Фото', ['beach.png']]]], ['2024', [['Музыка', ['track.wav']], ['Проекты', ['robot.py']]]]]], ['Резерв', ['backup.zip']]]],
];
function buildTree(t){
  const nodes = [];
  const walk = (x, d, parent) => {
    if (typeof x === 'string'){ const n = {name:x, file:true, d, parent}; nodes.push(n); return n; }
    const n = {name:x[0], file:false, d, parent, kids:[]}; nodes.push(n);
    for (const k of x[1]) n.kids.push(walk(k, d + 1, n));
    return n;
  };
  walk(t, 0, null);
  return nodes;
}
const pathOf = n => { const a = []; for (let x = n; x; x = x.parent) a.unshift(x.name); return a; };
const fullPath = n => { const a = pathOf(n); return a[0] + '\\' + a.slice(1).join('\\'); };
const maskRe = m => new RegExp('^' + m.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
const MASKS = ['*.txt', '?a*.t?t', '*.mp?', 'd*.doc?', '???.*', '*1.*', '*a?.p*', 'f*.*', '*.??', '?o*.*', 'c*t.*', '*_?.py'];
const MNAMES = ['card.txt', 'baobab.tat', 'a.txt', 'data.text', 'notes.txt', 'data.txt', 'cat.tst', 'song.mp3', 'film.mp4', 'track.wav', 'song.mp', 'draft.doc', 'draft.docx', 'diary.docx', 'dog.doc', 'map.jpg', 'cat.png', 'top.gif', 'task1.py', 'task12.py', 'page1.html', 'ab1.txt', 'map.pdf', 'tea.pptx', 'data.py', 'fish.exe', 'film.avi', 'f.c', 'go.js', 'cv.md', 'robot.py', 'hello.py', 'docs.zip', 'chat.txt', 'cart.png', 'comet.gif', 'ex_1.py', 'ex_12.py', 'x_a.py'];
ENT.game('files', {mount(el, ctx){
  const N = 6;
  let busy;
  const g = K.game(el, ctx, {cls:'kg-files', total:N, doneLabel:'Заданий', start:build});
  function build(){
    busy = false;
    const order = ['path', 'nav', 'mask', 'path', 'nav', 'mask'];
    const trees = shuffle(TREES);
    let k = 0;
    const next = () => {
      if (!g.alive()) return;
      if (k >= N) return g.finish({say:'Полный путь: диск, все папки по порядку и имя файла через «\\». В масках * — любое количество символов, ? — ровно один символ.'});
      const type = order[k], tree = trees[k % trees.length]; k++;
      g.stage.replaceChildren();
      if (type === 'path') pathTask(tree, next);
      else if (type === 'nav') navTask(tree, next);
      else maskTask(next);
    };
    next();
  }
  function treeView(nodes, opt = {}){
    const box = h('div', {class:'tree'});
    for (const n of nodes){
      if (opt.noFiles && n.file) continue;
      const icon = n.d === 0 ? DRIVE : n.file ? fileIcon(n.name) : FOLDER;
      const label = n.d === 0 ? n.name + '\\' : n.name;
      const b = h('button', {class:'nm', type:'button', html:icon}, label);
      n.btn = b;
      const row = h('div', {class:'row' + (n.file ? ' file' : ''), style:`--d:${n.d}`}, b);
      n.row = row;
      if (opt.onPick && !n.file) b.addEventListener('click', () => opt.onPick(n));
      box.append(row);
    }
    return box;
  }
  /* ---- 1. собрать полный путь ---- */
  function pathTask(tree, done){
    const nodes = buildTree(tree);
    const target = K.pick(nodes.filter(n => n.file && n.d >= 3));
    const parts = pathOf(target);
    const view = treeView(nodes);
    target.btn.classList.add('goal');
    const addr = h('div', {class:'addr'}, h('span', {class:'lbl'}, 'Путь:'), h('span', {class:'cur'}));
    const folderNames = nodes.filter(n => !n.file && !parts.includes(n.name)).map(n => n.name);
    const extra = K.sample(folderNames, Math.min(3, folderNames.length));
    const chips = shuffle([...parts, ...extra]).map(t => h('button', {class:'chip', type:'button'}, t === parts[0] ? t : t));
    let step = 0, errs = 0;
    const cur = addr.querySelector('.cur');
    chips.forEach(c => c.addEventListener('click', () => {
      if (busy) return; g.clock();
      const want = parts[step];
      if (c.textContent !== want){
        errs++; K.shake(c);
        const hint = step === 0 ? 'Полный путь начинается с имени диска.' : step === parts.length - 1 ? 'Осталось только имя файла.' : `Следующая папка — та, что лежит внутри «${esc(parts[step - 1])}» и ведёт к файлу.`;
        g.bad(`Не то. ${hint}`);
        return;
      }
      c.classList.add('used');
      const sp = h('span', {class:'p'}, c.textContent);
      if (step > 0) cur.before(h('i', {}, '\\'));
      cur.before(sp);
      const node = nodes.filter(n => n.name === want && pathOf(n).slice(0, step + 1).join('/') === parts.slice(0, step + 1).join('/'))[0];
      if (node) node.btn.classList.add('lit');
      step++;
      if (step === parts.length){
        busy = true; cur.remove();
        target.btn.classList.remove('goal'); target.btn.classList.add('ok'); K.pop(target.btn, 1.2); K.burst(target.btn, 10);
        g.ok(`Полный путь: <code>${esc(fullPath(target))}</code>`);
        setTimeout(() => { busy = false; done(); }, 1700);
      }
    }));
    g.stage.append(h('div', {class:'task'}, 'Соберите полный путь к файлу, который мигает в дереве.'), h('div', {class:'card'}, view), addr, h('div', {class:'chips'}, chips));
    g.say('Нажимайте на кусочки пути по порядку: сначала диск, потом папки сверху вниз, в конце имя файла. Знак «\\» появится сам.');
  }
  /* ---- 2. где окажется пользователь ---- */
  function navTask(tree, done){
    const nodes = buildTree(tree).filter(n => !n.file);
    let start, moves, end;
    for (;;){
      start = K.pick(nodes.filter(n => n.d >= 2));
      moves = []; let at = start;
      const cnt = K.rint(2, 3);
      for (let i = 0; i < cnt; i++){
        const canUp = at.parent, downs = at.kids ? at.kids.filter(x => !x.file) : [];
        const up = canUp && (!downs.length || Math.random() < .55 || (i === 0));
        if (up){ moves.push({t:'up', to:at.parent}); at = at.parent; }
        else if (downs.length){ const d = K.pick(downs); moves.push({t:'down', to:d}); at = d; }
      }
      end = at;
      if (end !== start && moves.length >= 2) break;
    }
    const words = moves.map((m, i) => m.t === 'up' ? (i ? 'потом поднялся на уровень вверх' : 'поднялся на уровень вверх') : (i ? `потом открыл папку «${esc(m.to.name)}»` : `открыл папку «${esc(m.to.name)}»`));
    const view = treeView(nodes, {noFiles:true, onPick:n => pick(n)});
    const ava = h('div', {class:'ava'}, '🧑‍💻');
    view.append(ava);
    const place = n => {
      const r = n.row, b = n.btn;
      ava.style.transform = `translate(${r.offsetLeft + b.offsetLeft + b.offsetWidth + 4}px, ${r.offsetTop + (r.offsetHeight - 28) / 2}px)`;
    };
    start.btn.classList.add('lit');
    g.stage.append(h('div', {class:'task', html:`Пользователь был в папке <code>${esc(fullPath(start))}</code>. Он ${words.join(', ')}. Где он теперь? Нажмите на папку.`}), h('div', {class:'card'}, view));
    requestAnimationFrame(() => place(start));
    g.say('Подсказка: «вверх» — это в папку, внутри которой лежит текущая.');
    let answered = false;
    async function pick(n){
      if (answered || busy) return;
      answered = true; busy = true; g.clock();
      for (const m of moves){ await K.wait(150); place(m.to); await K.wait(480); }
      const ok = n === end;
      start.btn.classList.remove('lit');
      end.btn.classList.add('ok');
      if (ok){ K.pop(end.btn, 1.15); K.burst(end.btn, 10); g.ok(`Верно: <code>${esc(fullPath(end))}</code>`); }
      else { n.btn.classList.add('bad'); g.bad(`Посмотрите, куда пришёл человечек: <code>${esc(fullPath(end))}</code>`); }
      setTimeout(() => { busy = false; done(); }, ok ? 1500 : 2600);
    }
  }
  /* ---- 3. сито масок ---- */
  function maskTask(done){
    let mask, names;
    for (;;){
      mask = K.pick(MASKS); const re = maskRe(mask);
      names = K.sample(MNAMES, 8);
      const m = names.filter(x => re.test(x)).length;
      if (m >= 2 && m <= 4) break;
    }
    const re = maskRe(mask);
    const tiles = names.map(n => {
      const t = h('button', {class:'tile', type:'button', 'aria-pressed':'false', html:fileIcon(n)}, h('span', {}, n));
      t._n = n;
      t.addEventListener('click', () => { if (busy) return; g.clock(); const on = !t.classList.contains('mark'); t.classList.toggle('mark', on); t.setAttribute('aria-pressed', String(on)); });
      return t;
    });
    const basket = h('div', {class:'basket'}, 'сюда упадут подходящие файлы');
    const btn = h('button', {class:'btn pri', type:'button'}, 'Просеять ↓');
    g.stage.append(h('div', {class:'mask'}, 'Маска: ', h('code', {}, mask)), h('div', {class:'task'}, 'Отметьте все файлы, которые подходят под маску.'),
      h('div', {class:'sieve'}, h('div', {class:'tiles'}, tiles), h('div', {class:'mesh'}), basket), h('div', {class:'go'}, btn));
    g.say('<code>*</code> — любое количество любых символов (даже ноль), <code>?</code> — ровно один любой символ.');
    btn.addEventListener('click', async () => {
      if (busy) return; busy = true; btn.disabled = true; g.clock();
      let wrong = 0;
      basket.textContent = '';
      for (const t of tiles){
        const fits = re.test(t._n), marked = t.classList.contains('mark');
        t.classList.remove('mark');
        if (fits !== marked) wrong++;
        t.classList.add(fits === marked ? 'ok' : 'bad');
        if (fits){
          await K.fly(t, basket, g.root, {scale:.6, arc:-10, duration:450});
          basket.append(h('div', {class:'tile ok', html:fileIcon(t._n)}, h('span', {}, t._n)));
          t.style.visibility = 'hidden';
        } else { K.shake(t); await K.wait(120); }
      }
      const fit = names.filter(x => re.test(x));
      if (!wrong){ g.ok(`Под маску <code>${esc(mask)}</code> подходят: ${fit.map(esc).join(', ')}.`); K.burst(basket, 12); }
      else { g.mistakes += wrong - 1; g.bad(`Ошибок в этом сите: ${wrong}. Под маску <code>${esc(mask)}</code> подходят только: ${fit.map(esc).join(', ')}.`); }
      setTimeout(() => { busy = false; done(); }, wrong ? 3200 : 1800);
    });
  }
  g.start();
}});

/* ===================== 1-6 Машина времени ===================== */
K.css('kg-hist-css', `
.kg-hist{--dv-b:#eef2f7;--dv-s:#334155;--dv-d:#1e293b;--dv-m:#b9c3d2;--dv-a:#0ea5e9;--dv-y:#f5b301}
[data-theme=dark] .kg-hist{--dv-b:#2a3243;--dv-s:#cbd5e1;--dv-d:#0b0f17;--dv-m:#5d6a82;--dv-a:#38bdf8;--dv-y:#facc15}
.kg-hist .scene{position:relative;border-radius:18px;padding:14px 16px;display:grid;grid-template-columns:96px 1fr;gap:14px;align-items:center;color:#fff;min-height:128px;transition:background .8s;overflow:hidden}
.kg-hist .scene::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 85% 20%,#ffffff2a,transparent 55%);pointer-events:none}
.kg-hist .pic{width:96px;height:96px;border-radius:18px;background:#ffffff26;display:grid;place-items:center;font-size:54px;line-height:1}
.kg-hist .pic svg{width:76px;height:76px}
.kg-hist .cap b{display:block;font-size:17px;line-height:1.25}
.kg-hist .cap span{display:block;font-size:13.5px;opacity:.9;margin-top:4px;line-height:1.35}
.kg-hist .odo{display:flex;gap:4px;margin-bottom:8px}
.kg-hist .dg{width:26px;height:38px;border-radius:7px;background:#0b1220;overflow:hidden;position:relative;box-shadow:inset 0 2px 6px #000a}
.kg-hist .dg i{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;font-style:normal;font-family:"JetBrains Mono",monospace;font-weight:800;font-size:24px;color:#fde68a;text-align:center;transition:transform 1.1s cubic-bezier(.3,.1,.2,1)}
.kg-hist .dg i span{height:38px;line-height:38px}
.kg-hist .line{position:relative;height:66px;margin:14px 10px 4px}
.kg-hist .bar{position:absolute;left:0;right:0;top:30px;height:10px;border-radius:5px;display:flex;overflow:hidden}
.kg-hist .bar span{height:100%}
.kg-hist .tick{position:absolute;top:44px;transform:translateX(-50%);font-size:11px;color:var(--mut);font-weight:700}
.kg-hist .tick::before{content:'';position:absolute;left:50%;top:-6px;width:1.5px;height:5px;background:var(--mut)}
.kg-hist .ship{position:absolute;top:0;width:40px;height:30px;transform:translateX(-50%);transition:left 1.1s cubic-bezier(.45,0,.2,1)}
.kg-hist .ship svg{width:40px;height:30px;overflow:visible}
.kg-hist .ship.go svg{animation:kh-wob .25s ease-in-out infinite alternate}
.kg-hist .hq{font-weight:700;font-size:17px;text-align:center;margin:10px 0 12px;line-height:1.4}
.kg-hist .portals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kg-hist .portal{border:2px solid var(--line);background:var(--card);border-radius:14px;padding:12px 10px;font:inherit;font-weight:700;font-size:15px;color:var(--ink);cursor:pointer;display:flex;align-items:center;gap:10px;text-align:left;transition:border-color .15s,transform .15s}
.kg-hist .portal:hover{border-color:var(--acc)}
.kg-hist .portal .o{width:30px;height:30px;border-radius:50%;flex:none;background:conic-gradient(from 0deg,#a78bfa,#38bdf8,#22c55e,#facc15,#a78bfa);animation:kh-spin 3s linear infinite;box-shadow:0 0 0 3px var(--card) inset}
.kg-hist .portal.ok{border-color:var(--ok);background:var(--okbg)}
.kg-hist .portal.bad{border-color:var(--bad);background:var(--badbg)}
.kg-hist .portal:disabled{cursor:default}
.kg-hist .next{display:flex;justify-content:center;margin-top:12px}
@container (max-width:520px){.kg-hist .scene{grid-template-columns:72px 1fr;gap:10px;padding:12px}.kg-hist .pic{width:72px;height:72px;font-size:40px}.kg-hist .pic svg{width:58px;height:58px}.kg-hist .cap b{font-size:15px}.kg-hist .cap span{font-size:12.5px}.kg-hist .portal{font-size:13.5px;padding:10px 8px;gap:8px}.kg-hist .portal .o{width:22px;height:22px}.kg-hist .dg{width:22px;height:32px}.kg-hist .dg i{font-size:20px}.kg-hist .dg i span{height:32px;line-height:32px}.kg-hist .tick{font-size:10px}}
@container (max-width:430px){.kg-hist .portals{grid-template-columns:1fr;gap:8px}.kg-hist .tick.minor{display:none}}
@keyframes kh-spin{to{transform:rotate(360deg)}}
@keyframes kh-wob{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-3px) rotate(3deg)}}
`);
const SHIP = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M4 18 Q4 8 16 8 H26 Q36 8 36 18 Z" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.6"/><rect x="2" y="17" width="36" height="6" rx="3" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.6"/><circle cx="20" cy="14" r="4" fill="#bae6fd" stroke="#4c1d95" stroke-width="1.4"/><circle cx="9" cy="26" r="2.4" fill="#facc15"/><circle cx="20" cy="27" r="2.4" fill="#22c55e"/><circle cx="31" cy="26" r="2.4" fill="#f472b6"/></svg>';
const GPIC = {
  lamp:'<svg class="dv-ic" viewBox="0 0 64 64"><path class="o" d="M22 40 V18 Q22 6 32 6 Q42 6 42 18 V40 Z" style="fill:#e0f2fe"/><path class="as pulse" d="M27 34 V22 L32 28 L37 22 V34" style="stroke:#f59e0b"/><circle class="y pulse" cx="32" cy="27" r="9" opacity=".25"/><rect class="o" x="19" y="40" width="26" height="9" rx="2"/><path class="s" d="M25 49 V58 M32 49 V58 M39 49 V58"/></svg>',
  trans:'<svg class="dv-ic" viewBox="0 0 64 64"><path class="o" d="M18 34 V20 Q18 8 32 8 Q46 8 46 20 V34 Z" style="fill:#1e293b"/><rect x="18" y="30" width="28" height="5" fill="#475569"/><path class="s" d="M24 35 V58 M32 35 V58 M40 35 V58" style="stroke-width:3"/><path class="as flow" d="M24 46 H40"/><text x="32" y="25" text-anchor="middle" font-size="7" font-weight="800" fill="#94a3b8" font-family="Arial">BC547</text></svg>',
  ic:'<svg class="dv-ic" viewBox="0 0 64 64"><path class="s" d="M14 16 H6 M14 26 H6 M14 36 H6 M14 46 H6 M50 16 H58 M50 26 H58 M50 36 H58 M50 46 H58" style="stroke-width:3"/><rect class="o" x="14" y="8" width="36" height="48" rx="3" style="fill:#1e293b"/><circle cx="32" cy="11" r="3" fill="#475569"/><rect class="a chip" x="20" y="20" width="24" height="24" rx="2" opacity=".85"/></svg>',
  ai:'<svg class="dv-ic" viewBox="0 0 64 64"><path class="as" d="M12 18 L32 12 M12 18 L32 32 M12 32 L32 12 M12 32 L32 52 M12 46 L32 32 M12 46 L32 52 M32 12 L52 32 M32 32 L52 32 M32 52 L52 32" style="stroke:#a78bfa;opacity:.7"/><circle class="a pulse" cx="12" cy="18" r="5"/><circle class="a pulse" cx="12" cy="32" r="5" style="animation-delay:.3s"/><circle class="a pulse" cx="12" cy="46" r="5" style="animation-delay:.6s"/><circle class="y pulse" cx="32" cy="12" r="5" style="animation-delay:.2s"/><circle class="y pulse" cx="32" cy="32" r="5" style="animation-delay:.5s"/><circle class="y pulse" cx="32" cy="52" r="5" style="animation-delay:.8s"/><circle class="g pulse" cx="52" cy="32" r="6" style="animation-delay:.4s"/></svg>',
};
const HEV = [
  {y:1642, who:'Блез Паскаль', wq:'Кто создал механическую суммирующую машину «Паскалина»?', what:'создал механическую суммирующую машину «Паскалина»', ic:'🧮'},
  {y:1673, who:'Готфрид Лейбниц', wq:'Кто создал арифмометр, который умел умножать и делить?', what:'создал арифмометр, который умел умножать и делить', ic:'🔢'},
  {y:1834, who:'Чарльз Бэббидж', wq:'Кто придумал аналитическую машину — прообраз компьютера?', what:'придумал аналитическую машину — прообраз компьютера', ic:'⚙️'},
  {y:1843, who:'Ада Лавлейс', wq:'Кто написал первую программу и считается первым программистом?', what:'написала первую программу для машины Бэббиджа', ic:'📜'},
  {y:1854, who:'Джордж Буль', wq:'Кто создал алгебру логики?', what:'создал алгебру логики (булеву алгебру)', ic:'🔣'},
  {y:1936, who:'Алан Тьюринг', wq:'Кто описал абстрактную вычислительную машину?', what:'описал абстрактную вычислительную машину', ic:'📼'},
  {y:1945, who:'Джон фон Нейман', wq:'Кто сформулировал принципы построения ЭВМ?', what:'сформулировал принципы построения ЭВМ', ic:'📐'},
  {y:1946, who:'ENIAC', what:'одна из первых электронных ЭВМ на лампах', ic:'💡', thing:true},
  {y:1970, who:'Никлаус Вирт', wq:'Кто создал язык программирования Pascal?', what:'создал язык программирования Pascal', ic:'📘'},
  {y:1971, who:'Intel 4004', what:'первый микропроцессор', ic:'🔲', thing:true},
  {y:1975, who:'Билл Гейтс и Пол Аллен', wq:'Кто основал компанию Microsoft?', what:'основали компанию Microsoft', ic:'🪟'},
  {y:1976, who:'Стив Джобс и Стив Возняк', wq:'Кто основал компанию Apple?', what:'основали компанию Apple', ic:'🍎'},
  {y:1981, who:'IBM PC', what:'персональный компьютер, с него началась массовая компьютерная эра', ic:'🖥️', thing:true},
  {y:1989, who:'Тим Бернерс-Ли', wq:'Кто создал World Wide Web, HTML и HTTP?', what:'создал World Wide Web, HTML и HTTP', ic:'🌐'},
  {y:1991, who:'Гвидо ван Россум', wq:'Кто создал язык программирования Python?', what:'создал язык программирования Python', ic:'🐍'},
];
const HGEN = [
  {n:'I', y:1950, yrs:'1940–1950-е', base:'электронные лампы', pic:'lamp'},
  {n:'II', y:1960, yrs:'1950–1960-е', base:'транзисторы', pic:'trans'},
  {n:'III', y:1968, yrs:'1960–1970-е', base:'интегральные схемы', pic:'ic'},
  {n:'IV', y:1980, yrs:'с 1970-х', base:'большие интегральные схемы и микропроцессоры', pic:'cpu'},
  {n:'V', y:2020, yrs:'наше время', base:'искусственный интеллект и параллельные вычисления', pic:'ai'},
];
const ERA = y => y < 1900 ? ['#92400e', '#b45309'] : y < 1957 ? ['#7c2d12', '#c2410c'] : y < 1965 ? ['#1e3a8a', '#2563eb'] : y < 1975 ? ['#065f46', '#059669'] : y < 2000 ? ['#4c1d95', '#7c3aed'] : ['#831843', '#db2777'];
const YX = y => y <= 1900 ? (y - 1600) / 300 * 25 : 25 + (Math.min(y, 2030) - 1900) / 130 * 75;
ENT.game('history', {mount(el, ctx){
  const N = 8;
  let scene, pic, cap, odo, ship, qEl, portals, nextBox, cur, busy;
  const g = K.game(el, ctx, {cls:'kg-hist', total:N, doneLabel:'Вопросов', start:build});

  function build(){
    cur = 2024; busy = false;
    pic = h('div', {class:'pic'}, '⏳');
    cap = h('div', {class:'cap'}, h('b', {}, 'Машина времени готова'), h('span', {}, 'Выберите портал — и машина перенесёт вас в это время.'));
    odo = h('div', {class:'odo', 'aria-label':'Год'}, [0, 1, 2, 3].map(() => h('div', {class:'dg'}, h('i', {}, [...'0123456789'].map(d => h('span', {}, d))))));
    scene = h('div', {class:'scene'}, pic, h('div', {}, odo, cap));
    const line = h('div', {class:'line'});
    const bar = h('div', {class:'bar'});
    [[1600, 1900, '#b45309'], [1900, 1957, '#c2410c'], [1957, 1965, '#2563eb'], [1965, 1975, '#059669'], [1975, 2000, '#7c3aed'], [2000, 2030, '#db2777']]
      .forEach(([a, b, c]) => bar.append(h('span', {style:`width:${YX(b) - YX(a)}%;background:${c}`})));
    line.append(bar);
    [1600, 1700, 1800, 1900, 1950, 2000].forEach(y => line.append(h('span', {class:'tick' + (y === 1700 || y === 1800 ? ' minor' : ''), style:`left:${YX(y)}%`}, String(y))));
    ship = h('div', {class:'ship', html:SHIP});
    line.append(ship);
    qEl = h('div', {class:'hq'});
    portals = h('div', {class:'portals'});
    nextBox = h('div', {class:'next'});
    g.stage.append(scene, line, qEl, portals, nextBox);
    setYear(cur, true);
    paint(2024);
    const whoEv = K.sample(HEV.filter(e => !e.thing), 3), yearEv = K.sample(HEV.filter(e => !whoEv.includes(e)), 3);
    const qs = shuffle([...yearEv.map(e => ({t:'year', e})), ...whoEv.map(e => ({t:'who', e})), ...K.sample(HGEN, 2).map(e => ({t:'gen', e}))]);
    let k = 0;
    const next = () => { if (!g.alive()) return; if (k >= N) return g.finish({say:'Поколения ЭВМ: лампы → транзисторы → интегральные схемы → БИС и микропроцессоры → искусственный интеллект.'}); ask(qs[k++], next); };
    next();
  }
  function setYear(y, instant){
    const d = String(y).padStart(4, '0');
    [...odo.children].forEach((c, i) => {
      const col = c.firstChild;
      col.style.transition = instant ? 'none' : '';
      col.style.transitionDuration = instant ? '0s' : (0.7 + i * 0.15) + 's';
      col.style.transform = `translateY(-${+d[i] * 10}%)`;
    });
    ship.style.left = YX(y) + '%';
  }
  function paint(y, ev){
    const [a, b] = ERA(y);
    scene.style.background = `linear-gradient(135deg, ${a}, ${b})`;
    if (ev){
      pic.innerHTML = ev.pic ? (ev.pic === 'cpu' ? ENT.devicePic('cpu') : GPIC[ev.pic]) : esc(ev.ic);
      cap.replaceChildren(h('b', {}, ev.title), h('span', {}, ev.text));
      K.pop(pic, 1.1);
    }
  }
  const evOf = x => x.base ? {pic:x.pic, title:`${x.n} поколение ЭВМ (${x.yrs})`, text:`Элементная база: ${x.base}.`} : {ic:x.ic, title:`${x.y} год · ${x.who}`, text:x.what[0].toUpperCase() + x.what.slice(1) + '.'};
  async function travel(x){
    ship.classList.add('go');
    setYear(x.y);
    await K.wait(1150);
    ship.classList.remove('go');
    cur = x.y;
    paint(x.y, evOf(x));
  }
  function ask(q, done){
    let opts, right, text;
    if (q.t === 'year'){
      const e = q.e;
      const others = K.sample(HEV.filter(x => Math.abs(x.y - e.y) >= 3 && x.y !== e.y), 3);
      opts = shuffle([e, ...others]); right = e;
      text = e.thing ? `Когда появился ${e.who} — ${e.what}?` : `Когда ${e.who} ${e.what}?`;
      opts = opts.map(x => ({x, label:String(x.y)}));
    } else if (q.t === 'who'){
      const e = q.e;
      const others = K.sample(HEV.filter(x => x !== e && !x.thing), 3);
      right = e; text = e.wq;
      opts = shuffle([e, ...others]).map(x => ({x, label:x.who}));
    } else {
      const ge = q.e;
      right = ge;
      if (Math.random() < .5){ text = `Какая элементная база у ${ge.n} поколения ЭВМ (${ge.yrs})?`; opts = shuffle([ge, ...K.sample(HGEN.filter(x => x !== ge), 3)]).map(x => ({x, label:x.base[0].toUpperCase() + x.base.slice(1)})); }
      else { text = `${ge.base[0].toUpperCase() + ge.base.slice(1)} — элементная база какого поколения ЭВМ?`; opts = shuffle([ge, ...K.sample(HGEN.filter(x => x !== ge), 3)]).map(x => ({x, label:x.n + ' поколение'})); }
    }
    qEl.textContent = text;
    nextBox.replaceChildren();
    const btns = opts.map(o => {
      const b = h('button', {class:'portal', type:'button'}, h('span', {class:'o'}), h('span', {}, o.label));
      b.addEventListener('click', () => choose(o, b));
      return b;
    });
    portals.replaceChildren(...btns);
    btns.forEach((b, i) => K.appear(b, i * 60));
    g.say('Нажмите на портал — машина времени отправится туда.');
    async function choose(o, b){
      if (busy) return; busy = true; g.clock();
      btns.forEach(x => { x.disabled = true; });
      const ok = o.x === right;
      b.classList.add(ok ? 'ok' : 'bad');
      g.say('Летим…');
      await travel(o.x);
      if (!g.alive()) return;
      if (ok){
        K.burst(pic, 14); g.ok('Прибыли точно по адресу!');
        await K.wait(1700);
        busy = false; done();
      } else {
        g.bad(`Не туда: здесь ${o.x.base ? esc(o.x.n) + ' поколение — ' + esc(o.x.base) : esc(o.x.who) + ', ' + o.x.y + ' год'}. Возвращаемся к нужному времени…`);
        await K.wait(1900);
        if (!g.alive()) return;
        btns.find(x => opts[btns.indexOf(x)].x === right).classList.add('ok');
        await travel(right);
        g.say(`Правильный ответ: <b>${esc(opts.find(o2 => o2.x === right).label)}</b>.`, 'bad');
        nextBox.replaceChildren(h('button', {class:'btn pri', type:'button', onclick:() => { busy = false; done(); }}, 'Дальше →'));
      }
    }
  }
  g.start();
}});

})();
