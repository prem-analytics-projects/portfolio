import { useCallback, useEffect, useMemo, useState } from 'react';
import Button from '../../../components/common/Button/Button';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import { useToast } from '../../../components/feedback/ToastProvider';
import { fetchPermissionMatrix, saveRolePermissions } from '../../../services/api/superAdminApi';
import { parseError } from '../../../services/api/client';
import { ROLE_LABEL } from '../../../utils/userHelpers';
import '../superAdmin.css';
import '../../admin/admin.css';

const key = (r, p) => `${r}:${p}`;

export default function PermissionsPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState(new Set());
  const [draft, setDraft] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const d = await fetchPermissionMatrix();
      const set = new Set((d.grants || []).map((g) => key(g.roleId, g.permissionId)));
      setData(d); setSaved(set); setDraft(new Set(set));
    } catch (ex) { setError(parseError(ex).message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const changedRoles = useMemo(() => {
    if (!data) return [];
    return data.roles.filter((r) => data.permissions.some((p) => saved.has(key(r.roleId, p.permissionId)) !== draft.has(key(r.roleId, p.permissionId))));
  }, [data, saved, draft]);

  const toggle = (r, p) => setDraft((prev) => {
    const next = new Set(prev); const k = key(r, p);
    if (next.has(k)) next.delete(k); else next.add(k);
    return next;
  });

  async function save() {
    setBusy(true);
    try {
      for (const r of changedRoles) {
        const ids = data.permissions.filter((p) => draft.has(key(r.roleId, p.permissionId))).map((p) => p.permissionId);
        await saveRolePermissions(r.roleId, ids);
      }
      toast.success('Permissions saved');
      await load();
    } catch (ex) { toast.error(parseError(ex).message); } finally { setBusy(false); }
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Roles &amp; permissions</h1>
          <p className="page__sub">
            Which permission each role holds. Super admin always has every permission. Note: the API currently decides
            access by role, so these settings are the record of intent until the backend enforces them key by key.
          </p>
        </div>
      </div>

      {loading ? <Skeleton height={360} radius={16} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <>
          <div className="matrix-wrap">
            <table className="matrix">
              <caption className="sr-only">Permissions by role</caption>
              <thead>
                <tr>
                  <th scope="col">Permission</th>
                  {data.roles.map((r) => <th key={r.roleId} scope="col">{ROLE_LABEL[r.roleName] || r.roleName}</th>)}
                </tr>
              </thead>
              <tbody>
                {data.permissions.map((p) => (
                  <tr key={p.permissionId}>
                    <th scope="row">
                      <code>{p.permissionKey}</code>
                      {p.description && <span className="desc">{p.description}</span>}
                    </th>
                    {data.roles.map((r) => {
                      const locked = r.roleName === 'SUPER_ADMIN';
                      const k = key(r.roleId, p.permissionId);
                      return (
                        <td key={r.roleId}>
                          <input type="checkbox" checked={locked || draft.has(k)} disabled={locked || busy}
                                 aria-label={`${ROLE_LABEL[r.roleName] || r.roleName} can ${p.permissionKey}`}
                                 onChange={() => toggle(r.roleId, p.permissionId)} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="save-bar">
            <span className="muted small">
              {changedRoles.length ? `Unsaved changes for ${changedRoles.map((r) => ROLE_LABEL[r.roleName] || r.roleName).join(', ')}.` : 'No unsaved changes.'}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button variant="ghost" size="sm" onClick={() => setDraft(new Set(saved))} disabled={!changedRoles.length || busy}>Discard</Button>
              <Button size="sm" onClick={save} loading={busy} disabled={!changedRoles.length}>Save changes</Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
