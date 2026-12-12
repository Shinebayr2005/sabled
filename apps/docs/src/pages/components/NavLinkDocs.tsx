import { NavLink } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";

const NavLinkDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="NavLink"
        code={`<NavLink label="Inbox" icon={<InboxIcon />} href="/inbox" active end={<Badge content={4} />} />`}
      >
        {(previewProps) => (
          <>
            <div className="flex w-64 flex-col gap-0.5">
              <NavLink label="Dashboard" icon={I.home} href="#" {...previewProps} />
              <NavLink
                label="Inbox"
                icon={I.inbox}
                href="#"
                active
                end={<span className="text-xs font-semibold">4</span>}
              />
              <NavLink label="Reports" description="Weekly and monthly" icon={I.chart} href="#" />
              <NavLink label="Projects" icon={I.folder} defaultOpen>
                <NavLink label="Website" href="#" />
                <NavLink label="Mobile app" href="#" />
              </NavLink>
              <NavLink label="Settings" icon={I.gear} href="#" disabled />
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="Variants and colours">
      <Example code={`<NavLink variant="filled" color="secondary" active … />`}>
        <div className="grid w-full gap-3 sm:grid-cols-3">
          <NavLink label="Light" icon={I.home} active />
          <NavLink label="Filled" icon={I.home} active variant="filled" color="secondary" />
          <NavLink label="Subtle" icon={I.home} active variant="subtle" />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="NavLink" />
    </Section>
  </div>
);

export default NavLinkDocs;
