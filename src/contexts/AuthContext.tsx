import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import {
  clearRememberedSession,
  clearSession,
  readRememberedSession,
  readToken,
  readUser,
  writeRememberedSession,
  writeSession,
} from '../services/storage';
import type { SavedSession } from '../services/storage';
import type { User } from '../types/api';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  rememberedSession: SavedSession | null;
  hasRememberedSession: boolean;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
  login: (email: string, password: string, rememberAccess?: boolean) => Promise<void>;
  resumeRememberedSession: () => void;
  forgetRememberedSession: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(() => readUser());
  const [token, setToken] = useState<string | null>(() => readToken());
  const [rememberedSession, setRememberedSession] = useState<SavedSession | null>(() => readRememberedSession());
  const demoLoginEnabled = (import.meta.env.VITE_DEMO_LOGIN ?? 'true') === 'true';

  const login = useCallback(async (email: string, password: string, rememberAccess = false) => {
    try {
      const response = await authService.login(email, password);
      const tokenValue = response.data.accessToken ?? response.data.access_token;
      if (!tokenValue) {
        throw new Error('Login response did not include a JWT token');
      }
      writeSession(tokenValue, response.data.user);
      setToken(tokenValue);
      setUser(response.data.user);
      if (rememberAccess) {
        writeRememberedSession(tokenValue, response.data.user);
        setRememberedSession({ token: tokenValue, user: response.data.user });
      } else {
        clearRememberedSession();
        setRememberedSession(null);
      }
    } catch (error) {
      const hasHttpResponse = Boolean((error as { response?: unknown })?.response);
      if (!demoLoginEnabled || hasHttpResponse) {
        throw error;
      }

      const demoUser: User = {
        id: 'demo-admin',
        email,
        name: 'Demo Admin',
        role: 'admin',
      };
      writeSession('demo-token', demoUser);
      setToken('demo-token');
      setUser(demoUser);
      if (rememberAccess) {
        writeRememberedSession('demo-token', demoUser);
        setRememberedSession({ token: 'demo-token', user: demoUser });
      } else {
        clearRememberedSession();
        setRememberedSession(null);
      }
      toast.success('Backend unavailable. Signed in with demo mode.');
    }
  }, [demoLoginEnabled]);

  const resumeRememberedSession = useCallback(() => {
    if (!rememberedSession) {
      return;
    }

    writeSession(rememberedSession.token, rememberedSession.user);
    setToken(rememberedSession.token);
    setUser(rememberedSession.user);
  }, [rememberedSession]);

  const forgetRememberedSession = useCallback(() => {
    clearRememberedSession();
    setRememberedSession(null);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      rememberedSession,
      hasRememberedSession: Boolean(rememberedSession),
      isAuthenticated: !!token,
      hasRole: (role: string) => user?.role === role,
      login,
      resumeRememberedSession,
      forgetRememberedSession,
      logout,
    }),
    [user, token, rememberedSession, login, resumeRememberedSession, forgetRememberedSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
