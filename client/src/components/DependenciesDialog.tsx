import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { GitBranch, X, Plus, AlertTriangle, AlertCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@shared/schema";

interface DependenciesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskId: string;
}

export function DependenciesDialog({ open, onOpenChange, taskId }: DependenciesDialogProps) {
  const { tasks, sessions, addDependency, removeDependency, isTaskBlocked } = useStore();
  const { toast } = useToast();
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const currentTask = tasks.find((t) => t.id === taskId);
  const dependencies = currentTask?.dependencies || [];

  const availableTasks = tasks.filter((t: Task) => {
    if (t.id === taskId) return false;
    if (dependencies.includes(t.id)) return false;
    const session = sessions.find((s: any) => s.taskId === t.id);
    return session && session.status !== "done";
  });

  const isBlocked = isTaskBlocked(taskId);

  const handleAddDependency = () => {
    if (selectedTaskId && taskId) {
      try {
        addDependency(taskId, selectedTaskId);
        setSelectedTaskId("");
        setError(null);
        toast({
          title: "Dependency added",
          description: "Task dependency has been added successfully",
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to add dependency";
        setError(message);
        toast({
          title: "Cannot add dependency",
          description: message,
          variant: "destructive",
        });
      }
    }
  };

  const handleRemoveDependency = (depId: string) => {
    removeDependency(taskId, depId);
  };

  const getTaskStatus = (taskId: string) => {
    const session = sessions.find((s: any) => s.taskId === taskId);
    return session?.status || "unknown";
  };

  const getDependencyTask = (depId: string): Task | undefined => {
    return tasks.find((t: Task) => t.id === depId);
  };

  if (!currentTask) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-dependencies">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Task Dependencies
          </DialogTitle>
          <DialogDescription>
            Manage what tasks must be completed before "{currentTask.title}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {isBlocked && (
            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div className="text-sm text-amber-800 dark:text-amber-200">
                  <p className="font-medium">This task is currently blocked</p>
                  <p className="mt-1">Complete the dependencies below to unblock this task.</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Label>Current Dependencies</Label>
            {dependencies.length > 0 ? (
              <div className="space-y-2">
                {dependencies.map((depId: string) => {
                  const depTask = getDependencyTask(depId);
                  const status = getTaskStatus(depId);
                  if (!depTask) return null;

                  return (
                    <div
                      key={depId}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      data-testid={`dependency-item-${depId}`}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{depTask.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant={status === "done" ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {status}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveDependency(depId)}
                        data-testid={`button-remove-dependency-${depId}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No dependencies set. This task can be started anytime.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label>Add Dependency</Label>
            <div className="flex gap-2">
              <Select value={selectedTaskId} onValueChange={(value) => {
                setSelectedTaskId(value);
                setError(null);
              }}>
                <SelectTrigger data-testid="select-dependency-task">
                  <SelectValue placeholder="Select a task..." />
                </SelectTrigger>
                <SelectContent>
                  {availableTasks.length > 0 ? (
                    availableTasks.map((task: Task) => (
                      <SelectItem key={task.id} value={task.id}>
                        {task.title}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      No available tasks
                    </div>
                  )}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAddDependency}
                disabled={!selectedTaskId}
                data-testid="button-add-dependency"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Only incomplete tasks can be added as dependencies
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <GitBranch className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium">How dependencies work:</p>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>Tasks wait for dependencies to be completed</li>
                  <li>Blocked tasks show a warning indicator</li>
                  <li>Dependencies must be finished before starting</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={() => onOpenChange(false)} className="flex-1" data-testid="button-close-dependencies">
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
