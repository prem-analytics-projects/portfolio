import { describe, expect, it } from 'vitest';
import { landingPath } from './session';

describe('landingPath sends each kind of account to the right place', () => {
  const verified = { emailVerifiedAt: '2026-01-01T00:00:00Z' };

  it('unverified accounts must verify their email first', () => {
    expect(landingPath({ roles: ['ADMIN'] })).toBe('/verify-email-sent');
  });

  it('super admin goes to the super admin panel, even if they also have other roles', () => {
    expect(landingPath({ ...verified, roles: ['ADMIN', 'SUPER_ADMIN'] })).toBe('/super-admin');
  });

  it('admin and editor go to their own panels', () => {
    expect(landingPath({ ...verified, roles: ['ADMIN'] })).toBe('/admin');
    expect(landingPath({ ...verified, roles: ['EDITOR'] })).toBe('/editor');
  });

  it('accounts waiting for approval see the pending page', () => {
    expect(landingPath({ ...verified, roles: [] })).toBe('/pending-approval');
    expect(landingPath({ ...verified })).toBe('/pending-approval');
  });

  it('a plain approved user has no panel', () => {
    expect(landingPath({ ...verified, roles: ['USER'] })).toBe('/');
  });
});
