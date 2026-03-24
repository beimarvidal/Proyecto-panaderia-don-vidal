import { Link, useLocation } from "react-router-dom";

const menu = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/users", label: "Usuarios" },
  { path: "/products", label: "Productos" },
];

function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-4">
      <h2 className="text-2xl font-bold mb-8">Don Vidal</h2>

      <nav className="space-y-2">
        {menu.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block rounded-lg px-4 py-3 transition ${
              location.pathname === item.path
                ? "bg-amber-500 text-slate-900 font-semibold"
                : "hover:bg-slate-800"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;