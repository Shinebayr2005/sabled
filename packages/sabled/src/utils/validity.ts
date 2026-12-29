import { isMongolian } from "./isMongolian";
import { pageLocale, t } from "./locale"; /**
 * Built-in validation, said the sabled way: a clear message under the field
 * instead of the browser's bubble, and a short shake on the field's box.
 */

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const DATE_TYPES = /^(date|time|datetime-local|month|week)$/;

/** A custom field's invisible stand-in input (see FormValue). */
const isStandIn = (el: Element) => el.getAttribute("aria-hidden") === "true";

/** The nearest wrapper that holds a label for this control (a few levels up). */
function fieldRoot(el: Element) {
  let node = el.parentElement;
  for (let i = 0; node && i < 4 && node.tagName !== "FORM"; i++, node = node.parentElement)
    if (node.querySelector(":scope > label, :scope > legend, :scope > span[id]")) return node;
  return null;
}

/** The field's name for people: its aria-label, label, or group legend. */
function labelOf(el: Element) {
  const control = el as HTMLInputElement;
  const root = isStandIn(el) ? fieldRoot(el) : null;
  const byId = (ids: string | null) =>
    ids
      ?.split(/\s+/)
      .map((id) => el.ownerDocument.getElementById(id)?.textContent ?? "")
      .join(" ");
  const raw =
    el.getAttribute("aria-label") ||
    control.labels?.[0]?.textContent ||
    byId(el.getAttribute("aria-labelledby")) ||
    root?.querySelector(":scope > label, :scope > legend, :scope > span[id]")?.textContent ||
    el.closest("fieldset")?.querySelector("legend")?.textContent ||
    "";
  // required stars are part of the label text in some fields
  return raw.replace(/\*/g, "").replace(/\s+/g, " ").trim();
}

/** "Email" → "email", but "URL" stays "URL". */
const lowerFirst = (s: string) => (/^.[a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** "mn", "en" or null (any other language: the browser's own message, already localized). */
function languageOf(el: Element) {
  const page = pageLocale();
  if (isMongolian(page)) return "mn";
  // another language: its own words if it brings them, else the browser's message
  if (page)
    return /^en/i.test(page) || t("Fill in this field") !== "Fill in this field" ? "en" : null;
  const lang = (
    el.closest("[lang]")?.getAttribute("lang") ||
    (typeof navigator === "undefined" ? "" : navigator.language) ||
    "en"
  ).toLowerCase();
  return lang.startsWith("mn") ? "mn" : lang.startsWith("en") ? "en" : null;
}

/** Two valid neighbours of a value that missed its `step`, e.g. 10 and 15. */
function nearestSteps(el: HTMLInputElement) {
  const step = Number(el.step);
  const value = Number(el.value);
  if (!(step > 0) || Number.isNaN(value)) return null;
  const base = el.min !== "" && !Number.isNaN(Number(el.min)) ? Number(el.min) : 0;
  const decimals = (el.step.split(".")[1] ?? "").length;
  const lower = base + Math.floor((value - base) / step) * step;
  const fmt = (n: number) => String(Number(n.toFixed(decimals)));
  return [fmt(lower), fmt(lower + step)] as const;
}

/**
 * Why a field is invalid, in words that help fix it. Reads the field's
 * `ValidityState`, label and attributes. A message set with
 * `setCustomValidity` is used as is.
 */
export function validityMessage(el: Element): string {
  const control = el as Control;
  const v = control.validity;
  const lang = languageOf(el);
  if (!v || v.valid) return "";
  if (v.customError || !lang) return control.validationMessage;

  const mn = lang === "mn";
  const label = labelOf(el);
  const type = (control as HTMLInputElement).type ?? "";
  const value = control.value ?? "";
  const length = [...value].length;
  const input = control as HTMLInputElement;

  if (v.valueMissing) {
    if (type === "checkbox")
      return label
        ? mn
          ? `“${label}” сонголтыг чагтална уу`
          : t("Check “{1}” to continue", label)
        : mn
          ? "Энэ сонголтыг чагтална уу"
          : t("Check this box to continue");
    if (type === "file") return mn ? "Файл сонгоно уу" : t("Choose a file");
    // a custom picker (select, date, time…) is chosen from, not typed into
    const root = isStandIn(el) ? fieldRoot(el) : null;
    const choose =
      type === "radio" ||
      control.tagName === "SELECT" ||
      !!root?.querySelector('[aria-haspopup]:not([aria-haspopup="false"])');
    if (!label)
      return choose
        ? mn
          ? "Нэгийг сонгоно уу"
          : t("Choose an option")
        : mn
          ? "Энэ талбарыг бөглөнө үү"
          : t("Fill in this field");
    if (mn) return `${label} ${choose ? "сонгоно" : "оруулна"} уу`;
    return t(choose ? "Choose {1}" : "Enter {1}", lowerFirst(label));
  }
  if (v.typeMismatch) {
    if (type === "email") {
      const example = mn ? "жишээ: name@example.com" : "e.g. name@example.com";
      if (!value.includes("@"))
        return mn ? `“@” тэмдэг дутуу байна (${example})` : t("Add an “@” ({1})", example);
      return mn
        ? `Зөв и-мэйл хаяг оруулна уу (${example})`
        : t("Enter a valid email address ({1})", example);
    }
    if (type === "url")
      return mn
        ? "Зөв холбоос оруулна уу (жишээ: https://example.com)"
        : t("Enter a valid URL (e.g. https://example.com)");
  }
  if (v.badInput) {
    if (type === "number") return mn ? "Тоо оруулна уу" : t("Enter a number");
    if (DATE_TYPES.test(type)) return mn ? "Огноог бүрэн оруулна уу" : t("Enter a complete date");
  }
  if (v.tooShort)
    return mn
      ? `Дор хаяж ${input.minLength} тэмдэгт байх ёстой (одоо ${length})`
      : t("Use at least {1} characters (now {2})", input.minLength, length);
  if (v.tooLong)
    return mn
      ? `Хамгийн ихдээ ${input.maxLength} тэмдэгт байна (одоо ${length})`
      : t("Use at most {1} characters (now {2})", input.maxLength, length);
  if (v.rangeUnderflow)
    return DATE_TYPES.test(type)
      ? mn
        ? `Хамгийн эрт нь ${input.min}`
        : t("Choose {1} or later", input.min)
      : mn
        ? `Хамгийн багадаа ${input.min} байна`
        : t("Must be {1} or more", input.min);
  if (v.rangeOverflow)
    return DATE_TYPES.test(type)
      ? mn
        ? `Хамгийн хожуу нь ${input.max}`
        : t("Choose {1} or earlier", input.max)
      : mn
        ? `Хамгийн ихдээ ${input.max} байна`
        : t("Must be {1} or less", input.max);
  if (v.stepMismatch) {
    const near = DATE_TYPES.test(type) ? null : nearestSteps(input);
    if (near)
      return mn
        ? `Зөв утга оруулна уу, жишээ нь ${near[0]} эсвэл ${near[1]}`
        : t("Enter a valid value, such as {1} or {2}", near[0], near[1]);
    return mn ? "Зөв утга оруулна уу" : t("Enter a valid value");
  }
  if (v.patternMismatch) {
    // `title` describes the pattern, as in plain HTML
    const hint = el.getAttribute("title");
    if (hint) return mn ? `Шаардлагатай хэлбэр: ${hint}` : t("Use the format: {1}", hint);
    return mn ? "Хэлбэр нь таарахгүй байна" : t("Use the requested format");
  }
  return control.validationMessage;
}

/** What shakes for an invalid control: its box (a native control's wrapper), or itself. */
export function shakeTargetOf(el: Element): HTMLElement {
  const parent = el.parentElement;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) &&
    parent &&
    !/^(FORM|FIELDSET)$/.test(parent.tagName)
    ? parent
    : (el as HTMLElement);
}

const timers = new WeakMap<Element, ReturnType<typeof setTimeout>>();

/**
 * Play the short shake (styles/motion.css) on an element, from the start even
 * if it is still shaking. A data attribute, so re-renders that rewrite
 * `className` don't cut it short. Reduced motion keeps the field still.
 */
export function shake(el: HTMLElement) {
  clearTimeout(timers.get(el));
  el.removeAttribute("data-shake");
  void el.offsetWidth; // restart the animation
  el.setAttribute("data-shake", "");
  const done = (e?: AnimationEvent) => {
    if (e && e.target !== el) return; // a child's animation
    el.removeAttribute("data-shake");
    el.removeEventListener("animationend", done);
  };
  el.addEventListener("animationend", done);
  // no animation runs with reduced motion: drop the mark anyway
  timers.set(
    el,
    setTimeout(() => done(), 600),
  );
}

/** Shake every invalid field inside `root` (each box once) and focus the first. */
export function revealInvalid(root: ParentNode) {
  const found = Array.from(
    root.querySelectorAll<HTMLElement>('[aria-invalid="true"], [data-invalid]'),
  );
  const targets = found.map(shakeTargetOf);
  targets.forEach((t, i) => {
    if (!targets.some((o, j) => j !== i && o !== t && o.contains(t)) && targets.indexOf(t) === i)
      shake(t);
  });
  const el = found[0];
  if (!el) return;
  // a group (radio, checkbox) isn't focusable itself: focus its first control
  const control = "input,select,textarea,button,[tabindex]";
  const target = el.matches(control) ? el : el.querySelector<HTMLElement>(control);
  pointing = true;
  target?.focus();
  pointing = false;
}

let pointing = false;
/** True while a form focuses its first invalid field: a list that opened now would cover the message. */
export const pointedAtByForm = () => pointing;
