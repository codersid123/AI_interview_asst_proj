import type { RequiredField } from "./requiredFields";
export const MISSING_FIELD_QUESTIONS: Record<RequiredField, string> = {
  name: "I couldn't find your name. What should I call you?",
  email: "Please share your email address.",
  phone: "May I have your phone no?",
};
