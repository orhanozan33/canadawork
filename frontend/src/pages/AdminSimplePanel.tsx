import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./AdminSimplePanel.css";
import { CATEGORY_GROUP_OPTIONS, type CategoryGroup } from "./categoryGroups";

const API_BASE = "/api/v1";
const STORAGE_KEY = "adminToken";

type ServiceOffering = {
  id: string;
  title: string;
  slug: string | null;
  categoryGroup: CategoryGroup | null;
  detailUrl: string | null;
  estimatedCostMinCad: number | null;
  estimatedCostMaxCad: number | null;
  notes: string | null;
  isActive: boolean;
  sortOrder: number | null;
};

type ServiceOfferingForm = {
  title: string;
  slug: string;
  detailUrl: string;
  estimatedCostMinCad: string;
  estimatedCostMaxCad: string;
  notes: string;
  isActive: boolean;
  sortOrder: string;
};

const EMPTY_FORM: ServiceOfferingForm = {
  title: "",
  slug: "",
  detailUrl: "",
  estimatedCostMinCad: "",
  estimatedCostMaxCad: "",
  notes: "",
  isActive: true,
  sortOrder: "",
};

export function AdminSimplePanel() {
  const [email, setEmail] = useState("orhanozan33@canadawork.com");
  const [password, setPassword] = useState("333333");
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY) ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const manualLogoutRef = useRef(false);

  const [activeGroup, setActiveGroup] = useState<CategoryGroup>("TEMIZLIK");
  const [offerings, setOfferings] = useState<ServiceOffering[]>([]);
  const [loadingOfferings, setLoadingOfferings] = useState(false);
  const [offeringsError, setOfferingsError] = useState<string | null>(null);

  const [formState, setFormState] = useState<ServiceOfferingForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  const groupLabel = useMemo(
    () => CATEGORY_GROUP_OPTIONS.find((option) => option.value === activeGroup)?.label ?? activeGroup,
    [activeGroup],
  );

  const fetchOfferings = useCallback(async (group: CategoryGroup) => {
    setLoadingOfferings(true);
    setOfferingsError(null);
    try {
      const params = new URLSearchParams({ group });
      const response = await fetch(`${API_BASE}/service-offerings?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Hizmetler yüklenemedi");
      }
      const data: { offerings: ServiceOffering[] } = await response.json();
      setOfferings(data.offerings ?? []);
    } catch (requestError) {
      console.error(requestError);
      setOfferings([]);
      setOfferingsError("Hizmetler yüklenirken bir sorun oluştu.");
    } finally {
      setLoadingOfferings(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      return;
    }
    void fetchOfferings(activeGroup);
  }, [activeGroup, fetchOfferings, token]);

  useEffect(() => {
    if (token) {
      sessionStorage.setItem(STORAGE_KEY, token);
      localStorage.setItem(STORAGE_KEY, token);
      manualLogoutRef.current = false;
      return;
    }
    if (manualLogoutRef.current) {
      return;
    }
    const persistedToken = localStorage.getItem(STORAGE_KEY);
    if (persistedToken) {
      sessionStorage.setItem(STORAGE_KEY, persistedToken);
      setToken(persistedToken);
    }
  }, [token]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        throw new Error("Giriş başarısız");
      }
      const data: { tokens: { accessToken: string } } = await response.json();
      sessionStorage.setItem(STORAGE_KEY, data.tokens.accessToken);
      setToken(data.tokens.accessToken);
    } catch (requestError) {
      console.error(requestError);
      setError("Giriş bilgileri hatalı veya sunucuya ulaşılamıyor.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    manualLogoutRef.current = true;
    setToken("");
    setOfferings([]);
    setEditingId(null);
    setFormState(EMPTY_FORM);
  };

  const handleFormChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    const { name, value, type } = target;
    const checked = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : undefined;
    setFormState((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEdit = (offering: ServiceOffering) => {
    setEditingId(offering.id);
    setFormState({
      title: offering.title ?? "",
      slug: offering.slug ?? "",
      detailUrl: offering.detailUrl ?? "",
      estimatedCostMinCad:
        offering.estimatedCostMinCad !== null && offering.estimatedCostMinCad !== undefined
          ? String(offering.estimatedCostMinCad)
          : "",
      estimatedCostMaxCad:
        offering.estimatedCostMaxCad !== null && offering.estimatedCostMaxCad !== undefined
          ? String(offering.estimatedCostMaxCad)
          : "",
      notes: offering.notes ?? "",
      isActive: offering.isActive ?? true,
      sortOrder:
        offering.sortOrder !== null && offering.sortOrder !== undefined ? String(offering.sortOrder) : "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
  };

  const transformForm = () => {
    const payload: Record<string, unknown> = {
      title: formState.title.trim(),
      categoryGroup: activeGroup,
      isActive: formState.isActive,
    };
    if (formState.slug.trim()) {
      payload.slug = formState.slug.trim();
    }
    if (formState.detailUrl.trim()) {
      payload.detailUrl = formState.detailUrl.trim();
    }
    if (formState.estimatedCostMinCad.trim()) {
      payload.estimatedCostMinCad = Number(formState.estimatedCostMinCad);
    }
    if (formState.estimatedCostMaxCad.trim()) {
      payload.estimatedCostMaxCad = Number(formState.estimatedCostMaxCad);
    }
    if (formState.notes.trim()) {
      payload.notes = formState.notes.trim();
    }
    if (formState.sortOrder.trim()) {
      payload.sortOrder = Number(formState.sortOrder);
    }
    return payload;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      setError("Önce giriş yapmalısınız.");
      return;
    }

    const payload = transformForm();
    if (!payload.title) {
      setError("Başlık zorunludur.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const endpoint = editingId ? `${API_BASE}/service-offerings/${editingId}` : `${API_BASE}/service-offerings`;
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`Kaydetme başarısız (${response.status})`);
      }
      await fetchOfferings(activeGroup);
      setFormState(EMPTY_FORM);
      setEditingId(null);
    } catch (requestError) {
      console.error(requestError);
      setError("Hizmet kaydedilemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) {
      return;
    }
    const confirmDelete = window.confirm("Bu hizmeti silmek istediğinize emin misiniz?");
    if (!confirmDelete) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/service-offerings/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Silinemedi");
      }
      await fetchOfferings(activeGroup);
      if (editingId === id) {
        handleCancelEdit();
      }
    } catch (requestError) {
      console.error(requestError);
      window.alert("Hizmet silinemedi.");
    }
  };

  if (!token) {
    return (
      <main className="admin-simple">
        <section className="admin-simple__card">
          <h1>Hızlı Admin Girişi</h1>
          <p>Hizmet kartlarını düzenlemek için giriş yapın.</p>
          <form className="admin-simple__form" onSubmit={handleLogin}>
            <label>
              <span>E-posta</span>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label>
              <span>Parola</span>
              <input
                type="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </label>
            {error ? <p className="admin-simple__error">{error}</p> : null}
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-simple">
      <header className="admin-simple__header">
        <div>
          <h1>Hızlı Hizmet Yönetimi</h1>
          <p>{groupLabel} kategorisindeki hizmetleri buradan düzenleyin.</p>
        </div>
        <div className="admin-simple__header-actions">
          <select value={activeGroup} onChange={(event) => setActiveGroup(event.target.value as CategoryGroup)}>
            {CATEGORY_GROUP_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button type="button" onClick={handleLogout}>
            Çıkış Yap
          </button>
        </div>
      </header>

      <section className="admin-simple__section">
        <h2>{editingId ? "Hizmeti Düzenle" : "Yeni Hizmet Ekle"}</h2>
        <form className="admin-simple__form admin-simple__form--grid" onSubmit={handleSubmit}>
          <label>
            <span>Başlık*</span>
            <input name="title" value={formState.title} onChange={handleFormChange} required />
          </label>
          <label>
            <span>Slug</span>
            <input name="slug" value={formState.slug} onChange={handleFormChange} placeholder="ornek-hizmet" />
          </label>
          <label>
            <span>Detay Bağlantısı</span>
            <input
              name="detailUrl"
              value={formState.detailUrl}
              onChange={handleFormChange}
              placeholder="https://"
              type="url"
            />
          </label>
          <label>
            <span>Minimum Maliyet (CAD)</span>
            <input
              name="estimatedCostMinCad"
              value={formState.estimatedCostMinCad}
              onChange={handleFormChange}
              type="number"
              min="0"
            />
          </label>
          <label>
            <span>Maksimum Maliyet (CAD)</span>
            <input
              name="estimatedCostMaxCad"
              value={formState.estimatedCostMaxCad}
              onChange={handleFormChange}
              type="number"
              min="0"
            />
          </label>
          <label>
            <span>Sıra</span>
            <input name="sortOrder" value={formState.sortOrder} onChange={handleFormChange} type="number" />
          </label>
          <label className="admin-simple__checkbox">
            <input
              type="checkbox"
              name="isActive"
              checked={formState.isActive}
              onChange={handleFormChange}
            />
            <span>Aktif</span>
          </label>
          <label className="admin-simple__full">
            <span>Notlar</span>
            <textarea name="notes" value={formState.notes} onChange={handleFormChange} rows={3} />
          </label>
          {error ? <p className="admin-simple__error admin-simple__full">{error}</p> : null}
          <div className="admin-simple__actions">
            {editingId ? (
              <>
                <button type="submit" disabled={isLoading}>
                  Kaydet
                </button>
                <button type="button" onClick={handleCancelEdit} className="secondary">
                  İptal
                </button>
              </>
            ) : (
              <button type="submit" disabled={isLoading}>
                Hizmeti Ekle
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-simple__section">
        <h2>Hizmet Listesi</h2>
        {loadingOfferings ? <p>Yükleniyor...</p> : null}
        {offeringsError ? <p className="admin-simple__error">{offeringsError}</p> : null}
        {!loadingOfferings && !offeringsError && offerings.length === 0 ? (
          <p>Bu kategori için kayıtlı hizmet bulunmuyor.</p>
        ) : null}
        <ul className="admin-simple__list">
          {offerings.map((offering) => (
            <li key={offering.id} className="admin-simple__list-item">
              <div>
                <strong>{offering.title}</strong>
                <p>
                  {offering.slug ? `/${offering.slug}` : "Slug yok"} •{" "}
                  {offering.isActive ? "Aktif" : "Pasif"} • Sıra: {offering.sortOrder ?? "-"}
                </p>
              </div>
              <div className="admin-simple__row-actions">
                <button type="button" onClick={() => handleEdit(offering)}>
                  Düzenle
                </button>
                <button type="button" className="danger" onClick={() => handleDelete(offering.id)}>
                  Sil
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

