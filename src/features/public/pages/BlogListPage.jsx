import { useMemo, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { usePortfolio } from '../PortfolioContext';
import { PostCard } from '../sections/Writing';
import { PageState } from './HomePage';

export default function BlogListPage() {
  const { status, profile, data, settings } = usePortfolio();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');

  const posts = data.blogs || [];
  const topics = useMemo(() => {
    const m = new Map();
    posts.forEach((p) => {
      (p.categories || []).forEach((c) => m.set(`c${c.blogCategoryId}`, { key: `c${c.blogCategoryId}`, label: c.categoryName }));
      (p.tags || []).forEach((t) => m.set(`t${t.blogTagId}`, { key: `t${t.blogTagId}`, label: `#${t.tagName}` }));
    });
    return [...m.values()];
  }, [posts]);

  const shown = posts.filter((p) => {
    const text = `${p.title} ${p.summary || ''}`.toLowerCase();
    const inTopic = !topic || (p.categories || []).some((c) => `c${c.blogCategoryId}` === topic) || (p.tags || []).some((t) => `t${t.blogTagId}` === topic);
    return inTopic && (!q.trim() || text.includes(q.trim().toLowerCase()));
  });

  if (status !== 'ready' || !profile) return <PageState />;

  return (
    <section className="page" aria-labelledby="blog-h">
      <div className="wrap wrap--narrow">
        <h1 id="blog-h" className="page__title">Blog</h1>
        <p className="page__lead">{settings['blog.intro'] || 'Notes on what I am learning in data and technology.'}</p>

        {posts.length > 0 && (
          <div className="blog-tools">
            <div className="search">
              <FiSearch aria-hidden="true" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts" aria-label="Search posts" />
            </div>
            {topics.length > 0 && (
              <ul className="chips chips--pick" aria-label="Filter by topic">
                <li><button type="button" aria-pressed={!topic} className={!topic ? 'is-on' : ''} onClick={() => setTopic('')}>All</button></li>
                {topics.map((t) => (
                  <li key={t.key}><button type="button" aria-pressed={topic === t.key} className={topic === t.key ? 'is-on' : ''} onClick={() => setTopic(t.key)}>{t.label}</button></li>
                ))}
              </ul>
            )}
          </div>
        )}

        {posts.length === 0 ? (
          <p className="empty">No posts yet. New writing will appear here.</p>
        ) : shown.length === 0 ? (
          <p className="empty">No posts match that search.</p>
        ) : (
          <div className="grid grid--one">{shown.map((p) => <PostCard key={p.blogId} post={p} />)}</div>
        )}
      </div>
    </section>
  );
}
