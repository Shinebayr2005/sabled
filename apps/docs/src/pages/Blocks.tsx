import { Example, Section } from "../components/DocComponents";
import { useLang, useTx } from "../i18n";
import { Link } from "../components/Link";
import Dashboard from "../blocks/Dashboard";
import DashboardCode from "../blocks/Dashboard.tsx?raw";
import SignIn from "../blocks/SignIn";
import SignInCode from "../blocks/SignIn.tsx?raw";
import Settings from "../blocks/Settings";
import SettingsCode from "../blocks/Settings.tsx?raw";
import Crud from "../blocks/Crud";
import CrudCode from "../blocks/Crud.tsx?raw";
import Wizard from "../blocks/Wizard";
import Directory from "../blocks/Directory";
import directoryCode from "../blocks/Directory.tsx?raw";
import wizardCode from "../blocks/Wizard.tsx?raw";
export default function Blocks() {
  const mn = useLang() === "mn";
  const tx = useTx();
  return (
    <>
      <p>
        {tx(
          "These demos use local data. Connect loadPage, authenticate and save to your own server.",
          "Жишээ өгөгдөл ашиглана. loadPage, authenticate, save функцээр серверээ холбоно.",
        )}
      </p>
      <Section title="Dashboard">
        <Example code={DashboardCode}>
          <Dashboard mn={mn} />
        </Example>
        <Link className="text-accent-ink underline" href="/components/data-table">
          DataTable API →
        </Link>
      </Section>
      <Section title="Create, edit and delete">
        <Example code={CrudCode}>
          <Crud mn={mn} />
        </Example>
      </Section>
      <Section title="Sign in">
        <Example code={SignInCode}>
          <SignIn mn={mn} />
        </Example>
      </Section>
      <Section title="Settings">
        <Example code={SettingsCode}>
          <Settings mn={mn} />
        </Example>
      </Section>
      <Section title="React Hook Form + Zod">
        <code>npm i react-hook-form zod</code>
        <Example code={wizardCode}>
          <Wizard mn={mn} />
        </Example>
      </Section>
      <Section title="TanStack Query + Tailwind CSS">
        <code>npm i @tanstack/react-query</code>
        <Example code={directoryCode}>
          <Directory mn={mn} />
        </Example>
      </Section>
    </>
  );
}
