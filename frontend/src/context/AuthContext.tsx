import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CATEGORY_GROUP_OPTIONS, type CategoryGroup } from "../pages/categoryGroups";
import { useLanguage } from "./LanguageContext";

type Role = "SUPER_ADMIN" | "ADMIN" | "PROVIDER" | "CUSTOMER";

export type AuthenticatedUser = {
  id: string;
  email: string;
  role: Role;
  serviceAreas: CategoryGroup[];
  serviceExpertise: Record<CategoryGroup, string[]>;
  isEmployer: boolean;
  preferredLanguage?: string;
  profile: {
    firstName: string;
    lastName: string;
    province?: string | null;
    city?: string | null;
    district?: string | null;
    neighborhood?: string | null;
    addressLine?: string | null;
    postalCode?: string | null;
  } | null;
};

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type StoredUser = Omit<AuthenticatedUser, "serviceAreas" | "isEmployer" | "profile"> &
  Partial<Pick<AuthenticatedUser, "serviceAreas" | "serviceExpertise" | "isEmployer" | "profile">>;

type StoredAuthPayload = {
  user: StoredUser;
  tokens: AuthTokens;
};

type AuthModalMode = "login" | "register";

type AuthContextValue = {
  user: AuthenticatedUser | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  updateServiceExpertise: (payload: UpdateServiceExpertisePayload) => Promise<AuthenticatedUser>;
  logout: () => void;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  clearAuthError: () => void;
  error: string | null;
};

type RegisterPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  province: string;
  city: string;
  district?: string;
  addressLine: string;
  postalCode?: string;
  serviceAreas: CategoryGroup[];
  serviceExpertise: Record<CategoryGroup, string[]>;
  isEmployer: boolean;
  preferredLanguage?: string;
};

type UpdateServiceExpertisePayload = {
  serviceAreas: CategoryGroup[];
  serviceExpertise: Record<CategoryGroup, string[]>;
};

const LOCAL_STORAGE_KEY = "canadawork.auth";
const SESSION_STORAGE_KEY = "canadawork.auth.session";
const API_BASE = "/api/v1";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function decodeJwtExp(token: string): number | null {
  if (typeof globalThis === "undefined" || typeof globalThis.atob !== "function") {
    return null;
  }
  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return null;
    }
    const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const payload = globalThis.atob(padded);
    const data = JSON.parse(payload) as { exp?: number };
    return typeof data.exp === "number" ? data.exp : null;
  } catch {
    return null;
  }
}

async function requestJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    let message = response.statusText || "Bilinmeyen hata";
    try {
      const data = (await response.json()) as { message?: string; error?: string };
      message = data.message ?? data.error ?? message;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

function normalizeServiceExpertise(raw?: Partial<Record<CategoryGroup, string[]>>): Record<CategoryGroup, string[]> {
  return CATEGORY_GROUP_OPTIONS.reduce(
    (acc, option) => {
      const list = raw?.[option.value] ?? [];
      acc[option.value] = Array.isArray(list) ? list : [];
      return acc;
    },
    {} as Record<CategoryGroup, string[]>,
  );
}

function normalizeUser(raw: StoredUser): AuthenticatedUser {
  return {
    ...raw,
    serviceAreas: raw.serviceAreas ?? [],
    serviceExpertise: normalizeServiceExpertise(raw.serviceExpertise as Partial<Record<CategoryGroup, string[]>>),
    isEmployer: raw.isEmployer ?? false,
    profile: raw.profile ?? null,
  };
}

function readStoredAuth(storage: Storage, key: string): StoredAuthPayload | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as StoredAuthPayload;
  } catch (storageError) {
    console.error("Auth storage okunamadı:", storageError);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>("login");
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Get language context to update language when user logs in
  let languageContext: { setLanguage: (lang: string) => void } | null = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const langCtx = useLanguage();
    languageContext = langCtx;
  } catch {
    // LanguageContext might not be available, that's okay
  }
  
  // Update language when user changes
  useEffect(() => {
    if (user?.preferredLanguage && languageContext) {
      languageContext.setLanguage(user.preferredLanguage);
    }
  }, [user?.preferredLanguage, languageContext]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const fromLocal = readStoredAuth(window.localStorage, LOCAL_STORAGE_KEY);
    const initial = fromLocal ?? readStoredAuth(window.sessionStorage, SESSION_STORAGE_KEY);
    if (initial) {
      setUser(normalizeUser(initial.user));
      setTokens(initial.tokens);
    }
    setIsLoading(false);
  }, []);

  const persistState = useCallback(
    (nextUser: AuthenticatedUser | null, nextTokens: AuthTokens | null, options?: { remember?: boolean }) => {
      if (nextUser && nextTokens) {
        const normalizedUser = normalizeUser(nextUser);
      setUser(normalizedUser);
      setTokens(nextTokens);
      if (typeof window === "undefined") {
        return;
      }
      const remember = options?.remember ?? true;
        const payload: StoredAuthPayload = { user: normalizedUser, tokens: nextTokens };
        const targetStorage = remember ? window.localStorage : window.sessionStorage;
        const targetKey = remember ? LOCAL_STORAGE_KEY : SESSION_STORAGE_KEY;
        targetStorage.setItem(targetKey, JSON.stringify(payload));
        const otherStorage = remember ? window.sessionStorage : window.localStorage;
        const otherKey = remember ? SESSION_STORAGE_KEY : LOCAL_STORAGE_KEY;
        otherStorage.removeItem(otherKey);
      } else {
        setUser(null);
        setTokens(null);
        if (typeof window !== "undefined") {
        window.localStorage.removeItem(LOCAL_STORAGE_KEY);
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        }
      }
    },
    [],
  );

  const refreshSession = useCallback(async () => {
    if (!tokens?.refreshToken) {
      return;
    }
    try {
      const data = await requestJson<{ accessToken: string; refreshToken: string }>(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });
      const remember =
        typeof window !== "undefined" ? Boolean(window.localStorage.getItem(LOCAL_STORAGE_KEY)) : true;
      persistState(user, { accessToken: data.accessToken, refreshToken: data.refreshToken }, { remember });
    } catch (refreshError) {
      console.warn("Auth refresh failed", refreshError);
      persistState(null, null);
      setAuthModalMode("login");
      setIsAuthModalOpen(true);
      setError("Oturum süreniz doldu. Lütfen tekrar giriş yapın.");
    }
  }, [persistState, setAuthModalMode, setError, setIsAuthModalOpen, tokens?.refreshToken, user]);

  const scheduleTokenRefresh = useCallback(
    (nextTokens: AuthTokens | null) => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      if (typeof window === "undefined" || !nextTokens?.accessToken) {
        return;
      }
      const exp = decodeJwtExp(nextTokens.accessToken);
      const now = Date.now();
      if (!exp) {
        refreshTimerRef.current = setTimeout(() => {
          void refreshSession();
        }, 10 * 60 * 1000);
        return;
      }
      const refreshAt = exp * 1000 - 60 * 1000;
      if (refreshAt <= now) {
        void refreshSession();
        return;
      }
      const delay = Math.max(refreshAt - now, 5 * 1000);
      refreshTimerRef.current = setTimeout(() => {
        void refreshSession();
      }, delay);
    },
    [refreshSession],
  );

  useEffect(() => {
    scheduleTokenRefresh(tokens);
    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [scheduleTokenRefresh, tokens]);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const handleVisibilityChange = () => {
      if (document.hidden) {
        return;
      }
      if (!tokens?.accessToken) {
        return;
      }
      const exp = decodeJwtExp(tokens.accessToken);
      if (!exp || exp * 1000 - Date.now() <= 60 * 1000) {
        void refreshSession();
      } else {
        scheduleTokenRefresh(tokens);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [refreshSession, scheduleTokenRefresh, tokens]);

  const login = useCallback(
    async (email: string, password: string, remember = true) => {
      setError(null);
      try {
        const response = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        
        if (!response.ok) {
          let message = response.statusText || "Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.";
          try {
            const errorData = (await response.json()) as { message?: string; error?: string };
            message = errorData.message ?? errorData.error ?? message;
          } catch {
            // ignore JSON parse errors
          }
          const error = new Error(message);
          setError(message);
          throw error;
        }
        
        const data = (await response.json()) as { user: AuthenticatedUser; tokens: AuthTokens };
        persistState(data.user, data.tokens, { remember });
        
        // Set user's preferred language
        if (data.user.preferredLanguage && languageContext) {
          languageContext.setLanguage(data.user.preferredLanguage);
        }
        
        setIsAuthModalOpen(false);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.";
        setError(message);
        throw error; // Re-throw so AuthDialog can handle it
      }
    },
    [persistState, languageContext],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      setError(null);
      const data = await requestJson<{ user: AuthenticatedUser; tokens: AuthTokens }>(
        `${API_BASE}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      persistState(data.user, data.tokens, { remember: true });
      
      // Set user's preferred language
      if (data.user.preferredLanguage && languageContext) {
        languageContext.setLanguage(data.user.preferredLanguage);
      }
      
      setIsAuthModalOpen(false);
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/admin")) {
        window.location.assign("/uye-paneli");
      }
    },
    [persistState, languageContext],
  );

  const updateServiceExpertise = useCallback(
    async (payload: UpdateServiceExpertisePayload) => {
      if (!tokens?.accessToken) {
        throw new Error("Bu işlem için oturum açmanız gerekir.");
      }

      const remember =
        typeof window !== "undefined" ? Boolean(window.localStorage.getItem(LOCAL_STORAGE_KEY)) : true;

      const data = await requestJson<{ user: AuthenticatedUser }>(`${API_BASE}/auth/service-expertise`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      persistState(data.user, tokens, { remember });
      return data.user;
    },
    [persistState, tokens],
  );

  const logout = useCallback(() => {
    persistState(null, null);
    if (typeof window !== "undefined") {
      window.location.assign("/");
    }
  }, [persistState]);

  const openAuthModal = useCallback((mode: AuthModalMode = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
    setError(null);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setError(null);
  }, []);

  const clearAuthError = useCallback(() => setError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      tokens,
      isAuthenticated: Boolean(user && tokens),
      isLoading,
      login,
      register,
      updateServiceExpertise,
      logout,
      openAuthModal,
      closeAuthModal,
      isAuthModalOpen,
      authModalMode,
      error,
      clearAuthError,
    }),
    [
      authModalMode,
      closeAuthModal,
      error,
      isAuthModalOpen,
      isLoading,
      login,
      logout,
      updateServiceExpertise,
      openAuthModal,
      register,
      tokens,
      user,
      clearAuthError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

