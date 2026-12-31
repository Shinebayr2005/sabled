import { Preview } from "../components/Preview";
import { Section } from "../components/Section";
import { useLang, useTx } from "../i18n";
import Dashboard from "../blocks/Dashboard";
import dashboardCode from "../blocks/Dashboard.tsx?raw";
import SignIn from "../blocks/SignIn";
import signInCode from "../blocks/SignIn.tsx?raw";
import Settings from "../blocks/Settings";
import settingsCode from "../blocks/Settings.tsx?raw";
import Crud from "../blocks/Crud";
import crudCode from "../blocks/Crud.tsx?raw";
import Wizard from "../blocks/Wizard";
import wizardCode from "../blocks/Wizard.tsx?raw";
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

const code = (text: string) => <code className="prose-code">{text}</code>;

export default function Blocks() {
  const mn = useLang() === "mn";
  const tx = useTx();
  return (
    <div className="[&_p]:text-ink-muted">
      <Section title="Dashboard">
        <p>
          {tx(
            <>A table that pages, filters and sorts through {code("loadPage")}.</>,
            <>Хуудаслалт, шүүлт, эрэмбийг {code("loadPage")}-ээр авдаг хүснэгт.</>,
          )}
        </p>
        <Preview code={dashboardCode}>
          <Dashboard mn={mn} />
        </Preview>
      </Section>
      <Section title="Create, edit and delete">
        <Preview code={crudCode}>
          <Crud mn={mn} />
        </Preview>
      </Section>
      <Section title="Sign in">
        <Preview code={signInCode}>
          <SignIn mn={mn} />
        </Preview>
      </Section>
      <Section title="Settings">
        <Preview code={settingsCode}>
          <Settings mn={mn} />
        </Preview>
      </Section>
      <Section title="React Hook Form + Zod">
        <p>
          {tx(
            <>
              Wrap each field in a Controller: {code("value")} and {code("onValueChange")} carry the
              value, {code("errorMessage")} the schema&apos;s message. Submit it empty to see the
              errors.
            </>,
            <>
              Талбар бүрийг Controller-оор ороож, {code("value")}, {code("onValueChange")}-ээр
              утгыг, {code("errorMessage")}-ээр schema-ийн мессежийг дамжуулна. Хоосон илгээж алдааг
              нь харна уу.
            </>,
          )}
        </p>
        <Preview code={hookFormZodCode}>
          <HookFormZod />
        </Preview>
        <p>
          {tx(
            "Uploaded files are a form value too. Name a file fail.txt to see a refused one.",
            "Upload хийсэн файл мөн form-ийн утга болно. fail.txt нэртэй файлаар татгалзсан тохиолдлыг үзнэ.",
          )}
        </p>
        <Preview code={hookFormUploadCode}>
          <HookFormUpload />
        </Preview>
        <p>{tx("The same in two steps:", "Хоёр алхамтай нь:")}</p>
        <Preview code={wizardCode}>
          <Wizard mn={mn} />
        </Preview>
      </Section>
      <Section title="TanStack Query">
        <p>
          {tx(
            "Loading options, a failed request with Retry (pick Ops) and switches that roll back when the server refuses (turn Sam off on Engineering).",
            "Сонголт ачаалах, амжилтгүй хүсэлтийг Retry-ээр давтах (Ops сонгоно уу), сервер татгалзвал буцдаг switch (Engineering дээр Sam-ийг унтраана уу).",
          )}
        </p>
        <Preview code={queryMembersCode}>
          <QueryMembers />
        </Preview>
        <p>
          {tx(
            <>
              Run a table&apos;s {code("loadPage")} through {code("fetchQuery")} and pages already
              seen come from the cache.
            </>,
            <>
              Хүснэгтийн {code("loadPage")}-ийг {code("fetchQuery")}-ээр дамжуулбал өмнө үзсэн
              хуудас cache-ээс ирнэ.
            </>,
          )}
        </p>
        <Preview code={queryTableCode}>
          <QueryTable />
        </Preview>
      </Section>
      <Section title="Tailwind CSS">
        <p>
          {tx(
            <>
              Your utility replaces Sabled&apos;s for the same property, without tailwind-merge. A{" "}
              {code("dark")} class switches everything inside it.
            </>,
            <>
              Таны utility ижил property-ийн Sabled-ийн классын оронд орно, tailwind-merge хэрэггүй.{" "}
              {code("dark")} класс доторх бүх зүйлийг бараан болгоно.
            </>,
          )}
        </p>
        <Preview code={tailwindThemeCode}>
          <TailwindTheme />
        </Preview>
      </Section>
    </div>
  );
}
