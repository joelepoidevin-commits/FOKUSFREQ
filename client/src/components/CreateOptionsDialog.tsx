import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { Calendar, CheckSquare, Flag, Clock } from "lucide-react";
import dayjs from "dayjs";
import { useLocation } from "wouter";
import type { Priority } from "@shared/schema";

type CreateType = "task" | "goal" | "event" | "appointment";

interface CreateOptionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
}

export function CreateOptionsDialog({ open, onOpenChange, selectedDate }: CreateOptionsDialogProps) {
  const [step, setStep] = useState<"select" | "form">("select");
  const [createType, setCreateType] = useState<CreateType | null>(null);
  const [, navigate] = useLocation();
  const { quickAdd, addGoal, categories } = useStore();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    priority: 2 as Priority,
    estMinutes: 30,
    dueDate: dayjs(selectedDate).format("YYYY-MM-DD"),
    dueTime: dayjs(selectedDate).format("HH:mm"),
  });

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setTimeout(() => {
        setStep("select");
        setCreateType(null);
        setFormData({
          title: "",
          description: "",
          categoryId: "",
          priority: 2 as Priority,
          estMinutes: 30,
          dueDate: dayjs(selectedDate).format("YYYY-MM-DD"),
          dueTime: dayjs(selectedDate).format("HH:mm"),
        });
      }, 200);
    }
  };

  const handleSelectType = (type: CreateType) => {
    setCreateType(type);
    setStep("form");
  };

  const handleSubmit = () => {
    const dueDateTime = dayjs(`${formData.dueDate} ${formData.dueTime}`).toDate();

    if (createType === "task") {
      quickAdd({
        title: formData.title,
        estMinutes: formData.estMinutes,
        when: dueDateTime,
        priority: formData.priority,
        categoryId: formData.categoryId || undefined,
        notes: formData.description || undefined,
      });
      onOpenChange(false);
    } else if (createType === "goal") {
      addGoal(
        formData.title,
        formData.categoryId || null,
        dueDateTime,
      );
      onOpenChange(false);
    } else if (createType === "event" || createType === "appointment") {
      // Events/Appointments are created as tasks with type indicator in notes
      const typeLabel = createType === "event" ? "Event" : "Appointment";
      const notes = `${typeLabel}${formData.description ? `: ${formData.description}` : ''}`;
      quickAdd({
        title: formData.title,
        estMinutes: formData.estMinutes,
        when: dueDateTime,
        priority: formData.priority,
        categoryId: formData.categoryId || undefined,
        notes,
      });
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-create-options">
        {step === "select" ? (
          <>
            <DialogHeader>
              <DialogTitle>What would you like to create?</DialogTitle>
              <DialogDescription>
                Choose the type of item to add to your calendar on {dayjs(selectedDate).format("MMM D, YYYY [at] h:mm A")}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 py-4">
              <Button
                variant="outline"
                className="h-24 flex flex-col gap-2"
                onClick={() => handleSelectType("task")}
                data-testid="button-create-task"
              >
                <CheckSquare className="h-8 w-8" />
                <span>Task</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex flex-col gap-2"
                onClick={() => handleSelectType("goal")}
                data-testid="button-create-goal"
              >
                <Flag className="h-8 w-8" />
                <span>Goal</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex flex-col gap-2"
                onClick={() => handleSelectType("event")}
                data-testid="button-create-event"
              >
                <Calendar className="h-8 w-8" />
                <span>Event</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex flex-col gap-2"
                onClick={() => handleSelectType("appointment")}
                data-testid="button-create-appointment"
              >
                <Clock className="h-8 w-8" />
                <span>Appointment</span>
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                Create {createType === "task" ? "Task" : createType === "goal" ? "Goal" : createType === "event" ? "Event" : "Appointment"}
              </DialogTitle>
              <DialogDescription>
                Add details for your new {createType}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={`Enter ${createType} title`}
                  data-testid="input-create-title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add notes or details..."
                  rows={2}
                  data-testid="input-create-description"
                />
              </div>

              {createType === "task" || createType === "event" || createType === "appointment" ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                        data-testid="input-create-date"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Time</Label>
                      <Input
                        id="time"
                        type="time"
                        value={formData.dueTime}
                        onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })}
                        data-testid="input-create-time"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={formData.estMinutes}
                      onChange={(e) => setFormData({ ...formData, estMinutes: parseInt(e.target.value) || 30 })}
                      data-testid="input-create-duration"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="target-date">Target Date</Label>
                  <Input
                    id="target-date"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    data-testid="input-create-target-date"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="category">Category (optional)</Label>
                <Select
                  value={formData.categoryId || undefined}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                >
                  <SelectTrigger data-testid="select-create-category">
                    <SelectValue placeholder="Select category (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat: { id: string; name: string }) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {(createType === "task" || createType === "event") && (
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority.toString()}
                    onValueChange={(value) => setFormData({ ...formData, priority: parseInt(value) as Priority })}
                  >
                    <SelectTrigger data-testid="select-create-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Low</SelectItem>
                      <SelectItem value="2">Medium</SelectItem>
                      <SelectItem value="3">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep("select")}
                data-testid="button-back"
              >
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!formData.title}
                data-testid="button-submit-create"
              >
                Create {createType}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
