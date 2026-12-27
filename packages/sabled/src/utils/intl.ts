const made = new Map<string, unknown>();

const once = <T>(key: string, make: () => T): T => {
  let known = made.get(key) as T | undefined;
  if (!known) {
    if (made.size > 200) made.clear(); // options written with changing numbers
    made.set(key, (known = make()));
  }
  return known;
};

/*
 * Making an Intl formatter costs far more than using it, and a page of fields
 * or a table asks for the same few on every render: each is made once.
 */

export const numberFormat = (locale?: string, options?: Intl.NumberFormatOptions) =>
  once(`n${locale}${JSON.stringify(options)}`, () => new Intl.NumberFormat(locale, options));

export const dateTimeFormat = (locale?: string, options?: Intl.DateTimeFormatOptions) => {
  // a formatter keeps the time zone it was made in; the computer's can change
  // while the page is open. January and July tell zones with summer time apart.
  const zone = [0, 6].map((month) => new Date(2026, month).getTimezoneOffset());
  return once(
    `d${zone}${locale}${JSON.stringify(options)}`,
    () => new Intl.DateTimeFormat(locale, options),
  );
};
