export const ROLES = ['USER', 'EDITOR', 'ADMIN', 'SUPER_ADMIN'];
export const ROLE_LABEL = { SUPER_ADMIN: 'Super admin', ADMIN: 'Admin', EDITOR: 'Editor', USER: 'User' };
export const STATUS_LABEL = { ACTIVE: 'Active', DISABLED: 'Disabled', LOCKED: 'Locked' };
const RANK = { SUPER_ADMIN: 4, ADMIN: 3, EDITOR: 2, USER: 1 };

export const fullName = (u) => [u.firstName, u.middleName, u.lastName].filter(Boolean).join(' ');
export const initials = (u) =>
  `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase() || '?';

// The role a user can act with: the highest APPROVED one (null when none).
export function approvedRole(u) {
  const list = (u.roles || [])
    .filter((r) => r.approvalStatus === 'APPROVED')
    .map((r) => r.roleName)
    .sort((a, b) => (RANK[b] || 0) - (RANK[a] || 0));
  return list[0] || null;
}

// 'approved' | 'pending' | 'rejected' | 'none'
export function registrationState(u) {
  if (approvedRole(u)) return 'approved';
  const roles = u.roles || [];
  if (roles.some((r) => r.approvalStatus === 'PENDING')) return 'pending';
  if (roles.some((r) => r.approvalStatus === 'REJECTED')) return 'rejected';
  return 'none';
}

export const hasPendingUserRole = (u) =>
  (u.roles || []).some((r) => r.roleName === 'USER' && r.approvalStatus === 'PENDING');

export function pendingSince(u) {
  const p = (u.roles || []).find((r) => r.approvalStatus === 'PENDING');
  return p?.requestedAt || u.createdAt;
}

export function rejectionReason(u) {
  const r = (u.roles || [])
    .filter((x) => x.approvalStatus === 'REJECTED')
    .sort((a, b) => new Date(b.approvedAt || 0) - new Date(a.approvedAt || 0))[0];
  return r?.rejectionReason || '';
}
