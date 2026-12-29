import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { BrandLogo } from "./BrandLogo";

const NAV_ITEMS = [
  { label: "Overview", to: "/", icon: LayoutDashboard, end: true },
  { label: "Products", to: "/products", icon: ShoppingBag, end: false },
  { label: "Orders", to: "/orders", icon: Package, end: false },
  { label: "Inventory Alerts", to: "/inventory", icon: AlertTriangle, end: false },
  { label: "Customers", to: "/users", icon: Users, end: false },
  { label: "Payments", to: "/payments", icon: CreditCard, end: false },
] as const;

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Lock background scroll & support Escape key when mobile drawer is open.
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    void logout().then(() => navigate("/login", { replace: true }));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-charcoal text-ivory">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex h-14 items-center justify-between border-b border-ivory/10 px-4 sm:h-16 sm:px-5">
          <BrandLogo tone="light" />
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-ivory/75 hover:text-ivory lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mt-3 space-y-1 px-3 pb-4" aria-label="Admin navigation">
          {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 px-3.5 py-2.5 text-[0.86rem] font-medium transition-colors ${
                  isActive
                    ? "bg-olive text-ivory"
                    : "text-ivory/75 hover:bg-charcoal-soft hover:text-ivory"
                }`
              }
            >
              <Icon size={17} strokeWidth={1.65} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-ivory/10 p-4">
        <div className="mb-3 px-1">
          <p className="truncate text-[0.84rem] font-medium text-ivory">
            {user?.name}
          </p>
          <p className="truncate text-[0.72rem] text-ivory/55">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-ivory/20 px-3 py-2 text-[0.74rem] font-medium uppercase tracking-[0.1em] text-ivory/85 transition-colors hover:border-error hover:bg-error hover:text-ivory"
        >
          <LogOut size={14} strokeWidth={1.7} aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh overflow-x-clip bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div className="relative z-10 h-full w-72 max-w-[84vw] shadow-2xl">
            {sidebarContent}
          </div>
          <button
            type="button"
            aria-label="Close drawer backdrop"
            className="flex-1 cursor-pointer bg-charcoal/60 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-3 backdrop-blur-sm sm:h-16 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-border text-charcoal hover:border-charcoal lg:hidden"
            >
              <Menu size={19} />
            </button>
            <p className="label-caps truncate text-muted">
              ShopSmart Admin
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-[0.76rem] text-muted">
            <span className="h-2 w-2 rounded-full bg-emerald" />
            <span className="hidden sm:inline">{user?.name} · Admin</span>
            <span className="sm:hidden">Admin</span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] min-w-0 flex-1 p-3.5 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
