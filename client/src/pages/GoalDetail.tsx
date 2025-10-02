import { useRoute, Link } from "wouter";
import { useStore } from "@/lib/store";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Target, Calendar as CalendarIcon, Layers, Circle, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import type { Goal, Task, Category, Session } from "@/../../shared/schema";

export default function GoalDetail() {
  const [, params] = useRoute("/goals/:id");
  const goalId = params?.id;
  
  const { goals, tasks, categories, sessions } = useStore();
  
  const goal = goals.find((g: Goal) => g.id === goalId);
  const goalTasks = tasks.filter((t: Task) => t.goalId === goalId);
  
  const relatedCategoryIds = new Set(goalTasks.filter((t: Task) => t.categoryId).map((t: Task) => t.categoryId));
  const relatedCategories = categories.filter((c: Category) => relatedCategoryIds.has(c.id));

  if (!goal) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Goal not found</p>
              <Link href="/goals">
                <Button className="mt-4" variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Goals
                </Button>
              </Link>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  const totalSessions = goalTasks.reduce((acc: number, task: Task) => {
    return acc + sessions.filter((s: Session) => s.taskId === task.id).length;
  }, 0);

  const completedSessions = goalTasks.reduce((acc: number, task: Task) => {
    return acc + sessions.filter((s: Session) => s.taskId === task.id && s.status === "done").length;
  }, 0);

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
            <Link href="/goals">
              <Button variant="ghost" size="sm" data-testid="button-back-goals">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Goals
              </Button>
            </Link>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground">{goal.title}</h1>
                {goal.targetDate && (
                  <div className="flex items-center gap-2 text-muted-foreground mt-2">
                    <CalendarIcon className="h-4 w-4" />
                    <span>Target: {format(new Date(goal.targetDate), "MMMM d, yyyy")}</span>
                  </div>
                )}
              </div>
              {goal.done && (
                <Badge className="bg-green-600">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Completed
                </Badge>
              )}
            </div>

            <Card className="p-6 mb-6">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Goal Progress</span>
                    <span className="text-2xl font-bold">{goal.progress || 0}%</span>
                  </div>
                  <Progress value={goal.progress || 0} className="h-3" />
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{goalTasks.length}</p>
                    <p className="text-sm text-muted-foreground">Tasks</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{completedSessions}/{totalSessions}</p>
                    <p className="text-sm text-muted-foreground">Sessions</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{relatedCategories.length}</p>
                    <p className="text-sm text-muted-foreground">Categories</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Tasks for this Goal
              </h2>
              <div className="space-y-3">
                {goalTasks.length === 0 ? (
                  <Card className="p-8 text-center text-muted-foreground">
                    <Circle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No tasks linked to this goal yet</p>
                  </Card>
                ) : (
                  goalTasks.map((task: Task) => {
                    const taskSessions = sessions.filter((s: Session) => s.taskId === task.id);
                    const completedTaskSessions = taskSessions.filter((s: Session) => s.status === "done");
                    const taskCategory = task.categoryId ? categories.find((c: Category) => c.id === task.categoryId) : null;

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
                              {taskCategory && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <div
                                      className="w-3 h-3 rounded-full"
                                      style={{ backgroundColor: taskCategory.color || "#6b7280" }}
                                    />
                                    {taskCategory.name}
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
                <Layers className="w-5 h-5 text-primary" />
                Categories
              </h2>
              <div className="space-y-3">
                {relatedCategories.length === 0 ? (
                  <Card className="p-6 text-center text-muted-foreground">
                    <Layers className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No categories for tasks in this goal</p>
                  </Card>
                ) : (
                  relatedCategories.map((category: Category) => {
                    const categoryGoalTasks = goalTasks.filter((t: Task) => t.categoryId === category.id);
                    
                    return (
                      <Link key={category.id} href={`/categories/${category.id}`}>
                        <Card 
                          className="p-4 hover:bg-muted/50 transition cursor-pointer" 
                          data-testid={`category-card-${category.id}`}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div
                              className="w-8 h-8 rounded-full"
                              style={{ backgroundColor: category.color || "#6b7280" }}
                            />
                            <h3 className="font-semibold text-foreground">{category.name}</h3>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {categoryGoalTasks.length} task(s) in this goal
                          </p>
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
