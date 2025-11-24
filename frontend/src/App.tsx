import { useEffect, useMemo } from "react";
import { AdminPanel } from "./pages/AdminPanel";
import { AdminSimplePanel } from "./pages/AdminSimplePanel";
import { LandingPage } from "./pages/LandingPage";
import { CategoryPage, CATEGORY_PAGE_CONFIGS } from "./pages/CategoryPage";
import { PriceOfferPage } from "./pages/PriceOfferPage";
import { AdminCategoriesPage } from "./pages/AdminCategoriesPage";
import { AdminServicesPage } from "./pages/AdminServicesPage";
import { UserDashboardPage } from "./pages/UserDashboardPage";
import { QuoteRequestDetailPage } from "./pages/QuoteRequestDetailPage";
// import { useSmartTranslationBot } from "./hooks/useSmartTranslationBot";
// import { useBackgroundTranslation } from "./hooks/useBackgroundTranslation";

function App() {
  // Akıllı çeviri botu - otomatik olarak sayfadaki Türkçe metinleri çevirir
  // ŞU ANDA DEVRE DIŞI - Kullanıcı komut verene kadar çalışmayacak
  // useSmartTranslationBot();
  // Arka plan çevirisi - otomatik olarak sayfadaki Türkçe metinleri çevirir
  // useBackgroundTranslation(); // ❌ DEVRE DIŞI BIRAKILDI
  const currentPath = useMemo(() => {
    const raw = window.location.pathname.toLowerCase();
    if (raw.length > 1 && raw.endsWith("/")) {
      return raw.slice(0, -1);
    }
    return raw;
  }, []);

  const isAdminRoute = useMemo(
    () => currentPath.startsWith("/admin") || currentPath.startsWith("/admin-simple"),
    [currentPath],
  );
  const matchedCategory = useMemo(
    () => CATEGORY_PAGE_CONFIGS.find((config) => config.path === currentPath),
    [currentPath],
  );

  useEffect(() => {
    const body = document.body;
    if (!body) {
      return;
    }
    if (isAdminRoute) {
      body.classList.remove("compact-mode");
      body.classList.add("admin-compact-mode");
    } else {
      body.classList.add("compact-mode");
      body.classList.remove("admin-compact-mode");
    }
    return () => {
      body.classList.remove("compact-mode");
      body.classList.remove("admin-compact-mode");
    };
  }, [isAdminRoute]);

  if (currentPath === "/admin-simple") {
    return <AdminSimplePanel />;
  }

  if (currentPath === "/admin/categories") {
    return <AdminCategoriesPage />;
  }

  if (currentPath === "/admin/services") {
    return <AdminServicesPage />;
  }

  if (currentPath.startsWith("/admin")) {
    return <AdminPanel />;
  }

  if (matchedCategory) {
    return <CategoryPage config={matchedCategory} />;
  }

  if (currentPath === "/fiyat-teklifi") {
    return <PriceOfferPage />;
  }

  if (currentPath === "/uye-paneli") {
    return <UserDashboardPage />;
  }

  if (currentPath.startsWith("/ilan/")) {
    return <QuoteRequestDetailPage />;
  }

  return <LandingPage />;
}

export default App;
