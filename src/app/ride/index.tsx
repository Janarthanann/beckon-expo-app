import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { chooseRide, rideDetailsHref, sheetHeight } from '@/data/ride';
import type { RideTypeId } from '@/data/story';
import { AskLine, MapScreen, MapSheet, RideChoice, RideConfirmBar, RideMap, SheetTitle } from '@/features/ride';
import { useRide } from '@/store/useRide';

const TYPES: readonly string[] = ['standard', 'comfort', 'xl'];

/**
 * Request a ride · 01 Ride options (Figma Light 12017:12520, Dark 12018:16423, 4:24 PM): Map · Capitol Hill → SEA with the route and the
 * "4 min" pill; the sheet "Choose a ride · To SEA · Departures · 14.6 mi · 26 min", the Ask Beckon line and Standard $38.20 (selected),
 * Comfort $46.90 and XL $58.10; the Confirm Bar (Card •• 4417 · Personal, "Confirm Standard").
 *
 * Tap a ride to pick it; tap the picked one again for its details (Standard → 04 Fare breakdown, Comfort → 02, XL → 03). The payment
 * line opens 07; Confirm opens 05's notice → 06 Confirm pickup → 09 Finding your driver. `?type=comfort|xl` opens with that ride picked.
 */
export default function RideOptions() {
  const router = useRouter();
  const { type: param } = useLocalSearchParams<{ type?: string }>();
  const type = useRide((s) => s.type);
  useEffect(() => {
    if (param && TYPES.includes(param)) useRide.getState().setType(param as RideTypeId);
  }, [param]);
  const select = (t: RideTypeId) => (t === type ? router.push(rideDetailsHref[t]) : useRide.getState().setType(t));
  return (
    <MapScreen>
      <RideMap sheet={sheetHeight.options} />
      <MapSheet height={sheetHeight.options}>
        <SheetTitle title={chooseRide.title} detail={chooseRide.detail} />
        <AskLine text={chooseRide.ai} />
        <RideChoice selected={type} onSelect={select} />
      </MapSheet>
      <RideConfirmBar />
    </MapScreen>
  );
}
