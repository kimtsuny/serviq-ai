import { Bell } from "lucide-react";

export function NotificationsButton() {
  return (
    <button
      type="button"
      aria-label="الإشعارات — توجد إشعارات غير مقروءة"
      title="الإشعارات"
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-dashboard-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <Bell className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
      <span
        className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-surface"
        aria-hidden="true"
      />
    </button>
  );
}
