import {LanguageCode} from '../services/language';
import {CV} from '../types/types';
import {portfolioProfile} from './portfolioProfile';

const fullCvCopy = {
  de: {title: 'Vollständiger Lebenslauf', personal: 'Persönliche Daten',
    professional: ['Fähigkeiten', 'Vorträge'], projectDetails: ['Rolle:', 'Technologien:'],
    profile: 'Kurzprofil', languages: 'Sprachen'},
  en: {title: 'Full curriculum vitae', personal: 'Personal Details',
    professional: ['Skills', 'Presentations'], projectDetails: ['Role:', 'Technologies:'],
    profile: 'Profile', languages: 'Languages'},
};

export function getFullCv(cv: CV, language: LanguageCode) {
  const copy = fullCvCopy[language];
  const personal = cv.categories.find(category => category.title === copy.personal);
  const categories = cv.categories.filter(category =>
    ['career', 'education', 'learning', 'projects'].includes(category.portfolioSection ?? '')
    || copy.professional.includes(category.title),
  );
  const introduction = personal?.entries.find(entry => entry.title === copy.profile)
    ?.content.__html.map(line => line.trim()).filter(Boolean).join(' ') || portfolioProfile[language].introduction;
  const languages = personal?.entries.find(entry => entry.title === copy.languages)
    ?.content.__html.map(line => line.replace(/^- /, '').trim()).filter(Boolean) ?? [];

  return {copy, categories, introduction, languages};
}

export function getCvLineLink(line: string) {
  const match = line.match(/^<a href='(https?:\/\/[^']+)'>(.+)<\/a>$/);
  return match ? {href: match[1], label: match[2]} : undefined;
}
