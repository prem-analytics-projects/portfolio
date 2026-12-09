import axios from 'axios';

// Visitors are not signed in, so these calls use a plain client with no token attached.
const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const http = axios.create({ baseURL: base, timeout: 15000 });
const P = '/api/v1/public';

const get = (path, params) => http.get(`${P}/${path}`, { params }).then((r) => r.data);
// One empty or failing table must not break the whole page.
const soft = (promise, fallback = []) => promise.then((d) => d ?? fallback).catch(() => fallback);

export const mediaSrc = (url) => (!url ? '' : /^https?:/i.test(url) ? url : `${base}${url}`);

const byOrder = (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0);

async function loadFor(profile) {
  const params = { profileId: profile.profileId };
  const [about, skills, categories, experiences, education, projects, languages, social, contacts, blogs] =
    await Promise.all([
      soft(get('about-content', params)),
      soft(get('skills', params)),
      soft(get('skill-categories')),
      soft(get('experiences', params)),
      soft(get('educations', params)),
      soft(get('projects', params)),
      soft(get('languages', params)),
      soft(get('social-links', params)),
      soft(get('contact-details', params)),
      soft(get('blogs', params)),
    ]);
  return {
    about: [...about].sort(byOrder),
    skills: [...skills].sort(byOrder),
    categories: [...categories].sort(byOrder),
    experiences: [...experiences].sort(byOrder),
    education: [...education].sort(byOrder),
    projects: [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || byOrder(a, b)),
    languages: [...languages].sort(byOrder),
    social: [...social].sort(byOrder),
    contacts: [...contacts].sort(byOrder),
    blogs: [...blogs].sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)),
  };
}

const weight = (d) => ['about', 'skills', 'experiences', 'education', 'projects', 'languages', 'social', 'contacts', 'blogs']
  .reduce((n, k) => n + (d[k]?.length || 0), 0);

export async function loadPortfolio() {
  const page = await get('profiles', { page: 0, size: 20 });
  const profiles = page.content || [];
  const settingsList = await soft(get('website-settings'));
  const settings = Object.fromEntries(settingsList.map((s) => [s.settingKey, s.settingValue]));
  if (!profiles.length) return { profile: null, settings, data: {} };

  // Normally there is one profile. If test profiles exist, show the one that actually has content.
  const loaded = await Promise.all(profiles.map(async (p) => ({ profile: p, data: await loadFor(p) })));
  const best = loaded.reduce((a, b) => (weight(b.data) > weight(a.data) ? b : a));
  return { profile: best.profile, settings, data: best.data };
}

export const sendMessage = (body) => http.post(`${P}/contact-messages`, body).then((r) => r.data);

// Chat box. The server answers only from public portfolio data and limits how often it can be called.
export const askChat = (message, history = []) => http.post(`${P}/chat`, { message, history }).then((r) => r.data);
