import { useState } from "react";
import {
  Alert,
  Button,
  Input,
  SegmentedControl,
  Switch,
  Tab,
  Tabs,
  message,
  resetTheme,
  setLocale,
  setTheme,
  type ThemePreset,
} from "sabled";
import { mn } from "sabled/locales";
import { network } from "../api";

const PRESETS = [
  { value: "default", label: "Үндсэн" },
  { value: "rose", label: "Ягаан" },
  { value: "emerald", label: "Ногоон" },
  { value: "mono", label: "Хар цагаан" },
];

export default function Settings({ email }: { email: string }) {
  const [failing, setFailing] = useState(network.failing);
  const [preset, setPreset] = useState("default");
  const [language, setLanguage] = useState("mn");
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Тохиргоо</h1>
      <Tabs aria-label="Тохиргоо" variant="underlined">
        <Tab id="profile" title="Хэрэглэгч">
          <div className="grid gap-4 py-2">
            <Input label="И-мэйл" value={email} readOnly fullWidth />
            <Button className="justify-self-start" onClick={() => message.success("Хадгаллаа")}>
              Хадгалах
            </Button>
          </div>
        </Tab>
        <Tab id="look" title="Харагдац">
          <div className="grid gap-5 py-2">
            <SegmentedControl
              aria-label="Өнгө"
              options={PRESETS}
              value={preset}
              onValueChange={(p) => {
                setPreset(p);
                if (p === "default") resetTheme();
                else setTheme({ preset: p as ThemePreset });
              }}
            />
            <SegmentedControl
              aria-label="Бэлэн текстийн хэл"
              options={[
                { value: "mn", label: "Монгол" },
                { value: "en", label: "English" },
              ]}
              value={language}
              onValueChange={(l) => {
                setLanguage(l);
                setLocale(l === "mn" ? mn : undefined);
              }}
            />
          </div>
        </Tab>
        <Tab id="test" title="Туршилт">
          <div className="grid gap-4 py-2">
            <Switch
              checked={failing}
              onValueChange={(on) => {
                network.failing = on;
                setFailing(on);
              }}
            >
              Сервер алдаа өгөх
            </Switch>
            {failing && (
              <Alert color="warning" title="Бүх хүсэлт алдаатай буцна">
                Хуудас бүр үүнийг яаж харуулж байгааг эндээс турш.
              </Alert>
            )}
          </div>
        </Tab>
      </Tabs>
    </div>
  );
}
