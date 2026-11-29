import {StyleSheet} from '@react-pdf/renderer';
import {Color, Font, pageInset} from './styles';

export const fullCvStyles = StyleSheet.create({
  page: {
    fontFamily: Font.regular,
    fontSize: 10.5,
    color: Color.ink,
    paddingTop: 36,
    paddingBottom: 70,
  },
  content: {
    marginHorizontal: pageInset,
  },
  section: {
    marginBottom: 8,
  },
  sectionHeader: {
    borderTop: `0.7pt solid ${Color.rule}`,
    paddingTop: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: Font.bold,
    fontSize: 16,
  },
  entry: {
    marginBottom: 9,
  },
  entryHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 3,
  },
  entryTitle: {
    fontFamily: Font.bold,
    fontSize: 11.5,
    flexShrink: 1,
  },
  period: {
    color: Color.muted,
    fontSize: 10,
    flexShrink: 0,
  },
  body: {
    color: Color.muted,
    lineHeight: 1.35,
  },
  bulletRow: {
    marginLeft: 4,
    flexDirection: 'row',
    gap: 5,
  },
  bulletMarker: {
    color: Color.muted,
    lineHeight: 1.35,
  },
  bulletText: {
    flex: 1,
    color: Color.muted,
    lineHeight: 1.35,
  },
  projectDetails: {
    marginTop: 4,
  },
  detailLabel: {
    fontFamily: Font.bold,
  },
  link: {
    color: Color.accent,
    lineHeight: 1.35,
  },
});
