import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { loginRequest, setAuthToken, registerUnauthorizedHandler } from '../services/apiClient';

const AuthContext = createContext();
const STORAGE_KEY = 'frontend-app-auth';

function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.token) {
          setToken(parsed.token);
          setUser(parsed.user ?? null);
          setAuthToken(parsed.token);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsBootstrapping(false);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
      setAuthToken(null);
      localStorage.removeItem(STORAGE_KEY);
    });
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    setAuthToken(nextToken);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ token: nextToken, user: nextUser })
    );
  }, []);

  const login = useCallback(
    async ({ username, password, captchaToken }) => {
      const response = await loginRequest({ username, password, captchaToken });
      persistSession(response.token, response.user);
      return response;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setAuthToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({ token, user, login, logout, isBootstrapping }),
    [token, user, login, logout, isBootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext, AuthProvider };
