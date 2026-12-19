/**
 * DEMO ONLY. This is a UI exercise, not authentication: the "credentials"
 * live in client-side code that anyone can read, and nothing is protected
 * by passing this check. Never copy this pattern into a real app.
 */
export const DEMO_CREDENTIALS = Object.freeze({ username: 'demo', password: 'demo' });

/**
 * @param {string} username
 * @param {string} password
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export function checkDemoLogin(username, password) {
  const user = String(username ?? '').trim();
  if (user === '' || !password) {
    return { ok: false, error: 'Enter both a username and a password.' };
  }
  if (user === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
    return { ok: true };
  }
  return { ok: false, error: 'Wrong username or password. Hint: demo / demo.' };
}
