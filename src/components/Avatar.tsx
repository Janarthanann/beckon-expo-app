import { StyleSheet, View } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { useTheme } from '@/theme/ThemeProvider';
import type { TypeStyle } from '@/theme/tokens';
import { Txt } from './Txt';

type Size = 's' | 'm' | 'l' | 'xl';

/** The circle, and the initials: SemiBold 13 / 15 on S and M, Figma's Title/S (18) on L and Title/L (24) on XL. */
const SIZES: Record<Size, { box: number; font: number; variant?: TypeStyle }> = {
  s: { box: 32, font: 13 },
  m: { box: 40, font: 15 },
  l: { box: 56, font: 18, variant: 'titleS' },
  xl: { box: 80, font: 24, variant: 'titleL' },
};

type Props = {
  size?: Size;
  /** Figma `Type=Photo`. */
  photo?: ImageProps['source'];
  /** Figma `Type=Initials` ("HR"). */
  initials?: string;
};

/**
 * Figma `Avatar` 26:147: Type (Photo / Initials) × Size (S 32, M 40, L 56, XL 80). Initials S–L are an initials tile: `bg/tile` with
 * the 0.5pt `border/default` hairline ("HR" in SemiBold, `text/secondary`). XL initials keep a plain `bg/subtle` disc (as Figma), and
 * so does a photo (under the image).
 */
export function Avatar({ size = 'm', photo, initials }: Props) {
  const { colors, fonts } = useTheme();
  const { box, font, variant } = SIZES[size];
  const tile = !photo && size !== 'xl';
  return (
    <View
      style={[
        styles.circle,
        { width: box, height: box, borderRadius: box / 2, backgroundColor: tile ? colors.bg.tile : colors.bg.subtle },
        tile && { borderWidth: 0.5, borderColor: colors.border.default },
      ]}
    >
      {photo ? (
        <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : variant ? (
        <Txt variant={variant} color={colors.text.secondary}>
          {initials}
        </Txt>
      ) : (
        <Txt color={colors.text.secondary} style={{ fontFamily: fonts.semibold, fontSize: font, lineHeight: Math.round(font * 1.3) }}>
          {initials}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
