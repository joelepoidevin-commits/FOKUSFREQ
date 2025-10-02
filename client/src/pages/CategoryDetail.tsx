import { useRoute, Link } from "wouter";
import { useStore } from "@/lib/store";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Layers, Clock, Target, CheckCircle2, Circle } from "lucide-react";
import type { Category, Task, Goal, Session } from "@/../../shared/schema";

export default function CategoryDetail() {
  const [, params] = useRoute("/categories/:id");
  const categoryId = params?.id;
  
  const { categories, tasks, goals, sessions } = useStore();
  
  const category = categories.find((c: Category) => c.id === categoryId);
  const categoryTasks = tasks.filter((t: Task) => t.categoryId === categoryId);
  const categorySessions = sessions.filter((s: Session) => {
    const task = tasks.find((t: Task) => t.id === s.taskId);
    return task?.categoryId === categoryId;
  });
  
  const relatedGoalIds = new Set(categoryTasks.filter((t: Task) => t.goalId).map((t: Task) => t.goalId));
  const relatedGoals = goals.filter((g: Goal) => relatedGoalIds.has(g.id));
  
  const completedSessions = categorySessions.filter((s: Session) => s.status === "done");
  const totalHours = categorySessions.reduce((acc: number, s: Session) => {
    const duration = (new Date(s.end).getTime() - new Date(s.start).getTime()) / (1000 * 60 * 60);
    return acc + duration;
  }, 0);

  if (!category) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Category not found</p>
              <Link href="/categories">
                <Button className="mt-4" variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Categories
                </Button>
              </Link>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "text-red-600";
      case "high": return "text-orange-600";
      case "medium": return "text-yellow-600";
      case "low": return "text-blue-600";
      default: return "text-gray-600";
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          <div className="mb-6">
            <Link href="/categories">
              <Button variant="ghost" size="sm" data-testid="button-back-categories">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Categories
              </Button>
            </Link>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div
                className="w-12 h-12 rounded-full"
                style={{ backgroundColor: category.color || "#6b7280" }}
              />
              <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                  {category.name}
                </h1>
                <p className="text-muted-foreground mt-1">
                  Category details and associated tasks
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Layers className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{categoryTasks.length}</p>
                    <p className="text-sm text-muted-foreground">Tasks</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{completedSessions.length}/{categorySessions.length}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalHours.toFixed(1)}h</p>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Tasks in this Category
              </h2>
              <div className="space-y-3">
                {categoryTasks.length === 0 ? (
                  <Card className="p-8 text-center text-muted-foreground">
                    <Circle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No tasks in this category yet</p>
                  </Card>
                ) : (
                  categoryTasks.map((task: Task) => {
                    const taskSessions = sessions.filter((s: Session) => s.taskId === task.id);
                    const completedTaskSessions = taskSessions.filter((s: Session) => s.status === "done");
                    const taskGoal = task.goalId ? goals.find((g: Goal) => g.id === task.goalId) : null;

                    return (
                      <Card key={task.id} className="p-4" data-testid={`task-card-${task.id}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-foreground">{task.title}</h3>
                              <Badge 
                                variant="outline" 
                                className={getPriorityColor(task.priority)}
                                data-testid={`badge-priority-${task.id}`}
                              >
                                {task.priority}
                              </Badge>
                            </div>
                            {task.description && (
                              <p className="text-sm text-muted-foreground mb-2">
                                {task.description}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{task.estimatedMinutes} min estimated</span>
                              <span>•</span>
                              <span>{completedTaskSessions.length}/{taskSessions.length} sessions done</span>
                              {taskGoal && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Target className="h-3 w-3" />
                                    {taskGoal.title}
                                  </span>
                                </>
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

            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Related Goals
              </h2>
              <div className="space-y-3">
                {relatedGoals.length === 0 ? (
                  <Card className="p-6 text-center text-muted-foreground">
                    <Target className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No goals linked to tasks in this category</p>
                  </Card>
                ) : (
                  relatedGoals.map((goal: Goal) => {
                    const goalTasks = categoryTasks.filter((t: Task) => t.goalId === goal.id);
                    
                    return (
                      <Link key={goal.id} href={`/goals/${goal.id}`}>
                        <Card 
                          className="p-4 hover:bg-muted/50 transition cursor-pointer" 
                          data-testid={`goal-card-${goal.id}`}
                        >
                          <h3 className="font-semibold text-foreground mb-2">{goal.title}</h3>
                          <div className="space-y-2">
                            <div>
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="text-muted-foreground">Progress</span>
                                <span className="font-medium">{goal.progress || 0}%</span>
                              </div>
                              <Progress value={goal.progress || 0} className="h-1.5" />
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {goalTasks.length} task(s) in this category
                            </p>
                          </div>
                        </Card>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
