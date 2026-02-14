export const REQUIRED_FIELDS = ["name", "email", "phone"] as const;
export type RequiredField = (typeof REQUIRED_FIELDS)[number];
