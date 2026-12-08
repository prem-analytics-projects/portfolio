import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../../services/api/superAdminApi';
import { parseError } from '../../services/api/client';
import { useToast } from '../../components/feedback/ToastProvider';
import { fullName, hasPendingUserRole, registrationState } from '../../utils/userHelpers';

const Ctx = createContext(null);
export const useSuperAdmin = () => useContext(Ctx);

export function SuperAdminProvider({ children }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState({});

  const load = useCallback(async (quiet = false) => {
    if (!quiet) { setLoading(true); setError(''); }
    try {
      setUsers(await api.fetchUsers());
    } catch (ex) {
      if (!quiet) setError(parseError(ex).message);
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Runs one change for one user, swaps in the updated record, and reports the result.
  const run = useCallback(async (user, work, okMessage) => {
    setBusy((b) => ({ ...b, [user.userId]: true }));
    try {
      const updated = await work();
      setUsers((list) => list.map((u) => (u.userId === updated.userId ? updated : u)));
      toast.success(okMessage);
      return true;
    } catch (ex) {
      toast.error(parseError(ex).message);
      load(true); // re-sync in case a multi-step change stopped half way
      return false;
    } finally {
      setBusy((b) => { const n = { ...b }; delete n[user.userId]; return n; });
    }
  }, [toast, load]);

  // Approve a waiting registration (or re-grant access) and give the user a role.
  const approve = useCallback((user, roleName) =>
    run(user, async () => {
      let result = user;
      if (hasPendingUserRole(user)) result = await api.approveUser(user.userId);
      if (roleName !== 'USER' || !hasPendingUserRole(user)) result = await api.setUserRole(user.userId, roleName);
      return result;
    }, `${fullName(user)} was approved.`), [run]);

  const reject = useCallback((user, reason) =>
    run(user, () => api.rejectUser(user.userId, reason), `${fullName(user)} was rejected.`), [run]);

  const changeRole = useCallback((user, roleName) =>
    run(user, () => api.setUserRole(user.userId, roleName), `${fullName(user)}'s role was updated.`), [run]);

  const changeStatus = useCallback((user, status) =>
    run(user, () => api.setUserStatus(user.userId, status), `${fullName(user)}'s account is now ${status.toLowerCase()}.`), [run]);

  const pendingCount = useMemo(() => users.filter((u) => registrationState(u) === 'pending').length, [users]);

  const value = useMemo(
    () => ({ users, loading, error, load, busy, pendingCount, approve, reject, changeRole, changeStatus }),
    [users, loading, error, load, busy, pendingCount, approve, reject, changeRole, changeStatus]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
