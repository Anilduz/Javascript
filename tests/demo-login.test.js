import { describe, expect, it } from 'vitest';
import { checkDemoLogin } from '../src/lib/demo-login.js';

describe('checkDemoLogin (client-side demo only)', () => {
  it('accepts the published demo credentials', () => {
    expect(checkDemoLogin('demo', 'demo')).toEqual({ ok: true });
    expect(checkDemoLogin('  demo ', 'demo').ok).toBe(true);
  });

  it('rejects anything else', () => {
    expect(checkDemoLogin('demo', 'Demo').ok).toBe(false);
    expect(checkDemoLogin('admin', 'demo').ok).toBe(false);
  });

  it('asks for missing fields', () => {
    const result = checkDemoLogin('', '');
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/both/);
  });
});
