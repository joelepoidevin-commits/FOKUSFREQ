import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitBranch, Play, CheckCircle, Trash2, AlertTriangle } from "lucide-react";
import { DependenciesDialog } from "./DependenciesDialog";
import { useStore } from "@/lib/store";
import dayjs from "dayjs";

interface SessionDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string;
}

export function SessionDetailsDialog({ open, onOpenChange, sessionId }: SessionDetailsDialogProps) {
  const { sessions, tasks, categories, startFocus, updateSession, deleteSession, isTaskBlocked } = useStore();
  const [showDependencies, setShowDependencies] = useState(false);

  const session = sessions.find((s: any) => s.id === sessionId);
  const task = session ? tasks.find((t: any) => t.id === session.taskId) : undefined;
  const category = session?.categoryId ? categories.find((c: any) => c.id === session.categoryId) : undefined;
  const dependencies = task?.dependencies || [];
  const isBlocked = task ? isTaskBlocked(task.id) : false;

  if (!session) {
    return null;
  }

  const handleStartFocus = () => {
    startFocus(session.id);
    onOpenChange(false);
  };

  const handleMarkDone = () => {
    updateSession({ id: session.id, status: "done", actualMinutes: session.plannedMinutes });
    onOpenChange(false);
  };

  const handleDelete = () => {
    deleteSession(session.id);
    onOpenChange(false);
  };

  const getStatusBadge = () => {
    switch (session.status) {
      case "done":
        return <Badge variant="default">Completed</Badge>;
      case "in-progress":
        return <Badge variant="secondary">In Progress</Badge>;
      case "overdue":
        return <Badge variant="destructive">Overdue</Badge>;
      default:
        return <Badge variant="outline">Planned</Badge>;
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-session-details">
          <DialogHeader>
            <DialogTitle>{session.title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2">
              {getStatusBadge()}
              {category && (
                <Badge variant="outline" style={{ borderColor: category.color, color: category.color }}>
                  {category.name}
                </Badge>
              )}
            </div>

            {isBlocked && (
              <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                  <div className="text-sm text-amber-800 dark:text-amber-200">
                    <p className="font-medium">This task is blocked</p>
                    <p className="mt-1">
                      {dependencies.length} {dependencies.length === 1 ? "dependency" : "dependencies"} must be completed first
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Start Time</p>
                <p className="font-medium">{dayjs(session.start).format("h:mm A")}</p>
              </div>
              <div>
                <p className="text-muted-foreground">End Time</p>
                <p className="font-medium">{dayjs(session.end).format("h:mm A")}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Duration</p>
                <p className="font-medium">{session.plannedMinutes} min</p>
              </div>
              <div>
                <p className="text-muted-foreground">Priority</p>
                <p className="font-medium">P{session.priority}</p>
              </div>
            </div>

            {session.energy && (
              <div className="text-sm">
                <p className="text-muted-foreground">Energy Level</p>
                <p className="font-medium capitalize">{session.energy}</p>
              </div>
            )}

            {task?.notes && (
              <div className="text-sm">
                <p className="text-muted-foreground">Notes</p>
                <p className="font-medium whitespace-pre-wrap" data-testid="text-session-notes">{task.notes}</p>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-4">
              {task && (
                <Button
                  onClick={() => setShowDependencies(true)}
                  variant="outline"
                  className="w-full"
                  data-testid="button-manage-dependencies"
                >
                  <GitBranch className="h-4 w-4 mr-2" />
                  Manage Dependencies
                  {dependencies.length > 0 && (
                    <Badge variant="secondary" className="ml-auto">
                      {dependencies.length}
                    </Badge>
                  )}
                </Button>
              )}

              {session.status === "planned" && !isBlocked && (
                <>
                  <Button onClick={handleStartFocus} className="w-full" data-testid="button-start-focus">
                    <Play className="h-4 w-4 mr-2" />
                    Start Focus Session
                  </Button>
                  <Button onClick={handleMarkDone} variant="outline" className="w-full" data-testid="button-mark-done">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Done
                  </Button>
                </>
              )}

              {session.status === "planned" && isBlocked && (
                <div className="text-sm text-muted-foreground text-center py-2">
                  Complete dependencies to start this task
                </div>
              )}

              {session.status === "in-progress" && (
                <Button onClick={handleStartFocus} className="w-full" data-testid="button-continue-focus">
                  <Play className="h-4 w-4 mr-2" />
                  Continue Focus Session
                </Button>
              )}

              <Button onClick={handleDelete} variant="destructive" className="w-full" data-testid="button-delete-session">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Session
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {task && (
        <DependenciesDialog
          open={showDependencies}
          onOpenChange={setShowDependencies}
          taskId={task.id}
        />
      )}
    </>
  );
}
