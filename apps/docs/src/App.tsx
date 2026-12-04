import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Introduction from "./pages/Introduction";
import Installation from "./pages/Installation";
import Theming from "./pages/Theming";
import ButtonDocs from "./pages/components/ButtonDocs";
import InputDocs from "./pages/components/InputDocs";
import SelectDocs from "./pages/components/SelectDocs";
import TextareaDocs from "./pages/components/TextareaDocs";
import CheckboxDocs from "./pages/components/CheckboxDocs";
import RadioDocs from "./pages/components/RadioDocs";
import CardDocs from "./pages/components/CardDocs";
import ModalDocs from "./pages/components/ModalDocs";
import MessageDocs from "./pages/components/MessageDocs";
import ConfirmDocs from "./pages/components/ConfirmDocs";
import TooltipDocs from "./pages/components/TooltipDocs";
import BadgeDocs from "./pages/components/BadgeDocs";
import AvatarDocs from "./pages/components/AvatarDocs";
import ProgressDocs from "./pages/components/ProgressDocs";
import SpinnerDocs from "./pages/components/SpinnerDocs";

const pages: Record<string, React.FC> = {
  introduction: Introduction,
  installation: Installation,
  theming: Theming,
  button: ButtonDocs,
  input: InputDocs,
  select: SelectDocs,
  textarea: TextareaDocs,
  checkbox: CheckboxDocs,
  radio: RadioDocs,
  card: CardDocs,
  modal: ModalDocs,
  message: MessageDocs,
  confirm: ConfirmDocs,
  tooltip: TooltipDocs,
  badge: BadgeDocs,
  avatar: AvatarDocs,
  progress: ProgressDocs,
  spinner: SpinnerDocs,
};

const getPageFromHash = () => {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  return hash && pages[hash] ? hash : "introduction";
};

const DESKTOP_QUERY = "(min-width: 1024px)";
const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

function App() {
  const [currentPage, setCurrentPage] = useState(getPageFromHash);
  // Open by default on desktop; on phones the sidebar would cover the content
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);

  // Sync URL hash → page state
  useEffect(() => {
    const onHashChange = () => {
      const page = getPageFromHash();
      setCurrentPage(page);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Follow the breakpoint: docked open on desktop, closed overlay on phones
  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e: MediaQueryListEvent) => setSidebarOpen(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // Close the overlay sidebar with Escape on small screens
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDesktop()) setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  // Keep the document title in sync for tabs, history and bookmarks
  useEffect(() => {
    const label = currentPage.charAt(0).toUpperCase() + currentPage.slice(1);
    document.title = `${label} · sabled`;
  }, [currentPage]);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0 });
    if (!isDesktop()) setSidebarOpen(false);
  };

  const PageComponent = pages[currentPage] || Introduction;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <div className="flex">
        <Sidebar currentPage={currentPage} onNavigate={handleNavigate} isOpen={sidebarOpen} />
        {/* Backdrop for the overlay sidebar on small screens */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 top-16 z-30 bg-gray-900/30 backdrop-blur-[1px] lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <main
          className={`flex-1 min-w-0 transition-[padding] duration-300 pt-16 min-h-screen ${sidebarOpen ? "lg:pl-64" : "pl-0"}`}
        >
          <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 md:px-10 md:py-12">
            <div key={currentPage} className="page-enter">
              <PageComponent />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
