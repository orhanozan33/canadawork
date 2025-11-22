import { useEffect, useMemo, useState } from "react";
import "./EditContentDialog.css";
import { useContentContext } from "../context/ContentContext";
import type { ContentEditorPayload } from "../context/EditModeContext";

type Props = {
  payload: ContentEditorPayload;
  onClose: () => void;
};

const INPUT_TYPE_MAP: Record<string, string> = {
  text: "text",
  textarea: "textarea",
  url: "url",
  number: "number",
};

export function EditContentDialog({ payload, onClose }: Props) {
  const { updateContent, setLocalContent } = useContentContext();
  const isFieldsEditor = payload.editorType === "fields";
  const [formState, setFormState] = useState<Record<string, unknown>>(() =>
    payload.editorType === "fields" ? { ...payload.initialValue } : {},
  );
  const [rawJson, setRawJson] = useState(() =>
    payload.editorType === "json" ? JSON.stringify(payload.initialValue, null, 2) : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const dialogTitle = useMemo(() => payload.title ?? "İçerik Düzenle", [payload.title]);

  useEffect(() => {
    if (payload.editorType === "fields") {
      setFormState({ ...payload.initialValue });
      setRawJson("");
    } else {
      setFormState({});
      setRawJson(JSON.stringify(payload.initialValue, null, 2));
    }
  }, [payload]);

  const handleFieldChange = (name: string, value: unknown) => {
    if (!isFieldsEditor) {
      return;
    }
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    setIsSubmitting(true);
    try {
    if (payload.editorType === "fields") {
        const nextValue: Record<string, unknown> = formState;
        if (payload.onSubmit) {
          await payload.onSubmit(nextValue);
        } else {
          await updateContent(payload.key, nextValue);
          setLocalContent(payload.key, nextValue);
        }
        payload.onSuccess?.(nextValue);
    } else {
        let nextValue: unknown;
      try {
        nextValue = JSON.parse(rawJson);
      } catch {
        setError("Geçerli bir JSON girin.");
        return;
      }
      if (payload.onSubmit) {
        await payload.onSubmit(nextValue);
      } else {
        await updateContent(payload.key, nextValue);
          setLocalContent(payload.key, nextValue);
      }
        payload.onSuccess?.(nextValue);
      }
      setSuccessMessage("İçerik kaydedildi.");
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Kaydetme başarısız oldu.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="content-dialog__overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="content-dialog__card" onClick={(event) => event.stopPropagation()}>
        <header className="content-dialog__header">
          <div>
            <h2>{dialogTitle}</h2>
            {payload.description ? <p>{payload.description}</p> : null}
          </div>
          <button type="button" className="content-dialog__close" onClick={onClose} aria-label="Kapat">
            ×
          </button>
        </header>

        <form className="content-dialog__form" onSubmit={handleSubmit}>
          {payload.editorType === "fields" ? (
            payload.fields.map((field) => {
              const inputType = INPUT_TYPE_MAP[field.type ?? "text"] ?? "text";
              const value = formState?.[field.name] ?? "";
              return (
                <label key={field.name} className="content-dialog__label">
                  <span>{field.label}</span>
                  {field.description ? <small>{field.description}</small> : null}
                  {inputType === "textarea" ? (
                    <textarea
                      value={String(value ?? "")}
                      onChange={(event) => handleFieldChange(field.name, event.target.value)}
                      rows={4}
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      type={inputType}
                      value={String(value ?? "")}
                      onChange={(event) => handleFieldChange(field.name, event.target.value)}
                      placeholder={field.placeholder}
                    />
                  )}
                </label>
              );
            })
          ) : (
            <label className="content-dialog__label content-dialog__label--json">
              <span>JSON İçeriği</span>
              <textarea
                value={rawJson}
                onChange={(event) => setRawJson(event.target.value)}
                rows={16}
                spellCheck={false}
              />
            </label>
          )}

          {error ? <p className="content-dialog__error">{error}</p> : null}
          {successMessage ? <p className="content-dialog__success">{successMessage}</p> : null}

          <div className="content-dialog__actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Kaydediliyor..." : "Kaydet"}
            </button>
            <button type="button" className="secondary" onClick={onClose}>
              Kapat
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

