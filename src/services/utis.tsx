import {pdf} from "@react-pdf/renderer";
import {MyDocument} from "../MyDocument";
import {Lang} from "./language";
import {CV} from "../types/types";

export function downloadCV(cv: CV, avatar: string, selectedLanguage: Lang) {
  return () => {
    pdf(<MyDocument cv={cv} avatar={avatar} lang={selectedLanguage}/>)
      .toBlob()
      .then(blob => {
        console.log('blob');
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = selectedLanguage.filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      });
  };
}
