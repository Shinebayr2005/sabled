import { useState } from "react";
import { Button, Input, Stack, confirm, message } from "sabled";

export default function Invite() {
  const [email, setEmail] = useState("ada@example.com");

  async function invite() {
    const ok = await confirm({ title: `Invite ${email}?`, confirmText: "Send" });
    if (ok) message.success(`Invitation sent to ${email}`);
  }

  return (
    <Stack gap="md">
      <Input label="Email" type="email" value={email} onValueChange={setEmail} clearable />
      <Button color="primary" onClick={invite} disabled={!email.includes("@")}>
        Send invitation
      </Button>
    </Stack>
  );
}
