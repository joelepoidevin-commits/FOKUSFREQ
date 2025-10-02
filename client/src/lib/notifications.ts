import dayjs from "dayjs";
import type { Session } from "@shared/schema";

export type NotificationPermissionStatus = "default" | "granted" | "denied";

export async function requestNotificationPermission(): Promise<NotificationPermissionStatus> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    console.warn("This browser does not support notifications");
    return "denied";
  }

  if (Notification.permission === "granted") {
    return "granted";
  }

  if (Notification.permission === "denied") {
    return "denied";
  }

  const permission = await Notification.requestPermission();
  return permission as NotificationPermissionStatus;
}

export function getNotificationPermission(): NotificationPermissionStatus {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }
  return Notification.permission as NotificationPermissionStatus;
}

export function showNotification(title: string, options?: NotificationOptions) {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return;
  }
  if (Notification.permission === "granted") {
    new Notification(title, {
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      ...options,
    });
  }
}

export interface ReminderSettings {
  enabled: boolean;
  minutesBefore: number;
  showOnStart: boolean;
}

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: true,
  minutesBefore: 5,
  showOnStart: true,
};

const SETTINGS_KEY = "adhd-me-reminder-settings";

export function getReminderSettings(): ReminderSettings {
  if (typeof window === "undefined") {
    return DEFAULT_SETTINGS;
  }
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error("Failed to load reminder settings", e);
  }
  return DEFAULT_SETTINGS;
}

export function saveReminderSettings(settings: ReminderSettings) {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

const activeTimers = new Map<string, number[]>();

export function clearSessionTimers(sessionId: string) {
  const timers = activeTimers.get(sessionId);
  if (timers) {
    timers.forEach((timerId) => clearTimeout(timerId));
    activeTimers.delete(sessionId);
  }
}

export function clearAllTimers() {
  activeTimers.forEach((timers) => {
    timers.forEach((timerId) => clearTimeout(timerId));
  });
  activeTimers.clear();
}

export function scheduleSessionReminder(session: Session, settings: ReminderSettings) {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return;
  }

  clearSessionTimers(session.id);

  if (!settings.enabled || Notification.permission !== "granted") {
    return;
  }

  const sessionStart = dayjs(session.start);
  const now = dayjs();
  const timers: number[] = [];

  const reminderTime = sessionStart.subtract(settings.minutesBefore, "minute");
  const msUntilReminder = reminderTime.diff(now);

  if (msUntilReminder > 0 && msUntilReminder < 24 * 60 * 60 * 1000) {
    const timerId = window.setTimeout(() => {
      showNotification(`Upcoming: ${session.title}`, {
        body: `Starting in ${settings.minutesBefore} minutes at ${sessionStart.format("h:mm A")}`,
        tag: `session-reminder-${session.id}`,
        requireInteraction: false,
      });
    }, msUntilReminder);
    timers.push(timerId);
  }

  if (settings.showOnStart) {
    const msUntilStart = sessionStart.diff(now);
    if (msUntilStart > 0 && msUntilStart < 24 * 60 * 60 * 1000) {
      const timerId = window.setTimeout(() => {
        showNotification(`Time to start: ${session.title}`, {
          body: `Your session is starting now!`,
          tag: `session-start-${session.id}`,
          requireInteraction: true,
        });
      }, msUntilStart);
      timers.push(timerId);
    }
  }

  if (timers.length > 0) {
    activeTimers.set(session.id, timers);
  }
}

export function scheduleAllReminders(sessions: Session[], settings: ReminderSettings) {
  clearAllTimers();
  
  sessions
    .filter((s) => s.status === "planned")
    .forEach((session) => scheduleSessionReminder(session, settings));
}
