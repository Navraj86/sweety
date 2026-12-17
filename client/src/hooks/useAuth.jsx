import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setSessionExpiredHandler } from '../lib/api.js';
import { clearAnswers } from './useApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // undefined: still checking. null: logged out.
  const [user, setUserState] = useState(undefined);
  const setUser = useCallback((next) => {
    clearAnswers(); // one user must never see what was loaded for another
    setUserState(next);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
    api
      .currentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, [setUser]);

  const auth = useMemo(
    () => ({
      user,
      register: async (details) => setUser((await api.register(details)).user),
      login: async (details) => setUser((await api.login(details)).user),
      logout: async () => {
        await api.logout();
        setUser(null);
      },
    }),
    [user, setUser],
  );

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
