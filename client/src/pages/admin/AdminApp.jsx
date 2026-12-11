import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  CalendarHeart,
  LogOut,
  Menu,
  X,
  Store,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import AdminLogin from "./AdminLogin.jsx";
import { Spinner } from "../../components/ui.jsx";
import Dashboard from "./Dashboard.jsx";
import InventoryManager from "./InventoryManager.jsx";
import OrderManager from "./OrderManager.jsx";
import AppointmentsManager from "./AppointmentsManager.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { id: "inventory", label: "Inventory", icon: Package, path: "/admin/inventory" },
  { id: "orders", label: "Orders", icon: ClipboardList, path: "/admin/orders" },
  { id: "appointments", label: "Appointments", icon: CalendarHeart, path: "/admin/appointments" },
];

export default function AdminApp({ path, navigate }) {
  const { admin, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-cream-100">
        <Spinner label="Loading…" />
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin navigate={navigate} />;
  }

  // Resolve which admin page to render.
  let Page;
  let activeId = "dashboard";
  if (path === "/admin" || path === "/admin/dashboard") {
    Page = Dashboard;
  } else if (path === "/admin/inventory") {
    Page = InventoryManager;
    activeId = "inventory";
  } else if (path === "/admin/orders") {
    Page = OrderManager;
    activeId = "orders";
  } else if (path === "/admin/appointments") {
    Page = AppointmentsManager;
    activeId = "appointments";
  } else {
    Page = Dashboard;
  }

  function go(p) {
    setMobileOpen(false);
    navigate(p);
  }

  const NavItems = () => (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => go(item.path)}
            className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-gold-500 text-white" : "text-cream-200 hover:bg-taupe-700"
            }`}
          >
            <Icon size={18} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-cream-100">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 flex-col bg-taupe-900 text-cream-100 p-4 fixed inset-y-0 left-0">
        <div className="flex items-center gap-2 px-2 py-3 mb-4">
          <div className="grid place-items-center w-9 h-9 rounded-sm bg-gold-500 text-white">
            <Store size={18} />
          </div>
          <div>
            <p className="font-serif text-lg leading-tight">Maison Lumière</p>
            <p className="text-[10px] uppercase tracking-wider text-gold-400">Admin</p>
          </div>
        </div>
        <NavItems />
        <div className="mt-auto pt-4 border-t border-taupe-700">
          <div className="px-2 py-2 mb-2">
            <p className="text-sm font-medium text-cream-100">{admin.name}</p>
            <p className="text-xs text-cream-200/60">{admin.username}</p>
          </div>
          <button
            onClick={() => navigate("/")}
            className="w-full text-left text-xs text-cream-200/70 hover:text-cream-100 px-2 py-1.5"
          >
            ← View storefront
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-2 py-2 text-sm text-cream-200 hover:bg-taupe-700 rounded-sm"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-60 bg-taupe-900 text-cream-100 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="font-serif text-lg">Admin</span>
              <button onClick={() => setMobileOpen(false)} className="text-cream-200 p-1.5">
                <X size={18} />
              </button>
            </div>
            <NavItems />
            <button onClick={logout} className="mt-auto flex items-center gap-2 px-2 py-2 text-sm hover:bg-taupe-700 rounded-sm">
              <LogOut size={16} /> Sign out
            </button>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 md:ml-60 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between bg-taupe-900 text-cream-100 px-4 py-3">
          <button onClick={() => setMobileOpen(true)} className="p-2">
            <Menu size={20} />
          </button>
          <span className="font-serif">Admin</span>
          <div className="w-9" />
        </header>
        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
          <Page />
        </main>
      </div>
    </div>
  );
}
