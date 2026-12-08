import { Outlet, useNavigate } from 'react-router-dom';
import { FiEdit3, FiHash, FiImage, FiTag } from 'react-icons/fi';
import DashboardShell from '../../components/layout/DashboardShell';
import { logoutUser } from '../../services/api/authApi';
import { getSession, clearSession } from '../../services/storage/session';
import { fullName } from '../../utils/userHelpers';
import { AdminProvider } from '../admin/AdminContext';
import '../super-admin/superAdmin.css';
import '../admin/admin.css';

const NAV = [
  { to: '/editor', label: 'Posts', icon: FiEdit3, end: true },
  { to: '/editor/categories', label: 'Categories', icon: FiTag },
  { to: '/editor/tags', label: 'Tags', icon: FiHash },
  { to: '/editor/media', label: 'Media', icon: FiImage },
];

export default function EditorLayout() {
  const nav = useNavigate();
  const user = getSession()?.user;

  async function signOut() {
    try { await logoutUser(); } catch { /* sign out locally anyway */ }
    clearSession();
    nav('/auth', { replace: true });
  }

  return (
    <AdminProvider>
      <DashboardShell brand="Portfolio editor" roleLabel="Editor" userName={user ? fullName(user) : ''} nav={NAV} onSignOut={signOut}>
        <Outlet />
      </DashboardShell>
    </AdminProvider>
  );
}
