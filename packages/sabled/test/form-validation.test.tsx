import React from "react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { resolve } from "node:path";
import { Form, Input, Textarea } from "../src";
import { NativeSelect } from "../src/components/native-select";
import { validityMessage } from "../src/utils/validity";

const submit = (form: HTMLFormElement) => act(async () => void fireEvent.submit(form));

let uid = 0;

/** An input with the given attributes, value and (optionally) a faked ValidityState. */
function field(
  attrs: Record<string, string>,
  value = "",
  validity?: Partial<ValidityState>,
  lang = "en",
) {
  const wrap = document.createElement("div");
  wrap.lang = lang;
  const label = document.createElement("label");
  label.textContent = attrs.label ?? "Email";
  const input = document.createElement("input");
  for (const [k, v] of Object.entries(attrs)) if (k !== "label") input.setAttribute(k, v);
  input.id = "f" + ++uid;
  label.htmlFor = input.id;
  wrap.append(label, input);
  document.body.append(wrap);
  input.value = value;
  if (validity)
    Object.defineProperty(input, "validity", {
      value: { valid: false, ...validity },
    });
  return input;
}

describe("validityMessage: one clear sentence per reason", () => {
  it("valueMissing names the field (en / mn)", () => {
    expect(validityMessage(field({ required: "" }))).toBe("Enter email");
    expect(validityMessage(field({ required: "", label: "И-мэйл" }, "", undefined, "mn"))).toBe(
      "И-мэйл оруулна уу",
    );
    expect(validityMessage(field({ required: "", label: "URL" }))).toBe("Enter URL");
  });

  it("typeMismatch: email and url, with an example", () => {
    expect(validityMessage(field({ type: "email" }, "ada"))).toBe(
      "Add an “@” (e.g. name@example.com)",
    );
    expect(validityMessage(field({ type: "email" }, "ada@"))).toBe(
      "Enter a valid email address (e.g. name@example.com)",
    );
    expect(validityMessage(field({ type: "email" }, "ada@", undefined, "mn"))).toBe(
      "Зөв и-мэйл хаяг оруулна уу (жишээ: name@example.com)",
    );
    expect(validityMessage(field({ type: "url" }, "nope"))).toBe(
      "Enter a valid URL (e.g. https://example.com)",
    );
  });

  it("tooShort / tooLong count what is there now", () => {
    const short = field({ minlength: "8", type: "password" }, "abcde", { tooShort: true });
    expect(validityMessage(short)).toBe("Use at least 8 characters (now 5)");
    const mn = field({ minlength: "8" }, "abcde", { tooShort: true }, "mn");
    expect(validityMessage(mn)).toBe("Дор хаяж 8 тэмдэгт байх ёстой (одоо 5)");
    const long = field({ maxlength: "3" }, "abcd", { tooLong: true });
    expect(validityMessage(long)).toBe("Use at most 3 characters (now 4)");
  });

  it("range and step for numbers and dates", () => {
    expect(validityMessage(field({ type: "number", min: "1" }, "0"))).toBe("Must be 1 or more");
    expect(validityMessage(field({ type: "number", max: "9" }, "12"))).toBe("Must be 9 or less");
    expect(validityMessage(field({ type: "number", max: "9" }, "12", undefined, "mn"))).toBe(
      "Хамгийн ихдээ 9 байна",
    );
    expect(validityMessage(field({ type: "number", step: "5" }, "12"))).toBe(
      "Enter a valid value, such as 10 or 15",
    );
    expect(validityMessage(field({ type: "number", step: "0.5", min: "0" }, "1.2"))).toBe(
      "Enter a valid value, such as 1 or 1.5",
    );
    const date = field({ type: "date", min: "2026-01-01" }, "2025-05-05", {
      rangeUnderflow: true,
    });
    expect(validityMessage(date)).toBe("Choose 2026-01-01 or later");
  });

  it("patternMismatch uses the title, badInput asks for a number", () => {
    expect(validityMessage(field({ pattern: "[0-9]{4}", title: "4 digits" }, "12"))).toBe(
      "Use the format: 4 digits",
    );
    expect(validityMessage(field({ pattern: "[0-9]{4}" }, "12"))).toBe("Use the requested format");
    expect(validityMessage(field({ type: "number" }, "", { badInput: true }))).toBe(
      "Enter a number",
    );
  });

  it("a custom validity message and other languages are the browser's own", () => {
    const custom = field({});
    custom.setCustomValidity("Taken, pick another");
    expect(validityMessage(custom)).toBe("Taken, pick another");
    const de = field({ required: "" }, "", undefined, "de");
    expect(validityMessage(de)).toBe(de.validationMessage);
  });
});

describe("validityMessage: the rarer reasons and fields", () => {
  const missing = { valueMissing: true };
  /** A control of any tag in a lang wrapper, with a faked ValidityState. */
  function control(html: string, validity: Partial<ValidityState>, lang = "en") {
    const wrap = document.createElement("div");
    wrap.lang = lang;
    wrap.innerHTML = html;
    document.body.append(wrap);
    const el = wrap.querySelector("input, select, textarea") as HTMLInputElement;
    Object.defineProperty(el, "validity", { value: { valid: false, ...validity } });
    return el;
  }

  it("valid or unknown fields say nothing", () => {
    expect(validityMessage(field({}))).toBe("");
    expect(validityMessage(document.createElement("div"))).toBe("");
  });

  it("checkboxes, files and pickers ask to check or choose", () => {
    expect(validityMessage(control('<input type="checkbox" aria-label="Terms">', missing))).toBe(
      "Check “Terms” to continue",
    );
    expect(
      validityMessage(control('<input type="checkbox" aria-label="Terms">', missing, "mn")),
    ).toBe("“Terms” сонголтыг чагтална уу");
    expect(validityMessage(control('<input type="checkbox">', missing))).toBe(
      "Check this box to continue",
    );
    expect(validityMessage(control('<input type="checkbox">', missing, "mn"))).toBe(
      "Энэ сонголтыг чагтална уу",
    );
    expect(validityMessage(control('<input type="file">', missing))).toBe("Choose a file");
    expect(validityMessage(control('<input type="file">', missing, "mn"))).toBe("Файл сонгоно уу");
    expect(validityMessage(control('<select aria-label="Country"></select>', missing))).toBe(
      "Choose country",
    );
    expect(validityMessage(control('<select aria-label="Улс"></select>', missing, "mn"))).toBe(
      "Улс сонгоно уу",
    );
    expect(validityMessage(control('<input type="radio">', missing))).toBe("Choose an option");
    expect(validityMessage(control('<input type="radio">', missing, "mn"))).toBe(
      "Нэгийг сонгоно уу",
    );
    expect(validityMessage(control("<input>", missing))).toBe("Fill in this field");
    expect(validityMessage(control("<input>", missing, "mn"))).toBe("Энэ талбарыг бөглөнө үү");
  });

  it("a custom field's stand-in takes its label and picker from the field", () => {
    const el = control(
      '<div><span id="l">Start date</span><button aria-haspopup="dialog"></button>' +
        '<input aria-hidden="true"></div>',
      missing,
    );
    expect(validityMessage(el)).toBe("Choose start date");
  });

  it("labels come from aria-labelledby or the fieldset legend", () => {
    expect(
      validityMessage(control('<span id="n">Nickname</span><input aria-labelledby="n">', missing)),
    ).toBe("Enter nickname");
    expect(
      validityMessage(control("<fieldset><legend>Plan *</legend><input></fieldset>", missing)),
    ).toBe("Enter plan");
  });

  it("dates, mn wording and bad input", () => {
    expect(validityMessage(control('<input type="url">', { typeMismatch: true }, "mn"))).toBe(
      "Зөв холбоос оруулна уу (жишээ: https://example.com)",
    );
    expect(validityMessage(control('<input type="number">', { badInput: true }, "mn"))).toBe(
      "Тоо оруулна уу",
    );
    expect(validityMessage(control('<input type="date">', { badInput: true }))).toBe(
      "Enter a complete date",
    );
    expect(validityMessage(control('<input type="date">', { badInput: true }, "mn"))).toBe(
      "Огноог бүрэн оруулна уу",
    );
    expect(
      validityMessage(
        control('<input type="date" min="2026-01-01">', { rangeUnderflow: true }, "mn"),
      ),
    ).toBe("Хамгийн эрт нь 2026-01-01");
    expect(
      validityMessage(control('<input type="number" min="1">', { rangeUnderflow: true }, "mn")),
    ).toBe("Хамгийн багадаа 1 байна");
    expect(
      validityMessage(control('<input type="date" max="2026-12-31">', { rangeOverflow: true })),
    ).toBe("Choose 2026-12-31 or earlier");
    expect(
      validityMessage(
        control('<input type="date" max="2026-12-31">', { rangeOverflow: true }, "mn"),
      ),
    ).toBe("Хамгийн хожуу нь 2026-12-31");
    expect(
      validityMessage(control('<input maxlength="2" value="abc">', { tooLong: true }, "mn")),
    ).toBe("Хамгийн ихдээ 2 тэмдэгт байна (одоо 3)");
  });

  it("step and pattern without a usable hint", () => {
    expect(validityMessage(control('<input type="date" step="7">', { stepMismatch: true }))).toBe(
      "Enter a valid value",
    );
    expect(
      validityMessage(
        control('<input type="number" step="5" value="7">', { stepMismatch: true }, "mn"),
      ),
    ).toBe("Зөв утга оруулна уу, жишээ нь 5 эсвэл 10");
    expect(
      validityMessage(
        control('<input type="number" step="any" value="7">', { stepMismatch: true }, "mn"),
      ),
    ).toBe("Зөв утга оруулна уу");
    expect(
      validityMessage(control('<input title="4 digits">', { patternMismatch: true }, "mn")),
    ).toBe("Шаардлагатай хэлбэр: 4 digits");
    expect(validityMessage(control("<input>", { patternMismatch: true }, "mn"))).toBe(
      "Хэлбэр нь таарахгүй байна",
    );
    const other = control("<input>", {});
    expect(validityMessage(other)).toBe(other.validationMessage);
  });
});

describe("Form: messages, shake and focus instead of the browser bubble", () => {
  const renderSignIn = (props: Partial<React.ComponentProps<typeof Input>> = {}) =>
    render(
      <Form onSubmit={vi.fn()}>
        <Input name="email" label="Email" type="email" required {...props} />
        <Input name="password" label="Password" type="password" required minLength={8} />
        <Textarea name="note" label="Note" required />
        <NativeSelect
          name="team"
          label="Team"
          placeholder="Pick one"
          defaultValue=""
          required
          options={[{ value: "a", label: "A" }]}
        />
      </Form>,
    );

  it("shows a message per field, shakes every invalid box and focuses the first", async () => {
    const { container } = renderSignIn();
    const form = container.querySelector("form")!;
    expect(form.noValidate).toBe(true);
    await submit(form);
    expect(screen.getByText("Enter email")).toBeInTheDocument();
    expect(screen.getByText("Enter password")).toBeInTheDocument();
    expect(screen.getByText("Enter note")).toBeInTheDocument();
    expect(screen.getByText("Choose team")).toBeInTheDocument();
    const email = screen.getByLabelText("Email");
    await waitFor(() => expect(email).toHaveFocus());
    expect(email.parentElement).toHaveAttribute("data-shake");
    expect(screen.getByLabelText("Password").parentElement).toHaveAttribute("data-shake");
    expect(container.querySelectorAll("[data-shake]").length).toBe(4);

    // the mark goes when the animation ends, and comes back on the next submit
    fireEvent.animationEnd(email.parentElement!);
    expect(email.parentElement).not.toHaveAttribute("data-shake");
    await submit(form);
    await waitFor(() => expect(email.parentElement).toHaveAttribute("data-shake"));
  });

  it("clears a field's message as soon as it is edited", async () => {
    const { container } = renderSignIn();
    await submit(container.querySelector("form")!);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a" } });
    expect(screen.queryByText("Enter email")).toBeNull();
    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Enter password")).toBeInTheDocument();
  });

  it("the field's own errorMessage replaces the built-in one", async () => {
    const { container } = renderSignIn({ errorMessage: "We need your work email" });
    await submit(container.querySelector("form")!);
    expect(screen.getByText("We need your work email")).toBeInTheDocument();
    expect(screen.queryByText("Enter email")).toBeNull();
  });

  it("messages follow the page language", async () => {
    const { container } = render(
      <div lang="mn">
        <Form>
          <Input name="email" label="И-мэйл" type="email" required />
        </Form>
      </div>,
    );
    await submit(container.querySelector("form")!);
    expect(screen.getByText("И-мэйл оруулна уу")).toBeInTheDocument();
  });

  it("validate() and server errors still win over built-in wording", async () => {
    const { container, rerender } = render(
      <Form validationErrors={{}}>
        <Input name="email" label="Email" required errorMessage="Own" />
      </Form>,
    );
    await submit(container.querySelector("form")!);
    expect(screen.getByText("Own")).toBeInTheDocument();
    rerender(
      <Form validationErrors={{ email: "Already registered" }}>
        <Input name="email" label="Email" required errorMessage="Own" />
      </Form>,
    );
    expect(screen.getByText("Already registered")).toBeInTheDocument();
  });
});

describe("plain <form>: sabled fields replace the bubble too", () => {
  it("cancels the native bubble, shows the message, shakes and focuses", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Input name="email" label="Email" type="email" required />
        <Input name="password" label="Password" type="password" required />
        <button type="submit">Sign in</button>
      </form>,
    );
    const email = screen.getByLabelText("Email");
    // nothing shows while typing before a submit
    fireEvent.change(email, { target: { value: "ada" } });
    expect(email).not.toHaveAttribute("aria-invalid", "true");

    let shown = true;
    act(() => {
      shown = fireEvent.invalid(email); // false: default (the bubble) prevented
      fireEvent.invalid(screen.getByLabelText("Password"));
    });
    expect(shown).toBe(false);
    expect(screen.getByText("Add an “@” (e.g. name@example.com)")).toBeInTheDocument();
    expect(screen.getByText("Enter password")).toBeInTheDocument();
    await waitFor(() => expect(email).toHaveFocus());
    expect(email.parentElement).toHaveAttribute("data-shake");

    fireEvent.change(email, { target: { value: "ada@example.com" } });
    expect(screen.queryByText(/Add an/)).toBeNull();
  });

  it("form.requestSubmit with invalid fields never reaches onSubmit", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { container } = render(
      <form onSubmit={onSubmit}>
        <Input name="email" label="Email" required />
      </form>,
    );
    act(() => container.querySelector("form")!.requestSubmit());
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Enter email")).toBeInTheDocument();
  });
});

describe("shake respects reduced motion", () => {
  it("only animates inside prefers-reduced-motion: no-preference, with translate", () => {
    const css = readFileSync(resolve(__dirname, "../src/styles/shake.css"), "utf8");
    const gate = "@media (prefers-reduced-motion: no-preference) {\n  [data-shake]";
    expect(css).toContain(gate);
    expect(css.match(/\[data-shake\]/g)).toHaveLength(1);
    expect(css.slice(css.lastIndexOf("@keyframes sb-shake"))).not.toMatch(
      /transform:|left:|margin/,
    );
  });
});
