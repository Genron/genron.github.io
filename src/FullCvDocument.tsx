import React from 'react';
import {Document, Link, Page, Text, View} from '@react-pdf/renderer';
import {Footer} from './Footer';
import {Header} from './Header';
import {getCvLineLink, getFullCv} from './data/fullCv';
import {portfolioProfile} from './data/portfolioProfile';
import {LanguageCode} from './services/language';
import {fullCvStyles as styles} from './FullCvDocument.styles';
import {CategoryEntry, CV} from './types/types';

interface Props {
  avatar: string;
  cv: CV;
  language: LanguageCode;
}

export function FullCvDocument({avatar, cv, language}: Props) {
  const {copy, categories, introduction, languages} = getFullCv(cv, language);
  const profile = portfolioProfile[language];
  const career = cv.categories.find(category => category.portfolioSection === 'career');

  return (
    <Document title={`${cv.title} | ${copy.title}`} author={cv.title} language={language}>
      <Page size="A4" style={styles.page}>
        <Header image={avatar} title={cv.title} role={career?.entries[0]?.content.title}
                focus={profile.focus} introduction={introduction} contact={cv.contact} language={language}/>
        <View style={styles.content}>
          {categories.map(category => (
            <FullCvSection key={category.title} title={category.title} entries={category.entries}
                           projectDetails={category.portfolioSection === 'projects' ? copy.projectDetails : undefined}/>
          ))}
          {languages.length > 0 && (
            <View wrap={false} style={styles.section}>
              <FullCvSectionHeading title={copy.languages}/>
              <Text style={styles.body}>{languages.join(' · ')}</Text>
            </View>
          )}
        </View>
        <Footer label={copy.title} language={language} contact={cv.contact}/>
      </Page>
    </Document>
  );
}

function FullCvSection({title, entries, projectDetails}: {
  title: string;
  entries: CategoryEntry[];
  projectDetails?: string[];
}) {
  if (!entries.length) return null;

  return (
    <>
      {/* Keep a repeated heading off the previous page when its first entry needs to wrap. */}
      <View minPresenceAhead={projectDetails ? 190 : 78}/>
      <View style={styles.section}>
        <FullCvSectionHeading title={title} fixed/>
        {entries.map(entry => (
          <FullCvEntry key={`${entry.title}-${entry.content.title ?? ''}`} entry={entry}
                       projectDetails={projectDetails}/>
        ))}
      </View>
    </>
  );
}

function FullCvSectionHeading({title, fixed = false}: {title: string; fixed?: boolean}) {
  return (
    <View fixed={fixed} style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function FullCvEntry({entry: {title, content}, projectDetails}: {
  entry: CategoryEntry;
  projectDetails?: string[];
}) {
  return (
    <View style={styles.entry} wrap={false}>
      <View style={styles.entryHeading}>
        <Text style={styles.entryTitle}>{content.title ?? title}</Text>
        {content.title && <Text style={styles.period}>{title}</Text>}
      </View>
      {content.__html.filter(line => line.trim()).map((line, index, lines) => {
        const link = getCvLineLink(line);
        if (link) return <Link key={index} src={link.href} style={styles.link}>{link.label}</Link>;
        if (projectDetails && line.startsWith('- ')) {
          return (
            <View key={index} style={styles.bulletRow}>
              <Text style={styles.bulletMarker}>•</Text>
              <Text style={styles.bulletText} hyphenationCallback={word => [word]}>{line.slice(2)}</Text>
            </View>
          );
        }
        const detail = projectDetails?.find(label => line.startsWith(label));
        if (detail) {
          const followsDetail = projectDetails?.some(label => lines[index - 1]?.startsWith(label));
          return (
            <Text key={index} style={followsDetail ? styles.body : [styles.body, styles.projectDetails]}
                  hyphenationCallback={word => [word]}>
              <Text style={styles.detailLabel}>{detail}</Text>{line.slice(detail.length)}
            </Text>
          );
        }
        return <Text key={index} style={styles.body} hyphenationCallback={word => [word]}>{line}</Text>;
      })}
    </View>
  );
}
