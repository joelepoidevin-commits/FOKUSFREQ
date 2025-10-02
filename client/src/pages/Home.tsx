import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import Calendar from "@/components/Calendar";
import Sidebar from "@/components/Sidebar";
import QuickAddPanel from "@/components/QuickAddPanel";
import FocusMode from "@/components/FocusMode";
import QueuePanel from "@/components/QueuePanel";
import { TemplatesPanel } from "@/components/TemplatesPanel";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, Clock, Layers, Target, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { scheduleAllReminders, getReminderSettings } from "@/lib/notifications";

export default function Home() {
  const {
    sessions,
    queue,
    currentView,
    selectedDate,
    setCurrentView,
    navigateDate,
    startFocus,
    showTemplates,
    toggleTemplates,
  } = useStore();

  const today = dayjs(selectedDate);
  const todaySessions = sessions.filter((s) => dayjs(s.start).isSame(today, "day"));
  
  const totalTasks = todaySessions.length;
  const completedTasks = todaySessions.filter((s) => s.status === "done").length;
  const totalHours = todaySessions.reduce((acc, s) => acc + s.plannedMinutes, 0) / 60;
  const queueCount = queue.length;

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
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
                Today's Schedule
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

          {/* Stats Row */}
          <div className="grid grid-cols-4 gap-4 mt-4">
            <div className="bg-muted/50 rounded-lg px-4 py-3" data-testid="stat-total-tasks">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Tasks</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{totalTasks}</p>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <CalendarIcon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg px-4 py-3" data-testid="stat-completed">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{completedTasks}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Check className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg px-4 py-3" data-testid="stat-hours">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Hours Scheduled</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{totalHours.toFixed(1)}</p>
                </div>
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-accent" />
                </div>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg px-4 py-3" data-testid="stat-queue">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">In Queue</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{queueCount}</p>
                </div>
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Layers className="h-5 w-5 text-orange-600" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Calendar View */}
        <div className="flex-1 overflow-hidden p-6 bg-background">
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
