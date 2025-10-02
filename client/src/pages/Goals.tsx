import { useState } from "react";
import { Link } from "wouter";
import { useStore } from "@/lib/store";
import { convertToMinutes, formatDuration } from "@/lib/timeUtils";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, CheckCircle2, Calendar as CalendarIcon, Target } from "lucide-react";
import { format } from "date-fns";
import type { Goal, Task, TimeUnit } from "@/../../shared/schema";

export default function Goals() {
  const { goals, addGoal, completeGoal, deleteGoal, tasks } = useStore();
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTargetDate, setNewGoalTargetDate] = useState("");
  const [newGoalEstTime, setNewGoalEstTime] = useState("");
  const [newGoalTimeUnit, setNewGoalTimeUnit] = useState<TimeUnit>("hours");

  const activeGoals = goals.filter((g: Goal) => !g.done);
  const completedGoals = goals.filter((g: Goal) => g.done);

  const handleAddGoal = () => {
    if (newGoalTitle.trim()) {
      const targetDate = newGoalTargetDate ? new Date(newGoalTargetDate) : null;
      const estimatedTime = newGoalEstTime ? parseInt(newGoalEstTime) : undefined;
      const estimatedTimeUnit = estimatedTime ? newGoalTimeUnit : undefined;
      
      addGoal(newGoalTitle.trim(), null, targetDate, estimatedTime, estimatedTimeUnit);
      setNewGoalTitle("");
      setNewGoalTargetDate("");
      setNewGoalEstTime("");
      setNewGoalTimeUnit("hours");
      setShowAddGoal(false);
    }
  };

  const handleToggleGoal = (goalId: string) => {
    const goal = goals.find((g: Goal) => g.id === goalId);
    if (goal) {
      completeGoal(goalId, !goal.done);
    }
  };

  const getGoalTaskCount = (goalId: string) => {
    return tasks.filter((t: Task) => t.goalId === goalId).length;
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <Target className="w-8 h-8 text-primary" />
                Goals
              </h1>
              <p className="text-muted-foreground mt-2">
                Track your objectives and link them to tasks
              </p>
            </div>
            <Button
              onClick={() => setShowAddGoal(!showAddGoal)}
              data-testid="button-create-goal"
            >
              <Plus className="mr-2 h-4 w-4" />
              New Goal
            </Button>
          </div>

          {showAddGoal && (
            <Card className="p-6 mb-6" data-testid="card-add-goal">
              <h3 className="text-lg font-semibold mb-4">Create New Goal</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Goal Title</label>
                  <Input
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    placeholder="e.g., Launch MVP, Complete Course Module"
                    data-testid="input-new-goal-title"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Target Date (Optional)</label>
                  <Input
                    type="date"
                    value={newGoalTargetDate}
                    onChange={(e) => setNewGoalTargetDate(e.target.value)}
                    data-testid="input-new-goal-date"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Estimated Time (Optional)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      value={newGoalEstTime}
                      onChange={(e) => setNewGoalEstTime(e.target.value)}
                      min="1"
                      step="1"
                      placeholder="Time"
                      data-testid="input-new-goal-est-time"
                    />
                    <Select value={newGoalTimeUnit} onValueChange={(v) => setNewGoalTimeUnit(v as TimeUnit)}>
                      <SelectTrigger data-testid="select-new-goal-time-unit">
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
                <div className="flex gap-2">
                  <Button onClick={handleAddGoal} data-testid="button-save-new-goal">
                    Add Goal
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddGoal(false);
                      setNewGoalTitle("");
                      setNewGoalTargetDate("");
                      setNewGoalEstTime("");
                      setNewGoalTimeUnit("hours");
                    }}
                    data-testid="button-cancel-new-goal"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="text-primary">●</span>
                Active Goals ({activeGoals.length})
              </h2>
              <div className="grid gap-4">
                {activeGoals.length === 0 ? (
                  <Card className="p-8 text-center text-muted-foreground">
                    <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No active goals yet. Create one to get started!</p>
                  </Card>
                ) : (
                  activeGoals.map((goal: Goal) => (
                    <Card key={goal.id} className="p-6 hover:bg-muted/30 transition" data-testid={`goal-card-${goal.id}`}>
                      <Link href={`/goals/${goal.id}`}>
                        <div className="cursor-pointer">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-foreground">
                                {goal.title}
                              </h3>
                            </div>
                            <div className="flex gap-2" onClick={(e) => e.preventDefault()}>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleToggleGoal(goal.id);
                                }}
                                data-testid={`button-complete-goal-${goal.id}`}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  deleteGoal(goal.id);
                                }}
                                data-testid={`button-delete-goal-${goal.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
                              {goal.targetDate && (
                                <div className="flex items-center gap-2">
                                  <CalendarIcon className="h-4 w-4" />
                                  <span>Target: {format(new Date(goal.targetDate), "MMM d, yyyy")}</span>
                                </div>
                              )}
                              {goal.estimatedTime && goal.estimatedTimeUnit && (
                                <div className="flex items-center gap-2">
                                  <Target className="h-4 w-4" />
                                  <span>Est: {goal.estimatedTime} {goal.estimatedTimeUnit}</span>
                                </div>
                              )}
                            </div>
                            
                            <div>
                              <div className="flex items-center justify-between text-sm mb-2">
                                <span className="text-muted-foreground">Progress</span>
                                <span className="font-medium">{goal.progress || 0}%</span>
                              </div>
                              <Progress value={goal.progress || 0} className="h-2" />
                            </div>

                            <div className="text-sm text-muted-foreground">
                              {getGoalTaskCount(goal.id)} task(s) linked
                            </div>
                          </div>
                        </div>
                      </Link>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {completedGoals.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Completed Goals ({completedGoals.length})
                </h2>
                <div className="grid gap-4">
                  {completedGoals.map((goal: Goal) => (
                    <Card key={goal.id} className="p-6 opacity-75" data-testid={`goal-card-${goal.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-foreground line-through">
                            {goal.title}
                          </h3>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleGoal(goal.id)}
                            data-testid={`button-reopen-goal-${goal.id}`}
                          >
                            Reopen
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteGoal(goal.id)}
                            data-testid={`button-delete-goal-${goal.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
