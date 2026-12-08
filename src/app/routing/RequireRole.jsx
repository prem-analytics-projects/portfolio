import { Navigate } from 'react-router-dom';
import { getSession } from '../../services/storage/session';

// role: one role name, or roles: any of several.
export default function RequireRole({ role, roles, children }) {
  const user = getSession()?.user;
  const allowed = roles || [role];
  if (!user || !allowed.some((r) => user.roles?.includes(r))) return <Navigate to="/auth" replace />;
  return children;
}
