// REAL client results go here, only after they are real.
// Fill one entry per business you built a site for. The /case-studies page and the
// summary numbers update automatically. Leave the array empty until you have real data.
export type CaseStudy = {
  business: string;
  type: string;
  city: string;
  siteUrl: string;
  buildMinutes: number; // measured: first keystroke -> published (shown on the dashboard)
  previousApproach?: string; // e.g. "agency quote: 2 days, 400 GBP"
  leads?: number; // contact-form messages or calls the owner credits to the site
  testimonial?: { quote: string; author: string; role?: string }; // ONLY with the owner's permission
};

export const caseStudies: CaseStudy[] = [];
