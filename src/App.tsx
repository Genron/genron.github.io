import {Fragment, useEffect, useRef, useState} from 'react';
import './App.css';
import cvDe from './data/cv_de.json';
import cvEn from './data/cv_en.json';
import portrait from './data/me.jpg';
import {PortfolioCategory, PortfolioCvEntries} from './PortfolioCategory';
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
    skillsCategory: 'Fähigkeiten',
    categoryToggle: {expand: 'Mehr anzeigen', collapse: 'Weniger anzeigen'},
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
    skillsCategory: 'Skills',
    categoryToggle: {expand: 'Show more', collapse: 'Show less'},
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
const downloadCooldownMs = 500;

function App() {
  const language = getLanguageCode();
  const cv = cvByLanguage[language];
  const text = copy[language];
  const profile = portfolioProfile[language];
  const [downloading, setDownloading] = useState<Download | null>(null);
  const [coolingDown, setCoolingDown] = useState<Download[]>([]);
  const [downloadError, setDownloadError] = useState<string>();
  const downloadInProgress = useRef(false);
  const cooldownTimers = useRef(new Map<Download, number>()).current;
  const role = cv.categories.find(category => category.portfolioSection === 'career')
    ?.entries[0]?.content.title;
  const skills = cv.categories.find(category => category.title === text.skillsCategory)?.entries;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => () => {
    cooldownTimers.forEach(timer => window.clearTimeout(timer));
    cooldownTimers.clear();
  }, [cooldownTimers]);

  async function handleDownload(download: Download) {
    if (downloadInProgress.current || cooldownTimers.has(download)) return;

    downloadInProgress.current = true;
    setDownloading(download);
    setDownloadError(undefined);
    try {
      if (download === 'cv') {
        await downloadCV(cv, portrait, language);
      } else {
        await downloadDossier();
      }
      const timer = window.setTimeout(() => {
        cooldownTimers.delete(download);
        setCoolingDown(Array.from(cooldownTimers.keys()));
      }, downloadCooldownMs);
      cooldownTimers.set(download, timer);
      setCoolingDown(Array.from(cooldownTimers.keys()));
    } catch {
      setDownloadError(download === 'cv' ? text.downloadError : text.dossierError);
    } finally {
      downloadInProgress.current = false;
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
                      onClick={() => handleDownload('dossier')}
                      disabled={downloading !== null || coolingDown.includes('dossier')}>
                {downloading === 'dossier' ? text.preparingDossier : text.dossier}
              </button>
              <button className="portfolio-download" type="button"
                      onClick={() => handleDownload('cv')}
                      disabled={downloading !== null || coolingDown.includes('cv')}>
                {downloading === 'cv' ? text.preparing : text.cv}
              </button>
              {downloadError && (
                <p className="portfolio-download-error" role="alert">{downloadError}</p>
              )}
            </div>
          </section>

          <PortfolioCategory id="expertise" title={text.expertise} labels={text.categoryToggle} preview={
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
          }>
            {skills?.length ? <PortfolioCvEntries entries={skills}/> : null}
          </PortfolioCategory>

          {sectionOrder.map(section => {
            const category = cv.categories.find(category => category.portfolioSection === section);
            if (!category) return null;

            return (
              <PortfolioCategory id={section} key={section} title={text.sections[section].title}
                                 labels={text.categoryToggle} preview={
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
              }>
                {category.entries.length > 0 && <PortfolioCvEntries entries={category.entries}/>}
              </PortfolioCategory>
            );
          })}
        </main>
        {(cv.contact?.linkedin || cv.contact?.github) && (
          <footer className="portfolio-footer">
            {cv.contact.linkedin && <a href={cv.contact.linkedin}>LinkedIn</a>}
            {cv.contact.github && <a href={cv.contact.github}>GitHub</a>}
          </footer>
        )}
      </div>
    </div>
  );
}

export default App;
