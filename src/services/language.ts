export interface Lang {
  lang: string;
  filename: string;
}

export type LanguageCode = 'de' | 'en';

export const Language: Record<LanguageCode, Lang> = {
  de: {
    lang: 'Deutsch',
    filename: 'cv_sanfratello_de.pdf',
  },
  en: {
    lang: 'English',
    filename: 'cv_sanfratello_en.pdf',
  },
};

export function getLanguageCode(): LanguageCode {
  const requested = new URLSearchParams(window.location.search).get('l');
  return requested?.toLowerCase() === 'de' ? 'de' : 'en';
}
