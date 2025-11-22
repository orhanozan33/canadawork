import { useEffect, useMemo, useState } from "react";
import "./EditServiceOfferingDialog.css";
import type { ServiceOfferingEditorPayload } from "../context/EditModeContext";
import { useAuth } from "../context/AuthContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";

type Props = {
  payload: ServiceOfferingEditorPayload;
  onClose: () => void;
};

type FormState = {
  title: string;
  slug: string;
  detailUrl: string;
  notes: string;
  estimatedCostMinCad: string;
  estimatedCostMaxCad: string;
  sortOrder: string;
  isActive: boolean;
};

const API_BASE = "/api/v1";

export function EditServiceOfferingDialog({ payload, onClose }: Props) {
  const { tokens } = useAuth();
  const t = useCommonTranslations();
  const [formState, setFormState] = useState<FormState>(() => createInitialState(payload));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setFormState(createInitialState(payload));
    setError(null);
    setSuccessMessage(null);
  }, [payload]);

  const title = useMemo(() => (payload.id ? "Hizmeti Düzenle" : "Yeni Hizmet Oluştur"), [payload.id]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    const { name, value, type } = target;
    const checked = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : undefined;
    setFormState((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!tokens?.accessToken) {
      setError("Oturum bulunamadı. Lütfen yeniden giriş yapın.");
      return;
    }

    const trimmedTitle = formState.title.trim();
    if (!trimmedTitle) {
      setError("Başlık zorunludur.");
      return;
    }

    const payloadBody: Record<string, unknown> = {
      title: trimmedTitle,
      categoryGroup: payload.categoryGroup,
      isActive: formState.isActive,
      slug: formState.slug.trim() || undefined,
      detailUrl: formState.detailUrl.trim() || null,
      notes: formState.notes.trim(),
    };

    if (formState.estimatedCostMinCad.trim()) {
      payloadBody.estimatedCostMinCad = Number(formState.estimatedCostMinCad);
    }
    if (formState.estimatedCostMaxCad.trim()) {
      payloadBody.estimatedCostMaxCad = Number(formState.estimatedCostMaxCad);
    }
    if (formState.sortOrder.trim()) {
      payloadBody.sortOrder = Number(formState.sortOrder);
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const endpoint = payload.id
        ? `${API_BASE}/service-offerings/${payload.id}`
        : `${API_BASE}/service-offerings`;
      const method = payload.id ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloadBody),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Kaydetme başarısız oldu.");
      }

      setSuccessMessage("Değişiklikler kaydedildi.");
      payload.onSuccess?.();
    } catch (requestError) {
      console.error(requestError);
      setError(requestError instanceof Error ? requestError.message : "Kaydetme başarısız oldu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!payload.id) {
      onClose();
      return;
    }
    if (!tokens?.accessToken) {
      setError("Oturum bulunamadı. Lütfen yeniden giriş yapın.");
      return;
    }
    const accepted = window.confirm("Bu hizmeti silmek istediğinize emin misiniz?");
    if (!accepted) {
      return;
    }
    setIsDeleting(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await fetch(`${API_BASE}/service-offerings/${payload.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Silme işlemi başarısız oldu.");
      }
      payload.onDelete?.();
      onClose();
    } catch (requestError) {
      console.error(requestError);
      setError(requestError instanceof Error ? requestError.message : "Silme işlemi başarısız oldu.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="edit-dialog__overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="edit-dialog__card" onClick={(event) => event.stopPropagation()}>
        <header className="edit-dialog__header">
          <div>
            <h2>{title}</h2>
            <p>
              {payload.categoryGroup ? `Kategori: ${payload.categoryGroup}` : "Kategori bilgisi yok"} – Slug:{" "}
              {formState.slug || "(otomatik)"}
            </p>
          </div>
          <button type="button" className="edit-dialog__close" onClick={onClose} aria-label={t("common.close")}>
            ×
          </button>
        </header>

        <form className="edit-dialog__form" onSubmit={handleSubmit}>
          <label>
            <span>Başlık*</span>
            <input name="title" value={formState.title} onChange={handleChange} required />
          </label>
          <label>
            <span>Slug</span>
            <input name="slug" value={formState.slug} onChange={handleChange} placeholder="apartman-temizligi" />
          </label>
          <label>
            <span>Detay Bağlantısı</span>
            <input
              name="detailUrl"
              value={formState.detailUrl}
              onChange={handleChange}
              type="url"
              placeholder="https://"
            />
          </label>
          <label>
            <span>Minimum Maliyet (CAD)</span>
            <input
              name="estimatedCostMinCad"
              value={formState.estimatedCostMinCad}
              onChange={handleChange}
              type="number"
              min="0"
            />
          </label>
          <label>
            <span>Maksimum Maliyet (CAD)</span>
            <input
              name="estimatedCostMaxCad"
              value={formState.estimatedCostMaxCad}
              onChange={handleChange}
              type="number"
              min="0"
            />
          </label>
          <label>
            <span>Sıra</span>
            <input name="sortOrder" value={formState.sortOrder} onChange={handleChange} type="number" />
          </label>
          <label className="edit-dialog__checkbox">
            <input
              type="checkbox"
              name="isActive"
              checked={formState.isActive}
              onChange={handleChange}
            />
            <span>Aktif</span>
          </label>
          <label className="edit-dialog__full">
            <span>Notlar / Açıklama</span>
            <textarea name="notes" value={formState.notes} onChange={handleChange} rows={4} />
          </label>
          {error ? <p className="edit-dialog__error">{error}</p> : null}
          {successMessage ? <p className="edit-dialog__success">{successMessage}</p> : null}
          <div className="edit-dialog__actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("common.saving") : t("common.save")}
            </button>
            <button type="button" className="secondary" onClick={onClose}>
              {t("common.close")}
            </button>
            {payload.id ? (
              <button
                type="button"
                className="danger"
                onClick={handleDelete}
                disabled={isDeleting || isSubmitting}
              >
                {isDeleting ? t("common.deleting") : t("common.delete")}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}

function createInitialState(payload: ServiceOfferingEditorPayload): FormState {
  return {
    title: payload.title,
    slug: payload.slug,
    detailUrl: payload.detailUrl ?? "",
    notes: payload.notes ?? "",
    estimatedCostMinCad: payload.estimatedCostMinCad !== null && payload.estimatedCostMinCad !== undefined
      ? String(payload.estimatedCostMinCad)
      : "",
    estimatedCostMaxCad: payload.estimatedCostMaxCad !== null && payload.estimatedCostMaxCad !== undefined
      ? String(payload.estimatedCostMaxCad)
      : "",
    sortOrder: payload.sortOrder !== null && payload.sortOrder !== undefined ? String(payload.sortOrder) : "",
    isActive: payload.isActive,
  };
}

