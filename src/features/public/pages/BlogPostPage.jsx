import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { usePortfolio } from '../PortfolioContext';
import { mediaSrc } from '../publicApi';
import { fullDate, readMinutes } from '../format';
import Markdown from '../Markdown';
import ThemedImage from '../ThemedImage';
import { PageState } from './HomePage';

export default function BlogPostPage() {
  const { slug } = useParams();
  const { status, profile, data } = usePortfolio();
  const post = (data.blogs || []).find((p) => p.slug === slug);

  useEffect(() => {
    if (post) document.title = `${post.title}, ${profile?.fullName || 'Blog'}`;
  }, [post, profile]);

  if (status !== 'ready' || !profile) return <PageState />;

  if (!post) {
    return (
      <div className="wrap wrap--narrow state state--msg">
        <h1>Post not found</h1>
        <p>This post may have been moved or is not published.</p>
        <Link to="/blog" className="pub-btn">Back to the blog</Link>
      </div>
    );
  }

  const cover = mediaSrc(post.coverImageUrl);
  const coverLight = mediaSrc(post.coverLightImageUrl);
  return (
    <article className="page article">
      <div className="wrap wrap--narrow">
        <Link to="/blog" className="inline-link"><FiArrowLeft aria-hidden="true" /> All posts</Link>
        <h1 className="page__title">{post.title}</h1>
        <p className="muted">{fullDate(post.publishedAt)}{post.publishedAt ? ', ' : ''}{readMinutes(post.content)} min read</p>
        {post.summary && <p className="page__lead">{post.summary}</p>}
        <ThemedImage className="article__cover" dark={cover} light={coverLight} />
        <Markdown text={post.content} />
        {((post.categories || []).length > 0 || (post.tags || []).length > 0) && (
          <ul className="chips article__tags" aria-label="Topics">
            {(post.categories || []).map((c) => <li key={`c${c.blogCategoryId}`}>{c.categoryName}</li>)}
            {(post.tags || []).map((t) => <li key={`t${t.blogTagId}`}>#{t.tagName}</li>)}
          </ul>
        )}
      </div>
    </article>
  );
}
