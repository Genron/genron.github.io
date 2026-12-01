import {CV} from '../types/types';
import {LanguageCode} from './language';

const copy = {
  de: {personal: 'Persönliche Daten', profile: 'Kurzprofil', languages: 'Sprachen',
    skills: 'Fähigkeiten', presentations: 'Vorträge'},
  en: {personal: 'Personal Details', profile: 'Profile', languages: 'Languages',
    skills: 'Skills', presentations: 'Presentations'},
};

export function getProfessionalCv(cv: CV, language: LanguageCode) {
  const labels = copy[language];
  const personal = cv.categories.find(category => category.title === labels.personal);
  const personalContent = (title: string) =>
    personal?.entries.find(entry => entry.title === title)?.content.__html ?? [];
  const categoryIds = new Map([
    [labels.skills, 'skills'],
    [labels.presentations, 'presentations'],
  ]);
  const categories = cv.categories.flatMap(category => {
    const section = category.portfolioSection;
    const id = section && ['career', 'education', 'learning', 'projects'].includes(section)
      ? section
      : categoryIds.get(category.title);
    return id && category.entries.length ? [{id, ...category}] : [];
  });

  return {
    categories,
    introduction: personalContent(labels.profile).map(line => line.trim()).filter(Boolean).join(' '),
    languages: personalContent(labels.languages).map(line => line.replace(/^- /, '').trim()).filter(Boolean),
    languagesTitle: labels.languages,
  };
}

export const cvLinkPattern = /^<a href='(https?:\/\/[^']+)'>(.+)<\/a>$/;
