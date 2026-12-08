import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { profiles } from '../../services/api/adminApi';
import { getSession } from '../../services/storage/session';
import { fullName } from '../../utils/userHelpers';
import { parseError } from '../../services/api/client';

const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);

// Every portfolio record belongs to a profile, so the dashboard loads it once and shares it.
export function AdminProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await profiles.list();
      setProfile(list.find((p) => p.active) || list[0] || null);
    } catch (ex) {
      setError(parseError(ex).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // One click: a first profile built from the signed-in account, editable later on the Profile page.
  const createFromAccount = useCallback(async () => {
    const u = getSession()?.user || {};
    const created = await profiles.create({
      fullName: fullName(u) || u.email || 'My portfolio',
      professionalTitle: null,
      email: u.email || null,
      phone: u.mobile || null,
      location: null,
      shortDescription: null,
      profileImageId: null,
      resumeMediaId: null,
      active: true,
    });
    setProfile(created);
    return created;
  }, []);

  const value = useMemo(
    () => ({ profile, profileId: profile?.profileId ?? null, loading, error, reload: load, setProfile, createFromAccount }),
    [profile, loading, error, load, createFromAccount]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
