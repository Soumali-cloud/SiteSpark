import type { BusinessInput } from "./schema";

const query = (b: BusinessInput) => [b.name, b.address, b.city].filter(Boolean).join(", ");

// Official Google Maps Embed API when a key exists (reliable, supported, free to use).
// Without a key we fall back to the keyless embed, which usually works but is not guaranteed.
// The Embed API key is designed to be public: you lock it to your domains in Google Cloud.
export function mapEmbedUrl(
  b: BusinessInput,
  apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  provider = process.env.NEXT_PUBLIC_MAP_PROVIDER,
): string {
  const hasPin = b.lat != null && b.lng != null;
  if (provider === "osm" && hasPin) return osmEmbedUrl(b.lat!, b.lng!); // optional fully-open alternative
  // Best pin: exact coordinates from the free address check; otherwise search by text.
  const q = encodeURIComponent(hasPin ? `${b.lat},${b.lng}` : query(b));
  return apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${q}`
    : `https://www.google.com/maps?q=${q}&z=16&output=embed`;
}

// OpenStreetMap embed: completely free, no account or key. Needs coordinates (see /api/geocode).
export function osmEmbedUrl(lat: number, lng: number): string {
  const d = 0.004; // about 400 m around the pin
  const bbox = [lng - d * 1.6, lat - d, lng + d * 1.6, lat + d].map((n) => n.toFixed(6)).join("%2C");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)}%2C${lng.toFixed(6)}`;
}

// Always-working fallback: opens Google Maps (app or website) with directions-ready search.
export const mapLink = (b: BusinessInput) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query(b))}`;
