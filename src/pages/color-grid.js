import { $, el, toast } from '../dom.js';
import { hexToRgb, readableTextColor, rgbToCss, rgbToHex } from '../lib/color.js';
import { checkDemoLogin } from '../lib/demo-login.js';
import { averageColor, generateGrid } from '../lib/grid.js';
import { mulberry32 } from '../lib/random.js';

const gridEl = $('#color-grid');
let grid = [];
let cols = 16;
let selected = null;

const clampInput = (input, min, max) => {
  const value = Math.min(max, Math.max(min, Number.parseInt(input.value, 10) || min));
  input.value = String(value);
  return value;
};

function paintButton(button, color) {
  button.style.backgroundColor = rgbToCss(color);
  button.style.color = readableTextColor(color);
  button.setAttribute('aria-label', `Cell ${button.dataset.index}, ${rgbToCss(color)}`);
}

function draw() {
  const rows = clampInput($('#rows'), 1, 50);
  cols = clampInput($('#cols'), 1, 50);
  const seedText = $('#seed').value.trim();
  const rng = seedText === '' ? Math.random : mulberry32(Number(seedText));
  grid = generateGrid(rows, cols, rng);

  gridEl.style.setProperty('--cols', String(cols));
  gridEl.replaceChildren(
    ...grid.flat().map((cell) => {
      const button = el(
        'button',
        { type: 'button', tabindex: -1, 'aria-pressed': 'false', dataset: { index: cell.index } },
        cell.index,
      );
      paintButton(button, cell.color);
      return button;
    }),
  );
  select(1, false);
  updateAverage();
}

function cellAt(index) {
  return grid.flat()[index - 1];
}

function select(index, focus = true) {
  const buttons = gridEl.children;
  const button = buttons[index - 1];
  if (!button) return;
  for (const b of buttons) {
    b.tabIndex = -1;
    b.setAttribute('aria-pressed', 'false');
  }
  button.tabIndex = 0;
  button.setAttribute('aria-pressed', 'true');
  if (focus) button.focus();
  selected = cellAt(index);
  showSelected();
}

function showSelected() {
  if (!selected) return;
  const { color, index } = selected;
  const swatch = $('#swatch');
  swatch.style.backgroundColor = rgbToCss(color);
  swatch.style.color = readableTextColor(color);
  $('#swatch-number').textContent = String(index);
  $('#sel-index').textContent = String(index);
  $('#sel-rgb').textContent = `${color.r}, ${color.g}, ${color.b}`;
  $('#sel-hex').textContent = rgbToHex(color);
  $('#bar-r').value = color.r;
  $('#bar-g').value = color.g;
  $('#bar-b').value = color.b;
  $('#picker').value = rgbToHex(color);
}

function updateAverage() {
  const avg = averageColor(grid);
  $('#average').textContent = avg ? `${rgbToHex(avg)} (${rgbToCss(avg)})` : '—';
}

gridEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-index]');
  if (button) select(Number(button.dataset.index));
});

gridEl.addEventListener('keydown', (event) => {
  if (!selected) return;
  const total = grid.flat().length;
  const moves = {
    ArrowRight: 1,
    ArrowLeft: -1,
    ArrowDown: cols,
    ArrowUp: -cols,
    Home: 1 - selected.index,
    End: total - selected.index,
  };
  if (!(event.key in moves)) return;
  event.preventDefault();
  const next = selected.index + moves[event.key];
  if (next >= 1 && next <= total) select(next);
});

$('#picker').addEventListener('input', (event) => {
  const color = hexToRgb(event.target.value);
  if (!selected || !color) return;
  selected.color = color;
  paintButton(gridEl.children[selected.index - 1], color);
  showSelected();
  updateAverage();
});

$('#grid-form').addEventListener('submit', (event) => {
  event.preventDefault();
  draw();
});

$('#toggle-grid').addEventListener('click', (event) => {
  const wrap = $('#grid-wrap');
  const hidden = wrap.classList.toggle('is-hidden');
  event.currentTarget.textContent = hidden ? 'Show grid' : 'Hide grid';
  event.currentTarget.setAttribute('aria-expanded', String(!hidden));
});

// Demo login (client-side only, see src/lib/demo-login.js)
const dialog = $('#login-dialog');
const loginForm = $('#login-form');

$('#open-login').addEventListener('click', () => {
  loginForm.reset();
  $('#login-error').textContent = '';
  dialog.showModal();
});
$('#cancel-login').addEventListener('click', () => dialog.close());

loginForm.addEventListener('submit', (event) => {
  const { username, password } = Object.fromEntries(new FormData(loginForm));
  const result = checkDemoLogin(username, password);
  if (!result.ok) {
    event.preventDefault();
    $('#login-error').textContent = result.error;
    return;
  }
  toast('Signed in to the demo. (Nothing was actually authenticated.)', 'success');
});

draw();
