import { useMemo, useState } from "react";
import { Calendar as RBC, Views, Event } from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import { localizer } from "@/lib/calendar";
import { useStore } from "@/lib/store";
import { SessionDetailsDialog } from "./SessionDetailsDialog";
import { CreateOptionsDialog } from "./CreateOptionsDialog";
import { Session } from "@shared/schema";
import dayjs from "dayjs";

interface CalendarEvent extends Event {
  resource: Session & { color: string; isBlocked?: boolean };
}

const DragAndDropCalendar = withDragAndDrop<CalendarEvent>(RBC);

export default function Calendar() {
  const { sessions, categories, currentView, selectedDate, moveSession, isTaskBlocked, calendarFilters } = useStore();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [clickedDate, setClickedDate] = useState<Date>(new Date());

  const events: CalendarEvent[] = useMemo(() => {
    // Filter sessions based on active filters
    const filteredSessions = sessions.filter((s) => {
      const isAppointment = s.notes?.startsWith("Event:") || s.notes?.startsWith("Appointment:");
      const hasGoal = !!(s.goalId || s.longTermGoalId);
      const isPlainTask = !hasGoal && !isAppointment;

      // A session should be shown if any matching filter is enabled
      const matchingFilters: boolean[] = [];
      
      if (isPlainTask) matchingFilters.push(calendarFilters.tasks);
      if (hasGoal && !isAppointment) {
        matchingFilters.push(calendarFilters.goals);
        matchingFilters.push(calendarFilters.tasksForGoals);
      }
      if (isAppointment) matchingFilters.push(calendarFilters.appointments);

      // Show the session if any matching filter is enabled
      return matchingFilters.length > 0 && matchingFilters.some(f => f);
    });

    return filteredSessions.map((s) => {
      const cat = categories.find((c) => c.id === s.categoryId);
      const blocked = isTaskBlocked(s.taskId);
      return {
        id: s.id,
        title: blocked ? `🔒 ${s.title}` : s.title,
        start: new Date(s.start),
        end: new Date(s.end),
        resource: { ...s, color: cat?.color ?? "#1f6feb", isBlocked: blocked },
      };
    });
  }, [sessions, categories, isTaskBlocked, calendarFilters]);

  const eventPropGetter = (event: CalendarEvent) => {
    const isInProgress = event.resource.status === "in-progress";
    const isDone = event.resource.status === "done";
    const isOverdue = event.resource.status === "overdue";
    const isBlocked = event.resource.isBlocked;

    return {
      style: {
        backgroundColor: event.resource.color,
        border: "none",
        color: "#fff",
        borderLeft: `3px solid ${event.resource.color}`,
        opacity: isDone ? 0.6 : isBlocked ? 0.7 : 1,
        animation: isInProgress ? "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" : "none",
        boxShadow: isOverdue ? "0 0 0 2px #ef4444" : isBlocked ? "0 0 0 2px #f59e0b" : "none",
      },
    };
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    console.log('[Calendar] Event selected:', event.resource.id, event.title);
    setSelectedSessionId(event.resource.id);
  };

  const handleEventDrop = ({ event, start, end }: { event: CalendarEvent; start: Date | string; end: Date | string }) => {
    const startDate = start instanceof Date ? start : new Date(start);
    const endDate = end instanceof Date ? end : new Date(end);
    moveSession(event.resource.id, startDate, endDate);
  };

  const handleEventResize = ({ event, start, end }: { event: CalendarEvent; start: Date | string; end: Date | string }) => {
    const startDate = start instanceof Date ? start : new Date(start);
    const endDate = end instanceof Date ? end : new Date(end);
    moveSession(event.resource.id, startDate, endDate);
  };

  const handleSelectSlot = ({ start, end }: { start: Date | string; end: Date | string }) => {
    let startDate = start instanceof Date ? start : new Date(start);
    
    // In month view, clicking a day gives midnight - adjust to 9 AM for better UX
    if (currentView === "month") {
      startDate = dayjs(startDate).hour(9).minute(0).second(0).toDate();
    }
    
    // Show create options dialog
    setClickedDate(startDate);
    setShowCreateDialog(true);
  };

  const formats = {
    timeGutterFormat: "h a",
    eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) => {
      return `${dayjs(start).format("h:mm")} - ${dayjs(end).format("h:mm a")}`;
    },
  };

  return (
    <>
      <div className="h-full">
        <DragAndDropCalendar
          localizer={localizer}
          events={events}
          toolbar={false}
          view={
            currentView === "day" ? Views.DAY :
            currentView === "week" ? Views.WEEK :
            currentView === "agenda" ? Views.AGENDA :
            Views.MONTH
          }
          date={selectedDate}
          onView={() => {}} // Controlled by our state
          onNavigate={() => {}} // Controlled by our state
          step={15}
          timeslots={4}
          min={new Date(0, 0, 0, 6, 0, 0)} // 6 AM
          max={new Date(0, 0, 0, 23, 0, 0)} // 11 PM
          selectable
          onSelectSlot={handleSelectSlot}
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

      {selectedSessionId && (
        <SessionDetailsDialog
          open={!!selectedSessionId}
          onOpenChange={(open) => !open && setSelectedSessionId(null)}
          sessionId={selectedSessionId}
        />
      )}

      <CreateOptionsDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        selectedDate={clickedDate}
      />
    </>
  );
}
