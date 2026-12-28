import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Input, NavBar, Screen } from '@/components';
import { personal } from '@/data/account';
import { images } from '@/data/images';
import { maya } from '@/data/profile';
import { haptics, withHaptic } from '@/motion/haptics';

/**
 * Account · 02 Personal info (Figma Light 12018:13681, Dark 12018:21430) at 2:07 PM: Maya's photo (Change photo answers the tap), and
 * Name, Email, Phone (a masked number for drivers) and Work, each editable and clearable. Save goes back.
 */
export default function PersonalInfo() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(personal.fields.map((f) => [f.key, f.value])));
  return (
    <Screen
      header={<NavBar title={personal.title} />}
      topGap={12}
      gap={16}
      avoidKeyboard
      footer={
        <Button
          label={personal.save}
          block
          onPress={() => {
            haptics.success();
            router.back();
          }}
        />
      }
    >
      <View style={styles.photo}>
        <Avatar size="xl" photo={images[maya.photo]} />
        <Button label={personal.changePhoto} variant="ghost" size="small" onPress={withHaptic(() => {})} style={styles.center} />
      </View>
      {personal.fields.map((f) => (
        <Input
          key={f.key}
          label={f.label}
          icon={f.icon}
          value={values[f.key]}
          onChangeText={(text) => setValues((v) => ({ ...v, [f.key]: text }))}
          clearable
          helper={f.helper}
          keyboardType={f.keyboard ?? 'default'}
          autoCapitalize={f.keyboard === 'email-address' ? 'none' : 'words'}
          autoCorrect={false}
          returnKeyType="done"
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma `Photo`: the 80pt avatar and the Ghost Small "Change photo", 6pt apart, centred.
  photo: { alignItems: 'center', gap: 6 },
  center: { alignSelf: 'center' },
});
