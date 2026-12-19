import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { getCurrentUser, loginAccount, registerAccount } from '../api/auth.js';
import { AUTH_EXPIRED_EVENT } from '../api/client.js';
import { getApiErrorMessage } from '../utils/apiError.js';
import {
  clearStoredSession,
  getStoredToken,
  storeToken
} from '../utils/sessionStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshUser = useCallback(async () => {
    if (!getStoredToken()) {
      setUser(null);
      setError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        clearStoredSession();
        setUser(null);
      } else {
        setError(getApiErrorMessage(requestError));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleExpiredSession = () => {
      setUser(null);
      setError('');
      setLoading(false);
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpiredSession);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpiredSession);
  }, []);

  const signIn = useCallback(async (credentials) => {
    const session = await loginAccount(credentials);
    storeToken(session.token);
    setUser(session.user);
    setError('');
    return session.user;
  }, []);

  const signUp = useCallback(async (details) => {
    const session = await registerAccount(details);
    storeToken(session.token);
    setUser(session.user);
    setError('');
    return session.user;
  }, []);

  const signOut = useCallback(() => {
    clearStoredSession();
    setUser(null);
    setError('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
      refreshUser
    }),
    [user, loading, error, signIn, signUp, signOut, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
