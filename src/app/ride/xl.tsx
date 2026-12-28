import { RideDetails } from '@/features/ride';

/**
 * Request a ride · 03 XL details (Figma Light 12017:12707, Dark 12018:16552, 4:24 PM): "XL · 6 seats · 9 min away · 4:59 PM · $58.10", the
 * traveller photo, Room for 6 / Space for luggage / SUVs and minivans and the Ask Beckon hint "Just you and 2 bags? Standard fits them for
 * $38.20."; "Confirm XL". From 01: tap XL, then tap it again.
 */
export default function XlDetails() {
  return <RideDetails type="xl" />;
}
