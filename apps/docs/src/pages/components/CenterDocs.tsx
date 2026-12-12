import { Tx } from "../../Tx";
import { Center, Spinner } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const CenterDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p>
        <Tx mn="Center нь агуулгыг хэвтээ, босоо хоёр чиглэлд голлуулна. Доорх жишээнд ачааллын тэмдгийг голд нь харуулахын тулд гаднах хэсгийн өндрийг зааж өгсөн. Өндөр заагаагүй үед тэмдгийн дээр, доор сул зай үлдэхгүй.">
          Center aligns content along both axes. Give the wrapper a height so there is room above
          and below the spinner. Without a height, the wrapper grows only as tall as its content.
        </Tx>
      </p>
      <Example
        playground="Center"
        className="w-full"
        code={`<Center className="h-40">
  <Spinner label="Loading" />
</Center>`}
      >
        {(previewProps) => (
          <>
            <Center
              className="h-40 w-full rounded-lg border border-dashed border-line"
              {...previewProps}
            >
              <Spinner label="Loading" />
            </Center>
          </>
        )}
      </Example>
    </Section>

    <Section title="Inline">
      <Example
        code={`<Center inline className="size-8 rounded-full bg-primary text-white">3</Center>`}
      >
        <p className="text-sm text-ink">
          Unread{" "}
          <Center inline className="size-6 rounded-full bg-accent text-xs font-semibold text-white">
            3
          </Center>
        </p>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Center" />
    </Section>
  </div>
);

export default CenterDocs;
