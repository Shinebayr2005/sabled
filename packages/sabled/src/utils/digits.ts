/**
 * Arabic, Persian, Devanagari and other digits as 0–9: an Arabic keyboard types
 * ١٢٣, and the field shows them that way when the locale formats so.
 */
// the zero of each digit set Intl can format with (arab, arabext, deva, beng,
// guru, gujr, orya, tamldec, telu, knda, mlym, thai, laoo, tibt, mymr, khmr,
// mong, fullwide)
const zeros = [
  0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0xf20,
  0x1040, 0x17e0, 0x1810, 0xff10,
];
export const toLatinDigits = (text: string) =>
  text.replace(/[^\p{ASCII}]/gu, (c) => {
    const code = c.charCodeAt(0);
    const zero = zeros.find((z) => code >= z && code <= z + 9);
    return zero === undefined ? c : String(code - zero);
  });
