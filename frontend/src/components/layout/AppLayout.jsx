import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("donvidal-theme") === "dark";
    }
    return false;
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
    <div className="min-h-screen bg-[#F8F5F0] text-slate-800 transition-colors duration-500 dark:bg-slate-950 dark:text-slate-100">
      {/* Fondo visual mejorado */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 blur-3xl animate-pulse dark:from-emerald-500/10 dark:to-teal-500/10" />
        <div className="absolute top-1/4 -right-40 h-80 w-80 rounded-full bg-gradient-to-br from-blue-500/15 to-indigo-500/15 blur-3xl dark:from-blue-500/10 dark:to-indigo-500/10" />
        <div className="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-gradient-to-br from-amber-500/15 to-orange-500/15 blur-3xl dark:from-amber-500/10 dark:to-orange-500/10" />
        <div className="absolute bottom-1/4 right-1/4 h-60 w-60 rounded-full bg-gradient-to-br from-purple-500/10 to-pink-500/10 blur-3xl dark:from-purple-500/5 dark:to-pink-500/5" />
      </div>

      <div className="relative min-h-screen md:flex">
        <Sidebar
          isOpen={sidebarOpen}
          isCollapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={handleToggleSidebar}
        />

        <div className="relative z-10 min-w-0 flex-1 overflow-x-hidden transition-all duration-300 ease-in-out">
          <Navbar
            onToggleSidebar={handleToggleSidebar}
            onOpenMobileSidebar={() => setSidebarOpen(true)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          />

          <main className="min-w-0 px-4 pb-6 pt-4 transition-all duration-300 ease-in-out sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-8">
            <div className="mx-auto w-full max-w-[1600px]">
              <div className="rounded-[28px] border border-white/40 bg-white/70 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-sm transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-6 lg:p-8">
                <div className="animate-[fadeIn_.35s_ease]">{children}</div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default AppLayout;