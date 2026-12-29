import { SHORTCUTS, SECTIONS, SOURCES, search, makeRound, matches, canCapture, describe, isModifier, keyLabel, spoken } from './core.js';
const $ = (id) => document.getElementById(id);
const el = (t, text, cls) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, fn, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b; };
const keycaps = (s) => { const d = el('div', null, 'keys'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', spoken(s)); d.append(...s.keys.map((k) => el('kbd', keyLabel(k)))); return d; };

$('section').append(new Option('All sections', 'all'), ...Object.entries(SECTIONS).map(([id, s]) => new Option(s.name, id)));

function list() {
  const hits = search($('q').value, $('section').value);
  $('count').textContent = hits.length ? `${hits.length} shortcut${hits.length === 1 ? '' : 's'}` : 'Nothing matches. Try one word, such as copy, dock or window.';
  $('list').replaceChildren(...Object.entries(SECTIONS).flatMap(([id, sec]) => {
    const mine = hits.filter((s) => s.section === id); if (!mine.length) return [];
    const g = el('div', null, 'group'), src = SOURCES[sec.source], p = el('p', sec.note ? sec.note + ' ' : '', 'src'), a = el('a', src.title), ul = el('ul');
    a.href = src.url; p.append('Source: ', a);
    ul.append(...mine.map((s) => { const li = el('li'); li.append(el('span', s.action), keycaps(s)); return li; }));
    g.append(el('h2', sec.name), p, ul); return [g];
  }));
}

let round = [], at = 0, right = 0, missed = [], tries = 0;
function start(items) { round = items ?? makeRound($('section').value); at = 0; right = 0; missed = []; ask(); }
function ask(focus = true) {
  tries = 0;
  if (at >= round.length) return finish();
  const s = round[at], live = canCapture(s), pad = el('div', null, 'pad'), say = el('p', '', 'say'), acts = el('div', null, 'acts');
  say.setAttribute('role', 'status');
  const h = el('h2', s.action, 'ask');
  const next = () => { at++; ask(); };
  const settle = (ok, text) => {
    pad.replaceChildren(keycaps(s)); pad.classList.add('still'); pad.removeAttribute('tabindex'); pad.onkeydown = null; pad.onclick = null;
    if (ok) right++; else missed.push(s);
    say.textContent = text; const b = button(at + 1 < round.length ? 'Next' : 'See result', next, 'main'); acts.replaceChildren(b); b.focus();
  };
  const reveal = () => {
    if (live) return settle(false, `The answer is ${spoken(s)}.`);
    pad.replaceChildren(keycaps(s)); pad.classList.add('still'); say.textContent = `The answer is ${spoken(s)}. Did you know it?`;
    const yes = button('I knew it', () => { right++; next(); }, 'main'); acts.replaceChildren(yes, button('I missed it', () => { missed.push(s); next(); })); yes.focus();
  };
  if (live) {
    pad.tabIndex = 0; pad.setAttribute('role', 'application'); pad.setAttribute('aria-label', `Press the shortcut for: ${s.action}`);
    const idle = () => { pad.textContent = document.activeElement === pad ? 'Press the shortcut now' : 'Tap here, then press the shortcut'; };
    pad.onfocus = pad.onblur = () => { if (pad.onkeydown) idle(); }; pad.onclick = () => pad.focus();
    pad.onkeydown = (e) => {
      if (e.key === 'Tab' || e.key === 'Escape' || e.repeat) return;
      const control = $('ctrl').checked;
      if (isModifier(e)) { pad.textContent = describe(e, control) || e.key; return; }
      e.preventDefault();
      if (matches(s, e, control)) return settle(tries === 0, tries ? 'Correct, but not on the first try. It goes on your list to repeat.' : 'Correct.');
      tries++; pad.textContent = describe(e, control);
      const other = SHORTCUTS.find((x) => matches(x, e, control));
      say.textContent = `Not that one.${other ? ` That one means: ${other.action.toLowerCase()}.` : ''} Try again or show the answer.`;
    };
    pad.onkeyup = (e) => { if (isModifier(e) && !tries && pad.onkeydown) idle(); };
    idle();
  } else { pad.classList.add('still'); pad.textContent = 'A web page can\'t detect this one. Think of the keys, then show the answer.'; }
  const show = button('Show answer', reveal, live ? '' : 'main'); acts.append(show);
  $('card').replaceChildren(el('p', `${at + 1} of ${round.length} · ${SECTIONS[s.section].name}`, 'step'), h, pad, say, acts);
  if (focus) (live ? pad : show).focus({ preventScroll: true });
}
function finish() {
  const again = missed, h = el('h2', `${right} of ${round.length} right`, 'ask'), out = [h];
  h.tabIndex = -1;
  if (again.length) { const ul = el('ul', null, 'miss'); ul.append(...again.map((s) => { const li = el('li'); li.append(el('span', s.action), keycaps(s)); return li; })); out.push(el('p', 'Worth repeating:', 'step'), ul); }
  const acts = el('div', null, 'acts'); if (again.length) acts.append(button('Repeat these', () => start([...again]), 'main')); acts.append(button('New round', () => start(), again.length ? '' : 'main')); out.push(acts);
  $('card').replaceChildren(...out); h.focus();
}
function mode(practice, focus = true) {
  $('mfind').setAttribute('aria-pressed', !practice); $('mpractice').setAttribute('aria-pressed', practice);
  $('find').hidden = $('qbox').hidden = practice; $('practice').hidden = !practice; document.querySelector('.tools').classList.toggle('one', practice);
  if (practice) { round = makeRound($('section').value); at = right = 0; missed = []; ask(focus); }
}
$('mfind').onclick = () => mode(false); $('mpractice').onclick = () => mode(true);
$('q').oninput = list; $('section').onchange = () => { list(); if (!$('practice').hidden) { round = makeRound($('section').value); at = right = 0; missed = []; ask(false); } };
list();
