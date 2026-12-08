import HubPage from '../components/HubPage';
import MessagesPanel from './MessagesPanel';
import MediaPanel from './MediaPanel';
import {
  AboutPanel, BlogCategoriesPanel, BlogPanel, BlogTagsPanel, CompaniesPanel, ContactPanel, EducationPanel,
  ExperiencePanel, LanguagesPanel, ProjectsPanel, SettingsPanel, SkillGroupsPanel, SkillsPanel, SocialPanel,
  TechnologiesPanel, ProfilesPanel,
} from '../sections';

// One section per page, each with its own sidebar entry.
const page = (title, subtitle, element) => () => <HubPage title={title} subtitle={subtitle} tabs={[{ key: 'main', label: title, element }]} />;

export const ProfilePage = page('Profile', 'Your name, photo, title and resume.', <ProfilesPanel />);
export const AboutPage = page('About me', 'Short blocks of text for the About section.', <AboutPanel />);
export const LinksPage = page('Social links', 'LinkedIn, GitHub and other profiles.', <SocialPanel />);
export const ContactPage = page('Contact details', 'Email, phone and location shown to visitors.', <ContactPanel />);
export const LanguagesPage = page('Languages', 'Languages you speak.', <LanguagesPanel />);

export const SkillsPage = page('Skills', 'What you work with, rated 1 to 5.', <SkillsPanel />);
export const SkillGroupsPage = page('Skill groups', 'Headings that skills are sorted under.', <SkillGroupsPanel />);
export const ExperiencePage = page('Experience', 'Your work history.', <ExperiencePanel />);
export const CompaniesPage = page('Companies', 'Employers you can attach to experience.', <CompaniesPanel />);
export const EducationPage = page('Education', 'Degrees, courses and certificates.', <EducationPanel />);

export const ProjectsPage = page('Projects', 'Case studies with technologies, results and a gallery.', <ProjectsPanel />);
export const TechnologiesPage = page('Technologies', 'Tools and languages attached to projects.', <TechnologiesPanel />);

export const BlogPage = page('Blog posts', 'Write about what you are learning.', <BlogPanel />);
export const BlogCategoriesPage = page('Blog categories', 'Broad topics for posts.', <BlogCategoriesPanel />);
export const BlogTagsPage = page('Blog tags', 'Short labels for finer topics.', <BlogTagsPanel />);

export const MessagesPage = page('Messages', 'Sent from your public contact form.', <MessagesPanel />);
export const MediaPage = page('Media library', 'Images and documents you can attach anywhere.', <MediaPanel />);
export const SettingsPage = page('Website settings', 'Site-wide values such as title and footer text.', <SettingsPanel />);
