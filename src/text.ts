/** Folds Arabic spelling variants (hamza, harakat, taa marbuta, alef maqsura) so search finds them. */
export const fold = (s: string) =>
  s.normalize('NFKD').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي')

/** Arabic-Indic and Persian digits to 0-9. */
export const latinDigits = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf))
