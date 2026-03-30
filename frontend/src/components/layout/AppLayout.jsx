import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("donvidal-theme") === "dark";
  });

  useEffect(() => {
    const root = document.documentElement;

    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("donvidal-theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("donvidal-theme", "light");
    }
  }, [darkMode]);

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-slate-800 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 md:flex">
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-w-0 flex-1 overflow-x-hidden transition-all duration-300 ease-in-out">
        <Topbar
          onToggleSidebar={handleToggleSidebar}
          onOpenMobileSidebar={() => setSidebarOpen(true)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        />

        <main className="min-w-0 p-4 transition-all duration-300 ease-in-out sm:p-6 lg:p-8">
          <div className="animate-[fadeIn_.25s_ease]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;