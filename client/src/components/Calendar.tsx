import { useMemo } from "react";
import { Calendar as RBC, Views, Event } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { localizer } from "@/lib/calendar";
import { useStore } from "@/lib/store";
import { Session } from "@shared/schema";
import dayjs from "dayjs";

interface CalendarEvent extends Event {
  resource: Session & { color: string };
}

export default function Calendar() {
  const { sessions, categories, currentView, selectedDate, moveSession, startFocus } = useStore();

  const events: CalendarEvent[] = useMemo(() => {
    return sessions.map((s) => {
      const cat = categories.find((c) => c.id === s.categoryId);
      return {
        id: s.id,
        title: s.title,
        start: new Date(s.start),
        end: new Date(s.end),
        resource: { ...s, color: cat?.color ?? "#1f6feb" },
      };
    });
  }, [sessions, categories]);

  const eventPropGetter = (event: CalendarEvent) => {
    const isInProgress = event.resource.status === "in-progress";
    const isDone = event.resource.status === "done";
    const isOverdue = event.resource.status === "overdue";

    return {
      style: {
        backgroundColor: event.resource.color,
        border: "none",
        color: "#fff",
        borderLeft: `3px solid ${event.resource.color}`,
        opacity: isDone ? 0.6 : 1,
        animation: isInProgress ? "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" : "none",
        boxShadow: isOverdue ? "0 0 0 2px #ef4444" : "none",
      },
    };
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    if (event.resource.status === "in-progress") {
      startFocus(event.resource.id);
    }
  };

  const handleEventDrop = ({ event, start, end }: { event: CalendarEvent; start: Date; end: Date }) => {
    moveSession(event.resource.id, start, end);
  };

  const handleEventResize = ({ event, start, end }: { event: CalendarEvent; start: Date; end: Date }) => {
    moveSession(event.resource.id, start, end);
  };

  const formats = {
    timeGutterFormat: "h a",
    eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) => {
      return `${dayjs(start).format("h:mm")} - ${dayjs(end).format("h:mm a")}`;
    },
  };

  return (
    <div className="h-full">
      <RBC
        localizer={localizer}
        events={events}
        view={currentView === "day" ? Views.DAY : currentView === "week" ? Views.WEEK : Views.MONTH}
        date={selectedDate}
        onView={() => {}} // Controlled by our state
        onNavigate={() => {}} // Controlled by our state
        step={15}
        timeslots={4}
        min={new Date(0, 0, 0, 6, 0, 0)} // 6 AM
        max={new Date(0, 0, 0, 23, 0, 0)} // 11 PM
        onEventDrop={handleEventDrop}
        onEventResize={handleEventResize}
        onSelectEvent={handleSelectEvent}
        resizable
        draggableAccessor={() => true}
        eventPropGetter={eventPropGetter}
        formats={formats}
        style={{ height: "100%" }}
        data-testid="calendar-view"
      />
    </div>
  );
}
