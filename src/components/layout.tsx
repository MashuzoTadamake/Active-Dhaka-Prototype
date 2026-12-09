import { NotificationCenter } from "./notification-center";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Compass,
  UsersRound,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-context";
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

function ProfileSwitcher() {
  const {
    account,
    role,
    profile,
    activeChildId,
    childProfiles,
    setActiveChild,
    ageOverride,
    setAgeOverride,
  } = useDemo();
  return (
    <div className="profile-preview-bar">
      <div className="site-container profile-preview-inner">
        <div className="profile-preview-title">
          <UsersRound size={20} />
          <div>
            <strong>{account ? profile.displayName : "Guest discovery"}</strong>
            <span>
              {account
                ? `Fictional profile · age ${profile.age}`
                : "Enter an age to see suitable activities"}
            </span>
          </div>
        </div>
        {role === "guardian" && (
          <div className="profile-switch-field">
            <label htmlFor="active-child">Exploring for</label>
            <select
              id="active-child"
              value={activeChildId}
              onChange={(event) => setActiveChild(event.target.value)}
            >
              <option value="">Yourself</option>
              {childProfiles.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.firstName} · age {child.age}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="profile-switch-field">
          <label htmlFor="temporary-age">
            {account ? "Temporary age override" : "Guest age"}
          </label>
          <input
            id="temporary-age"
            type="number"
            min="0"
            max="120"
            inputMode="numeric"
            value={ageOverride}
            placeholder={account ? String(profile.age) : "Enter age"}
            onChange={(event) => setAgeOverride(event.target.value)}
          />
          {ageOverride &&
            (!/^\d+$/.test(ageOverride) || Number(ageOverride) > 120) && (
              <small role="status">Enter a whole age from 0 to 120.</small>
            )}
        </div>
        {account && ageOverride && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAgeOverride("")}
          >
            Use profile age
          </Button>
        )}
        {account && (
          <Link className="text-link profile-manage-link" to="/profile">
            View profile <ArrowUpRight size={15} />
          </Link>
        )}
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
  const {
    role,
    account,
    profile,
    canParticipate,
    storageNotice,
    activityNotice,
  } = useDemo();
  const menuButton = useRef<HTMLDivElement>(null);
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
      "/login": "Sign In",
      "/register": "Sign Up",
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
            <span className="demo-dot" />
            Demo Mode{" "}
            <span className="demo-bar-note">
              An academic prototype with fictional listings.
            </span>
          </p>
          {account ? (
            <Link className="text-link" to="/login">
              Demo session
            </Link>
          ) : (
            <div className="mobile-auth-links">
              <Link className="text-link" to="/login">
                Sign In
              </Link>
              <Link className="text-link" to="/register">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
      <header
        className="header"
        onKeyDown={(event) => {
          if (event.key === "Escape" && menuOpen) {
            setMenuOpen(false);
            menuButton.current?.querySelector("button")?.focus();
          }
        }}
      >
        <div className="site-container header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions" ref={menuButton}>
            {canParticipate && (
              <NotificationCenter key={`${profile.id}:${location.pathname}`} />
            )}
            {account ? (
              <>
                <Button variant="ghost" className="profile-link" asChild>
                  <Link to="/profile">My profile</Link>
                </Button>
                <Button asChild className="dashboard-link">
                  <Link to={role ? roleRoutes[role] : "/profile"}>
                    My dashboard <ArrowUpRight />
                  </Link>
                </Button>
              </>
            ) : (
              <div className="desktop-auth-links">
                <Button asChild variant="outline">
                  <Link to="/register">Sign Up</Link>
                </Button>
                <Button asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "mobile-navigation" : undefined}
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
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => {
                  setMenuOpen(false);
                  if (location.pathname === to)
                    mainRef.current?.focus({ preventScroll: true });
                }}
              >
                {label}
                <ArrowUpRight size={16} />
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      {location.pathname !== "/login" && location.pathname !== "/register" && (
        <ProfileSwitcher />
      )}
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
