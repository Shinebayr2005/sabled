import { Button, Result } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ResultDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Урсгалын төгсгөл эсвэл бүтэн хуудасны төлөв. Алдааны кодууд гарчиг, текстээ өөрсдөө
              бөглөнө.
            </>
          }
        >
          The end of a flow or a whole-page state. Error codes fill in their own title and text.
        </Tx>
      </p>
      <Example
        playground="Result"
        className="w-full"
        code={`<Result status="success" title="Payment received" description="…" extra={<Button>View order</Button>} />`}
      >
        {(previewProps) => (
          <>
            <Result
              className="w-full"
              status="success"
              title="Payment received"
              description="We emailed the receipt. Your order ships tomorrow."
              extra={
                <>
                  <Button color="primary">View order</Button>
                  <Button variant="flat">Keep shopping</Button>
                </>
              }
              {...previewProps}
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="Statuses">
      <Example
        className="w-full"
        code={`<Result status="404" extra={<Button href="/">Back home</Button>} />`}
      >
        <div className="grid w-full gap-4 md:grid-cols-2">
          <Result
            status="404"
            extra={
              <Button size="sm" href="#result">
                Back home
              </Button>
            }
          />
          <Result
            status="error"
            title="Upload failed"
            description="The file is larger than 10 MB."
            extra={
              <Button size="sm" variant="flat">
                Try again
              </Button>
            }
          />
          <Result status="warning" title="Unsaved changes" />
          <Result status="403" />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Result" />
    </Section>
  </div>
);

export default ResultDocs;
