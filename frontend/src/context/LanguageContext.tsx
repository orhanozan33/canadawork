import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

const LANGUAGE_STORAGE_KEY = "canadawork_language";
const DEFAULT_LANGUAGE = "en"; // İngilizce varsayılan dil

type LanguageContextType = {
  language: string;
  setLanguage: (language: string) => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>(() => {
    // Safely read saved language (SSR safe)
    try {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (saved) {
          return saved;
        }
      }
    } catch {
      // ignore localStorage errors
    }
    return DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    // Save to localStorage whenever language changes
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
        // Update document language attribute
        document.documentElement.lang = language;
        
        // Headless bot'u güncelle (eğer varsa)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((window as any).headlessBot && typeof (window as any).headlessBot.updateLanguage === "function") {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (window as any).headlessBot.updateLanguage(language);
        }
        
        // Custom event dispatch et
        window.dispatchEvent(new CustomEvent("languageChanged", { detail: { language } }));
      }
    } catch {
      // ignore localStorage errors
    }
  }, [language]);

  const setLanguage = (newLanguage: string) => {
    setLanguageState(newLanguage);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

