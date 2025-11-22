export type ServiceSchemaOption = string | { value: string; label: string };

export type ServiceSchemaConditionOperator = "equals" | "includes";

export type ServiceSchemaCondition = {
  key: string;
  operator?: ServiceSchemaConditionOperator;
  value?: string;
  equals?: string;
};

export type ServiceSchemaField = {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "checkbox" | "chips" | "textarea";
  required?: boolean;
  options?: ServiceSchemaOption[];
  min?: number;
  max?: number;
  placeholder?: string;
  width?: number;
  showIf?: ServiceSchemaCondition;
  defaultValue?: boolean;
};

