import { useState } from "react";
import {
  AppShell,
  Avatar,
  Badge,
  Burger,
  Button,
  CommandPalette,
  Dropdown,
  Kbd,
  Menu,
  ThemeToggle,
  Tooltip,
  Tour,
  confirm,
  message,
  type Command,
} from "sabled";
import { BellIcon, FolderIcon, GearIcon, HomeIcon, PlusIcon, SearchIcon, UsersIcon } from "./icons";
import NewProject from "./pages/NewProject";
import Overview from "./pages/Overview";
import Projects from "./pages/Projects";
import Settings from "./pages/Settings";
import Users from "./pages/Users";

type Page = "overview" | "users" | "projects" | "new" | "settings";

const NAV = [
  { key: "overview", label: "Overview", icon: <HomeIcon /> },
  { key: "users", label: "Users", icon: <UsersIcon />, end: "48" },
  { key: "projects", label: "Projects", icon: <FolderIcon /> },
  { type: "divider" as const, key: "d1" },
  { key: "new", label: "New project", icon: <FolderIcon /> },
  { key: "settings", label: "Settings", icon: <GearIcon /> },
];

export default function App() {
  const [page, setPage] = useState<Page>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [tour, setTour] = useState(false);
  const [query, setQuery] = useState("");
  const [newProject, setNewProject] = useState(false);

  const go = (p: Page) => {
    setPage(p);
    setMobileNav(false);
  };

  const commands: Command[] = [
    {
      key: "overview",
      label: "Go to Overview",
      group: "Pages",
      icon: <HomeIcon />,
      onSelect: () => go("overview"),
    },
    {
      key: "users",
      label: "Go to Users",
      group: "Pages",
      icon: <UsersIcon />,
      onSelect: () => go("users"),
    },
    {
      key: "projects",
      label: "Go to Projects",
      group: "Pages",
      icon: <FolderIcon />,
      onSelect: () => go("projects"),
    },
    {
      key: "settings",
      label: "Go to Settings",
      group: "Pages",
      icon: <GearIcon />,
      onSelect: () => go("settings"),
    },
    {
      key: "new-project",
      label: "New project",
      group: "Actions",
      icon: <PlusIcon />,
      shortcut: "N",
      keywords: ["create"],
      onSelect: () => {
        go("projects");
        setNewProject(true);
      },
    },
    { key: "tour", label: "Take the tour", group: "Help", onSelect: () => setTour(true) },
  ];

  return (
    <>
      <AppShell
        sidebarCollapsed={collapsed}
        sidebarOpen={mobileNav}
        onSidebarOpenChange={setMobileNav}
        header={
          <div className="flex w-full items-center gap-2 px-3 sm:px-4">
            <Burger
              size="sm"
              open={mobileNav}
              onOpenChange={setMobileNav}
              aria-label="Navigation"
              className="md:hidden"
            />
            <Tooltip content={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              <Button
                iconOnly
                variant="ghost"
                size="sm"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setCollapsed((c) => !c)}
                className="max-md:hidden"
              >
                <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden>
                  <rect
                    x="2.75"
                    y="3.75"
                    width="14.5"
                    height="12.5"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path d="M7.5 4v12" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </Button>
            </Tooltip>
            <span className="font-semibold tracking-tight">Acme admin</span>

            <button
              type="button"
              id="search-button"
              onClick={() => setPalette(true)}
              className="ms-4 flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 transition-colors hover:border-zinc-300 max-sm:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <SearchIcon />
              <span className="flex-1 text-start">Search or jump to…</span>
              <Kbd>Ctrl K</Kbd>
            </button>

            <div className="ms-auto flex items-center gap-1">
              <ThemeToggle />
              <Tooltip content="3 unread">
                <Badge content={3} color="danger" size="sm">
                  <Button iconOnly variant="ghost" size="sm" aria-label="Notifications">
                    <BellIcon />
                  </Button>
                </Badge>
              </Tooltip>
              <Dropdown
                aria-label="Account"
                placement="bottom-end"
                items={[
                  { key: "settings", label: "Settings" },
                  { key: "tour", label: "Take the tour" },
                  { type: "divider" },
                  { key: "logout", label: "Log out", color: "danger" },
                ]}
                onAction={async (key) => {
                  if (key === "settings") go("settings");
                  if (key === "tour") setTour(true);
                  if (key === "logout") {
                    const ok = await confirm({
                      title: "Log out?",
                      content: "You will need to sign in again.",
                    });
                    if (ok) message.info("Logged out (not really)");
                  }
                }}
              >
                <button type="button" aria-label="Account menu" className="ms-1 rounded-full">
                  <Avatar name="Ada Lovelace" size="sm" color="primary" />
                </button>
              </Dropdown>
            </div>
          </div>
        }
        sidebar={
          <div className="p-1" id="main-nav">
            <Menu
              collapsed={collapsed && !mobileNav}
              selectedKey={page}
              onSelectedKeyChange={(k) => go(k as Page)}
              items={NAV}
            />
          </div>
        }
      >
        <div className="p-4 sm:p-6 lg:p-8">
          {page === "overview" && <Overview onOpenUsers={() => go("users")} />}
          {page === "users" && <Users query={query} onQueryChange={setQuery} />}
          {page === "projects" && (
            <Projects creating={newProject} onCreatingChange={setNewProject} />
          )}
          {page === "new" && <NewProject />}
          {page === "settings" && <Settings />}
        </div>
      </AppShell>

      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        commands={commands}
        placeholder="Search pages and actions…"
      />

      <Tour
        open={tour}
        onOpenChange={setTour}
        steps={[
          { title: "Welcome to Acme admin", description: "A quick look around: three stops." },
          {
            target: "#main-nav",
            title: "Navigation",
            description: "Every page lives here. Collapse it to an icon rail from the header.",
            placement: "right",
          },
          {
            target: "#search-button",
            title: "Jump anywhere",
            description: "Press Ctrl K to search pages and run actions.",
            placement: "bottom",
          },
        ]}
      />
    </>
  );
}
