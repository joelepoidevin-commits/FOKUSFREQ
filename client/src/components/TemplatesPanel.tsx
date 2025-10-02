import { useState } from "react";
import { X, Plus, Repeat, Trash2, Clock, Calendar } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import type { TaskTemplate, RecurrenceRule, RecurrenceFrequency } from "@shared/schema";
import dayjs from "dayjs";

export function TemplatesPanel() {
  const { templates, categories, toggleTemplates, addTemplate, deleteTemplate, createTaskFromTemplate, generateRecurringTasks } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    title: "",
    categoryId: "",
    estMinutes: 30,
    priority: 2 as 1 | 2 | 3,
    energy: "med" as "low" | "med" | "high",
    notes: "",
    hasRecurrence: false,
    recurrenceFreq: "daily" as RecurrenceFrequency,
    recurrenceDays: [] as number[],
    recurrenceEnd: "",
    recurrenceCount: "",
    preferredTime: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      title: "",
      categoryId: "",
      estMinutes: 30,
      priority: 2 as 1 | 2 | 3,
      energy: "med",
      notes: "",
      hasRecurrence: false,
      recurrenceFreq: "daily",
      recurrenceDays: [],
      recurrenceEnd: "",
      recurrenceCount: "",
      preferredTime: "",
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.title) return;

    let recurrence: RecurrenceRule | null = null;
    if (formData.hasRecurrence) {
      recurrence = {
        frequency: formData.recurrenceFreq,
        daysOfWeek: formData.recurrenceDays.length > 0 ? formData.recurrenceDays : undefined,
        endDate: formData.recurrenceEnd || null,
        count: formData.recurrenceCount ? parseInt(formData.recurrenceCount) : null,
      };
    }

    const template: Omit<TaskTemplate, "id"> = {
      name: formData.name,
      title: formData.title,
      categoryId: formData.categoryId || null,
      subcategoryId: null,
      goalId: null,
      longTermGoalId: null,
      estMinutes: formData.estMinutes,
      priority: formData.priority,
      energy: formData.energy,
      notes: formData.notes,
      recurrence,
      preferredTimeOfDay: formData.preferredTime || null,
    };

    addTemplate(template);
    resetForm();
  };

  const handleCreateInstance = (templateId: string) => {
    createTaskFromTemplate(templateId, new Date());
  };

  const handleGenerateRecurring = (templateId: string) => {
    const start = dayjs().startOf("day");
    const end = start.add(1, "month");
    generateRecurringTasks(templateId, start.toDate(), end.toDate());
  };

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="fixed right-0 top-0 bottom-0 w-96 bg-background border-l shadow-lg z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Templates</h2>
        <Button variant="ghost" size="icon" onClick={toggleTemplates} data-testid="button-close-templates">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="w-full" data-testid="button-add-template">
            <Plus className="h-4 w-4 mr-2" />
            New Template
          </Button>
        )}

        {showForm && (
          <Card className="p-4 space-y-3">
            <div>
              <Label htmlFor="template-name">Template Name</Label>
              <Input
                id="template-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Daily Standup"
                data-testid="input-template-name"
              />
            </div>

            <div>
              <Label htmlFor="task-title">Task Title</Label>
              <Input
                id="task-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Team Standup Meeting"
                data-testid="input-task-title"
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.categoryId} onValueChange={(val) => setFormData({ ...formData, categoryId: val })}>
                <SelectTrigger id="category" data-testid="select-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.filter((c) => !c.parentId).map((cat) => (
                    <SelectItem key={cat.id} value={cat.id} data-testid={`option-category-${cat.id}`}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="duration">Duration (min)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.estMinutes}
                  onChange={(e) => setFormData({ ...formData, estMinutes: parseInt(e.target.value) || 30 })}
                  data-testid="input-duration"
                />
              </div>

              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority.toString()} onValueChange={(val) => setFormData({ ...formData, priority: parseInt(val) as 1 | 2 | 3 })}>
                  <SelectTrigger id="priority" data-testid="select-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">High</SelectItem>
                    <SelectItem value="2">Medium</SelectItem>
                    <SelectItem value="3">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="energy">Energy Level</Label>
              <Select value={formData.energy} onValueChange={(val) => setFormData({ ...formData, energy: val as "low" | "med" | "high" })}>
                <SelectTrigger id="energy" data-testid="select-energy">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="med">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="preferred-time">Preferred Time</Label>
              <Input
                id="preferred-time"
                type="time"
                value={formData.preferredTime}
                onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                data-testid="input-preferred-time"
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Optional notes"
                data-testid="textarea-notes"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="recurrence"
                checked={formData.hasRecurrence}
                onCheckedChange={(checked) => setFormData({ ...formData, hasRecurrence: !!checked })}
                data-testid="checkbox-recurrence"
              />
              <Label htmlFor="recurrence" className="flex items-center gap-1">
                <Repeat className="h-4 w-4" />
                Recurring Task
              </Label>
            </div>

            {formData.hasRecurrence && (
              <Card className="p-3 space-y-3 bg-muted/50">
                <div>
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select value={formData.recurrenceFreq} onValueChange={(val) => setFormData({ ...formData, recurrenceFreq: val as RecurrenceFrequency })}>
                    <SelectTrigger id="frequency" data-testid="select-frequency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(formData.recurrenceFreq === "weekly" || formData.recurrenceFreq === "biweekly") && (
                  <div>
                    <Label>Days of Week</Label>
                    <div className="grid grid-cols-7 gap-1 mt-2">
                      {dayNames.map((day, idx) => (
                        <Button
                          key={idx}
                          size="sm"
                          variant={formData.recurrenceDays.includes(idx) ? "default" : "outline"}
                          onClick={() => {
                            const days = formData.recurrenceDays.includes(idx)
                              ? formData.recurrenceDays.filter((d) => d !== idx)
                              : [...formData.recurrenceDays, idx];
                            setFormData({ ...formData, recurrenceDays: days });
                          }}
                          className="p-1 h-8 text-xs"
                          data-testid={`button-day-${idx}`}
                        >
                          {day}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="end-date">End Date (optional)</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={formData.recurrenceEnd}
                    onChange={(e) => setFormData({ ...formData, recurrenceEnd: e.target.value })}
                    data-testid="input-end-date"
                  />
                </div>

                <div>
                  <Label htmlFor="count">Max Occurrences (optional)</Label>
                  <Input
                    id="count"
                    type="number"
                    value={formData.recurrenceCount}
                    onChange={(e) => setFormData({ ...formData, recurrenceCount: e.target.value })}
                    placeholder="e.g., 10"
                    data-testid="input-max-occurrences"
                  />
                </div>
              </Card>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={handleSubmit} className="flex-1" data-testid="button-save-template">
                Save Template
              </Button>
              <Button onClick={resetForm} variant="outline" data-testid="button-cancel-template">
                Cancel
              </Button>
            </div>
          </Card>
        )}

        <div className="space-y-2">
          {templates.map((template) => (
            <Card key={template.id} className="p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium" data-testid={`text-template-name-${template.id}`}>{template.name}</h3>
                  <p className="text-sm text-muted-foreground">{template.title}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {template.estMinutes}m
                    </span>
                    {template.recurrence && (
                      <span className="flex items-center gap-1">
                        <Repeat className="h-3 w-3" />
                        {template.recurrence.frequency}
                      </span>
                    )}
                    {template.preferredTimeOfDay && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {template.preferredTimeOfDay}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteTemplate(template.id)}
                  data-testid={`button-delete-template-${template.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleCreateInstance(template.id)}
                  data-testid={`button-create-instance-${template.id}`}
                >
                  Create Now
                </Button>
                {template.recurrence && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleGenerateRecurring(template.id)}
                    data-testid={`button-generate-recurring-${template.id}`}
                  >
                    Generate Month
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
