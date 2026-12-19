import { $, el } from '../dom.js';
import { randomRgb, readableTextColor, rgbToCss, rgbToHex } from '../lib/color.js';
import { charFrequency, countOccurrences, countWords, generateWords } from '../lib/text.js';

const textArea = $('#text');
const wordCountInput = $('#word-count');
const needleInput = $('#needle');
const needleError = $('#needle-error');
const searchResult = $('#search-result');
const frequencyList = $('#frequency');

function updateStats() {
  const text = textArea.value;
  $('#stat-words').textContent = countWords(text).toLocaleString();
  $('#stat-chars').textContent = text.length.toLocaleString();
  $('#stat-chars-nospace').textContent = text.replace(/\s/g, '').length.toLocaleString();

  const top = charFrequency(text, 10);
  frequencyList.replaceChildren(
    ...(top.length
      ? top.map(({ char, count }) => el('li', {}, `${char} — ${count}`))
      : [el('li', { class: 'hint' }, 'No text yet.')]),
  );
}

$('#generate-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const count = Math.min(5000, Math.max(1, Number.parseInt(wordCountInput.value, 10) || 200));
  wordCountInput.value = String(count);
  textArea.value = generateWords(count);
  searchResult.textContent = '';
  updateStats();
});

$('#clear-text').addEventListener('click', () => {
  textArea.value = '';
  searchResult.textContent = '';
  updateStats();
  textArea.focus();
});

$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const needle = needleInput.value;
  if (!needle) {
    needleError.textContent = 'Type at least one character.';
    needleInput.setAttribute('aria-invalid', 'true');
    needleInput.focus();
    return;
  }
  needleError.textContent = '';
  needleInput.removeAttribute('aria-invalid');
  const caseSensitive = !$('#ignore-case').checked;
  const count = countOccurrences(textArea.value, needle, { caseSensitive });
  searchResult.textContent = `"${needle}" appears ${count} ${count === 1 ? 'time' : 'times'} in the text.`;
});

$('#random-color').addEventListener('click', () => {
  const rgb = randomRgb();
  const card = $('#color-card');
  card.style.background = rgbToCss(rgb);
  card.style.color = readableTextColor(rgb);
  $('#color-value').textContent = `${rgbToCss(rgb)} · ${rgbToHex(rgb)}`;
});

textArea.addEventListener('input', updateStats);

textArea.value = generateWords(200);
updateStats();
