import { useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Checkbox, DatePicker, Input, NumberInput, Select, Switch } from "sabled";

// One schema validates every field. zodResolver hands its messages to
// react-hook-form, and each Controller passes them to the Sabled field.
const schema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters"),
  role: z.enum(["admin", "editor", "viewer"], { error: "Choose a role" }),
  seats: z.number({ error: "Enter a number" }).int().min(1, "At least 1").max(50, "At most 50"),
  start: z.date({ error: "Pick a start date" }),
  terms: z.literal(true, { error: "Accept the terms to continue" }),
  digest: z.boolean(),
});
type Invite = z.infer<typeof schema>;
// the form holds empty values before the user picks one
type Draft = Omit<Invite, "role" | "seats" | "start" | "terms"> & {
  role: Invite["role"] | "";
  seats: number | null;
  start: Date | null;
  terms: boolean;
};

const roles = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

export default function HookFormZod({
  send = async () => new Promise<void>((resolve) => setTimeout(resolve, 300)),
}: {
  send?: (invite: Invite) => Promise<void>;
}) {
  const [sent, setSent] = useState<Invite | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<Draft, unknown, Invite>({
    // the schema turns the empty starting values into errors, so the form's
    // values (Draft) are wider than what a valid submit carries (Invite)
    resolver: zodResolver(schema) as Resolver<Draft, unknown, Invite>,
    defaultValues: { name: "", role: "", seats: 5, start: null, terms: false, digest: true },
  });

  if (sent)
    return (
      <div className="grid gap-3">
        <p role="status">
          Invited {sent.name} as {sent.role} with {sent.seats} seats from{" "}
          {sent.start.toLocaleDateString("en-CA")}
        </p>
        <Button
          onClick={() => {
            reset();
            setSent(null);
          }}
        >
          Invite another
        </Button>
      </div>
    );

  return (
    <form
      noValidate
      aria-label="Invite"
      className="grid max-w-md gap-4"
      onSubmit={handleSubmit(async (invite) => {
        await send(invite);
        setSent(invite);
      })}
    >
      <Controller
        name="name"
        control={control}
        render={({ field, fieldState }) => (
          <Input
            label="Name"
            name={field.name}
            ref={field.ref}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="role"
        control={control}
        render={({ field, fieldState }) => (
          <Select
            label="Role"
            placeholder="Choose"
            options={roles}
            value={field.value}
            onValueChange={field.onChange}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="seats"
        control={control}
        render={({ field, fieldState }) => (
          <NumberInput
            label="Seats"
            min={1}
            max={50}
            value={field.value}
            onValueChange={field.onChange}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="start"
        control={control}
        render={({ field, fieldState }) => (
          <DatePicker
            label="Start date"
            value={field.value}
            onValueChange={field.onChange}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="digest"
        control={control}
        render={({ field }) => (
          <Switch checked={field.value} onValueChange={field.onChange}>
            Weekly digest
          </Switch>
        )}
      />
      <Controller
        name="terms"
        control={control}
        render={({ field, fieldState }) => (
          <Checkbox
            checked={field.value}
            onValueChange={field.onChange}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          >
            I accept the terms
          </Checkbox>
        )}
      />
      <Button type="submit" color="primary" loading={isSubmitting}>
        Send invite
      </Button>
    </form>
  );
}
