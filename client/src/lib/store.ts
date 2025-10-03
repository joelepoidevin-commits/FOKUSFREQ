import { create } from "zustand";
import { v4 as uuid } from "uuid";
import dayjs from "dayjs";
import type { Task, Session, QueueItem, Category, Goal, LongTermGoal, Priority, EnergyBand, TaskTemplate, RecurrenceRule, TimeUnit, GamificationProfile, CelebrationEvent, Achievement, UserProfile } from "@shared/schema";

type State = {
  categories: Category[];
  tasks: Task[];
  sessions: Session[];
  queue: QueueItem[];
  goals: Goal[];
  longTermGoals: LongTermGoal[];
  templates: TaskTemplate[];
  focusSessionId?: string | null;
  seeded?: boolean;
  currentView: "day" | "week" | "month" | "agenda";
  selectedDate: Date;
  showQuickAdd: boolean;
  showQueue: boolean;
  showFocusMode: boolean;
  showTemplates: boolean;
  gamification: GamificationProfile;
  celebrationQueue: CelebrationEvent[];
  profile: UserProfile;
  calendarFilters: {
    tasks: boolean;
    goals: boolean;
    appointments: boolean;
    tasksForGoals: boolean;
  };
};

type Actions = {
  // Categories
  addCategory: (name: string, color?: string, parentId?: string | null, protectedFlag?: boolean) => string;
  renameCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  toggleProtected: (id: string, value: boolean) => void;

  // Goals
  addGoal: (title: string, categoryId?: string | null, targetDate?: Date | null, estimatedTime?: number, estimatedTimeUnit?: TimeUnit) => string;
  completeGoal: (id: string, done: boolean) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  deleteGoal: (id: string) => void;
  addLongTermGoal: (title: string, horizon?: LongTermGoal["horizon"], targetDate?: Date | null, categoryId?: string | null) => string;
  completeLongTermGoal: (id: string, done: boolean) => void;
  deleteLongTermGoal: (id: string) => void;

  // Tasks & Sessions
  quickAdd: (p: {
    title: string;
    categoryId?: string | null;
    subcategoryId?: string | null;
    estMinutes: number;
    estimatedTime?: number;
    estimatedTimeUnit?: TimeUnit;
    priority?: Priority;
    when?: Date;
    goalId?: string | null;
    longTermGoalId?: string | null;
    soft?: boolean;
    hardTime?: boolean;
    splitAllowed?: boolean;
    energy?: EnergyBand;
    notes?: string;
  }) => void;
  updateSession: (s: Partial<Session> & { id: string }) => void;
  deleteSession: (id: string) => void;
  moveSession: (sessionId: string, start: Date, end: Date) => void;
  updateTask: (t: Partial<Task> & { id: string }) => void;
  
  // Task Dependencies
  addDependency: (taskId: string, dependsOnTaskId: string) => void;
  removeDependency: (taskId: string, dependsOnTaskId: string) => void;
  getBlockedTasks: () => Task[];
  isTaskBlocked: (taskId: string) => boolean;

  // Focus Mode
  startFocus: (sessionId: string) => void;
  completeFocus: (sessionId: string, actualMinutes: number) => void;
  extendSession: (sessionId: string, minutes: number) => void;

  // Queue
  addToQueue: (qi: QueueItem) => void;
  removeFromQueue: (id: string) => void;
  scheduleFromQueue: (queueItemId: string, start: Date) => void;
  clearQueue: () => void;

  // Templates
  addTemplate: (template: Omit<TaskTemplate, "id">) => string;
  updateTemplate: (id: string, updates: Partial<TaskTemplate>) => void;
  deleteTemplate: (id: string) => void;
  createTaskFromTemplate: (templateId: string, when?: Date) => void;
  generateRecurringTasks: (templateId: string, startDate: Date, endDate: Date) => void;

  // UI State
  setCurrentView: (view: "day" | "week" | "month" | "agenda") => void;
  setSelectedDate: (date: Date) => void;
  toggleQuickAdd: () => void;
  toggleQueue: () => void;
  toggleTemplates: () => void;
  closeFocusMode: () => void;
  navigateDate: (direction: "prev" | "next" | "today") => void;
  toggleCalendarFilter: (filterType: "tasks" | "goals" | "appointments" | "tasksForGoals") => void;

  // Gamification
  gainXP: (amount: number, reason: string) => void;
  checkAndLevelUp: () => void;
  updateStreak: () => void;
  unlockAchievement: (achievementId: string) => void;
  checkAchievements: () => void;
  scheduleCelebration: (event: Omit<CelebrationEvent, "id" | "timestamp">) => void;
  consumeCelebration: (id: string) => void;
  clearCelebrations: () => void;

  // Profile
  updateProfile: (updates: Partial<UserProfile>) => void;
};

const STORAGE_KEY = "adhd-me-app";

const createDefaultGamification = (): GamificationProfile => ({
  totalXP: 0,
  level: 1,
  currentLevelXP: 0,
  nextLevelXP: 100,
  tasksCompleted: 0,
  goalsCompleted: 0,
  longTermGoalsCompleted: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  achievements: [],
});

const createDefaultProfile = (): UserProfile => ({
  themePreset: "default",
  darkMode: false,
  layoutDensity: "comfortable",
  defaultView: "home",
  notificationsEnabled: true,
  notificationTiming: 5,
  mobileOptimized: true,
  profilePictureUrl: null,
  calendarIntegrations: {
    googleCalendar: false,
    outlookCalendar: false,
  },
});

const fallback = (): State => ({
  categories: [],
  tasks: [],
  sessions: [],
  queue: [],
  goals: [],
  longTermGoals: [],
  templates: [],
  focusSessionId: null,
  seeded: false,
  currentView: "day",
  selectedDate: new Date(),
  showQuickAdd: false,
  showQueue: false,
  showFocusMode: false,
  showTemplates: false,
  gamification: createDefaultGamification(),
  celebrationQueue: [],
  profile: createDefaultProfile(),
  calendarFilters: {
    tasks: true,
    goals: true,
    appointments: true,
    tasksForGoals: true,
  },
});

const load = (): State => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...parsed,
        selectedDate: new Date(parsed.selectedDate || new Date()),
        showQuickAdd: false,
        showQueue: false,
        showFocusMode: false,
        showTemplates: false,
        templates: parsed.templates || [],
        gamification: parsed.gamification || createDefaultGamification(),
        celebrationQueue: parsed.celebrationQueue || [],
        profile: parsed.profile || createDefaultProfile(),
        calendarFilters: parsed.calendarFilters || {
          tasks: true,
          goals: true,
          appointments: true,
          tasksForGoals: true,
        },
      };
    }
    return fallback();
  } catch {
    return fallback();
  }
};

const save = (s: State) => {
  const toSave = {
    ...s,
    showQuickAdd: false,
    showQueue: false,
    showFocusMode: false,
    showTemplates: false,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
};

function seedDefaults(s: State): State {
  if (s.seeded) return s;

  const healthId = uuid();
  const businessId = uuid();
  const cleaningId = uuid();
  const sonTimeId = uuid();
  const uberId = uuid();
  const degreeId = uuid();
  const personalId = uuid();

  const categories: Category[] = [
    { id: healthId, name: "Health", color: "#22c55e", parentId: null, protected: true },
    { id: businessId, name: "Business", color: "#60a5fa", parentId: null, protected: false },
    { id: cleaningId, name: "Cleaning/Organization", color: "#a78bfa", parentId: null, protected: false },
    { id: sonTimeId, name: "Time with Son", color: "#f59e0b", parentId: null, protected: true },
    { id: uberId, name: "Uber Driving", color: "#f43f5e", parentId: null, protected: false },
    { id: degreeId, name: "Online Degree", color: "#06b6d4", parentId: null, protected: false },
    { id: personalId, name: "Personal Time/Relaxation", color: "#10b981", parentId: null, protected: true },
    { id: uuid(), name: "Sleep", color: "#22c55e", parentId: healthId, protected: true },
    { id: uuid(), name: "Workout", color: "#22c55e", parentId: healthId, protected: false },
    { id: uuid(), name: "Outreach", color: "#60a5fa", parentId: businessId, protected: false },
    { id: uuid(), name: "Deep Work", color: "#60a5fa", parentId: businessId, protected: false },
  ];

  const goals: Goal[] = [
    {
      id: uuid(),
      title: "Launch MVP",
      categoryId: businessId,
      targetDate: dayjs().add(1, "month").toISOString(),
      done: false,
      progress: 65,
    },
    {
      id: uuid(),
      title: "Complete Course Module",
      categoryId: degreeId,
      targetDate: dayjs().add(1, "week").toISOString(),
      done: false,
      progress: 30,
    },
  ];

  const longTermGoals: LongTermGoal[] = [
    {
      id: uuid(),
      title: "Complete Online Degree",
      horizon: "24m",
      targetDate: dayjs().add(2, "year").toISOString(),
      done: false,
      progress: 25,
    },
    {
      id: uuid(),
      title: "Establish Sustainable Business",
      horizon: "12m",
      targetDate: dayjs().add(1, "year").toISOString(),
      done: false,
      progress: 40,
    },
  ];

  // Create some sample sessions for today
  const today = dayjs().startOf("day");
  const sampleSessions: Session[] = [
    {
      id: uuid(),
      taskId: uuid(),
      title: "Morning Workout",
      categoryId: healthId,
      priority: 2,
      start: today.hour(7).toISOString(),
      end: today.hour(7).minute(30).toISOString(),
      plannedMinutes: 30,
      status: "done",
      energy: "high",
      soft: false,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Time with Son - Park",
      categoryId: sonTimeId,
      priority: 1,
      start: today.hour(8).toISOString(),
      end: today.hour(9).minute(30).toISOString(),
      plannedMinutes: 90,
      status: "done",
      energy: "high",
      locked: true,
      soft: false,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Client Outreach Calls",
      categoryId: businessId,
      priority: 1,
      start: today.hour(10).toISOString(),
      end: today.hour(12).toISOString(),
      plannedMinutes: 120,
      status: "done",
      energy: "med",
      soft: true,
      splittable: true,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Lunch Break",
      categoryId: personalId,
      priority: 2,
      start: today.hour(12).toISOString(),
      end: today.hour(12).minute(45).toISOString(),
      plannedMinutes: 45,
      status: "done",
      energy: "low",
      soft: false,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Deep Work - MVP Features",
      categoryId: businessId,
      priority: 1,
      start: today.hour(13).toISOString(),
      end: today.hour(15).toISOString(),
      plannedMinutes: 120,
      status: "in-progress",
      energy: "high",
      soft: true,
      splittable: true,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Study: Course Module 3",
      categoryId: degreeId,
      priority: 2,
      start: today.hour(15).toISOString(),
      end: today.hour(15).minute(45).toISOString(),
      plannedMinutes: 45,
      status: "planned",
      energy: "med",
      soft: true,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "House Cleaning",
      categoryId: cleaningId,
      priority: 3,
      start: today.hour(16).toISOString(),
      end: today.hour(17).minute(30).toISOString(),
      plannedMinutes: 90,
      status: "planned",
      energy: "low",
      soft: true,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Uber Driving Shift",
      categoryId: uberId,
      priority: 2,
      start: today.hour(18).toISOString(),
      end: today.hour(21).toISOString(),
      plannedMinutes: 180,
      status: "planned",
      energy: "med",
      soft: true,
    },
    {
      id: uuid(),
      taskId: uuid(),
      title: "Personal Time",
      categoryId: personalId,
      priority: 3,
      start: today.hour(21).toISOString(),
      end: today.hour(22).toISOString(),
      plannedMinutes: 60,
      status: "planned",
      energy: "low",
      soft: false,
    },
  ];

  const queueItems: QueueItem[] = [
    {
      id: uuid(),
      taskId: uuid(),
      minutes: 45,
      reason: "overflow",
      suggestedSlots: [
        {
          start: dayjs().add(1, "day").hour(10).toISOString(),
          end: dayjs().add(1, "day").hour(10).minute(45).toISOString(),
        },
        {
          start: dayjs().add(1, "day").hour(15).toISOString(),
          end: dayjs().add(1, "day").hour(15).minute(45).toISOString(),
        },
      ],
    },
    {
      id: uuid(),
      taskId: uuid(),
      minutes: 30,
      reason: "user",
      suggestedSlots: [
        {
          start: today.hour(20).toISOString(),
          end: today.hour(20).minute(30).toISOString(),
        },
        {
          start: dayjs().add(1, "day").hour(7).toISOString(),
          end: dayjs().add(1, "day").hour(7).minute(30).toISOString(),
        },
      ],
    },
    {
      id: uuid(),
      taskId: uuid(),
      minutes: 60,
      reason: "overlap",
      suggestedSlots: [
        {
          start: dayjs().add(1, "day").hour(11).toISOString(),
          end: dayjs().add(1, "day").hour(12).toISOString(),
        },
        {
          start: dayjs().add(2, "day").hour(14).toISOString(),
          end: dayjs().add(2, "day").hour(15).toISOString(),
        },
      ],
    },
  ];

  const achievements: Achievement[] = [
    {
      id: "first-task",
      name: "First Steps",
      description: "Complete your first task",
      icon: "✓",
      xpReward: 25,
      category: "completion",
    },
    {
      id: "task-10",
      name: "Getting Started",
      description: "Complete 10 tasks",
      icon: "⚡",
      xpReward: 50,
      category: "completion",
    },
    {
      id: "task-50",
      name: "Task Master",
      description: "Complete 50 tasks",
      icon: "🌟",
      xpReward: 100,
      category: "completion",
    },
    {
      id: "first-goal",
      name: "Goal Getter",
      description: "Complete your first goal",
      icon: "🎯",
      xpReward: 75,
      category: "completion",
    },
    {
      id: "first-longterm-goal",
      name: "Visionary",
      description: "Complete your first long-term goal",
      icon: "🏆",
      xpReward: 250,
      category: "completion",
    },
    {
      id: "streak-7",
      name: "Week Warrior",
      description: "Maintain a 7-day streak",
      icon: "🔥",
      xpReward: 100,
      category: "streak",
    },
    {
      id: "streak-30",
      name: "Consistency King",
      description: "Maintain a 30-day streak",
      icon: "👑",
      xpReward: 300,
      category: "streak",
    },
    {
      id: "level-5",
      name: "Rising Star",
      description: "Reach level 5",
      icon: "⭐",
      xpReward: 100,
      category: "mastery",
    },
    {
      id: "level-10",
      name: "Pro Planner",
      description: "Reach level 10",
      icon: "💫",
      xpReward: 250,
      category: "mastery",
    },
    {
      id: "organized",
      name: "Organization Wizard",
      description: "Create 5 categories",
      icon: "📁",
      xpReward: 50,
      category: "organization",
    },
  ];

  return {
    ...s,
    categories,
    goals,
    longTermGoals,
    sessions: sampleSessions,
    queue: queueItems,
    seeded: true,
    gamification: {
      ...s.gamification,
      achievements,
    },
  };
}

export const useStore = create<State & Actions>((set, get) => ({
  ...seedDefaults(load()),

  // Categories
  addCategory: (name, color, parentId = null, protectedFlag = false) => {
    const id = uuid();
    set((s) => {
      const next = {
        ...s,
        categories: [...s.categories, { id, name, color, parentId, protected: protectedFlag }],
      };
      save(next);
      return next;
    });
    return id;
  },

  renameCategory: (id, name) =>
    set((s) => {
      const categories = s.categories.map((c) => (c.id === id ? { ...c, name } : c));
      const next = { ...s, categories };
      save(next);
      return next;
    }),

  deleteCategory: (id) =>
    set((s) => {
      const categories = s.categories.filter((c) => c.id !== id && c.parentId !== id);
      const next = { ...s, categories };
      save(next);
      return next;
    }),

  toggleProtected: (id, value) =>
    set((s) => {
      const categories = s.categories.map((c) => (c.id === id ? { ...c, protected: value } : c));
      const next = { ...s, categories };
      save(next);
      return next;
    }),

  // Goals
  addGoal: (title, categoryId = null, targetDate = null, estimatedTime = undefined, estimatedTimeUnit = undefined) => {
    const id = uuid();
    set((s) => {
      const g: Goal = {
        id,
        title,
        categoryId,
        targetDate: targetDate ? targetDate.toISOString() : null,
        done: false,
        progress: 0,
        estimatedTime,
        estimatedTimeUnit,
      };
      const next = { ...s, goals: [...s.goals, g] };
      save(next);
      return next;
    });
    return id;
  },

  completeGoal: (id, done) => {
    set((s) => {
      const goals = s.goals.map((g) => (g.id === id ? { ...g, done, progress: done ? 100 : g.progress } : g));
      
      if (done) {
        const xpGained = 50;
        const celebrationEvent: CelebrationEvent = {
          id: uuid(),
          type: "goal",
          size: "medium",
          message: `Goal Complete! +${xpGained} XP`,
          xpGained,
          timestamp: new Date().toISOString(),
        };
        
        const next = {
          ...s,
          goals,
          gamification: {
            ...s.gamification,
            totalXP: s.gamification.totalXP + xpGained,
            currentLevelXP: s.gamification.currentLevelXP + xpGained,
            goalsCompleted: s.gamification.goalsCompleted + 1,
          },
          celebrationQueue: [...s.celebrationQueue, celebrationEvent],
        };
        save(next);
        return next;
      }
      
      const next = { ...s, goals };
      save(next);
      return next;
    });
    
    if (done) {
      get().checkAndLevelUp();
      get().checkAchievements();
    }
  },

  updateGoalProgress: (id, progress) =>
    set((s) => {
      const goals = s.goals.map((g) => (g.id === id ? { ...g, progress } : g));
      const next = { ...s, goals };
      save(next);
      return next;
    }),

  addLongTermGoal: (title, horizon = "12m", targetDate = null, categoryId = null) => {
    const id = uuid();
    set((s) => {
      const g: LongTermGoal = {
        id,
        title,
        categoryId,
        horizon,
        targetDate: targetDate ? targetDate.toISOString() : null,
        done: false,
        progress: 0,
      };
      const next = { ...s, longTermGoals: [...s.longTermGoals, g] };
      save(next);
      return next;
    });
    return id;
  },

  completeLongTermGoal: (id, done) => {
    set((s) => {
      const L = s.longTermGoals.map((g) => (g.id === id ? { ...g, done, progress: done ? 100 : g.progress } : g));
      
      if (done) {
        const xpGained = 200;
        const celebrationEvent: CelebrationEvent = {
          id: uuid(),
          type: "longTermGoal",
          size: "large",
          message: `🎉 MAJOR GOAL COMPLETE! +${xpGained} XP 🎉`,
          xpGained,
          timestamp: new Date().toISOString(),
        };
        
        const next = {
          ...s,
          longTermGoals: L,
          gamification: {
            ...s.gamification,
            totalXP: s.gamification.totalXP + xpGained,
            currentLevelXP: s.gamification.currentLevelXP + xpGained,
            longTermGoalsCompleted: s.gamification.longTermGoalsCompleted + 1,
          },
          celebrationQueue: [...s.celebrationQueue, celebrationEvent],
        };
        save(next);
        return next;
      }
      
      const next = { ...s, longTermGoals: L };
      save(next);
      return next;
    });
    
    if (done) {
      get().checkAndLevelUp();
      get().checkAchievements();
    }
  },

  deleteGoal: (id) =>
    set((s) => {
      const goals = s.goals.filter((g) => g.id !== id);
      const next = { ...s, goals };
      save(next);
      return next;
    }),

  deleteLongTermGoal: (id) =>
    set((s) => {
      const longTermGoals = s.longTermGoals.filter((g) => g.id !== id);
      const next = { ...s, longTermGoals };
      save(next);
      return next;
    }),

  // Tasks & Sessions
  quickAdd: ({
    title,
    categoryId = null,
    subcategoryId = null,
    estMinutes,
    estimatedTime = undefined,
    estimatedTimeUnit = undefined,
    priority = 2,
    when,
    goalId = null,
    longTermGoalId = null,
    soft = true,
    hardTime = false,
    splitAllowed = true,
    energy = "med",
    notes = undefined,
  }) => {
    const taskId = uuid();
    const sessionId = uuid();
    const start = dayjs(when || new Date()).second(0).millisecond(0);
    const end = start.add(estMinutes, "minute");

    const task: Task = {
      id: taskId,
      title,
      categoryId,
      subcategoryId,
      goalId,
      longTermGoalId,
      estMinutes,
      estimatedTime,
      estimatedTimeUnit,
      priority,
      splitAllowed,
      hardTime,
      energy,
      notes,
    };

    const session: Session = {
      id: sessionId,
      taskId,
      title,
      categoryId,
      subcategoryId,
      priority,
      start: start.toISOString(),
      end: end.toISOString(),
      plannedMinutes: estMinutes,
      status: "planned",
      soft,
      splittable: splitAllowed,
      locked: !!hardTime,
      energy,
    };

    set((s) => {
      const next = { ...s, tasks: [...s.tasks, task], sessions: [...s.sessions, session] };
      save(next);
      return next;
    });
  },

  updateSession: (patch) =>
    set((s) => {
      const sessions = s.sessions.map((ss) => (ss.id === patch.id ? { ...ss, ...patch } : ss));
      const next = { ...s, sessions };
      save(next);
      return next;
    }),

  deleteSession: (id) =>
    set((s) => {
      const sessions = s.sessions.filter((ss) => ss.id !== id);
      const next = { ...s, sessions };
      save(next);
      return next;
    }),

  moveSession: (sessionId, start, end) =>
    set((s) => {
      const sessions = s.sessions.map((ss) =>
        ss.id === sessionId
          ? {
              ...ss,
              start: start.toISOString(),
              end: end.toISOString(),
              plannedMinutes: dayjs(end).diff(dayjs(start), "minute"),
            }
          : ss
      );
      const next = { ...s, sessions };
      save(next);
      return next;
    }),

  updateTask: (patch) =>
    set((s) => {
      const tasks = s.tasks.map((t) => (t.id === patch.id ? { ...t, ...patch } : t));
      const next = { ...s, tasks };
      save(next);
      return next;
    }),

  // Focus Mode
  startFocus: (sessionId) =>
    set((s) => {
      const sessions = s.sessions.map((ss) =>
        ss.id === sessionId ? { ...ss, status: "in-progress" as const } : ss
      );
      const next = { ...s, focusSessionId: sessionId, showFocusMode: true, sessions };
      save(next);
      return next;
    }),

  completeFocus: (sessionId, actualMinutes) => {
    const state = get();
    const session = state.sessions.find((ss) => ss.id === sessionId);
    if (!session) return;

    set((s) => {
      const sessions = s.sessions.map((ss) =>
        ss.id === sessionId ? { ...ss, actualMinutes, status: "done" as const } : ss
      );
      
      const xpGained = 10;
      const celebrationEvent: CelebrationEvent = {
        id: uuid(),
        type: "task",
        size: "small",
        message: `Task Complete! +${xpGained} XP`,
        xpGained,
        timestamp: new Date().toISOString(),
      };
      
      const next = {
        ...s,
        sessions,
        focusSessionId: null,
        showFocusMode: false,
        gamification: {
          ...s.gamification,
          totalXP: s.gamification.totalXP + xpGained,
          currentLevelXP: s.gamification.currentLevelXP + xpGained,
          tasksCompleted: s.gamification.tasksCompleted + 1,
        },
        celebrationQueue: [...s.celebrationQueue, celebrationEvent],
      };
      save(next);
      return next;
    });
    
    get().checkAndLevelUp();
    get().updateStreak();
    get().checkAchievements();
  },

  extendSession: (sessionId, minutes) =>
    set((s) => {
      const sessions = s.sessions.map((ss) => {
        if (ss.id !== sessionId) return ss;
        return {
          ...ss,
          end: dayjs(ss.end).add(minutes, "minute").toISOString(),
          plannedMinutes: ss.plannedMinutes + minutes,
        };
      });
      const next = { ...s, sessions };
      save(next);
      return next;
    }),

  // Queue
  addToQueue: (qi) =>
    set((s) => {
      const next = { ...s, queue: [...s.queue, qi] };
      save(next);
      return next;
    }),

  removeFromQueue: (id) =>
    set((s) => {
      const next = { ...s, queue: s.queue.filter((q) => q.id !== id) };
      save(next);
      return next;
    }),

  scheduleFromQueue: (queueItemId, start) => {
    const state = get();
    const item = state.queue.find((q) => q.id === queueItemId);
    if (!item) return;

    // Try to find the associated task, but it may not exist for orphaned queue items
    const task = state.tasks.find((t) => t.id === item.taskId);

    const end = dayjs(start).add(item.minutes, "minute");
    const session: Session = {
      id: uuid(),
      taskId: item.taskId,
      title: task?.title || `Task ${item.taskId.substring(0, 8)}...`,
      categoryId: task?.categoryId || null,
      subcategoryId: task?.subcategoryId || null,
      priority: task?.priority || 2,
      start: start.toISOString(),
      end: end.toISOString(),
      plannedMinutes: item.minutes,
      status: "planned",
      soft: true,
      splittable: true,
      energy: task?.energy || "med",
    };

    set((s) => {
      const next = {
        ...s,
        sessions: [...s.sessions, session],
        queue: s.queue.filter((q) => q.id !== queueItemId),
      };
      save(next);
      return next;
    });
  },

  clearQueue: () =>
    set((s) => {
      const next = { ...s, queue: [] };
      save(next);
      return next;
    }),

  // Templates
  addTemplate: (template) => {
    const id = uuid();
    set((s) => {
      const next = { ...s, templates: [...s.templates, { ...template, id }] };
      save(next);
      return next;
    });
    return id;
  },

  updateTemplate: (id, updates) =>
    set((s) => {
      const templates = s.templates.map((t) => (t.id === id ? { ...t, ...updates } : t));
      const next = { ...s, templates };
      save(next);
      return next;
    }),

  deleteTemplate: (id) =>
    set((s) => {
      const templates = s.templates.filter((t) => t.id !== id);
      const next = { ...s, templates };
      save(next);
      return next;
    }),

  createTaskFromTemplate: (templateId, when) => {
    const state = get();
    const template = state.templates.find((t) => t.id === templateId);
    if (!template) return;

    const taskId = uuid();
    const sessionId = uuid();
    const start = dayjs(when || new Date()).second(0).millisecond(0);
    const end = start.add(template.estMinutes, "minute");

    const task: Task = {
      id: taskId,
      title: template.title,
      categoryId: template.categoryId,
      subcategoryId: template.subcategoryId,
      goalId: template.goalId,
      longTermGoalId: template.longTermGoalId,
      estMinutes: template.estMinutes,
      priority: template.priority,
      splitAllowed: template.splitAllowed,
      hardTime: template.hardTime,
      energy: template.energy,
      notes: template.notes,
      templateId: template.id,
    };

    const session: Session = {
      id: sessionId,
      taskId,
      title: template.title,
      categoryId: template.categoryId,
      subcategoryId: template.subcategoryId,
      priority: template.priority,
      start: start.toISOString(),
      end: end.toISOString(),
      plannedMinutes: template.estMinutes,
      status: "planned",
      soft: !template.hardTime,
      splittable: template.splitAllowed,
      locked: template.hardTime,
      energy: template.energy,
    };

    set((s) => {
      const next = { ...s, tasks: [...s.tasks, task], sessions: [...s.sessions, session] };
      save(next);
      return next;
    });
  },

  generateRecurringTasks: (templateId, startDate, endDate) => {
    const state = get();
    const template = state.templates.find((t) => t.id === templateId);
    if (!template || !template.recurrence) return;

    const recurrence = template.recurrence;
    const newTasks: Task[] = [];
    const newSessions: Session[] = [];
    const recurrenceId = uuid();

    let current = dayjs(startDate);
    const end = dayjs(endDate);
    let count = 0;

    while (current.isBefore(end) || current.isSame(end, "day")) {
      if (recurrence.count && count >= recurrence.count) break;
      if (recurrence.endDate && current.isAfter(dayjs(recurrence.endDate))) break;

      let shouldCreate = false;

      if (recurrence.frequency === "daily") {
        shouldCreate = true;
      } else if (recurrence.frequency === "weekly") {
        shouldCreate = recurrence.daysOfWeek?.includes(current.day()) ?? false;
      } else if (recurrence.frequency === "biweekly") {
        const weeksSince = current.diff(startDate, "week");
        shouldCreate = weeksSince % 2 === 0 && (recurrence.daysOfWeek?.includes(current.day()) ?? false);
      } else if (recurrence.frequency === "monthly") {
        shouldCreate = current.date() === dayjs(startDate).date();
      }

      if (shouldCreate) {
        const taskId = uuid();
        const sessionId = uuid();
        
        let start = current;
        if (template.preferredTimeOfDay) {
          const [hours, minutes] = template.preferredTimeOfDay.split(":").map(Number);
          start = current.hour(hours).minute(minutes);
        }
        start = start.second(0).millisecond(0);
        const sessionEnd = start.add(template.estMinutes, "minute");

        const task: Task = {
          id: taskId,
          title: template.title,
          categoryId: template.categoryId,
          subcategoryId: template.subcategoryId,
          goalId: template.goalId,
          longTermGoalId: template.longTermGoalId,
          estMinutes: template.estMinutes,
          priority: template.priority,
          splitAllowed: template.splitAllowed,
          hardTime: template.hardTime,
          energy: template.energy,
          notes: template.notes,
          templateId: template.id,
          recurrenceId,
        };

        const session: Session = {
          id: sessionId,
          taskId,
          title: template.title,
          categoryId: template.categoryId,
          subcategoryId: template.subcategoryId,
          priority: template.priority,
          start: start.toISOString(),
          end: sessionEnd.toISOString(),
          plannedMinutes: template.estMinutes,
          status: "planned",
          soft: !template.hardTime,
          splittable: template.splitAllowed,
          locked: template.hardTime,
          energy: template.energy,
        };

        newTasks.push(task);
        newSessions.push(session);
        count++;
      }

      if (recurrence.frequency === "daily") {
        current = current.add(recurrence.interval || 1, "day");
      } else if (recurrence.frequency === "weekly" || recurrence.frequency === "biweekly") {
        current = current.add(1, "day");
      } else if (recurrence.frequency === "monthly") {
        current = current.add(recurrence.interval || 1, "month");
      }
    }

    if (newTasks.length > 0) {
      set((s) => {
        const next = {
          ...s,
          tasks: [...s.tasks, ...newTasks],
          sessions: [...s.sessions, ...newSessions],
        };
        save(next);
        return next;
      });
    }
  },

  // Task Dependencies
  addDependency: (taskId, dependsOnTaskId) => {
    const state = useStore.getState();
    
    if (taskId === dependsOnTaskId) {
      throw new Error("A task cannot depend on itself");
    }
    
    const checkCycle = (currentId: string, targetId: string, visited = new Set<string>()): boolean => {
      if (visited.has(currentId)) return true;
      if (currentId === targetId) return true;
      
      visited.add(currentId);
      const task = state.tasks.find((t) => t.id === currentId);
      const deps = task?.dependencies || [];
      
      return deps.some((depId) => checkCycle(depId, targetId, new Set(visited)));
    };
    
    if (checkCycle(dependsOnTaskId, taskId)) {
      throw new Error("Cannot add dependency: would create a circular dependency");
    }
    
    set((s) => {
      const tasks = s.tasks.map((t) => {
        if (t.id === taskId) {
          const currentDeps = t.dependencies || [];
          if (currentDeps.includes(dependsOnTaskId)) {
            return t;
          }
          return { ...t, dependencies: [...currentDeps, dependsOnTaskId] };
        }
        return t;
      });
      const next = { ...s, tasks };
      save(next);
      return next;
    });
  },

  removeDependency: (taskId, dependsOnTaskId) =>
    set((s) => {
      const tasks = s.tasks.map((t) => {
        if (t.id === taskId) {
          const currentDeps = t.dependencies || [];
          return { ...t, dependencies: currentDeps.filter((id) => id !== dependsOnTaskId) };
        }
        return t;
      });
      const next = { ...s, tasks };
      save(next);
      return next;
    }),

  getBlockedTasks: () => {
    const state = useStore.getState();
    
    const isTaskComplete = (taskId: string): boolean => {
      const taskSessions = state.sessions.filter((s) => s.taskId === taskId);
      if (taskSessions.length === 0) return false;
      return taskSessions.every((s) => s.status === "done");
    };
    
    return state.tasks.filter((task) => {
      const deps = task.dependencies || [];
      return deps.some((depId) => !isTaskComplete(depId));
    });
  },

  isTaskBlocked: (taskId) => {
    const state = useStore.getState();
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || !task.dependencies || task.dependencies.length === 0) {
      return false;
    }
    
    const isTaskComplete = (depTaskId: string): boolean => {
      const taskSessions = state.sessions.filter((s) => s.taskId === depTaskId);
      if (taskSessions.length === 0) return false;
      return taskSessions.every((s) => s.status === "done");
    };
    
    return task.dependencies.some((depId) => !isTaskComplete(depId));
  },

  // UI State
  setCurrentView: (view) => set((s) => ({ ...s, currentView: view })),
  setSelectedDate: (date) => set((s) => ({ ...s, selectedDate: date })),
  toggleQuickAdd: () => set((s) => ({ ...s, showQuickAdd: !s.showQuickAdd })),
  toggleQueue: () => set((s) => ({ ...s, showQueue: !s.showQueue })),
  toggleTemplates: () => set((s) => ({ ...s, showTemplates: !s.showTemplates })),
  closeFocusMode: () => set((s) => ({ ...s, showFocusMode: false, focusSessionId: null })),

  navigateDate: (direction) =>
    set((s) => {
      let newDate = dayjs(s.selectedDate);
      if (direction === "prev") {
        newDate = newDate.subtract(1, s.currentView === "day" ? "day" : s.currentView === "week" ? "week" : "month");
      } else if (direction === "next") {
        newDate = newDate.add(1, s.currentView === "day" ? "day" : s.currentView === "week" ? "week" : "month");
      } else {
        newDate = dayjs();
      }
      return { ...s, selectedDate: newDate.toDate() };
    }),

  toggleCalendarFilter: (filterType) =>
    set((s) => ({
      ...s,
      calendarFilters: {
        ...s.calendarFilters,
        [filterType]: !s.calendarFilters[filterType],
      },
    })),

  // Gamification Actions
  gainXP: (amount, reason) =>
    set((s) => {
      const totalXP = s.gamification.totalXP + amount;
      const currentLevelXP = s.gamification.currentLevelXP + amount;
      
      const next = {
        ...s,
        gamification: {
          ...s.gamification,
          totalXP,
          currentLevelXP,
        },
      };
      save(next);
      return next;
    }),

  checkAndLevelUp: () =>
    set((s) => {
      const { currentLevelXP, nextLevelXP, level } = s.gamification;
      
      if (currentLevelXP >= nextLevelXP) {
        const newLevel = level + 1;
        const remainingXP = currentLevelXP - nextLevelXP;
        const newNextLevelXP = Math.floor(nextLevelXP * 1.5);
        
        const celebrationEvent: CelebrationEvent = {
          id: uuid(),
          type: "levelUp",
          size: "large",
          message: `Level Up! You're now level ${newLevel}!`,
          xpGained: 0,
          timestamp: new Date().toISOString(),
        };
        
        const next = {
          ...s,
          gamification: {
            ...s.gamification,
            level: newLevel,
            currentLevelXP: remainingXP,
            nextLevelXP: newNextLevelXP,
          },
          celebrationQueue: [...s.celebrationQueue, celebrationEvent],
        };
        save(next);
        return next;
      }
      return s;
    }),

  updateStreak: () =>
    set((s) => {
      const today = dayjs().format("YYYY-MM-DD");
      const lastActive = s.gamification.lastActiveDate
        ? dayjs(s.gamification.lastActiveDate).format("YYYY-MM-DD")
        : null;

      let currentStreak = s.gamification.currentStreak;

      if (lastActive === today) {
        return s;
      } else if (lastActive === dayjs().subtract(1, "day").format("YYYY-MM-DD")) {
        currentStreak += 1;
      } else {
        currentStreak = 1;
      }

      const longestStreak = Math.max(s.gamification.longestStreak, currentStreak);

      if (currentStreak > 1 && currentStreak % 7 === 0) {
        const celebrationEvent: CelebrationEvent = {
          id: uuid(),
          type: "streak",
          size: "medium",
          message: `${currentStreak} Day Streak! You're on fire! 🔥`,
          timestamp: new Date().toISOString(),
        };
        
        const next = {
          ...s,
          gamification: {
            ...s.gamification,
            currentStreak,
            longestStreak,
            lastActiveDate: today,
          },
          celebrationQueue: [...s.celebrationQueue, celebrationEvent],
        };
        save(next);
        return next;
      }

      const next = {
        ...s,
        gamification: {
          ...s.gamification,
          currentStreak,
          longestStreak,
          lastActiveDate: today,
        },
      };
      save(next);
      return next;
    }),

  unlockAchievement: (achievementId) =>
    set((s) => {
      const achievement = s.gamification.achievements.find((a) => a.id === achievementId);
      if (!achievement || achievement.unlockedAt) return s;

      const updatedAchievements = s.gamification.achievements.map((a) =>
        a.id === achievementId ? { ...a, unlockedAt: new Date().toISOString() } : a
      );

      const celebrationEvent: CelebrationEvent = {
        id: uuid(),
        type: "achievement",
        size: "medium",
        message: `Achievement Unlocked: ${achievement.name}!`,
        xpGained: achievement.xpReward,
        achievementId,
        timestamp: new Date().toISOString(),
      };

      const totalXP = s.gamification.totalXP + achievement.xpReward;
      const currentLevelXP = s.gamification.currentLevelXP + achievement.xpReward;

      const next = {
        ...s,
        gamification: {
          ...s.gamification,
          achievements: updatedAchievements,
          totalXP,
          currentLevelXP,
        },
        celebrationQueue: [...s.celebrationQueue, celebrationEvent],
      };
      save(next);
      return next;
    }),

  checkAchievements: () => {
    const state = get();
    const { gamification, categories } = state;
    const { tasksCompleted, goalsCompleted, longTermGoalsCompleted, currentStreak, level, achievements } = gamification;

    const toUnlock: string[] = [];

    if (tasksCompleted === 1 && !achievements.find((a) => a.id === "first-task")?.unlockedAt) {
      toUnlock.push("first-task");
    }
    if (tasksCompleted === 10 && !achievements.find((a) => a.id === "task-10")?.unlockedAt) {
      toUnlock.push("task-10");
    }
    if (tasksCompleted === 50 && !achievements.find((a) => a.id === "task-50")?.unlockedAt) {
      toUnlock.push("task-50");
    }
    if (goalsCompleted === 1 && !achievements.find((a) => a.id === "first-goal")?.unlockedAt) {
      toUnlock.push("first-goal");
    }
    if (longTermGoalsCompleted === 1 && !achievements.find((a) => a.id === "first-longterm-goal")?.unlockedAt) {
      toUnlock.push("first-longterm-goal");
    }
    if (currentStreak === 7 && !achievements.find((a) => a.id === "streak-7")?.unlockedAt) {
      toUnlock.push("streak-7");
    }
    if (currentStreak === 30 && !achievements.find((a) => a.id === "streak-30")?.unlockedAt) {
      toUnlock.push("streak-30");
    }
    if (level === 5 && !achievements.find((a) => a.id === "level-5")?.unlockedAt) {
      toUnlock.push("level-5");
    }
    if (level === 10 && !achievements.find((a) => a.id === "level-10")?.unlockedAt) {
      toUnlock.push("level-10");
    }
    if (categories.length === 5 && !achievements.find((a) => a.id === "organized")?.unlockedAt) {
      toUnlock.push("organized");
    }

    toUnlock.forEach((achievementId) => {
      get().unlockAchievement(achievementId);
    });
  },

  scheduleCelebration: (event) =>
    set((s) => {
      const celebrationEvent: CelebrationEvent = {
        ...event,
        id: uuid(),
        timestamp: new Date().toISOString(),
      };
      
      const next = {
        ...s,
        celebrationQueue: [...s.celebrationQueue, celebrationEvent],
      };
      save(next);
      return next;
    }),

  consumeCelebration: (id) =>
    set((s) => {
      const next = {
        ...s,
        celebrationQueue: s.celebrationQueue.filter((c) => c.id !== id),
      };
      save(next);
      return next;
    }),

  clearCelebrations: () =>
    set((s) => {
      const next = { ...s, celebrationQueue: [] };
      save(next);
      return next;
    }),

  updateProfile: (updates) =>
    set((s) => {
      const next = {
        ...s,
        profile: {
          ...s.profile,
          ...updates,
        },
      };
      save(next);
      return next;
    }),
}));
