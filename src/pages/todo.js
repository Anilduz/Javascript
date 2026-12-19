import { $, el } from '../dom.js';
import {
  addTodo,
  clearCompleted,
  countTodos,
  createTodoStorage,
  filterTodos,
  moveTodo,
  removeTodo,
  renameTodo,
  setAllDone,
  toggleTodo,
} from '../lib/todo.js';

const storage = createTodoStorage(globalThis.localStorage);
let todos = storage.load();
let filter = 'all';
let editingId = null;
let focusAfterRender = null;

const list = $('#todo-list');
const input = $('#new-todo');

function update(next, focus = null) {
  todos = next;
  storage.save(todos);
  focusAfterRender = focus;
  render();
}

function renderItem(todo) {
  const checkboxId = `todo-${todo.id}`;

  if (todo.id === editingId) {
    const editor = el('input', {
      value: todo.title,
      maxlength: 200,
      'aria-label': `Edit "${todo.title}"`,
      onkeydown: (event) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') {
          editingId = null;
          focusAfterRender = `[data-id="${todo.id}"] .title`;
          render();
        }
      },
      onblur: (event) => {
        if (editingId !== todo.id) return;
        editingId = null;
        update(
          renameTodo(todos, todo.id, event.currentTarget.value),
          `[data-id="${todo.id}"] .title`,
        );
      },
    });
    queueMicrotask(() => {
      editor.focus();
      editor.select();
    });
    return el('li', { dataset: { id: todo.id } }, editor);
  }

  const startEdit = () => {
    editingId = todo.id;
    render();
  };

  return el(
    'li',
    { class: todo.done ? 'done' : '', dataset: { id: todo.id } },
    el('input', {
      type: 'checkbox',
      id: checkboxId,
      checked: todo.done,
      'aria-label': `Mark "${todo.title}" as ${todo.done ? 'not done' : 'done'}`,
      onchange: () => update(toggleTodo(todos, todo.id), `#${CSS.escape(checkboxId)}`),
      onkeydown: (event) => {
        if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const index = todos.findIndex((t) => t.id === todo.id);
        const delta = event.key === 'ArrowUp' ? -1 : 1;
        update(moveTodo(todos, todo.id, index + delta), `#${CSS.escape(checkboxId)}`);
      },
    }),
    el(
      'span',
      {
        class: 'title',
        tabindex: 0,
        role: 'button',
        'aria-label': `${todo.title}. Press Enter to edit.`,
        ondblclick: startEdit,
        onkeydown: (event) => {
          if (event.key === 'Enter') startEdit();
        },
      },
      todo.title,
    ),
    el(
      'button',
      {
        type: 'button',
        class: 'icon',
        'aria-label': `Delete "${todo.title}"`,
        onclick: () => update(removeTodo(todos, todo.id), '#new-todo'),
      },
      '✕',
    ),
  );
}

function render() {
  const visible = filterTodos(todos, filter);
  list.replaceChildren(
    ...(visible.length
      ? visible.map(renderItem)
      : [
          el(
            'li',
            { class: 'empty' },
            todos.length ? 'Nothing in this view.' : 'Nothing to do yet.',
          ),
        ]),
  );

  const { total, active, done } = countTodos(todos);
  $('#todo-count').textContent = total ? `${active} left · ${done} done · ${total} total` : '';
  const allDone = total > 0 && active === 0;
  $('#toggle-all').textContent = allDone ? 'Mark all not done' : 'Mark all done';
  $('#toggle-all').disabled = total === 0;
  $('#clear-done').disabled = done === 0;

  for (const button of document.querySelectorAll('#filters button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }

  if (focusAfterRender) {
    document.querySelector(focusAfterRender)?.focus();
    focusAfterRender = null;
  }
}

$('#new-todo-form').addEventListener('submit', (event) => {
  event.preventDefault();
  update(addTodo(todos, input.value));
  input.value = '';
  input.focus();
});

$('#filters').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  render();
});

$('#toggle-all').addEventListener('click', () => {
  const { active } = countTodos(todos);
  update(setAllDone(todos, active > 0));
});

$('#clear-done').addEventListener('click', () => update(clearCompleted(todos), '#new-todo'));

// Keep several open tabs in sync.
window.addEventListener('storage', () => {
  todos = storage.load();
  render();
});

render();
