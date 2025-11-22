/**
 * Draft Manager - Değişiklikleri kaydedilene kadar saklar
 */

const DRAFT_STORAGE_PREFIX = "admin_draft:";

export type DraftType = "category" | "service" | "card" | "footer";

export interface DraftData {
  type: DraftType;
  id?: string | null;
  data: Record<string, unknown>;
  timestamp: number;
}

/**
 * Draft'ı localStorage'a kaydet
 */
export function saveDraft(type: DraftType, id: string | null | undefined, data: Record<string, unknown>): void {
  try {
    const draft: DraftData = {
      type,
      id: id || null,
      data,
      timestamp: Date.now(),
    };
    const key = `${DRAFT_STORAGE_PREFIX}${type}${id ? `:${id}` : ""}`;
    localStorage.setItem(key, JSON.stringify(draft));
  } catch (error) {
    console.error("Draft kaydedilemedi:", error);
  }
}

/**
 * Draft'ı localStorage'dan yükle
 */
export function loadDraft(type: DraftType, id?: string | null): DraftData | null {
  try {
    const key = `${DRAFT_STORAGE_PREFIX}${type}${id ? `:${id}` : ""}`;
    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as DraftData;
  } catch (error) {
    console.error("Draft yüklenemedi:", error);
    return null;
  }
}

/**
 * Draft'ı sil
 */
export function clearDraft(type: DraftType, id?: string | null): void {
  try {
    const key = `${DRAFT_STORAGE_PREFIX}${type}${id ? `:${id}` : ""}`;
    localStorage.removeItem(key);
  } catch (error) {
    console.error("Draft silinemedi:", error);
  }
}

/**
 * Tüm draft'ları listele
 */
export function listDrafts(): DraftData[] {
  const drafts: DraftData[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(DRAFT_STORAGE_PREFIX)) {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const draft = JSON.parse(raw) as DraftData;
            drafts.push(draft);
          } catch {
            // ignore invalid JSON
          }
        }
      }
    }
  } catch (error) {
    console.error("Draft'lar listelenemedi:", error);
  }
  return drafts.sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Belirli bir tipteki tüm draft'ları temizle
 */
export function clearDraftsByType(type: DraftType): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(`${DRAFT_STORAGE_PREFIX}${type}`)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (error) {
    console.error("Draft'lar temizlenemedi:", error);
  }
}

/**
 * Tüm draft'ları temizle
 */
export function clearAllDrafts(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(DRAFT_STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (error) {
    console.error("Tüm draft'lar temizlenemedi:", error);
  }
}

/**
 * Draft'ın var olup olmadığını kontrol et
 */
export function hasDraft(type: DraftType, id?: string | null): boolean {
  return loadDraft(type, id) !== null;
}







