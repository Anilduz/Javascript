import { describe, expect, it } from 'vitest';
import {
  addTodo,
  clearCompleted,
  countTodos,
  createTodoStorage,
  filterTodos,
  MAX_TITLE_LENGTH,
  moveTodo,
  removeTodo,
  renameTodo,
  setAllDone,
  toggleTodo,
} from '../src/lib/todo.js';

const make = (titles) =>
  titles.reduce((list, title, i) => addTodo(list, title, { id: `t${i}`, now: i }), []);

describe('todo reducers', () => {
  it('adds trimmed todos and ignores blank titles', () => {
    let list = addTodo([], '  buy   milk ', { id: 'a', now: 1 });
    list = addTodo(list, '   ');
    expect(list).toEqual([{ id: 'a', title: 'buy milk', done: false, createdAt: 1 }]);
  });

  it('caps very long titles', () => {
    const [todo] = addTodo([], 'x'.repeat(500));
    expect(todo.title).toHaveLength(MAX_TITLE_LENGTH);
    expect(todo.id).toEqual(expect.any(String));
  });

  it('toggles without mutating', () => {
    const list = make(['a', 'b']);
    const next = toggleTodo(list, 't1');
    expect(next[1].done).toBe(true);
    expect(list[1].done).toBe(false);
  });

  it('removes and renames', () => {
    const list = make(['a', 'b', 'c']);
    expect(removeTodo(list, 't1').map((t) => t.id)).toEqual(['t0', 't2']);
    expect(renameTodo(list, 't0', ' A ')[0].title).toBe('A');
    expect(renameTodo(list, 't0', '   ')).toHaveLength(2);
  });

  it('marks all done/undone and clears completed', () => {
    const list = setAllDone(make(['a', 'b']), true);
    expect(countTodos(list)).toEqual({ total: 2, done: 2, active: 0 });
    expect(clearCompleted(list)).toEqual([]);
    expect(countTodos(setAllDone(list, false)).active).toBe(2);
  });

  it('filters by status', () => {
    const list = toggleTodo(make(['a', 'b', 'c']), 't1');
    expect(filterTodos(list, 'all')).toHaveLength(3);
    expect(filterTodos(list, 'active').map((t) => t.id)).toEqual(['t0', 't2']);
    expect(filterTodos(list, 'done').map((t) => t.id)).toEqual(['t1']);
  });

  it('moves items and clamps the target index', () => {
    const list = make(['a', 'b', 'c']);
    expect(moveTodo(list, 't0', 2).map((t) => t.id)).toEqual(['t1', 't2', 't0']);
    expect(moveTodo(list, 't2', -5).map((t) => t.id)).toEqual(['t2', 't0', 't1']);
    expect(moveTodo(list, 'missing', 0)).toBe(list);
  });
});

describe('createTodoStorage', () => {
  const memoryStorage = () => {
    const data = new Map();
    return {
      getItem: (k) => (data.has(k) ? data.get(k) : null),
      setItem: (k, v) => data.set(k, String(v)),
    };
  };

  it('round-trips todos', () => {
    const store = createTodoStorage(memoryStorage());
    const list = make(['a']);
    expect(store.save(list)).toBe(true);
    expect(store.load()).toEqual(list);
  });

  it('returns [] for missing, corrupted or foreign data', () => {
    const storage = memoryStorage();
    const store = createTodoStorage(storage, 'k');
    expect(store.load()).toEqual([]);
    storage.setItem('k', '{not json');
    expect(store.load()).toEqual([]);
    storage.setItem('k', JSON.stringify([{ id: 1 }, { id: 'ok', title: 'x', done: false }]));
    expect(store.load()).toEqual([{ id: 'ok', title: 'x', done: false }]);
  });

  it('survives a storage that throws (quota / private mode)', () => {
    const store = createTodoStorage({
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    });
    expect(store.load()).toEqual([]);
    expect(store.save([])).toBe(false);
  });

  it('works without any storage', () => {
    const store = createTodoStorage(undefined);
    expect(store.load()).toEqual([]);
  });
});
