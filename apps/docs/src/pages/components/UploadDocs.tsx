import { useState } from "react";
import { Upload } from "sabled";
import type { UploadContext, UploadFile } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

/** Pretend upload for the demos: ticks up over ~2 s, and fails for names with "fail". */
const fakeUpload = (file: File, { onProgress, signal }: UploadContext) =>
  new Promise<void>((resolve, reject) => {
    let p = 0;
    const t = setInterval(() => {
      p += 10 + Math.random() * 15;
      onProgress(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(t);
        if (/fail/i.test(file.name)) reject(new Error("The server rejected this file"));
        else resolve();
      }
    }, 200);
    signal.addEventListener("abort", () => clearInterval(t));
  });

const Controlled = () => {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const done = files.filter((f) => f.status === "done").length;
  return (
    <div className="flex w-full flex-col gap-3">
      <Upload multiple fileList={files} onChange={setFiles} upload={fakeUpload} variant="button" />
      <p className="text-sm text-ink-muted">
        {files.length} in the list, {done} uploaded
      </p>
    </div>
  );
};

const UploadDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Upload"
        component={Upload as never}
        include={["variant", "listType", "multiple", "hideList", "disabled"]}
        fixedProps={{ upload: fakeUpload, description: "Any file; names with “fail” fail" }}
        fixedCode={["upload={upload}"]}
        frame={(n) => <div className="w-full max-w-md">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Upload
  multiple
  accept="image/*,.pdf"
  maxSize={5 * 1024 * 1024}
  description="Images or PDF, up to 5 MB each"
  upload={async (file, { onProgress, signal }) => {
    const { url } = await api.upload(file, { onProgress, signal });
    return url; // shown as a link
  }}
/>`}
      >
        <Upload
          multiple
          accept="image/*,.pdf"
          maxSize={5 * 1024 * 1024}
          description="Images or PDF, up to 5 MB each"
          upload={fakeUpload}
        />
      </Example>
      <Callout title="Bring your own upload">
        <Tx
          mn={
            <>
              <code>upload</code> файл бүрийг <code>onProgress</code> болон зогсоох{" "}
              <code>signal</code>-тай хамт авна. Дуусахад resolve хий (файлын URL-тай байж болно),
              эсвэл throw: алдааны мессеж харагдаж, файлыг дахин оролдож болно. Байршуулж байх үед
              файлыг устгавал signal зогсоно. Маягтад файл цуглуулах л бол <code>upload</code>-ийг
              орхи. Жишээнд нэрэндээ "fail" гэсэн файл амжилтгүй болно.
            </>
          }
        >
          <code>upload</code> gets each file plus <code>onProgress</code> and an abort{" "}
          <code>signal</code>. Resolve when it's done (optionally with the file's URL), or throw:
          the error's message is shown and the file can be retried. Removing a file while it uploads
          aborts the signal. Leave <code>upload</code> out to just collect files for a form. In the
          demos, a file with "fail" in its name fails.
        </Tx>
      </Callout>
    </Section>

    <Section title="Button">
      <Example
        code={`<Upload variant="button" label="Attach résumé" accept=".pdf,.docx" maxCount={1} />`}
      >
        <Upload
          variant="button"
          label="Attach résumé"
          accept=".pdf,.docx"
          maxCount={1}
          description="PDF or Word"
        />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>maxCount={"{1}"}</code>-тэй үед шинэ файл хуучныг орлоно. Файлыг товч дээр ч
              чирж оруулж болно.
            </>
          }
        >
          With <code>maxCount={"{1}"}</code> a new file replaces the old one. Files can be dropped
          on the button too.
        </Tx>
      </p>
    </Section>

    <Section title="Pictures">
      <Example
        code={`<Upload
  listType="picture"
  multiple
  accept="image/*"
  label="Add photos"
  description="JPG, PNG or WebP"
  upload={uploadPhoto}
/>`}
      >
        <Upload
          listType="picture"
          multiple
          accept="image/*"
          label="Add photos"
          description="JPG, PNG or WebP"
          upload={fakeUpload}
        />
      </Example>
    </Section>

    <Section title="Folder, paste and camera">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>directory</code> бүтэн хавтас сонгуулж, чирж оруулна; файл бүр <code>path</code>
              -тай ирнэ. <code>pastable</code> хуудасны хаана ч буулгасан файл, дэлгэцийн зургийг
              авна. <code>capture</code> утсан дээр камерыг шууд нээнэ.
            </>
          }
        >
          <code>directory</code> picks or drops a whole folder, and every file comes with its{" "}
          <code>path</code>. <code>pastable</code> takes files and screenshots pasted anywhere on
          the page. <code>capture</code> opens the camera on phones.
        </Tx>
      </p>
      <Example
        className="flex flex-col items-start gap-5"
        code={`<Upload directory upload={upload} />
<Upload pastable listType="picture" accept="image/*" label="Paste a screenshot" variant="button" />
<Upload capture="environment" accept="image/*" label="Take a photo" variant="button" />`}
      >
        <Upload directory upload={fakeUpload} />
        <Upload
          pastable
          listType="picture"
          accept="image/*"
          label="Paste a screenshot"
          variant="button"
        />
        <Upload capture="environment" accept="image/*" label="Take a photo" variant="button" />
      </Example>
    </Section>

    <Section title="Validation">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>accept</code>-д таараагүй, <code>maxSize</code>-аас их, <code>maxCount</code>
              -аас хэтэрсэн, эсвэл таны <code>validate</code> шалгалтад тэнцээгүй файлууд
              шалтгаантайгаа жагсаалтад үлддэг тул хүмүүс юу болсныг мэднэ.
            </>
          }
        >
          Files that don't match <code>accept</code>, are over <code>maxSize</code>, go past{" "}
          <code>maxCount</code>, or fail your <code>validate</code> check stay in the list with the
          reason, so people know why nothing happened.
        </Tx>
      </p>
      <Example
        code={`<Upload
  multiple
  maxCount={3}
  validate={(file) => (/\\s/.test(file.name) ? "Rename the file without spaces" : null)}
  description="Up to 3 files, no spaces in names"
/>`}
      >
        <Upload
          multiple
          maxCount={3}
          validate={(file) => (/\s/.test(file.name) ? "Rename the file without spaces" : null)}
          description="Up to 3 files, no spaces in names"
        />
      </Example>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [files, setFiles] = useState<UploadFile[]>([]);

<Upload multiple fileList={files} onChange={setFiles} upload={upload} variant="button" />`}
      >
        <Controlled />
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          <Tx
            mn={
              <>
                Чирэх талбар нь жинхэнэ товч: түүн рүү Tab хийгээд файл сонгохын тулд Enter эсвэл
                Space дарна.
              </>
            }
          >
            The drop area is a real button: Tab to it and press Enter or Space to pick files.
          </Tx>
        </li>
        <li>
          <Tx mn={<>Байршуулж буй файл бүр шошготой progress мөртэй.</>}>
            Each uploading file has a labelled progress bar.
          </Tx>
        </li>
        <li>
          <Tx
            mn={
              <>
                Байршуулалт, алдаа, татгалзал, устгалт live region-оор зарлагдах ба устгах, дахин
                оролдох товч бүр файлаа нэрлэнэ.
              </>
            }
          >
            Uploads, failures, rejections and removals are announced through a live region, and
            every remove and retry button names its file.
          </Tx>
        </li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="Upload" />
    </Section>
  </div>
);

export default UploadDocs;
