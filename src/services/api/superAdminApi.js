import { api } from './client';

const S = '/api/v1/super-admin';

export const fetchUsers = () => api.get(`${S}/users`).then((r) => r.data);
export const approveUser = (id) => api.patch(`${S}/users/${id}/approve`).then((r) => r.data);
export const rejectUser = (id, reason) =>
  api.patch(`${S}/users/${id}/reject`, null, { params: reason ? { reason } : {} }).then((r) => r.data);
export const setUserRole = (id, roleName) => api.put(`${S}/users/${id}/role`, { roleName }).then((r) => r.data);
export const setUserStatus = (id, accountStatus) =>
  api.patch(`${S}/users/${id}/status`, { accountStatus }).then((r) => r.data);

// Spring Page: { content, number, size, totalElements, totalPages, ... }
export const fetchActivityLogs = (params) =>
  api.get('/api/v1/admin/activity-logs', { params }).then((r) => r.data);

export const fetchPermissionMatrix = () => api.get(`${S}/permissions`).then((r) => r.data);
export const saveRolePermissions = (roleId, permissionIds) =>
  api.put(`${S}/roles/${roleId}/permissions`, { permissionIds }).then((r) => r.data);
