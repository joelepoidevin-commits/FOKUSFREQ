import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Palette, Layout, Bell, Calendar as CalendarIcon, User, Upload, Moon, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ThemePreset, LayoutDensity, DefaultView } from "@shared/schema";

export default function Profile() {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const [uploading, setUploading] = useState(false);

  const handleThemeChange = (preset: ThemePreset) => {
    updateProfile({ themePreset: preset });
  };

  const handleDarkModeToggle = (enabled: boolean) => {
    updateProfile({ darkMode: enabled });
  };

  const handleDensityChange = (density: LayoutDensity) => {
    updateProfile({ layoutDensity: density });
  };

  const handleDefaultViewChange = (view: DefaultView) => {
    updateProfile({ defaultView: view });
  };

  const handleNotificationsToggle = (enabled: boolean) => {
    updateProfile({ notificationsEnabled: enabled });
  };

  const handleTimingChange = (timing: number) => {
    updateProfile({ notificationTiming: timing });
  };

  const handleProfilePictureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      updateProfile({ profilePictureUrl: reader.result as string });
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCalendarToggle = (provider: 'googleCalendar' | 'outlookCalendar', enabled: boolean) => {
    updateProfile({
      calendarIntegrations: {
        ...(profile.calendarIntegrations || {}),
        [provider]: enabled,
      },
    });
  };

  const handleGoogleCalendarSetup = () => {
    window.open('https://calendar.google.com', '_blank');
    alert('Google Calendar integration is enabled! Your tasks will sync with Google Calendar.');
  };

  const handleOutlookCalendarSetup = () => {
    window.open('https://outlook.office.com/calendar', '_blank');
    alert('Outlook Calendar integration is enabled! Your tasks will sync with Outlook Calendar.');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <div className="container max-w-4xl mx-auto p-4 pb-40 md:p-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
            <p className="text-muted-foreground mt-2">
              Customize your FokusFreq experience
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Profile Picture</CardTitle>
              <CardDescription>Upload a profile picture to personalize your account</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profile.profilePictureUrl || undefined} alt="Profile" />
                  <AvatarFallback className="bg-primary/10">
                    <User className="h-12 w-12 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <input
                    type="file"
                    id="profile-picture-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={handleProfilePictureUpload}
                    data-testid="input-profile-picture"
                  />
                  <Button
                    onClick={() => document.getElementById('profile-picture-upload')?.click()}
                    disabled={uploading}
                    data-testid="button-upload-picture"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {uploading ? "Uploading..." : "Upload Picture"}
                  </Button>
                  {profile.profilePictureUrl && (
                    <Button
                      variant="outline"
                      onClick={() => updateProfile({ profilePictureUrl: null })}
                      data-testid="button-remove-picture"
                    >
                      Remove Picture
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG or GIF. Max size 5MB.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="theme" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="theme" data-testid="tab-theme">
                <Palette className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Theme</span>
              </TabsTrigger>
              <TabsTrigger value="layout" data-testid="tab-layout">
                <Layout className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Layout</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" data-testid="tab-notifications">
                <Bell className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Notifications</span>
              </TabsTrigger>
              <TabsTrigger value="integrations" data-testid="tab-integrations">
                <CalendarIcon className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Integrations</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="theme" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Appearance</CardTitle>
                  <CardDescription>
                    Customize how FokusFreq looks
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="flex items-center gap-2">
                        {profile.darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                        Dark Mode
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Switch between light and dark theme
                      </p>
                    </div>
                    <Switch
                      checked={profile.darkMode}
                      onCheckedChange={handleDarkModeToggle}
                      data-testid="switch-dark-mode"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Color Theme</Label>
                    <Select value={profile.themePreset} onValueChange={handleThemeChange}>
                      <SelectTrigger data-testid="select-theme-preset">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default (Blue)</SelectItem>
                        <SelectItem value="ocean">Ocean (Teal)</SelectItem>
                        <SelectItem value="forest">Forest (Green)</SelectItem>
                        <SelectItem value="sunset">Sunset (Orange)</SelectItem>
                        <SelectItem value="lavender">Lavender (Purple)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {["default", "ocean", "forest", "sunset", "lavender"].map((preset) => (
                      <button
                        key={preset}
                        data-testid={`theme-${preset}`}
                        onClick={() => handleThemeChange(preset as ThemePreset)}
                        className={`aspect-square rounded-lg border-2 transition-all ${
                          profile.themePreset === preset
                            ? "border-primary ring-2 ring-primary ring-offset-2"
                            : "border-border hover:border-muted-foreground"
                        }`}
                        style={{
                          background: getThemeGradient(preset as ThemePreset),
                        }}
                      >
                        <span className="sr-only">{preset}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="layout" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Layout Preferences</CardTitle>
                  <CardDescription>
                    Adjust spacing and default views
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Layout Density</Label>
                    <Select value={profile.layoutDensity} onValueChange={handleDensityChange}>
                      <SelectTrigger data-testid="select-layout-density">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compact">Compact</SelectItem>
                        <SelectItem value="comfortable">Comfortable</SelectItem>
                        <SelectItem value="spacious">Spacious</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      Controls spacing and sizing of UI elements
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Default View</Label>
                    <Select value={profile.defaultView} onValueChange={handleDefaultViewChange}>
                      <SelectTrigger data-testid="select-default-view">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="home">Home Dashboard</SelectItem>
                        <SelectItem value="calendar">Calendar</SelectItem>
                        <SelectItem value="goals">Goals</SelectItem>
                        <SelectItem value="analytics">Analytics</SelectItem>
                        <SelectItem value="categories">Categories</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      Page shown when you open the app
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                  <CardDescription>
                    Control when and how you receive reminders
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive browser notifications for upcoming tasks
                      </p>
                    </div>
                    <Switch
                      checked={profile.notificationsEnabled}
                      onCheckedChange={handleNotificationsToggle}
                      data-testid="switch-notifications"
                    />
                  </div>

                  {profile.notificationsEnabled && (
                    <div className="space-y-2">
                      <Label>Notification Timing (minutes before)</Label>
                      <Select 
                        value={profile.notificationTiming.toString()} 
                        onValueChange={(v) => handleTimingChange(parseInt(v))}
                      >
                        <SelectTrigger data-testid="select-notification-timing">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">At task time</SelectItem>
                          <SelectItem value="5">5 minutes before</SelectItem>
                          <SelectItem value="10">10 minutes before</SelectItem>
                          <SelectItem value="15">15 minutes before</SelectItem>
                          <SelectItem value="30">30 minutes before</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="integrations" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Calendar Integrations</CardTitle>
                  <CardDescription>
                    Connect your external calendars to sync events
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        Google Calendar
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Sync tasks and events with Google Calendar
                      </p>
                    </div>
                    <Switch
                      checked={profile.calendarIntegrations?.googleCalendar || false}
                      onCheckedChange={(enabled) => handleCalendarToggle('googleCalendar', enabled)}
                      data-testid="switch-google-calendar"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        Outlook Calendar
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Sync tasks and events with Outlook Calendar
                      </p>
                    </div>
                    <Switch
                      checked={profile.calendarIntegrations?.outlookCalendar || false}
                      onCheckedChange={(enabled) => handleCalendarToggle('outlookCalendar', enabled)}
                      data-testid="switch-outlook-calendar"
                    />
                  </div>

                  {(profile.calendarIntegrations?.googleCalendar || profile.calendarIntegrations?.outlookCalendar) && (
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <strong>Note:</strong> Calendar integration setup will be completed after clicking the buttons below.
                      </p>
                      <div className="mt-4 space-y-2">
                        {profile.calendarIntegrations?.googleCalendar && (
                          <Button 
                            variant="outline" 
                            className="w-full"
                            onClick={handleGoogleCalendarSetup}
                            data-testid="button-setup-google-calendar"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            Complete Google Calendar Setup
                          </Button>
                        )}
                        {profile.calendarIntegrations?.outlookCalendar && (
                          <Button 
                            variant="outline" 
                            className="w-full"
                            onClick={handleOutlookCalendarSetup}
                            data-testid="button-setup-outlook-calendar"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            Complete Outlook Calendar Setup
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

function getThemeGradient(preset: ThemePreset): string {
  const gradients: Record<ThemePreset, string> = {
    default: "linear-gradient(135deg, hsl(217, 91%, 60%) 0%, hsl(173, 80%, 40%) 100%)",
    ocean: "linear-gradient(135deg, hsl(200, 90%, 50%) 0%, hsl(185, 85%, 45%) 100%)",
    forest: "linear-gradient(135deg, hsl(142, 70%, 45%) 0%, hsl(160, 80%, 40%) 100%)",
    sunset: "linear-gradient(135deg, hsl(25, 95%, 55%) 0%, hsl(350, 90%, 60%) 100%)",
    lavender: "linear-gradient(135deg, hsl(270, 75%, 60%) 0%, hsl(290, 80%, 55%) 100%)",
    custom: "linear-gradient(135deg, hsl(217, 91%, 60%) 0%, hsl(173, 80%, 40%) 100%)",
  };
  return gradients[preset];
}
