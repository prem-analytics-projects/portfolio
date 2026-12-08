import { Outlet, useNavigate } from 'react-router-dom';
import {
  FiAward, FiBookOpen, FiBriefcase, FiCpu, FiEdit3, FiFileText, FiFolder, FiGlobe, FiGrid, FiHash, FiImage, FiInbox,
  FiLayers, FiLink, FiMail, FiMessageSquare, FiSettings, FiShield, FiTag, FiUser,
} from 'react-icons/fi';
import DashboardShell from '../../components/layout/DashboardShell';
import { logoutUser } from '../../services/api/authApi';
import { getSession, clearSession } from '../../services/storage/session';
import { fullName } from '../../utils/userHelpers';
import { AdminProvider } from './AdminContext';
import './admin.css';

const NAV = [
  { to: '/admin', label: 'Overview', icon: FiGrid, end: true, mobile: true },

  { to: '/admin/profile', label: 'Profile', icon: FiUser, group: 'About you', mobile: true },
  { to: '/admin/about', label: 'About me', icon: FiFileText, group: 'About you' },
  { to: '/admin/links', label: 'Social links', icon: FiLink, group: 'About you' },
  { to: '/admin/contact', label: 'Contact details', icon: FiMail, group: 'About you' },
  { to: '/admin/languages', label: 'Languages', icon: FiGlobe, group: 'About you' },

  { to: '/admin/experience', label: 'Experience', icon: FiBriefcase, group: 'Career', mobile: true },
  { to: '/admin/companies', label: 'Companies', icon: FiLayers, group: 'Career' },
  { to: '/admin/education', label: 'Education', icon: FiBookOpen, group: 'Career' },
  { to: '/admin/skills', label: 'Skills', icon: FiAward, group: 'Career' },
  { to: '/admin/skill-groups', label: 'Skill groups', icon: FiHash, group: 'Career' },

  { to: '/admin/projects', label: 'Projects', icon: FiFolder, group: 'Work', mobile: true },
  { to: '/admin/technologies', label: 'Technologies', icon: FiCpu, group: 'Work' },

  { to: '/admin/blog', label: 'Blog posts', icon: FiEdit3, group: 'Blog' },
  { to: '/admin/categories', label: 'Blog categories', icon: FiTag, group: 'Blog' },
  { to: '/admin/tags', label: 'Blog tags', icon: FiHash, group: 'Blog' },

  { to: '/admin/messages', label: 'Messages', icon: FiInbox, group: 'Site', mobile: true },
  { to: '/admin/media', label: 'Media library', icon: FiImage, group: 'Site' },
  { to: '/admin/settings', label: 'Website settings', icon: FiSettings, group: 'Site' },
];

export default function AdminLayout() {
  const nav = useNavigate();
  const user = getSession()?.user;

  async function signOut() {
    try { await logoutUser(); } catch { /* sign out locally anyway */ }
    clearSession();
    nav('/auth', { replace: true });
  }

  const isSuper = user?.roles?.includes('SUPER_ADMIN');
  const items = isSuper ? [...NAV, { to: '/super-admin', label: 'Super admin panel', icon: FiShield, group: 'Switch' }] : NAV;
  return (
    <AdminProvider>
      <DashboardShell brand="Portfolio admin" roleLabel={isSuper ? 'Super admin' : 'Admin'} userName={user ? fullName(user) : ''}
                      nav={items} onSignOut={signOut}>
        <Outlet />
      </DashboardShell>
    </AdminProvider>
  );
}
