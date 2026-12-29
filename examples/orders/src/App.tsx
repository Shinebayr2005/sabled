import { useState } from "react";
import {
  AppShell,
  Avatar,
  Button,
  CommandPalette,
  Dropdown,
  Kbd,
  Menu,
  ThemeToggle,
  confirm,
  message,
  type Command,
} from "sabled";
import { BoxIcon, GearIcon, HomeIcon, OrdersIcon, PeopleIcon, PlusIcon, SearchIcon } from "./icons";
import Customers from "./pages/Customers";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import Overview from "./pages/Overview";
import Products from "./pages/Products";
import Settings from "./pages/Settings";

const PAGES = [
  { key: "overview", label: "Самбар", icon: <HomeIcon /> },
  { key: "orders", label: "Захиалга", icon: <OrdersIcon /> },
  { key: "customers", label: "Харилцагч", icon: <PeopleIcon /> },
  { key: "products", label: "Бараа", icon: <BoxIcon /> },
  { key: "settings", label: "Тохиргоо", icon: <GearIcon /> },
];

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [page, setPage] = useState("overview");
  const [palette, setPalette] = useState(false);
  const [creating, setCreating] = useState(false);

  if (!user) return <Login onDone={setUser} />;

  const create = () => {
    setPage("orders");
    setCreating(true);
  };
  const commands: Command[] = [
    {
      key: "new",
      label: "Захиалга нэмэх",
      group: "Үйлдэл",
      icon: <PlusIcon />,
      keywords: ["шинэ"],
      onSelect: create,
    },
    ...PAGES.map((p) => ({ ...p, group: "Хуудас", onSelect: () => setPage(p.key) })),
  ];

  return (
    <>
      <AppShell
        sidebarWidth="14rem"
        header={
          <div className="flex w-full items-center gap-3 px-4">
            <span className="font-semibold tracking-tight">Захиалгын бүртгэл</span>
            <Button
              variant="outlined"
              size="sm"
              startContent={<SearchIcon size={16} />}
              endContent={<Kbd>Ctrl K</Kbd>}
              onClick={() => setPalette(true)}
              className="ms-4 max-md:hidden"
            >
              Хайх, шилжих
            </Button>
            <div className="ms-auto flex items-center gap-2">
              <ThemeToggle />
              <Dropdown
                aria-label="Хэрэглэгч"
                placement="bottom-end"
                items={[
                  { key: "settings", label: "Тохиргоо" },
                  { type: "divider", key: "d" },
                  { key: "logout", label: "Гарах", color: "danger" },
                ]}
                onAction={async (key) => {
                  if (key === "settings") setPage("settings");
                  else if (await confirm({ title: "Системээс гарах уу?", confirmText: "Гарах" })) {
                    setUser(null);
                    message.info("Та системээс гарлаа");
                  }
                }}
              >
                <button
                  type="button"
                  className="cursor-pointer rounded-full"
                  aria-label="Хэрэглэгч"
                >
                  <Avatar name={user} color="auto" size="sm" />
                </button>
              </Dropdown>
            </div>
          </div>
        }
        sidebar={
          <Menu
            aria-label="Үндсэн цэс"
            className="p-3"
            items={PAGES}
            selectedKey={page}
            onSelectedKeyChange={setPage}
          />
        }
        mobileNav={{ items: PAGES, selectedKey: page, onSelectedKeyChange: setPage }}
      >
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
          {page === "overview" && <Overview onOpenOrders={() => setPage("orders")} />}
          {page === "orders" && <Orders creating={creating} onCreatingChange={setCreating} />}
          {page === "customers" && <Customers />}
          {page === "products" && <Products />}
          {page === "settings" && <Settings email={user} />}
        </div>
      </AppShell>
      <CommandPalette
        commands={commands}
        open={palette}
        onOpenChange={setPalette}
        placeholder="Хуудас, үйлдэл хайх"
      />
    </>
  );
}
