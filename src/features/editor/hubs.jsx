import HubPage from '../admin/components/HubPage';
import MediaPanel from '../admin/pages/MediaPanel';
import { BlogCategoriesPanel, BlogPanel, BlogTagsPanel } from '../admin/sections';

const page = (title, subtitle, element) => () => <HubPage title={title} subtitle={subtitle} tabs={[{ key: 'main', label: title, element }]} />;

export const EditorPosts = page('Posts', 'Draft, edit and publish blog posts.', <BlogPanel />);
export const EditorCategories = page('Categories', 'Broad topics for posts.', <BlogCategoriesPanel />);
export const EditorTags = page('Tags', 'Short labels for finer topics.', <BlogTagsPanel />);
export const EditorMedia = page('Media', 'Cover images and files for your posts.', <MediaPanel />);
