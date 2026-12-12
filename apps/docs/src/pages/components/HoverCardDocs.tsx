import { Avatar, Button, HoverCard } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const HoverCardDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Hover эсвэл keyboard focus үеийн нэмэлт мэдээлэл. Үүнгүйгээр ч нээгч хэрэгтэй байх
              ёстой: card бол нэмэлт, тиймээс үйлдэл рүү хүрэх цорын ганц замыг дотор нь бүү нуу.
            </>
          }
        >
          Extra context on hover or keyboard focus. Keep the trigger useful without it: the card is
          a bonus, so don't hide the only way to an action inside.
        </Tx>
      </p>
      <Example
        playground="HoverCard"
        code={`<HoverCard content={<Profile />}>\n  <a href="/u/ana">@ana</a>\n</HoverCard>`}
      >
        {(previewProps) => (
          <>
            <p className="text-sm">
              Designed by{" "}
              <HoverCard
                aria-label="Ana Bat"
                content={
                  <div className="flex w-64 flex-col gap-3 p-1">
                    <div className="flex items-center gap-3">
                      <Avatar name="Ana Bat" />
                      <div>
                        <div className="font-semibold">Ana Bat</div>
                        <div className="text-xs text-default-600">@ana · Ulaanbaatar</div>
                      </div>
                    </div>
                    <p className="m-0 text-sm text-default-700">
                      Design systems and type. Maintains the sabled tokens.
                    </p>
                    <div className="flex gap-4 text-xs text-default-600">
                      <span>
                        <strong className="text-foreground">1.2k</strong> followers
                      </span>
                      <span>
                        <strong className="text-foreground">88</strong> following
                      </span>
                    </div>
                    <Button size="sm" variant="flat">
                      Follow
                    </Button>
                  </div>
                }
                {...previewProps}
              >
                <a
                  href="#hover-card"
                  className="font-medium text-primary-600 underline-offset-2 hover:underline"
                >
                  @ana
                </a>
              </HoverCard>{" "}
              for the 2026 release.
            </p>
          </>
        )}
      </Example>
    </Section>
    <Section title="Link preview">
      <Example
        code={`<HoverCard placement="top" showArrow content={<Preview />}>
  <Button>…</Button>
</HoverCard>`}
      >
        <HoverCard
          placement="top"
          showArrow
          aria-label="sabled on npm"
          content={
            <div className="w-56 p-1 text-sm">
              <div className="font-semibold">sabled</div>
              <p className="m-0 mt-1 text-default-700">React components that style themselves.</p>
              <div className="mt-2 text-xs text-default-600">npmjs.com</div>
            </div>
          }
        >
          <Button variant="flat">npm package</Button>
        </HoverCard>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="HoverCard" />
    </Section>
  </div>
);

export default HoverCardDocs;
