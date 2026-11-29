import React from 'react';
import {Link, StyleSheet, Text, View} from '@react-pdf/renderer';
import {LanguageCode} from './services/language';
import {Color, pageInset} from './styles';

export function Footer({label, language}: {label: string; language: LanguageCode}) {
  return (
    <View fixed style={styles.footer}>
      <Link src={`https://genron.github.io/?l=${language}`} style={styles.link}>genron.github.io</Link>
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
  link: {
    color: Color.accent,
    textDecoration: 'none',
  },
});
