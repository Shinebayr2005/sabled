import { Avatar } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section } from "../../components/DocComponents";

const AvatarDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Avatar</h1>
        <p className="text-xl text-gray-600">
          Avatars represent a user or entity with an image, icon, or initials.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Avatar } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="flex flex-wrap gap-4 items-center">
          <Avatar name="John Doe" />
          <Avatar src="https://i.pravatar.cc/150?u=a042581f4e29026024d" />
          <Avatar name="Jane Smith" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`// With name (shows initials)
<Avatar name="John Doe" />

// With image
<Avatar src="https://example.com/avatar.jpg" />

// With name as fallback
<Avatar name="Jane Smith" />`}
          />
        </div>
      </Section>

      <Section title="Sizes">
        <DemoBox className="flex flex-wrap gap-4 items-center">
          <Avatar name="SM" size="sm" />
          <Avatar name="MD" size="md" />
          <Avatar name="LG" size="lg" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Avatar name="SM" size="sm" />
<Avatar name="MD" size="md" />
<Avatar name="LG" size="lg" />`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="flex flex-wrap gap-4">
          <Avatar name="DE" color="default" />
          <Avatar name="PR" color="primary" />
          <Avatar name="SE" color="secondary" />
          <Avatar name="SU" color="success" />
          <Avatar name="WA" color="warning" />
          <Avatar name="DA" color="danger" />
        </DemoBox>
      </Section>

      <Section title="Radius">
        <DemoBox className="flex flex-wrap gap-4">
          <Avatar name="No" radius="none" />
          <Avatar name="Sm" radius="sm" />
          <Avatar name="Md" radius="md" />
          <Avatar name="Lg" radius="lg" />
          <Avatar name="Full" radius="full" />
        </DemoBox>
      </Section>

      <Section title="Bordered">
        <DemoBox className="flex flex-wrap gap-4">
          <Avatar name="JD" isBordered />
          <Avatar name="JD" isBordered color="primary" />
          <Avatar name="JD" isBordered color="success" />
          <Avatar name="JD" isBordered color="danger" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock code={`<Avatar name="JD" isBordered />`} />
        </div>
      </Section>

      <Section title="With Fallback">
        <DemoBox className="flex flex-wrap gap-4">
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
        </DemoBox>
        <div className="mt-4">
          <p className="text-gray-600 mb-2">
            When the image fails to load, the avatar falls back to showing initials from the name
            prop or a custom fallback element.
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
        <DemoBox className="flex">
          <div className="flex -space-x-3">
            <Avatar name="John" className="border-2 border-white" />
            <Avatar name="Jane" className="border-2 border-white" />
            <Avatar name="Bob" className="border-2 border-white" />
            <Avatar name="+5" className="border-2 border-white" color="default" />
          </div>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<div className="flex -space-x-3">
  <Avatar name="John" className="border-2 border-white" />
  <Avatar name="Jane" className="border-2 border-white" />
  <Avatar name="Bob" className="border-2 border-white" />
  <Avatar name="+5" className="border-2 border-white" />
</div>`}
          />
        </div>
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
              name: "isBordered",
              type: "boolean",
              default: "false",
              description: "Show ring border around avatar",
            },
            {
              name: "isDisabled",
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
      </Section>
    </div>
  );
};

export default AvatarDocs;
