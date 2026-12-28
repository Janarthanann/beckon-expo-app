import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  title: string;
  /** Small line above the title ("This week"). */
  kicker?: string;
  /** Show a back button before the title (pushed screens inside a tab). */
  back?: boolean;
  /** The action on the right, usually a lifted `IconButton`. */
  right?: ReactNode;
};

/** Figma `Page Header`: kicker in Label/M over a Display/M title, with an optional action. 68pt tall, 60 without the kicker. */
export function PageHeader({ title, kicker, back, right }: Props) {
  const router = useRouter();
  return (
    <View style={[styles.row, { minHeight: kicker ? 68 : 60 }]}>
      {back ? (
        <IconButton icon="caret-left" accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      ) : null}
      <View style={styles.titles}>
        {kicker ? (
          <Txt variant="labelM" tone="secondary">
            {kicker}
          </Txt>
        ) : null}
        <Txt variant="displayM" numberOfLines={1}>
          {title}
        </Txt>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  titles: { flex: 1, gap: 2 },
});
