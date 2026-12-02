import { en } from './en';
import { ptBR } from './pt-BR';

export const translations = {
  en,
  'pt-BR': ptBR,
} as const;

export type { TranslationDictionary } from './en';

type Join<Prefix extends string, Key extends string> = Prefix extends '' ? Key : `${Prefix}.${Key}`;

/** Recursively builds the union of dot-separated leaf keys. */
type LeafKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? Join<Prefix, K> : LeafKeys<T[K], Join<Prefix, K>>;
}[keyof T & string];

/** Every valid dot-separated translation key, checked at compile time. */
export type TranslationKey = LeafKeys<typeof en>;
