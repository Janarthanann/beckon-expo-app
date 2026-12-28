import { RideDetails } from '@/features/ride';

/**
 * Request a ride · 02 Comfort details (Figma Light 12017:12616, Dark 12018:16482, 4:24 PM): "Comfort · 4 seats · 6 min away · 4:56 PM ·
 * $46.90", the back-seat photo, Extra legroom / Top-rated drivers / Quiet ride on request and "Beckon One price: $42.21 (10% off
 * Comfort)"; "Confirm Comfort". From 01: tap Comfort, then tap it again.
 */
export default function ComfortDetails() {
  return <RideDetails type="comfort" />;
}
