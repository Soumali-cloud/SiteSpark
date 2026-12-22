import type { BusinessInput, SiteCopy, Theme } from "@/lib/schema";

// Hand-written example sites: used on the landing page and by the "Try a sample" button.
export type Sample = { business: BusinessInput; copy: SiteCopy; theme: Theme; label: string };

export const samples: Sample[] = [
  {
    label: "Bakery",
    theme: "warm",
    business: {
      name: "Maple Street Bakery", type: "bakery", city: "Leeds", address: "12 Maple Street",
      services: ["Fresh sourdough", "Custom celebration cakes", "Coffee and pastries"],
      hours: "Mon-Sat 7:00-17:00\nSun 8:00-14:00", phone: "0113 496 0000", email: "", logo: "", images: [],
    },
    copy: {
      heroTitle: "Baked fresh, every single morning",
      heroSubtitle: "Slow-fermented sourdough, buttery pastries and cakes made to order, right in the heart of Leeds.",
      about: "Maple Street Bakery is a neighbourhood bakery in Leeds. We bake in small batches so everything on the counter is fresh. Pop in for a loaf and a coffee, or talk to us about a cake for your next celebration.",
      highlights: [
        { title: "Baked in small batches", text: "Fresh loaves and pastries come out of the oven all morning." },
        { title: "Cakes made your way", text: "Tell us the occasion and we will design something to match." },
        { title: "Right on Maple Street", text: "An easy stop on your way to work, or a weekend treat." },
      ],
      services: [
        { name: "Fresh sourdough", description: "Crusty, tangy loaves baked every day." },
        { name: "Custom celebration cakes", description: "Birthdays, weddings and everything in between." },
        { name: "Coffee and pastries", description: "A warm croissant and a good flat white." },
      ],
      faq: [
        { q: "Can I order a cake in advance?", a: "Yes. Call or message us with the date and size and we will talk you through the options." },
        { q: "Do you have vegan options?", a: "Please get in touch and we will tell you what is available this week." },
        { q: "Where can I find you?", a: "12 Maple Street, Leeds. There is a map below." },
      ],
      ctaHeading: "Come and say hello", ctaButton: "Call the bakery",
    },
  },
  {
    label: "Barber",
    theme: "bold",
    business: {
      name: "Blade & Co.", type: "barber", city: "Manchester", address: "5 Union Lane",
      services: ["Classic cut", "Skin fade", "Beard trim and shave"],
      hours: "Tue-Sat 9:00-18:00", phone: "0161 496 0000", email: "", logo: "", images: [],
    },
    copy: {
      heroTitle: "Sharp cuts. Good chat.",
      heroSubtitle: "Classic and modern barbering in Manchester, done properly by people who care about the details.",
      about: "Blade & Co. is a barbershop in Manchester. Whether you want a clean classic or a sharp fade, we take our time to get it right. Grab a seat, relax and leave looking your best.",
      highlights: [
        { title: "Precision cuts", text: "Fades, tapers and classics finished with care." },
        { title: "Beard specialists", text: "Trims and hot-towel shaves to keep it sharp." },
        { title: "Easy to book", text: "Call us and we will find a time that works." },
      ],
      services: [
        { name: "Classic cut", description: "Scissor and clipper work tailored to you." },
        { name: "Skin fade", description: "A seamless, razor-clean blend." },
        { name: "Beard trim and shave", description: "Shaped, tidied and finished with a hot towel." },
      ],
      faq: [
        { q: "Do I need to book?", a: "Booking is recommended. Call us to reserve your chair." },
        { q: "How much is a haircut?", a: "Prices depend on the service, so get in touch and we will let you know." },
        { q: "Where are you?", a: "5 Union Lane, Manchester. See the map below." },
      ],
      ctaHeading: "Book your chair", ctaButton: "Call to book",
    },
  },
  {
    label: "Dental clinic",
    theme: "classic",
    business: {
      name: "Brightside Dental", type: "dentist", city: "Bristol", address: "88 Park Row",
      services: ["Check-ups and cleaning", "Teeth whitening", "Nervous patient care"],
      hours: "Mon-Fri 8:30-17:30", phone: "0117 496 0000", email: "", logo: "", images: [],
    },
    copy: {
      heroTitle: "Gentle dentistry for every smile",
      heroSubtitle: "Friendly, careful dental care for families across Bristol, in a calm and welcoming practice.",
      about: "Brightside Dental is a friendly practice in Bristol. We explain every step so you always know what is happening, and we take extra time with anyone who feels nervous.",
      highlights: [
        { title: "Calm and welcoming", text: "A relaxed practice that puts you at ease." },
        { title: "Care for all ages", text: "Check-ups and treatment for the whole family." },
        { title: "Clear explanations", text: "We talk you through every option, no pressure." },
      ],
      services: [
        { name: "Check-ups and cleaning", description: "Keep your teeth and gums healthy." },
        { name: "Teeth whitening", description: "A brighter smile, safely." },
        { name: "Nervous patient care", description: "Extra time and patience, always." },
      ],
      faq: [
        { q: "Are you taking new patients?", a: "Please get in touch to check current availability." },
        { q: "What if I am nervous?", a: "Tell us. We will go at your pace and explain everything." },
        { q: "How do I book?", a: "Call us or use the contact form below." },
      ],
      ctaHeading: "Book your visit", ctaButton: "Call the practice",
    },
  },
  {
    label: "Yoga studio",
    theme: "minimal",
    business: {
      name: "Still Point Yoga", type: "gym", city: "Edinburgh", address: "3 Quiet Close",
      services: ["Beginner classes", "Vinyasa flow", "Restorative evenings"],
      hours: "Mon-Fri 7:00-20:00\nSat 9:00-13:00", phone: "0131 496 0000", email: "", logo: "", images: [],
    },
    copy: {
      heroTitle: "Make room to breathe",
      heroSubtitle: "Small, welcoming yoga classes in Edinburgh for every level, from first mat to regular practice.",
      about: "Still Point Yoga is a small studio in Edinburgh. Our classes are unhurried and supportive, with plenty of guidance for beginners. Come as you are and leave feeling lighter.",
      highlights: [
        { title: "Beginner friendly", text: "Clear guidance and no pressure to keep up." },
        { title: "Small groups", text: "Space to move and personal attention." },
        { title: "Morning to evening", text: "Classes that fit around your working day." },
      ],
      services: [
        { name: "Beginner classes", description: "Learn the foundations at a gentle pace." },
        { name: "Vinyasa flow", description: "Move with your breath, build strength." },
        { name: "Restorative evenings", description: "Slow down and unwind after work." },
      ],
      faq: [
        { q: "Do I need experience?", a: "Not at all. Beginners are very welcome." },
        { q: "What should I bring?", a: "Comfortable clothes. Get in touch about mats and equipment." },
        { q: "How do I join a class?", a: "Send us a message or call and we will help you choose." },
      ],
      ctaHeading: "Join us on the mat", ctaButton: "Get in touch",
    },
  },
];
