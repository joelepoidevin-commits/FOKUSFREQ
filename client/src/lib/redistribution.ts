import dayjs from "dayjs";
import type { Session, Category } from "@shared/schema";

export function rebalance(deltaMinutes: number, sessionsIn: Session[], categories: Category[]): Session[] {
  if (!deltaMinutes) return sessionsIn;

  const sessions = [...sessionsIn].sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf());
  const now = dayjs();
  const isAfterNow = (s: Session) => dayjs(s.start).isAfter(now);

  const isProtected = (s: Session) => {
    const cat = categories.find((c) => c.id === s.categoryId);
    return !!cat?.protected || !!s.locked || !s.soft;
  };

  if (deltaMinutes > 0) {
    // Overrun: free time from future, non-protected sessions
    let remain = deltaMinutes;
    for (let i = 0; i < sessions.length && remain > 0; i++) {
      const s = sessions[i];
      if (!isAfterNow(s)) continue;
      if (isProtected(s)) continue;

      const maxTrim = Math.min(Math.floor(s.plannedMinutes * 0.25), 15, remain);
      if (maxTrim > 0) {
        sessions[i] = {
          ...s,
          plannedMinutes: s.plannedMinutes - maxTrim,
          end: dayjs(s.end).subtract(maxTrim, "minute").toISOString(),
        };
        remain -= maxTrim;
      }
      if (remain > 0 && s.splittable && s.plannedMinutes > 15) {
        const moveSlice = Math.min(s.plannedMinutes - 15, remain);
        sessions[i] = {
          ...s,
          plannedMinutes: s.plannedMinutes - moveSlice,
          end: dayjs(s.end).subtract(moveSlice, "minute").toISOString(),
        };
        remain -= moveSlice;
      }
    }
    return sessions;
  } else {
    // Underrun: pull the next session forward (simple model)
    let extra = Math.abs(deltaMinutes);
    for (let i = 0; i < sessions.length && extra > 0; i++) {
      const s = sessions[i];
      if (!isAfterNow(s)) continue;
      const duration = dayjs(s.end).diff(dayjs(s.start), "minute");
      const newStart = dayjs().add(1, "minute");
      sessions[i] = {
        ...s,
        start: newStart.toISOString(),
        end: newStart.add(duration, "minute").toISOString(),
      };
      extra = 0;
    }
    return sessions;
  }
}
