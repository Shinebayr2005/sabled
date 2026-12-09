import { useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  Input,
  Tooltip,
  confirm,
  message,
  setTheme,
} from "sabled";
import Overview from "./pages/Overview";
import Settings from "./pages/Settings";
import Users from "./pages/Users";

type Page = "overview" | "users" | "settings";

const NAV: { id: Page; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Users" },
  { id: "settings", label: "Settings" },
];

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
const BellIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
  </svg>
);

export default function App() {
  const [page, setPage] = useState<Page>("users");
  const [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setTheme({ mode: dark ? "dark" : "light" });
  }, [dark]);

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-zinc-200 bg-white px-3 py-4 md:flex dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6 px-3 text-lg font-semibold tracking-tight">Acme admin</div>
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setPage(n.id)}
              aria-current={page === n.id ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                page === n.id
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800/60"
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900">
          <Input
            aria-label="Search"
            placeholder="Search users…"
            startContent={<SearchIcon />}
            value={query}
            onValueChange={(v) => {
              setQuery(v);
              if (v) setPage("users");
            }}
            clearable
            className="max-w-xs"
          />
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDark((d) => !d)}>
              {dark ? "Light" : "Dark"}
            </Button>
            <Tooltip content="3 unread">
              <Badge content={3} color="danger" size="sm">
                <Button iconOnly variant="ghost" aria-label="Notifications">
                  <BellIcon />
                </Button>
              </Badge>
            </Tooltip>
            <Dropdown
              aria-label="Account"
              placement="bottom-end"
              items={[
                { key: "profile", label: "Profile" },
                { key: "settings", label: "Settings" },
                { type: "divider" },
                { key: "logout", label: "Log out", color: "danger" },
              ]}
              onAction={async (key) => {
                if (key === "settings" || key === "profile") setPage("settings");
                if (key === "logout") {
                  const ok = await confirm({
                    title: "Log out?",
                    content: "You will need to sign in again.",
                  });
                  if (ok) message.info("Logged out (not really)");
                }
              }}
            >
              <button type="button" aria-label="Account menu" className="rounded-full">
                <Avatar name="Ada Lovelace" size="sm" color="primary" />
              </button>
            </Dropdown>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {page === "overview" && <Overview onOpenUsers={() => setPage("users")} />}
          {page === "users" && <Users query={query} onQueryChange={setQuery} />}
          {page === "settings" && <Settings />}
        </main>
      </div>
    </div>
  );
}
