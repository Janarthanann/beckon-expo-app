import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  title?: string;
  /** Figma `Leading`: Back (caret, pushed screens) or Close (x, modals). */
  leading?: 'back' | 'close';
  /** Replace the leading button; pass `null` for none. */
  left?: ReactNode | null;
  /** Trailing control, usually a lifted `IconButton` ("dots-three"). */
  right?: ReactNode;
  onBack?: () => void;
};

/** Figma `Nav Bar`: 52pt bar under the status bar, lifted leading button, centered Title/S, optional trailing button. */
export function NavBar({ title, leading = 'back', left, right, onBack }: Props) {
  const router = useRouter();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  const lead =
    left === undefined ? (
      <IconButton icon={leading === 'close' ? 'x' : 'caret-left'} accessibilityLabel={leading === 'close' ? 'Close' : 'Back'} onPress={back} />
    ) : (
      left
    );
  return (
    <View style={styles.bar}>
      <View style={styles.side}>{lead}</View>
      {title ? (
        <Txt variant="titleS" numberOfLines={1} style={styles.title}>
          {title}
        </Txt>
      ) : null}
      <View style={[styles.side, styles.end]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 52, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  side: { minWidth: 44, height: 44, justifyContent: 'center' },
  end: { alignItems: 'flex-end' },
  title: { position: 'absolute', left: 81, right: 81, textAlign: 'center' },
});
