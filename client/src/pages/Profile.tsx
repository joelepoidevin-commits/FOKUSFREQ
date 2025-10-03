import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Layout, Bell } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ThemePreset, LayoutDensity, DefaultView } from "@shared/schema";

export default function Profile() {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);

  const handleThemeChange = (preset: ThemePreset) => {
    updateProfile({ themePreset: preset });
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

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="container max-w-4xl mx-auto p-4 md:p-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
            <p className="text-muted-foreground mt-2">
              Customize your ADHD ME experience
            </p>
          </div>

          <Tabs defaultValue="theme" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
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
            </TabsList>

            <TabsContent value="theme" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Color Theme</CardTitle>
                  <CardDescription>
                    Choose a color theme that suits your style
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Theme Preset</Label>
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
