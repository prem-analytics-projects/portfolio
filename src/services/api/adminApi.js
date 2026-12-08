import { api } from './client';

const A = '/api/v1/admin';

// Same five calls for every portfolio resource.
export const crud = (path) => ({
  list: (params) => api.get(`${A}/${path}`, { params }).then((r) => r.data),
  create: (body) => api.post(`${A}/${path}`, body).then((r) => r.data),
  update: (id, body) => api.put(`${A}/${path}/${id}`, body).then((r) => r.data),
  remove: (id) => api.delete(`${A}/${path}/${id}`).then((r) => r.data),
});

export const resources = {
  about: crud('about-content'),
  skills: crud('skills'),
  skillCategories: crud('skill-categories'),
  experiences: crud('experiences'),
  companies: crud('companies'),
  educations: crud('educations'),
  projects: crud('projects'),
  technologies: crud('technologies'),
  blogs: crud('blogs'),
  blogCategories: crud('blog-categories'),
  blogTags: crud('blog-tags'),
  socialLinks: crud('social-links'),
  contactDetails: crud('contact-details'),
  languages: crud('languages'),
  settings: crud('website-settings'),
};

// Profiles come back as a page, so unwrap the list.
// search is sent as an empty string on purpose: the backend query fails on PostgreSQL when it is missing (null).
export const profiles = {
  list: () => api.get(`${A}/profiles`, { params: { page: 0, size: 50, search: '' } }).then((r) => r.data.content || []),
  create: (body) => api.post(`${A}/profiles`, body).then((r) => r.data),
  update: (id, body) => api.put(`${A}/profiles/${id}`, body).then((r) => r.data),
  remove: (id) => api.delete(`${A}/profiles/${id}`).then((r) => r.data),
};

export const fetchDashboard = () => api.get(`${A}/dashboard`).then((r) => r.data?.data || r.data);

// Contact inbox
export const messages = {
  list: () => api.get(`${A}/contact-messages`).then((r) => r.data),
  update: (id, body) => api.put(`${A}/contact-messages/${id}`, body).then((r) => r.data),
};

// Media library
export const media = {
  list: () => api.get(`${A}/media`).then((r) => r.data),
  upload: (file, altText) => {
    const form = new FormData();
    form.append('file', file);
    if (altText) form.append('altText', altText);
    return api.post(`${A}/media/upload`, form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
  },
  remove: (id) => api.delete(`${A}/media/${id}`).then((r) => r.data),
};
export const mediaSrc = (url) => (!url ? '' : /^https?:/.test(url) ? url : `${api.defaults.baseURL || ''}${url}`);

// Things that hang off one project or one blog post.
export const projectLinks = {
  technologies: (id) => ({
    list: () => api.get(`${A}/projects/${id}/technologies`).then((r) => r.data),
    add: (technologyId) => api.post(`${A}/projects/${id}/technologies`, { technologyId }).then((r) => r.data),
    remove: (technologyId) => api.delete(`${A}/projects/${id}/technologies/${technologyId}`),
  }),
  metrics: (id) => ({
    list: () => api.get(`${A}/projects/${id}/impact-metrics`).then((r) => r.data),
    add: (body) => api.post(`${A}/projects/${id}/impact-metrics`, { ...body, projectId: id }).then((r) => r.data),
    remove: (metricId) => api.delete(`${A}/projects/${id}/impact-metrics/${metricId}`),
  }),
};
export const blogLinks = (id) => ({
  addCategory: (blogCategoryId) => api.post(`${A}/blogs/${id}/categories`, { blogCategoryId }).then((r) => r.data),
  removeCategory: (cid) => api.delete(`${A}/blogs/${id}/categories/${cid}`),
  addTag: (blogTagId) => api.post(`${A}/blogs/${id}/tags`, { blogTagId }).then((r) => r.data),
  removeTag: (tid) => api.delete(`${A}/blogs/${id}/tags/${tid}`),
});

// Gallery images of one project
export const projectGallery = (id) => ({
  list: () => api.get(`${A}/projects/${id}/media`).then((r) => r.data),
  add: (body) => api.post(`${A}/projects/${id}/media`, body).then((r) => r.data),
  remove: (projectMediaId) => api.delete(`${A}/projects/${id}/media/${projectMediaId}`),
});
