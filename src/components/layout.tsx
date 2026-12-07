import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Compass,
  FlaskConical,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-context";
import { isDemoRole, roleLabels } from "@/lib/demo-role";
import type { DemoRole } from "@/types";

export const roleRoutes: Record<DemoRole, string> = {
  participant: "/my-activities",
  guardian: "/profile",
  organizer: "/organizer",
  admin: "/admin",
};

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label="Active Dhaka home"
    >
      <span className="brand-symbol" aria-hidden="true">
        <ArrowUpRight />
        <ArrowDownLeft />
      </span>
      <span>
        active
        <span className="brand-dhaka">
          dhaka<span className="brand-dot">.</span>
        </span>
      </span>
    </Link>
  );
}

function RoleSwitcher() {
  const { role, setRole } = useDemo();
  const navigate = useNavigate();
  return (
    <div className="role-switcher">
      <FlaskConical size={14} aria-hidden="true" />
      <label htmlFor="demo-role">Demo view:</label>
      <div className="select-wrap">
        <select
          id="demo-role"
          value={role}
          onChange={(event) => {
            if (isDemoRole(event.target.value)) {
              setRole(event.target.value);
              navigate(roleRoutes[event.target.value]);
            }
          }}
        >
          {Object.entries(roleLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDown size={13} aria-hidden="true" />
      </div>
    </div>
  );
}

const navigation = [
  ["/", "Home"],
  ["/explore", "Explore activities"],
  ["/my-activities", "My activities"],
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { role, storageNotice, activityNotice } = useDemo();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    setMenuOpen(false);
    if (previousPath.current !== location.pathname) {
      window.scrollTo({ top: 0, behavior: "instant" });
      mainRef.current?.focus({ preventScroll: true });
      previousPath.current = location.pathname;
    }
    const titles: Record<string, string> = {
      "/": "Find your kind of active",
      "/explore": "Explore activities",
      "/my-activities": "My activities",
      "/profile": "Profile & guardian dashboard",
      "/organizer": "Organizer dashboard",
      "/admin": "Admin dashboard",
    };
    document.title = `${titles[location.pathname] ?? (location.pathname.startsWith("/activities/") ? "Activity details" : "Page not found")} | Active Dhaka`;
  }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="demo-bar">
        <div className="site-container demo-bar-inner">
          <p>
            <span className="demo-dot" />A city of possibilities.{" "}
            <span className="demo-bar-note">
              An academic prototype with fictional listings.
            </span>
          </p>
          <RoleSwitcher />
        </div>
      </div>
      <header className="header">
        <div className="site-container header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Button variant="ghost" className="profile-link" asChild>
              <Link to="/profile">My profile</Link>
            </Button>
            <Button asChild className="dashboard-link">
              <Link to={roleRoutes[role]}>
                My dashboard <ArrowUpRight />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <nav
            className="mobile-nav site-container"
            id="mobile-navigation"
            aria-label="Mobile navigation"
          >
            {[
              ...navigation,
              ["/profile", "Profile / guardian"],
              ["/organizer", "Organizer dashboard"],
              ["/admin", "Admin dashboard"],
            ].map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"}>
                {label}
                <ArrowUpRight size={16} />
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      {storageNotice && (
        <div className="storage-notice" role="status">
          {storageNotice}
        </div>
      )}
      <div className="sr-only" role="status" aria-live="polite">
        {activityNotice}
      </div>
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="site-container">
          <div className="footer-top">
            <div>
              <Brand light />
              <p>More than a city. A place to belong.</p>
            </div>
            <nav aria-label="Footer navigation">
              <Link to="/explore">Explore activities</Link>
              <Link to="/profile">Profile & guardian</Link>
              <Link to="/organizer">For organizers</Link>
              <Link to="/admin">Admin preview</Link>
            </nav>
            <span className="footer-location">
              <Compass size={18} /> Made for Dhaka.
            </span>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} Active Dhaka · Faculty presentation
              prototype
            </span>
            <span>
              Fictional data. No real bookings, accounts, or verification.
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
