import { useEffect } from "react";
import { Link } from "wouter";
import { useStore } from "@/lib/store";
import { formatDuration } from "@/lib/timeUtils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Calendar from "@/components/Calendar";
import Sidebar from "@/components/Sidebar";
import QuickAddPanel from "@/components/QuickAddPanel";
import FocusMode from "@/components/FocusMode";
import QueuePanel from "@/components/QueuePanel";
import { TemplatesPanel } from "@/components/TemplatesPanel";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, Clock, Layers, Target, FileText, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { scheduleAllReminders, getReminderSettings } from "@/lib/notifications";
import type { Goal, Task, Session, Category } from "@/../../shared/schema";

export default function Home() {
  const {
    sessions,
    queue,
    currentView,
    selectedDate,
    goals,
    tasks,
    categories,
    setCurrentView,
    navigateDate,
    startFocus,
    showTemplates,
    toggleTemplates,
  } = useStore();

  const today = dayjs(selectedDate);
  const todaySessions = sessions.filter((s: Session) => dayjs(s.start).isSame(today, "day"));
  
  const totalTasks = todaySessions.length;
  const completedTasks = todaySessions.filter((s: Session) => s.status === "done").length;
  const totalHours = todaySessions.reduce((acc, s: Session) => acc + s.plannedMinutes, 0) / 60;
  const queueCount = queue.length;

  // Get active goals (top 3)
  const activeGoals = goals.filter((g: Goal) => !g.done).slice(0, 3);

  // Get today's agenda (next 5 upcoming sessions)
  const upcomingSessions = sessions
    .filter((s: Session) => {
      const sessionStart = dayjs(s.start);
      return sessionStart.isSame(today, "day") && s.status === "planned";
    })
    .sort((a: Session, b: Session) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf())
    .slice(0, 5);

  const getNextSession = () => {
    const now = dayjs();
    return sessions
      .filter((s: Session) => s.status === "planned" && dayjs(s.start).isAfter(now))
      .sort((a: Session, b: Session) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf())[0];
  };

  const nextSession = getNextSession();

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 4: return "text-red-600 bg-red-100";
      case 3: return "text-orange-600 bg-orange-100";
      case 2: return "text-yellow-600 bg-yellow-100";
      case 1: return "text-blue-600 bg-blue-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 4: return "Critical";
      case 3: return "High";
      case 2: return "Medium";
      case 1: return "Low";
      default: return "Normal";
    }
  };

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

        {/* Dashboard Section - Goals and Agenda */}
        <div className="px-6 py-4 bg-background border-b border-border overflow-y-auto max-h-64">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active Goals */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Active Goals
                </h3>
                <Link href="/goals">
                  <Button variant="ghost" size="sm" data-testid="button-view-all-goals">
                    View All
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {activeGoals.length === 0 ? (
                  <Card className="p-4 text-center text-muted-foreground">
                    <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No active goals yet</p>
                    <Link href="/goals">
                      <Button variant="outline" size="sm" className="mt-2">
                        Create Goal
                      </Button>
                    </Link>
                  </Card>
                ) : (
                  activeGoals.map((goal: Goal) => {
                    const goalTasks = tasks.filter((t: Task) => t.goalId === goal.id);
                    return (
                      <Link key={goal.id} href={`/goals/${goal.id}`}>
                        <Card 
                          className="p-3 hover:bg-muted/50 transition cursor-pointer" 
                          data-testid={`home-goal-${goal.id}`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-foreground text-sm">{goal.title}</h4>
                            <span className="text-lg font-bold text-primary">{goal.progress || 0}%</span>
                          </div>
                          <Progress value={goal.progress || 0} className="h-2 mb-2" />
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>{goalTasks.length} tasks</span>
                            {goal.targetDate && (
                              <span>Due: {dayjs(goal.targetDate).format("MMM D")}</span>
                            )}
                          </div>
                        </Card>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            {/* Today's Agenda */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <Clock className="h-5 w-5 text-accent" />
                  Today's Agenda
                </h3>
              </div>
              <div className="space-y-2">
                {upcomingSessions.length === 0 ? (
                  <Card className="p-4 text-center text-muted-foreground">
                    <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No upcoming tasks for today</p>
                  </Card>
                ) : (
                  upcomingSessions.map((session: Session) => {
                    const task = tasks.find((t: Task) => t.id === session.taskId);
                    const category = session.categoryId ? categories.find((c: Category) => c.id === session.categoryId) : null;
                    
                    return (
                      <Card 
                        key={session.id} 
                        className="p-3 hover:bg-muted/50 transition" 
                        data-testid={`agenda-session-${session.id}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="text-center min-w-[60px]">
                            <p className="text-xs font-medium text-muted-foreground">
                              {dayjs(session.start).format("h:mm A")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDuration(session.plannedMinutes)}
                            </p>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-sm text-foreground mb-1">{session.title}</h4>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge 
                                variant="outline" 
                                className={cn("text-xs", getPriorityColor(session.priority))}
                              >
                                {getPriorityLabel(session.priority)}
                              </Badge>
                              {category && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: category.color || "#6b7280" }}
                                  />
                                  {category.name}
                                </div>
                              )}
                              {task?.goalId && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Target className="h-3 w-3" />
                                  <span>Goal</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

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
