import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Heart,
  Lock,
  LogOut,
  Package,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { MOTION_EASE } from "../../config/motion";
import { useAuth } from "../../hooks/useAuth";

interface AccountDropdownProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

const ACCOUNT_LINKS = [
  { label: "My Account", to: "/account", icon: User },
  { label: "Orders", to: "/orders", icon: Package },
  { label: "Wishlist", to: "/wishlist", icon: Heart },
] as const;

/**
 * Charcoal/Olive editorial Account popover matching HelpDropdown & DesktopMegaMenu.
 * - Signed out: shows Login / Sign up actions plus gated Wishlist & Orders links.
 * - Signed in: shows member greeting, direct links, and Sign out button.
 */
export function AccountDropdown({ isOpen, onClose }: AccountDropdownProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    void logout().then(() => {
      onClose();
      navigate("/");
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="menu"
          aria-label="Account menu"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.22, ease: MOTION_EASE.editorial }}
          className="absolute top-full right-0 z-40 mt-2 w-72 border border-charcoal-soft border-t-2 border-t-olive bg-charcoal p-4 text-ivory shadow-[0_24px_50px_-20px_rgba(32,34,31,0.5)]"
        >
          {isAuthenticated && user ? (
            <div className="border-b border-ivory/12 pb-3.5">
              <p className="editorial-label text-[0.62rem] text-olive-light">
                Signed in
              </p>
              <p className="mt-1 truncate font-display text-[1.12rem] font-semibold text-ivory">
                {user.name}
              </p>
              <p className="truncate text-[0.78rem] text-ivory/60">
                {user.email}
              </p>
            </div>
          ) : (
            <div className="border-b border-ivory/12 pb-4">
              <p className="font-display text-[1.12rem] font-semibold text-ivory">
                Welcome
              </p>
              <p className="mt-0.5 text-[0.78rem] leading-[1.45] text-ivory/65">
                Sign in to access your account, orders, and wishlist.
              </p>
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  role="menuitem"
                  onClick={onClose}
                  className="inline-flex min-h-[38px] items-center justify-center bg-olive px-3 text-[0.74rem] font-medium uppercase tracking-[0.09em] text-ivory transition-colors hover:bg-olive-light"
                >
                  Login
                </Link>
                <Link
                  to="/login?mode=signup"
                  role="menuitem"
                  onClick={onClose}
                  className="inline-flex min-h-[38px] items-center justify-center border border-ivory/35 px-3 text-[0.74rem] font-medium uppercase tracking-[0.09em] text-ivory transition-colors hover:border-ivory hover:bg-ivory hover:text-charcoal"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          )}

          {/* Account / Orders / Wishlist Links */}
          <div className="mt-2 space-y-0.5">
            {ACCOUNT_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  role="menuitem"
                  onClick={onClose}
                  className="group flex items-center justify-between gap-3 px-2.5 py-2.5 text-[0.88rem] text-ivory/88 transition-colors duration-150 hover:bg-charcoal-soft hover:text-olive-light"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      size={15}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="text-ivory/60 transition-colors group-hover:text-olive-light"
                    />
                    <span>{item.label}</span>
                  </span>

                  {isAuthenticated ? (
                    <ArrowRight
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-ivory/40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-olive-light"
                    />
                  ) : (
                    <Lock
                      size={12}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="text-ivory/38"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {isAuthenticated && (
            <div className="mt-2 border-t border-ivory/12 pt-2">
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="group flex w-full cursor-pointer items-center gap-2.5 px-2.5 py-2 text-left text-[0.85rem] text-ivory/75 transition-colors hover:bg-charcoal-soft hover:text-ivory"
              >
                <LogOut
                  size={15}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="text-ivory/55 group-hover:text-ivory"
                />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
