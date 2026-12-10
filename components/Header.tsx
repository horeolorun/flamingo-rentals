"use client";

import Image from "next/image";
import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import {
  useEffect,
  useState,
} from "react";
import { Menu, Package, X } from "lucide-react";

type CurrentUser = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: "CUSTOMER" | "VENDOR";
};

type CustomerNavTarget =
  | "explore"
  | "vendors"
  | "bundles"
  | "profile"
  | "how-it-works";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

 const [user, setUser] = useState<CurrentUser | null>(null);
const [isLoading, setIsLoading] = useState(true);
const [isSigningOut, setIsSigningOut] = useState(false);
const [activeSection, setActiveSection] = useState("");
const [cartCount, setCartCount] = useState(0);
const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);

const isMobileMenuOpen = menuOpenPath === pathname;

function toggleMobileMenu() {
  setMenuOpenPath((current) => (current === pathname ? null : pathname));
}

function closeMobileMenu() {
  setMenuOpenPath(null);
}

// LOAD AND REFRESH CART COUNT
useEffect(() => {
  if (isLoading) return;

  async function loadCartCount() {
    if (user && user.role !== "CUSTOMER") {
      setCartCount(0);
      return;
    }

    try {
      const response = await fetch("/api/cart", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        setCartCount(0);
        return;
      }

      const result = await response.json();

      setCartCount(
        typeof result.data?.itemCount === "number"
          ? result.data.itemCount
          : 0
      );
    } catch (error) {
      console.error("Cart count error:", error);
    }
  }

  loadCartCount();

  // Refresh after an item is added or removed.
  window.addEventListener("flamingo:cart-updated", loadCartCount);

  // Refresh when the customer returns to the tab.
  window.addEventListener("focus", loadCartCount);

  return () => {
    window.removeEventListener("flamingo:cart-updated", loadCartCount);
    window.removeEventListener("focus", loadCartCount);
  };
}, [isLoading, user, pathname]);

  /*
    LOAD CURRENT USER
  */
  useEffect(() => {
    async function loadCurrentUser() {
      setIsLoading(true);

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();

        if (data.authenticated && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Header session error:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadCurrentUser();
  }, [pathname]);

  /*
    TRACK HOMEPAGE HASH

    Examples:
    #explore
    #how-it-works
  */
  useEffect(() => {
    function updateActiveSection() {
      setActiveSection(window.location.hash);
    }

    updateActiveSection();

    window.addEventListener("hashchange", updateActiveSection);

    return () => {
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, [pathname]);

  /*
    SIGN OUT
  */
  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        console.error("Unable to sign out");
        return;
      }

      setUser(null);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      setIsSigningOut(false);
    }
  }

  /*
    CUSTOMER + PUBLIC
    ACTIVE NAVIGATION STYLE
  */
  function customerNavClass(target: CustomerNavTarget) {
    let active = false;

    if (target === "explore" && pathname === "/") {
      active = activeSection === "" || activeSection === "#explore";
    }

    if (target === "vendors") {
      active = pathname.startsWith("/customer/vendors");
    }

    if (target === "bundles") {
      active = pathname.startsWith("/customer/bundles");
    }

    if (target === "profile") {
      active =
        pathname.startsWith("/customer/account") ||
        pathname.startsWith("/customer/settings");
    }

    if (target === "how-it-works" && pathname === "/") {
      active = activeSection === "#how-it-works";
    }

    return active
      ? "group flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary shadow-sm ring-1 ring-primary/20 transition"
      : "group flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-white hover:text-primary hover:shadow-sm";
  }

  /*
    VENDOR ACTIVE
    NAVIGATION STYLE
  */
  function vendorNavClass(href: string) {
    const active = pathname.startsWith(href);

    return active
      ? "rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary shadow-sm ring-1 ring-primary/20 transition"
      : "rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-primary/5 hover:text-primary";
  }

  /*
    CART ACTIVE STYLE
  */
  function cartClass() {
    const active = pathname.startsWith("/customer/cart");

    return active
      ? "relative flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20 transition"
      : "relative flex h-11 w-11 items-center justify-center rounded-xl text-gray-600 transition hover:bg-primary/5 hover:text-primary";
  }

  function mobileNavItemClass(active: boolean) {
    return active
      ? "flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary ring-1 ring-primary/20 transition"
      : "flex min-h-[44px] w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-primary/5 hover:text-primary";
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        
        {/* LOGO */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center"
        >
          <Image
            src="/logo.png"
            alt="Flamingo Events & Rentals Logo"
            width={160}
            height={50}
            className="h-9 w-auto object-contain sm:h-12"
            priority
          />
        </Link>

        {/* ========================= */}
        {/* PUBLIC NAV - LOGGED OUT */}
        {/* ========================= */}
        {!isLoading && !user && (
          <nav className="hidden flex-1 items-center justify-center md:flex">
            <div className="flex items-center rounded-2xl border border-primary/10 bg-primary/5 p-1.5 shadow-sm">
              {/* EXPLORE */}
              <Link href="/#explore" className={customerNavClass("explore")}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"
                  />
                </svg>
                Explore
              </Link>

              {/* VENDORS */}
              <Link href="/customer/vendors" className={customerNavClass("vendors")}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 10h16M5 10l1-5h12l1 5M6 10v9h12v-9M9 19v-5h6v5"
                  />
                </svg>
                Vendors
              </Link>

              {/* PACKAGES */}
              <Link href="/customer/bundles" className={customerNavClass("bundles")}>
                <Package
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                />
                Packages
              </Link>

              {/* HOW IT WORKS */}
              <Link href="/#how-it-works" className={customerNavClass("how-it-works")}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 11v5M12 8h.01"
                  />
                </svg>
                How it works
              </Link>
            </div>
          </nav>
        )}

        {/* ========================= */}
        {/* CUSTOMER NAV */}
        {/* ========================= */}
        {!isLoading && user?.role === "CUSTOMER" && (
          <nav className="hidden flex-1 items-center justify-center md:flex">
            <div className="flex items-center rounded-2xl border border-primary/10 bg-primary/5 p-1.5 shadow-sm">
              {/* EXPLORE */}
              <Link href="/#explore" className={customerNavClass("explore")}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"
                  />
                </svg>
                Explore
              </Link>

              {/* VENDORS */}
              <Link href="/customer/vendors" className={customerNavClass("vendors")}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 10h16M5 10l1-5h12l1 5M6 10v9h12v-9M9 19v-5h6v5"
                  />
                </svg>
                Vendors
              </Link>

              {/* PACKAGES */}
              <Link href="/customer/bundles" className={customerNavClass("bundles")}>
                <Package
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                />
                Packages
              </Link>

              {/* PROFILE */}
              <Link href="/customer/account" className={customerNavClass("profile")}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition group-hover:scale-110"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 20c.8-4 3.2-6 7.5-6s6.7 2 7.5 6"
                  />
                </svg>
                Profile
              </Link>
            </div>
          </nav>
        )}

        {/* ========================= */}
        {/* VENDOR NAV */}
        {/* ========================= */}
        {!isLoading && user?.role === "VENDOR" && (
          <nav className="hidden flex-1 items-center justify-center gap-2 md:flex">
            <Link
              href="/vendor/dashboard"
              className={vendorNavClass("/vendor/dashboard")}
            >
              Dashboard
            </Link>
            <Link
              href="/vendor/listings"
              className={vendorNavClass("/vendor/listings")}
            >
              Listings
            </Link>
            <Link
              href="/vendor/bookings"
              className={vendorNavClass("/vendor/bookings")}
            >
              Bookings
            </Link>
            <Link
              href="/vendor/messages"
              className={vendorNavClass("/vendor/messages")}
            >
              Messages
            </Link>
          </nav>
        )}

        {/* ========================= */}
        {/* RIGHT SIDE */}
        {/* ========================= */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
          
          {/* CUSTOMER / GUEST CART */}
          {!isLoading && (!user || user.role === "CUSTOMER") && (
            <Link
              href="/customer/cart"
              onClick={closeMobileMenu}
              aria-label="Booking cart"
              title="Booking cart"
              className={cartClass()}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L21 7H6"
                />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              {/* LIVE CART COUNT */}
              <span
                className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white"
                aria-label={`${cartCount} items in cart`}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            </Link>
          )}

          {/* LOADING */}
          {isLoading && (
            <div className="h-10 w-24 animate-pulse rounded-xl bg-gray-100 sm:w-28" />
          )}

          {/* ========================= */}
          {/* LOGGED OUT */}
          {/* ========================= */}
          {!isLoading && !user && (
            <>
              <Link
                href="/auth/login"
                className="hidden text-sm font-semibold text-gray-700 transition hover:text-primary sm:block"
              >
                Sign in
              </Link>
              <Link
                href="/auth/signup"
                onClick={closeMobileMenu}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-dark sm:px-5 sm:py-3 sm:text-sm"
              >
                Get started
              </Link>
            </>
          )}

          {/* ========================= */}
          {/* CUSTOMER */}
          {/* ========================= */}
          {!isLoading && user?.role === "CUSTOMER" && (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="hidden min-h-[44px] items-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-primary/20 hover:bg-primary/5 hover:text-primary disabled:opacity-50 md:inline-flex"
            >
              {isSigningOut ? "Signing out..." : "Sign Out"}
            </button>
          )}

          {/* ========================= */}
          {/* VENDOR */}
          {/* ========================= */}
          {!isLoading && user?.role === "VENDOR" && (
            <>
              <Link
                href="/vendor/profile"
                className={`hidden md:inline-flex ${vendorNavClass("/vendor/profile")}`}
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="hidden min-h-[44px] items-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-primary/20 hover:bg-primary/5 hover:text-primary disabled:opacity-50 md:inline-flex"
              >
                {isSigningOut ? "Signing out..." : "Sign Out"}
              </button>
            </>
          )}

          {/* MOBILE MENU BUTTON */}
          {!isLoading && (
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {!isLoading && isMobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden"
        >
          {!user && (
            <div className="space-y-1.5">
              <Link
                href="/#explore"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname === "/" &&
                    (activeSection === "" || activeSection === "#explore")
                )}
              >
                Explore
              </Link>
              <Link
                href="/customer/vendors"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/vendors")
                )}
              >
                Vendors
              </Link>
              <Link
                href="/customer/bundles"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/bundles")
                )}
              >
                Packages
              </Link>
              <Link
                href="/#how-it-works"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname === "/" && activeSection === "#how-it-works"
                )}
              >
                How it works
              </Link>

              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-gray-100 pt-3">
                <Link
                  href="/auth/login"
                  onClick={closeMobileMenu}
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-primary/30 hover:text-primary"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={closeMobileMenu}
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark"
                >
                  Get started
                </Link>
              </div>
            </div>
          )}

          {user?.role === "CUSTOMER" && (
            <div className="space-y-1.5">
              <Link
                href="/#explore"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname === "/" &&
                    (activeSection === "" || activeSection === "#explore")
                )}
              >
                Explore
              </Link>
              <Link
                href="/customer/vendors"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/vendors")
                )}
              >
                Vendors
              </Link>
              <Link
                href="/customer/bundles"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/bundles")
                )}
              >
                Packages
              </Link>
              <Link
                href="/customer/bookings"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/bookings")
                )}
              >
                My Bookings
              </Link>
              <Link
                href="/customer/account"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/account") ||
                    pathname.startsWith("/customer/settings")
                )}
              >
                Profile
              </Link>
              <Link
                href="/customer/cart"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/customer/cart")
                )}
              >
                Booking Cart ({cartCount})
              </Link>

              <div className="border-t border-gray-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    void handleSignOut();
                  }}
                  disabled={isSigningOut}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-primary/20 hover:bg-primary/5 hover:text-primary disabled:opacity-50"
                >
                  {isSigningOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            </div>
          )}

          {user?.role === "VENDOR" && (
            <div className="space-y-1.5">
              <Link
                href="/vendor/dashboard"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/vendor/dashboard")
                )}
              >
                Dashboard
              </Link>
              <Link
                href="/vendor/listings"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/vendor/listings")
                )}
              >
                Listings
              </Link>
              <Link
                href="/vendor/bookings"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/vendor/bookings")
                )}
              >
                Bookings
              </Link>
              <Link
                href="/vendor/availability"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/vendor/availability")
                )}
              >
                Availability
              </Link>
              <Link
                href="/vendor/messages"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/vendor/messages")
                )}
              >
                Messages
              </Link>
              <Link
                href="/vendor/profile"
                onClick={closeMobileMenu}
                className={mobileNavItemClass(
                  pathname.startsWith("/vendor/profile")
                )}
              >
                Profile
              </Link>

              <div className="border-t border-gray-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    void handleSignOut();
                  }}
                  disabled={isSigningOut}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-primary/20 hover:bg-primary/5 hover:text-primary disabled:opacity-50"
                >
                  {isSigningOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}