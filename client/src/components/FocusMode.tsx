import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  Target, 
  Plus, 
  Check, 
  X, 
  Pause, 
  Play, 
  Calendar,
  Clock,
  Minus
} from "lucide-react";
import dayjs from "dayjs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function FocusMode() {
  const {
    sessions,
    tasks,
    categories,
    focusSessionId,
    showFocusMode,
    completeFocus,
    extendSession,
    closeFocusMode,
    moveSession,
    updateTask,
  } = useStore();

  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pausedTime, setPausedTime] = useState(0);
  const [sessionNotes, setSessionNotes] = useState("");
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");

  const focusSession = sessions.find((s) => s.id === focusSessionId);
  const focusTask = tasks.find((t) => t.id === focusSession?.taskId);
  const category = categories.find((c) => c.id === focusSession?.categoryId);

  useEffect(() => {
    if (!focusSession || !showFocusMode) return;

    const startTime = dayjs(focusSession.start);
    const endTime = dayjs(focusSession.end);
    const now = dayjs();
    const totalMinutes = endTime.diff(startTime, "minute");
    const elapsedMinutes = now.diff(startTime, "minute");
    const remaining = Math.max(0, totalMinutes - elapsedMinutes);

    setTotalTime(totalMinutes * 60); // in seconds
    setTimeLeft(remaining * 60); // in seconds

    // Load existing notes from task if any
    if (focusTask?.notes) {
      setSessionNotes(focusTask.notes);
    }

    const interval = setInterval(() => {
      if (!isPaused) {
        setTimeLeft((prev) => Math.max(0, prev - 1));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [focusSession, showFocusMode, isPaused]);

  const handleComplete = () => {
    if (!focusSession || !focusTask) return;
    const elapsedMinutes = Math.ceil((totalTime - timeLeft + pausedTime) / 60);
    
    // Update task with notes before completing
    if (sessionNotes.trim() && focusTask) {
      updateTask({
        id: focusTask.id,
        notes: sessionNotes,
      });
    }
    
    completeFocus(focusSession.id, elapsedMinutes);
    setSessionNotes("");
    setPausedTime(0);
    setIsPaused(false);
  };

  const handleExtend = () => {
    if (!focusSession) return;
    extendSession(focusSession.id, 15);
    setTimeLeft((prev) => prev + 15 * 60);
    setTotalTime((prev) => prev + 15 * 60);
  };

  const handleReduce = () => {
    if (!focusSession) return;
    const reductionTime = Math.min(15 * 60, timeLeft);
    extendSession(focusSession.id, -15);
    setTimeLeft((prev) => Math.max(0, prev - reductionTime));
    setTotalTime((prev) => Math.max(0, prev - reductionTime));
  };

  const handlePauseResume = () => {
    if (isPaused) {
      // Resume
      setIsPaused(false);
    } else {
      // Pause
      setIsPaused(true);
      setPausedTime((prev) => prev + 1); // Track that we paused
    }
  };

  const handleReschedule = () => {
    if (!focusSession) return;
    
    // Set default values for reschedule dialog
    const currentStart = dayjs(focusSession.start);
    setRescheduleDate(currentStart.format("YYYY-MM-DD"));
    setRescheduleTime(currentStart.format("HH:mm"));
    setShowRescheduleDialog(true);
  };

  const handleConfirmReschedule = () => {
    if (!focusSession || !rescheduleDate || !rescheduleTime) return;

    const newStart = dayjs(`${rescheduleDate} ${rescheduleTime}`);
    const duration = dayjs(focusSession.end).diff(dayjs(focusSession.start), "minute");
    const newEnd = newStart.add(duration, "minute");

    moveSession(focusSession.id, newStart.toDate(), newEnd.toDate());
    setShowRescheduleDialog(false);
    closeFocusMode();
  };

  if (!showFocusMode || !focusSession) return null;

  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;
  
  const totalHours = Math.floor(totalTime / 3600);
  const totalMinutes = Math.floor((totalTime % 3600) / 60);

  const priorityColor = focusSession.priority === 1 ? "#ef4444" : focusSession.priority === 2 ? "#f59e0b" : "#22c55e";

  // Format time display
  const getTimeDisplay = (hrs: number, mins: number, secs: number) => {
    if (hrs > 0) {
      return `${hrs}h ${mins.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getTotalTimeDisplay = (hrs: number, mins: number) => {
    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        data-testid="focus-mode-overlay"
      >
        <div className="bg-card rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-session-title">
              {focusSession.title}
            </h2>
            <p className="text-muted-foreground">
              {isPaused ? "⏸️ Paused - Take a break" : "Stay focused. You've got this!"}
            </p>
          </div>

          {/* Timer Display */}
          <div className={`bg-muted/50 rounded-xl p-8 mb-6 transition-all ${isPaused ? 'opacity-60' : ''}`}>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-foreground mb-2" data-testid="text-timer">
                {getTimeDisplay(hours, minutes, seconds)}
              </div>
              <p className="text-sm text-muted-foreground">
                of {getTotalTimeDisplay(totalHours, totalMinutes)} planned
              </p>

              {/* Progress Bar */}
              <div className="mt-4">
                <Progress value={progress} className="h-3" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>{Math.round(progress)}% complete</span>
                  <span>{Math.max(0, Math.ceil(timeLeft / 60))} min remaining</span>
                </div>
              </div>
            </div>
          </div>

          {/* Category & Priority Info */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
            {category && (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: category.color || "#6b7280" }} />
                <span className="text-sm text-foreground">{category.name}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: priorityColor }} />
              <span className="text-sm text-foreground">
                {focusSession.priority === 1 ? "High" : focusSession.priority === 2 ? "Medium" : "Low"} Priority
              </span>
            </div>
            {focusSession.energy && (
              <div>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    focusSession.energy === "high"
                      ? "bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : focusSession.energy === "med"
                      ? "bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                      : "bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                  }`}
                >
                  {focusSession.energy === "high" ? "High" : focusSession.energy === "med" ? "Med" : "Low"} Energy
                </span>
              </div>
            )}
          </div>

          {/* Session Notes */}
          <div className="mb-6">
            <Label htmlFor="session-notes" className="text-sm font-medium mb-2 block">
              Session Notes & Reflections
            </Label>
            <Textarea
              id="session-notes"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="How's it going? Any insights or challenges?"
              className="min-h-[80px] resize-none"
              data-testid="input-session-notes"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Track your progress, interruptions, or any thoughts during this session
            </p>
          </div>

          {/* Time Control Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <Button
              onClick={handleReduce}
              variant="secondary"
              size="sm"
              disabled={timeLeft < 60}
              data-testid="button-reduce-time"
            >
              <Minus className="mr-1 h-4 w-4" />
              -15m
            </Button>
            <Button
              onClick={handleExtend}
              variant="secondary"
              size="sm"
              data-testid="button-extend-session"
            >
              <Plus className="mr-1 h-4 w-4" />
              +15m
            </Button>
            <Button
              onClick={handlePauseResume}
              variant="secondary"
              size="sm"
              data-testid="button-pause-resume"
            >
              {isPaused ? (
                <>
                  <Play className="mr-1 h-4 w-4" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="mr-1 h-4 w-4" />
                  Pause
                </>
              )}
            </Button>
            <Button
              onClick={handleReschedule}
              variant="secondary"
              size="sm"
              data-testid="button-reschedule"
            >
              <Calendar className="mr-1 h-4 w-4" />
              Reschedule
            </Button>
          </div>

          {/* Main Action Buttons */}
          <div className="flex gap-3 mb-3">
            <Button
              onClick={handleComplete}
              className="flex-1 bg-green-600 hover:bg-green-700"
              data-testid="button-complete-session"
            >
              <Check className="mr-2 h-4 w-4" />
              Complete Session
            </Button>
          </div>

          <Button
            onClick={() => {
              closeFocusMode();
              setIsPaused(false);
              setPausedTime(0);
            }}
            variant="outline"
            className="w-full"
            data-testid="button-exit-focus"
          >
            <X className="mr-2 h-4 w-4" />
            Exit Focus Mode
          </Button>
        </div>
      </div>

      {/* Reschedule Dialog */}
      <Dialog open={showRescheduleDialog} onOpenChange={setShowRescheduleDialog}>
        <DialogContent data-testid="dialog-reschedule">
          <DialogHeader>
            <DialogTitle>Reschedule Session</DialogTitle>
            <DialogDescription>
              Choose a new date and time for this focus session
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="reschedule-date">Date</Label>
              <Input
                id="reschedule-date"
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                data-testid="input-reschedule-date"
              />
            </div>
            
            <div>
              <Label htmlFor="reschedule-time">Time</Label>
              <Input
                id="reschedule-time"
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                data-testid="input-reschedule-time"
              />
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <Clock className="inline h-4 w-4 mr-1" />
                Session duration: {getTotalTimeDisplay(totalHours, totalMinutes)}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowRescheduleDialog(false)}
              className="flex-1"
              data-testid="button-cancel-reschedule"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmReschedule}
              className="flex-1"
              data-testid="button-confirm-reschedule"
            >
              Reschedule
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
