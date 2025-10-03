import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import Calendar from "@/components/Calendar";
import Sidebar from "@/components/Sidebar";
import QuickAddPanel from "@/components/QuickAddPanel";
import FocusMode from "@/components/FocusMode";
import QueuePanel from "@/components/QueuePanel";
import { TemplatesPanel } from "@/components/TemplatesPanel";
import { ChevronLeft, ChevronRight, FileText, Target, CheckCircle2, ListTodo, Calendar as CalendarIcon, Flag } from "lucide-react";
import dayjs from "dayjs";
import { scheduleAllReminders, getReminderSettings } from "@/lib/notifications";

export default function CalendarPage() {
  const {
    sessions,
    currentView,
    selectedDate,
    setCurrentView,
    navigateDate,
    startFocus,
    showTemplates,
    toggleTemplates,
    calendarFilters,
    toggleCalendarFilter,
  } = useStore();

  const today = dayjs(selectedDate);

  const getNextSession = () => {
    const now = dayjs();
    return sessions
      .filter((s) => s.status === "planned" && dayjs(s.start).isAfter(now))
      .sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf())[0];
  };

  const nextSession = getNextSession();

  useEffect(() => {
    const settings = getReminderSettings();
    if (settings.enabled) {
      scheduleAllReminders(sessions, settings);
    }
  }, [sessions]);

  return (
    <div className="flex h-screen">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="text-calendar-title">
                Calendar View
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {today.format("dddd, MMMM D, YYYY")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                <Button
                  variant={currentView === "day" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentView("day")}
                  data-testid="button-view-day"
                >
                  Day
                </Button>
                <Button
                  variant={currentView === "week" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentView("week")}
                  data-testid="button-view-week"
                >
                  Week
                </Button>
                <Button
                  variant={currentView === "month" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentView("month")}
                  data-testid="button-view-month"
                >
                  Month
                </Button>
                <Button
                  variant={currentView === "agenda" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentView("agenda")}
                  data-testid="button-view-agenda"
                >
                  Agenda
                </Button>
              </div>

              {/* Date Navigation */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateDate("prev")}
                  data-testid="button-nav-prev"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigateDate("today")}
                  data-testid="button-nav-today"
                >
                  Today
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateDate("next")}
                  data-testid="button-nav-next"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Templates Button */}
              <Button
                variant="outline"
                onClick={toggleTemplates}
                data-testid="button-templates"
              >
                <FileText className="mr-2 h-4 w-4" />
                Templates
              </Button>

              {/* Start Next Session */}
              {nextSession && (
                <Button
                  onClick={() => startFocus(nextSession.id)}
                  className="bg-accent hover:bg-accent/90"
                  data-testid="button-start-next"
                >
                  <Target className="mr-2 h-4 w-4" />
                  Start Next
                </Button>
              )}
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground mr-2">Show:</span>
            <Button
              variant={calendarFilters.tasks ? "default" : "outline"}
              size="sm"
              onClick={() => toggleCalendarFilter("tasks")}
              data-testid="button-filter-tasks"
              className="gap-2"
            >
              <ListTodo className="h-4 w-4" />
              Tasks
            </Button>
            <Button
              variant={calendarFilters.goals ? "default" : "outline"}
              size="sm"
              onClick={() => toggleCalendarFilter("goals")}
              data-testid="button-filter-goals"
              className="gap-2"
            >
              <Flag className="h-4 w-4" />
              Goals
            </Button>
            <Button
              variant={calendarFilters.appointments ? "default" : "outline"}
              size="sm"
              onClick={() => toggleCalendarFilter("appointments")}
              data-testid="button-filter-appointments"
              className="gap-2"
            >
              <CalendarIcon className="h-4 w-4" />
              Appointments
            </Button>
            <Button
              variant={calendarFilters.tasksForGoals ? "default" : "outline"}
              size="sm"
              onClick={() => toggleCalendarFilter("tasksForGoals")}
              data-testid="button-filter-tasks-for-goals"
              className="gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              Tasks for Goals
            </Button>
          </div>
        </header>

        {/* Calendar View */}
        <div className="flex-1 overflow-hidden p-6 pb-40 md:pb-6 bg-background">
          <div className="bg-card rounded-xl shadow-sm border border-border h-full">
            <Calendar />
          </div>
        </div>
      </main>

      {/* Floating Panels */}
      <QuickAddPanel />
      <FocusMode />
      <QueuePanel />
      {showTemplates && <TemplatesPanel />}
    </div>
  );
}
