import { Avatar, AvatarGroup } from "sabled";
import { Playground } from "../../components/Playground";
import { CodeBlock, Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const AvatarDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Avatar"
          component={Avatar as never}
          include={["size", "radius", "color", "name", "src", "bordered", "disabled"]}
          initial={{ name: "Ada Lovelace" }}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex flex-wrap gap-4 items-center"
          code={`// With name (shows initials)
<Avatar name="John Doe" />

// With image
<Avatar src="https://example.com/avatar.jpg" />

// With name as fallback
<Avatar name="Jane Smith" />`}
        >
          <Avatar name="John Doe" />
          <Avatar src="https://i.pravatar.cc/150?u=a042581f4e29026024d" />
          <Avatar name="Jane Smith" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="flex flex-wrap gap-4 items-center"
          code={`<Avatar name="SM" size="sm" />
<Avatar name="MD" size="md" />
<Avatar name="LG" size="lg" />`}
        >
          <Avatar name="SM" size="sm" />
          <Avatar name="MD" size="md" />
          <Avatar name="LG" size="lg" />
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Avatar name="DE" color="default" />
<Avatar name="PR" color="primary" />
<Avatar name="SE" color="secondary" />
<Avatar name="SU" color="success" />
<Avatar name="WA" color="warning" />
<Avatar name="DA" color="danger" />`}
        >
          <Avatar name="DE" color="default" />
          <Avatar name="PR" color="primary" />
          <Avatar name="SE" color="secondary" />
          <Avatar name="SU" color="success" />
          <Avatar name="WA" color="warning" />
          <Avatar name="DA" color="danger" />
        </Example>
      </Section>

      <Section title="Color from the name">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>color="auto"</code> нэрнээс өнгө сонгоно. Нэг хүн хаана ч ижил өнгөтэй байна.
              </>
            }
          >
            <code>color="auto"</code> picks a colour from the name, so a person has the same one
            everywhere.
          </Tx>
        </p>
        <Example
          className="flex flex-wrap gap-4"
          code={`{people.map((name) => (
  <Avatar key={name} name={name} color="auto" />
))}`}
        >
          {[
            "Ada Lovelace",
            "Grace Hopper",
            "Alan Turing",
            "Katherine Johnson",
            "Dennis Ritchie",
          ].map((name) => (
            <Avatar key={name} name={name} color="auto" />
          ))}
        </Example>
      </Section>

      <Section title="Radius">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Avatar name="No" radius="none" />
<Avatar name="Sm" radius="sm" />
<Avatar name="Md" radius="md" />
<Avatar name="Lg" radius="lg" />
<Avatar name="Full" radius="full" />`}
        >
          <Avatar name="No" radius="none" />
          <Avatar name="Sm" radius="sm" />
          <Avatar name="Md" radius="md" />
          <Avatar name="Lg" radius="lg" />
          <Avatar name="Full" radius="full" />
        </Example>
      </Section>

      <Section title="Outlined">
        <Example className="flex flex-wrap gap-4" code={`<Avatar name="JD" bordered />`}>
          <Avatar name="JD" bordered />
          <Avatar name="JD" bordered color="primary" />
          <Avatar name="JD" bordered color="success" />
          <Avatar name="JD" bordered color="danger" />
        </Example>
      </Section>

      <Section title="With Fallback">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Avatar src="https://broken-link.jpg" name="Fallback Name" />
<Avatar
  src="https://broken-link.jpg"
  fallback={
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
        clipRule="evenodd"
      />
    </svg>
  }
/>`}
        >
          <Avatar src="https://broken-link.jpg" name="Fallback Name" />
          <Avatar
            src="https://broken-link.jpg"
            fallback={
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                  clipRule="evenodd"
                />
              </svg>
            }
          />
        </Example>
        <div className="mt-4">
          <p className="text-ink-muted mb-2">
            <Tx
              mn={
                <>
                  Зураг ачаалагдахгүй бол avatar нь name prop-оос гаргасан эхний үсгүүд эсвэл өөрийн
                  fallback элементийг харуулна.
                </>
              }
            >
              When the image fails to load, the avatar falls back to showing initials from the name
              prop or a custom fallback element.
            </Tx>
          </p>
          <CodeBlock
            code={`<Avatar 
  src="https://broken-link.jpg" 
  name="Fallback Name"
/>

// With custom fallback element
<Avatar 
  src="https://broken-link.jpg" 
  fallback={<UserIcon />}
/>`}
          />
        </div>
      </Section>

      <Section title="Avatar Group">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>AvatarGroup</code> avatar-уудыг хуудасны өнгөтэй хүрээгээр давхцуулж,{" "}
                <code>max</code>-аас илүү хүмүүсийг тоо болгоно. Зөвхөн эхний хэдийг ачаалсан бол{" "}
                <code>total</code> дамжуулна.
              </>
            }
          >
            <code>AvatarGroup</code> overlaps the avatars with a ring in the page colour, and turns
            the people past <code>max</code> into a count. Pass <code>total</code> when you only
            load the first few.
          </Tx>
        </p>
        <Example
          className="flex flex-col items-start gap-5"
          code={`<AvatarGroup max={4} aria-label="Project members">
  <Avatar name="Ada Lovelace" color="primary" />
  <Avatar name="Grace Hopper" color="success" />
  <Avatar src="/people/alan.jpg" alt="Alan Turing" />
  <Avatar name="Katherine Johnson" color="warning" />
  <Avatar name="Margaret Hamilton" />
  <Avatar name="Dennis Ritchie" />
</AvatarGroup>

<AvatarGroup size="sm" total={128} max={3}>…</AvatarGroup>
<AvatarGroup grid>…</AvatarGroup>`}
        >
          <AvatarGroup max={4} aria-label="Project members">
            <Avatar name="Ada Lovelace" color="primary" />
            <Avatar name="Grace Hopper" color="success" />
            <Avatar name="Alan Turing" color="secondary" />
            <Avatar name="Katherine Johnson" color="warning" />
            <Avatar name="Margaret Hamilton" />
            <Avatar name="Dennis Ritchie" />
          </AvatarGroup>
          <AvatarGroup size="sm" total={128} max={3} aria-label="Followers">
            <Avatar name="Ada Lovelace" color="primary" />
            <Avatar name="Grace Hopper" color="success" />
            <Avatar name="Alan Turing" color="secondary" />
          </AvatarGroup>
          <AvatarGroup grid aria-label="Reviewers">
            <Avatar name="Ada Lovelace" color="primary" />
            <Avatar name="Grace Hopper" color="success" />
            <Avatar name="Alan Turing" color="secondary" />
          </AvatarGroup>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Avatar"
          props={[
            { name: "src", type: "string", default: "-", description: "Image URL" },
            {
              name: "name",
              type: "string",
              default: "-",
              description: "Name to generate initials fallback",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Avatar size",
            },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"default"',
              description: "Background color for fallback",
            },
            {
              name: "radius",
              type: '"none" | "sm" | "md" | "lg" | "full"',
              default: '"full"',
              description: "Border radius",
            },
            {
              name: "bordered",
              type: "boolean",
              default: "false",
              description: "Show ring border around avatar",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the avatar",
            },
            {
              name: "fallback",
              type: "ReactNode",
              default: "-",
              description: "Custom fallback element when image fails",
            },
            { name: "alt", type: "string", default: "-", description: "Image alt text" },
          ]}
        />
        <PropTable of="AvatarGroup" />
      </Section>
    </div>
  );
};

export default AvatarDocs;
