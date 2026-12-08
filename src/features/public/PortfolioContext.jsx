import { createContext, useContext, useEffect, useState } from 'react';
import { loadPortfolio } from './publicApi';

const Ctx = createContext(null);
export const usePortfolio = () => useContext(Ctx);

export function PortfolioProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', profile: null, settings: {}, data: {} });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, status: 'loading' }));
    loadPortfolio()
      .then((r) => { if (live) setState({ status: 'ready', ...r }); })
      .catch(() => { if (live) setState({ status: 'error', profile: null, settings: {}, data: {} }); });
    return () => { live = false; };
  }, [attempt]);

  return <Ctx.Provider value={{ ...state, retry: () => setAttempt((n) => n + 1) }}>{children}</Ctx.Provider>;
}
