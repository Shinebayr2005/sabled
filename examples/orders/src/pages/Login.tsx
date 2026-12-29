import { useState } from "react";
import { Button, Card, Checkbox, Form, Input, message, type FormErrors } from "sabled";
import { api } from "../api";

export default function Login({ onDone }: { onDone: (email: string) => void }) {
  const [errors, setErrors] = useState<FormErrors>();
  const [busy, setBusy] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <Card className="w-full max-w-sm" size="lg" variant="outlined">
        <h1 className="mb-1 text-xl font-semibold tracking-tight">Захиалгын бүртгэл</h1>
        <p className="mb-5 text-sm text-zinc-600 dark:text-zinc-400">
          Туршилтын нууц үг: <b>sabled</b>
        </p>
        <Form
          className="flex flex-col gap-4"
          validationErrors={errors}
          onSubmit={async (values) => {
            setBusy(true);
            try {
              const result = await api.login(String(values.email), String(values.password));
              if ("password" in result) setErrors({ password: result.password });
              else onDone(String(values.email));
            } catch (error) {
              message.error((error as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Input name="email" type="email" label="И-мэйл" autoComplete="email" required fullWidth />
          <Input
            name="password"
            type="password"
            label="Нууц үг"
            autoComplete="current-password"
            required
            fullWidth
          />
          <Checkbox name="remember" defaultChecked>
            Намайг сана
          </Checkbox>
          <Button type="submit" color="primary" loading={busy} fullWidth>
            Нэвтрэх
          </Button>
        </Form>
      </Card>
    </main>
  );
}
