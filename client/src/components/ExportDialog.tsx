import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Download, FileJson, FileText, Calendar, AlertCircle } from "lucide-react";
import { exportSessions, type ExportFormat, type ExportPeriod } from "@/lib/export";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import dayjs from "dayjs";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  const { sessions, tasks, categories } = useStore();
  const { toast } = useToast();
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [period, setPeriod] = useState<ExportPeriod>("week");
  const [customStart, setCustomStart] = useState(dayjs().subtract(7, "day").format("YYYY-MM-DD"));
  const [customEnd, setCustomEnd] = useState(dayjs().format("YYYY-MM-DD"));
  const [error, setError] = useState<string | null>(null);

  const handleExport = () => {
    setError(null);
    
    const startDate = period === "custom" ? new Date(customStart) : undefined;
    const endDate = period === "custom" ? new Date(customEnd) : undefined;
    
    try {
      exportSessions(sessions, tasks, categories, format, period, startDate, endDate);
      toast({
        title: "Export successful",
        description: "Your data has been downloaded",
      });
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Export failed";
      setError(message);
      toast({
        title: "Export failed",
        description: message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-export">
        <DialogHeader>
          <DialogTitle>Export Data</DialogTitle>
          <DialogDescription>
            Download your sessions and tasks as a report
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Export Format</Label>
            <RadioGroup value={format} onValueChange={(val) => setFormat(val as ExportFormat)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="format-csv" data-testid="radio-csv" />
                <Label htmlFor="format-csv" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  CSV (Spreadsheet)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="format-json" data-testid="radio-json" />
                <Label htmlFor="format-json" className="flex items-center gap-2 cursor-pointer">
                  <FileJson className="h-4 w-4" />
                  JSON (Data)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Time Period</Label>
            <Select value={period} onValueChange={(val) => setPeriod(val as ExportPeriod)}>
              <SelectTrigger data-testid="select-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last 30 Days</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {period === "custom" && (
            <div className="space-y-3 p-4 bg-muted rounded-lg">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={customStart}
                    onChange={(e) => {
                      setCustomStart(e.target.value);
                      setError(null);
                    }}
                    data-testid="input-start-date"
                  />
                </div>
                <div>
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={customEnd}
                    onChange={(e) => {
                      setCustomEnd(e.target.value);
                      setError(null);
                    }}
                    data-testid="input-end-date"
                  />
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          )}

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium">What gets exported:</p>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>Sessions within the selected time period</li>
                  <li>Associated tasks and categories</li>
                  <li>Completion status and time tracking</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={handleExport} className="flex-1" data-testid="button-export">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-export">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
