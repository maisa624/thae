import { CURRENCY, LOCALE } from "./constants";
import { getLang } from "./i18n";

function formatters(locale: string) {
  return {
    money: new Intl.NumberFormat(locale, { style: "currency", currency: CURRENCY, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }),
    day: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
    stamp: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  };
}

const byLang = { en: formatters(LOCALE), km: formatters("km-KH") };

export const formatMoney = (value: number) => byLang[getLang()].money.format(value);
export const formatDate = (iso: string) => byLang[getLang()].day.format(new Date(iso));
export const formatDateTime = (iso: string) => byLang[getLang()].stamp.format(new Date(iso));

/** Local calendar date as YYYY-MM-DD, for date inputs. */
export function todayIso(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
