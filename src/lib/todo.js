/**
 * Todo list state as plain data plus pure update functions. The page wires
 * these to the DOM and persists the result with `createTodoStorage`.
 */

/** @typedef {{ id: string, title: string, done: boolean, createdAt: number }} Todo */
/** @typedef {'all' | 'active' | 'done'} TodoFilter */

export const MAX_TITLE_LENGTH = 200;

/**
 * @param {Todo[]} todos
 * @param {string} title
 * @param {{ id?: string, now?: number }} [meta]
 */
export function addTodo(todos, title, meta = {}) {
  const clean = String(title ?? '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!clean) return todos;
  const todo = {
    id: meta.id ?? crypto.randomUUID(),
    title: clean.slice(0, MAX_TITLE_LENGTH),
    done: false,
    createdAt: meta.now ?? Date.now(),
  };
  return [...todos, todo];
}

/** @param {Todo[]} todos @param {string} id */
export function toggleTodo(todos, id) {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

/** @param {Todo[]} todos @param {string} id */
export function removeTodo(todos, id) {
  return todos.filter((t) => t.id !== id);
}

/**
 * Rename a todo; an empty title removes it (like TodoMVC).
 * @param {Todo[]} todos @param {string} id @param {string} title
 */
export function renameTodo(todos, id, title) {
  const clean = String(title ?? '').trim();
  if (!clean) return removeTodo(todos, id);
  return todos.map((t) => (t.id === id ? { ...t, title: clean.slice(0, MAX_TITLE_LENGTH) } : t));
}

/** @param {Todo[]} todos @param {boolean} done */
export function setAllDone(todos, done) {
  return todos.map((t) => (t.done === done ? t : { ...t, done }));
}

/** @param {Todo[]} todos */
export function clearCompleted(todos) {
  return todos.filter((t) => !t.done);
}

/** @param {Todo[]} todos @param {TodoFilter} filter */
export function filterTodos(todos, filter) {
  if (filter === 'active') return todos.filter((t) => !t.done);
  if (filter === 'done') return todos.filter((t) => t.done);
  return todos;
}

/** @param {Todo[]} todos */
export function countTodos(todos) {
  const done = todos.filter((t) => t.done).length;
  return { total: todos.length, done, active: todos.length - done };
}

/**
 * Move the todo with `id` to `toIndex` (used by keyboard reordering).
 * @param {Todo[]} todos @param {string} id @param {number} toIndex
 */
export function moveTodo(todos, id, toIndex) {
  const from = todos.findIndex((t) => t.id === id);
  if (from === -1) return todos;
  const target = Math.max(0, Math.min(todos.length - 1, toIndex));
  if (target === from) return todos;
  const copy = [...todos];
  const [item] = copy.splice(from, 1);
  copy.splice(target, 0, item);
  return copy;
}

/** @param {unknown} value @returns {value is Todo} */
function isTodo(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.done === 'boolean'
  );
}

/**
 * localStorage wrapper that never throws: corrupted or missing data just
 * gives an empty list, and quota / privacy-mode errors are swallowed.
 * @param {Pick<Storage, 'getItem' | 'setItem'> | undefined} storage
 * @param {string} [key]
 */
export function createTodoStorage(storage, key = 'js-exercises:todos') {
  return {
    /** @returns {Todo[]} */
    load() {
      try {
        const parsed = JSON.parse(storage?.getItem(key) ?? '[]');
        return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
      } catch {
        return [];
      }
    },
    /** @param {Todo[]} todos */
    save(todos) {
      try {
        storage?.setItem(key, JSON.stringify(todos));
        return true;
      } catch {
        return false;
      }
    },
  };
}
