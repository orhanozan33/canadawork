import { EditServiceOfferingDialog } from "./EditServiceOfferingDialog";
import { EditContentDialog } from "./EditContentDialog";
import { EditFeatureCardDialog } from "./EditFeatureCardDialog";
import { useEditMode } from "../context/EditModeContext";

export function EditModeHost() {
  const { editor, closeEditor } = useEditMode();

  if (!editor) {
    return null;
  }

  if (editor.type === "service-offering") {
    return <EditServiceOfferingDialog payload={editor.payload} onClose={closeEditor} />;
  }

  if (editor.type === "feature-card") {
    return <EditFeatureCardDialog payload={editor.payload} onClose={closeEditor} />;
  }

  if (editor.type === "content") {
    return <EditContentDialog payload={editor.payload} onClose={closeEditor} />;
  }

  return null;
}

