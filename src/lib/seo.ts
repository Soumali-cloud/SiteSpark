import type { BusinessInput } from "./schema";

// Only real https links are useful to Google / social previews (not inline data URLs).
export function publicImage(b: BusinessInput): string | undefined {
  const url = b.images?.find((i) => i.placement === "hero")?.url ?? b.images?.[0]?.url ?? b.logo;
  return url && url.startsWith("https://") ? url : undefined;
}

// schema.org LocalBusiness JSON-LD: helps Google show the business in local results.
export function localBusinessJsonLd(b: BusinessInput, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: b.name,
    description,
    ...(publicImage(b) && { image: publicImage(b) }),
    ...(b.phone && { telephone: b.phone }),
    ...(b.email && { email: b.email }),
    address: {
      "@type": "PostalAddress",
      ...(b.address && { streetAddress: b.address }),
      addressLocality: b.city,
    },
  };
}

// FAQPage markup can earn "rich results" in Google search.
export function faqJsonLd(faq: { q: string; a: string }[]) {
  if (faq.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
