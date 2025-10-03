import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { X, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

export default function QueuePanel() {
  const { queue, tasks, showQueue, toggleQueue, removeFromQueue, scheduleFromQueue, clearQueue } = useStore();

  const getReasonBadge = (reason: string) => {
    switch (reason) {
      case "overflow":
        return "bg-warning/20 text-warning";
      case "user":
        return "bg-blue-100 text-blue-800";
      case "overlap":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getReasonText = (reason: string) => {
    switch (reason) {
      case "overflow":
        return "Overflow";
      case "user":
        return "User Added";
      case "overlap":
        return "Overlap";
      default:
        return "Unknown";
    }
  };

  const getReasonDescription = (reason: string) => {
    switch (reason) {
      case "overflow":
        return "Couldn't fit in today's schedule";
      case "user":
        return "Manually added to queue";
      case "overlap":
        return "Conflicted with protected time";
      default:
        return "";
    }
  };

  const handleSchedule = (queueItemId: string, slotStart: string) => {
    scheduleFromQueue(queueItemId, new Date(slotStart));
  };

  return (
    <div
      className={cn(
        "fixed inset-y-0 right-0 w-96 bg-card border-l border-border shadow-2xl transform transition-transform duration-300 z-40",
        showQueue ? "translate-x-0" : "translate-x-full"
      )}
      data-testid="queue-panel"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Task Queue</h3>
            <p className="text-xs text-muted-foreground mt-1">Overflow & rescheduling</p>
          </div>
          <Button variant="ghost" size="sm" onClick={toggleQueue} data-testid="button-close-queue">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Queue Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {queue.length === 0 ? (
            <div className="text-center py-8" data-testid="empty-queue">
              <p className="text-muted-foreground">No items in queue</p>
            </div>
          ) : (
            queue.map((item) => {
              const task = tasks.find((t) => t.id === item.taskId);
              const taskTitle = task?.title || `Task ${item.taskId.substring(0, 8)}...`;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "bg-muted/50 rounded-lg p-4 border-l-4",
                    item.reason === "overflow" && "border-warning",
                    item.reason === "user" && "border-blue-500",
                    item.reason === "overlap" && "border-red-500"
                  )}
                  data-testid={`queue-item-${item.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground mb-1">{taskTitle}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {task?.categoryId ? "Category" : "No category"}
                        </span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{item.minutes} min</span>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "px-2 py-1 text-xs rounded-md font-medium",
                        getReasonBadge(item.reason)
                      )}
                    >
                      {getReasonText(item.reason)}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground mb-3">{getReasonDescription(item.reason)}</p>

                  {item.suggestedSlots && item.suggestedSlots.length > 0 && (
                    <div className="bg-background rounded-md p-2 mb-2">
                      <p className="text-xs font-medium text-foreground mb-1">Suggested Slots:</p>
                      <div className="space-y-1">
                        {item.suggestedSlots.map((slot, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSchedule(item.id, slot.start)}
                            className="w-full text-left px-2 py-1 hover:bg-muted rounded text-xs text-foreground transition"
                            data-testid={`button-schedule-slot-${idx}`}
                          >
                            <Calendar className="inline w-3 h-3 mr-1" />
                            {dayjs(slot.start).format("ddd h:mm A")} - {dayjs(slot.end).format("h:mm A")}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => {
                        if (item.suggestedSlots && item.suggestedSlots.length > 0) {
                          handleSchedule(item.id, item.suggestedSlots[0].start);
                        }
                      }}
                      data-testid={`button-schedule-${item.id}`}
                    >
                      Schedule
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => removeFromQueue(item.id)}
                      data-testid={`button-dismiss-${item.id}`}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        {queue.length > 0 && (
          <div className="p-4 pb-20 md:pb-4 border-t border-border">
            <Button variant="outline" onClick={clearQueue} className="w-full" data-testid="button-clear-queue">
              Clear All Queue Items
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
