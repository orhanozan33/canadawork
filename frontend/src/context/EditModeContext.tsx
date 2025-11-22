import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useAuth } from "./AuthContext";

export type ContentFieldConfig = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "url" | "number";
  placeholder?: string;
  description?: string;
};

export type ContentEditorPayload =
  | {
      editorType: "fields";
      key: string;
      title: string;
      description?: string;
      fields: ContentFieldConfig[];
      initialValue: Record<string, unknown>;
      onSubmit?: (value: Record<string, unknown>) => Promise<void> | void;
      onSuccess?: (value: Record<string, unknown>) => void;
    }
  | {
      editorType: "json";
      key: string;
      title: string;
      description?: string;
      initialValue: unknown;
      onSubmit?: (value: unknown) => Promise<void> | void;
      onSuccess?: (value: unknown) => void;
    };

type EditorTarget =
  | {
      type: "service-offering";
      payload: ServiceOfferingEditorPayload;
    }
  | {
      type: "feature-card";
      payload: FeatureCardEditorPayload;
    }
  | {
      type: "content";
      payload: ContentEditorPayload;
    };

export type ServiceOfferingEditorPayload = {
  id: string | null;
  title: string;
  slug: string;
  detailUrl: string;
  notes: string;
  estimatedCostMinCad: number | null;
  estimatedCostMaxCad: number | null;
  sortOrder: number | null;
  isActive: boolean;
  categoryGroup: string | null;
  onSuccess?: () => void;
  onDelete?: () => void;
};

export type FeatureCardEditorPayload = {
  id: string | null;
  categoryGroup: string;
  cardType: "POPULAR" | "LIST";
  title: string;
  description: string;
  imageUrl: string | null;
  order: number;
  onSuccess?: () => void;
  onDelete?: () => void;
};

type EditModeContextValue = {
  canEdit: boolean;
  isEditMode: boolean;
  toggleEditMode: () => void;
  enableEditMode: () => void;
  disableEditMode: () => void;
  openEditor: (target: EditorTarget) => void;
  closeEditor: () => void;
  editor: EditorTarget | null;
};

const EditModeContext = createContext<EditModeContextValue | undefined>(undefined);

export function EditModeProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editor, setEditor] = useState<EditorTarget | null>(null);

  const canEdit = useMemo(() => {
    if (!user) {
      return false;
    }
    return user.role === "ADMIN" || user.role === "SUPER_ADMIN";
  }, [user]);

  useEffect(() => {
    if (!canEdit) {
      setIsEditMode(false);
      setEditor(null);
    }
  }, [canEdit]);

  const toggleEditMode = useCallback(() => {
    if (!canEdit) {
      return;
    }
    setIsEditMode((prev) => {
      if (prev) {
        setEditor(null);
      }
      return !prev;
    });
  }, [canEdit]);

  const enableEditMode = useCallback(() => {
    if (!canEdit) {
      return;
    }
    setIsEditMode(true);
  }, [canEdit]);

  const disableEditMode = useCallback(() => {
    setIsEditMode(false);
    setEditor(null);
  }, []);

  const openEditor = useCallback(
    (target: EditorTarget) => {
      if (!canEdit) {
        return;
      }
      setEditor(target);
    },
    [canEdit],
  );

  const closeEditor = useCallback(() => {
    setEditor(null);
  }, []);

  const value = useMemo(
    () => ({
      canEdit,
      isEditMode,
      toggleEditMode,
      enableEditMode,
      disableEditMode,
      editor,
      openEditor,
      closeEditor,
    }),
    [canEdit, closeEditor, disableEditMode, editor, enableEditMode, isEditMode, openEditor, toggleEditMode],
  );

  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEditMode() {
  const context = useContext(EditModeContext);
  if (!context) {
    throw new Error("useEditMode must be used within an EditModeProvider");
  }
  return context;
}

