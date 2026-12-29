// Shortcut data and key matching. No DOM access.
export const SOURCES = {
  main: { title: 'Learn iPad keyboard shortcuts', url: 'https://support.apple.com/102393' },
  fka: { title: 'Control iPad with an external keyboard', url: 'https://support.apple.com/en-cn/guide/ipad/ipad5f765d6f/ipados' },
  pages: { title: 'Keyboard shortcuts for Pages on iPad', url: 'https://support.apple.com/guide/pages-ipad/tan3b1ff7f35/ipados' },
};
export const SECTIONS = {
  editing: { name: 'Editing text', source: 'main' },
  system: { name: 'Getting around', source: 'main' },
  windows: { name: 'Windows', source: 'main' },
  fka: { name: 'Full Keyboard Access', source: 'fka', note: 'Turn on Full Keyboard Access first: Settings, Accessibility, Keyboards & Typing.' },
  pages: { name: 'Pages app', source: 'pages' },
};
const d = (section, rows) => rows.map(([keys, action]) => ({ id: `${section}:${keys}`, section, keys: keys.split(' '), action }));
export const SHORTCUTS = [
  ...d('editing', [
    ['Command A', 'Select everything'], ['Command X', 'Cut the selection'], ['Command C', 'Copy the selection'], ['Command V', 'Paste'],
    ['Command Z', 'Undo'], ['Shift Command Z', 'Redo'], ['Command B', 'Bold'], ['Command I', 'Italic'], ['Command U', 'Underline'],
    ['Command K', 'Add a web link'], ['Globe E', 'Show the emoji keyboard'], ['Globe D', 'Start dictation'],
  ]),
  ...d('system', [
    ['Globe H', 'Go to the Home Screen'], ['Globe A', 'Show or hide the Dock'], ['Shift Globe A', 'Show or hide App Library'],
    ['Globe C', 'Open Control Center'], ['Globe N', 'Show the Lock Screen'], ['Globe M', 'Show the menu bar'], ['Command Space', 'Show or hide Spotlight search'],
    ['Shift Command 3', 'Take a screenshot'], ['Shift Command 4', 'Take a screenshot and open it in Markup'],
  ]),
  ...d('windows', [
    ['Command Tab', 'Switch to the next most recently used app'], ['Command W', 'Close the window'], ['Command M', 'Minimize the window'], ['Globe F', 'Enter or leave full screen'],
    ['Control Globe Arrow', 'Tile the window to the half of the screen the arrow points to'],
    ['Control Shift Globe Arrow', 'Put the current and last used windows side by side in two halves'],
  ]),
  ...d('fka', [
    ['Tab H', 'Show the Full Keyboard Access commands'], ['Tab', 'Move forward'], ['Shift Tab', 'Move backward'], ['Space', 'Activate the selected item'],
    ['Fn H', 'Go to the Home Screen'], ['Fn ↑', 'Open the App Switcher'], ['Fn C', 'Open Control Center'], ['Fn N', 'Open Notification Center'],
  ]),
  ...d('pages', [
    ['Command N', 'Create a document'], ['Command O', 'Open the document manager'], ['Option Shift Command V', 'Paste and match the style around it'],
    ['Command F', 'Open Find'], ['Command G', 'Find the next match'], ['Shift Command G', 'Find the previous match'],
    ['Shift Command >', 'Zoom in'], ['Shift Command <', 'Zoom out'], ['Command R', 'Show or hide the ruler'], ['Shift Command W', 'Show or hide the word count'],
    ['Command J', 'Jump to the selection'], ['Shift Command K', 'Add a comment'], ['Command Return', 'Insert a page break'], ['Option Command B', 'Add a bookmark'],
    ['Command +', 'Make text larger'], ['Command -', 'Make text smaller'], ['Control Command +', 'Superscript'], ['Control Command -', 'Subscript'],
    ['Command [', 'Decrease the indent'], ['Command ]', 'Increase the indent'], ['Option Command C', 'Copy the paragraph or object style'], ['Option Command V', 'Paste the paragraph or object style'],
  ]),
];

const SYMBOL = { Command: '⌘', Option: '⌥', Control: '⌃', Shift: '⇧', Globe: 'Globe', Fn: 'Fn' };
export const keyLabel = (k) => SYMBOL[k] && SYMBOL[k] !== k ? `${SYMBOL[k]} ${k}` : k;
export const spoken = (s) => s.keys.map((k) => ({ '↑': 'Up Arrow', '+': 'Plus', '-': 'Minus', '>': 'Right angle bracket', '<': 'Left angle bracket', '[': 'Left bracket', ']': 'Right bracket' })[k] ?? k).join(' + ');

const MODS = ['Command', 'Option', 'Control', 'Shift'];
// The system or the browser takes these before a web page sees them, or they are needed to move around this page.
const TAKEN = new Set(['Command Space', 'Command Tab', 'Command W', 'Shift Command W', 'Command M', 'Command N', 'Shift Command 3', 'Shift Command 4', 'Tab', 'Shift Tab', 'Tab H', 'Space']);
export const canCapture = (s) => !s.keys.includes('Globe') && !s.keys.includes('Fn') && !TAKEN.has(s.keys.join(' '));

const CODES = { Period: '>', Comma: '<', Equal: '+', NumpadAdd: '+', Minus: '-', NumpadSubtract: '-', BracketLeft: '[', BracketRight: ']', Enter: 'Return', NumpadEnter: 'Return', Space: 'Space', Tab: 'Tab' };
export const isModifier = (e) => ['Meta', 'Control', 'Alt', 'Shift', 'OS', 'CapsLock', 'Fn', 'AltGraph'].includes(e.key);

/** Names an event's main key might mean. The typed character wins; the physical position is a fallback for Option combinations. */
function mainKeys(e) {
  const key = e.key ?? '', out = [];
  if (/^[a-z]$/i.test(key)) return [key.toUpperCase()];
  if (key === 'Enter') return ['Return'];
  if (/^[+<>[\]]$|^-$/.test(key)) out.push(key);
  if (key === '=' ) out.push('+'); if (key === '_') out.push('-'); if (key === '.') out.push('>'); if (key === ',') out.push('<');
  if (/^[0-9]$/.test(key)) out.push(key);
  if (!out.length) { const c = e.code ?? ''; const m = /^(?:Key|Digit)(.)$/.exec(c); if (m) out.push(m[1]); else if (CODES[c]) out.push(CODES[c]); }
  if (!out.length && key) out.push(key === ' ' ? 'Space' : key);
  return out;
}
function pressedMods(e, controlAsCommand) {
  const m = new Set();
  if (e.metaKey) m.add('Command'); if (e.altKey) m.add('Option'); if (e.shiftKey) m.add('Shift');
  if (e.ctrlKey) m.add(controlAsCommand && !e.metaKey ? 'Command' : 'Control');
  return m;
}
export function matches(s, e, controlAsCommand = false) {
  if (!canCapture(s) || isModifier(e)) return false;
  const want = new Set(s.keys.filter((k) => MODS.includes(k))), main = s.keys.at(-1), have = pressedMods(e, controlAsCommand);
  if (main === '+') have.delete('Shift'); // + needs Shift on many layouts
  return want.size === have.size && [...want].every((k) => have.has(k)) && mainKeys(e).includes(main);
}
export function describe(e, controlAsCommand = false) {
  const have = pressedMods(e, controlAsCommand);
  return [...['Control', 'Option', 'Shift', 'Command'].filter((k) => have.has(k)), ...(isModifier(e) ? [] : [mainKeys(e)[0] ?? ''])].filter(Boolean).join(' + ');
}

export function search(query, section = 'all') {
  const alias = { cmd: 'command', opt: 'option', alt: 'option', ctrl: 'control', '⌘': 'command', '⌥': 'option', '⌃': 'control', '⇧': 'shift', fullscreen: 'full screen', enter: 'return' };
  const words = String(query).slice(0, 200).toLowerCase().split(/[\s+]+/).filter(Boolean).map((w) => alias[w] ?? w);
  return SHORTCUTS.filter((s) => {
    if (section !== 'all' && s.section !== section) return false;
    const hay = `${s.action} ${s.keys.join(' ')} ${spoken(s)} ${SECTIONS[s.section].name}`.toLowerCase(), keys = s.keys.map((k) => k.toLowerCase());
    return words.every((w) => (w.length === 1 ? keys.includes(w) : hay.includes(w)));
  });
}
export function makeRound(section, size = 10, random = Math.random) {
  const pool = SHORTCUTS.filter((s) => section === 'all' || s.section === section);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, size);
}
