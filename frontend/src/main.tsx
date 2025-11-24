import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./pages/mobile-responsive.css";
import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext";
import { AuthDialog } from "./components/AuthDialog";
import { EditModeProvider } from "./context/EditModeContext";
import { EditModeHost } from "./components/EditModeHost";
import { ContentProvider } from "./context/ContentContext";
import { LanguageProvider } from "./context/LanguageContext";
import { addTranslationToCache } from "./localization/commonTranslations";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Headless bot için global erişim
(window as any).addTranslationToCache = addTranslationToCache;

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

try {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <LanguageProvider>
          <AuthProvider>
            <EditModeProvider>
              <ContentProvider>
                <App />
                <EditModeHost />
                <AuthDialog />
              </ContentProvider>
            </EditModeProvider>
          </AuthProvider>
        </LanguageProvider>
      </ErrorBoundary>
    </StrictMode>,
  );
} catch (error) {
  console.error("Failed to render app:", error);
  rootElement.innerHTML = `
    <div style="padding: 40px 20px; font-family: sans-serif; max-width: 800px; margin: 0 auto; text-align: center;">
      <h1 style="color: #ef4444; margin-bottom: 20px;">Hata Oluştu</h1>
      <p style="margin-bottom: 20px; color: #6b7280;">Uygulama yüklenirken bir hata oluştu.</p>
      <button onclick="window.location.reload()" style="padding: 10px 20px; font-size: 16px; font-weight: 600; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; margin-bottom: 20px;">
        Sayfayı Yenile
      </button>
      <pre style="background: #f5f5f5; padding: 15px; border-radius: 8px; overflow: auto; text-align: left; color: #dc2626;">${error instanceof Error ? error.stack : String(error)}</pre>
      <p style="margin-top: 20px; color: #6b7280;">Lütfen tarayıcı konsolunu (F12) kontrol edin.</p>
    </div>
  `;
}
