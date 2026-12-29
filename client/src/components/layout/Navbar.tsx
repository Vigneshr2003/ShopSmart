import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  HELP_MENU_ITEMS,
  MEGA_MENUS,
} from "../../data/navigation";
import { MOTION_EASE } from "../../config/motion";
import { useIntroStatus } from "../../hooks/useIntroContext";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import type { Department } from "../../types/category.types";
import { BrandWordmark } from "../common/BrandWordmark";
import { Container } from "../common/Container";
import { AccountDropdown } from "./AccountDropdown";
import { DesktopMegaMenu } from "./DesktopMegaMenu";
import { HelpDropdown } from "./HelpDropdown";
import { MobileMenu } from "./MobileMenu";
import { SearchOverlay } from "./SearchOverlay";

type ActiveMenu = Department | "help" | "account" | null;

export function Navbar() {
  const { introComplete } = useIntroStatus();
  const { isAuthenticated } = useAuth();
  const { itemCount } = useCart();
  const { pathname } = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const closeTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  const visibleMenu: ActiveMenu = openMenuPath === pathname ? activeMenu : null;
  const isMobileMenuOpen = mobileOpenPath === pathname;

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(
    (menu: Exclude<ActiveMenu, null>) => {
      cancelCloseTimer();
      setActiveMenu(menu);
      setOpenMenuPath(pathname);
    },
    [cancelCloseTimer, pathname],
  );

  const scheduleCloseMenu = useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
      setOpenMenuPath(null);
    }, 150);
  }, [cancelCloseTimer]);

  const closeAllMenus = useCallback(() => {
    cancelCloseTimer();
    setActiveMenu(null);
    setOpenMenuPath(null);
  }, [cancelCloseTimer]);

  // Clean up any pending hover timer on unmount.
  useEffect(() => cancelCloseTimer, [cancelCloseTimer]);

  // Subtle elevated surface after scrolling past the hero top.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on Escape or outside click.
  useEffect(() => {
    if (!visibleMenu) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAllMenus();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        closeAllMenus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [visibleMenu, closeAllMenus]);

  const activeMegaConfig =
    visibleMenu === "men" || visibleMenu === "women"
      ? MEGA_MENUS[visibleMenu]
      : null;

  const isMenActive = pathname === "/men" || pathname.startsWith("/men/");
  const isWomenActive = pathname === "/women" || pathname.startsWith("/women/");

  return (
    <>
      <motion.header
        ref={navRef}
        initial={{ y: -20, opacity: 0 }}
        animate={introComplete ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
        transition={{ duration: 0.48, ease: MOTION_EASE.editorial }}
        className={`sticky top-0 z-30 border-b transition-colors duration-300 ${
          isScrolled || visibleMenu
            ? "border-border bg-ivory/96 backdrop-blur-md"
            : "border-border/60 bg-ivory/90 backdrop-blur-sm"
        }`}
      >
        <Container>
          <div className="grid h-navbar grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-6">
            {/* Left: Mobile Menu Trigger / Desktop Brand Wordmark */}
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setMobileOpenPath(pathname)}
                aria-label="Open navigation menu"
                aria-expanded={isMobileMenuOpen}
                className="inline-flex h-11 w-11 -ml-2 cursor-pointer items-center justify-center text-charcoal transition-colors hover:text-olive lg:hidden"
              >
                <Menu size={22} strokeWidth={1.5} />
              </button>

              <Link
                to="/"
                aria-label="ShopSmart Home"
                className="hidden lg:inline-flex"
                onClick={closeAllMenus}
              >
                <BrandWordmark size="md" />
              </Link>
            </div>

            {/* Centre: Mobile Wordmark / Desktop Navigation Links */}
            <div className="flex items-center justify-center">
              <Link
                to="/"
                aria-label="ShopSmart Home"
                className="lg:hidden"
              >
                <BrandWordmark size="md" />
              </Link>

              <nav
                aria-label="Primary navigation"
                className="hidden items-center gap-7 xl:gap-9 lg:flex"
              >
                <DesktopTextLink to="/" label="Home" end onClick={closeAllMenus} />

                {/* Men Mega Menu Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => openMenu("men")}
                  onMouseLeave={scheduleCloseMenu}
                >
                  <button
                    type="button"
                    aria-expanded={visibleMenu === "men"}
                    aria-haspopup="true"
                    onClick={() =>
                      visibleMenu === "men" ? closeAllMenus() : openMenu("men")
                    }
                    className={`group relative inline-flex cursor-pointer items-center gap-1 py-2 text-[0.86rem] font-medium transition-colors duration-200 ${
                      isMenActive || visibleMenu === "men"
                        ? "text-olive"
                        : "text-charcoal hover:text-olive"
                    }`}
                  >
                    <span>Men</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${
                        visibleMenu === "men" ? "rotate-180" : ""
                      }`}
                    />
                    <NavUnderline active={isMenActive || visibleMenu === "men"} />
                  </button>
                </div>

                {/* Women Mega Menu Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => openMenu("women")}
                  onMouseLeave={scheduleCloseMenu}
                >
                  <button
                    type="button"
                    aria-expanded={visibleMenu === "women"}
                    aria-haspopup="true"
                    onClick={() =>
                      visibleMenu === "women" ? closeAllMenus() : openMenu("women")
                    }
                    className={`group relative inline-flex cursor-pointer items-center gap-1 py-2 text-[0.86rem] font-medium transition-colors duration-200 ${
                      isWomenActive || visibleMenu === "women"
                        ? "text-olive"
                        : "text-charcoal hover:text-olive"
                    }`}
                  >
                    <span>Women</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${
                        visibleMenu === "women" ? "rotate-180" : ""
                      }`}
                    />
                    <NavUnderline active={isWomenActive || visibleMenu === "women"} />
                  </button>
                </div>

                <DesktopTextLink to="/about" label="About" onClick={closeAllMenus} />

                {/* Help Compact Dropdown Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => openMenu("help")}
                  onMouseLeave={scheduleCloseMenu}
                >
                  <button
                    type="button"
                    aria-expanded={visibleMenu === "help"}
                    aria-haspopup="menu"
                    onClick={() =>
                      visibleMenu === "help" ? closeAllMenus() : openMenu("help")
                    }
                    className={`group relative inline-flex cursor-pointer items-center gap-1 py-2 text-[0.86rem] font-medium transition-colors duration-200 ${
                      visibleMenu === "help"
                        ? "text-olive"
                        : "text-charcoal hover:text-olive"
                    }`}
                  >
                    <span>Help</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${
                        visibleMenu === "help" ? "rotate-180" : ""
                      }`}
                    />
                    <NavUnderline active={visibleMenu === "help"} />
                  </button>

                  <HelpDropdown
                    isOpen={visibleMenu === "help"}
                    items={HELP_MENU_ITEMS}
                    onClose={closeAllMenus}
                  />
                </div>
              </nav>
            </div>

            {/* Right: Utility Icon Actions */}
            <div className="flex items-center justify-end gap-0.5 sm:gap-1.5">
              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  setIsSearchOpen(true);
                }}
                aria-label="Open search"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-charcoal transition-all duration-200 hover:-translate-y-0.5 hover:bg-charcoal/5 hover:text-olive"
              >
                <Search size={19} strokeWidth={1.55} />
              </button>

              {/* Account Hover / Click Dropdown */}
              <div
                className="relative hidden lg:block"
                onMouseEnter={() => openMenu("account")}
                onMouseLeave={scheduleCloseMenu}
              >
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={visibleMenu === "account"}
                  aria-haspopup="menu"
                  onClick={() =>
                    visibleMenu === "account"
                      ? closeAllMenus()
                      : openMenu("account")
                  }
                  className={`relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:bg-charcoal/5 hover:text-olive ${
                    visibleMenu === "account" ? "text-olive" : "text-charcoal"
                  }`}
                >
                  <User size={19} strokeWidth={1.55} />
                  {isAuthenticated && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 h-2 w-2 rounded-full bg-olive ring-2 ring-ivory"
                    />
                  )}
                </button>

                <AccountDropdown
                  isOpen={visibleMenu === "account"}
                  onClose={closeAllMenus}
                />
              </div>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                onClick={closeAllMenus}
                className="hidden h-10 w-10 items-center justify-center rounded-full text-charcoal transition-all duration-200 hover:-translate-y-0.5 hover:bg-charcoal/5 hover:text-olive lg:inline-flex"
              >
                <Heart size={19} strokeWidth={1.55} />
              </Link>

              <Link
                to="/cart"
                aria-label={
                  itemCount > 0
                    ? `Shopping bag, ${itemCount} item${itemCount === 1 ? "" : "s"}`
                    : "Shopping bag"
                }
                onClick={closeAllMenus}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-charcoal transition-all duration-200 hover:-translate-y-0.5 hover:bg-charcoal/5 hover:text-olive"
              >
                <ShoppingBag size={19} strokeWidth={1.55} />
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE.editorial }}
                    className="absolute top-1 right-1 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-olive px-1 text-[0.62rem] font-semibold leading-none text-ivory tabular-nums ring-2 ring-ivory"
                  >
                    {itemCount > 99 ? "99+" : itemCount}
                  </motion.span>
                )}
              </Link>
            </div>
          </div>
        </Container>

        {/* Full-width Desktop Mega Menu */}
        <DesktopMegaMenu
          menu={activeMegaConfig}
          onClose={closeAllMenus}
          onPointerEnter={cancelCloseTimer}
          onPointerLeave={scheduleCloseMenu}
        />
      </motion.header>

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setMobileOpenPath(null)}
        menMenu={MEGA_MENUS.men}
        womenMenu={MEGA_MENUS.women}
        helpItems={HELP_MENU_ITEMS}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}

interface DesktopTextLinkProps {
  readonly to: string;
  readonly label: string;
  readonly end?: boolean;
  readonly onClick: () => void;
}

function DesktopTextLink({ to, label, end, onClick }: DesktopTextLinkProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `group relative py-2 text-[0.86rem] font-medium transition-colors duration-200 ${
          isActive ? "text-olive" : "text-charcoal hover:text-olive"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span>{label}</span>
          <NavUnderline active={isActive} />
        </>
      )}
    </NavLink>
  );
}

function NavUnderline({ active }: { readonly active: boolean }) {
  return (
    <>
      {active && (
        <motion.span
          layoutId="navbar-active-underline"
          transition={{ duration: 0.28, ease: MOTION_EASE.editorial }}
          className="absolute inset-x-0 bottom-0.5 h-[1.5px] bg-olive"
        />
      )}
      {!active && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-olive transition-transform duration-200 group-hover:scale-x-100"
        />
      )}
    </>
  );
}
