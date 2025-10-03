# ADHD ME - Smart Time Management App

## Overview

ADHD ME is a client-side task and time management application designed for individuals with ADHD. It offers intelligent scheduling, focus sessions, and category-aware time redistribution to enhance task management. Key features include a calendar interface, task queue, focus mode, recurring tasks, analytics, notifications, data export, and task dependencies. The application is built as a full-stack TypeScript project, operating entirely client-side with localStorage for data persistence, supported by a minimal backend serving the frontend.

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

### State Management

**Zustand Store**: Manages categories, tasks, sessions, queue items, goals, long-term goals, and templates. It handles CRUD operations, UI state, time redistribution logic, focus mode, and task dependency management.

**Data Models**: Defined in `shared/schema.ts`, including Task, TaskTemplate, Session, Category, Goal, LongTermGoal (with categoryId for category-based organization), QueueItem, and RecurrenceRule.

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
- **Home Dashboard**: Overview of active goals and upcoming tasks.
- **Calendar View**: Visualizes scheduled sessions with dependency indicators. Clicking calendar events opens Session Details dialog for editing. Month view creates tasks at 9 AM, Day/Week views create tasks at exact clicked time.
- **Analytics Dashboard**: Displays performance metrics and category statistics.
- **Goals Page & Detail Page**: Comprehensive management and detailed view of both short-term and long-term goals. The Goals page features separate sections for each type with date-based prioritization (earliest dates first), delete functionality, and horizon badges for long-term goals.
- **Categories Page & Detail Page**: Full management and detailed view of categories with associated tasks, stats, short-term goals, and long-term goals. Users can add both types of goals directly from category pages.
- **Sidebar**: Navigation and quick stats.
- **Quick Add Panel**: Rapid task entry.
- **Queue Panel**: Manages overflow tasks.
- **Focus Mode**: Full-screen session tracking.
- **Templates Panel**: Manages recurring task templates.
- **Dialogs**: Session Details (clickable calendar events open edit dialog), Dependencies, Settings, and Export.

**UI Library**: Radix UI with custom theming and responsive design, supporting dark mode.

### Feature Specifications

- **Recurring Tasks System**: Templates define recurrence rules, generating task instances with preferred scheduling.
- **Analytics & Reporting**: Real-time metrics, category distribution, completion rates, and performance trends.
- **Notification System**: Browser-based notifications with configurable timing and permission handling.
- **Export Functionality**: CSV and JSON export with date range filtering.
- **Task Dependencies**: Link tasks, detect circular dependencies, track multi-session completion, and provide visual indicators for blocked tasks.
- **Category-Based Goal Organization**: Long-term goals can be associated with specific categories. Categories display both short-term and long-term goals in separate sections, showing progress, horizon (3m-36m), and associated tasks.
- **Intelligent Goal Prioritization**: Goals are automatically sorted by urgency - those with target dates appear first (earliest date first), followed by undated goals. Long-term goals additionally sort by horizon (shorter horizons first) when no target date is set. Both goal types can be created, completed, reopened, and deleted from the Goals page.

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

### Development Tools
- **Vite**: Build tool and dev server.
- **esbuild**: Fast JavaScript bundler.
- **tsx**: TypeScript execution for Node.js.

### Utilities
- **uuid**: Unique identifier generation.
- **nanoid**: Compact unique ID generation.
- **wouter**: Lightweight routing library.