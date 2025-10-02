import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Target, Plus, Check, X } from "lucide-react";
import dayjs from "dayjs";

export default function FocusMode() {
  const {
    sessions,
    categories,
    focusSessionId,
    showFocusMode,
    completeFocus,
    extendSession,
    closeFocusMode,
  } = useStore();

  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(0);

  const focusSession = sessions.find((s) => s.id === focusSessionId);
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

    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [focusSession, showFocusMode]);

  const handleComplete = () => {
    if (!focusSession) return;
    const elapsedMinutes = Math.ceil((totalTime - timeLeft) / 60);
    completeFocus(focusSession.id, elapsedMinutes);
  };

  const handleExtend = () => {
    if (!focusSession) return;
    extendSession(focusSession.id, 15);
    setTimeLeft((prev) => prev + 15 * 60);
    setTotalTime((prev) => prev + 15 * 60);
  };

  if (!showFocusMode || !focusSession) return null;

  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalMinutes = Math.floor(totalTime / 60);
  const totalSeconds = totalTime % 60;

  const priorityColor = focusSession.priority === 1 ? "#ef4444" : focusSession.priority === 2 ? "#f59e0b" : "#22c55e";

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
      data-testid="focus-mode-overlay"
    >
      <div className="bg-card rounded-2xl p-8 max-w-lg w-full mx-4 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-session-title">
            {focusSession.title}
          </h2>
          <p className="text-muted-foreground">Stay focused. You've got this!</p>
        </div>

        {/* Timer Display */}
        <div className="bg-muted/50 rounded-xl p-8 mb-6">
          <div className="text-center">
            <div className="text-6xl font-bold text-foreground mb-2" data-testid="text-timer">
              {minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}
            </div>
            <p className="text-sm text-muted-foreground">
              of {Math.floor(totalMinutes).toString().padStart(2, "0")}:
              {(totalSeconds % 60).toString().padStart(2, "0")} planned
            </p>

            {/* Progress Bar */}
            <div className="mt-4">
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </div>

        {/* Category & Priority Info */}
        <div className="flex items-center justify-center gap-4 mb-6">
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
                    ? "bg-green-200 text-green-800"
                    : focusSession.energy === "med"
                    ? "bg-yellow-200 text-yellow-800"
                    : "bg-blue-200 text-blue-800"
                }`}
              >
                {focusSession.energy === "high" ? "High" : focusSession.energy === "med" ? "Med" : "Low"} Energy
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleExtend}
            variant="secondary"
            className="flex-1"
            data-testid="button-extend-session"
          >
            <Plus className="mr-2 h-4 w-4" />
            Extend +15m
          </Button>
          <Button onClick={handleComplete} className="flex-1" data-testid="button-complete-session">
            <Check className="mr-2 h-4 w-4" />
            Complete
          </Button>
        </div>

        <Button
          onClick={closeFocusMode}
          variant="outline"
          className="w-full mt-3"
          data-testid="button-exit-focus"
        >
          <X className="mr-2 h-4 w-4" />
          Exit Focus Mode
        </Button>
      </div>
    </div>
  );
}
