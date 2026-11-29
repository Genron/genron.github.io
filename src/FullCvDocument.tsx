import React from 'react';
import {Document, Link, Page, Text, View} from '@react-pdf/renderer';
import {Footer} from './Footer';
import {Header} from './Header';
import {portfolioProfile} from './data/portfolioProfile';
import {LanguageCode} from './services/language';
import {fullCvStyles as styles} from './FullCvDocument.styles';
import {CategoryEntry, CV} from './types/types';

const fullCvCopy = {
  de: {title: 'Vollständiger Lebenslauf', personal: 'Persönliche Daten', about: 'Profil und Sprachen',
    professional: ['Fähigkeiten', 'Vorträge'],
    publicEntries: ['Kurzprofil', 'Sprachen']},
  en: {title: 'Full curriculum vitae', personal: 'Personal Details', about: 'Profile and languages',
    professional: ['Skills', 'Presentations'],
    publicEntries: ['Profile', 'Languages']},
};

interface Props {
  avatar: string;
  cv: CV;
  language: LanguageCode;
}

export function FullCvDocument({avatar, cv, language}: Props) {
  const copy = fullCvCopy[language];
  const profile = portfolioProfile[language];
  const career = cv.categories.find(category => category.portfolioSection === 'career');
  const personal = cv.categories.find(category => category.title === copy.personal);
  const categories = cv.categories.filter(category =>
    ['career', 'education', 'learning', 'projects'].includes(category.portfolioSection ?? '')
    || copy.professional.includes(category.title),
  );
  const publicEntries = personal?.entries.filter(entry => copy.publicEntries.includes(entry.title)) ?? [];

  return (
    <Document title={`${cv.title} | ${copy.title}`} author={cv.title} language={language}>
      <Page size="A4" style={styles.page}>
        <Header image={avatar} title={cv.title} role={career?.entries[0]?.content.title}
                focus={profile.focus} introduction={profile.introduction}/>
        <View style={styles.content}>
          {categories.map(category => (
            <FullCvSection key={category.title} title={category.title} entries={category.entries}/>
          ))}
          {publicEntries.length > 0 && <FullCvSection title={copy.about} entries={publicEntries}/>}
        </View>
        <Footer label={copy.title} language={language}/>
      </Page>
    </Document>
  );
}


function FullCvSection({title, entries}: {title: string; entries: CategoryEntry[]}) {
  const [first, ...remaining] = entries;
  if (!first) return null;

  return (
    <View style={styles.section}>
      <View wrap={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <FullCvEntry entry={first}/>
      </View>
      {remaining.map(entry => (
        <FullCvEntry key={`${entry.title}-${entry.content.title ?? ''}`} entry={entry}/>
      ))}
    </View>
  );
}

function FullCvEntry({entry: {title, content}}: {entry: CategoryEntry}) {
  return (
    <View style={styles.entry} wrap={false}>
      <View style={styles.entryHeading}>
        <Text style={styles.entryTitle}>{content.title ?? title}</Text>
        {content.title && <Text style={styles.period}>{title}</Text>}
      </View>
      {content.__html.filter(line => line.trim()).map((line, index) => {
        const link = line.match(/^<a href='(https?:\/\/[^']+)'>(.+)<\/a>$/);
        return link
          ? <Link key={index} src={link[1]} style={styles.link}>{link[2]}</Link>
          : <Text key={index} style={styles.body} hyphenationCallback={word => [word]}>{line}</Text>;
      })}
    </View>
  );
}
