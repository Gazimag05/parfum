/**
 * Reads perfume shop titles: volume, concentration, tester, kind and a clean
 * display name. Pure functions with no dependencies.
 */

import { readSize, sizeOf } from "./size.js";
import { SIZE } from "./sizeText.js";

/** Roman numerals and look-alikes stay as typed; only accents are folded. */
export function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/ё/g, "е")
    .replace(/№|n°/g, " ")
    .normalize("NFKD")
    .replace(/и\u0306/g, "й")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`´'ʼ′]/g, "'");
}


const METRIC_VOLUME =
  /(?<![\d.,])(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:мл|ml|millilit(?:er|re)s?|миллилитр(?:а|ов)?)(?![a-zа-яё])/gi;
const FLUID_VOLUME =
  /(?<![\d.,])(\d{1,3}(?:[.,]\d{1,3})?)\s*((?:US\s*)?(?:fl\.?\s*oz\.?|fluid ounces?))(?![a-z])/gi;
const VOLUME = new RegExp(`${METRIC_VOLUME.source}|${FLUID_VOLUME.source}`, "gi");

/** Strict decimal/grouping parser: never turn malformed input into a cheap offer. */
export function toNumber(raw: string): number {
  const s = raw.trim().replace(/[\u00a0\u202f]/g, " ");
  if (!s || !/^[\d., ]+$/.test(s)) return Number.NaN;
  // Money allows decimal cents or properly grouped thousands, in either style.
  const styles: [string, string][] = [
    [",", "."],
    [".", ","],
    [" ", "."],
    [" ", ","],
  ];
  for (const [group, decimal] of styles) {
    const g = group === "." ? "\\." : group;
    const d = decimal === "." ? "\\." : decimal;
    if (new RegExp(`^\\d{1,3}(?:${g}\\d{3})+(?:${d}\\d{1,2})?$`).test(s))
      return Number(s.split(group).join("").replace(decimal, "."));
  }
  return /^\d+(?:[.,]\d{1,2})?$/.test(s) ? Number(s.replace(",", ".")) : Number.NaN;
}

const sizeNumber = (s: string) => Number(s.replace(",", "."));

let every = false;
/** Reads a page as cosmetics: grams and pieces count as sizes too. */
export function withEveryUnit<T>(read: () => T): T {
  every = true;
  try {
    return read();
  } finally {
    every = false;
  }
}
export const everyUnit = (): boolean => every;

/** Volumes in millilitres named in a text, in order. */
export function volumesIn(text: string): number[] {
  const metric = [...text.matchAll(METRIC_VOLUME)].map(m => sizeNumber(m[1] ?? ""));
  const fluid = metric.length ? [] : [...text.matchAll(FLUID_VOLUME)]
    .map(m => readSize(sizeNumber(m[1] ?? ""), m[2] ?? ""));
  if (!every) return [...new Set([...metric, ...fluid].filter(n => n > 0 && n <= 1000))];
  const other = [...text.matchAll(SIZE)]
    .filter(m => !/ml|мл|милл|fl|fluid/i.test(m[2] ?? ""))
    .map(m => readSize(sizeNumber(m[1] ?? ""), m[2] ?? ""))
    .filter(code => sizeOf(code).n > 0 && sizeOf(code).n <= 1000)
    .filter(code => sizeOf(code).unit !== "pcs" || sizeOf(code).n > 3);
  return [...new Set([...metric, ...fluid, ...other])].filter(n => n > 0 && n < NO_SIZE_LIMIT);
}
const NO_SIZE_LIMIT = 30_000;

export type Concentration =
  | "Extrait"
  | "Parfum"
  | "EDP"
  | "EDT"
  | "EDC"
  | "Oil"
  | "Mist";

const CONCENTRATIONS: [Concentration, RegExp][] = [
  [
    "Extrait",
    /(^| )(extrait de parfum|extrait|экстракт( духов)?|экстрат)(?= |$)/,
  ],
  [
    "EDP",
    /(^| )(eau de parfum|парфюмерн(ая|ой) вода|парфюмированная вода|туалетные духи|edp|едп|п в)(?= |$)/,
  ],
  ["EDT", /(^| )(eau de toilette|туалетн(ая|ой) вода|edt|едт|т в)(?= |$)/],
  ["EDC", /(^| )(eau de cologne|одеколон|edc)(?= |$)/],
  [
    "Oil",
    /(^| )(масляные( арабские)? духи|арабские масляные духи|духи масляные|perfume oil|parfum oil|масло|cpo)(?= |$)/,
  ],
  [
    "Mist",
    /(^| )(hair mist|body mist|дымка для волос|мист( для волос)?|дымка)(?= |$)/,
  ],
  ["Parfum", /(^| )(parfum|perfume|духи)$/],
];

/** Lower-case words separated by single spaces; no punctuation. */
export function plain(text: string): string {
  return fold(text)
    .replace(/&amp;|&/g, " ")
    .replace(/(\d)[.,](?=\d)/g, "$1.")
    .replace(/[^a-zа-я0-9.]+/g, " ")
    .replace(/(^|[^0-9])\.|\.(?![0-9])/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();
}

/** "3*20ml": a pack named in the title beside single bottles. */
const PACKED = /\d+\s*[*xх×]\s*(?=\d+\s*(?:мл|ml))/gi;

export interface TitleFacts {
  /** Title without volume, concentration, tester and gender words. */
  name: string;
  conc: Concentration | null;
  tester: boolean;
  /** A look-alike "version of" another perfume, or a gift set. */
  kind: "perfume" | "analog" | "set" | "other";
  volumes: number[];
}

const GENDER_TAIL =
  /(?<=(?:мл|ml|edp|edt|edc)\s*)\s(?:lady|ladies|unisex|uni|men|mens|man|women|woman)(?![a-z]).*$/i;

const OTHER =
  /дезодорант|deodorant|\bdeo\b|део |шампун|гель |крем|лосьон|lotion|мыло|\bsoap|shower|бальзам|масло для|свеч|candle|диффузор|diffuser|аромадиффузор|интерьерн|атомайзер|флакон-|флакон для|чехол|футляр|для белья|для дома|\bcream\b|\bgel\b|after ?shave|после бритья|спрей для тела|body spray|body oil|маска|лак |помад|тушь|пудра|сыворотк|скраб|тоник|патч|сертификат|beauty oil|концентрат|увлажня|колпач|закрыватель|фиолк|колба|пипетк|воронк|кисте|ароматизатор|^каталог |часто задаваем|остаток|\d\s*\/\s*\d+\s*(?:мл|ml)|^флакон/i;

/** Splits a shop title into the fragrance itself and how it is sold. */
export function readTitle(title: string, hint?: string | null): TitleFacts {
  const volumes = volumesIn(title);
  // "edP 50ml men": the buyer's gender follows the volume, a name's does not.
  let text = ` ${plain(title.replace(GENDER_TAIL, " ").replace(VOLUME, " "))} `;
  const full = ` ${plain(title)} `;
  const tester = / (тестер|tester|тестера|test) /.test(full);
  text = text.replace(/ (тестер|tester|тестера|test)(?= )/g, " ");
  let kind: TitleFacts["kind"] = "perfume";
  if (
    / (набор|набора|set|сет|ознакомительный|коллекция пробников|gift) /.test(
      full,
    ) ||
    /\d+\s*[+x×х]\s*\d+/i.test(title)
  ) {
    kind = "set";
  } else if (
    / (версия|аналог|по мотивам|мотив|копия|clone|inspired|реплика) /.test(full)
  ) {
    kind = "analog";
  } else if (OTHER.test(title)) {
    kind = "other";
  }
  let conc: Concentration | null = null;
  for (const source of [text.trim(), hint ? plain(hint) : ""]) {
    if (!source || conc) continue;
    for (const [label, re] of CONCENTRATIONS) {
      if (re.test(source)) {
        conc = label;
        break;
      }
    }
  }
  for (const [label, re] of CONCENTRATIONS) {
    if (label === "Parfum") continue;
    text = text.replace(new RegExp(re.source, "g"), " ");
  }
  text = text
    .replace(/ (распив|отливант|пробник|оригинал|оригинальный) /g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return { name: text, conc, tester, kind, volumes };
}

/** A trailing price is presentation, not fragrance identity. */
export function withoutPrice(title: string): string {
  const cut = title
    .replace(/[\s\-–—:,]*(?:€|EUR|USD|US\$|\$)\s*\d[\d., \u00a0\u202f]*.*$/i, "")
    .replace(/[\s\-–—:,]*(?<![\d.,])(?:\d{1,3}(?:[., \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d{2})?\s*(?:€|EUR|USD|US\$|₽|руб|р\.).*$/i, "")
    .trim();
  return /[a-zа-яё]{3}/i.test(cut) ? cut : title;
}

/** The shop's title cut down to the perfume's own name, for display. */
export function displayName(title: string): string {
  const cut = withoutPrice(title)
    .replace(PACKED, " ")
    .replace(/[!>•*]+/g, " ")
    .replace(GENDER_TAIL, " ")
    .replace(VOLUME, " ")
    .replace(/\([^)]*[а-яё][^)]*\)?/gi, " ")
    .replace(/["«»“”„®™]/g, "")
    .replace(/№\s*/g, "№")
    .replace(
      /(?:eau de (?:parfum|toilette|cologne)|extrait de parfum|парфюм(?:ерная|ированная) вода|парф\.? вода|туалетная вода|(?<![a-zа-яё])(?:edp|edt|edc|духи|одеколон|тестер|tester|распив|отливант\S*|пробник|унисекс|оригинал|(?:жен|муж)ск[а-я]+|для (?:женщин|мужчин))(?![a-zа-яё]))/gi,
      " ",
    );
  const latin = /[a-z]{3}/i.test(cut)
    ? cut.replace(/\/?\s*[а-яё][а-яё\s.,'-]*/gi, " ")
    : cut;
  const name = latin
    .replace(/\s*[/|,;:–—-]+\s*$/g, "")
    .replace(/^[\s/|,;:–—-]+/g, "")
    .replace(/\s+[–—]\s+| - /g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return name
    .split(" ")
    .map(w =>
      /^[A-ZÀ-Þ'’&]{4,}$/.test(w) ? w.charAt(0) + w.slice(1).toLowerCase() : w,
    )
    .join(" ");
}
