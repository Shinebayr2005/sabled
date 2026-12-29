import { useState } from "react";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  Form,
  Input,
  NumberInput,
  Radio,
  RadioGroup,
  Select,
  Textarea,
  message,
} from "sabled";
import type { FormErrors, FormValues } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const Signup = () => {
  const [result, setResult] = useState<FormValues | null>(null);
  return (
    <div className="flex w-full flex-wrap gap-6">
      <Form
        className="w-full max-w-md"
        onSubmit={async (values) => {
          await wait(900);
          setResult(values);
          message.success("Account created");
        }}
      >
        <Input label="Full name" name="name" required autoComplete="name" />
        <Input label="Email" name="email" type="email" required autoComplete="email" />
        <Select
          label="Team size"
          name="size"
          required
          fullWidth
          options={[
            { value: "1", label: "Just me" },
            { value: "2-10", label: "2–10" },
            { value: "11+", label: "11 or more" },
          ]}
        />
        <RadioGroup label="Plan" name="plan" required orientation="horizontal">
          <Radio value="free">Free</Radio>
          <Radio value="pro">Pro</Radio>
        </RadioGroup>
        <Checkbox name="terms" value="yes" label="I accept the terms" required />
        <Button type="submit" color="primary" className="self-start">
          Create account
        </Button>
      </Form>
      <pre className="m-0 min-h-24 min-w-0 flex-[1_1_15rem] whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg bg-sunken p-3 text-xs">
        {result ? JSON.stringify(result, null, 2) : "Submit to see the values"}
      </pre>
    </div>
  );
};

const Booking = () => {
  const validate = (v: FormValues): FormErrors => {
    const errors: FormErrors = {};
    if (Number(v.guests) > 4 && v.room === "single") errors.guests = "A single room fits up to 4";
    if (!v.arrival) errors.arrival = "Pick an arrival date";
    return errors;
  };
  return (
    <Form
      className="w-full max-w-md"
      validate={validate}
      onSubmit={(v) => message.success(`Booked ${v.room} for ${v.guests}`)}
    >
      <DatePicker label="Arrival" name="arrival" minValue={new Date()} />
      <NumberInput label="Guests" name="guests" defaultValue={2} min={1} max={10} />
      <Select
        label="Room"
        name="room"
        defaultValue="single"
        fullWidth
        options={[
          { value: "single", label: "Single" },
          { value: "suite", label: "Suite" },
        ]}
      />
      <CheckboxGroup label="Extras" name="extras" orientation="horizontal">
        <Checkbox value="breakfast" label="Breakfast" />
        <Checkbox value="parking" label="Parking" />
      </CheckboxGroup>
      <Button type="submit" color="primary" className="self-start">
        Book
      </Button>
    </Form>
  );
};

const Server = () => {
  const [errors, setErrors] = useState<FormErrors>();
  return (
    <Form
      className="w-full max-w-md"
      validationErrors={errors}
      onSubmit={async (v) => {
        await wait(700);
        // pretend the server answered
        if (String(v.username).toLowerCase() === "admin")
          setErrors({ username: "That username is taken" });
        else message.success(`Welcome, ${v.username}`);
      }}
    >
      <Input
        label="Username"
        name="username"
        required
        description='Try "admin"'
        pattern="[a-zA-Z0-9_]{3,}"
      />
      <Textarea label="Bio" name="bio" maxLength={160} showCharCount />
      <Button type="submit" color="primary" className="self-start">
        Save profile
      </Button>
    </Form>
  );
};

const FormDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Form"
        code={`<Form
  onSubmit={async (values) => {
    await api.signUp(values); // the submit button shows loading meanwhile
  }}
>
  <Input label="Full name" name="name" required />
  <Input label="Email" name="email" type="email" required />
  <Select label="Team size" name="size" required options={sizes} />
  <RadioGroup label="Plan" name="plan" required>
    <Radio value="free">Free</Radio>
    <Radio value="pro">Pro</Radio>
  </RadioGroup>
  <Checkbox name="terms" value="yes" label="I accept the terms" required />
  <Button type="submit" color="primary">Create account</Button>
</Form>`}
      >
        <Signup />
      </Example>
      <Callout tone="tip" title="Validation without a schema">
        <Tx
          mn={
            <>
              Талбаруудад <code>name</code> болон ердийн дүрмүүд (<code>required</code>,{" "}
              <code>type="email"</code>, <code>pattern</code>, <code>maxLength</code>) өг. Илгээхэд
              Form браузерын шалгалтуудыг ажиллуулж, мессеж бүрийг талбарынх нь доор браузерын
              хэлээр харуулж, эхний алдаанд focus хийнэ. Талбарыг засмагц мессеж нь арилна.
            </>
          }
        >
          Give fields a <code>name</code> and the usual rules (<code>required</code>,{" "}
          <code>type="email"</code>, <code>pattern</code>, <code>maxLength</code>). On submit, Form
          runs the browser's checks, shows each message under its field in the browser's language,
          and focuses the first problem. A field's message clears as soon as it's edited.
        </Tx>
      </Callout>
    </Section>

    <Section title="Your own rules">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>validate</code> нь бэлэн шалгалтууд давсны дараа утгуудыг авч, талбарын нэрээр
              мессеж буцаана (async байж болно). Утгууд нь нэрээр түлхүүрлэсэн энгийн string;
              checkbox бүлэг гэх мэт хэд хэдэн утга илгээдэг талбар массив өгнө.
            </>
          }
        >
          <code>validate</code> gets the values once the built-in checks pass and returns messages
          by field name (it may be async). Values are plain strings, keyed by name; fields that
          submit several values, like a checkbox group, give an array.
        </Tx>
      </p>
      <Example
        code={`<Form
  validate={(v) => {
    const errors: FormErrors = {};
    if (Number(v.guests) > 4 && v.room === "single") errors.guests = "A single room fits up to 4";
    if (!v.arrival) errors.arrival = "Pick an arrival date";
    return errors;
  }}
  onSubmit={book}
>
  <DatePicker label="Arrival" name="arrival" />
  <NumberInput label="Guests" name="guests" defaultValue={2} />
  <Select label="Room" name="room" options={rooms} />
  <CheckboxGroup label="Extras" name="extras">…</CheckboxGroup>
  <Button type="submit">Book</Button>
</Form>`}
      >
        <Booking />
      </Example>
    </Section>

    <Section title="Server errors">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Серверийн хариуг <code>validationErrors</code>-д хийнэ. Мессеж бүр тухайн талбар
              засагдах хүртэл доор нь харагдана; шинэ объект бүгдийг дахин харуулна. State хэрэггүй
              бол <code>onSubmit</code>-аас <code>{'{ errors: { username: "…" } }'}</code> буцаахад
              мөн адил ажиллана.
            </>
          }
        >
          Put the server's answer in <code>validationErrors</code>. Each message shows under its
          field until that field is edited; a new object shows them all again. Without state of your
          own, return <code>{'{ errors: { username: "…" } }'}</code> from <code>onSubmit</code> for
          the same result.
        </Tx>
      </p>
      <Example
        code={`const [errors, setErrors] = useState<FormErrors>();

<Form
  validationErrors={errors}
  onSubmit={async (values) => {
    const res = await api.saveProfile(values);
    if (!res.ok) setErrors(res.errors); // { username: "That username is taken" }
  }}
>
  <Input label="Username" name="username" required pattern="[a-zA-Z0-9_]{3,}" />
  <Textarea label="Bio" name="bio" maxLength={160} showCharCount />
  <Button type="submit" color="primary">Save profile</Button>
</Form>`}
      >
        <Server />
      </Example>
    </Section>

    <Section title="Custom fields">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>name</code> авдаг sabled-ийн талбар бүр мессежээ хүрээлж буй Form-оос уншина.
              Өөрийн талбарууд <code>{"{ error, clear }"}</code> буцаадаг{" "}
              <code>useFormField(name)</code>-ээр мөн адил хийж болно;{" "}
              <code>useFormSubmitting()</code> async илгээлт явагдаж байгааг хэлнэ.
            </>
          }
        >
          Every sabled field that takes a <code>name</code> reads its message from the surrounding
          Form. Your own fields can do the same with <code>useFormField(name)</code>, which returns{" "}
          <code>{"{ error, clear }"}</code>; <code>useFormSubmitting()</code> tells you when an
          async submit is running.
        </Tx>
      </p>
    </Section>

    <Section title="API Reference">
      <PropTable of="Form" />
    </Section>
  </div>
);

export default FormDocs;
