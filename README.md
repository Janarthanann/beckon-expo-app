# Beckon — AI Ride (Expo / React Native)

This is the Expo code of the **Beckon — AI Ride App UI Kit** for Figma. Version 1.0.0, built on Expo SDK 58.

Beckon is two apps in one project, sharing one design system:

- **Beckon, the rider app** (120 screens). Riders:
  - set a pickup and choose a ride (Standard, Comfort, XL);
  - follow the driver on a live map and start the trip with a ride PIN;
  - share the trip with a trusted contact;
  - pay, rate and tip, and schedule rides;
  - ask **Ask Beckon**, the assistant ("Get me to SEA by 5:30 with 2 bags").
- **Beckon Driver, the driver app** (27 screens). Drivers:
  - go online where it's busy;
  - accept a request before its 15-second ring runs out;
  - navigate to the pickup and check the rider's PIN;
  - drop off at the airport and join the airport queue;
  - see earnings and payouts.

Every screen comes in Light and Dark and follows the device appearance (or Account › Appearance). The screens use the same tokens
and components as the Figma file, with the same names.

## Two apps and the kit picker

`/` is a small kit picker (not a Figma screen): **Choose an app**, then Beckon or Beckon Driver.
- **Open** goes to the app's first tab.
- **Start from launch** / **Start from sign in** go through the app's first screens.
- **Sign out in either app brings you back to the picker** (Account › Sign out in Beckon; Account › Settings › Sign out in Beckon
  Driver), and so does a reload.
- Back from either app's first tab never lands in the other app.

| App | Tabs | Where the screens live |
|---|---|---|
| Beckon | Home · Activity · Wallet · Account | `src/app/(tabs)/<tab>/` (`/home`, `/activity`, `/wallet`, `/account`); flows pushed over them in `src/app/<flow>/` |
| Beckon Driver | Drive · Earnings · Inbox · Account | `src/app/driver/(tabs)/<tab>/` (`/driver/drive`, …); its flows in `src/app/driver/<flow>/` |

## Screens

There are 147 screens, each in Light and Dark (294), plus 4 Apple Watch screens (always Dark): 298 in all, as in the Figma file.

| App | Flow | Screens | Routes |
|---|---|---|---|
| Beckon | Launch | 4 | `/launch`, `/launch/welcome` (a pager: Welcome · Rides in minutes · Ask Beckon) |
| | Auth | 8 | `/auth/*`, including the Face ID lock |
| | Onboarding | 10 | `/onboarding/*` |
| | Home | 10 | `/home` (with the Live Bar states), `/home/*`, `/states/*` |
| | Where to | 10 | `/where`, `/where/*` |
| | Request a ride | 10 | `/ride`, `/ride/*` |
| | Payment | 10 | `/wallet` (the Wallet tab), `/wallet/*` |
| | Schedule & share | 11 | `/schedule`, `/schedule/*` |
| | Your ride | 10 | `/trip`, `/trip/*` |
| | Activity | 6 | `/activity`, `/activity/*` |
| | Ask Beckon | 8 | `/ask`, `/ask/*` |
| | Account | 12 | `/account`, `/account/*` |
| | iOS Extras (widgets, Live Activities, Dynamic Island, notifications, quick actions) | 11 | `/extras/*` |
| Beckon Driver | Getting started | 8 | `/driver/start/*`, `/driver/drive` (Go online · Online, waiting · Break) |
| | Driving | 10 | `/driver/trip` (01 New request; in the app it comes in on Drive itself), `/driver/trip/*` |
| | Earnings & account | 8 | `/driver/earnings`, `/driver/earnings/*`, `/driver/account`, `/driver/account/*` |
| | Extras (the driver Live Activity) | 1 | `/driver/extras/live-activity` |
| **Total** | | **120 + 27** | Light and Dark |
| Both | Apple Watch | 4 | `/extras/watch` (rider), `/driver/extras/watch?screen=1\|2\|3` (driver) |

**Reaching the screens.** Every screen is reachable by tapping, from the picker, the tab bars and the Live Bar. A few are app
additions with no Figma frame:
- the kit picker;
- the driver **Inbox** tab;
- the two **Widgets & Watch** indexes (Account › Widgets & Watch in Beckon, Account › Settings › Widgets & Watch in Beckon Driver).

Two screens open from a gesture or a setting:
- **Activity 06, the empty Activity** (a new account's): long-press the "Activity" title. The sample account has trips.
- **Auth 08, the Face ID lock:** Account › Privacy › Face ID lock. It shows at once, then each time Beckon opens from the picker and
  after a minute in the background (the setting is kept across launches; turn it off there).

**States you open by link.** These links open a screen in the state Figma draws it, which is handy for screenshots:
- `/home?live=driver|trip|none` (the Live Bar), `/launch?hold=1` (the splash stays), `/launch/welcome?page=1|2|3`;
- `/where/typing?q=SEA` (also `results` and `none`), `/where/airport?level=arrivals`, `/states/loading?next=offline` (and `back`,
  `home`, `first-visit`, `location-off`, `late-night`);
- `/ride?type=comfort|xl`, `/ride/finding?hold=1` (or `?outcome=none`), `/schedule/list?monday=nov30` (after Ask Beckon booked
  Mon, Nov 30), `/schedule/change?ride=monday30`, `/schedule/cancel?ride=return|monday30`, `/ask/scheduled?hold=1`;
- `/driver/drive?state=online|break|offline` (add `&hold=1` to hold the request), `/driver/trip?hold=1`, `/driver/trip/pin?pin=2814`,
  `/driver/trip/on-trip?from=live` (opened from the Live Activity, with a close back to Drive), `/driver/start/vehicle?setup=1` (also
  `documents`, `payouts`), `/driver/earnings?range=week`, `/driver/extras/watch?screen=1|2|3`.

### One story, told by each flow

The sample story is one Friday in Seattle (Nov 20, 2026, light rain):
- **The rider app** follows Maya Okafor's ride from Capitol Hill (11th Ave & E Pine St) to Sea-Tac Departures with 2 bags: a
  Standard at $38.20, Elena is there at 4:28 with ride PIN 2814, it's at Departures by 4:54, and she tips $6.
- **The driver app** is Elena Ruiz's shift around that trip: +$29.10 and a $6.00 tip, then $219.10 · 10 trips and the SEA queue.
- **Some flows are set on other days or times:** Onboarding is Maya's first setup (Sun Nov 8), and Payment, Activity and Account
  show her later that Friday.
- **History screens show the end of the story, live screens its start:** Activity, Wallet › Receipts, the driver's Earnings and Inbox
  show the day after the trip (4:5x), as in Figma; Home and Drive open before it (4:24, 4:18); Earnings doesn't follow the shift.

The status bar shows the device's time. Each screen's story time is in its data file.

### Rows without a designed screen

Rows and buttons that would open a screen the kit doesn't design (help topics, legal pages, editing a saved card or place) keep their
chevron and only answer the tap (a press state and a light haptic). Wire them to your own screens.

## Run

Unzip the download and open the `Beckon-Expo-App` folder:

```bash
npm install
npx expo start --port 8107   # press i for the iOS Simulator, or scan the QR code with Expo Go
```

`npm start` does the same. Any free port works; the kit's notes use 8107.

- **Node:** requires Node 22.13+ (or 24.3+, 26+).
- **Expo Go:** built on Expo SDK 58. **Every screen runs in Expo Go (SDK 58)**, so no native build is needed to try the kit.
- **Web:** works too (`npx expo start --web`, or `npx expo export --platform web` for a static site), without the phone's safe areas.

**Previews that need native work in a real product.**
- **Drawn as previews in the app** (`/extras/*`, `/driver/extras/*`): Live Activities, the Dynamic Island, Home Screen and Lock
  Screen widgets, notifications and the Apple Watch app. Shipping them needs a development build with native targets: a widget
  extension for Live Activities and widgets, and a watchOS target for the Watch.
- **App icon switching:** Account › Appearance shows the pick; the alternate icon PNGs are in `assets/`.
- **Face ID:** the lock screen is visual (Account › Privacy › Face ID lock turns it on); use `expo-local-authentication` in a
  development build.
- **The native launch screen.**

## Stack

Expo SDK 58 · Expo Router (typed routes) · React Native 0.88 · Reanimated 4 · react-native-svg (maps, the logo, rings) · expo-image ·
expo-blur (the glass tab bars) · zustand (small in-memory stores) · Phosphor icons · Manrope.

## Structure

```
src/app/                 Routes (Expo Router). `_layout.tsx` is the root stack; `index.tsx` the kit picker.
  (tabs)/                The rider app's tabs (`_layout.tsx` draws the tab bar and the Live Bar).
  driver/                The driver app: its stack, `(tabs)/` (the driver tab bar) and its flows.
src/components/          The design system: one component per Figma component (or one file per Figma section for the Beckon sets).
src/features/            Pieces a flow's screens share (`home.tsx`, `drive.tsx`, `lock.tsx`, `apps.tsx`…).
src/data/                The story as data: `story.ts` (the whole canon), `profile.ts`, `images.ts`, and one file per flow (its copy,
                         numbers and links).
src/store/               Small zustand stores: the Live Bar, appearance, privacy, the Face ID lock (and one per flow that needs state).
src/theme/               Tokens from the Figma variables, and the ThemeProvider.
src/motion/              Rolling numbers, draw-ins, timing and the named haptics.
assets/                  App icons, the splash icon and the photos (`assets/images`, with `SOURCES.json`).
scripts/gen-osm.py       Documents how the map data was built from OpenStreetMap exports.
```

The stores are in memory, so every launch starts from the story's first state; only the Face ID lock setting is kept.

## Figma ⇄ code naming

- **Tokens:** every Figma variable is a key of `colors`, `space` and `radius` (`src/theme/tokens.ts`).
  - `bg/brand-solid` → `colors.bg.brandSolid`
  - `text/secondary` → `colors.text.secondary`
  - `map/street-major` → `colors.map.streetMajor`
  - `spacing/lg` → `space.lg`

  Components read them through `useTheme()`, so a subtree can switch Light and Dark like a Figma frame's Color mode.
- **Text styles:** the 29 Figma text styles are `Txt` variants: `Body/M` → `bodyM`, `Title/XS` → `titleXS`, `Meta/S` → `metaS`,
  `Number/Hero` → `numberHero`, `Kicker` → `kicker`.
- **Components:** Figma component names are component names: `Ride Option Row` → `RideOptionRow`, `Live Bar` → `LiveBar`, `Map Pin`
  → `MapPin`. Variants and properties are props (`<RideOptionRow state="selected" />`, `<Chip tone="selected" />`).
- **Icons:** Figma's `Icon/<name>` is `<Icon name="<name>" />`; add `-fill` for the Fill weight (`house-fill`).

## Components

**Generic** (Figma sections Actions, Navigation, Inputs & Selection, Lists, Assistant & Feedback):
- **Actions:** `Button` (Primary = Apple Blue, one per screen; Inverse; Secondary = lifted; Ghost; Danger), `IconButton`, `Chip`.
- **Inputs and selection:** `SearchField`, `SegmentedControl`, `Input`, `OtpInput`, `Stepper`, `OptionCard`, `PlanCard`, `Switch`,
  `Radio`, `Checkbox`.
- **Lists:** `ListRow` (value, chevron, switch or danger), `SectionHeader`, `Avatar`, `Notification`.
- **Navigation:** `NavBar`, `PageHeader`, `TabHeader`, `TabBar`.
- **Sheets and feedback:** `BottomSheet` (every sheet, with Figma's `bg/overlay` scrim), `Dialog`, `Toast`, `EmptyState`, `Banner`,
  `Bone`, `PageDots`, `OnboardingHeader`.
- **Assistant and chat:** `AssistantCue`, `Composer`, `ChatBubble` (side: rider, driver or assistant), `TypingBubble`, `PromptCard`.
- **Brand:** `Logo`, `AppIcon`.

**Beckon** (the Figma sections Request, Trip, Driver, Map pins and Activity):
- **Request:** `WhereToField`, `SavedPlace`, `PlaceRow`, `QuickPlaceChip`, `RideTypeTile`, `RideOptionRow`, `VehicleGlyph`,
  `TripRouteCard`, `FareBreakdown`, `PaymentRow`, `StopRow`, `ScheduleRow`, `ConfirmBar`.
- **Trip:** `DriverCard`, `TripProgress`, `PinCard`, `LiveBar`, `EtaRing`, `SafetyButton`, `SafetyRow`, `ShareTripRow`, `Rating`,
  `TipSelector`, `ReceiptRow`.
- **Driver:** `DriverRequestCard` (the 15-second ring), `GoOnlineButton`, `EarningsTile`, `DriverStepTracker`, `SwipeButton`,
  `DemandChip`, `AirportQueueCard`.
- **Activity:** `TripRow`, `ScheduledRideCard`.
- **Maps:** `MapPin` (you, pickup, destination, stop, car, ETA, driver puck), `OsmMap`, `MapMarker`, `MapAttribution`.

**The Live Bar** floats 12pt above the rider tab bar while a ride is booked (`useLive`):
- Driver on the way: "Elena arrives in 3 min · CDR 2471".
- On trip: "Arriving at SEA 4:54 PM".

## Theming

- **Apple Blue, one accent.**
  - `bg/brand-solid` is #0040DD in both modes, for filled buttons with white text (7.6:1).
  - `text/brand` / `icon/brand` are #0040DD in Light and #409CFF in Dark.
  - Route lines use `bg/brand`, so they lift on Dark maps.
  - No accent tints, and no blue in the tab bars.
- **Light and Dark** follow the Figma Color collection: canvas #F2F2F7 / #000, cards white / #1C1C1E, and a 0.5pt `border/default`
  hairline on every card, chip and tag.
- **Lifted controls:** the "Where to?" field, search fields, steppers, secondary buttons and small round buttons sit one level above
  the cards (`bg/elevated`, the hairline and the `lift` shadow, Figma's `Shadow/Card`).
- **Manrope only,** Regular to ExtraBold. Number styles use tabular figures, so prices and minutes never jitter.

To make it yours, change the Apple Blue values in `src/theme/tokens.ts` (and the logo colours in `Logo.tsx` / `AppIcon.tsx`).

## Maps

The maps are real OpenStreetMap data of Seattle (© OpenStreetMap contributors, ODbL 1.0), drawn by `OsmMap` with the theme's `map/*`
colours, so they follow Light and Dark.

**Areas:**
- `capitolHill`, around the pickup at 11th Ave & E Pine St;
- `toSea`, the whole trip to the airport;
- `seaDepartures`, the airport's Departures Drive;
- `seattle`, the driver's demand view;
- `homeWork`, Capitol Hill to South Lake Union;
- `mini`.

Each has a `…520` crop for screens with a bottom sheet.

**Routes:** `elena` (her 0.5 mi to the pickup), `toSea` (with a driven / ahead split for the trip's progress), `lastMile`,
`homeWork` and `mini`.

**Placement:**
- The maps use the Figma components' projection, so pins land where the design has them:
  `<MapMarker at={osm.capitolHill.places.pickup}><MapPin kind="pickup" /></MapMarker>`.
- `elenaAt['4:26']` and `tripAt['4:41']` give the car's position and heading at the story's times.
- A map that runs under the status bar passes `clearTop={useMapTopClear()}`.

"© OpenStreetMap contributors" is on every map. `scripts/gen-osm.py` documents how the map data was built.

## Photos

The 14 photos in `assets/images` are CC0 or public domain (Wikimedia Commons). `assets/images/SOURCES.json` lists each one's title,
creator, page and license. The people, Beckon and Lakeline Studio in the story are fictional.

## Licenses

The code is under `LICENSE` (UI8). Third-party packages, the photos, the icons, the font and the map data keep their own licenses: see
`THIRD-PARTY-NOTICES.md`.
