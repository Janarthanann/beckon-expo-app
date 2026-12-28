# Third-party notices

Beckon is built on open-source software, free photos and OpenStreetMap data. `npm install` installs the packages from npm; they aren't
part of this download. Each keeps its own license (see its folder in `node_modules`).

| What | License |
|---|---|
| Expo SDK, Expo Router and the Expo app template | MIT, © 650 Industries, Inc. (Expo) |
| expo-haptics (the taps and ticks), expo-image, expo-blur, expo-linear-gradient and expo-splash-screen (the launch screen in builds) | MIT, © 650 Industries, Inc. (Expo) |
| @react-native-async-storage/async-storage (keeps the Face ID lock setting across launches) | MIT, © 2015-present, Facebook, Inc. |
| React and React Native | MIT, © Meta Platforms, Inc. and affiliates |
| react-native-reanimated, react-native-worklets, react-native-gesture-handler, react-native-screens | MIT, © Software Mansion |
| react-native-svg, react-native-safe-area-context, react-native-web | MIT |
| zustand | MIT |
| Phosphor Icons (phosphor-react-native) | MIT |
| Manrope font (@expo-google-fonts/manrope) | SIL Open Font License 1.1 |
| Photos in `assets/images` | CC0 1.0 or public domain, from Wikimedia Commons: sources below |
| The logo and app icons | The mark is Phosphor's Hand Waving icon (Fill weight, MIT: see Phosphor Icons below) on Beckon's own tile; the tile, colours, wordmark and icon artwork are original work by Capricorn Build, under `LICENSE` |
| Map data in `src/components/osmData.ts` (the maps drawn by `OsmMap`) | ODbL 1.0, © OpenStreetMap contributors: see below |
| The Apple Watch render (`assets/images/watch-frame.png`), the demand shading and the in-app illustrations | Original work by Capricorn Build, under `LICENSE` |

## Photos

All 14 are CC0 1.0 or public domain: free to use, change and sell, with no attribution required. The sources are listed so you
can check them or find more from the same photographers (they're also in `assets/images/SOURCES.json`).

The portraits (`avatar-*.jpg`) show real people from CC0 photos. The names the app gives them (Maya Okafor, Elena Ruiz, Jordan Okafor,
the other riders and the reviewers) are fictional, and the people in the photos have nothing to do with the story. Swap them for your
own photos or initials in a real product. The place and ride photos were chosen and cropped so no signage, branding or car badges show.

| File | Source |
|---|---|
| `avatar-elena.jpg` | Wikimedia Commons, Allef Vinicius (unsplash.com/@seteales), CC0, https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg |
| `avatar-jordan.jpg` | Wikimedia Commons, Tamarcus Brown tamarcusbrown, CC0, https://commons.wikimedia.org/wiki/File:Reading_in_Atlanta_(Unsplash).jpg |
| `avatar-maya.jpg` | Wikimedia Commons, Joshua McKnight, CC0, https://commons.wikimedia.org/wiki/File:Smiling_woman_pink_shirt_(cropped).jpg |
| `avatar-reviewer-1.jpg` | Wikimedia Commons, Christina Morillo, CC0, https://commons.wikimedia.org/wiki/File:Woman_wearing_gray_and_black_plunge_sleeveless_top.jpg |
| `avatar-reviewer-2.jpg` | Wikimedia Commons, Aaron Burden aaronburden, CC0, https://commons.wikimedia.org/wiki/File:Happy_Worker_(Unsplash).jpg |
| `avatar-rider-1.jpg` | Wikimedia Commons, Christina Morillo, CC0, https://commons.wikimedia.org/wiki/File:Woman_in_cardigan.jpg |
| `avatar-rider-2.jpg` | Wikimedia Commons, rawpixel.com rawpixel, CC0, https://commons.wikimedia.org/wiki/File:Smiling_businessman_on_a_phone_(Unsplash).jpg |
| `avatar-rider-3.jpg` | Wikimedia Commons, Derived from work by Ana Paula Lima, CC0, https://commons.wikimedia.org/wiki/File:Young_woman_in_Brazil_sitting_on_steps_(cropped).jpg |
| `photo-back-seat.jpg` | Wikimedia Commons, CZmarlin, CC0, https://commons.wikimedia.org/wiki/File:1970_AMC_Rebel_%22The_Machine%22_muscle_car_in_RWB_at_2021_Potomac_Ramblers_meet_14of14.jpg |
| `photo-lakeline-studio.jpg` | Wikimedia Commons, Jonathan Simcoe jdsimcoe, CC0, https://commons.wikimedia.org/wiki/File:Glass_building_corner_(Unsplash).jpg |
| `photo-rainy-street.jpg` | Wikimedia Commons, Todd Diemer todd_diemer, CC0, https://commons.wikimedia.org/wiki/File:Umbrella_California_St_rain_(Unsplash).jpg |
| `photo-rainy-windshield.jpg` | Wikimedia Commons, Nadine Shaabana nadineshaabana, CC0, https://commons.wikimedia.org/wiki/File:Cars_through_rainy_windshield_(Unsplash).jpg |
| `photo-seattle-downtown-dusk.jpg` | Wikimedia Commons, Josh Swift (unsplash.com/@jswift), CC0, https://commons.wikimedia.org/wiki/File:Downtown_Seattle_skyline_(Unsplash).jpg |
| `photo-traveler-suitcase.jpg` | Wikimedia Commons, Mantas Hesthaven mantashesthaven, CC0, https://commons.wikimedia.org/wiki/File:Embarking_on_an_adventure_(Unsplash).jpg |

The other image in `assets/images` is original work: `watch-frame.png` (the Apple Watch render).

## OpenStreetMap

Map data © OpenStreetMap contributors, available under the Open Database License (ODbL) v1.0.
https://www.openstreetmap.org/copyright  ·  https://opendatacommons.org/licenses/odbl/1-0/

The maps in `src/components/osmData.ts` (documented by `scripts/gen-osm.py`), drawn by `OsmMap`, are produced works rendered from
OSM data: streets, water, parks and buildings of Capitol Hill, Downtown, South Lake Union, First Hill and the Central District
(Seattle, Washington), the I-5 and SR 518 corridor and Seattle-Tacoma International Airport, simplified and projected to the screen
sizes. The routes (Elena's pickup, the trip to SEA Departures, Home to Work) were routed over the same OSM streets.

Real places shown (positions from OSM): the streets (E Pine St, E Pike St, 11th Ave, 12th Ave, Broadway, Madison St, Denny Way,
Westlake Ave N, I-5, SR 518 and more), Cal Anderson Park, Lake Union, Elliott Bay, Lake Washington, Capitol Hill, Downtown, South Lake
Union, First Hill and the airport's Main Terminal and Departures Drive.

Fictional: Beckon, Lakeline Studio and the people are fictional, placed on real streets; the home address on E Pine St, the trip times,
fares, demand and earnings are illustrations.

Keep the "© OpenStreetMap contributors" credit visible wherever a map is shown (`OsmMap` draws it; `MapAttribution` when a sheet
covers that corner). If you change or extend the map data and share it, the ODbL's share-alike terms apply to that data.

## Manrope

The app's only typeface is Manrope (https://github.com/sharanda/manrope), Copyright 2018 The Manrope Project Authors, installed from
npm as `@expo-google-fonts/manrope`. It is licensed under the SIL Open Font License 1.1 (https://openfontlicense.org), which allows
using, bundling and shipping it in apps; the full license comes with the package.

## Phosphor Icons

The icons are Phosphor Icons (https://phosphoricons.com), used through `phosphor-react-native` (MIT, © 2020 Dustin Do). Beckon's logo
mark is Phosphor's Hand Waving (Fill), drawn in `Logo.tsx` and in the app icon PNGs. The icon designs carry this notice:

```
MIT License

Copyright (c) 2023 Phosphor Icons

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Expo app template

This project started from Expo's app template, which comes with this notice:

```
The MIT License (MIT)

Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
