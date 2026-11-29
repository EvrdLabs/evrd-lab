// Site-wide settings. Replace the TODO values before going live.
export const site = {
  name: 'EVRD Lab',
  // TODO: your real contact email
  email: 'hello@evrdlab.com',
  // TODO: your booking page (Cal.com, Calendly, Google Calendar appointment page…)
  bookingUrl: 'https://cal.com/evrd-lab/intro',
  // TODO: create a free form at https://formspree.io and paste its endpoint here
  formEndpoint: 'https://formspree.io/f/your-form-id',
};

export const locales = ['en', 'de', 'it'] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  en: 'English',
  de: 'Deutsch',
  it: 'Italiano',
};

/** URL of the home page for a given locale. English lives at the root. */
export function localePath(lang: Locale): string {
  return lang === 'en' ? '/' : `/${lang}/`;
}
