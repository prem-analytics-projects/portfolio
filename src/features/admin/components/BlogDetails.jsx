import { useEffect, useState } from 'react';
import { FiTag, FiX } from 'react-icons/fi';
import Modal from '../../../components/feedback/Modal';
import Button from '../../../components/common/Button/Button';
import { useToast } from '../../../components/feedback/ToastProvider';
import { parseError } from '../../../services/api/client';
import { blogLinks, resources } from '../../../services/api/adminApi';

// Pick the categories and tags for one post.
export default function BlogDetails({ post, onChanged }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <FiTag aria-hidden="true" style={{ marginRight: 6 }} /> Topics
      </Button>
      {open && <TopicsModal post={post} onClose={() => { setOpen(false); onChanged?.(); }} />}
    </>
  );
}

function TopicsModal({ post, onClose }) {
  const toast = useToast();
  const api = blogLinks(post.blogId);
  const [cats, setCats] = useState(post.categories || []);
  const [tags, setTags] = useState(post.tags || []);
  const [allCats, setAllCats] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([resources.blogCategories.list(), resources.blogTags.list()])
      .then(([c, t]) => { setAllCats(c || []); setAllTags(t || []); })
      .catch((ex) => toast.error(parseError(ex).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(fn) {
    setBusy(true);
    try { await fn(); } catch (ex) { toast.error(parseError(ex).message); } finally { setBusy(false); }
  }

  const addCat = (c) => run(async () => { await api.addCategory(c.blogCategoryId); setCats((p) => [...p, { blogCategoryId: c.blogCategoryId, categoryName: c.categoryName }]); });
  const delCat = (id) => run(async () => { await api.removeCategory(id); setCats((p) => p.filter((x) => x.blogCategoryId !== id)); });
  const addTag = (t) => run(async () => { await api.addTag(t.blogTagId); setTags((p) => [...p, { blogTagId: t.blogTagId, tagName: t.tagName }]); });
  const delTag = (id) => run(async () => { await api.removeTag(id); setTags((p) => p.filter((x) => x.blogTagId !== id)); });

  const freeCats = allCats.filter((c) => !cats.some((x) => x.blogCategoryId === c.blogCategoryId));
  const freeTags = allTags.filter((t) => !tags.some((x) => x.blogTagId === t.blogTagId));

  return (
    <Modal title={`${post.title} · topics`} onClose={onClose} busy={busy} wide footer={<Button onClick={onClose}>Done</Button>}>
      <section className="dsec">
        <h3>Categories</h3>
        <ul className="chips-list">
          {cats.length === 0 && <li className="muted small">None selected.</li>}
          {cats.map((c) => (
            <li key={c.blogCategoryId} className="tag tag--x">{c.categoryName}
              <button type="button" aria-label={`Remove ${c.categoryName}`} disabled={busy} onClick={() => delCat(c.blogCategoryId)}><FiX aria-hidden="true" /></button></li>
          ))}
        </ul>
        {freeCats.length > 0 && (
          <ul className="chips-list chips-list--pick" aria-label="Available categories">
            {freeCats.map((c) => <li key={c.blogCategoryId}><button type="button" className="chip" disabled={busy} onClick={() => addCat(c)}>+ {c.categoryName}</button></li>)}
          </ul>
        )}
        {allCats.length === 0 && <p className="muted small">Create categories in the Categories tab first.</p>}
      </section>
      <section className="dsec">
        <h3>Tags</h3>
        <ul className="chips-list">
          {tags.length === 0 && <li className="muted small">None selected.</li>}
          {tags.map((t) => (
            <li key={t.blogTagId} className="tag tag--x">#{t.tagName}
              <button type="button" aria-label={`Remove ${t.tagName}`} disabled={busy} onClick={() => delTag(t.blogTagId)}><FiX aria-hidden="true" /></button></li>
          ))}
        </ul>
        {freeTags.length > 0 && (
          <ul className="chips-list chips-list--pick" aria-label="Available tags">
            {freeTags.map((t) => <li key={t.blogTagId}><button type="button" className="chip" disabled={busy} onClick={() => addTag(t)}>+ #{t.tagName}</button></li>)}
          </ul>
        )}
        {allTags.length === 0 && <p className="muted small">Create tags in the Tags tab first.</p>}
      </section>
    </Modal>
  );
}
