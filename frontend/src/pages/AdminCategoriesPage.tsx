import { useCallback, useEffect, useMemo, useState } from "react";
import "./AdminManagement.css";
import { useAuth } from "../context/AuthContext";

type JobGroup = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  orderNo: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export function AdminCategoriesPage() {
  const { tokens, user, isAuthenticated, openAuthModal } = useAuth();
  const accessToken = tokens?.accessToken ?? "";
  const isAuthorized = isAuthenticated && (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN");

  const [groups, setGroups] = useState<JobGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [orderNo, setOrderNo] = useState("100");
  const [description, setDescription] = useState("");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    }),
    [accessToken],
  );

  const loadGroups = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/job-groups", { headers });
      if (!response.ok) {
        throw new Error("İş grupları alınamadı");
      }
      const data: { groups?: JobGroup[] } = await response.json();
      setGroups(data.groups ?? []);
    } catch (requestError) {
      console.error(requestError);
      setError("İş grupları yüklenirken hata oluştu.");
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [accessToken, headers]);

  useEffect(() => {
    if (isAuthorized) {
      void loadGroups();
    }
  }, [isAuthorized, loadGroups]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Kategori adı zorunludur.");
      return;
    }
    try {
      setError(null);
      const body = {
        name: name.trim(),
        description: description.trim() || null,
        orderNo: orderNo ? Number(orderNo) : undefined,
      };
      const response = await fetch("/api/v1/admin/job-groups", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error("Kategori kaydedilemedi");
      }
      setName("");
      setOrderNo("100");
      setDescription("");
      await loadGroups();
    } catch (requestError) {
      console.error(requestError);
      setError("Kategori kaydedilirken bir hata oluştu.");
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const response = await fetch(`/api/v1/admin/job-groups/${id}/toggle`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        throw new Error("Durum değiştirilemedi");
      }
      await loadGroups();
    } catch (requestError) {
      console.error(requestError);
      window.alert("İş grubu durumu güncellenemedi.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bu iş grubunu silmek istediğinize emin misiniz?")) {
      return;
    }
    try {
      const response = await fetch(`/api/v1/admin/job-groups/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        throw new Error("İş grubu silinemedi");
      }
      await loadGroups();
    } catch (requestError) {
      console.error(requestError);
      window.alert("İş grubu silinirken hata oluştu.");
    }
  };

  if (!isAuthorized) {
    return (
      <main className="admin-manage">
        <div className="admin-manage__card">
          <h1>İş Grupları</h1>
          <p>Sadece yetkili kullanıcılar bu sayfaya erişebilir.</p>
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
          <h1>İş Grupları</h1>
          <p className="admin-manage__muted">Yeni iş grupları ekleyin, mevcut olanları düzenleyin veya yayın/pasif durumlarını değiştirin.</p>
        </div>
        <button
          type="button"
          className="admin-manage__button admin-manage__button--ghost"
          onClick={() => void loadGroups()}
          disabled={loading}
        >
          {loading ? "Yükleniyor..." : "Yenile"}
        </button>
      </header>

      <section className="admin-manage__card">
        <h2 className="admin-manage__section-title">Yeni Grup Ekle</h2>
        <form className="admin-manage__form" onSubmit={handleCreate}>
          <input
            placeholder="Grup adı"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <input
            placeholder="Sıra"
            type="number"
            value={orderNo}
            onChange={(event) => setOrderNo(event.target.value)}
          />
          <input
            placeholder="Açıklama (opsiyonel)"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <button type="submit" className="admin-manage__button admin-manage__button--primary" disabled={loading}>
            Ekle
          </button>
        </form>
        {error ? <p className="admin-manage__error">{error}</p> : null}
      </section>

      <section className="admin-manage__card">
        <h2 className="admin-manage__section-title">Grup Listesi</h2>
        {loading ? <p>Yükleniyor...</p> : null}
        {!loading && groups.length === 0 ? <p className="admin-manage__empty">Kayıtlı grup bulunamadı.</p> : null}
        {!loading && groups.length ? (
          <table className="admin-manage__table">
            <thead>
              <tr>
                <th>Ad</th>
                <th>Slug</th>
                <th>Sıra</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <tr key={group.id}>
                  <td>{group.name}</td>
                  <td>{group.slug}</td>
                  <td className="text-center">{group.orderNo}</td>
                  <td>
                    <span
                      className={`admin-manage__badge ${group.isActive ? "admin-manage__badge--active" : "admin-manage__badge--inactive"}`}
                    >
                      {group.isActive ? "🟢 Aktif" : "🔴 Pasif"}
                    </span>
                  </td>
                  <td>
                    <div className="admin-manage__actions">
                      <button
                        type="button"
                        className="admin-manage__button"
                        onClick={() => void handleToggle(group.id)}
                      >
                        Aktif/Pasif
                      </button>
                      <button
                        type="button"
                        className="admin-manage__button admin-manage__button--danger"
                        onClick={() => void handleDelete(group.id)}
                      >
                        Sil
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
    </main>
  );
}

export default AdminCategoriesPage;

