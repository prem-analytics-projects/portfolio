import { Link } from 'react-router-dom';
import Reveal from '../Reveal';
import { fullDate, readMinutes } from '../format';

const snippet = (t) => String(t || '').replace(/[#`*>_\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 130);

export function PostCard({ post }) {
  const topic = (post.categories || [])[0]?.categoryName;
  return (
    <article className="card">
      <span className="tag">{[topic, fullDate(post.publishedAt), `${readMinutes(post.content)} min read`].filter(Boolean).join(' · ')}</span>
      <h3 style={{ marginTop: 8 }}>{post.title}</h3>
      <p className="mute" style={{ margin: 0 }}>{post.summary || `${snippet(post.content)}…`}</p>
      <Link className="read" to={`/blog/${post.slug}`}>Read post</Link>
    </article>
  );
}

export default function Writing({ posts }) {
  return (
    <section id="writing" aria-labelledby="writing-h">
      <Reveal className="wrap">
        <h2 id="writing-h">Latest from the blog</h2>
        <div className="grid">{posts.slice(0, 3).map((p) => <PostCard key={p.blogId} post={p} />)}</div>
        <p><Link to="/blog" className="pub-btn" style={{ marginTop: 22 }}>All posts</Link></p>
      </Reveal>
    </section>
  );
}
