import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { useAuth } from "./AuthContext";

type ContentEntry = {
  data: unknown;
  status: "idle" | "loading" | "loaded" | "error";
  error?: string | null;
  fallback?: unknown;
};

type ContentMap = Record<string, ContentEntry>;

type ContentContextValue = {
  entries: ContentMap;
  loadContent: (key: string, fallback?: unknown) => Promise<void>;
  refreshContent: (key: string) => Promise<void>;
  updateContent: (key: string, data: unknown) => Promise<void>;
  setLocalContent: (key: string, data: unknown) => void;
};

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

async function requestJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    let message = response.statusText || "İşlem gerçekleştirilemedi";
    try {
      const data = (await response.json()) as { message?: string; error?: string };
      message = data.message ?? data.error ?? message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export function ContentProvider({ children }: PropsWithChildren) {
  const { tokens } = useAuth();
  const [entries, setEntries] = useState<ContentMap>({});
  const pendingFetches = useRef<Set<string>>(new Set());

  const loadContent = useCallback(
    async (key: string, fallback?: unknown) => {
      setEntries((prev) => {
        const current = prev[key];
        if (current && current.status === "loading") {
          return prev;
        }
        return {
          ...prev,
          [key]: {
            data: current?.data ?? fallback ?? null,
            status: "loading",
            error: null,
            fallback,
          },
        };
      });

      if (pendingFetches.current.has(key)) {
        return;
      }
      pendingFetches.current.add(key);

      try {
        const result = await requestJson<{ content?: { data: unknown } }>(`/api/v1/content/${encodeURIComponent(key)}`);
        const data = result.content?.data ?? fallback ?? null;
        setEntries((prev) => ({
          ...prev,
          [key]: {
            data,
            status: "loaded",
            error: null,
            fallback: prev[key]?.fallback ?? fallback,
          },
        }));
      } catch (error) {
        const message = error instanceof Error ? error.message : "İçerik yüklenemedi";
        setEntries((prev) => ({
          ...prev,
          [key]: {
            data: prev[key]?.data ?? fallback ?? null,
            status: "error",
            error: message,
            fallback: prev[key]?.fallback ?? fallback,
          },
        }));
      } finally {
        pendingFetches.current.delete(key);
      }
    },
    [],
  );

  const refreshContent = useCallback(
    async (key: string) => {
      const fallback = entries[key]?.fallback;
      await loadContent(key, fallback);
    },
    [entries, loadContent],
  );

  const setLocalContent = useCallback((key: string, data: unknown) => {
    setEntries((prev) => ({
      ...prev,
      [key]: {
        data,
        status: "loaded",
        error: null,
        fallback: prev[key]?.fallback,
      },
    }));
  }, []);

  const updateContent = useCallback(
    async (key: string, data: unknown) => {
      if (!tokens?.accessToken) {
        throw new Error("İçerik düzenlemek için giriş yapmalısınız.");
      }
      await requestJson<{ content?: { data: unknown } }>(`/api/v1/content/${encodeURIComponent(key)}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data }),
      });
      setLocalContent(key, data);
    },
    [setLocalContent, tokens?.accessToken],
  );

  const value = useMemo<ContentContextValue>(
    () => ({
      entries,
      loadContent,
      refreshContent,
      updateContent,
      setLocalContent,
    }),
    [entries, loadContent, refreshContent, updateContent, setLocalContent],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContentContext() {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error("useContentContext must be used within a ContentProvider");
  }
  return context;
}

export type UseContentOptions<T> = {
  key: string;
  fallback: T;
};

export type UseContentResult<T> = {
  data: T;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  save: (next: T) => Promise<void>;
  setLocal: (next: T) => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useContent<T>(key: string, fallback: T): UseContentResult<T> {
  const { entries, loadContent, refreshContent, updateContent, setLocalContent } = useContentContext();
  const entry = entries[key];

  useEffect(() => {
    if (!entry) {
      void loadContent(key, fallback);
    } else if (entry.status === "idle") {
      void loadContent(key, entry.fallback ?? fallback);
    } else if (entry.fallback !== fallback && entry.status !== "loading") {
      // update fallback reference to latest default
      setLocalContent(key, entry.data ?? fallback);
    }
  }, [entry, fallback, key, loadContent, setLocalContent]);

  const loading = !entry || entry.status === "loading" || entry.status === "idle";
  const error = entry?.status === "error" ? entry.error ?? "İçerik yüklenemedi" : null;
  const data = (entry?.data ?? fallback) as T;

  const refresh = useCallback(() => refreshContent(key), [key, refreshContent]);
  const save = useCallback((next: T) => updateContent(key, next), [key, updateContent]);
  const setLocal = useCallback((next: T) => setLocalContent(key, next), [key, setLocalContent]);

  return {
    data,
    loading,
    error,
    refresh,
    save,
    setLocal,
  };
}

