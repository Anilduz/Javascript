import { $, el, fmt, toast } from '../dom.js';
import { parsePerson, SAMPLE_PEOPLE, sortPeople, summarize } from '../lib/people.js';

/** @type {import('../lib/people.js').Person[]} */
let people = [];
let sort = { key: 'lastName', direction: 'asc' };

const form = $('#person-form');
const fields = ['firstName', 'lastName', 'age', 'gender'];
const label = { female: 'Female', male: 'Male' };

function renderStats() {
  const threshold = Number.parseInt($('#threshold').value, 10) || 0;
  const s = summarize(people, threshold);
  const items = [
    ['People', s.total],
    ['Average age', fmt(s.averageAge)],
    ['Avg. age (female)', fmt(s.averageAgeFemale)],
    ['Avg. age (male)', fmt(s.averageAgeMale)],
    [`Women older than ${threshold}`, s.olderThanFemale],
    [`Men older than ${threshold}`, s.olderThanMale],
    ['Youngest', fmt(s.youngest)],
    ['Oldest', fmt(s.oldest)],
  ];
  $('#stats').replaceChildren(
    ...items.map(([term, value]) => el('div', {}, el('dt', {}, term), el('dd', {}, value))),
  );

  const { leader, difference, female, male } = s.balance;
  $('#balance').textContent =
    s.total === 0
      ? 'Add someone to see the gender balance.'
      : leader
        ? `${label[leader]} entries outnumber the others by ${difference} (${female} female, ${male} male).`
        : `Equal number of female and male entries (${female} each).`;
}

function renderTable() {
  for (const th of document.querySelectorAll('th[data-key]')) {
    if (th.dataset.key === sort.key) {
      th.setAttribute('aria-sort', sort.direction === 'asc' ? 'ascending' : 'descending');
    } else {
      th.removeAttribute('aria-sort');
    }
  }

  const rows = sortPeople(people, sort.key, sort.direction).map((p) =>
    el(
      'tr',
      {},
      el('td', {}, p.firstName),
      el('td', {}, p.lastName),
      el('td', {}, p.age),
      el('td', {}, label[p.gender]),
      el(
        'td',
        {},
        el(
          'button',
          {
            type: 'button',
            class: 'icon',
            'aria-label': `Remove ${p.firstName} ${p.lastName}`,
            onclick: () => {
              people = people.filter((x) => x.id !== p.id);
              render();
            },
          },
          '✕',
        ),
      ),
    ),
  );

  $('#people-body').replaceChildren(
    ...(rows.length
      ? rows
      : [el('tr', {}, el('td', { colspan: 5, class: 'empty' }, 'No people yet.'))]),
  );
  $('#people-count').textContent = `(${people.length})`;
}

function render() {
  renderTable();
  renderStats();
}

function showErrors(errors = {}) {
  for (const name of fields) {
    const input = form.elements.namedItem(name);
    const message = errors[name] ?? '';
    $(`#${name}-error`).textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const result = parsePerson(data);
  if (!result.ok) {
    showErrors(result.errors);
    form.elements.namedItem(fields.find((f) => result.errors[f])).focus();
    return;
  }
  showErrors();
  people = [...people, result.person];
  form.reset();
  form.elements.namedItem('firstName').focus();
  toast(`Added ${result.person.firstName} ${result.person.lastName}.`, 'success');
  render();
});

$('#load-sample').addEventListener('click', () => {
  const added = SAMPLE_PEOPLE.map((p) => parsePerson(p)).map((r) => r.person);
  people = [...people, ...added];
  toast(`Added ${added.length} sample records.`);
  render();
});

$('#clear-all').addEventListener('click', () => {
  if (people.length === 0) return;
  people = [];
  toast('List cleared.');
  render();
});

$('thead').addEventListener('click', (event) => {
  const th = event.target.closest('th[data-key]');
  if (!th) return;
  const key = th.dataset.key;
  sort = {
    key,
    direction: sort.key === key && sort.direction === 'asc' ? 'desc' : 'asc',
  };
  renderTable();
});

$('#threshold').addEventListener('input', renderStats);

render();
