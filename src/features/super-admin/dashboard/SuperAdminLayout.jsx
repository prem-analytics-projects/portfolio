import { Outlet, useNavigate } from 'react-router-dom';
import { FiActivity, FiEdit3, FiGrid, FiShield, FiUserCheck, FiUsers } from 'react-icons/fi';
import DashboardShell from '../../../components/layout/DashboardShell';
import { logoutUser } from '../../../services/api/authApi';
import { getSession, clearSession } from '../../../services/storage/session';
import { fullName } from '../../../utils/userHelpers';
import { SuperAdminProvider, useSuperAdmin } from '../SuperAdminContext';

function Frame() {
  const nav = useNavigate();
  const { pendingCount } = useSuperAdmin();
  const user = getSession()?.user;

  async function signOut() {
    try { await logoutUser(); } catch { /* sign out locally anyway */ }
    clearSession();
    nav('/auth', { replace: true });
  }

  const items = [
    { to: '/super-admin', label: 'Overview', icon: FiGrid, end: true },
    { to: '/super-admin/approvals', label: 'Approvals', icon: FiUserCheck, badge: pendingCount },
    { to: '/super-admin/users', label: 'Users', icon: FiUsers },
    { to: '/super-admin/permissions', label: 'Permissions', icon: FiShield },
    { to: '/super-admin/activity', label: 'Activity', icon: FiActivity },
    { to: '/admin', label: 'Content', icon: FiEdit3 },
  ];

  return (
    <DashboardShell brand="Portfolio admin" roleLabel="Super admin" userName={user ? fullName(user) : ''}
                    nav={items} onSignOut={signOut}>
      <Outlet />
    </DashboardShell>
  );
}

export default function SuperAdminLayout() {
  return (
    <SuperAdminProvider>
      <Frame />
    </SuperAdminProvider>
  );
}
