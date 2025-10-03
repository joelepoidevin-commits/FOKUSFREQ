import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useStore } from "@/lib/store";
import { convertToMinutes } from "@/lib/timeUtils";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Layers, Clock, Target, CheckCircle2, Circle, Plus } from "lucide-react";
import type { Category, Task, Goal, Session, TimeUnit, Priority } from "@/../../shared/schema";

export default function CategoryDetail() {
  const [, params] = useRoute("/categories/:id");
  const categoryId = params?.id;
  
  const { categories, tasks, goals, longTermGoals, sessions, quickAdd, addGoal, addLongTermGoal } = useStore();
  
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddLongTermGoal, setShowAddLongTermGoal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskEstTime, setNewTaskEstTime] = useState("");
  const [newTaskTimeUnit, setNewTaskTimeUnit] = useState<TimeUnit>("hours");
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>(2);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newLongTermGoalTitle, setNewLongTermGoalTitle] = useState("");
  
  const category = categories.find((c: Category) => c.id === categoryId);
  const categoryTasks = tasks.filter((t: Task) => t.categoryId === categoryId);
  const categorySessions = sessions.filter((s: Session) => {
    const task = tasks.find((t: Task) => t.id === s.taskId);
    return task?.categoryId === categoryId;
  });
  
  // Get goals linked to tasks in this category OR goals directly linked to this category
  const taskLinkedGoalIds = new Set(categoryTasks.filter((t: Task) => t.goalId).map((t: Task) => t.goalId));
  const relatedGoals = goals.filter((g: Goal) => 
    taskLinkedGoalIds.has(g.id) || g.categoryId === categoryId
  );
  
  // Get long-term goals linked to this category
  const taskLinkedLongTermGoalIds = new Set(categoryTasks.filter((t: Task) => t.longTermGoalId).map((t: Task) => t.longTermGoalId));
  const relatedLongTermGoals = longTermGoals.filter((ltg) => 
    taskLinkedLongTermGoalIds.has(ltg.id) || ltg.categoryId === categoryId
  );
  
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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" />
                  Tasks in this Category
                </h2>
                <Button
                  onClick={() => setShowAddTask(!showAddTask)}
                  size="sm"
                  data-testid="button-add-task-category"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Task
                </Button>
              </div>
              
              {showAddTask && (
                <Card className="p-4 mb-4" data-testid="card-add-task-category">
                  <h3 className="font-semibold mb-3">New Task</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Title</label>
                      <Input
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Task title"
                        data-testid="input-category-task-title"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Estimated Time</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          value={newTaskEstTime}
                          onChange={(e) => setNewTaskEstTime(e.target.value)}
                          min="1"
                          placeholder="Time"
                          data-testid="input-category-task-time"
                        />
                        <Select value={newTaskTimeUnit} onValueChange={(v) => setNewTaskTimeUnit(v as TimeUnit)}>
                          <SelectTrigger data-testid="select-category-task-unit">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minutes">Minutes</SelectItem>
                            <SelectItem value="hours">Hours</SelectItem>
                            <SelectItem value="days">Days</SelectItem>
                            <SelectItem value="months">Months</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Priority</label>
                      <Select value={newTaskPriority.toString()} onValueChange={(v) => setNewTaskPriority(parseInt(v) as Priority)}>
                        <SelectTrigger data-testid="select-category-task-priority">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Low</SelectItem>
                          <SelectItem value="2">Medium</SelectItem>
                          <SelectItem value="3">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          if (newTaskTitle.trim() && newTaskEstTime && categoryId) {
                            const estMinutes = convertToMinutes(parseInt(newTaskEstTime), newTaskTimeUnit);
                            quickAdd({
                              title: newTaskTitle.trim(),
                              categoryId,
                              estMinutes,
                              priority: newTaskPriority,
                              estimatedTime: parseInt(newTaskEstTime),
                              estimatedTimeUnit: newTaskTimeUnit,
                            });
                            setNewTaskTitle("");
                            setNewTaskEstTime("");
                            setNewTaskTimeUnit("hours");
                            setNewTaskPriority(2);
                            setShowAddTask(false);
                          }
                        }}
                        data-testid="button-save-category-task"
                      >
                        Add Task
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowAddTask(false);
                          setNewTaskTitle("");
                          setNewTaskEstTime("");
                          setNewTaskTimeUnit("hours");
                          setNewTaskPriority(2);
                        }}
                        data-testid="button-cancel-category-task"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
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
                                className={getPriorityColor(task.priority.toString())}
                                data-testid={`badge-priority-${task.id}`}
                              >
                                Priority {task.priority}
                              </Badge>
                            </div>
                            {task.notes && (
                              <p className="text-sm text-muted-foreground mb-2">
                                {task.notes}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{task.estMinutes} min estimated</span>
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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Short-Term Goals
                </h2>
                <Button
                  onClick={() => setShowAddGoal(!showAddGoal)}
                  size="sm"
                  data-testid="button-add-goal-category"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Goal
                </Button>
              </div>
              
              {showAddGoal && (
                <Card className="p-4 mb-4" data-testid="card-add-goal-category">
                  <h3 className="font-semibold mb-3">New Goal</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Title</label>
                      <Input
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        placeholder="Goal title"
                        data-testid="input-category-goal-title"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          if (newGoalTitle.trim() && categoryId) {
                            addGoal(newGoalTitle.trim(), categoryId);
                            setNewGoalTitle("");
                            setShowAddGoal(false);
                          }
                        }}
                        data-testid="button-save-category-goal"
                      >
                        Add Goal
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowAddGoal(false);
                          setNewGoalTitle("");
                        }}
                        data-testid="button-cancel-category-goal"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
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
              
              <div className="flex items-center justify-between mb-4 mt-8">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Long-Term Goals
                </h2>
                <Button
                  onClick={() => setShowAddLongTermGoal(!showAddLongTermGoal)}
                  size="sm"
                  data-testid="button-add-longterm-goal-category"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Long-Term Goal
                </Button>
              </div>
              
              {showAddLongTermGoal && (
                <Card className="p-4 mb-4" data-testid="card-add-longterm-goal-category">
                  <h3 className="font-semibold mb-3">New Long-Term Goal</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Title</label>
                      <Input
                        value={newLongTermGoalTitle}
                        onChange={(e) => setNewLongTermGoalTitle(e.target.value)}
                        placeholder="Long-term goal title"
                        data-testid="input-category-longterm-goal-title"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          if (newLongTermGoalTitle.trim() && categoryId) {
                            addLongTermGoal(newLongTermGoalTitle.trim(), "12m", null, categoryId);
                            setNewLongTermGoalTitle("");
                            setShowAddLongTermGoal(false);
                          }
                        }}
                        data-testid="button-save-category-longterm-goal"
                      >
                        Add Long-Term Goal
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowAddLongTermGoal(false);
                          setNewLongTermGoalTitle("");
                        }}
                        data-testid="button-cancel-category-longterm-goal"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
              
              <div className="space-y-3">
                {relatedLongTermGoals.length === 0 ? (
                  <Card className="p-6 text-center text-muted-foreground">
                    <Target className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No long-term goals for this category</p>
                  </Card>
                ) : (
                  relatedLongTermGoals.map((ltGoal) => {
                    const ltGoalTasks = categoryTasks.filter((t: Task) => t.longTermGoalId === ltGoal.id);
                    
                    return (
                      <Card 
                        key={ltGoal.id}
                        className="p-4" 
                        data-testid={`longterm-goal-card-${ltGoal.id}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-foreground">{ltGoal.title}</h3>
                          <Badge variant="outline">
                            {ltGoal.horizon === "3m" ? "3 months" :
                             ltGoal.horizon === "6m" ? "6 months" :
                             ltGoal.horizon === "12m" ? "1 year" :
                             ltGoal.horizon === "24m" ? "2 years" :
                             ltGoal.horizon === "36m" ? "3 years" : "Custom"}
                          </Badge>
                        </div>
                        {ltGoal.vision && (
                          <p className="text-sm text-muted-foreground mb-2">{ltGoal.vision}</p>
                        )}
                        <div className="space-y-2">
                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">{ltGoal.progress || 0}%</span>
                            </div>
                            <Progress value={ltGoal.progress || 0} className="h-1.5" />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {ltGoalTasks.length} task(s) in this category
                          </p>
                        </div>
                      </Card>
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
