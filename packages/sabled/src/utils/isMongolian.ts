/** Mongolian in Cyrillic; mn-Mong is another script. */
export const isMongolian = (locale?: string) => /^mn(-Cyrl)?(-MN)?$/i.test(locale ?? "");
