import type { BusinessInput, SiteCopy, Tone } from "../schema";

// Used when no AI key is set or the AI fails. The app must never show an empty page,
// so the fallback is decent, type-aware copy rather than "lorem ipsum".
const heroes: Record<string, [string, string]> = {
  restaurant: ["Good food, good company", "Seasonal dishes and a warm welcome in the heart of {city}."],
  cafe: ["Your corner of {city}, brewed fresh", "Great coffee, a relaxed room and a reason to stay a little longer."],
  salon: ["Hair that feels like you", "Skilled stylists and a calm, friendly salon in {city}."],
  barber: ["Sharp cuts. Good chat.", "Classic and modern barbering for {city}, done properly."],
  gym: ["Train hard. Feel great.", "A supportive gym in {city} for every level, from first-timers to regulars."],
  plumber: ["Fast, honest plumbing in {city}", "Call us when it matters and we will get it fixed properly."],
  dentist: ["Gentle dentistry for every smile", "Friendly, careful dental care for patients across {city}."],
  bakery: ["Baked fresh, every morning", "Bread, cakes and pastries made with care for {city}."],
  shop: ["Local shopping, done right", "Quality products and friendly advice, right here in {city}."],
  other: ["Local service you can trust", "Friendly, reliable help for people and businesses in {city}."],
};

const openers: Record<Tone, string> = {
  friendly: "We would love to welcome you.",
  professional: "We focus on quality, clarity and reliable service.",
  playful: "Come say hello, we promise we are friendly.",
  luxury: "Every detail is considered, every visit unhurried.",
};

export function fallbackCopy(b: BusinessInput, tone: Tone): SiteCopy {
  const [title, sub] = heroes[b.type] ?? heroes.other;
  const fill = (t: string) => t.replaceAll("{city}", b.city);
  return {
    heroTitle: fill(title),
    heroSubtitle: fill(sub),
    about: `${b.name} is a ${b.type} based in ${b.city}. ${openers[tone]} Take a look at what we offer, and get in touch with any questions.`,
    highlights: [
      { title: `Local to ${b.city}`, text: `Proudly serving ${b.city} and the neighbourhood around it.` },
      { title: "Everything in one place", text: `${b.services.slice(0, 3).join(", ")} and more.` },
      { title: "Easy to reach", text: b.phone ? `Call us on ${b.phone} or send a message.` : "Send us a message and we will get back to you." },
    ],
    services: b.services.map((s) => ({ name: s, description: `${s} from the team at ${b.name}.` })),
    faq: [
      { q: "How can I get in touch?", a: b.phone ? `Call ${b.phone} or use the contact form below.` : "Use the contact form below and we will reply soon." },
      { q: "Where are you based?", a: `${b.address ? `${b.address}, ` : ""}${b.city}. See the map below.` },
      { q: "What are your opening hours?", a: b.hours ? b.hours.replace(/\n/g, ", ") : "Get in touch to check our current hours." },
    ],
    ctaHeading: "Ready to visit us?",
    ctaButton: b.phone ? "Call us today" : "Get in touch",
  };
}
