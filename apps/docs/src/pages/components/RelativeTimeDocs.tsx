import { RelativeTime } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const now = Date.now();
const MIN = 60_000;

const RelativeTimeDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Хэр удаан өмнө эсвэл хүртэл гэдгийг хэрэглэгчийн хэлээр хэлж, өөрийгөө шинэчилж байдаг{" "}
              <code>&lt;time&gt;</code> элемент. Сервер үнэмлэхүй огноог render хийдэг тул hydration
              таарна.
            </>
          }
        >
          A <code>&lt;time&gt;</code> element that says how long ago or until, in the user's
          language, and keeps itself current. The server renders the absolute date, so hydration
          matches.
        </Tx>
      </p>
      <Example
        playground="RelativeTime"
        className="w-full"
        code={`<RelativeTime date={comment.createdAt} />`}
      >
        {(previewProps) => (
          <>
            <ul className="m-0 w-full max-w-sm list-none space-y-2 p-0 text-sm">
              <li className="flex justify-between">
                <span>Just now</span>
                <RelativeTime date={now - 5000} className="text-ink-muted" {...previewProps} />
              </li>
              <li className="flex justify-between">
                <span>Comment</span>
                <RelativeTime date={now - 12 * MIN} className="text-ink-muted" />
              </li>
              <li className="flex justify-between">
                <span>Deploy</span>
                <RelativeTime date={now - 26 * 60 * MIN} className="text-ink-muted" />
              </li>
              <li className="flex justify-between">
                <span>Trial ends</span>
                <RelativeTime date={now + 3 * 24 * 60 * MIN} className="text-ink-muted" />
              </li>
              <li className="flex justify-between">
                <span>Монгол</span>
                <RelativeTime date={now - 3 * 60 * MIN} locale="mn" className="text-ink-muted" />
              </li>
              <li className="flex justify-between">
                <span>format="short"</span>
                <RelativeTime
                  date={now - 40 * 24 * 60 * MIN}
                  format="short"
                  className="text-ink-muted"
                />
              </li>
            </ul>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="RelativeTime" />
    </Section>
  </div>
);

export default RelativeTimeDocs;
