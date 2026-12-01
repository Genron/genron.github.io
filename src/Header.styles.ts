import {StyleSheet} from '@react-pdf/renderer';
import {Color, Font, pageInset} from './styles';

export const headerStyles = StyleSheet.create({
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
  contact: {
    color: Color.muted,
    fontSize: 10.25,
    gap: 3,
    marginTop: 8,
  },
  contactLink: {
    color: Color.accent,
  },
});
