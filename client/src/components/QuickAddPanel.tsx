import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Plus } from "lucide-react";
import { Priority, EnergyBand } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function QuickAddPanel() {
  const { categories, goals, showQuickAdd, quickAdd, toggleQuickAdd } = useStore();

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [subcategoryId, setSubcategoryId] = useState<string>("");
  const [duration, setDuration] = useState(30);
  const [priority, setPriority] = useState<Priority>(2);
  const [energy, setEnergy] = useState<EnergyBand>("med");
  const [when, setWhen] = useState<"now" | "pick">("now");
  const [splitAllowed, setSplitAllowed] = useState(true);
  const [hardTime, setHardTime] = useState(false);

  const topCategories = categories.filter((c) => !c.parentId);
  const subcategories = categories.filter((c) => c.parentId === categoryId);

  const handleSubmit = () => {
    if (!title.trim()) return;

    quickAdd({
      title: title.trim(),
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      estMinutes: duration,
      priority,
      energy,
      when: when === "now" ? new Date() : undefined,
      splitAllowed,
      hardTime,
    });

    // Reset form
    setTitle("");
    setCategoryId("");
    setSubcategoryId("");
    setDuration(30);
    setPriority(2);
    setEnergy("med");
    setWhen("now");
    setSplitAllowed(true);
    setHardTime(false);
    toggleQuickAdd();
  };

  if (!showQuickAdd) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-6 w-96 bg-card rounded-xl shadow-2xl border border-border slide-in z-50">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Quick Add Task</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleQuickAdd}
          data-testid="button-close-quick-add"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-4 space-y-4">
        {/* Task Title */}
        <div>
          <Label htmlFor="task-title" className="text-sm font-medium text-foreground">
            Task Title
          </Label>
          <Input
            id="task-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="mt-2"
            data-testid="input-task-title"
          />
        </div>

        {/* Category Selection */}
        <div>
          <Label className="text-sm font-medium text-foreground">Category</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="mt-2" data-testid="select-category">
              <SelectValue placeholder="Select category..." />
            </SelectTrigger>
            <SelectContent>
              {topCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ background: cat.color || "#6b7280" }}
                    />
                    {cat.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Subcategory if available */}
        {subcategories.length > 0 && (
          <div>
            <Label className="text-sm font-medium text-foreground">Subcategory</Label>
            <Select value={subcategoryId} onValueChange={setSubcategoryId}>
              <SelectTrigger className="mt-2" data-testid="select-subcategory">
                <SelectValue placeholder="Select subcategory..." />
              </SelectTrigger>
              <SelectContent>
                {subcategories.map((sub) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Time & Priority Row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-sm font-medium text-foreground">Duration</Label>
            <Select value={duration.toString()} onValueChange={(val) => setDuration(parseInt(val))}>
              <SelectTrigger className="mt-2" data-testid="select-duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 min</SelectItem>
                <SelectItem value="30">30 min</SelectItem>
                <SelectItem value="45">45 min</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="90">1.5 hours</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
                <SelectItem value="180">3 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm font-medium text-foreground">Priority</Label>
            <Select value={priority.toString()} onValueChange={(val) => setPriority(parseInt(val) as Priority)}>
              <SelectTrigger className="mt-2" data-testid="select-priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">🔴 High</SelectItem>
                <SelectItem value="2">🟡 Medium</SelectItem>
                <SelectItem value="3">🟢 Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Energy Band */}
        <div>
          <Label className="text-sm font-medium text-foreground block mb-2">Energy Level Required</Label>
          <div className="flex gap-2">
            {(["high", "med", "low"] as EnergyBand[]).map((level) => (
              <Button
                key={level}
                variant={energy === level ? "default" : "outline"}
                size="sm"
                onClick={() => setEnergy(level)}
                className={cn(
                  "flex-1",
                  energy === level && level === "high" && "bg-green-500 hover:bg-green-600 border-green-500",
                  energy === level && level === "med" && "bg-yellow-500 hover:bg-yellow-600 border-yellow-500",
                  energy === level && level === "low" && "bg-blue-500 hover:bg-blue-600 border-blue-500"
                )}
                data-testid={`button-energy-${level}`}
              >
                {level === "high" ? "High" : level === "med" ? "Medium" : "Low"}
              </Button>
            ))}
          </div>
        </div>

        {/* Scheduling Options */}
        <div>
          <Label className="text-sm font-medium text-foreground block mb-2">When</Label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={when === "now" ? "default" : "outline"}
              size="sm"
              onClick={() => setWhen("now")}
              data-testid="button-when-now"
            >
              Now
            </Button>
            <Button
              variant={when === "pick" ? "default" : "outline"}
              size="sm"
              onClick={() => setWhen("pick")}
              data-testid="button-when-pick"
            >
              Pick Time
            </Button>
          </div>
        </div>

        {/* Options Checkboxes */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="split-allowed"
              checked={splitAllowed}
              onCheckedChange={(checked) => setSplitAllowed(!!checked)}
              data-testid="checkbox-split-allowed"
            />
            <Label htmlFor="split-allowed" className="text-sm text-foreground">
              Can be split into smaller sessions
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="hard-time"
              checked={hardTime}
              onCheckedChange={(checked) => setHardTime(!!checked)}
              data-testid="checkbox-hard-time"
            />
            <Label htmlFor="hard-time" className="text-sm text-foreground">
              Hard deadline (protect from redistribution)
            </Label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button onClick={handleSubmit} className="flex-1" data-testid="button-add-task">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
          <Button variant="outline" onClick={toggleQuickAdd} data-testid="button-cancel-add">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
