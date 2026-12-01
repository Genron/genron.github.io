import React from 'react';
import {Link, StyleSheet, Text, View} from '@react-pdf/renderer';
import {LanguageCode} from './services/language';
import {Color, pageInset} from './styles';
import {CVContact} from './types/types';

interface Props {
  label: string;
  language: LanguageCode;
  contact?: Pick<CVContact, 'linkedin' | 'github'>;
}

export function Footer({label, language, contact}: Props) {
  return (
    <View fixed style={styles.footer}>
      <View style={styles.links}>
        <Link src={`https://genron.github.io/?l=${language}`} style={styles.link}>genron.github.io</Link>
        {contact?.linkedin && <Link src={contact.linkedin} style={styles.link}>LinkedIn</Link>}
        {contact?.github && <Link src={contact.github} style={styles.link}>GitHub</Link>}
      </View>
      <Text render={({pageNumber, totalPages}) => `${label}  ·  ${pageNumber} / ${totalPages}`}/>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    bottom: 31,
    left: pageInset,
    right: pageInset,
    borderTop: `0.7pt solid ${Color.rule}`,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    color: Color.muted,
    fontSize: 9.5,
  },
  links: {
    flexDirection: 'row',
    gap: 12,
  },
  link: {
    color: Color.accent,
    textDecoration: 'none',
  },
});
