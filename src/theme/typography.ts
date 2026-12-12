import { Platform, type TextStyle } from 'react-native';

const fontSans = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const typography: Record<string, TextStyle> = {
  hero: {
    fontFamily: fontSans,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  title: {
    fontFamily: fontSans,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  subtitle: {
    fontFamily: fontSans,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  bodyBold: {
    fontFamily: fontSans,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  body: {
    fontFamily: fontSans,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontSans,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  micro: {
    fontFamily: fontSans,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
    lineHeight: 14,
  },
};
