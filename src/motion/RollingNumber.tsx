import { useEffect, useMemo, useRef, useState } from 'react';
import { PixelRatio, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useIsFocused } from 'expo-router';
import type { TextTone } from '@/components/Txt';
import { useTheme } from '@/theme/ThemeProvider';
import { fitLine, manrope, type FontMetrics, type TypeStyle } from '@/theme/tokens';
import { ease, useReduceMotion, useScreenReady } from './timing';

/** "$1,206" (whole dollars, en-US), the app's default money format. */
const dollars = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

/** A change that lands while the screen is covered rolls this long after it's back, once the covering sheet has slid away. */
const UNCOVER_DELAY = 380;
/** A column (and the text beside it) fades in over this long as it starts to turn, so the number arrives while it rolls. */
const FADE_IN = 260;

type Props = {
  value: number;
  /** The text for a value; digits roll, everything else (`$`, `,`, `%`, words) stays put. Default "$1,206". */
  format?: (n: number) => string;
  /** Kit text style (always laid out like `Txt fit`, so the digits never clip). */
  variant?: TypeStyle;
  tone?: TextTone;
  color?: string;
  /** Text style on top of the variant (`bigMoney(84, 92)`); its margins go to the row. */
  style?: StyleProp<TextStyle>;
  /** Extra style for the row (position, alignment). */
  containerStyle?: StyleProp<ViewStyle>;
  align?: 'left' | 'center' | 'right';
  /** Roll up from this on mount (default 0). `null`: show the value at once and only roll later changes. */
  from?: number | null;
  /** Wait this long (ms) after the screen is ready before the mount roll. */
  delay?: number;
  /** Mount roll length (ms); a change takes ~70% of it. */
  duration?: number;
  /** Between digit columns, left to right (ms). */
  stagger?: number;
  /**
   * Tabular figures (default): every digit as wide, so the number keeps still while it turns and lines up with others. `false` keeps
   * Manrope's proportional figures for a lone display number, where a tabular "1" would open gaps.
   */
  tabular?: boolean;
  accessibilityLabel?: string;
};


/** A strip 0–9 plus a closing 0, so 9 → 0 turns over without a jump. */
const STRIP = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

type Token = { key: string; kind: 'digit'; digit: number; place: number } | { key: string; kind: 'text'; text: string };

/** "$2,400 landed" → `$` · 2 · `,` · 4 · 0 · 0 · ` landed`. Digits are keyed by place from the right, so a column keeps its identity across changes. */
function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let place = [...text].filter(isDigit).length;
  let run = '';
  const flush = () => {
    if (run) tokens.push({ key: `t${place}`, kind: 'text', text: run });
    run = '';
  };
  for (const c of text) {
    if (isDigit(c)) {
      flush();
      place -= 1;
      tokens.push({ key: `d${place}`, kind: 'digit', digit: Number(c), place });
    } else run += c;
  }
  flush();
  return tokens;
}

function isDigit(c: string) {
  return c >= '0' && c <= '9';
}

const digitCount = (text: string) => [...text].filter(isDigit).length;

/** The digit at `place` (0 = units) of a formatted value, or 0 past its first digit. */
function digitAt(text: string, place: number) {
  const digits = [...text].filter(isDigit);
  const c = digits[digits.length - 1 - place];
  return c === undefined ? 0 : Number(c);
}

/** "−$318" → −318 (for the direction of a roll). */
function numeric(text: string) {
  const n = Number(text.replace(/[^0-9.]/g, '') || 0);
  return /[−-]/.test(text) ? -n : n;
}

/**
 * One roll: the mount roll (up from `from`, the number hidden until each column starts) or a change. `from` null = nothing to roll
 * (shown at once).
 */
type Roll = { id: number; from: string | null; to: string; dir: 1 | -1; mount: boolean; delay: number };

/**
 * An amount whose digits roll into place, odometer style: up from 0 when it mounts, and from the old value to the new one when it
 * changes (rolling down when it drops). Before the mount roll starts nothing shows (no "$000" placeholder): each column fades in
 * as it starts to turn, left to right, with the "$" and words beside it. Tabular figures keep the width still while the digits
 * turn. A change made while the screen is covered (a sheet over Home) rolls once the screen is back in view. Reduce
 * Motion shows the value at once.
 */
export function RollingNumber({
  value,
  format = dollars,
  variant = 'numberM',
  tone = 'primary',
  color,
  style,
  containerStyle,
  align,
  from = 0,
  delay = 0,
  duration = 900,
  stagger = 55,
  tabular = true,
  accessibilityLabel,
}: Props) {
  const { type, colors } = useTheme();
  const reduced = useReduceMotion();
  const ready = useScreenReady();
  const focused = useIsFocused();
  const text = format(value);

  const [roll, setRoll] = useState<Roll>(() => ({ id: 0, from: from === null ? null : format(from), to: text, dir: 1, mount: from !== null, delay }));
  // Set while the screen is covered, so the change that waited rolls a beat after the cover slides away.
  const covered = useRef(false);
  useEffect(() => {
    if (!focused) {
      covered.current = true;
      return;
    }
    const wait = covered.current ? UNCOVER_DELAY : 0;
    covered.current = false;
    setRoll((r) => (r.to === text ? r : { id: r.id + 1, from: r.to, to: text, dir: numeric(text) >= numeric(r.to) ? 1 : -1, mount: false, delay: wait }));
  }, [focused, text]);

  /*
   * Glyphs are laid out at the font's natural line height (`fitLine`), which is taller than the kit's line (Hero 84: 114.7 vs 92). The
   * row takes the kit's line (natural − 2 × trim, the box the static text took); each digit clips its strip to the digits' own band
   * inside that box, and the strip sits `trim` higher, so a settled digit lands exactly where the static text put it. Extra margins
   * from the caller (the Home hero's 1pt lift) move the whole row.
   */
  const { glyph, text: runStyle, row, natural, trim, metrics } = useMemo(() => {
    const flat = StyleSheet.flatten([fitLine(type[variant]), { color: color ?? colors.text[tone] }, style]) as TextStyle;
    const { margin, marginTop, marginBottom, marginVertical, marginHorizontal, marginLeft, marginRight, marginStart, marginEnd, alignSelf, ...rest } = flat;
    const cut = typeof marginVertical === 'number' && marginVertical < 0 ? -marginVertical : 0;
    const top = (typeof marginTop === 'number' ? marginTop : typeof marginVertical === 'number' ? marginVertical : 0) + cut;
    const bottom = (typeof marginBottom === 'number' ? marginBottom : typeof marginVertical === 'number' ? marginVertical : 0) + cut;
    const glyphStyle = (tabular ? { ...rest, fontVariant: ['tabular-nums'] } : rest) as TextStyle;
    const S = rest.fontSize ?? 15;
    return {
      // Manrope's metrics (em): the baseline sits at the ascender in a natural line, digits are cap height tall.
      metrics: manrope as FontMetrics,
      glyph: glyphStyle,
      text: [glyphStyle, { marginVertical: -cut }] as StyleProp<TextStyle>,
      row: { margin, marginHorizontal, marginLeft, marginRight, marginStart, marginEnd, alignSelf, marginTop: top, marginBottom: bottom } as ViewStyle,
      natural: typeof rest.lineHeight === 'number' ? rest.lineHeight : S * 1.4,
      trim: cut,
    };
  }, [type, variant, color, colors.text, tone, style, tabular]);

  const rowStyle = [styles.row, align === 'center' ? styles.center : align === 'right' ? styles.right : null, row, containerStyle];
  const tokens = tokenize(roll.to);
  const columns = tokens.filter((t) => t.kind === 'digit').length;
  // Columns the old value didn't have (a change that adds a digit) start hidden too, like a mount roll.
  const fromDigits = roll.from === null ? Infinity : digitCount(roll.from);
  const gap = roll.mount ? stagger : Math.round(stagger * 0.6);
  // Each token's turn: a digit by its column (0 = the leftmost), a piece of text with the digit before it (the "$" with the first).
  const turns: { order: number; fresh: boolean }[] = [];
  for (const t of tokens) {
    const before = turns[turns.length - 1] ?? { order: 0, fresh: false };
    turns.push(t.kind === 'digit' ? { order: columns - 1 - t.place, fresh: t.place >= fromDigits } : before);
  }

  return (
    <View accessible accessibilityRole="text" accessibilityLabel={accessibilityLabel ?? text} style={rowStyle}>
      {tokens.map((t, i) => {
        const { order, fresh } = turns[i];
        if (t.kind === 'text') {
          const fade = { roll, fresh, go: ready && focused, reduced, delay: roll.delay + order * gap };
          return (
            <FadeText key={t.key} {...fade} style={runStyle}>
              {t.text}
            </FadeText>
          );
        }
        return (
          <Digit
            key={t.key}
            digit={t.digit}
            start={roll.from === null ? t.digit : digitAt(roll.from, t.place)}
            roll={roll}
            fresh={fresh}
            go={ready && focused}
            reduced={reduced}
            delay={roll.delay + order * gap}
            duration={roll.mount ? duration : Math.round(duration * 0.7)}
            glyph={glyph}
            natural={natural}
            trim={trim}
            metrics={metrics}
          />
        );
      })}
    </View>
  );
}

/** Whether a piece waits hidden for its turn: every piece of a mount roll, and new columns of a change. */
const waits = (roll: Roll, fresh: boolean) => roll.from !== null && (roll.mount || fresh);

/** A run of text in the number ("$", ",", " landed"): hidden until its turn in a roll that waits, then it fades in. */
function FadeText({ roll, fresh, go, reduced, delay, style, children }: { roll: Roll; fresh: boolean; go: boolean; reduced: boolean; delay: number; style: StyleProp<TextStyle>; children: string }) {
  const opacity = useSharedValue(!reduced && waits(roll, fresh) ? 0 : 1);
  const shown = useRef(waits(roll, fresh) ? -1 : roll.id);
  useEffect(() => {
    if (reduced || !waits(roll, fresh)) {
      cancelAnimation(opacity);
      opacity.value = 1;
      shown.current = roll.id;
      return;
    }
    if (shown.current === roll.id) return;
    if (!go) {
      opacity.value = 0;
      return;
    }
    shown.current = roll.id;
    opacity.value = withDelay(delay, withTiming(1, { duration: FADE_IN, easing: ease.out }));
    // A new roll, the screen becoming ready or visible, or Reduce Motion starts (or settles) the fade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roll.id, go, reduced]);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.Text style={[style, fade]} importantForAccessibility="no" accessibilityElementsHidden>
      {children}
    </Animated.Text>
  );
}

type DigitProps = {
  digit: number;
  start: number;
  roll: Roll;
  /** A column the old value didn't have: hidden until it starts turning. */
  fresh: boolean;
  go: boolean;
  reduced: boolean;
  delay: number;
  duration: number;
  glyph: TextStyle;
  /** The glyphs' natural line height (one strip step). */
  natural: number;
  /** How much of it sits outside the kit's line, top and bottom. */
  trim: number;
  /** The font's vertical metrics (em). */
  metrics: FontMetrics;
};

/**
 * One digit: a box the kit's line tall (so the layout matches the static text), and inside it a slot clipped to the digits' own band
 * (cap top to baseline, plus a little), so rolling digits appear and vanish within the number and never brush the lines around it.
 */
function Digit({ digit, start, roll, fresh, go, reduced, delay, duration, glyph, natural, trim, metrics }: DigitProps) {
  const size = typeof glyph.fontSize === 'number' ? glyph.fontSize : 15;
  const box = natural - 2 * trim;
  const baseline = metrics.ascent * size - trim;
  const pad = Math.max(2, 0.07 * size);
  const slotTop = Math.min(box, Math.max(0, baseline - metrics.cap * size - pad));
  const slotBottom = Math.min(box, Math.max(0, box - baseline - pad));
  // Layout lands on whole device pixels (Yoga rounds the static text the same way); the strip's offset is snapped to match, so a
  // settled digit sits exactly where static text would, crisp rather than resampled.
  const scale = PixelRatio.get();
  const base = Math.round(-trim * scale) / scale - Math.round(slotTop * scale) / scale;
  // Position in digits, unbounded (drawn mod 10).
  const pos = useSharedValue(reduced || roll.from === null ? digit : start);
  // Hidden until its turn when the roll waits (a mount roll, a new column), so no placeholder zero ever shows.
  const opacity = useSharedValue(!reduced && waits(roll, fresh) ? 0 : 1);
  // The roll this column has already turned for, so focus coming back never replays it.
  const turned = useRef(-1);

  useEffect(() => {
    if (reduced) {
      cancelAnimation(pos);
      cancelAnimation(opacity);
      pos.value = digit;
      opacity.value = 1;
      turned.current = roll.id;
      return;
    }
    if (roll.from === null) {
      opacity.value = 1;
      return;
    }
    if (turned.current === roll.id) return;
    if (!go) {
      // A roll that waits stays hidden until the screen is ready and in view.
      if (waits(roll, fresh)) opacity.value = 0;
      return;
    }
    turned.current = roll.id;
    if (waits(roll, fresh)) opacity.value = withDelay(delay, withTiming(1, { duration: FADE_IN, easing: ease.out }));
    else opacity.value = 1;
    const p0 = pos.value;
    let target: number;
    if (roll.dir < 0) {
      const at = Math.ceil(p0 - 1e-6);
      target = at - (((at % 10) - digit) % 10 + 10) % 10;
      if (target > p0) target -= 10;
    } else {
      const at = Math.floor(p0 + 1e-6);
      target = at + ((digit - (at % 10)) % 10 + 10) % 10;
      if (target < p0) target += 10;
      // The mount roll turns every column once more, so zeros roll too ("$2,400").
      if (roll.mount) target += 10;
    }
    if (target === p0) return;
    pos.value = withDelay(delay, withTiming(target, { duration, easing: ease.out }));
    // A new roll, the screen becoming ready or visible, or Reduce Motion starts (or settles) the turn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roll.id, go, reduced]);

  const strip = useAnimatedStyle(() => {
    const m = ((pos.value % 10) + 10) % 10;
    return { transform: [{ translateY: Math.round((base - m * natural) * scale) / scale }] };
  });
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[{ height: box }, fade]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {/* Sizes the box's width: tabular digits are all this wide. */}
      <Text style={[glyph, styles.hidden, { marginVertical: -trim }]}>{digit}</Text>
      <View style={[styles.slot, { top: slotTop, bottom: slotBottom }]}>
        <Animated.View style={[styles.strip, strip]}>
          {/* Centred, so a wider proportional digit (`tabular={false}`) passing through a narrow column stays centred on it. */}
          {STRIP.map((d, i) => (
            <Text key={i} style={[glyph, styles.centred]}>
              {d}
            </Text>
          ))}
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  center: { justifyContent: 'center' },
  right: { justifyContent: 'flex-end' },
  slot: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  hidden: { opacity: 0 },
  centred: { textAlign: 'center' },
  strip: { position: 'absolute', left: 0, right: 0, top: 0 },
});
