# FokusFreq - Smart Time Management App

## Overview

FokusFreq is a client-side task and time management application designed for individuals with ADHD. It offers intelligent scheduling, focus sessions, and category-aware time redistribution to enhance task management. Key features include a calendar interface, task queue, focus mode, recurring tasks, analytics, notifications, data export, and task dependencies. The application is built as a full-stack TypeScript project, operating entirely client-side with localStorage for data persistence, supported by a minimal backend serving the frontend.

The project aims to provide comprehensive tools for task organization, time visualization, and productivity insights, with a focus on user-friendly design and robust functionality to support ADHD-specific needs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Technologies**: React 18 with TypeScript, Vite for bundling, Radix UI and shadcn/ui for components, Tailwind CSS for styling, Zustand for state management, Wouter for routing, and TanStack Query for future server state management.

**Key Design Decisions**:
- Client-side only architecture leveraging localStorage for data persistence.
- Component-based UI using shadcn/ui for consistency and accessibility.
- Centralized state management via a global Zustand store.
- Calendar visualization powered by `react-big-calendar`.
- **Mobile-first responsive design**: Bottom navigation bar for mobile (<768px), desktop sidebar for larger viewports (≥768px).
- **Dynamic theme system**: CSS variable-based theming with preset and custom color support via ThemeProvider.

### State Management

**Zustand Store**: Manages categories, tasks, sessions, queue items, goals, long-term goals, templates, gamification state, and user profile. It handles CRUD operations, UI state, time redistribution logic, focus mode, task dependency management, gamification rewards, and theme customization.

**Data Models**: Defined in `shared/schema.ts`, including Task, TaskTemplate, Session, Category, Goal, LongTermGoal (with categoryId for category-based organization), QueueItem, RecurrenceRule, GamificationProfile, Achievement, CelebrationEvent, and UserProfile (with theme presets and customization options).

### Backend Architecture

**Server Stack**: Express.js with TypeScript (ESM modules) running on Node.js.
- **Current State**: Minimal, serving static frontend assets. No database integration currently active, but an interface for future database persistence is prepared.
- **Future Enhancements**: Designed for easy migration to a full backend with Drizzle ORM configured for PostgreSQL.

### Data Storage

**Current Implementation**: All application data is stored client-side in localStorage.
**Prepared Infrastructure**: Configuration exists for PostgreSQL via Drizzle ORM, with migration tooling ready.

### Intelligent Scheduling Features

**Time Redistribution Algorithm**: Located in `client/src/lib/redistribution.ts`, it manages schedule overruns by adjusting non-protected sessions, respects protected categories, and supports task splitting and early completion adjustments.
**Scheduling Constraints**: Includes hard time windows, soft sessions, protected categories, energy band matching, and priority-based ordering.

### User Interface Components

**Main Views**:
- **Home Dashboard**: Overview of active goals and upcoming tasks with GamificationHUD displaying level, XP progress, streak, and completion stats.
- **Calendar View**: Visualizes scheduled sessions with dependency indicators. Clicking calendar events opens Session Details dialog for editing. Month view creates tasks at 9 AM, Day/Week views create tasks at exact clicked time.
- **Analytics Dashboard**: Displays performance metrics and category statistics.
- **Goals Page & Detail Page**: Comprehensive management and detailed view of both short-term and long-term goals. The Goals page features separate sections for each type with date-based prioritization (earliest dates first), delete functionality, and horizon badges for long-term goals.
- **Categories Page & Detail Page**: Full management and detailed view of categories with associated tasks, stats, short-term goals, and long-term goals. Users can add both types of goals directly from category pages.
- **Profile Page**: Comprehensive customization hub with three tabs:
  - **Theme Tab**: Six preset color schemes (Default, Ocean, Forest, Sunset, Lavender, Custom) with visual swatches. Custom mode unlocks HSL color pickers for primary, secondary, accent, background, and foreground colors.
  - **Layout Tab**: Density controls (Compact, Comfortable, Spacious) and default view preference (Dashboard, Calendar, Goals).
  - **Notifications Tab**: Enable/disable reminders with configurable timing (5, 15, 30 minutes before tasks).
- **Sidebar**: Navigation and quick stats (desktop only, hidden on mobile).
- **Mobile Navigation Bar**: Fixed bottom tab bar with 6 primary routes (Home, Calendar, Goals, Analytics, Categories, Profile). Visible only on viewports <768px with proper touch targets and active state highlighting.
- **Quick Add Panel**: Rapid task entry.
- **Queue Panel**: Manages overflow tasks.
- **Focus Mode**: Full-screen session tracking.
- **Templates Panel**: Manages recurring task templates.
- **Dialogs**: Session Details (clickable calendar events open edit dialog), Dependencies, Settings, and Export.
- **Gamification HUD**: Displays level, XP progress bar, current streak, and completion statistics (tasks/goals/long-term goals) on the home page.
- **Celebration Layer**: Global component that renders celebration animations (small/medium/large) with confetti and messages when tasks/goals are completed.

**UI Library**: Radix UI with custom theming and responsive design, supporting dark mode.

**Responsive Design Strategy**:
- **Breakpoint**: 768px (Tailwind's `md` breakpoint) separates mobile and desktop layouts.
- **Mobile Layout** (<768px):
  - Fixed bottom navigation bar (64px height) with 6 navigation items.
  - Sidebar hidden (`hidden` class).
  - All scrollable containers include `pb-40` padding (160px) to ensure generous clearance above the nav bar.
  - Floating panels (QueuePanel, QuickAddPanel) have mobile-specific positioning and padding adjustments.
  - Touch-optimized spacing and controls.
- **Desktop Layout** (≥768px):
  - Bottom navigation bar hidden (`md:hidden` class).
  - Sidebar visible (`md:flex` class) for persistent navigation and stats.
  - Standard padding on all containers (`md:pb-6`, `md:pb-8`, etc.).
  - Full-width content area with sidebar.

### Feature Specifications

- **Calendar Create Dialog**: Multi-option creation interface that appears when clicking empty calendar time slots:
  - **Four Creation Types**: Task, Goal, Event, or Appointment selection in step 1
  - **Comprehensive Forms**: Step 2 shows type-specific forms with title, description/notes, date/time, duration, category, and priority fields
  - **Smart Data Handling**: Tasks save description as notes; Events/Appointments save as tasks with type prefix in notes ("Event: " or "Appointment: ")
  - **Session Details Display**: Created items show all data including notes when clicked on calendar
- **Calendar Filtering System**: Flexible filtering controls to customize calendar view visibility:
  - **Four Filter Types**: Tasks (plain tasks), Goals (goal-linked tasks), Appointments (events/appointments), and Tasks for Goals (same as Goals)
  - **Toggle Controls**: Filter buttons in calendar header allow instant show/hide of each item type
  - **Smart Logic**: Goal-linked tasks appear when EITHER "Goals" OR "Tasks for Goals" is enabled; both must be off to hide them
  - **State Persistence**: Filter preferences saved to localStorage and persist across sessions
  - **Visual Feedback**: Active filters displayed with solid button styling, inactive with outline styling
- **Recurring Tasks System**: Templates define recurrence rules, generating task instances with preferred scheduling.
- **Analytics & Reporting**: Real-time metrics, category distribution, completion rates, and performance trends.
- **Notification System**: Browser-based notifications with configurable timing and permission handling.
- **Export Functionality**: CSV and JSON export with date range filtering.
- **Task Dependencies**: Link tasks, detect circular dependencies, track multi-session completion, and provide visual indicators for blocked tasks.
- **Category-Based Goal Organization**: Long-term goals can be associated with specific categories. Categories display both short-term and long-term goals in separate sections, showing progress, horizon (3m-36m), and associated tasks.
- **Intelligent Goal Prioritization**: Goals are automatically sorted by urgency - those with target dates appear first (earliest date first), followed by undated goals. Long-term goals additionally sort by horizon (shorter horizons first) when no target date is set. Both goal types can be created, completed, reopened, and deleted from the Goals page.
- **Gamification System**: Nintendo-style reward system to encourage task completion and organization:
  - **XP Rewards**: Tasks award 10 XP, goals award 50 XP, long-term goals award 200 XP
  - **Level Progression**: Level up every 100 XP (level 1→2), with 1.5x multiplier for each subsequent level
  - **Streak Tracking**: Daily usage streaks with automatic reset if inactive
  - **Achievement System**: 10 predefined achievements for milestones (First Steps, Goal Getter, Marathon Runner, Perfect Week, Level 5/10, Centurion, etc.)
  - **Celebration Animations**: Framer-motion powered confetti and effects in three sizes (small for tasks, medium for goals, large for long-term goals and level ups)
  - **Persistent Progress**: All gamification state saved to localStorage and survives page refreshes
- **Theme Customization System**: Comprehensive appearance controls to personalize the app experience:
  - **Preset Themes**: Six built-in color schemes (Default, Ocean, Forest, Sunset, Lavender, Custom) with cohesive color palettes designed for readability and aesthetics.
  - **Custom Colors**: Full HSL color picker support for primary, secondary, accent, background, and foreground colors when "Custom" preset is selected.
  - **Layout Density**: Three spacing modes (Compact, Comfortable, Spacious) that adjust padding and border radius via CSS variables.
  - **Dynamic Theme Application**: ThemeProvider component reads profile state from Zustand and applies CSS variables to `document.documentElement` in real-time.
  - **Persistence**: Theme preferences stored in localStorage as part of the UserProfile state and persist across sessions.
  - **Accessible Interface**: Profile page provides intuitive selectors with visual previews for color presets.

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Accessible component primitives.
- **shadcn/ui**: Component library based on Radix UI.
- **react-big-calendar**: Calendar visualization.
- **cmdk**: Command palette.
- **Lucide React**: Icon library.
- **recharts**: Charting library for analytics.

### State & Data Management
- **Zustand**: Lightweight state management.
- **TanStack Query**: Server state management (prepared).
- **React Hook Form**: Form management with Zod validation.
- **@hookform/resolvers**: Form validation resolvers.

### Date & Time Utilities
- **dayjs**: Date manipulation and formatting.
- **date-fns**: Date utilities for calendar localization.

### Styling & CSS
- **Tailwind CSS**: Utility-first CSS framework.
- **class-variance-authority**: Variant-based component styling.
- **tailwind-merge**: Intelligent Tailwind class merging.
- **clsx**: Conditional className utility.

### Animation Libraries
- **framer-motion**: Animation library for celebration effects and UI transitions.

### Development Tools
- **Vite**: Build tool and dev server.
- **esbuild**: Fast JavaScript bundler.
- **tsx**: TypeScript execution for Node.js.

### Utilities
- **uuid**: Unique identifier generation.
- **nanoid**: Compact unique ID generation.
- **wouter**: Lightweight routing library.