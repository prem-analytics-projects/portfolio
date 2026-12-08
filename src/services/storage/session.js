const KEY = 'portfolio_session';

export function saveSession(data) {
  localStorage.setItem(
    KEY,
    JSON.stringify({ accessToken: data.accessToken, user: data.user }) // the refresh token lives in an httpOnly cookie, never here
  );
}

export function getSession() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

// Where to go right after login. user.roles contains APPROVED roles only (set by the backend).
export function landingPath(user) {
  if (!user.emailVerifiedAt) return '/verify-email-sent';
  const roles = user.roles || [];
  if (roles.includes('SUPER_ADMIN')) return '/super-admin';
  if (roles.includes('ADMIN')) return '/admin';
  if (roles.includes('EDITOR')) return '/editor';
  if (roles.length === 0) return '/pending-approval';
  return '/'; // approved USER only: no panel yet
}
