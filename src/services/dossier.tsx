import React from 'react';
import {pdf} from '@react-pdf/renderer';
import {FullCvDocument} from '../FullCvDocument';
import cvDe from '../data/cv_de.json';
import cvEn from '../data/cv_en.json';
import portrait from '../data/me.jpg';
import {renderCompactCV, saveDownload} from './utis';
import {createStoredZip} from './storedZip';

const certificates = [
  'CYP-Banking-Finance-Essentials-oeffentliche-kopie.pdf',
  'iSAQB-CPSA-F-oeffentliche-kopie.pdf',
];

export async function downloadDossier() {
  const files: Record<string, Uint8Array> = {};
  for (const filename of certificates) {
    const response = await fetch(`${process.env.PUBLIC_URL}/dossier/${filename}`);
    if (!response.ok) {
      throw new Error(`Certificate unavailable: ${filename}`);
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') {
      throw new Error(`Invalid certificate PDF: ${filename}`);
    }
    files[filename] = bytes;
  }

  for (const [language, cv] of [['de', cvDe], ['en', cvEn]] as const) {
    const compact = await renderCompactCV(cv, portrait, language);
    const full = await pdf(<FullCvDocument cv={cv} avatar={portrait} language={language}/>).toBlob();
    files[`cv_sanfratello_kompakt_${language}.pdf`] = new Uint8Array(await compact.arrayBuffer());
    files[`cv_sanfratello_vollstaendig_${language}.pdf`] = new Uint8Array(await full.arrayBuffer());
  }

  // The PDFs are compressed already. Store them directly to avoid recompressing in the browser.
  saveDownload(createStoredZip(files), 'marco-sanfratello-dossier.zip');
}
