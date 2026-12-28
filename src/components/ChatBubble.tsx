import { StyleSheet, View } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { useTheme } from '@/theme/ThemeProvider';
import { LogoGlyph } from './Logo';
import { Txt } from './Txt';

type Props = {
  /** Figma `Side`: Assistant (Ask Beckon), Rider (Maya) or Driver (Elena). */
  side?: 'assistant' | 'rider' | 'driver';
  /**
   * Figma `Direction`: Incoming (left, with the sender's 28pt avatar and a `bg/surface` bubble) or Outgoing (right, inverse). In the
   * rider app Elena is Driver · Incoming and Maya Rider · Outgoing; in the driver app it's mirrored.
   */
  direction?: 'incoming' | 'outgoing';
  /** The incoming avatar for Rider / Driver (`images.avatarElena`, `images.avatarMaya`); the Assistant always shows the Logo Glyph. */
  avatar?: ImageProps['source'];
  children: string;
};

/**
 * Figma `Chat Bubble` 27:104 (Side × Direction). Incoming: the sender's 28pt avatar (the Logo Glyph for Ask Beckon) and a `bg/surface`
 * bubble (0.5pt hairline, 12 / 14 padding, Body/M), its top-left corner the small one (6), level with the avatar. Outgoing: an inverse
 * bubble on the right, its top-right corner small. Text wraps at 252pt.
 */
export function ChatBubble({ side = 'assistant', direction = 'incoming', avatar, children }: Props) {
  const { colors } = useTheme();
  if (direction === 'outgoing') {
    return (
      <View style={[styles.bubble, styles.outgoing, { backgroundColor: colors.bg.inverse }]}>
        <Txt variant="bodyM" tone="onInverse">
          {children}
        </Txt>
      </View>
    );
  }
  return (
    <View style={styles.incomingRow}>
      {/* A fixed box: a bare Svg or image in a flex row shrinks on the web. */}
      <View style={styles.avatar}>
        {side === 'assistant' || !avatar ? <LogoGlyph size={28} /> : <Image source={avatar} style={styles.photo} contentFit="cover" accessibilityIgnoresInvertColors />}
      </View>
      <View style={[styles.bubble, styles.incoming, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <Txt variant="bodyM">{children}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma: the avatar sits level with the top of the bubble; 28 + 8 + a bubble up to 281 (252 of text).
  incomingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, maxWidth: 317 },
  avatar: { width: 28, height: 28, flexShrink: 0 },
  photo: { width: 28, height: 28, borderRadius: 14 },
  bubble: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 20 },
  incoming: { flexShrink: 1, borderTopLeftRadius: 6, borderWidth: 0.5 },
  // The widest outgoing bubble is 280pt (252 of text).
  outgoing: { alignSelf: 'flex-end', maxWidth: 280, borderTopRightRadius: 6 },
});
