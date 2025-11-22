import { useEffect, useMemo, useState } from "react";
import "./EditFeatureCardDialog.css";
import type { FeatureCardEditorPayload } from "../context/EditModeContext";
import { useAuth } from "../context/AuthContext";

type Props = {
  payload: FeatureCardEditorPayload;
  onClose: () => void;
};

type FormState = {
  title: string;
  description: string;
  imageUrl: string;
  order: string;
};

const API_BASE = "/api/v1";

export function EditFeatureCardDialog({ payload, onClose }: Props) {
  const { tokens } = useAuth();
  const [formState, setFormState] = useState<FormState>(() => createInitialState(payload));
  const [previewUrl, setPreviewUrl] = useState<string>(payload.imageUrl ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const nextState = createInitialState(payload);
    setFormState(nextState);
    setPreviewUrl(nextState.imageUrl);
    setError(null);
    setSuccessMessage(null);
  }, [payload]);

  const title = useMemo(
    () => (payload.id ? "Tanıtım Kartını Düzenle" : "Yeni Tanıtım Kartı"),
    [payload.id],
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormState((prev) => ({
          ...prev,
          imageUrl: reader.result as string,
        }));
        setPreviewUrl(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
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
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);
    const payloadBody = {
      categoryGroup: payload.categoryGroup,
      title: trimmedTitle,
      description: formState.description.trim(),
      imageUrl: formState.imageUrl.trim(),
      order: Number(formState.order || payload.order),
      cardType: payload.cardType,
    };
    try {
      const endpoint = payload.id
        ? `${API_BASE}/category-feature-cards/${payload.id}`
        : `${API_BASE}/category-feature-cards`;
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
        throw new Error(text || "Kart kaydedilemedi.");
      }
      setSuccessMessage("Kart kaydedildi.");
      payload.onSuccess?.();
    } catch (requestError) {
      console.error(requestError);
      setError(requestError instanceof Error ? requestError.message : "Kart kaydedilemedi.");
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
    if (!window.confirm("Bu tanıtım kartını silmek istediğinize emin misiniz?")) {
      return;
    }
    setIsDeleting(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await fetch(`${API_BASE}/category-feature-cards/${payload.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Kart silinemedi.");
      }
      payload.onDelete?.();
      onClose();
    } catch (requestError) {
      console.error(requestError);
      setError(requestError instanceof Error ? requestError.message : "Kart silinemedi.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="feature-dialog__overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="feature-dialog__card" onClick={(event) => event.stopPropagation()}>
        <header className="feature-dialog__header">
          <div>
            <h2>{title}</h2>
            <p>
              Grup: {payload.categoryGroup} • Tip: {payload.cardType}
            </p>
          </div>
          <button type="button" className="feature-dialog__close" onClick={onClose} aria-label="Kapat">
            ×
          </button>
        </header>

        <form className="feature-dialog__form" onSubmit={handleSubmit}>
          <label className="feature-dialog__full">
            <span>Başlık*</span>
            <input name="title" value={formState.title} onChange={handleChange} required />
          </label>
          <label className="feature-dialog__full">
            <span>Açıklama</span>
            <textarea name="description" value={formState.description} onChange={handleChange} rows={4} />
          </label>
          <label className="feature-dialog__full">
            <span>Görsel Bağlantısı</span>
            <input
              name="imageUrl"
              value={formState.imageUrl}
              onChange={handleChange}
              placeholder="https://"
            />
          </label>
          <label className="feature-dialog__full feature-dialog__file">
            <span>Görsel Yükle</span>
            <input type="file" accept="image/*" onChange={handleImageFileChange} />
          </label>
          {previewUrl ? (
            <div className="feature-dialog__preview">
              <img src={previewUrl} alt="Kart görseli" />
            </div>
          ) : null}
          <label>
            <span>Sıra</span>
            <input name="order" value={formState.order} onChange={handleChange} type="number" />
          </label>
          {error ? <p className="feature-dialog__error">{error}</p> : null}
          {successMessage ? <p className="feature-dialog__success">{successMessage}</p> : null}
          <div className="feature-dialog__actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Kaydediliyor..." : "Kaydet"}
            </button>
            <button type="button" className="secondary" onClick={onClose}>
              Kapat
            </button>
            {payload.id ? (
              <button type="button" className="danger" onClick={handleDelete} disabled={isDeleting || isSubmitting}>
                {isDeleting ? "Siliniyor..." : "Sil"}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}

function createInitialState(payload: FeatureCardEditorPayload): FormState {
  return {
    title: payload.title,
    description: payload.description,
    imageUrl: payload.imageUrl ?? "",
    order: payload.order.toString(),
  };
}

