import { Avatar, Button, Navbar, NavbarLink } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const NavbarDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              md breakpoint-оос доош холбоосууд Burger-ийн ард цэс рүү шилжинэ. Туршихын тулд цонхоо
              нарийсга.
            </>
          }
        >
          Below the md breakpoint the links move into a menu behind the Burger. Narrow the window to
          try it.
        </Tx>
      </p>
      <Example
        playground="Navbar"
        className="w-full p-0"
        code={`<Navbar brand="Acme" end={<Button size="sm">Sign in</Button>}>\n  <NavbarLink href="/" active>Home</NavbarLink>\n  …\n</Navbar>`}
      >
        {(previewProps) => (
          <>
            <div className="w-full overflow-hidden rounded-xl border border-line">
              <Navbar
                sticky={false}
                brand={
                  <>
                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground">
                      A
                    </span>
                    Acme
                  </>
                }
                end={
                  <>
                    <Button size="sm" variant="ghost">
                      Log in
                    </Button>
                    <Avatar size="sm" name="Ana Bat" />
                  </>
                }
                {...previewProps}
              >
                <NavbarLink href="#" active>
                  Product
                </NavbarLink>
                <NavbarLink href="#">Pricing</NavbarLink>
                <NavbarLink href="#">Docs</NavbarLink>
                <NavbarLink href="#">Blog</NavbarLink>
              </Navbar>
              <div className="h-32 bg-surface" />
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Navbar" />
      <PropTable of="NavbarLink" />
    </Section>
  </div>
);

export default NavbarDocs;
