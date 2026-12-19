/**
 * Pure helpers for the "people stats" exercise. The original version kept
 * running totals in globals (so averages drifted every time you clicked);
 * here every function derives its answer from the array it is given.
 */

export const GENDERS = Object.freeze(['female', 'male']);

/** @typedef {{ id: string, firstName: string, lastName: string, age: number, gender: 'female' | 'male' }} Person */

/**
 * Obviously fictional sample records so the page has something to show.
 * @type {Omit<Person, 'id'>[]}
 */
export const SAMPLE_PEOPLE = Object.freeze([
  { firstName: 'Ada', lastName: 'Örnek', age: 27, gender: 'female' },
  { firstName: 'Deniz', lastName: 'Deneme', age: 19, gender: 'male' },
  { firstName: 'Ece', lastName: 'Test', age: 34, gender: 'female' },
  { firstName: 'Kaan', lastName: 'Örnek', age: 22, gender: 'male' },
  { firstName: 'Lale', lastName: 'Deneme', age: 18, gender: 'female' },
]);

let idCounter = 0;
const nextId = () => `p${Date.now().toString(36)}${(idCounter++).toString(36)}`;

/**
 * Validate raw form input and turn it into a Person.
 * @param {{ firstName?: string, lastName?: string, age?: string | number, gender?: string }} input
 * @param {() => string} [makeId]
 * @returns {{ ok: true, person: Person } | { ok: false, errors: Record<string, string> }}
 */
export function parsePerson(input, makeId = nextId) {
  const errors = {};
  const firstName = String(input.firstName ?? '').trim();
  const lastName = String(input.lastName ?? '').trim();
  const ageText = String(input.age ?? '').trim();
  const gender = String(input.gender ?? '')
    .trim()
    .toLowerCase();

  if (!firstName) errors.firstName = 'First name is required.';
  else if (firstName.length > 50) errors.firstName = 'First name is too long.';
  if (!lastName) errors.lastName = 'Last name is required.';
  else if (lastName.length > 50) errors.lastName = 'Last name is too long.';

  const age = Number(ageText);
  if (ageText === '' || !Number.isInteger(age) || age < 0 || age > 130) {
    errors.age = 'Age must be a whole number between 0 and 130.';
  }
  if (!GENDERS.includes(gender)) errors.gender = 'Pick female or male.';

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, person: { id: makeId(), firstName, lastName, age, gender } };
}

/**
 * @param {Person[]} people
 * @param {Person['gender']} [gender]
 */
export function filterByGender(people, gender) {
  return gender ? people.filter((p) => p.gender === gender) : people;
}

/**
 * Average age, or null when nobody matches.
 * @param {Person[]} people
 * @param {Person['gender']} [gender]
 */
export function averageAge(people, gender) {
  const group = filterByGender(people, gender);
  if (group.length === 0) return null;
  return group.reduce((sum, p) => sum + p.age, 0) / group.length;
}

/**
 * How many people are strictly older than `age`.
 * @param {Person[]} people
 * @param {number} age
 * @param {Person['gender']} [gender]
 */
export function countOlderThan(people, age, gender) {
  return filterByGender(people, gender).filter((p) => p.age > age).length;
}

/**
 * Which gender has more people, and by how much.
 * @param {Person[]} people
 * @returns {{ female: number, male: number, leader: Person['gender'] | null, difference: number }}
 */
export function genderBalance(people) {
  const female = filterByGender(people, 'female').length;
  const male = filterByGender(people, 'male').length;
  let leader = null;
  if (female > male) leader = 'female';
  else if (male > female) leader = 'male';
  return { female, male, leader, difference: Math.abs(female - male) };
}

/**
 * Everything the stats panel needs in one object.
 * @param {Person[]} people
 * @param {number} [ageThreshold]
 */
export function summarize(people, ageThreshold = 20) {
  const ages = people.map((p) => p.age);
  return {
    total: people.length,
    averageAge: averageAge(people),
    averageAgeFemale: averageAge(people, 'female'),
    averageAgeMale: averageAge(people, 'male'),
    youngest: ages.length ? Math.min(...ages) : null,
    oldest: ages.length ? Math.max(...ages) : null,
    olderThanFemale: countOlderThan(people, ageThreshold, 'female'),
    olderThanMale: countOlderThan(people, ageThreshold, 'male'),
    balance: genderBalance(people),
  };
}

/**
 * Stable sort by a column. Strings use locale-aware comparison (Turkish
 * letters sort correctly).
 * @param {Person[]} people
 * @param {keyof Person} key
 * @param {'asc' | 'desc'} [direction]
 */
export function sortPeople(people, key, direction = 'asc') {
  const factor = direction === 'desc' ? -1 : 1;
  const collator = new Intl.Collator('tr', { sensitivity: 'base' });
  return [...people].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    const result = typeof x === 'number' ? x - y : collator.compare(String(x), String(y));
    return result * factor;
  });
}
