import { profiles, resources } from '../../services/api/adminApi';
import { useAdmin } from './AdminContext';
import ResourceManager from './components/ResourceManager';
import ProjectDetails from './components/ProjectDetails';
import BlogDetails from './components/BlogDetails';
import { formatDate } from '../../utils/format';

const order = { name: 'displayOrder', label: 'Display order', type: 'number', min: 0, default: 0, required: true, hint: 'Lower numbers appear first.' };
const live = { name: 'active', label: 'Show on the public site', type: 'checkbox' };
const range = (a, b, current) => [a && formatDate(a), current ? 'Present' : b && formatDate(b)].filter(Boolean).join(' – ');
const LEVELS = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: `${n} of 5` }));

/* ---------- About ---------- */
const aboutFields = [
  { name: 'title', label: 'Title', required: true, full: true, max: 255 },
  { name: 'description', label: 'Description', type: 'textarea', rows: 6, required: true, full: true },
  order, live,
];
export const AboutPanel = () => (
  <ResourceManager singular="About section" plural="About sections" api={resources.about} idKey="aboutId" fields={aboutFields}
    intro="Short blocks of text for your About me section, shown in this order."
    card={(i) => ({ title: i.title, body: i.description })} />
);

/* ---------- Skills ---------- */
const skillFields = [
  { name: 'skillName', label: 'Skill', required: true, max: 150 },
  { name: 'skillCategoryId', label: 'Group', lookup: true, emptyLabel: 'No group' },
  { name: 'proficiencyLevel', label: 'Proficiency', type: 'select', options: LEVELS, required: true },
  { name: 'yearsExperience', label: 'Years of experience', type: 'number', step: '0.5', min: 0, default: 0 },
  order, live,
];
export const SkillsPanel = () => (
  <ResourceManager singular="Skill" plural="Skills" api={resources.skills} idKey="skillId" fields={skillFields}
    intro="Each skill appears as a card, grouped by the skill group you choose."
    lookups={{ skillCategoryId: { load: resources.skillCategories.list, value: 'skillCategoryId', label: 'categoryName' } }}
    card={(i, l) => ({
      title: i.skillName,
      subtitle: l.skillCategoryId?.find((o) => o.value === String(i.skillCategoryId))?.label || 'No group',
      chips: [`Level ${i.proficiencyLevel}/5`, i.yearsExperience > 0 && `${i.yearsExperience} yrs`],
    })} />
);

const groupFields = [
  { name: 'categoryName', label: 'Group name', required: true, full: true, max: 150 },
  order, live,
];
export const SkillGroupsPanel = () => (
  <ResourceManager singular="Skill group" plural="Skill groups" api={resources.skillCategories} idKey="skillCategoryId"
    fields={groupFields} needsProfile={false}
    intro="Groups such as Analytics, Cloud or Tools. Skills are sorted into these."
    card={(i) => ({ title: i.categoryName })} />
);

/* ---------- Experience ---------- */
const expFields = [
  { name: 'jobTitle', label: 'Job title', required: true, max: 200 },
  { name: 'companyId', label: 'Company', lookup: true, emptyLabel: 'No company', hint: 'Add companies in the Companies tab.' },
  { name: 'employmentType', label: 'Employment type', max: 100, placeholder: 'Full-time' },
  { name: 'startDate', label: 'Start date', type: 'date' },
  { name: 'endDate', label: 'End date', type: 'date', hint: 'Leave empty for a current job.' },
  { name: 'current', label: 'I currently work here', type: 'checkbox', default: false },
  { name: 'description', label: 'What you did', type: 'textarea', rows: 6, full: true },
  { name: 'architectureMediaId', label: 'Architecture image for dark mode (optional, transparent PNG)', type: 'media', mediaKind: 'image', full: true,
    hint: 'Shown beside the text on large screens and above it on phones. Use the light-coloured artwork here: it is also the default.' },
  { name: 'architectureLightMediaId', label: 'Architecture image for light mode (optional, transparent PNG)', type: 'media', mediaKind: 'image', full: true,
    hint: 'Use the dark-coloured artwork here. Leave empty to show the dark-mode image in both themes.' },
  order, live,
];
export const ExperiencePanel = () => (
  <ResourceManager singular="Experience" plural="Experience" api={resources.experiences} idKey="experienceId" fields={expFields}
    intro="Your work history, newest first if you give it the lowest display order."
    lookups={{ companyId: { load: resources.companies.list, value: 'companyId', label: 'companyName' } }}
    card={(i) => ({
      title: i.jobTitle,
      subtitle: [i.companyName, range(i.startDate, i.endDate, i.current)].filter(Boolean).join(' · '),
      body: i.description,
      chips: [i.employmentType, i.current && 'Current'],
      thumb: i.companyLogoUrl,
    })} />
);

const companyFields = [
  { name: 'companyName', label: 'Company name', required: true, max: 255 },
  { name: 'location', label: 'Location', max: 255 },
  { name: 'website', label: 'Website', type: 'url', placeholder: 'https://' },
  { name: 'logoMediaId', label: 'Logo', type: 'media', mediaKind: 'image' },
  { name: 'description', label: 'About the company', type: 'textarea', full: true },
  live,
];
export const CompaniesPanel = () => (
  <ResourceManager singular="Company" plural="Companies" api={resources.companies} idKey="companyId" fields={companyFields}
    needsProfile={false} sortKey="companyId"
    intro="Companies you have worked with. Pick them when you add experience."
    card={(i) => ({ title: i.companyName, subtitle: i.location, body: i.description, thumb: i.logoUrl })} />
);

/* ---------- Education ---------- */
const eduFields = [
  { name: 'institutionName', label: 'Institution', required: true, full: true },
  { name: 'degree', label: 'Degree' },
  { name: 'fieldOfStudy', label: 'Field of study' },
  { name: 'startDate', label: 'Start date', type: 'date' },
  { name: 'endDate', label: 'End date', type: 'date' },
  { name: 'grade', label: 'Grade' },
  { name: 'certificateMediaId', label: 'Certificate', type: 'media', mediaKind: 'document' },
  { name: 'description', label: 'Notes', type: 'textarea', full: true },
  order, live,
];
export const EducationPanel = () => (
  <ResourceManager singular="Education" plural="Education" api={resources.educations} idKey="educationId" fields={eduFields}
    intro="Degrees, courses and certifications."
    card={(i) => ({
      title: i.institutionName,
      subtitle: [i.degree, i.fieldOfStudy].filter(Boolean).join(' · '),
      body: i.description,
      chips: [range(i.startDate, i.endDate), i.grade],
    })} />
);

/* ---------- Languages, links, contact ---------- */
const langFields = [
  { name: 'languageName', label: 'Language', required: true, max: 100 },
  { name: 'proficiencyLevel', label: 'Proficiency', type: 'select', options: LEVELS, required: true },
  order, live,
];
export const LanguagesPanel = () => (
  <ResourceManager singular="Language" plural="Languages" api={resources.languages} idKey="languageId" fields={langFields}
    intro="Languages you speak, with a level from 1 (basic) to 5 (native)."
    card={(i) => ({ title: i.languageName, chips: [i.proficiencyLabel || `Level ${i.proficiencyLevel}/5`] })} />
);

const socialFields = [
  { name: 'platformName', label: 'Platform', required: true, max: 100, placeholder: 'LinkedIn' },
  { name: 'linkUrl', label: 'Link', type: 'url', required: true, full: true, max: 2048, placeholder: 'https://' },
  { name: 'iconName', label: 'Icon name', max: 100, hint: 'Optional, for example linkedin or github.' },
  order, live,
];
export const SocialPanel = () => (
  <ResourceManager singular="Link" plural="Links" api={resources.socialLinks} idKey="socialLinkId" fields={socialFields}
    intro="Social and professional profiles shown on the public site."
    card={(i) => ({ title: i.platformName, subtitle: i.linkUrl })} />
);

const contactFields = [
  { name: 'contactType', label: 'Type', required: true, max: 50, placeholder: 'Email, Phone, Location' },
  { name: 'contactValue', label: 'Value', required: true, max: 500, full: true },
  order, live,
];
export const ContactPanel = () => (
  <ResourceManager singular="Contact detail" plural="Contact details" api={resources.contactDetails} idKey="contactId"
    fields={contactFields} intro="How visitors can reach you."
    card={(i) => ({ title: i.contactType, subtitle: i.contactValue })} />
);

/* ---------- Projects ---------- */
const projectFields = [
  { name: 'title', label: 'Title', required: true, full: true, max: 255 },
  { name: 'description', label: 'Overview', type: 'textarea', full: true },
  { name: 'problemStatement', label: 'The problem', type: 'textarea', rows: 3, full: true },
  { name: 'solutionSummary', label: 'The solution', type: 'textarea', rows: 3, full: true },
  { name: 'impactSummary', label: 'The impact', type: 'textarea', rows: 3, full: true },
  { name: 'startDate', label: 'Start date', type: 'date' },
  { name: 'endDate', label: 'End date', type: 'date' },
  { name: 'projectUrl', label: 'Live link', type: 'url', placeholder: 'https://' },
  { name: 'githubUrl', label: 'Code link', type: 'url', placeholder: 'https://github.com/…' },
  { name: 'thumbnailMediaId', label: 'Cover image (dark mode, also the default)', type: 'media', mediaKind: 'image', full: true },
  { name: 'thumbnailLightMediaId', label: 'Cover image for light mode (optional)', type: 'media', mediaKind: 'image', full: true },
  { name: 'featured', label: 'Feature this project', type: 'checkbox', default: false },
  order, live,
];
export const ProjectsPanel = () => (
  <ResourceManager singular="Project" plural="Projects" api={resources.projects} idKey="projectId" fields={projectFields}
    intro="Case studies. After saving a project, use Details to add technologies and results."
    card={(i) => ({
      title: i.title,
      subtitle: range(i.startDate, i.endDate),
      body: i.description || i.impactSummary,
      chips: [i.featured && 'Featured', ...(i.technologies || []).slice(0, 4).map((t) => t.technologyName)],
      thumb: i.thumbnailUrl,
    })}
    actions={(it, { reload }) => <ProjectDetails project={it} onChanged={reload} />} />
);

const techFields = [
  { name: 'technologyName', label: 'Name', required: true },
  { name: 'technologyType', label: 'Type', placeholder: 'Language, Tool, Cloud…' },
];
export const TechnologiesPanel = () => (
  <ResourceManager singular="Technology" plural="Technologies" api={resources.technologies} idKey="technologyId"
    fields={techFields} needsProfile={false} activeKey={null} sortKey="technologyId"
    intro="The tools and languages you attach to projects."
    card={(i) => ({ title: i.technologyName, subtitle: i.technologyType })} />
);

/* ---------- Blog ---------- */
const blogFields = [
  { name: 'title', label: 'Title', required: true, full: true, max: 255 },
  { name: 'slug', label: 'Address (slug)', full: true, max: 255, slugFrom: 'title', hint: 'Left empty, it is made from the title.' },
  { name: 'summary', label: 'Summary', type: 'textarea', rows: 3, full: true },
  { name: 'content', label: 'Post', type: 'textarea', rows: 14, required: true, full: true },
  { name: 'coverMediaId', label: 'Cover image (dark mode, also the default)', type: 'media', mediaKind: 'image', full: true },
  { name: 'coverLightMediaId', label: 'Cover image for light mode (optional)', type: 'media', mediaKind: 'image', full: true },
  { name: 'publicationStatus', label: 'Status', type: 'select', required: true, default: 'DRAFT',
    options: [{ value: 'DRAFT', label: 'Draft' }, { value: 'PUBLISHED', label: 'Published' }, { value: 'ARCHIVED', label: 'Archived' }] },
  order, live,
];
const STATUS = { DRAFT: 'Draft', PUBLISHED: 'Published', ARCHIVED: 'Archived' };
export const BlogPanel = () => (
  <ResourceManager singular="Post" plural="Posts" api={resources.blogs} idKey="blogId" fields={blogFields}
    carry={['publishedAt']} sortKey="displayOrder" addLabel="Write a post"
    intro="Only posts that are Published and Visible appear on the public blog."
    card={(i) => ({
      title: i.title,
      subtitle: [STATUS[i.publicationStatus], i.publishedAt && formatDate(i.publishedAt)].filter(Boolean).join(' · '),
      body: i.summary,
      chips: [...(i.categories || []).map((c) => c.categoryName), ...(i.tags || []).map((t) => `#${t.tagName}`)],
      thumb: i.coverImageUrl,
    })}
    actions={(it, { reload }) => <BlogDetails post={it} onChanged={reload} />} />
);

const catFields = [
  { name: 'categoryName', label: 'Name', required: true, max: 100 },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3, full: true },
  live,
];
export const BlogCategoriesPanel = () => (
  <ResourceManager singular="Category" plural="Categories" api={resources.blogCategories} idKey="blogCategoryId"
    fields={catFields} needsProfile={false} sortKey="blogCategoryId"
    intro="Broad topics for your posts, such as Learning or Data engineering."
    card={(i) => ({ title: i.categoryName, body: i.description })} />
);

export const BlogTagsPanel = () => (
  <ResourceManager singular="Tag" plural="Tags" api={resources.blogTags} idKey="blogTagId"
    fields={[{ name: 'tagName', label: 'Tag', required: true, max: 100 }]} needsProfile={false} activeKey={null} sortKey="blogTagId"
    intro="Short labels for finer topics, such as sql or python."
    card={(i) => ({ title: `#${i.tagName}` })} />
);

/* ---------- Website settings ---------- */
const settingFields = [
  { name: 'settingKey', label: 'Key', required: true, max: 150, hint: 'Letters, numbers, dots, dashes, underscores.' },
  { name: 'settingValue', label: 'Value', type: 'textarea', rows: 3, full: true },
  { name: 'description', label: 'What it is for', max: 255, full: true },
  { name: 'isPublic', label: 'Visitors can read this setting', type: 'checkbox', default: true },
];
export const SettingsPanel = () => (
  <ResourceManager singular="Setting" plural="Settings" api={resources.settings} idKey="settingId" fields={settingFields}
    needsProfile={false} activeKey="isPublic" activeLabels={['Public', 'Private']} sortKey="settingId"
    intro="Site-wide values such as the site title or footer text."
    card={(i) => ({ title: i.settingKey, subtitle: i.description, body: i.settingValue })} />
);

/* ---------- Profile ---------- */
const profileFields = [
  { name: 'fullName', label: 'Full name', required: true, max: 200 },
  { name: 'professionalTitle', label: 'Professional title', max: 200, placeholder: 'Data Analytics Team Lead' },
  { name: 'email', label: 'Public email', type: 'email', max: 255 },
  { name: 'phone', label: 'Phone', type: 'tel', max: 30 },
  { name: 'location', label: 'Location', max: 255, placeholder: 'Bengaluru, India' },
  { name: 'shortDescription', label: 'Short introduction', type: 'textarea', rows: 4, full: true, hint: 'The line under your name on the home page.' },
  { name: 'profileImageId', label: 'Profile photo', type: 'media', mediaKind: 'image' },
  { name: 'resumeMediaId', label: 'Resume file', type: 'media', mediaKind: 'document' },
  { name: 'active', label: 'Show this profile on the public site', type: 'checkbox' },
];
export function ProfilesPanel() {
  const { reload } = useAdmin();
  return (
    <ResourceManager singular="Profile" plural="Profiles" api={profiles} idKey="profileId" fields={profileFields}
      needsProfile={false} sortKey="profileId" activeKey="active" onChange={reload}
      deleteNote="Content linked to this profile (about, skills, projects and so on) may be deleted with it."
      intro="Your main details. Fill in the form to create your profile; it appears below as a card you can edit, hide or delete."
      card={(i) => ({
        title: i.fullName,
        subtitle: [i.professionalTitle, i.location].filter(Boolean).join(' · '),
        body: i.shortDescription,
        chips: [i.email, i.phone],
        thumb: i.profileImageUrl,
      })} />
  );
}
