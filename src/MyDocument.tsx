import React, {ReactNode} from 'react';
import {Document, Page, PDFViewer, StyleSheet, Text, View} from '@react-pdf/renderer';
import {Header} from './Header';
import {Footer} from './Footer';
import {Color, Font, pageInset} from './styles';
import {getLanguageCode, LanguageCode} from './services/language';
import {CV} from './types/types';
import {compactCvCopy} from './data/compactCvCopy';
import {portfolioProfile, portfolioTechnologies} from './data/portfolioProfile';
import cvDe from './data/cv_de.json';
import cvEn from './data/cv_en.json';
import portrait from './data/me.jpg';

export function MyDocument1() {
  const language = getLanguageCode();
  const cv = language === 'de' ? cvDe : cvEn;

  return (
    <main aria-label={compactCvCopy[language].document}>
      <PDFViewer width="100%" style={{minHeight: '99vh'}}>
        <MyDocument avatar={portrait} cv={cv} language={language}/>
      </PDFViewer>
    </main>
  );
}

interface DocumentProps {
  avatar: string;
  cv: CV;
  language: LanguageCode;
}

export function MyDocument({avatar, cv, language}: DocumentProps) {
  const copy = compactCvCopy[language];
  const profile = portfolioProfile[language];
  const [current, previous, careerDegree] = cv.categories
    .find(category => category.portfolioSection === 'career')?.entries ?? [];
  const degree = cv.categories.find(category => category.portfolioSection === 'education')?.entries[0]
    ?? careerDegree;
  const [messaging, ePlanning, webComponents] = cv.categories
    .find(category => category.portfolioSection === 'projects')?.entries
    .filter(entry => entry.content.portfolio) ?? [];
  const [bankingExam, architecture] = cv.categories
    .find(category => category.portfolioSection === 'learning')?.entries
    .filter(entry => entry.content.portfolio) ?? [];
  const allEntries = cv.categories.flatMap(category => category.entries);
  const workbench = allEntries.find(entry => entry.content.title === 'WorkbenchFX');
  const languages = allEntries.find(entry => entry.title === copy.languages)?.content.__html
    .map(line => line.replace(/^- /, ''));

  return (
    <Document title={`${cv.title} | ${copy.document}`} author={cv.title} language={language}>
      <Page size="A4" style={styles.page}>
        <Header image={avatar} title={cv.title} role={current?.content.title}
                focus={profile.focus} introduction={profile.introduction} contact={cv.contact} language={language}/>
        <View style={styles.content}>
          <View style={styles.expertise}>
            <View style={styles.axis}>
              <Text style={styles.axisLabel}>{profile.domainLabel}</Text>
              <Text style={styles.axisValue}>{profile.domain.slice(0, 2).join(', ')}</Text>
              <Text style={styles.axisValue}>{profile.domain[2]}</Text>
            </View>
            <View style={styles.axis}>
              <Text style={styles.axisLabel}>{profile.technologyLabel}</Text>
              {portfolioTechnologies.map(technologies => (
                <Text key={technologies[0]} style={styles.axisValue}>{technologies.join(', ')}</Text>
              ))}
            </View>
          </View>
          <Section title={copy.career}>
            {current && (
              <Entry title={current.content.title} period={copy.current}
                     subtitle="Dreyfus Söhne & Cie AG | Basel" summary={copy.currentDetails}/>
            )}
            {previous && (
              <Entry title={previous.content.title} period={copy.previous}
                     subtitle="Karakun AG | Basel" summary={copy.previousDetails}/>
            )}
          </Section>
          {messaging && (
            <Section title={copy.featured}>
              <Entry title="Financial Messaging Interface" period={copy.messagingPeriod}
                     subtitle={`Dreyfus Söhne & Cie AG | ${copy.messagingRole}`}
                     summary={copy.messagingDetails}
                     technologies={['Java', 'Spring Boot', 'Spring Integration', 'IBM MQ', 'ArchUnit']}/>
            </Section>
          )}
        </View>
        <Footer label={copy.document} language={language} contact={cv.contact}/>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={[styles.content, styles.continuation]}>
          <Text style={styles.continuationTitle}>{cv.title}</Text>
          <Section title={copy.projects}>
            {ePlanning && (
              <Entry title={ePlanning.content.portfolio?.title} period={ePlanning.title}
                     summary={copy.ePlanning} technologies={ePlanning.content.portfolio?.technologies}/>
            )}
            {webComponents && (
              <Entry title={webComponents.content.portfolio?.title} period={webComponents.title}
                     summary={copy.webComponents} technologies={webComponents.content.portfolio?.technologies}/>
            )}
          </Section>
          <Section title={copy.education}>
            {degree && <Entry title={copy.degree} period={degree.title} summary={copy.degreeDetails}/>}
            {bankingExam && (
              <Entry title={bankingExam.content.portfolio?.title} period={bankingExam.title}
                     summary={copy.bankingExam}/>
            )}
            {architecture && (
              <Entry title={architecture.content.portfolio?.title} period={architecture.title}
                     summary={architecture.content.portfolio?.summary}/>
            )}
          </Section>
          {workbench && (
            <Section title={copy.talks}>
              <Entry title={copy.workbench} period={workbench.title}/>
            </Section>
          )}
          {languages && (
            <Section title={copy.languages}>
              <Text style={styles.summary}>{languages.join(', ')}.</Text>
            </Section>
          )}
        </View>
        <Footer label={copy.document} language={language} contact={cv.contact}/>
      </Page>
    </Document>
  );
}

function Section({title, children}: {title: string; children: ReactNode}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} minPresenceAhead={34}>{title}</Text>
      {children}
    </View>
  );
}

interface EntryProps {
  title?: string;
  period: string;
  subtitle?: string;
  summary?: string;
  technologies?: string[];
}

function Entry({title, period, subtitle, summary, technologies}: EntryProps) {
  return (
    <View style={styles.entry} wrap={false}>
      <View style={styles.entryHeading}>
        <Text style={styles.entryTitle}>{title}</Text>
        <Text style={styles.period}>{period}</Text>
      </View>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {summary && (
        <Text style={styles.summary} hyphenationCallback={word => [word]}>{summary}</Text>
      )}
      {technologies && <Text style={styles.stack}>{technologies.join(', ')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    fontFamily: Font.regular,
    fontSize: 11.25,
    color: Color.ink,
    paddingBottom: 68,
  },
  content: {
    marginHorizontal: pageInset,
  },
  expertise: {
    borderTop: `0.7pt solid ${Color.rule}`,
    flexDirection: 'row',
    gap: 23,
    paddingTop: 24,
    paddingBottom: 22,
  },
  axis: {
    flex: 1,
  },
  axisLabel: {
    color: Color.accent,
    fontFamily: Font.bold,
    fontSize: 10.5,
    marginBottom: 5,
  },
  axisValue: {
    fontFamily: Font.bold,
    lineHeight: 1.4,
  },
  continuation: {
    paddingTop: 46,
  },
  continuationTitle: {
    color: Color.accent,
    fontFamily: Font.bold,
    fontSize: 14,
    marginBottom: 17,
  },
  section: {
    borderTop: `0.7pt solid ${Color.rule}`,
    paddingTop: 12,
    marginBottom: 13,
  },
  sectionTitle: {
    fontFamily: Font.bold,
    fontSize: 17,
    marginBottom: 14,
  },
  entry: {
    marginBottom: 17,
  },
  entryHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 16,
    marginBottom: 4,
  },
  entryTitle: {
    fontFamily: Font.bold,
    fontSize: 12.5,
    flexShrink: 1,
  },
  period: {
    color: Color.muted,
    fontSize: 10,
    flexShrink: 0,
  },
  subtitle: {
    color: Color.accent,
    fontSize: 10.25,
    marginBottom: 5,
  },
  summary: {
    color: Color.muted,
    lineHeight: 1.46,
  },
  stack: {
    color: Color.accent,
    fontFamily: Font.bold,
    fontSize: 10.25,
    marginTop: 5,
  },
});
