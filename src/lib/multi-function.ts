import type { Template } from "../types";

export function isMultiFunction(template: Template) {
  if (template.meta.reception) return true;
  if (template.id === "shaadi" || template.id === "lotus" || template.id === "lotusengage") return true;
  return template.meta.components.some((item) => item.id === "programme" || item.id === "reception");
}

export function occasionLabel(template: Template) {
  const event = template.events[0];
  if (event === "marriage") return "Wedding";
  if (event === "engagement") return "Engagement";
  if (event === "birthday") return "Birthday";
  if (event === "baptism") return "Baptism";
  if (event === "housewarming") return "Housewarming";
  if (event === "reception") return "Reception";
  return template.tagline === "Save the date" ? "Wedding" : template.tagline;
}
