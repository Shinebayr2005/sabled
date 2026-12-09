import {
  Accordion,
  AccordionItem,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  Divider,
  Form,
  Input,
  NumberInput,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Tab,
  Tabs,
  Textarea,
  Upload,
  confirm,
  message,
  setTheme,
} from "sabled";

const ACCENTS = [
  { value: "#4f46e5", label: "Indigo" },
  { value: "#059669", label: "Emerald" },
  { value: "#e11d48", label: "Rose" },
];

export default function Settings() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-500">Your profile and workspace</p>
      </div>

      <Tabs aria-label="Settings sections" variant="solid">
        <Tab id="profile" title="Profile">
          <Card variant="outlined" className="mt-4">
            <Form
              className="flex flex-col gap-4"
              onSubmit={async () => {
                await new Promise((r) => setTimeout(r, 500));
                message.success("Profile saved");
              }}
            >
              <Upload
                label="Avatar"
                accept="image/*"
                listType="picture"
                maxCount={1}
                maxSize={2 * 1024 * 1024}
                description="PNG or JPG, up to 2 MB"
                upload={(file) =>
                  new Promise((r) => setTimeout(() => r(URL.createObjectURL(file)), 800))
                }
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="First name" name="first" defaultValue="Ada" required />
                <Input label="Last name" name="last" defaultValue="Lovelace" required />
              </div>
              <Input
                label="Website"
                name="site"
                startContent={<span className="text-sm text-zinc-500">https://</span>}
                placeholder="acme.dev"
              />
              <Textarea
                label="Bio"
                name="bio"
                maxLength={160}
                showCharCount
                placeholder="A few words about you"
              />
              <Select
                label="Timezone"
                name="tz"
                fullWidth
                searchable
                defaultValue="Asia/Ulaanbaatar"
                options={[
                  "Asia/Ulaanbaatar",
                  "Asia/Tokyo",
                  "Europe/London",
                  "America/New_York",
                  "America/Los_Angeles",
                ].map((t) => ({ value: t, label: t }))}
              />
              <div className="flex justify-end">
                <Button type="submit" color="primary">
                  Save profile
                </Button>
              </div>
            </Form>
          </Card>
        </Tab>

        <Tab id="notifications" title="Notifications">
          <Card variant="outlined" className="mt-4">
            <div className="flex flex-col gap-5">
              <Switch defaultChecked description="A summary of the week, every Monday">
                Weekly digest
              </Switch>
              <Switch description="When someone mentions you">Mentions</Switch>
              <Divider />
              <CheckboxGroup label="Send me" defaultValue={["email"]} orientation="horizontal">
                <Checkbox value="email">Email</Checkbox>
                <Checkbox value="push">Push</Checkbox>
                <Checkbox value="sms">SMS</Checkbox>
              </CheckboxGroup>
              <RadioGroup label="Quiet hours" defaultValue="night" orientation="horizontal">
                <Radio value="off">Off</Radio>
                <Radio value="night">22:00–07:00</Radio>
                <Radio value="weekend">Weekends</Radio>
              </RadioGroup>
            </div>
          </Card>
        </Tab>

        <Tab id="workspace" title="Workspace">
          <Card variant="outlined" className="mt-4">
            <div className="flex flex-col gap-5">
              <RadioGroup
                label="Accent colour"
                defaultValue="#4f46e5"
                orientation="horizontal"
                onValueChange={(v) => setTheme({ primary: v })}
              >
                {ACCENTS.map((a) => (
                  <Radio key={a.value} value={a.value}>
                    {a.label}
                  </Radio>
                ))}
              </RadioGroup>
              <NumberInput
                label="Seats"
                defaultValue={20}
                min={1}
                max={500}
                description="$8 per seat each month"
              />
              <Slider label="Session timeout (hours)" defaultValue={8} min={1} max={24} />
              <Accordion>
                <AccordionItem id="danger" title="Danger zone">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-zinc-500">Delete the workspace and all its data.</p>
                    <Button
                      color="danger"
                      variant="flat"
                      onClick={async () => {
                        const ok = await confirm({
                          title: "Delete workspace?",
                          content: "Everything goes, for everyone. This can't be undone.",
                          confirmText: "Delete workspace",
                          type: "danger",
                        });
                        if (ok) message.error("Workspace deleted (not really)");
                      }}
                    >
                      Delete workspace
                    </Button>
                  </div>
                </AccordionItem>
              </Accordion>
            </div>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
}
