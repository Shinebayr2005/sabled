import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Input } from "sabled";

type Account = { email: string; name: string };
async function demo({ email }: Account) {
  if (email === "taken@example.com") throw Error("Conflict");
}
export default function Wizard({
  mn = false,
  save = demo,
}: {
  mn?: boolean;
  save?: (data: Account) => Promise<void>;
}) {
  const [step, setStep] = useState(0);
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { isSubmitting, errors },
  } = useForm<Account>({ defaultValues: { email: "", name: "" } });
  const field = step === 0 ? "email" : "name";
  if (step === 2) return <p role="status">{mn ? "Хадгаллаа" : "Saved"}</p>;
  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={handleSubmit(async (data) => {
        const result = (step === 0 ? z.email() : z.string().trim().min(1)).safeParse(data[field]);
        if (!result.success) {
          setError(field, { message: mn ? "Утгаа шалгана уу" : "Check this field" });
          return;
        }
        if (step === 0) {
          setStep(1);
          return;
        }
        try {
          await save({ ...data, name: result.data });
          setStep(2);
        } catch {
          setError("root.server", {
            message: mn
              ? "Хадгалж чадсангүй. Имэйлээ шалгана уу"
              : "Save failed. Check your email.",
          });
        }
      })}
    >
      <Controller
        key={field}
        name={field}
        control={control}
        render={({ field: { onChange, value, name, onBlur } }) => (
          <Input
            label={step === 0 ? "1/2 Email" : mn ? "2/2 Нэр" : "2/2 Name"}
            description={step === 0 ? "Demo error → taken@example.com" : undefined}
            name={name}
            onBlur={onBlur}
            value={value}
            onValueChange={onChange}
            invalid={!!errors[field]}
            errorMessage={errors[field]?.message}
          />
        )}
      />
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      {step === 1 && (
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => {
            clearErrors();
            setStep(0);
          }}
        >
          {mn ? "Буцах" : "Back"}
        </Button>
      )}
      <Button type="submit" color="primary" disabled={isSubmitting}>
        {step === 0 ? (mn ? "Дараах" : "Next") : mn ? "Хадгалах" : "Save"}
      </Button>
    </form>
  );
}
