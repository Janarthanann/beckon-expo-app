import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ListGroup, ListRow, NavBar, Screen, Txt } from '@/components';
import { askKnows } from '@/data/ask';

/**
 * Ask Beckon · 08 What Beckon knows (Figma Light 12020:1059, Dark 12020:14091; 12:52 PM): what the assistant uses to plan, by group
 * (Places, Your usuals, People & work) with each value, and Learning: "Learn from my rides" (on; the switch is live) and "Clear what
 * Beckon knows" (Danger; no designed confirmation, so it only answers the tap). Opened from the Ask Beckon nav bar's note-pencil.
 */
export default function WhatBeckonKnows() {
  const [learn, setLearn] = useState(true);
  return (
    <Screen header={<NavBar title={askKnows.title} />} topGap={10} gap={18}>
      <Txt variant="bodyM" tone="secondary">
        {askKnows.intro}
      </Txt>
      {askKnows.groups.map((group) => (
        <View key={group.label} style={styles.group}>
          <Txt variant="kicker" tone="secondary" style={styles.label}>
            {group.label}
          </Txt>
          <ListGroup>
            {group.rows.map((row, i) => (
              <ListRow key={row.label} icon={row.icon} label={row.label} value={row.value} chevron={false} divider={i < group.rows.length - 1} />
            ))}
          </ListGroup>
        </View>
      ))}
      <View style={styles.group}>
        <Txt variant="kicker" tone="secondary" style={styles.label}>
          {askKnows.learning.label}
        </Txt>
        <ListGroup>
          <ListRow icon="sparkle" label={askKnows.learning.learn} on={learn} onToggle={setLearn} divider />
          <ListRow icon="trash" label={askKnows.learning.clear} danger chevron={false} onPress={() => {}} />
        </ListGroup>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { paddingLeft: 16 },
});
