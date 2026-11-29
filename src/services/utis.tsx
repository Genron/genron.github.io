import {pdf} from "@react-pdf/renderer";
import {MyDocument} from "../MyDocument";
import {Language, LanguageCode} from "./language";
import {CV} from "../types/types";

export async function downloadCV(cv: CV, avatar: string, language: LanguageCode) {
  const blob = await pdf(<MyDocument cv={cv} avatar={avatar} language={language}/>).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = Language[language].filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
