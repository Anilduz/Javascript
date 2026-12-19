import { describe, expect, it } from 'vitest';
import {
  averageAge,
  countOlderThan,
  genderBalance,
  parsePerson,
  SAMPLE_PEOPLE,
  sortPeople,
  summarize,
} from '../src/lib/people.js';

const people = SAMPLE_PEOPLE.map((p, i) => ({ ...p, id: `id${i}` }));
// ages: F 27, M 19, F 34, M 22, F 18

describe('parsePerson', () => {
  const id = () => 'fixed';

  it('accepts valid input and normalises it', () => {
    const result = parsePerson(
      { firstName: '  Ada ', lastName: 'Örnek', age: ' 30 ', gender: 'Female' },
      id,
    );
    expect(result).toEqual({
      ok: true,
      person: { id: 'fixed', firstName: 'Ada', lastName: 'Örnek', age: 30, gender: 'female' },
    });
  });

  it('collects one error per invalid field', () => {
    const result = parsePerson({ firstName: '', lastName: ' ', age: 'abc', gender: 'other' }, id);
    expect(result.ok).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual(['age', 'firstName', 'gender', 'lastName']);
  });

  it.each(['-1', '131', '20.5', ''])('rejects age %j', (age) => {
    const result = parsePerson({ firstName: 'A', lastName: 'B', age, gender: 'male' }, id);
    expect(result.ok).toBe(false);
    expect(result.errors.age).toBeDefined();
  });

  it('generates distinct ids by default', () => {
    const input = { firstName: 'A', lastName: 'B', age: 1, gender: 'male' };
    expect(parsePerson(input).person.id).not.toBe(parsePerson(input).person.id);
  });
});

describe('averageAge', () => {
  it('averages everyone or one gender', () => {
    expect(averageAge(people)).toBe(24);
    expect(averageAge(people, 'female')).toBeCloseTo(79 / 3);
    expect(averageAge(people, 'male')).toBe(20.5);
  });

  it('is null for an empty group (no division by zero)', () => {
    expect(averageAge([])).toBeNull();
    expect(
      averageAge(
        people.filter((p) => p.gender === 'male'),
        'female',
      ),
    ).toBeNull();
  });

  it('does not drift between calls (bug in the original globals version)', () => {
    expect(averageAge(people, 'male')).toBe(averageAge(people, 'male'));
  });
});

describe('countOlderThan', () => {
  it('uses a strict comparison', () => {
    expect(countOlderThan(people, 20, 'male')).toBe(1);
    expect(countOlderThan(people, 20, 'female')).toBe(2);
    expect(countOlderThan(people, 18)).toBe(4);
  });
});

describe('genderBalance', () => {
  it('reports the leader and the gap', () => {
    expect(genderBalance(people)).toEqual({ female: 3, male: 2, leader: 'female', difference: 1 });
  });

  it('reports a tie', () => {
    expect(genderBalance(people.slice(0, 2))).toMatchObject({ leader: null, difference: 0 });
  });
});

describe('summarize', () => {
  it('bundles all stats', () => {
    expect(summarize(people)).toMatchObject({
      total: 5,
      averageAge: 24,
      youngest: 18,
      oldest: 34,
      olderThanFemale: 2,
      olderThanMale: 1,
    });
  });

  it('works on an empty list', () => {
    expect(summarize([])).toMatchObject({
      total: 0,
      averageAge: null,
      youngest: null,
      oldest: null,
    });
  });
});

describe('sortPeople', () => {
  it('sorts numbers and Turkish strings without mutating the input', () => {
    const copy = [...people];
    expect(sortPeople(people, 'age').map((p) => p.age)).toEqual([18, 19, 22, 27, 34]);
    expect(sortPeople(people, 'age', 'desc')[0].age).toBe(34);
    expect(sortPeople(people, 'lastName').map((p) => p.lastName)).toEqual([
      'Deneme',
      'Deneme',
      'Örnek',
      'Örnek',
      'Test',
    ]);
    expect(people).toEqual(copy);
  });
});
