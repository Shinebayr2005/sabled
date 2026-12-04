interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
}

const menuItems = [
  {
    title: "Getting Started",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    items: [
      { id: "introduction", label: "Introduction" },
      { id: "installation", label: "Installation" },
      { id: "theming", label: "Theming" },
    ],
  },
  {
    title: "Form",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    ),
    items: [
      { id: "button", label: "Button" },
      { id: "input", label: "Input" },
      { id: "textarea", label: "Textarea" },
      { id: "select", label: "Select" },
      { id: "checkbox", label: "Checkbox" },
      { id: "radio", label: "Radio" },
    ],
  },
  {
    title: "Data Display",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
        />
      </svg>
    ),
    items: [
      { id: "card", label: "Card" },
      { id: "badge", label: "Badge" },
      { id: "avatar", label: "Avatar" },
      { id: "tooltip", label: "Tooltip" },
    ],
  },
  {
    title: "Feedback",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
    ),
    items: [
      { id: "modal", label: "Modal" },
      { id: "message", label: "Message" },
      { id: "confirm", label: "Confirm" },
      { id: "progress", label: "Progress" },
      { id: "spinner", label: "Spinner" },
    ],
  },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, isOpen }) => {
  return (
    <aside
      id="docs-sidebar"
      aria-label="Documentation"
      inert={!isOpen}
      className={`fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200/80 overflow-y-auto transition-transform duration-300 z-40 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <nav className="p-3 pb-8">
        {menuItems.map((section) => (
          <div key={section.title} className="mb-5">
            {/* Section header */}
            <div className="flex items-center gap-1.5 px-2.5 mb-1.5">
              <span className="text-gray-400">{section.icon}</span>
              <h3 className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">
                {section.title}
              </h3>
            </div>

            {/* Items */}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={() => onNavigate(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-all duration-150 flex items-center gap-2 ${
                        isActive
                          ? "bg-indigo-600 text-white font-medium shadow-sm shadow-indigo-600/20"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white/70 shrink-0" />
                      )}
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
