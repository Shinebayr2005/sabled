import { useState } from "react";
import { Dropzone, Switch, type FileRejection } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Demo = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [bad, setBad] = useState<FileRejection[]>([]);
  const [full, setFull] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <Switch checked={full} onValueChange={setFull}>
        Full-screen drop target
      </Switch>
      <Dropzone
        accept="image/*,.pdf"
        maxSize={5 * 1048576}
        maxFiles={5}
        fullScreen={full}
        onDrop={(f) => setFiles((x) => [...x, ...f])}
        onReject={setBad}
      />
      {files.length > 0 && (
        <ul className="m-0 list-none p-0 text-sm">
          {files.map((f, i) => (
            <li key={i}>
              {f.name} · {Math.ceil(f.size / 1024)} KB
            </li>
          ))}
        </ul>
      )}
      {bad.length > 0 && (
        <p className="m-0 text-sm text-danger-700">
          Rejected: {bad.map((b) => `${b.file.name} (${b.reason})`).join(", ")}
        </p>
      )}
    </div>
  );
};

const DropzoneDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Файлаа чирж оруулах эсвэл дарж (click, Enter, Space) сонгоно. Файлууд{" "}
              <code>accept</code>, <code>maxSize</code>, <code>maxFiles</code>-ээр шалгагдана;
              screen reader хэд нэмэгдсэн эсвэл татгалзагдсаныг сонсоно. <code>fullScreen</code>-тэй
              үед цонхны хаана ч файл чирэхэд бүтэн хуудасны бай гарч ирнэ. Явцтай жагсаалтад Upload
              ашигла.
            </>
          }
        >
          Drop files or press it (click, Enter or Space) to choose. Files are checked against{" "}
          <code>accept</code>, <code>maxSize</code> and <code>maxFiles</code>; screen readers hear
          how many were added or rejected. With <code>fullScreen</code>, dragging files anywhere
          over the window shows a page-wide target. For a list with progress, use Upload.
        </Tx>
      </p>
      <Example
        playground="Dropzone"
        className="w-full"
        code={`<Dropzone accept="image/*,.pdf" maxSize={5 * 1048576} maxFiles={5} fullScreen onDrop={add} onReject={showErrors} />`}
      >
        <Demo />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Dropzone" />
    </Section>
  </div>
);

export default DropzoneDocs;
