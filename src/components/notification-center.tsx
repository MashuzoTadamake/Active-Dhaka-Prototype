import { useEffect, useId, useRef, useState } from "react";
import { Bell, X } from "lucide-react";
import { Link } from "react-router-dom";
import { reminderId } from "@/lib/deadline-reminders";
import { useDemo } from "./demo-context";
import { Button } from "./ui/button";

export function NotificationCenter() {
  const { notifications, profile, updateNotifications } = useDemo();
  const unread = notifications.filter((item) => !item.read).length;
  const [open, setOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (!area.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  return (
    <div
      ref={area}
      className="notification-center"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          setOpen(false);
          bell.current?.focus();
        }
      }}
    >
      <button
        ref={bell}
        type="button"
        className="notification-bell"
        aria-label={
          unread ? `Notifications, ${unread} unread` : "Notifications"
        }
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <Bell size={19} aria-hidden="true" />
        {unread > 0 && (
          <span className="notification-count" aria-hidden="true">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <section
          className="notification-panel"
          id={id}
          aria-labelledby={`${id}-title`}
        >
          <div className="notification-heading">
            <div>
              <h2 id={`${id}-title`}>Notifications</h2>
              <p>{profile.displayName}</p>
            </div>
            {unread > 0 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => updateNotifications("read")}
              >
                Mark all as read
              </Button>
            )}
          </div>
          {notifications.length ? (
            <ul className="notification-list">
              {notifications.map((item) => {
                const key = reminderId(item);
                return (
                  <li key={key}>
                    <Link
                      to={`/activities/${item.activityId}`}
                      className="notification-link"
                      onClick={() => {
                        if (!item.read) updateNotifications("read", key);
                        setOpen(false);
                      }}
                    >
                      {!item.read && <span className="sr-only">Unread. </span>}
                      <strong>{item.title}</strong>
                      <span>
                        Registration {item.label.replace(/^Closing/, "closes")}
                      </span>
                    </Link>
                    <div className="workflow-actions">
                      {!item.read && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => updateNotifications("read", key)}
                        >
                          Mark as read
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Dismiss reminder for ${item.title}`}
                        onClick={() => updateNotifications("dismiss", key)}
                      >
                        <X />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="notification-empty">
              No deadline reminders for this profile.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
