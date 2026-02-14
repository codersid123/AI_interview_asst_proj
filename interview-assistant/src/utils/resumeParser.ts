import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import mammoth from "mammoth";

// Required for pdfjs

import workerSrc from "pdfjs-dist/legacy/build/pdf.worker?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

const phoneRegex = /(\+?\d{1,3}[\s-]?)?\d{10}/;

const extractName = (text: string): string | null => {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i];
    if (line.length < 40 && !emailRegex.test(line) && !phoneRegex.test(line)) {
      return line;
    }
  }
  return null;
};

export interface ParsedResume {
  name: string | null;
  email: string | null;
  phone: string | null;
  rawTextPreview: string;
}

export const parseResume = async (file: File): Promise<ParsedResume> => {
  let text = "";

  // PDF
  if (file.type === "application/pdf") {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item: any) => item.str).join(" ");
    }
  }

  // DOCX
  else if (
    file.type ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({
      arrayBuffer: buffer,
    });
    text = result.value;
  }

  const emailMatch = text.match(emailRegex);
  const phoneMatch = text.match(phoneRegex);

  return {
    name: extractName(text),
    email: emailMatch ? emailMatch[0] : null,
    phone: phoneMatch ? phoneMatch[0] : null,
    rawTextPreview: text.slice(0, 300),
  };
};
