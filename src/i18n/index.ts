import type { Locale } from '../config';
import en, { type Dictionary } from './en';
import de from './de';
import it from './it';

const dictionaries: Record<Locale, Dictionary> = { en, de, it };

export function getDictionary(lang: Locale): Dictionary {
  return dictionaries[lang];
}
