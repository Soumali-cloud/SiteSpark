import { z } from "zod";

// One source of truth for what a business owner can enter.
// The same schema validates the form (browser) AND the API (server).
export const BUSINESS_TYPES = [
  "restaurant",
  "cafe",
  "salon",
  "barber",
  "gym",
  "plumber",
  "dentist",
  "bakery",
  "shop",
  "other",
] as const;

export const TONES = ["friendly", "professional", "playful", "luxury"] as const;
export const THEMES = ["classic", "bold", "warm", "minimal"] as const;

export const PLACEMENTS = ["hero", "about", "banner", "gallery"] as const;
export type Placement = (typeof PLACEMENTS)[number];

// An image is either an https link (e.g. Supabase Storage) or a small inline data URL
// (used when the owner is not signed in, so the product works without any storage setup).
const imageUrl = z.string().refine(
  (v) => v === "" || (/^https:\/\//.test(v) && v.length <= 2048) || (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 700_000),
  "Invalid image",
);

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Business name is too short").max(80),
  type: z.enum(BUSINESS_TYPES),
  city: z.string().trim().min(2, "Please add your city").max(80),
  address: z.string().trim().max(160).optional().default(""),
  services: z
    .array(z.string().trim().min(1).max(80))
    .min(1, "Add at least one service")
    .max(8, "Keep it to 8 services"),
  hours: z.string().trim().max(300).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  // Filled automatically by the free address lookup (OpenStreetMap), so the map pins the right place.
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  logo: imageUrl.optional().default(""),
  images: z.array(z.object({ url: imageUrl, placement: z.enum(PLACEMENTS) })).max(8, "Max 8 images").optional().default([]),
  email: z.union([z.literal(""), z.string().trim().email("Invalid email")]).optional().default(""),
});

export type BusinessInput = z.infer<typeof businessSchema>;
export type Tone = (typeof TONES)[number];
export type Theme = (typeof THEMES)[number];

// What the AI (or the fallback) must return.
export const copySchema = z.object({
  heroTitle: z.string().min(1),
  heroSubtitle: z.string().min(1),
  about: z.string().min(1),
  services: z.array(z.object({ name: z.string(), description: z.string() })).min(1),
  ctaHeading: z.string().min(1),
  ctaButton: z.string().min(1),
  // Added later; optional with defaults so older saved sites still load.
  highlights: z.array(z.object({ title: z.string(), text: z.string() })).max(4).optional().default([]),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).max(5).optional().default([]),
});

export type SiteCopy = z.infer<typeof copySchema>;
