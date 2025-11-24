// English version of design visualization template
type FieldDefinition = {
    key: string;
    label: string;
    type: "text" | "number" | "select" | "chips" | "checkbox";
    options?: string[];
    min?: number;
    required?: boolean;
    defaultValue?: boolean;
};

export const designVisualizationEN: FieldDefinition[] = [
    {
        key: "projectScope",
        label: "Project Scope",
        type: "chips",
        options: ["Interior", "Exterior Facade", "Landscape", "Entire Building"],
    },
    { key: "area_m2", label: "Area (m²)", type: "number", min: 30, required: true },
    {
        key: "deliverables",
        label: "Delivery Format",
        type: "chips",
        options: ["3D Render", "Floor Plan", "360° Panorama", "Animation", "Technical Drawing"],
    },
    {
        key: "existingPlans",
        label: "Existing Plan / Measurement",
        type: "select",
        options: ["CAD", "PDF", "Hand Drawn", "None"],
    },
    { key: "softwarePreference", label: "Preferred Software", type: "text" },
    { key: "deadline", label: "Target Delivery Date", type: "text" },
];
