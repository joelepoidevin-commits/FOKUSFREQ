import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Plus, Lock, Calendar, Target, Layers, Clock, Settings, Brain, BarChart3, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { SettingsDialog } from "@/components/SettingsDialog";

export default function Sidebar() {
  const [location] = useLocation();
  const [showSettings, setShowSettings] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newGoalTitle, setNewGoalTitle] = useState("");
  
  const {
    categories,
    goals,
    queue,
    currentView,
    showQueue,
    toggleQuickAdd,
    toggleQueue,
    setCurrentView,
    addCategory,
    addGoal,
  } = useStore();

  const topCategories = categories.filter((c) => !c.parentId);
  const activeGoals = goals.filter((g) => !g.done).slice(0, 2);

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      const colors = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];
      const color = colors[Math.floor(Math.random() * colors.length)];
      addCategory(newCategoryName.trim(), color);
      setNewCategoryName("");
      setShowAddCategory(false);
    }
  };

  const handleAddGoal = () => {
    if (newGoalTitle.trim()) {
      addGoal(newGoalTitle.trim());
      setNewGoalTitle("");
      setShowAddGoal(false);
    }
  };

  return (
    <aside className="hidden md:flex w-72 bg-card border-r border-border flex-col">
      {/* Logo & Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Brain className="text-primary-foreground text-xl" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">ADHD ME</h1>
            <p className="text-xs text-muted-foreground">Smart Time Manager</p>
          </div>
        </div>
      </div>

      {/* Quick Add Button */}
      <div className="px-4 pt-4">
        <Button
          onClick={toggleQuickAdd}
          className="w-full py-3 font-medium"
          data-testid="button-quick-add"
        >
          <Plus className="mr-2 h-4 w-4" />
          Quick Add Task
        </Button>
      </div>

      {/* Navigation */}
      <nav className="px-4 py-4 flex-1 overflow-y-auto sidebar-scrollbar">
        <div className="space-y-1">
          <Link href="/">
            <button
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md w-full text-left transition",
                location === "/"
                  ? "bg-muted text-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              data-testid="nav-home"
            >
              <Brain className="w-5 h-5" />
              <span>Home</span>
            </button>
          </Link>
          <Link href="/calendar">
            <button
              onClick={() => setCurrentView("day")}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md w-full text-left transition",
                location === "/calendar"
                  ? "bg-muted text-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              data-testid="nav-calendar"
            >
              <Calendar className="w-5 h-5" />
              <span>Calendar</span>
            </button>
          </Link>
          <Link href="/analytics">
            <button
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md w-full text-left transition",
                location === "/analytics"
                  ? "bg-muted text-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              data-testid="nav-analytics"
            >
              <BarChart3 className="w-5 h-5" />
              <span>Analytics</span>
            </button>
          </Link>
          <Link href="/goals">
            <button
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md w-full text-left transition",
                location === "/goals"
                  ? "bg-muted text-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              data-testid="nav-goals"
            >
              <Target className="w-5 h-5" />
              <span>Goals</span>
            </button>
          </Link>
          <Link href="/categories">
            <button
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md w-full text-left transition",
                location === "/categories"
                  ? "bg-muted text-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              data-testid="nav-categories"
            >
              <Layers className="w-5 h-5" />
              <span>Categories</span>
            </button>
          </Link>
          <button
            onClick={toggleQueue}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md transition w-full text-left",
              showQueue
                ? "bg-muted text-foreground font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            data-testid="nav-queue"
          >
            <Clock className="w-5 h-5" />
            <span>Queue</span>
            {queue.length > 0 && (
              <span className="ml-auto bg-warning text-white text-xs px-2 py-0.5 rounded-full">
                {queue.length}
              </span>
            )}
          </button>
        </div>

        {/* Categories Section */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Categories
            </h3>
            <button
              onClick={() => setShowAddCategory(!showAddCategory)}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-add-category"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-1">
            {showAddCategory && (
              <div className="flex items-center gap-1 px-3 py-2">
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddCategory();
                    if (e.key === "Escape") {
                      setShowAddCategory(false);
                      setNewCategoryName("");
                    }
                  }}
                  placeholder="Category name..."
                  className="h-7 text-sm"
                  autoFocus
                  data-testid="input-category-name"
                />
                <button
                  onClick={handleAddCategory}
                  className="text-green-600 hover:text-green-700"
                  data-testid="button-save-category"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategoryName("");
                  }}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="button-cancel-category"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {topCategories.map((category) => (
              <Link key={category.id} href={`/categories/${category.id}`}>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition cursor-pointer"
                  data-testid={`category-${category.id}`}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: category.color || "#6b7280" }}
                  />
                  <span className="text-sm text-foreground">{category.name}</span>
                  {category.protected && (
                    <Lock className="h-3 w-3 text-muted-foreground ml-auto" />
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Active Goals */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Active Goals
            </h3>
            <button
              onClick={() => setShowAddGoal(!showAddGoal)}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-add-goal"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-2">
            {showAddGoal && (
              <div className="flex items-center gap-1 px-3 py-2">
                <Input
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddGoal();
                    if (e.key === "Escape") {
                      setShowAddGoal(false);
                      setNewGoalTitle("");
                    }
                  }}
                  placeholder="Goal title..."
                  className="h-7 text-sm"
                  autoFocus
                  data-testid="input-goal-title"
                />
                <button
                  onClick={handleAddGoal}
                  className="text-green-600 hover:text-green-700"
                  data-testid="button-save-goal"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setShowAddGoal(false);
                    setNewGoalTitle("");
                  }}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="button-cancel-goal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {activeGoals.map((goal) => (
              <Link key={goal.id} href={`/goals/${goal.id}`}>
                <div
                  className="px-3 py-2 rounded-md bg-muted/50 border-l-2 border-primary hover:bg-muted transition cursor-pointer"
                  data-testid={`goal-${goal.id}`}
                >
                  <p className="text-sm font-medium text-foreground">{goal.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      Due: {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString() : "No date"}
                    </span>
                    <div className="flex-1">
                      <Progress value={goal.progress || 0} className="h-1.5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
            <span className="text-secondary-foreground font-semibold">JD</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">John Doe</p>
            <p className="text-xs text-muted-foreground">Premium Plan</p>
          </div>
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setShowSettings(true)}
            data-testid="button-settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      <SettingsDialog open={showSettings} onOpenChange={setShowSettings} />
    </aside>
  );
}
