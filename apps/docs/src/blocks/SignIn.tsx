import { useState } from "react";
import { Button, Input, message } from "sabled";

export default function SignIn({
  authenticate,
  mn = false,
}: {
  authenticate?: (email: string, password: string) => Promise<void>;
  mn?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return (
    <form
      style={{ display: "grid", gap: 16, maxWidth: 360, margin: "auto" }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        setBusy(true);
        setError(false);
        try {
          if (authenticate)
            await authenticate(String(data.get("email")), String(data.get("password")));
          form.reset();
          message.success(
            authenticate
              ? mn
                ? "Нэвтэрлээ"
                : "Signed in"
              : mn
                ? "Жишээ дууслаа. Мэдээлэл илгээгээгүй."
                : "Demo complete. No data sent.",
          );
        } catch {
          setError(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      {!authenticate && (
        <small>{mn ? "Туршилтын мэдээлэл оруулна уу." : "Use sample credentials only."}</small>
      )}
      <Input
        name="email"
        label={mn ? "И-мэйл" : "Email"}
        type="email"
        autoComplete={authenticate ? "username" : "off"}
        required
      />
      <Input
        name="password"
        label={mn ? "Нууц үг" : "Password"}
        type="password"
        autoComplete={authenticate ? "current-password" : "off"}
        required
      />
      {error && <p role="alert">{mn ? "Нэвтэрч чадсангүй" : "Sign-in failed"}</p>}
      <Button type="submit" color="primary" loading={busy}>
        {mn ? "Нэвтрэх" : "Sign in"}
      </Button>
    </form>
  );
}
