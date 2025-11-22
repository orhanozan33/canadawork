import { useCallback, useEffect, useMemo, useState } from "react";
import "./AdminManagement.css";
import { useAuth } from "../context/AuthContext";

const JSON_PLACEHOLDER = '[\n  { "key": "measureMode", "label": "Alan Tipi", "type": "select", "options": ["Metrekare", "Oda + Banyo"], "required": true }\n]';

type JobGroup = {
  id: number;
  slug: string;
  name: string;
};

type JobService = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  templateKey: string | null;
  fieldsSchema: unknown;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  group: JobGroup;
};

type ServiceFormState = {
  name: string;
  slug: string;
  groupId: string;
  templateKey: string;
  description: string;
  icon: string;
  fieldsSchema: string;
  isPublished: boolean;
};

const EMPTY_FORM: ServiceFormState = {
  name: "",
  slug: "",
  groupId: "",
  templateKey: "",
  description: "",
  icon: "",
  fieldsSchema: JSON_PLACEHOLDER,
  isPublished: true,
};

export function AdminServicesPage() {
  const { tokens, user, isAuthenticated, openAuthModal } = useAuth();
  const accessToken = tokens?.accessToken ?? "";
  const isAuthorized = isAuthenticated && (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN");

  const [groups, setGroups] = useState<JobGroup[]>([]);
  const [services, setServices] = useState<JobService[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    }),
    [accessToken],
  );

  const loadGroups = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/admin/job-groups", { headers });
      if (!response.ok) {
        throw new Error("İş grupları alınamadı");
      }
      const data: { groups?: JobGroup[] } = await response.json();
      setGroups(data.groups ?? []);
    } catch (requestError) {
      console.error(requestError);
      setGroups([]);
    }
  }, [headers]);

  const loadServices = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/job-services", { headers: { Authorization: `Bearer ${accessToken}` } });
      if (!response.ok) {
        throw new Error("Hizmetler alınamadı");
      }
      const data: { services?: JobService[] } = await response.json();
      setServices(data.services ?? []);
    } catch (requestError) {
      console.error(requestError);
      setError("Hizmetler yüklenirken hata oluştu.");
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, [accessToken, headers]);

  useEffect(() => {
    if (isAuthorized) {
      void loadGroups();
      void loadServices();
    }
  }, [isAuthorized, loadGroups, loadServices]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    const { name, value, type } = target;
    const checked = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : undefined;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.groupId) {
      setError("Hizmet adı ve grup seçimi zorunludur.");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      let parsedFields: unknown = [];
      if (form.fieldsSchema.trim()) {
        try {
          parsedFields = JSON.parse(form.fieldsSchema);
        } catch (parseError) {
          window.alert("Fields Schema geçerli bir JSON olmalıdır.");
          setSaving(false);
          return;
        }
      }
      const body = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        groupId: Number(form.groupId),
        templateKey: form.templateKey.trim() || undefined,
        description: form.description.trim() || undefined,
        icon: form.icon.trim() || undefined,
        fieldsSchema: parsedFields,
        isPublished: form.isPublished,
      };
      const response = await fetch("/api/v1/admin/job-services", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error("Hizmet kaydedilemedi");
      }
      handleReset();
      await loadServices();
    } catch (requestError) {
      console.error(requestError);
      setError("Hizmet kaydedilirken bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const response = await fetch(`/api/v1/admin/job-services/${id}/toggle`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        throw new Error("Durum değiştirilemedi");
      }
      await loadServices();
    } catch (requestError) {
      console.error(requestError);
      window.alert("Hizmet durumu güncellenemedi.");
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`"${name}" hizmetini silmek istediğinize emin misiniz?`)) {
      return;
    }
    try {
      const response = await fetch(`/api/v1/admin/job-services/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        throw new Error("Hizmet silinemedi");
      }
      await loadServices();
    } catch (requestError) {
      console.error(requestError);
      window.alert("Hizmet silinirken hata oluştu.");
    }
  };

  if (!isAuthorized) {
    return (
      <main className="admin-manage">
        <div className="admin-manage__card">
          <h1>Hizmet Türleri</h1>
          <p>Sadece yetkili kullanıcılar bu sayfayı görüntüleyebilir.</p>
          <button
            type="button"
            className="admin-manage__button admin-manage__button--primary"
            onClick={() => openAuthModal("login")}
          >
            Giriş Yap
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-manage">
      <header className="admin-manage__header">
        <div>
          <h1>Hizmet Türleri</h1>
          <p className="admin-manage__muted">Yeni hizmetler ekleyin, form şemalarını düzenleyin ve yayın durumlarını yönetin.</p>
        </div>
        <button
          type="button"
          className="admin-manage__button admin-manage__button--ghost"
          onClick={() => {
            void loadGroups();
            void loadServices();
          }}
          disabled={loading}
        >
          {loading ? "Yükleniyor..." : "Yenile"}
        </button>
      </header>

      <section className="admin-manage__card">
        <h2 className="admin-manage__section-title">Yeni Hizmet Ekle</h2>
        <form className="admin-manage__form" onSubmit={handleSave}>
          <input name="name" placeholder="Hizmet adı" value={form.name} onChange={handleChange} required />
          <input name="slug" placeholder="Slug (opsiyonel)" value={form.slug} onChange={handleChange} />
          <select name="groupId" value={form.groupId} onChange={handleChange} required>
            <option value="">Grup seçin</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
          <input name="templateKey" placeholder="Template Key (opsiyonel)" value={form.templateKey} onChange={handleChange} />
          <input name="icon" placeholder="İkon (opsiyonel)" value={form.icon} onChange={handleChange} />
          <textarea
            name="description"
            placeholder="Açıklama (opsiyonel)"
            value={form.description}
            onChange={handleChange}
            rows={3}
          />
          <textarea
            name="fieldsSchema"
            className="admin-manage__full"
            placeholder={JSON_PLACEHOLDER}
            value={form.fieldsSchema}
            onChange={handleChange}
            rows={6}
          />
          <label className="admin-manage__checkbox">
            <input type="checkbox" name="isPublished" checked={form.isPublished} onChange={handleChange} />
            <span>Yayınla</span>
          </label>
          {error ? <p className="admin-manage__error admin-manage__full">{error}</p> : null}
          <div className="admin-manage__actions">
            <button type="submit" className="admin-manage__button admin-manage__button--primary" disabled={saving}>
              {saving ? "Kaydediliyor..." : "Ekle"}
            </button>
            <button type="button" className="admin-manage__button" onClick={handleReset}>
              Temizle
            </button>
          </div>
        </form>
      </section>

      <section className="admin-manage__card">
        <h2 className="admin-manage__section-title">Hizmet Listesi</h2>
        {loading ? <p>Yükleniyor...</p> : null}
        {!loading && services.length === 0 ? <p className="admin-manage__empty">Henüz kayıtlı hizmet yok.</p> : null}
        {!loading && services.length ? (
          <table className="admin-manage__table">
            <thead>
              <tr>
                <th>Ad</th>
                <th>Slug</th>
                <th>Grup</th>
                <th>Durum</th>
                <th>Alan Sayısı</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => {
                const fieldCount = Array.isArray(service.fieldsSchema) ? service.fieldsSchema.length : 0;
                return (
                  <tr key={service.id}>
                    <td>{service.name}</td>
                    <td>{service.slug}</td>
                    <td>{service.group?.name ?? "-"}</td>
                    <td>
                      <span
                        className={`admin-manage__badge ${service.isPublished ? "admin-manage__badge--active" : "admin-manage__badge--inactive"}`}
                      >
                        {service.isPublished ? "🟢 Yayında" : "🔴 Pasif"}
                      </span>
                    </td>
                    <td className="text-center">{fieldCount}</td>
                    <td>
                      <div className="admin-manage__actions">
                        <button
                          type="button"
                          className="admin-manage__button"
                          onClick={() => void handleToggle(service.id)}
                        >
                          Yayın / Pasif
                        </button>
                        <button
                          type="button"
                          className="admin-manage__button admin-manage__button--danger"
                          onClick={() => void handleDelete(service.id, service.name)}
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </section>
    </main>
  );
}

export default AdminServicesPage;

