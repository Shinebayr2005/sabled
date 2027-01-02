import { Avatar, AvatarGroup } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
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

      <Section title="Colors, sizes and shape">
        <Example
          className="flex flex-col gap-4"
          code={`<Avatar name="Ada Lovelace" color="primary" />
<Avatar name="Ada Lovelace" size="lg" />
<Avatar name="Ada Lovelace" radius="md" />
<Avatar name="Ada Lovelace" bordered />`}
        >
          <div className="flex flex-wrap gap-4">
            {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
              (c) => (
                <Avatar key={c} name="Ada Lovelace" color={c} />
              ),
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {(["sm", "md", "lg"] as const).map((s) => (
              <Avatar key={s} name="Grace Hopper" size={s} />
            ))}
            {(["none", "sm", "md", "lg"] as const).map((r) => (
              <Avatar key={r} name="Alan Turing" radius={r} color="primary" />
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            {(["default", "primary", "success", "danger"] as const).map((c) => (
              <Avatar key={c} name="Jane Doe" bordered color={c} />
            ))}
          </div>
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

      <Section title="With Fallback">
        <p className="mb-4 text-ink-muted">
          <Tx
            mn={
              <>
                Зураг ачаалагдахгүй бол avatar нэрний эхний үсгүүд эсвэл өөрийн тань fallback
                элементийг харуулна.
              </>
            }
          >
            When the image fails to load, the avatar shows the initials from the name, or your own
            fallback element.
          </Tx>
        </p>
        <Example
          className="flex flex-wrap gap-4"
          code={`<Avatar src="/missing.jpg" name="Jane Doe" />
<Avatar src="/missing.jpg" fallback={<UserIcon />} />`}
        >
          <Avatar src="https://broken-link.jpg" name="Jane Doe" />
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
        <PropTable of="Avatar" />
        <PropTable of="AvatarGroup" />
      </Section>
    </div>
  );
};

export default AvatarDocs;
