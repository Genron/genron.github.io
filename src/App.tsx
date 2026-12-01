import {Fragment, MouseEvent, useEffect, useRef, useState} from 'react';
import './App.css';
import cvDe from './data/cv_de.json';
import cvEn from './data/cv_en.json';
import portrait from './data/me.jpg';
import {PortfolioCategory, PortfolioCvEntries} from './PortfolioCategory';
import {portfolioProfile, portfolioTechnologies} from './data/portfolioProfile';
import {getLanguageCode, Language, LanguageCode} from './services/language';
import {getProfessionalCv} from './services/professionalCv';
import {downloadCV} from './services/utis';
import {downloadDossier} from './services/dossier';
import {CV} from './types/types';

const cvByLanguage: Record<LanguageCode, CV> = {de: cvDe, en: cvEn};

const copy = {
  de: {
    portrait: 'Porträt von Marco Sanfratello',
    navigation: 'Seitennavigation',
    languages: 'Sprache',
    expertise: 'Expertise',
    navigationCategories: {
      projects: 'Projekte',
      career: 'Werdegang',
      learning: 'Weiterbildungen',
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
    navigationCategories: {
      projects: 'Projects',
      career: 'Career',
      learning: 'Training',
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

function openCategory(hash: string) {
  const category = document.getElementById(hash.slice(1));
  if (category instanceof HTMLDetailsElement && category.classList.contains('portfolio-section')) {
    category.open = true;
    return category;
  }
}

function openLinkedCategory(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    openCategory(event.currentTarget.hash);
  }
}

function App() {
  const language = getLanguageCode();
  const cv = cvByLanguage[language];
  const text = copy[language];
  const profile = portfolioProfile[language];
  const {categories, languages, languagesTitle} = getProfessionalCv(cv, language);
  const [downloading, setDownloading] = useState<Download | null>(null);
  const [coolingDown, setCoolingDown] = useState<Download[]>([]);
  const [downloadError, setDownloadError] = useState<string>();
  const downloadInProgress = useRef(false);
  const cooldownTimers = useRef(new Map<Download, number>()).current;
  const role = categories.find(category => category.id === 'career')
    ?.entries[0]?.content.title;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const openHashCategory = () => openCategory(window.location.hash);
    openHashCategory()?.scrollIntoView();
    window.addEventListener('hashchange', openHashCategory);
    return () => window.removeEventListener('hashchange', openHashCategory);
  }, []);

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
            <a href="#expertise" onClick={openLinkedCategory}>{text.expertise}</a>
            {Object.entries(text.navigationCategories).map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={openLinkedCategory}>{label}</a>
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

          <PortfolioCategory id="expertise" title={text.expertise}>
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
          </PortfolioCategory>

          {categories.map(({id, title, entries}) => (
            <PortfolioCategory key={id} id={id} title={title}>
              <PortfolioCvEntries entries={entries}/>
            </PortfolioCategory>
          ))}
          {languages.length > 0 && (
            <PortfolioCategory id="languages" title={languagesTitle}>
              <ul>{languages.map(label => <li key={label}>{label}</li>)}</ul>
            </PortfolioCategory>
          )}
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
