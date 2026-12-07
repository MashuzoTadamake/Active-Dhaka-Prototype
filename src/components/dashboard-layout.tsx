import { useState } from "react";
import { useDemo } from "./demo-context";
import { Button } from "./ui/button";
import { NavLink, Outlet } from "react-router-dom";
import {
  Bookmark,
  Building2,
  LayoutDashboard,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";

export function DashboardLayout() {
  const { resetDemo, demoVersion } = useDemo();
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div className="site-container dashboard-shell">
      <aside className="dashboard-nav">
        <p>Your demo workspace</p>
        <nav aria-label="Workspace navigation">
          <NavLink to="/my-activities">
            <Bookmark size={18} />
            My activities
          </NavLink>
          <NavLink to="/profile">
            <UserRound size={18} />
            Profile & guardian
          </NavLink>
          <NavLink to="/organizer">
            <Building2 size={18} />
            Organizer dashboard
          </NavLink>
          <NavLink to="/admin">
            <LayoutDashboard size={18} />
            Admin dashboard
          </NavLink>
        </nav>
        <div className="dashboard-reset">
          {confirmReset ? (
            <div>
              <p>
                Restore the original demo listings and profiles? This clears
                custom listings, review decisions, saves, and interests in this
                browser.
              </p>
              <div className="workflow-actions">
                <Button
                  size="sm"
                  onClick={() => {
                    resetDemo();
                    setConfirmReset(false);
                  }}
                >
                  Restore demo examples
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel reset
                </Button>
              </div>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setConfirmReset(true)}
            >
              Reset Demo Data
            </Button>
          )}
        </div>
        <div className="workspace-note">
          <Users size={21} />
          <strong>Every perspective, one demo.</strong>
          <p>
            All workspaces are open for presentation. The role switcher is a
            preview tool, not a sign-in.
          </p>
          <ShieldCheck size={17} />
        </div>
      </aside>
      <div className="dashboard-main">
        <Outlet key={demoVersion} />
      </div>
    </div>
  );
}
