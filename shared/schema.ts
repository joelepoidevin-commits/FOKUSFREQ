import { z } from "zod";

export type Priority = 1 | 2 | 3;
export type EnergyBand = "low" | "med" | "high";
export type SessionStatus = "planned" | "in-progress" | "done" | "overdue" | "canceled";
export type TimeUnit = "minutes" | "hours" | "days" | "months";

export interface Category {
  id: string;
  name: string;
  color?: string;
  parentId?: string | null;
  protected?: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  categoryId?: string | null;
  targetDate?: string | null;
  done?: boolean;
  progress?: number;
  estimatedTime?: number;
  estimatedTimeUnit?: TimeUnit;
}

export interface LongTermGoal {
  id: string;
  title: string;
  vision?: string;
  categoryId?: string | null;
  horizon?: "3m" | "6m" | "12m" | "24m" | "36m" | "custom";
  targetDate?: string | null;
  done?: boolean;
  progress?: number;
  estimatedTime?: number;
  estimatedTimeUnit?: TimeUnit;
}

export type RecurrenceFrequency = "daily" | "weekly" | "biweekly" | "monthly";

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval?: number;
  daysOfWeek?: number[]; // 0=Sunday, 6=Saturday
  endDate?: string | null;
  count?: number | null; // Max occurrences
}

export interface TaskTemplate {
  id: string;
  name: string;
  title: string;
  categoryId?: string | null;
  subcategoryId?: string | null;
  goalId?: string | null;
  longTermGoalId?: string | null;
  estMinutes: number;
  estimatedTime?: number;
  estimatedTimeUnit?: TimeUnit;
  priority: Priority;
  hardTime?: boolean;
  splitAllowed?: boolean;
  energy?: EnergyBand;
  notes?: string;
  recurrence?: RecurrenceRule | null;
  preferredTimeOfDay?: string | null; // HH:mm format
}

export interface Task {
  id: string;
  title: string;
  categoryId?: string | null;
  subcategoryId?: string | null;
  goalId?: string | null;
  longTermGoalId?: string | null;
  estMinutes: number;
  estimatedTime?: number;
  estimatedTimeUnit?: TimeUnit;
  priority: Priority;
  hardTime?: boolean;
  splitAllowed?: boolean;
  deadlineAt?: string | null;
  windowStart?: string | null;
  windowEnd?: string | null;
  energy?: EnergyBand;
  notes?: string;
  templateId?: string | null;
  recurrenceId?: string | null; // Links recurring instances
  dependencies?: string[]; // Task IDs this task depends on
}

export interface Session {
  id: string;
  taskId: string;
  title: string;
  categoryId?: string | null;
  subcategoryId?: string | null;
  priority: Priority;
  start: string;
  end: string;
  plannedMinutes: number;
  actualMinutes?: number;
  status: SessionStatus;
  locked?: boolean;
  soft?: boolean;
  splittable?: boolean;
  energy?: EnergyBand;
}

export interface QueueItem {
  id: string;
  taskId: string;
  minutes: number;
  reason: "overflow" | "user" | "overlap";
  suggestedSlots?: { start: string; end: string }[];
}

export const insertCategorySchema = z.object({
  name: z.string().min(1),
  color: z.string().optional(),
  parentId: z.string().nullable().optional(),
  protected: z.boolean().optional(),
});

export const insertGoalSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  targetDate: z.string().nullable().optional(),
  done: z.boolean().optional(),
  progress: z.number().min(0).max(100).optional(),
  estimatedTime: z.number().positive().optional(),
  estimatedTimeUnit: z.enum(["minutes", "hours", "days", "months"]).optional(),
});

export const insertTaskSchema = z.object({
  title: z.string().min(1),
  categoryId: z.string().nullable().optional(),
  subcategoryId: z.string().nullable().optional(),
  goalId: z.string().nullable().optional(),
  longTermGoalId: z.string().nullable().optional(),
  estMinutes: z.number().min(5),
  priority: z.number().min(1).max(3),
  hardTime: z.boolean().optional(),
  splitAllowed: z.boolean().optional(),
  energy: z.enum(["low", "med", "high"]).optional(),
  notes: z.string().optional(),
  estimatedTime: z.number().positive().optional(),
  estimatedTimeUnit: z.enum(["minutes", "hours", "days", "months"]).optional(),
});

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type CelebrationType = "task" | "goal" | "longTermGoal" | "achievement" | "levelUp" | "streak";
export type CelebrationSize = "small" | "medium" | "large";

export type ThemePreset = "default" | "ocean" | "forest" | "sunset" | "lavender" | "custom";
export type LayoutDensity = "compact" | "comfortable" | "spacious";
export type DefaultView = "home" | "calendar" | "goals" | "analytics" | "categories";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string | null;
  xpReward: number;
  category?: "completion" | "organization" | "streak" | "mastery";
}

export interface GamificationProfile {
  totalXP: number;
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  tasksCompleted: number;
  goalsCompleted: number;
  longTermGoalsCompleted: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  achievements: Achievement[];
}

export interface CelebrationEvent {
  id: string;
  type: CelebrationType;
  size: CelebrationSize;
  message: string;
  xpGained?: number;
  achievementId?: string | null;
  timestamp: string;
}

export interface UserProfile {
  themePreset: ThemePreset;
  darkMode: boolean;
  customColors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    foreground?: string;
  };
  layoutDensity: LayoutDensity;
  defaultView: DefaultView;
  notificationsEnabled: boolean;
  notificationTiming: number;
  mobileOptimized: boolean;
  profilePictureUrl?: string | null;
  calendarIntegrations?: {
    googleCalendar?: boolean;
    outlookCalendar?: boolean;
  };
}

export const insertUserProfileSchema = z.object({
  themePreset: z.enum(["default", "ocean", "forest", "sunset", "lavender", "custom"]),
  darkMode: z.boolean(),
  customColors: z.object({
    primary: z.string().optional(),
    secondary: z.string().optional(),
    accent: z.string().optional(),
    background: z.string().optional(),
    foreground: z.string().optional(),
  }).optional(),
  layoutDensity: z.enum(["compact", "comfortable", "spacious"]),
  defaultView: z.enum(["home", "calendar", "goals", "analytics", "categories"]),
  notificationsEnabled: z.boolean(),
  notificationTiming: z.number().min(0),
  mobileOptimized: z.boolean(),
  profilePictureUrl: z.string().nullable().optional(),
  calendarIntegrations: z.object({
    googleCalendar: z.boolean().optional(),
    outlookCalendar: z.boolean().optional(),
  }).optional(),
});

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
