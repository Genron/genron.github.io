import {Fragment, useEffect, useState} from 'react';
import './App.css';
import cvDe from './data/cv_de.json';
import cvEn from './data/cv_en.json';
import portrait from './data/me.jpg';
import {portfolioProfile, portfolioTechnologies} from './data/portfolioProfile';
import {getLanguageCode, Language, LanguageCode} from './services/language';
import {downloadCV} from './services/utis';
import {downloadDossier} from './services/dossier';
import {CV} from './types/types';

const cvByLanguage: Record<LanguageCode, CV> = {de: cvDe, en: cvEn};
const sectionOrder = ['projects', 'career', 'learning'] as const;

const copy = {
  de: {
    portrait: 'Porträt von Marco Sanfratello',
    navigation: 'Seitennavigation',
    languages: 'Sprache',
    expertise: 'Expertise',
    sections: {
      projects: {nav: 'Projekte', title: 'Ausgewählte Projekte'},
      career: {nav: 'Werdegang', title: 'Beruflicher Werdegang'},
      learning: {nav: 'Weiterbildungen', title: 'Ausgewählte Weiterbildungen'},
    },
    downloads: 'Downloads',
    cv: 'CV Deutsch (PDF)',
    dossier: 'Bewerbungsdossier (ZIP)',
    preparing: 'PDF wird erstellt …',
    preparingDossier: 'Dossier wird erstellt …',
    downloadError: 'Der CV konnte nicht heruntergeladen werden. Bitte versuche es erneut.',
    dossierError: 'Das Dossier konnte nicht heruntergeladen werden. Bitte versuche es erneut.',
  },
  en: {
    portrait: 'Portrait of Marco Sanfratello',
    navigation: 'Site navigation',
    languages: 'Language',
    expertise: 'Expertise',
    sections: {
      projects: {nav: 'Projects', title: 'Selected Projects'},
      career: {nav: 'Career', title: 'Career History'},
      learning: {nav: 'Training', title: 'Selected Training'},
    },
    downloads: 'Downloads',
    cv: 'CV English (PDF)',
    dossier: 'Application dossier (ZIP)',
    preparing: 'Preparing PDF …',
    preparingDossier: 'Preparing dossier …',
    downloadError: 'The CV could not be downloaded. Please try again.',
    dossierError: 'The application dossier could not be downloaded. Please try again.',
  },
};

type Download = 'cv' | 'dossier';

function App() {
  const language = getLanguageCode();
  const cv = cvByLanguage[language];
  const text = copy[language];
  const profile = portfolioProfile[language];
  const [downloading, setDownloading] = useState<Download | null>(null);
  const [downloadError, setDownloadError] = useState<string>();
  const role = cv.categories.find(category => category.portfolioSection === 'career')
    ?.entries[0]?.content.title;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  async function handleDownload(download: Download) {
    setDownloading(download);
    setDownloadError(undefined);
    try {
      if (download === 'cv') {
        await downloadCV(cv, portrait, language);
      } else {
        await downloadDossier();
      }
    } catch {
      setDownloadError(download === 'cv' ? text.downloadError : text.dossierError);
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="portfolio">
      <div className="portfolio-page">
        <header className="portfolio-header">
          <a className="portfolio-brand" href="#profile">{cv.title}</a>
          <nav className="portfolio-nav" aria-label={text.navigation}>
            <a href="#expertise">{text.expertise}</a>
            {sectionOrder.map(section => (
              <a key={section} href={`#${section}`}>{text.sections[section].nav}</a>
            ))}
          </nav>
          <nav className="portfolio-languages" aria-label={text.languages}>
            {(['de', 'en'] as const).map(code => (
              <a
                key={code}
                href={`?l=${code}`}
                hrefLang={code}
                lang={code}
                aria-label={Language[code].lang}
                aria-current={language === code ? 'page' : undefined}
              >
                {code.toUpperCase()}
              </a>
            ))}
          </nav>
        </header>

        <main>
          <section className="portfolio-hero" id="profile" aria-labelledby="portfolio-name">
            <div className="portfolio-intro">
              <h1 id="portfolio-name">{cv.title}</h1>
              <p className="portfolio-role">{role}</p>
              <p className="portfolio-focus">{profile.focus}</p>
              <p className="portfolio-summary">{profile.introduction}</p>
            </div>
            <img className="portfolio-portrait" src={portrait} alt={text.portrait}/>
            <div className="portfolio-downloads" aria-label={text.downloads} role="group">
              <button className="portfolio-download portfolio-download-primary" type="button"
                      onClick={() => handleDownload('dossier')} disabled={downloading !== null}>
                {downloading === 'dossier' ? text.preparingDossier : text.dossier}
              </button>
              <button className="portfolio-download" type="button"
                      onClick={() => handleDownload('cv')} disabled={downloading !== null}>
                {downloading === 'cv' ? text.preparing : text.cv}
              </button>
              {downloadError && (
                <p className="portfolio-download-error" role="alert">{downloadError}</p>
              )}
            </div>
          </section>

          <section className="portfolio-section" id="expertise">
            <h2>{text.expertise}</h2>
            <dl className="portfolio-expertise">
              <div>
                <dt>{profile.domainLabel}</dt>
                <dd>{profile.domain.join(' · ')}</dd>
              </div>
              <div>
                <dt>{profile.technologyLabel}</dt>
                <dd>
                  {portfolioTechnologies.map((technologies, index) => (
                    <Fragment key={technologies[0]}>
                      {index > 0 && <br/>}
                      {technologies.join(' · ')}
                    </Fragment>
                  ))}
                </dd>
              </div>
            </dl>
          </section>

          {sectionOrder.map(section => {
            const category = cv.categories.find(category => category.portfolioSection === section);
            if (!category) return null;

            return (
              <section className="portfolio-section" id={section} key={section}>
                <h2>{text.sections[section].title}</h2>
                <ul className="portfolio-entries">
                  {category.entries.map(({title: period, content}) => {
                    const entry = content.portfolio;
                    if (!entry) return null;

                    return (
                      <li className="portfolio-entry" key={entry.title}>
                        <h3>{entry.title}</h3>
                        <span className="portfolio-entry-meta">{period.replace(' - ', ' – ')}</span>
                        <p>{entry.summary}</p>
                        {entry.technologies && (
                          <span className="portfolio-entry-tech">{entry.technologies.join(' · ')}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}

export default App;
