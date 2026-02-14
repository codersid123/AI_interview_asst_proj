import type { Candidate } from "../store/candidateSlice";
import type { RequiredField } from "./requiredFields";

export const getMissingFields = (candidate: Candidate): RequiredField[] => {
  const missing: RequiredField[] = [];

  if (!candidate.name) missing.push("name");
  if (!candidate.email) missing.push("email");
  if (!candidate.phone) missing.push("phone");

  return missing;
};
