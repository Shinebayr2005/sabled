// Wave C samples shared by the behaviour, class-matrix and SSR tests.
import React from "react";
import * as S from "../src";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const img =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4'/>";
export const waveC: Record<string, (p: P) => React.ReactElement> = {
  Descriptions: (p) => (
    <S.Descriptions
      title="Order"
      items={[
        { label: "Number", children: "#1024" },
        { label: "Status", children: "Paid", span: 2 },
      ]}
      bordered
      {...p}
    />
  ),
  Statistic: (p) => <S.Statistic label="Revenue" value={1234.5} prefix="$" trend={12} {...p} />,
  Countdown: (p) => <S.Countdown label="Ends in" target={Date.now() + 3600000} {...p} />,
  Timeline: (p) => (
    <S.Timeline
      items={[
        { title: "Ordered", time: "09:00" },
        { title: "Shipped", color: "success" },
        { title: "Delivered", pending: true },
      ]}
      {...p}
    />
  ),
  Marquee: (p) => (
    <S.Marquee {...p}>
      <span>One</span>
      <span>Two</span>
    </S.Marquee>
  ),
  QRCode: (p) => <S.QRCode value="https://example.com" {...p} />,
  Watermark: (p) => (
    <S.Watermark content="Draft" {...p}>
      <p>Body</p>
    </S.Watermark>
  ),
  Image: (p) => <S.Image src={img} alt="Dot" width={40} height={40} preview {...p} />,
  ImageGroup: (p) => (
    <S.ImageGroup {...p}>
      <S.Image src={img} alt="A" preview />
      <S.Image src={img} alt="B" preview />
    </S.ImageGroup>
  ),
  Carousel: (p) => (
    <S.Carousel aria-label="Slides" {...p}>
      <div>One</div>
      <div>Two</div>
      <div>Three</div>
    </S.Carousel>
  ),
  EventCalendar: (p) => (
    <S.EventCalendar
      defaultMonth={new Date(2026, 0, 1)}
      events={[{ date: new Date(2026, 0, 5), title: "Launch" }]}
      {...p}
    />
  ),
  Breadcrumbs: (p) => (
    <S.Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Docs", href: "/docs" }, { label: "Menu" }]}
      {...p}
    />
  ),
  Burger: (p) => <S.Burger open={false} {...p} />,
  NavLink: (p) => <S.NavLink label="Inbox" href="#inbox" active {...p} />,
  Anchor: (p) => (
    <S.Anchor
      items={[{ href: "#a", title: "Intro", children: [{ href: "#b", title: "Install" }] }]}
      {...p}
    />
  ),
  Menu: (p) => (
    <S.Menu
      defaultSelectedKey="inbox"
      items={[
        { key: "inbox", label: "Inbox", href: "#inbox" },
        {
          type: "group",
          key: "g",
          title: "Projects",
          items: [
            { key: "web", label: "Web", children: [{ key: "api", label: "API", href: "#api" }] },
          ],
        },
      ]}
      {...p}
    />
  ),
  Navbar: (p) => (
    <S.Navbar brand="Acme" end={<button type="button">Sign in</button>} {...p}>
      <S.NavbarLink href="#a" active>
        Home
      </S.NavbarLink>
    </S.Navbar>
  ),
  Sidebar: (p) => (
    <S.Sidebar header="Acme" footer="Ana" {...p}>
      <p>Links</p>
    </S.Sidebar>
  ),
  ContextMenu: (p) => (
    <S.ContextMenu items={[{ key: "copy", label: "Copy" }]} {...p}>
      <div>Right-click me</div>
    </S.ContextMenu>
  ),
  Menubar: (p) => (
    <S.Menubar
      menus={[
        { key: "file", label: "File", items: [{ key: "new", label: "New" }] },
        { key: "edit", label: "Edit", items: [{ key: "undo", label: "Undo" }] },
      ]}
      {...p}
    />
  ),
  CommandPalette: (p) => (
    <S.CommandPalette
      defaultOpen
      commands={[{ key: "new", label: "New file", group: "File" }]}
      {...p}
    />
  ),
};
