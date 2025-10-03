import { useState } from "react";
import { Link } from "wouter";
import { useStore } from "@/lib/store";
import { convertToMinutes, formatDuration } from "@/lib/timeUtils";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, CheckCircle2, Calendar as CalendarIcon, Target, Clock } from "lucide-react";
import { format } from "date-fns";
import type { Goal, LongTermGoal, Task, TimeUnit } from "@/../../shared/schema";

export default function Goals() {
  const { goals, longTermGoals, addGoal, addLongTermGoal, completeGoal, completeLongTermGoal, deleteGoal, deleteLongTermGoal, tasks } = useStore();
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddLongTermGoal, setShowAddLongTermGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTargetDate, setNewGoalTargetDate] = useState("");
  const [newGoalEstTime, setNewGoalEstTime] = useState("");
  const [newGoalTimeUnit, setNewGoalTimeUnit] = useState<TimeUnit>("hours");
  const [newLongTermGoalTitle, setNewLongTermGoalTitle] = useState("");
  const [newLongTermGoalHorizon, setNewLongTermGoalHorizon] = useState<LongTermGoal["horizon"]>("12m");
  const [newLongTermGoalTargetDate, setNewLongTermGoalTargetDate] = useState("");

  // Sort goals by priority: target date (earliest first), then by creation order
  const sortGoalsByPriority = (goalList: Goal[]) => {
    return [...goalList].sort((a, b) => {
      // Goals with target dates come first
      if (a.targetDate && !b.targetDate) return -1;
      if (!a.targetDate && b.targetDate) return 1;
      
      // If both have target dates, sort by date (earliest first)
      if (a.targetDate && b.targetDate) {
        return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
      }
      
      // If neither has target date, maintain original order (by creation)
      return 0;
    });
  };

  // Sort long-term goals by priority
  const sortLongTermGoalsByPriority = (goalList: LongTermGoal[]) => {
    const horizonOrder: Record<string, number> = { "3m": 1, "6m": 2, "12m": 3, "24m": 4, "36m": 5 };
    
    return [...goalList].sort((a, b) => {
      // Goals with target dates come first
      if (a.targetDate && !b.targetDate) return -1;
      if (!a.targetDate && b.targetDate) return 1;
      
      // If both have target dates, sort by date (earliest first)
      if (a.targetDate && b.targetDate) {
        return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
      }
      
      // If neither has target date, sort by horizon (shorter first)
      const aOrder = horizonOrder[a.horizon] || 999;
      const bOrder = horizonOrder[b.horizon] || 999;
      return aOrder - bOrder;
    });
  };

  const activeGoals = sortGoalsByPriority(goals.filter((g: Goal) => !g.done));
  const completedGoals = goals.filter((g: Goal) => g.done);
  
  const activeLongTermGoals = sortLongTermGoalsByPriority(longTermGoals.filter((g) => !g.done));
  const completedLongTermGoals = longTermGoals.filter((g) => g.done);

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

  const handleAddLongTermGoal = () => {
    if (newLongTermGoalTitle.trim()) {
      const targetDate = newLongTermGoalTargetDate ? new Date(newLongTermGoalTargetDate) : null;
      addLongTermGoal(newLongTermGoalTitle.trim(), newLongTermGoalHorizon, targetDate, null);
      setNewLongTermGoalTitle("");
      setNewLongTermGoalHorizon("12m");
      setNewLongTermGoalTargetDate("");
      setShowAddLongTermGoal(false);
    }
  };

  const handleToggleGoal = (goalId: string) => {
    const goal = goals.find((g: Goal) => g.id === goalId);
    if (goal) {
      completeGoal(goalId, !goal.done);
    }
  };

  const handleToggleLongTermGoal = (goalId: string) => {
    const goal = longTermGoals.find((g) => g.id === goalId);
    if (goal) {
      completeLongTermGoal(goalId, !goal.done);
    }
  };

  const getGoalTaskCount = (goalId: string) => {
    return tasks.filter((t: Task) => t.goalId === goalId).length;
  };

  const getLongTermGoalTaskCount = (goalId: string) => {
    return tasks.filter((t: Task) => t.longTermGoalId === goalId).length;
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8 pb-40 md:pb-8">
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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Short-Term Goals ({activeGoals.length} active)
                </h2>
                <Button
                  onClick={() => setShowAddGoal(!showAddGoal)}
                  size="sm"
                  data-testid="button-create-short-term-goal"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Short-Term Goal
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Quick wins and immediate objectives - sorted by urgency
              </p>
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

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Long-Term Goals ({activeLongTermGoals.length} active)
                </h2>
                <Button
                  onClick={() => setShowAddLongTermGoal(!showAddLongTermGoal)}
                  size="sm"
                  data-testid="button-create-long-term-goal"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Long-Term Goal
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                3-36 month aspirations - sorted by horizon and target date
              </p>

              {showAddLongTermGoal && (
                <Card className="p-6 mb-4" data-testid="card-add-long-term-goal">
                  <h3 className="text-lg font-semibold mb-4">Create New Long-Term Goal</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Goal Title</label>
                      <Input
                        value={newLongTermGoalTitle}
                        onChange={(e) => setNewLongTermGoalTitle(e.target.value)}
                        placeholder="e.g., Master a new skill, Launch a business"
                        data-testid="input-new-longterm-goal-title"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Horizon</label>
                      <Select value={newLongTermGoalHorizon} onValueChange={(v) => setNewLongTermGoalHorizon(v as LongTermGoal["horizon"])}>
                        <SelectTrigger data-testid="select-new-longterm-goal-horizon">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3m">3 months</SelectItem>
                          <SelectItem value="6m">6 months</SelectItem>
                          <SelectItem value="12m">1 year</SelectItem>
                          <SelectItem value="24m">2 years</SelectItem>
                          <SelectItem value="36m">3 years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Target Date (Optional)</label>
                      <Input
                        type="date"
                        value={newLongTermGoalTargetDate}
                        onChange={(e) => setNewLongTermGoalTargetDate(e.target.value)}
                        data-testid="input-new-longterm-goal-date"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddLongTermGoal} data-testid="button-save-new-longterm-goal">
                        Add Long-Term Goal
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowAddLongTermGoal(false);
                          setNewLongTermGoalTitle("");
                          setNewLongTermGoalHorizon("12m");
                          setNewLongTermGoalTargetDate("");
                        }}
                        data-testid="button-cancel-new-longterm-goal"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              <div className="grid gap-4">
                {activeLongTermGoals.length === 0 ? (
                  <Card className="p-8 text-center text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No active long-term goals yet. Create one to get started!</p>
                  </Card>
                ) : (
                  activeLongTermGoals.map((goal) => (
                    <Card key={goal.id} className="p-6 hover:bg-muted/30 transition" data-testid={`longterm-goal-card-${goal.id}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-foreground">
                              {goal.title}
                            </h3>
                            <Badge variant="outline">
                              {goal.horizon === "3m" ? "3 months" :
                               goal.horizon === "6m" ? "6 months" :
                               goal.horizon === "12m" ? "1 year" :
                               goal.horizon === "24m" ? "2 years" :
                               goal.horizon === "36m" ? "3 years" : "Custom"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleLongTermGoal(goal.id)}
                            data-testid={`button-complete-longterm-goal-${goal.id}`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteLongTermGoal(goal.id)}
                            data-testid={`button-delete-longterm-goal-${goal.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        {goal.targetDate && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CalendarIcon className="h-4 w-4" />
                            <span>Target: {format(new Date(goal.targetDate), "MMM d, yyyy")}</span>
                          </div>
                        )}
                        
                        <div>
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{goal.progress || 0}%</span>
                          </div>
                          <Progress value={goal.progress || 0} className="h-2" />
                        </div>

                        <div className="text-sm text-muted-foreground">
                          {getLongTermGoalTaskCount(goal.id)} task(s) linked
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {(completedGoals.length > 0 || completedLongTermGoals.length > 0) && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Completed Goals ({completedGoals.length + completedLongTermGoals.length})
                </h2>
                <div className="grid gap-4">
                  {completedGoals.map((goal: Goal) => (
                    <Card key={goal.id} className="p-6 opacity-75" data-testid={`goal-card-${goal.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-foreground line-through">
                              {goal.title}
                            </h3>
                            <Badge variant="outline" className="text-xs">Short-term</Badge>
                          </div>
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
                  {completedLongTermGoals.map((goal) => (
                    <Card key={goal.id} className="p-6 opacity-75" data-testid={`longterm-goal-card-${goal.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-foreground line-through">
                              {goal.title}
                            </h3>
                            <Badge variant="outline" className="text-xs">
                              {goal.horizon === "3m" ? "3 months" :
                               goal.horizon === "6m" ? "6 months" :
                               goal.horizon === "12m" ? "1 year" :
                               goal.horizon === "24m" ? "2 years" :
                               goal.horizon === "36m" ? "3 years" : "Custom"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleLongTermGoal(goal.id)}
                            data-testid={`button-reopen-longterm-goal-${goal.id}`}
                          >
                            Reopen
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteLongTermGoal(goal.id)}
                            data-testid={`button-delete-longterm-goal-${goal.id}`}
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
