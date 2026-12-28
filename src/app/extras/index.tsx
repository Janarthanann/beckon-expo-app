import { useRouter } from 'expo-router';
import { DetailRow, NavBar, Screen, Txt } from '@/components';
import { index } from '@/data/extras';
import { Group, Note, RowsCard } from '@/features/account';

/**
 * Widgets & Watch (`/extras`, from Account › Widgets & Watch; an app addition: Figma has the frames, not a list): iOS Extras · 01–11
 * (Figma 10014:31716…31873) in Figma's order, drawn at real size with the app's components, then the Apple Watch (Watch · 01). Real
 * widgets, Live Activities and a watchOS app need native targets (README).
 */
export default function ExtrasIndex() {
  const router = useRouter();
  return (
    <Screen header={<NavBar title={index.title} />} topGap={12} gap={20}>
      <Txt variant="bodyM" tone="secondary">
        {index.intro}
      </Txt>
      <Group label={index.iphoneLabel}>
        <RowsCard inset separator={false}>
          {index.previews.map((p, i) => (
            <DetailRow
              key={p.key}
              icon={p.icon}
              title={`${p.key} · ${p.title}`}
              subtitle={p.detail}
              chevron
              divider={i < index.previews.length - 1}
              onPress={() => router.push(p.to)}
            />
          ))}
        </RowsCard>
      </Group>
      <Group label={index.watchLabel}>
        <RowsCard inset separator={false}>
          <DetailRow icon={index.watch.icon} title={index.watch.title} subtitle={index.watch.detail} chevron onPress={() => router.push(index.watch.to)} />
        </RowsCard>
      </Group>
      <Note>{index.build}</Note>
    </Screen>
  );
}
