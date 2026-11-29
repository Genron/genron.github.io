import React from 'react';
import {StyleSheet, Text, View} from '@react-pdf/renderer';
import {Avatar} from './Avatar';
import {Color, Font, pageInset} from './styles';

interface Props {
  image: string;
  title: string;
  role?: string;
  focus: string;
  introduction: string;
}

export function Header({image, title, role, focus, introduction}: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {role && <Text style={styles.role}>{role}</Text>}
        <Text style={styles.focus}>{focus}</Text>
        <Text style={styles.introduction}>{introduction}</Text>
      </View>
      <Avatar image={image}/>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Color.paper,
    padding: `45pt ${pageInset}pt 36pt`,
    minHeight: 205,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 19,
  },
  text: {
    flex: 1,
    paddingTop: 5,
  },
  title: {
    fontFamily: Font.bold,
    fontSize: 32,
    marginBottom: 9,
  },
  role: {
    color: Color.accent,
    fontFamily: Font.bold,
    fontSize: 13,
    marginBottom: 8,
  },
  focus: {
    fontFamily: Font.bold,
    fontSize: 15,
    marginBottom: 5,
  },
  introduction: {
    color: Color.muted,
    fontSize: 11.25,
  },
});
