import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, setSessionExpiredHandler } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // undefined: still checking. null: logged out.
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
    api
      .currentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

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
    [user],
  );

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
