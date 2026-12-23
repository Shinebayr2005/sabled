import { Example, Section } from "../components/DocComponents";
import { useTx } from "../i18n";
import HookFormZod from "../integrations/HookFormZod";
import hookFormZodCode from "../integrations/HookFormZod.tsx?raw";
import HookFormUpload from "../integrations/HookFormUpload";
import hookFormUploadCode from "../integrations/HookFormUpload.tsx?raw";
import QueryTable from "../integrations/QueryTable";
import queryTableCode from "../integrations/QueryTable.tsx?raw";
import QueryMembers from "../integrations/QueryMembers";
import queryMembersCode from "../integrations/QueryMembers.tsx?raw";
import TailwindTheme from "../integrations/TailwindTheme";
import tailwindThemeCode from "../integrations/TailwindTheme.tsx?raw";

export default function Integrations() {
  const tx = useTx();
  return (
    <>
      <p>
        {tx(
          "Sabled ships no form, data or styling library of its own. These examples wire it to the ones most React apps already use; each runs here and is tested in Chromium, Firefox and WebKit.",
          "Sabled өөрийн form, өгөгдөл, style-ийн сангүй. Эдгээр жишээ нь React апп-уудын ихэвчлэн хэрэглэдэг сангуудтай холбоно; бүгд энд ажиллах бөгөөд Chromium, Firefox, WebKit дээр тестлэгддэг.",
        )}
      </p>
      <Section title="React Hook Form + Zod">
        <code>npm i react-hook-form zod @hookform/resolvers</code>
        <p>
          {tx(
            "Every field goes through a Controller: pass value and onValueChange, and the schema's message to errorMessage. Submit with empty fields to see each error; Select, NumberInput and DatePicker hand back typed values, not strings.",
            "Талбар бүр Controller-оор дамжина: value, onValueChange-ийг дамжуулж, schema-ийн мессежийг errorMessage-д өгнө. Хоосон үед илгээж алдаа бүрийг харна уу; Select, NumberInput, DatePicker нь string биш төрөлтэй утга буцаана.",
          )}
        </p>
        <Example code={hookFormZodCode}>
          <HookFormZod />
        </Example>
        <p>
          {tx(
            "Upload's file list is a form value too. The schema waits for running uploads and refuses failed ones; name a file fail.txt to see that.",
            "Upload-ийн файлын жагсаалт мөн form-ийн утга болно. Schema нь явагдаж буй upload-ыг хүлээлгэж, амжилтгүйг татгалзана; fail.txt нэртэй файлаар туршина уу.",
          )}
        </p>
        <Example code={hookFormUploadCode}>
          <HookFormUpload />
        </Example>
      </Section>
      <Section title="TanStack Query">
        <code>npm i @tanstack/react-query</code>
        <p>
          {tx(
            "Options load asynchronously into Select (loading shows a spinner), the table shows the query's pending state, a failed request offers Retry (pick Ops), and the switches update optimistically and roll back when the server refuses (turn Sam off on Engineering).",
            "Select-ийн сонголт async ачаална (loading үед spinner), хүснэгт query-ийн pending төлөвийг харуулна, амжилтгүй хүсэлт Retry санал болгоно (Ops сонгоно уу), switch-үүд optimistic шинэчлэгдэж, сервер татгалзвал буцна (Engineering дээр Sam-ийг унтраана уу).",
          )}
        </p>
        <Example code={queryMembersCode}>
          <QueryMembers />
        </Example>
        <p>
          {tx(
            "DataTable asks for one page at a time. Run its loadPage through fetchQuery and the cache answers pages the user has already seen: go to page 2 and back, and the request count stays the same.",
            "DataTable нэг удаад нэг хуудас асууна. loadPage-ийг fetchQuery-ээр дамжуулбал өмнө үзсэн хуудсыг cache хариулна: 2-р хуудас руу ороод буцахад хүсэлтийн тоо нэмэгдэхгүй.",
          )}
        </p>
        <Example code={queryTableCode}>
          <QueryTable />
        </Example>
      </Section>
      <Section title="Tailwind CSS">
        <p>
          {tx(
            "Sabled's styles sit in cascade layers below Tailwind's utilities, so a className adds to them without tailwind-merge. A utility for a property Sabled already sets on that element (radius, padding, background) can tie with Sabled's own class: use the prop, or mark it important with a trailing !. Add the dark class to any element to switch that subtree.",
            "Sabled-ийн style-ууд Tailwind-ийн utility-ээс доогуур cascade layer-т байдаг тул className-ийг tailwind-merge-гүйгээр нэмж болно. Sabled тухайн элементэд аль хэдийн тавьсан property-ийн (radius, padding, background) utility нь Sabled-ийн классаар тэнцэж болно: prop-ийг ашиглах эсвэл төгсгөлд нь ! тавьж important болгоно. Аль ч элементэд dark класс нэмж тухайн хэсгийг харанхуй болгоно.",
          )}
        </p>
        <Example code={tailwindThemeCode}>
          <TailwindTheme />
        </Example>
      </Section>
    </>
  );
}
