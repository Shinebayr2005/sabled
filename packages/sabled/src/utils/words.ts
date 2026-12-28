import { isMongolian } from "./isMongolian";
import { pageLocale, t, type LocaleWord } from "./locale";

/** Mongolian for the words of date components: `locale="mn"` is enough for them. */
export const dateWords = {
  "Previous month": "Өмнөх сар",
  "Next month": "Дараагийн сар",
  "Previous year": "Өмнөх жил",
  "Next year": "Дараагийн жил",
  "Previous years": "Өмнөх жилүүд",
  "Next years": "Дараагийн жилүүд",
  "Previous day": "Өмнөх өдөр",
  "Next day": "Дараагийн өдөр",
  "choose month and year": "сар, жил сонгох",
  "choose year": "жил сонгох",
  "Back to days": "Өдрүүд рүү буцах",
  Today: "Өнөөдөр",
  Months: "Сарууд",
  Years: "Жилүүд",
  "Select a date": "Огноо сонгох",
  "Choose date": "Огноо сонгох",
  "Clear date": "Огноог арилгах",
  Clear: "Арилгах",
  "Pick a month": "Сар сонгох",
  "Pick a year": "Жил сонгох",
  "Choose month": "Сар сонгох",
  "Choose year": "Жил сонгох",
  "Choose dates": "Хугацаа сонгох",
  Presets: "Бэлэн хугацаа",
  "Start date – End date": "Эхлэх – Дуусах огноо",
  "Pick the start date": "Эхлэх огноог сонгоно уу",
  "Now pick the end date": "Одоо дуусах огноог сонгоно уу",
  "Pick date and time": "Огноо, цаг сонгох",
  "Choose date and time": "Огноо, цаг сонгох",
  Hours: "Цаг",
  Minutes: "Минут",
  Seconds: "Секунд",
  AM: "ү.ө.",
  PM: "ү.х.",
  "AM/PM": "Үдээс өмнө, хойш",
  event: "үйл явдал",
  events: "үйл явдал",
  "+{1} more": "Өөр {1}",
  "No events": "Үйл явдал алга",
  "Enter a date like": "Огноог ингэж бичнэ үү:",
  "This date can't be picked": "Энэ огноог сонгох боломжгүй",
};

/** A date component's own words: in the page's language, or in Mongolian when its `locale` is. */
export const say = (locale: string | undefined, text: string, value: string | number = "") =>
  locale === pageLocale()
    ? t(text as LocaleWord, value)
    : ((isMongolian(locale) && dateWords[text as keyof typeof dateWords]) || text).replace(
        "{1}",
        `${value}`,
      );
