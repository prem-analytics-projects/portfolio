import { Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from '../../features/auth/pages/AuthPage';
import VerifyEmailSent from '../../features/auth/pages/VerifyEmailSent';
import VerifyEmail from '../../features/auth/pages/VerifyEmail';
import PendingApproval from '../../features/auth/pages/PendingApproval';
import SuperAdminLayout from '../../features/super-admin/dashboard/SuperAdminLayout';
import OverviewPage from '../../features/super-admin/dashboard/OverviewPage';
import ApprovalsPage from '../../features/super-admin/approvals/ApprovalsPage';
import UsersPage from '../../features/super-admin/users/UsersPage';
import ActivityPage from '../../features/super-admin/activity/ActivityPage';
import AdminLayout from '../../features/admin/AdminLayout';
import AdminOverview from '../../features/admin/pages/AdminOverview';
import {
  ProfilePage, AboutPage, LinksPage, ContactPage, LanguagesPage, SkillsPage, SkillGroupsPage, ExperiencePage,
  CompaniesPage, EducationPage, ProjectsPage, TechnologiesPage, BlogPage, BlogCategoriesPage, BlogTagsPage,
  MessagesPage, MediaPage, SettingsPage,
} from '../../features/admin/pages/hubs';
import PermissionsPage from '../../features/super-admin/permissions/PermissionsPage';
import EditorLayout from '../../features/editor/EditorLayout';
import { EditorPosts, EditorCategories, EditorTags, EditorMedia } from '../../features/editor/hubs';
import PublicLayout from '../../features/public/PublicLayout';
import HomePage from '../../features/public/pages/HomePage';
import BlogListPage from '../../features/public/pages/BlogListPage';
import BlogPostPage from '../../features/public/pages/BlogPostPage';
import ProjectPage from '../../features/public/pages/ProjectPage';
import RequireRole from './RequireRole';

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/projects/:projectId" element={<ProjectPage />} />
      </Route>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/verify-email-sent" element={<VerifyEmailSent />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/pending-approval" element={<PendingApproval />} />

      <Route path="/super-admin" element={<RequireRole role="SUPER_ADMIN"><SuperAdminLayout /></RequireRole>}>
        <Route index element={<OverviewPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="permissions" element={<PermissionsPage />} />
        <Route path="activity" element={<ActivityPage />} />
      </Route>

      <Route path="/admin" element={<RequireRole roles={['ADMIN', 'SUPER_ADMIN']}><AdminLayout /></RequireRole>}>
        <Route index element={<AdminOverview />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="links" element={<LinksPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="languages" element={<LanguagesPage />} />
        <Route path="experience" element={<ExperiencePage />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="education" element={<EducationPage />} />
        <Route path="skills" element={<SkillsPage />} />
        <Route path="skill-groups" element={<SkillGroupsPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="technologies" element={<TechnologiesPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="categories" element={<BlogCategoriesPage />} />
        <Route path="tags" element={<BlogTagsPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="media" element={<MediaPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="/editor" element={<RequireRole roles={['EDITOR', 'ADMIN', 'SUPER_ADMIN']}><EditorLayout /></RequireRole>}>
        <Route index element={<EditorPosts />} />
        <Route path="categories" element={<EditorCategories />} />
        <Route path="tags" element={<EditorTags />} />
        <Route path="media" element={<EditorMedia />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
