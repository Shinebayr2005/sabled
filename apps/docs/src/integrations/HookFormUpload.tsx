import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Input, Upload, type UploadFile } from "sabled";

// Upload keeps its list in the form. The schema waits for running uploads and
// refuses failed ones, so a submit only ever carries finished files.
const schema = z.object({
  title: z.string().trim().min(1, "Enter a title"),
  files: z
    .array(z.custom<UploadFile>())
    .min(1, "Attach at least one file")
    .refine((list) => !list.some((f) => f.status === "uploading"), "Wait for the upload to finish")
    .refine((list) => !list.some((f) => f.status === "error"), "Remove or retry the failed file"),
});
type Report = z.infer<typeof schema>;

// Replace with fetch: pass the signal on, and return the stored file's URL.
async function store(
  file: File,
  { onProgress, signal }: { onProgress: (n: number) => void; signal: AbortSignal },
) {
  for (const percent of [30, 70, 100]) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (signal.aborted) return;
    onProgress(percent);
  }
  if (file.name.startsWith("fail")) throw Error("Server refused the file");
}

export default function HookFormUpload() {
  const [sent, setSent] = useState("");
  const { control, handleSubmit } = useForm<Report>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", files: [] },
  });
  return (
    <form
      noValidate
      aria-label="Report"
      className="grid max-w-md gap-4"
      onSubmit={handleSubmit((report) =>
        setSent(`Sent ${report.title} with ${report.files.map((f) => f.name).join(", ")}`),
      )}
    >
      <Controller
        name="title"
        control={control}
        render={({ field, fieldState }) => (
          <Input
            label="Title"
            name={field.name}
            ref={field.ref}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="files"
        control={control}
        render={({ field, fieldState }) => (
          <div className="grid gap-2">
            <Upload
              label="Attach files"
              description="PDF or text, up to 1 MB"
              accept=".pdf,.txt"
              maxSize={1024 * 1024}
              multiple
              fileList={field.value}
              onChange={field.onChange}
              upload={store}
            />
            {/* Upload has no errorMessage: show the schema's under it */}
            {fieldState.error && (
              <p role="alert" className="text-sm text-danger-ink">
                {fieldState.error.message}
              </p>
            )}
          </div>
        )}
      />
      <Button type="submit" color="primary">
        Send report
      </Button>
      {sent && <p role="status">{sent}</p>}
    </form>
  );
}
