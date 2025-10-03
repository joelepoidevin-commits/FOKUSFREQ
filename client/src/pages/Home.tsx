import { useEffect } from "react";
import { Link } from "wouter";
import { useStore } from "@/lib/store";
import { formatDuration } from "@/lib/timeUtils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Sidebar from "@/components/Sidebar";
import QuickAddPanel from "@/components/QuickAddPanel";
import FocusMode from "@/components/FocusMode";
import QueuePanel from "@/components/QueuePanel";
import { TemplatesPanel } from "@/components/TemplatesPanel";
import { GamificationHUD } from "@/components/GamificationHUD";
import { Calendar as CalendarIcon, Check, Clock, Layers, Target, ArrowRight, TrendingUp, ListTodo } from "lucide-react";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { scheduleAllReminders, getReminderSettings } from "@/lib/notifications";
import type { Goal, Task, Session, Category } from "@/../../shared/schema";

export default function Home() {
  const {
    sessions,
    queue,
    selectedDate,
    goals,
    tasks,
    categories,
    showTemplates,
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
                Dashboard
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Welcome back! Here's your overview for {today.format("dddd, MMMM D, YYYY")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/calendar">
                <Button variant="outline" data-testid="button-view-calendar">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  View Calendar
                </Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" data-testid="button-view-analytics">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Analytics
                </Button>
              </Link>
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

        {/* Main Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-6 pb-24 md:pb-6 bg-background">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Gamification HUD */}
            <GamificationHUD />
            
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

            {/* Recent Activity Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <ListTodo className="h-5 w-5 text-primary" />
                  Recent Tasks
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tasks.slice(0, 6).map((task: Task) => {
                  const taskSessions = sessions.filter((s: Session) => s.taskId === task.id);
                  const completedSessions = taskSessions.filter((s: Session) => s.status === "done");
                  const category = task.categoryId ? categories.find((c: Category) => c.id === task.categoryId) : null;
                  
                  return (
                    <Card key={task.id} className="p-4 hover:bg-muted/50 transition">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-sm text-foreground">{task.title}</h4>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs ml-2", getPriorityColor(task.priority))}
                        >
                          {getPriorityLabel(task.priority)}
                        </Badge>
                      </div>
                      {task.notes && (
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{task.notes}</p>
                      )}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        {category && (
                          <div className="flex items-center gap-1">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: category.color || "#6b7280" }}
                            />
                            {category.name}
                          </div>
                        )}
                        <span>{completedSessions.length}/{taskSessions.length} done</span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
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
