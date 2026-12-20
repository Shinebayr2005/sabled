import { useState } from "react";
import { Button, Checkbox, Input } from "sabled";

export default function SignUp({
  register,
}: {
  register: (values: { email: string; password: string }) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [tried, setTried] = useState(false);
  const emailError = tried && !email.includes("@") ? "Enter an email with an @" : undefined;
  const passwordError = tried && password.length < 8 ? "Use at least 8 characters" : undefined;
  const termsError = tried && !terms ? "Accept the terms to continue" : undefined;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (email.includes("@") && password.length >= 8 && terms) register({ email, password });
      }}
    >
      <Input
        label="Email"
        type="email"
        value={email}
        onValueChange={setEmail}
        invalid={!!emailError}
        errorMessage={emailError}
      />
      <Input
        label="Password"
        type="password"
        value={password}
        onValueChange={setPassword}
        invalid={!!passwordError}
        errorMessage={passwordError}
      />
      <Checkbox
        checked={terms}
        onValueChange={setTerms}
        invalid={!!termsError}
        errorMessage={termsError}
      >
        I accept the terms
      </Checkbox>
      <Button type="submit">Create account</Button>
    </form>
  );
}
