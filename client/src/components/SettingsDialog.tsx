import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, BellOff, Check } from "lucide-react";
import { 
  requestNotificationPermission, 
  getNotificationPermission, 
  getReminderSettings, 
  saveReminderSettings,
  scheduleAllReminders,
  clearAllTimers,
  type ReminderSettings,
  type NotificationPermissionStatus 
} from "@/lib/notifications";
import { useStore } from "@/lib/store";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { sessions } = useStore();
  const [permission, setPermission] = useState<NotificationPermissionStatus>(getNotificationPermission());
  const [settings, setSettings] = useState<ReminderSettings>(getReminderSettings());

  useEffect(() => {
    if (open) {
      setPermission(getNotificationPermission());
      setSettings(getReminderSettings());
    }
  }, [open]);

  const handleRequestPermission = async () => {
    const newPermission = await requestNotificationPermission();
    setPermission(newPermission);
  };

  const handleSave = () => {
    saveReminderSettings(settings);
    if (settings.enabled && permission === "granted") {
      scheduleAllReminders(sessions, settings);
    } else {
      clearAllTimers();
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-settings">
        <DialogHeader>
          <DialogTitle>Reminder Settings</DialogTitle>
          <DialogDescription>
            Configure notifications for upcoming sessions
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Browser Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Permission status: <span className="font-medium capitalize">{permission}</span>
                </p>
              </div>
              {permission === "granted" ? (
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="h-4 w-4" />
                  <span className="text-sm">Enabled</span>
                </div>
              ) : permission === "denied" ? (
                <div className="flex items-center gap-2 text-red-600">
                  <BellOff className="h-4 w-4" />
                  <span className="text-sm">Blocked</span>
                </div>
              ) : (
                <Button 
                  size="sm" 
                  onClick={handleRequestPermission}
                  data-testid="button-request-permission"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Enable
                </Button>
              )}
            </div>

            {permission === "denied" && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                Notifications are blocked. Please enable them in your browser settings.
              </div>
            )}
          </div>

          <div className="space-y-4">
            {permission !== "granted" && settings.enabled && (
              <div className="bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-sm p-3 rounded-md">
                Grant notification permission to receive reminders
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="enable-reminders">Enable Reminders</Label>
                <p className="text-sm text-muted-foreground">
                  Get notified before sessions start
                </p>
              </div>
              <Switch
                id="enable-reminders"
                checked={settings.enabled}
                onCheckedChange={(checked) => setSettings({ ...settings, enabled: checked })}
                data-testid="switch-enable-reminders"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minutes-before">Remind me before</Label>
              <Select 
                value={settings.minutesBefore.toString()} 
                onValueChange={(val) => setSettings({ ...settings, minutesBefore: parseInt(val) })}
                disabled={!settings.enabled || permission !== "granted"}
              >
                <SelectTrigger id="minutes-before" data-testid="select-minutes-before">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 minute</SelectItem>
                  <SelectItem value="5">5 minutes</SelectItem>
                  <SelectItem value="10">10 minutes</SelectItem>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show-on-start">Session Start Notification</Label>
                <p className="text-sm text-muted-foreground">
                  Also notify when session begins
                </p>
              </div>
              <Switch
                id="show-on-start"
                checked={settings.showOnStart}
                onCheckedChange={(checked) => setSettings({ ...settings, showOnStart: checked })}
                disabled={!settings.enabled || permission !== "granted"}
                data-testid="switch-show-on-start"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={handleSave} className="flex-1" data-testid="button-save-settings">
              Save Settings
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-settings">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
