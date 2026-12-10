import { useState } from "react";
import {
  Avatar,
  AvatarGroup,
  Button,
  Card,
  Chip,
  DateRangePicker,
  Dropzone,
  Empty,
  Input,
  Modal,
  Progress,
  Select,
  Stepper,
  TagsInput,
  Textarea,
  Transfer,
  notification,
  type DateRange,
} from "sabled";
import { PlusIcon } from "../icons";

interface Project {
  id: number;
  name: string;
  description: string;
  region: string;
  tags: string[];
  members: string[];
  range: DateRange | null;
  files: number;
  progress: number;
}

const PEOPLE = [
  "Ada Lovelace",
  "Alan Turing",
  "Grace Hopper",
  "Linus Torvalds",
  "Ken Thompson",
  "Radia Perlman",
  "Barbara Liskov",
  "Margaret Hamilton",
];

const REGIONS = [
  { value: "eu-west", label: "Ireland", group: "Europe" },
  { value: "eu-central", label: "Frankfurt", group: "Europe" },
  { value: "ap-east", label: "Hong Kong", group: "Asia" },
  { value: "ap-north", label: "Tokyo", group: "Asia" },
  { value: "us-east", label: "Virginia", group: "Americas" },
];

const fmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

const blank = (): Omit<Project, "id" | "progress"> => ({
  name: "",
  description: "",
  region: "eu-west",
  tags: [],
  members: [],
  range: null,
  files: 0,
});

export default function Projects({
  creating,
  onCreatingChange,
}: {
  creating: boolean;
  onCreatingChange: (open: boolean) => void;
}) {
  const [projects, setProjects] = useState<Project[]>([]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-zinc-500">Group work, people and files</p>
        </div>
        <Button color="primary" startContent={<PlusIcon />} onClick={() => onCreatingChange(true)}>
          New project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card variant="outlined">
          <Empty
            preset="folder"
            title="No projects yet"
            description="Create one to invite people and upload files."
          >
            <Button variant="flat" color="primary" onClick={() => onCreatingChange(true)}>
              Create a project
            </Button>
          </Empty>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} variant="outlined" title={p.name} className="sb-rise-in">
              <p className="line-clamp-2 min-h-10 text-sm text-zinc-500">
                {p.description || "No description"}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {p.tags.map((t) => (
                  <Chip key={t} size="sm" variant="flat">
                    {t}
                  </Chip>
                ))}
              </div>
              <Progress className="mt-4" size="sm" value={p.progress} aria-label="Progress" />
              <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
                <AvatarGroup max={3}>
                  {p.members.map((m) => (
                    <Avatar key={m} name={m} size="sm" />
                  ))}
                </AvatarGroup>
                <span>
                  {p.range
                    ? `${fmt.format(p.range.start)} – ${fmt.format(p.range.end)}`
                    : "No dates"}
                  {p.files ? ` · ${p.files} ${p.files === 1 ? "file" : "files"}` : ""}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <NewProject
        open={creating}
        onClose={() => onCreatingChange(false)}
        onCreate={(p) => {
          setProjects((list) => [
            ...list,
            { ...p, id: Date.now(), progress: Math.round(Math.random() * 60) + 10 },
          ]);
          onCreatingChange(false);
          notification.success({ title: "Project created", description: p.name });
        }}
      />
    </div>
  );
}

function NewProject({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (p: Omit<Project, "id" | "progress">) => void;
}) {
  const [draft, setDraft] = useState(blank);
  const [nameError, setNameError] = useState(false);
  const [step, setStep] = useState(0);
  const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const close = () => {
    onClose();
    setDraft(blank());
    setStep(0);
    setNameError(false);
  };

  return (
    <Modal open={open} onClose={close} title="New project" size="lg">
      <Stepper
        active={step}
        onActiveChange={setStep}
        validate={(i) => {
          if (i === 0 && !draft.name.trim()) {
            setNameError(true);
            return false;
          }
          return true;
        }}
        onFinish={() => {
          onCreate(draft);
          setDraft(blank());
          setStep(0);
        }}
        finishText="Create project"
        steps={[
          {
            title: "Details",
            content: (
              <div className="grid gap-4">
                <Input
                  label="Name"
                  required
                  autoFocus
                  value={draft.name}
                  onValueChange={(v) => {
                    set("name", v);
                    if (v.trim()) setNameError(false);
                  }}
                  invalid={nameError}
                  errorMessage="Give the project a name"
                />
                <Textarea
                  label="Description"
                  value={draft.description}
                  onValueChange={(v) => set("description", v)}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    native
                    label="Region"
                    options={REGIONS}
                    value={draft.region}
                    onValueChange={(v) => set("region", String(v))}
                  />
                  <TagsInput
                    label="Tags"
                    placeholder="Type and press Enter"
                    value={draft.tags}
                    onValueChange={(v) => set("tags", v)}
                  />
                </div>
              </div>
            ),
          },
          {
            title: "People",
            content: (
              <Transfer
                titles={["Workspace", "In this project"]}
                options={PEOPLE}
                value={draft.members}
                onValueChange={(v) => set("members", v)}
                searchable
              />
            ),
          },
          {
            title: "Schedule and files",
            content: (
              <div className="grid gap-4">
                <DateRangePicker
                  label="Timeline"
                  value={draft.range}
                  onValueChange={(r) => set("range", r)}
                />
                <Dropzone
                  multiple
                  maxSize={5 * 1024 * 1024}
                  onDrop={(files) => set("files", draft.files + files.length)}
                />
                {draft.files > 0 && (
                  <p className="text-sm text-zinc-500">
                    {draft.files} {draft.files === 1 ? "file" : "files"} ready to upload
                  </p>
                )}
              </div>
            ),
          },
        ]}
      />
    </Modal>
  );
}
