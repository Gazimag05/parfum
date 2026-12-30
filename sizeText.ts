/**
 * Apart from size.ts, which the pages load too: older iPhones cannot read a
 * look-behind and would show an empty page.
 */
/** The whole text of a size with its unit; `\b` does not know Cyrillic. */
export const SIZE =
  /(?<![\d.,])(\d{1,4}(?:[.,]\d{1,3})?)\s*((?:US\s*)?(?:fl\.?\s*oz\.?|fluid ounces?)|мл|ml|миллилитр(?:а|ов)?|гр?|gr?|грамм(?:а|ов)?|шт(?:ук[аи]?)?|pcs|пар[аы]?|патч(?:а|ей)?|капсул[аы]?|саше)(?![a-zа-яё])/gi;
