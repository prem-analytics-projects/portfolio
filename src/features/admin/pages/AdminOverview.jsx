import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiCircle, FiRefreshCw } from 'react-icons/fi';
import Button from '../../../components/common/Button/Button';
import StatCard from '../../../components/common/StatCard/StatCard';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import { fetchDashboard } from '../../../services/api/adminApi';
import { parseError } from '../../../services/api/client';
import { getSession } from '../../../services/storage/session';
import '../../super-admin/superAdmin.css';

export default function AdminOverview() {
  const me = getSession()?.user;
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setStats((await fetchDashboard()).statistics || {}); }
    catch (ex) { setError(parseError(ex).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const n = (k) => Number(stats?.[k] ?? 0);
  const steps = stats && [
    { done: n('total_profiles') > 0, label: 'Create your profile', to: '/admin/profile' },
    { done: n('total_about_sections') > 0, label: 'Write your About me', to: '/admin/about' },
    { done: n('total_skills') > 0, label: 'Add your skills', to: '/admin/skills' },
    { done: n('total_experiences') > 0, label: 'Add your experience', to: '/admin/experience' },
    { done: n('total_education') > 0, label: 'Add your education', to: '/admin/education' },
    { done: n('total_projects') > 0, label: 'Add a project', to: '/admin/projects' },
    { done: n('published_blogs') > 0, label: 'Publish a blog post', to: '/admin/blog' },
  ];
  const left = steps ? steps.filter((s) => !s.done).length : 0;

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Hello{me?.firstName ? `, ${me.firstName}` : ''}</h1>
          <p className="page__sub">
            {loading ? 'Loading your content…' : left ? `${left} ${left === 1 ? 'step' : 'steps'} left to complete your portfolio.` : 'Your portfolio has every section filled in.'}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={load} disabled={loading}>
          <FiRefreshCw aria-hidden="true" style={{ marginRight: 8 }} /> Refresh
        </Button>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : loading ? (
        <div className="stats">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={104} radius={16} />)}</div>
      ) : (
        <>
          <div className="stats">
            <StatCard label="Projects" value={n('total_projects')} hint={`${n('active_projects')} visible`} to="/admin/projects" />
            <StatCard label="Skills" value={n('total_skills')} hint={`${n('active_skills')} visible`} to="/admin/skills" />
            <StatCard label="Blog posts" value={n('total_blogs')} hint={`${n('published_blogs')} published`} to="/admin/blog" />
            <StatCard label="New messages" value={n('new_contact_messages')} hint={`${n('total_contact_messages')} in total`} to="/admin/messages"
                      tone={n('new_contact_messages') ? 'warn' : undefined} />
            <StatCard label="Experience" value={n('total_experiences')} hint={`${n('total_education')} education`} to="/admin/experience" />
            <StatCard label="Files" value={n('active_media')} hint="in the library" to="/admin/media" />
          </div>

          <section className="panel panel--pad" aria-labelledby="setup-h">
            <h2 id="setup-h">Portfolio checklist</h2>
            <ul className="checklist">
              {steps.map((s) => (
                <li key={s.label} className={s.done ? 'done' : ''}>
                  {s.done ? <FiCheckCircle aria-hidden="true" /> : <FiCircle aria-hidden="true" />}
                  <Link to={s.to}>{s.label}</Link>
                  <span className="sr-only">{s.done ? ' (done)' : ' (to do)'}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
