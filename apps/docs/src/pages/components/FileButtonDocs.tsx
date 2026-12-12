import { useState } from "react";
import { Avatar, Button, FileButton } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const AvatarPicker = () => {
  const [src, setSrc] = useState<string>();
  return (
    <div className="flex items-center gap-4">
      <Avatar src={src} name="Ana Bold" size="lg" />
      <FileButton accept="image/*" onChange={([f]) => setSrc(URL.createObjectURL(f))}>
        <Button variant="flat">Change photo</Button>
      </FileButton>
    </div>
  );
};

const Names = () => {
  const [names, setNames] = useState<string[]>([]);
  return (
    <div className="flex flex-col items-start gap-2">
      <FileButton multiple onChange={(fs) => setNames(fs.map((f) => f.name))}>
        {({ open }) => (
          <Button color="primary" onClick={open}>
            Attach files
          </Button>
        )}
      </FileButton>
      <p className="m-0 text-sm text-ink-muted">
        {names.length ? names.join(", ") : "Nothing picked yet"}
      </p>
    </div>
  );
};

const FileButtonDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Дурын товчноос системийн файл сонгогчийг нээнэ. Чирэх талбар ч, жагсаалт ч байхгүй:
              файлуудыг юу хийхийг өөрөө шийднэ. Нэг файлыг хоёр удаа сонгоход ч{" "}
              <code>onChange</code> ажиллана.
            </>
          }
        >
          Opens the system file picker from any button. No drop area and no list: you decide what
          happens with the files. Picking the same file twice still fires <code>onChange</code>.
        </Tx>
      </p>
      <Example
        playground="FileButton"
        code={`<FileButton accept="image/*" onChange={([file]) => setSrc(URL.createObjectURL(file))}>
  <Button variant="flat">Change photo</Button>
</FileButton>`}
      >
        <AvatarPicker />
      </Example>
    </Section>
    <Section title="Render function">
      <Example
        code={`<FileButton multiple onChange={setFiles}>
  {({ open }) => <Button onClick={open}>Attach files</Button>}
</FileButton>`}
      >
        <Names />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="FileButton" />
    </Section>
  </div>
);

export default FileButtonDocs;
