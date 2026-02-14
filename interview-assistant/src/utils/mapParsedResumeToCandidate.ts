import type { ParsedResume } from "./resumeParser";
import type { Candidate } from "../store/candidateSlice";

export const mapParsedResumeToCandidate = (parsed: ParsedResume): Candidate => {
  return {
    id: crypto.randomUUID(),
    name: parsed.name ?? null,
    email: parsed.email ?? null,
    phone: parsed.phone ?? null,
  };
};
