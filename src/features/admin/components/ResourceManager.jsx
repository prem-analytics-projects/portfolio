import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiEdit2, FiEye, FiEyeOff, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import Button from '../../../components/common/Button/Button';
import Badge from '../../../components/common/Badge/Badge';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import ConfirmDialog from '../../../components/feedback/ConfirmDialog';
import { useToast } from '../../../components/feedback/ToastProvider';
import { parseError } from '../../../services/api/client';
import { mediaSrc } from '../../../services/api/adminApi';
import { useAdmin } from '../AdminContext';
import InlineForm from './InlineForm';
import { toPayload } from './formUtils';

/*
  One screen that lists records as cards and adds / edits / shows-hides / deletes them.
  Each portfolio section is just a config for this component.

  api         { list, create, update, remove }
  idKey       name of the id field in the response
  fields      form fields (see FieldsForm)
  card(item, lookups) -> { title, subtitle?, body?, chips?, thumb? }
  activeKey   field that controls visibility ('active' by default, null if the record has none)
  carry       response fields to send back untouched on update
  lookups     { fieldName: { load, value, label } } options for dropdowns
  actions(item, { reload }) -> extra buttons on a card
*/
export default function ResourceManager({
  singular, plural, intro, api, idKey, fields, card, activeKey = 'active', activeLabels = ['Visible', 'Hidden'],
  carry = [], lookups: lookupConfig = {}, actions, needsProfile = true, defaults = {}, sortKey = 'displayOrder',
  addLabel, emptyText, onChange, deleteNote,
}) {
  const toast = useToast();
  const { profileId, loading: profileLoading, error: profileError, reload: reloadProfile, createFromAccount } = useAdmin();
  const [creatingProfile, setCreatingProfile] = useState(false);
  const noProfile = needsProfile && !profileLoading && !profileId && !profileError;

  const [items, setItems] = useState([]);
  const [lookupData, setLookupData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);   // null (adding) | item being edited
  const [deleting, setDeleting] = useState(null);
  const [query, setQuery] = useState('');
  const [show, setShow] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const formTop = useRef(null);
  const [formVersion, setFormVersion] = useState(0);

  // Most lists (experience, languages, contact details, education, projects, social links) require ?profileId=.
  const extra = useMemo(() => (needsProfile ? { profileId } : {}), [needsProfile, profileId]);

  const load = useCallback(async () => {
    if (needsProfile && !profileId) { setItems([]); setLoading(profileLoading); return; }
    setLoading(true);
    setError('');
    try {
      const entries = Object.entries(lookupConfig);
      const [list, ...opts] = await Promise.all([api.list(needsProfile ? { profileId } : undefined), ...entries.map(([, c]) => c.load())]);
      const data = {};
      entries.forEach(([name, c], i) => {
        data[name] = (opts[i] || []).map((o) => ({ value: String(o[c.value]), label: o[c.label] }));
      });
      setLookupData(data);
      setItems(Array.isArray(list) ? list : []);
    } catch (ex) {
      setError(parseError(ex).message);
    } finally {
      setLoading(false);
    }
    // the config objects are module constants, so this only runs once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, needsProfile, profileId, profileLoading]);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((it) => (show === 'all' || !activeKey ? true : show === 'on' ? it[activeKey] : !it[activeKey]))
      .filter((it) => !q || JSON.stringify(Object.values(it)).toLowerCase().includes(q))
      .sort((a, b) => (a[sortKey] ?? 0) - (b[sortKey] ?? 0) || a[idKey] - b[idKey]);
  }, [items, query, show, activeKey, sortKey, idKey]);

  async function makeProfile() {
    setCreatingProfile(true);
    try {
      await createFromAccount();
      toast.success('Profile created. You can edit it on the Profile page.');
    } catch (ex) {
      toast.error(parseError(ex).message);
    } finally {
      setCreatingProfile(false);
    }
  }

  async function save(values) {
    if (needsProfile && !profileId) {
      const e = new Error('no profile');
      e.response = { data: { message: 'Create your profile first, using the button above the form.' } };
      throw e;
    }
    const item = editing;
    const body = toPayload(fields, values, { extra, carry, item });
    if (item) await api.update(item[idKey], body);
    else await api.create(body);
    toast.success(item ? `${singular} updated` : `${singular} added`);
    setEditing(null);
    setFormVersion((v) => v + 1);
    load();
    onChange?.();
  }

  async function toggle(item) {
    setBusyId(item[idKey]);
    try {
      const values = {};
      fields.forEach((f) => { values[f.name] = item[f.name] ?? ''; });
      values[activeKey] = !item[activeKey];
      await api.update(item[idKey], toPayload(fields, values, { extra, carry, item }));
      toast.success(values[activeKey] ? `${singular} is now ${activeLabels[0].toLowerCase()}` : `${singular} is now ${activeLabels[1].toLowerCase()}`);
      await load();
      onChange?.();
    } catch (ex) {
      toast.error(parseError(ex).message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    try {
      await api.remove(deleting[idKey]);
      toast.success(`${singular} deleted`);
      setDeleting(null);
      load();
      onChange?.();
    } catch (ex) {
      toast.error(parseError(ex).message);
      setDeleting(null);
    }
  }

  const formTitle = editing ? `Edit ${singular.toLowerCase()}` : (addLabel || `Add ${singular.toLowerCase()}`);

  return (
    <section className="rm" aria-label={plural}>
      <p className="muted rm__intro">{intro}</p>

      {needsProfile && profileError && (
        <div className="callout callout--action" role="alert">
          <div><strong>Could not load your profile.</strong><p className="muted small">{profileError}</p></div>
          <Button size="sm" variant="ghost" onClick={reloadProfile}>Try again</Button>
        </div>
      )}

      {noProfile && (
        <div className="callout callout--action" role="status">
          <div>
            <strong>One step first: create your profile.</strong>
            <p className="muted small">Every record belongs to your profile. This makes one from your account name and email; you can change it later on the Profile page.</p>
          </div>
          <Button size="sm" onClick={makeProfile} loading={creatingProfile}>Create my profile</Button>
        </div>
      )}

      <div ref={formTop} className="rm__form">
        {!loading && (
          <InlineForm key={`${editing ? `edit-${editing[idKey]}` : 'new'}-${formVersion}`} title={formTitle} fields={fields} item={editing}
                      defaults={defaults} lookups={lookupData} onSubmit={save} onCancel={() => setEditing(null)}
                      submitLabel={editing ? 'Save changes' : (addLabel || `Add ${singular.toLowerCase()}`)} />
        )}
      </div>

      <h2 className="rm__list-title">Your {plural.toLowerCase()}{!loading && ` · ${items.length}`}</h2>

      {items.length > 4 && (
        <div className="rm__filters">
          <div className="search">
            <FiSearch aria-hidden="true" />
            <input type="search" placeholder={`Search ${plural.toLowerCase()}`} aria-label={`Search ${plural.toLowerCase()}`}
                   value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          {activeKey && (
            <div className="chips" role="group" aria-label="Show">
              {[['all', 'All'], ['on', activeLabels[0]], ['off', activeLabels[1]]].map(([v, l]) => (
                <button key={v} type="button" className={`chip ${show === v ? 'chip--on' : ''}`} aria-pressed={show === v}
                        onClick={() => setShow(v)}>{l}</button>
              ))}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="cards">{[0, 1, 2].map((i) => <Skeleton key={i} height={150} radius={16} />)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : visible.length === 0 ? (
        <EmptyState icon={<FiPlus />} title={items.length ? 'Nothing matches' : `No ${plural.toLowerCase()} yet`}
                    text={items.length ? 'Try a different search or filter.' : emptyText || `Fill in the form above and your first ${singular.toLowerCase()} appears here as a card.`} />
      ) : (
        <ul className="cards">
          {visible.map((it) => {
            const c = card(it, lookupData);
            const on = activeKey ? !!it[activeKey] : true;
            return (
              <li key={it[idKey]} className={`acard ${on ? '' : 'acard--off'}`}>
                <div className="acard__top">
                  {c.thumb && <img className="acard__thumb" src={mediaSrc(c.thumb)} alt="" loading="lazy" />}
                  <div className="acard__head">
                    <h3>{c.title}</h3>
                    {c.subtitle && <p className="muted small">{c.subtitle}</p>}
                  </div>
                  {activeKey && <Badge tone={on ? 'ok' : 'neutral'}>{on ? activeLabels[0] : activeLabels[1]}</Badge>}
                </div>
                {c.body && <p className="acard__body">{c.body}</p>}
                {c.chips?.length > 0 && (
                  <div className="acard__chips">{c.chips.filter(Boolean).map((t) => <span key={t} className="tag">{t}</span>)}</div>
                )}
                <div className="acard__actions">
                  <Button variant="ghost" size="sm" onClick={() => { setEditing(it); formTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                    <FiEdit2 aria-hidden="true" style={{ marginRight: 6 }} /> Edit
                  </Button>
                  {activeKey && (
                    <Button variant="ghost" size="sm" onClick={() => toggle(it)} loading={busyId === it[idKey]}>
                      {on ? <FiEyeOff aria-hidden="true" style={{ marginRight: 6 }} /> : <FiEye aria-hidden="true" style={{ marginRight: 6 }} />}
                      {on ? 'Hide' : 'Show'}
                    </Button>
                  )}
                  {actions?.(it, { reload: load })}
                  <Button variant="danger" size="sm" onClick={() => setDeleting(it)} aria-label={`Delete ${c.title}`}>
                    <FiTrash2 aria-hidden="true" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {deleting && (
        <ConfirmDialog title={`Delete this ${singular.toLowerCase()}?`} tone="danger" confirmLabel="Delete"
                       message={`"${card(deleting, lookupData).title}" will be removed for good. To keep it but hide it from the site, use Hide instead.${deleteNote ? ` ${deleteNote}` : ''}`}
                       onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
