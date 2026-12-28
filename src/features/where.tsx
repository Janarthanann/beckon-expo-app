import { useCallback, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Chip,
  EmptyState,
  homeCars,
  Icon,
  IconButton,
  ListRow,
  NavBar,
  osm,
  PlaceRow,
  SavedPlace,
  ScheduleRow,
  Screen,
  ScrollEdge,
  SectionHeader,
  StopRow,
  Txt,
  WhereToField,
} from '@/components';
import {
  airportCopy,
  didYouMean,
  mapCopy,
  resultsCopy,
  savedCopy,
  scheduleCopy,
  scheduleSummary,
  searchCopy,
  searchHref,
  searchPlaces,
  stopCopy,
  typingSuggestions,
  whereCopy,
  whereHref,
  type AirportLevel,
  type WherePlace,
} from '@/data/where';
import { HomeMap, MapHint, MapSheet, MapStatusBar, OverTabs, SheetHeader, SuggestionCard, useHomeActions } from '@/features/home';
import { haptics, withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Where to (Figma page 2:11, Light 12017:12853 / Dark 12018:18597; Dark is the tokens, no Dark-only differences). 01 is the look
 * board's direction A over Home's map; 02 Typing and 10 Recent searches are one live screen with the real keyboard (Figma draws one);
 * 03 Results and 09 No results show a submitted query; 04 Choose on map and 07 Airport details sit on Map · SEA Departures; 05 Add a stop
 * and 08 Schedule slide up with a Close button.
 */

/** Sheets' heights (Figma: from the sheet's y to the bottom of the 874pt frame). */
const SHEET = { where: 573, map: 249, airport: 460 } as const;

/** Where to 01's cars (map at y −110): two of Home's, and the Broadway car that Figma left where Home has it on screen. */
const WHERE_CARS = [homeCars[0], { at: [101, 228] as const, heading: 0 }, homeCars[2]];

/** Back, or Home when the screen was opened straight from a link. */
function useBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(whereHref.where));
}

/** The name of the screen under this one in its stack (`where/typing`…), to step back to it instead of stacking a copy. */
function useRouteBelow() {
  const navigation = useNavigation();
  return () => {
    const state = navigation.getState();
    return state ? state.routes[state.index - 1]?.name : undefined;
  };
}

/** Open a place: the airport's levels go to 07; places whose ride isn't designed only answer the tap. */
function useOpenPlace() {
  const router = useRouter();
  return (place: WherePlace) => {
    if (place.href) router.push(place.href);
  };
}

/** Place Rows on a `bg/surface` card (r20, hairline, 4 / 16 padding), the rows flush (Side padding 0). */
export function PlaceCard({ places, onPlace }: { places: readonly WherePlace[]; onPlace?: (place: WherePlace) => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      {places.map((p) => (
        <PlaceRow key={p.id} type={p.type} icon={p.icon} title={p.title} subtitle={p.subtitle} trailing={p.distance} sidePadding={0} onPress={() => onPlace?.(p)} />
      ))}
    </View>
  );
}

/** A one-row card (4 / 16 padding) for a List Row: "Choose on map", "Add a place". */
function RowCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>{children}</View>;
}

/**
 * Where to · 01 Where to (18126:4267, 4:24 PM): Home's map moved up (y −110, no pickup pin), the tall sheet with the "Where to?" field
 * (→ 10 Recent searches; its Now chip → 08 Schedule), the saved places (→ 06 Saved places), the suggestion (→ 07 Airport details) and
 * Recent (See all → 10), over its own tab bar.
 */
export function WhereView() {
  const router = useRouter();
  const go = useHomeActions();
  return (
    <OverTabs>
      <MapStatusBar />
      <HomeMap top={-110} sheetHeight={SHEET.where} cars={WHERE_CARS} you locate={false} creditGap={8} onLead={go.notifications} />
      <MapSheet height={SHEET.where}>
        <WhereToField onPress={() => router.push(whereHref.recent)} onWhen={() => router.push(whereHref.schedule)} />
        <View style={styles.row12}>
          {whereCopy.saved.map((s) => (
            <SavedPlace key={s.title} icon={s.icon} title={s.title} subtitle={s.subtitle} onPress={() => router.push(whereHref.saved)} style={styles.flex} />
          ))}
        </View>
        <SuggestionCard onPress={() => router.push(whereHref.airport)} />
        <SheetHeader title={whereCopy.recent} action={whereCopy.seeAll} onAction={() => router.push(whereHref.recent)} />
        <View>
          {whereCopy.recentPlaces.map((p, i) => (
            <View key={p.id} style={i > 0 ? styles.overlap : undefined}>
              <PlaceRow type={p.type} title={p.title} subtitle={p.subtitle} trailing={p.distance} sidePadding={0} onPress={() => {}} />
            </View>
          ))}
        </View>
      </MapSheet>
    </OverTabs>
  );
}

/** The input's instance (React Native 0.88 types `TextInput` as the component). */
type TextInputRef = ComponentRef<typeof TextInput>;

/** No browser focus ring: the pill draws the focus. */
const NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

/**
 * The search field of 02 / 10: the Where To Field's lifted pill as a real input. Focused it takes Figma's Typing look (a 1.5pt
 * `border/brand` ring, the query in Title/XS, a blue caret and the `x-circle` clear); the padding gives back the ring's extra width, so
 * the pill keeps its 41pt.
 */
function SearchPill({ value, onChangeText, onSubmit, inputRef }: { value: string; onChangeText: (q: string) => void; onSubmit: () => void; inputRef: RefObject<TextInputRef | null> }) {
  const { colors, type, effects } = useTheme();
  const [focused, setFocused] = useState(false);
  const ring = focused ? { borderWidth: 1.5, borderColor: colors.border.brand, paddingVertical: 8, paddingLeft: 18, paddingRight: 8 } : { borderWidth: 0.5, borderColor: colors.border.default, paddingVertical: 9, paddingLeft: 19, paddingRight: 9 };
  const { fontFamily, fontSize, letterSpacing } = type.titleXS;
  return (
    <Pressable onPress={() => inputRef.current?.focus()} accessible={false} style={[styles.pill, { backgroundColor: colors.bg.elevated }, ring, effects.lift]}>
      <Icon name="magnifying-glass" size={22} color={colors.icon.primary} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={searchCopy.placeholder}
        placeholderTextColor={colors.text.primary}
        selectionColor={colors.bg.brand}
        cursorColor={colors.bg.brand}
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityRole="search"
        accessibilityLabel={searchCopy.placeholder}
        style={[styles.input, NO_OUTLINE, { fontFamily, fontSize, letterSpacing, color: colors.text.primary }]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
          <Icon name="x-circle" size={20} color={colors.icon.tertiary} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

/**
 * Where to · 02 Typing "SEA" (12017:12939) and 10 Recent searches (12018:17663), one live screen: the field focused with the keyboard up
 * and Cancel. Empty, it lists Recent (Clear empties it); typing shows "From 11th Ave & E Pine St" (→ 04 Move the pickup pin) and up to four
 * places (Figma's four for "SEA"). The keyboard's Search opens 03 Results, or 09 No results when nothing matches; the airport rows open
 * 07 Airport details.
 */
export function SearchView({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const back = useBack();
  const open = useOpenPlace();
  const [query, setQuery] = useState(initialQuery);
  const [recents, setRecents] = useState<readonly WherePlace[]>(searchCopy.recentSearches);
  const input = useRef<TextInputRef>(null);
  // Focus the field when the screen shows (and again when coming back from the results), so the keyboard is up as Figma draws it.
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => input.current?.focus(), 80);
      return () => clearTimeout(timer);
    }, []),
  );
  const typing = query.trim().length > 0;
  const suggestions = typingSuggestions(query);
  const submit = () => {
    const q = query.trim();
    if (!q) return;
    const found = searchPlaces(q);
    router.push(searchHref(found.airport.length + found.places.length > 0 ? 'results' : 'none', q));
  };
  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <MapStatusBar />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.column, { paddingTop: insets.top + 8, gap: typing ? 12 : 16 }]}
      >
        <View style={styles.searchRow}>
          <View style={styles.flex}>
            <SearchPill value={query} onChangeText={setQuery} onSubmit={submit} inputRef={input} />
          </View>
          <Button label={searchCopy.cancel} variant="ghost" size="small" onPress={back} />
        </View>
        {typing ? (
          <>
            <Pressable onPress={withHaptic(() => router.push(whereHref.pickup))} accessibilityRole="button" style={({ pressed }) => [styles.from, pressed && styles.pressed]}>
              <Icon name="navigation-arrow-fill" size={14} color={colors.icon.brand} />
              <Txt variant="metaS" tone="secondary">
                {searchCopy.from}
              </Txt>
            </Pressable>
            {suggestions.length > 0 ? <PlaceCard places={suggestions} onPlace={open} /> : null}
          </>
        ) : recents.length > 0 ? (
          <>
            <SectionHeader title={searchCopy.recent} action={searchCopy.clear} onAction={withHaptic(() => setRecents([]), 'tick')} />
            <PlaceCard places={recents} onPlace={open} />
          </>
        ) : null}
      </ScrollView>
      {/* The list scrolls up to the screen's top: the canvas stays behind the status bar. */}
      <ScrollEdge type="statusBar" />
    </View>
  );
}

/** Tapping a submitted query's field edits it: back to the typing screen below, or a new one with the query. */
function useEditQuery(query: string) {
  const router = useRouter();
  const below = useRouteBelow();
  return () => {
    const name = below();
    if (name === 'where/typing' || name === 'where/recent') router.back();
    else router.push(searchHref('typing', query));
  };
}

/**
 * Where to · 03 Results (12017:14917): the query in the field (tap to edit; Now → 08 Schedule), Airport (both levels → 07) and Places
 * cards, and "Choose on map" (→ 04), over the Scroll Edge.
 */
export function ResultsView({ query }: { query: string }) {
  const router = useRouter();
  const open = useOpenPlace();
  const edit = useEditQuery(query);
  const found = searchPlaces(query);
  return (
    <Screen topGap={8} gap={16} bottomEdge>
      <WhereToField text={query} onPress={edit} onWhen={() => router.push(whereHref.schedule)} />
      {found.airport.length > 0 ? (
        <>
          <SheetHeader title={resultsCopy.airport} />
          <PlaceCard places={found.airport} onPlace={open} />
        </>
      ) : null}
      {found.places.length > 0 ? (
        <>
          <SheetHeader title={resultsCopy.places} />
          <PlaceCard places={found.places} onPlace={open} />
        </>
      ) : null}
      <RowCard>
        <ListRow label={resultsCopy.chooseOnMap} icon="map-trifold" onPress={() => router.push(whereHref.map)} />
      </RowCard>
    </Screen>
  );
}

/**
 * Where to · 09 No results (12018:17595): "No places match “Lakeline Studoi”" with Choose on map (→ 04), and "Did you mean · Lakeline
 * Studio" (its results).
 */
export function NoResultsView({ query }: { query: string }) {
  const router = useRouter();
  const edit = useEditQuery(query);
  const suggestion = didYouMean(query);
  return (
    <Screen topGap={8} gap={16}>
      <WhereToField text={query} onPress={edit} onWhen={() => router.push(whereHref.schedule)} />
      <View style={styles.spacer24} />
      <EmptyState icon="magnifying-glass" title={resultsCopy.noneTitle(query)} body={resultsCopy.noneBody} action={resultsCopy.chooseOnMap} onAction={withHaptic(() => router.push(whereHref.map))} />
      {suggestion ? (
        <>
          <View style={styles.spacer12} />
          <SheetHeader title={resultsCopy.didYouMean} />
          <PlaceCard places={[suggestion]} onPlace={(p) => router.replace(searchHref('results', p.title))} />
        </>
      ) : null}
    </Screen>
  );
}

/**
 * Where to · 04 Choose on map (12017:14982): Map · SEA Departures with the drop-off pin on the Departures curb and its "26 min" ETA,
 * Back and the hint chip; the sheet "Drop-off · Seattle-Tacoma Airport · SEA · Departures, Upper Drive" with Set drop-off (→ 05 Your
 * route).
 */
export function ChooseOnMapView() {
  const router = useRouter();
  const back = useBack();
  return (
    <View style={styles.fill}>
      <MapStatusBar />
      <HomeMap area="seaDepartures" top={0} sheetHeight={SHEET.map} destination={osm.seaDepartures.places.dropoff} eta={mapCopy.eta} lead="back" onLead={back} locate={false}>
        <MapHint label={mapCopy.hint} />
      </HomeMap>
      <MapSheet height={SHEET.map}>
        <Txt variant="metaS" tone="secondary">
          {mapCopy.kicker}
        </Txt>
        <PlaceRow type={mapCopy.place.type} title={mapCopy.place.title} subtitle={mapCopy.place.subtitle} trailing={mapCopy.place.distance} sidePadding={0} />
        <Button label={mapCopy.action} block onPress={withHaptic(() => router.push(whereHref.stop))} />
      </MapSheet>
    </View>
  );
}

/**
 * The stop of 05 as a real input: the Stop Row's dot and drag handle around its lifted 48pt field. Empty or focused it wears Figma's
 * look (a 1.5pt `border/brand` ring, "Add a stop" in `text/tertiary`); filled, the plain hairline like the other stops.
 */
function StopInput({ value, onChangeText }: { value: string; onChangeText: (place: string) => void }) {
  const { colors, type, effects } = useTheme();
  const [focused, setFocused] = useState(false);
  const active = focused || !value;
  const ring = active ? { borderWidth: 1.5, borderColor: colors.border.brand, paddingHorizontal: 16 } : { borderWidth: 0.5, borderColor: colors.border.default, paddingHorizontal: 17 };
  const { fontFamily, fontSize, letterSpacing } = type.labelL;
  return (
    <View style={styles.stopRow}>
      <View style={styles.stopMarker}>
        <View style={[styles.stopDot, { backgroundColor: colors.bg.inverse }]} />
      </View>
      <View style={[styles.stopField, { backgroundColor: colors.bg.elevated }, ring, effects.lift]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={stopCopy.stop}
          placeholderTextColor={colors.text.tertiary}
          selectionColor={colors.bg.brand}
          cursorColor={colors.bg.brand}
          returnKeyType="done"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={stopCopy.stop}
          style={[styles.stopInput, NO_OUTLINE, { fontFamily, fontSize, letterSpacing, color: colors.text.primary }]}
        />
      </View>
      <Icon name="dots-six-vertical" size={20} color={colors.icon.tertiary} />
    </View>
  );
}

/**
 * Where to · 05 Add a stop ("Your route", 12017:15070): 11th Ave & E Pine St → a stop → SEA · Departures, the note, and Suggested stops
 * (King Street Station, Pike Place Market: a tap fills the stop). Done → 07 Airport details; Close goes back.
 */
export function AddStopView() {
  const router = useRouter();
  const [stop, setStop] = useState('');
  return (
    <Screen
      header={<NavBar title={stopCopy.title} leading="close" />}
      topGap={12}
      gap={8}
      footer={<Button label={stopCopy.action} block onPress={withHaptic(() => router.replace(whereHref.airport), 'success')} />}
    >
      <StopRow type="pickup" place={stopCopy.pickup} />
      <StopInput value={stop} onChangeText={setStop} />
      <StopRow type="destination" place={stopCopy.destination} />
      <View style={styles.note}>
        <Txt variant="metaS" tone="secondary">
          {stopCopy.note}
        </Txt>
      </View>
      <SheetHeader title={stopCopy.suggested} />
      <View style={styles.spacer4} />
      <PlaceCard places={stopCopy.suggestions} onPlace={(p) => setStop(p.title)} />
    </Screen>
  );
}

/**
 * Where to · 06 Saved places (12018:13940): Home and Work, Saved (SEA Departures → 07; Cal Anderson Park and Volunteer Park with their
 * bookmarks) and "Add a place". Editing a saved place isn't designed, so those rows and the + only answer the tap.
 */
export function SavedPlacesView() {
  const open = useOpenPlace();
  return (
    <Screen header={<NavBar title={savedCopy.title} right={<IconButton icon="plus" accessibilityLabel={savedCopy.add} onPress={withHaptic(() => {})} />} />} topGap={12} gap={12} bottomEdge>
      <PlaceCard places={savedCopy.homeWork} />
      <View style={styles.spacer4} />
      <SheetHeader title={savedCopy.saved} />
      <PlaceCard places={savedCopy.savedPlaces} onPlace={open} />
      <RowCard>
        <ListRow label={savedCopy.add} icon="plus" onPress={() => {}} />
      </RowCard>
    </Screen>
  );
}

/**
 * Where to · 07 Airport details (12018:13980): Map · SEA Departures with Route · SEA last mile and the drop-off pin, Back, and the sheet:
 * "Seattle-Tacoma Airport · SEA · 14.6 mi · about 26 min", the level chips (Departures · Upper Drive selected; they switch), Drop-off,
 * Arrive by 4:54 PM, Bags 2, and Choose a ride (→ Request a ride).
 */
export function AirportView({ level = 'departures' }: { level?: AirportLevel }) {
  const router = useRouter();
  const back = useBack();
  const { colors } = useTheme();
  const [picked, setPicked] = useState<AirportLevel>(level);
  const levels: AirportLevel[] = ['departures', 'arrivals'];
  return (
    <View style={styles.fill}>
      <MapStatusBar />
      <HomeMap
        area="seaDepartures"
        top={0}
        sheetHeight={SHEET.airport}
        route={{ id: 'lastMile', points: false }}
        destination={osm.seaDepartures.places.dropoff}
        lead="back"
        onLead={back}
        locate={false}
      />
      <MapSheet height={SHEET.airport}>
        <View style={styles.gap2}>
          <Txt variant="titleL">{airportCopy.title}</Txt>
          <Txt variant="metaM" tone="secondary">
            {airportCopy.detail}
          </Txt>
        </View>
        <View style={styles.row8}>
          {levels.map((l) => (
            <Chip
              key={l}
              label={l === picked ? airportCopy.levels[l].long : airportCopy.levels[l].short}
              icon={airportCopy.levels[l].icon}
              size="large"
              tone={l === picked ? 'selected' : 'neutral'}
              onPress={withHaptic(() => setPicked(l), 'tick')}
            />
          ))}
        </View>
        <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
          <ListRow icon="map-pin" label={airportCopy.dropOff} value={airportCopy.levels[picked].curb} chevron={false} />
          <ListRow icon="clock" label={airportCopy.arriveBy} value={airportCopy.arrival} chevron={false} />
          <ListRow icon="suitcase" label={airportCopy.bags} value={airportCopy.bagCount} chevron={false} />
        </View>
        <Button label={airportCopy.action} block onPress={withHaptic(() => router.push(whereHref.ride), 'start')} />
      </MapSheet>
    </View>
  );
}

type DayState = 'muted' | 'default' | 'today' | 'selected';

/** Figma `Calendar Day` (State = Muted | Default | Today | Selected): a 44 × 40 cell with a 36pt circle and Label/L. */
function CalendarDay({ day, state, onPress }: { day: number; state: DayState; onPress?: () => void }) {
  const { colors } = useTheme();
  const circle =
    state === 'selected' ? { backgroundColor: colors.bg.brandSolid } : state === 'today' ? { borderWidth: 1.5, borderColor: colors.border.brand } : null;
  const tone = state === 'selected' ? 'onBrand' : state === 'today' ? 'brand' : state === 'muted' ? 'tertiary' : 'primary';
  return (
    <Pressable
      onPress={withHaptic(onPress, 'tick')}
      disabled={!onPress}
      accessibilityRole="button"
      aria-selected={state === 'selected'}
      accessibilityLabel={`November ${day}`}
      style={styles.dayCell}
    >
      <View style={[styles.dayCircle, circle]}>
        <Txt variant="labelL" tone={tone}>
          {String(day)}
        </Txt>
      </View>
    </Pressable>
  );
}

/** One column of the time wheel: the value above, the picked one (Title/M) and the one below (Body/L `text/tertiary`); tap a neighbour to step. */
function WheelColumn({ center, values, onPrev, onNext, label }: { center: number; values: [string, string, string]; onPrev?: () => void; onNext?: () => void; label: string }) {
  const step = (fn?: () => void) =>
    fn
      ? () => {
          haptics.tick();
          fn();
        }
      : undefined;
  return (
    <View style={[styles.wheelColumn, { left: center - 32 }]} accessibilityLabel={`${label}, ${values[1]}`}>
      <Pressable onPress={step(onPrev)} disabled={!onPrev || !values[0]} style={styles.wheelRow} accessibilityRole="button" accessibilityLabel={values[0] ? `${label} ${values[0]}` : undefined}>
        <Txt variant="bodyL" tone="tertiary" align="center">
          {values[0]}
        </Txt>
      </Pressable>
      <View style={styles.wheelRow}>
        <Txt variant="titleM" align="center">
          {values[1]}
        </Txt>
      </View>
      <Pressable onPress={step(onNext)} disabled={!onNext || !values[2]} style={styles.wheelRow} accessibilityRole="button" accessibilityLabel={values[2] ? `${label} ${values[2]}` : undefined}>
        <Txt variant="bodyL" tone="tertiary" align="center">
          {values[2]}
        </Txt>
      </Pressable>
    </View>
  );
}

const pad = (m: number) => String(m).padStart(2, '0');

/**
 * Where to · 08 Schedule ("Schedule a ride", 12018:14079): November 2026 (1–19 past, today the 20th ringed, Mon Nov 30 picked; the days
 * from today on can be picked), the pickup-time wheel (8 · 40 · AM; tap a neighbour to step), the summary row "Mon, Nov 30 · 8:40 AM ·
 * Pickup window 8:40–8:50 AM" and Set pickup time (→ Schedule & share 01). Close goes back.
 */
export function ScheduleView() {
  const router = useRouter();
  const { colors } = useTheme();
  const [day, setDay] = useState<number>(scheduleCopy.initial.day);
  const [hour, setHour] = useState<number>(scheduleCopy.initial.hour);
  const [minute, setMinute] = useState<number>(scheduleCopy.initial.minute);
  const [pm, setPm] = useState<boolean>(scheduleCopy.initial.pm);
  const summary = scheduleSummary(day, hour, minute, pm);
  const next = withHaptic(() => router.push(whereHref.scheduleRide), 'start');
  const cells = Array.from({ length: 35 }, (_, i) => i - scheduleCopy.firstColumn + 1);
  const weeks = [0, 1, 2, 3, 4].map((w) => cells.slice(w * 7, w * 7 + 7));
  const stateOf = (d: number): DayState => (d === day ? 'selected' : d < scheduleCopy.today ? 'muted' : d === scheduleCopy.today ? 'today' : 'default');
  const card = [styles.bigCard, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }];
  return (
    <Screen header={<NavBar title={scheduleCopy.title} leading="close" />} topGap={12} gap={16} footer={<Button label={scheduleCopy.action} block onPress={next} />}>
      <View style={card}>
        <View style={styles.month}>
          <Txt variant="titleXS">{scheduleCopy.month}</Txt>
          <View style={styles.arrows}>
            <Pressable onPress={withHaptic(() => {})} hitSlop={8} accessibilityRole="button" accessibilityLabel="Previous month">
              <Icon name="caret-left" size={20} color={colors.icon.tertiary} />
            </Pressable>
            <Pressable onPress={withHaptic(() => {})} hitSlop={8} accessibilityRole="button" accessibilityLabel="Next month">
              <Icon name="caret-right" size={20} color={colors.icon.primary} />
            </Pressable>
          </View>
        </View>
        <View style={styles.week}>
          {scheduleCopy.weekdays.map((d, i) => (
            <View key={i} style={styles.weekday}>
              <Txt variant="labelS" tone="tertiary">
                {d}
              </Txt>
            </View>
          ))}
        </View>
        {weeks.map((week, w) => (
          <View key={w} style={styles.week}>
            {week.map((d, i) =>
              d >= 1 && d <= scheduleCopy.days ? (
                <CalendarDay key={i} day={d} state={stateOf(d)} onPress={d >= scheduleCopy.today ? () => setDay(d) : undefined} />
              ) : (
                <View key={i} style={styles.dayCell} />
              ),
            )}
          </View>
        ))}
      </View>
      <View style={card}>
        <Txt variant="labelL">{scheduleCopy.pickupTime}</Txt>
        <View style={styles.wheel}>
          <View style={[styles.band, { backgroundColor: colors.bg.subtle }]} />
          <WheelColumn
            label="Hour"
            center={96.5}
            values={[String(hour === 1 ? 12 : hour - 1), String(hour), String(hour === 12 ? 1 : hour + 1)]}
            onPrev={() => setHour(hour === 1 ? 12 : hour - 1)}
            onNext={() => setHour(hour === 12 ? 1 : hour + 1)}
          />
          <WheelColumn
            label="Minutes"
            center={165}
            values={[pad((minute + 50) % 60), pad(minute), pad((minute + 10) % 60)]}
            onPrev={() => setMinute((minute + 50) % 60)}
            onNext={() => setMinute((minute + 10) % 60)}
          />
          <WheelColumn label="AM or PM" center={234.5} values={pm ? ['AM', 'PM', ''] : ['', 'AM', 'PM']} onPrev={() => setPm(false)} onNext={() => setPm(true)} />
        </View>
      </View>
      <View style={[styles.summary, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <ScheduleRow state="scheduled" title={summary.title} subtitle={summary.subtitle} onPress={next} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  row8: { flexDirection: 'row', gap: 8 },
  row12: { flexDirection: 'row', gap: 12 },
  gap2: { gap: 2 },
  overlap: { marginTop: -6 },
  spacer4: { height: 4 },
  spacer12: { height: 12 },
  spacer24: { height: 24 },
  card: { borderRadius: 20, borderWidth: 0.5, paddingVertical: 4, paddingHorizontal: 16 },
  column: { paddingHorizontal: 20, paddingBottom: 24 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { flex: 1, minWidth: 0, height: 22, padding: 0 },
  from: { height: 22, paddingLeft: 4, paddingBottom: 4, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  note: { paddingTop: 4, paddingLeft: 4, paddingBottom: 12 },
  stopRow: { height: 60, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopMarker: { width: 16, height: 48, alignItems: 'center', justifyContent: 'center' },
  stopDot: { width: 10, height: 10, borderRadius: 5 },
  stopField: { flex: 1, height: 48, borderRadius: 16, justifyContent: 'center' },
  stopInput: { height: 20, padding: 0 },
  bigCard: { borderRadius: 24, borderWidth: 0.5, padding: 16, gap: 8 },
  month: { height: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrows: { flexDirection: 'row', gap: 16 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { width: 44, height: 16, alignItems: 'center' },
  dayCell: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' },
  dayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  wheel: { height: 120 },
  band: { position: 'absolute', left: 0, right: 0, top: 40, height: 40, borderRadius: 12 },
  wheelColumn: { position: 'absolute', top: 0, width: 64 },
  wheelRow: { height: 40, alignItems: 'center', justifyContent: 'center' },
  summary: { borderRadius: 20, borderWidth: 0.5, paddingHorizontal: 16 },
});
