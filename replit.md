# ADHD ME - Smart Time Management App

## Overview

ADHD ME is a client-side task and time management application specifically designed for individuals with ADHD. The app provides intelligent scheduling, focus sessions, and category-aware time redistribution to help users manage their tasks effectively. It features a calendar-based interface for visualizing scheduled sessions, a queue system for overflow tasks, focus mode for time tracking, recurring tasks, analytics dashboard, notifications, data export, and task dependencies.

The application is built as a fullstack TypeScript project but operates entirely on the client-side using localStorage for data persistence. The backend infrastructure is minimal and primarily serves the frontend application.

## Recent Updates (Phase 2 - October 2025)

### Recurring Tasks & Templates
- Create task templates with recurrence rules (daily/weekly/monthly/custom)
- Auto-generate recurring tasks with preferred time-of-day scheduling
- Template management UI with recurrence configuration
- Support for task instances linked to original templates

### Analytics Dashboard
- Category time distribution with pie charts
- Completion rate tracking and visualization
- 7-day performance trends with line charts
- Detailed category statistics and metrics
- Historical data filtering (excludes future sessions)

### Reminder Notifications
- Browser notification API integration
- Configurable reminder timing (5/10/15/30 minutes before)
- Notification permission management
- Timer lifecycle management with cleanup
- Settings dialog for notification preferences

### Data Export
- CSV export for spreadsheet analysis with proper escaping
- JSON export for data backup and migration
- Time period filtering (last 7/30 days, custom range)
- Date range validation and error handling
- Download functionality with auto-generated filenames

### Task Dependencies
- Link tasks with dependency relationships
- Circular dependency detection and prevention
- Multi-session completion tracking
- Visual blocked task indicators (lock icon, amber highlight)
- Session details dialog with dependency management
- Automatic unblocking when dependencies complete

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Framework**: React 18 with TypeScript, bundled using Vite
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: Zustand for global application state
- **Routing**: Wouter for lightweight client-side routing
- **Data Fetching**: TanStack Query (React Query) for server state management (prepared for future backend integration)

**Key Design Decisions**:
- Client-side only architecture with localStorage persistence (no server-side database currently)
- Component-based architecture using shadcn/ui for consistent, accessible UI
- State management centralized in Zustand store (`client/src/lib/store.ts`)
- Calendar visualization using react-big-calendar with date-fns localization

### State Management

**Zustand Store Structure**:
- Categories, tasks, sessions, queue items, goals, long-term goals, and templates stored in global state
- Actions for CRUD operations on all entities
- UI state management (current view, selected date, panel visibility)
- Time redistribution logic for handling schedule overruns and underruns
- Focus mode management with session tracking
- Task dependency management (add/remove dependencies, blocking logic)
- Template and recurring task generation

**Data Models** (defined in `shared/schema.ts`):
- Task: Core unit with priority, energy level, duration estimates, scheduling constraints, and dependencies
- TaskTemplate: Reusable task patterns with recurrence rules
- Session: Scheduled time blocks derived from tasks
- Category: Hierarchical categorization with optional protection flag
- Goal: Short-term objectives linked to tasks
- LongTermGoal: Extended horizon goals (3-36 months)
- QueueItem: Overflow tasks that couldn't fit in schedule
- RecurrenceRule: Pattern definitions for recurring tasks (frequency, interval, end conditions)

### Backend Architecture

**Server Stack**: Express.js with TypeScript (ESM modules)
- **Runtime**: Node.js with tsx for development
- **Build**: esbuild for production bundling
- **Development**: Vite dev server with HMR middleware

**Current State**:
- Minimal backend serving only static frontend assets
- No database integration (storage interface prepared but using MemStorage stub)
- API routes structure present but not implemented (`server/routes.ts`)
- Designed for easy migration to full backend with database persistence

**Prepared for Future Enhancement**:
- Drizzle ORM configured for PostgreSQL (`drizzle.config.ts`)
- Database schema placeholder in place
- Storage interface abstraction ready for implementation

### Data Storage

**Current Implementation**:
- Client-side localStorage for all application data
- No server-side persistence
- Data serialization/deserialization handled in Zustand store

**Prepared Infrastructure**:
- PostgreSQL configuration via Drizzle ORM
- Connection string via `DATABASE_URL` environment variable
- Migration tooling configured (`drizzle-kit`)
- Storage abstraction layer (`server/storage.ts`) ready for database implementation

### Intelligent Scheduling Features

**Time Redistribution Algorithm** (`client/src/lib/redistribution.ts`):
- Handles schedule overruns by trimming future non-protected sessions
- Respects protected categories and locked sessions
- Implements soft/hard time constraints
- Supports task splitting for flexible scheduling
- Pulls forward sessions when tasks complete early

**Scheduling Constraints**:
- Hard time windows: Tasks must occur at specific times
- Soft sessions: Can be adjusted during redistribution
- Protected categories: Cannot be automatically modified
- Energy band matching: Tasks scheduled according to user energy levels
- Priority-based ordering

### User Interface Components

**Main Views**:
- Calendar View: Day/week/month visualization of scheduled sessions with blocked task indicators
- Analytics Dashboard: Performance metrics, charts, and category statistics (route: `/analytics`)
- Goals Page: Dedicated page for managing short-term goals with creation, completion, and deletion (route: `/goals`)
- Categories Page: Full category management with creation, editing, stats, and deletion (route: `/categories`)
- Sidebar: Navigation, category overview, quick stats
- Quick Add Panel: Rapid task entry with smart defaults
- Queue Panel: Overflow task management with rescheduling
- Focus Mode: Full-screen session tracking with timer
- Templates Panel: Recurring task template management
- Session Details Dialog: Task info, dependency management, and action controls
- Dependencies Dialog: Visual dependency graph and relationship management
- Settings Dialog: Notification preferences and app configuration
- Export Dialog: Data export options with format and date range selection

**UI Library**:
- Radix UI for accessible, unstyled primitives
- Custom theme with CSS variables for easy customization
- Responsive design with mobile support
- Dark mode ready (theme variables configured)

### Development & Build Pipeline

**Development**:
- Vite dev server with HMR on port 5000
- Express backend proxy for API routes
- TypeScript compilation with path aliases
- ESM module support throughout

**Production Build**:
- Vite production build for frontend → `dist/public`
- esbuild bundle for backend → `dist/index.js`
- Static asset serving from Express
- Environment-based configuration

**Code Quality**:
- TypeScript strict mode enabled
- Path aliases for clean imports (`@/`, `@shared/`, `@assets/`)
- Incremental compilation with build cache

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Comprehensive set of accessible component primitives (accordion, dialog, dropdown, popover, etc.)
- **shadcn/ui**: Pre-built component library based on Radix UI
- **react-big-calendar**: Calendar visualization component
- **cmdk**: Command palette component
- **Lucide React**: Icon library

### State & Data Management
- **Zustand**: Lightweight state management
- **TanStack Query**: Server state management (prepared for API integration)
- **React Hook Form**: Form state management with Zod validation
- **@hookform/resolvers**: Form validation resolvers

### Date & Time Utilities
- **dayjs**: Date manipulation and formatting
- **date-fns**: Date utilities for calendar localization

### Styling & CSS
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Variant-based component styling
- **tailwind-merge**: Intelligent Tailwind class merging
- **clsx**: Conditional className utility

### Database & ORM (Configured but not active)
- **Drizzle ORM**: Type-safe SQL ORM
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **connect-pg-simple**: PostgreSQL session store

### Development Tools
- **Vite**: Build tool and dev server
- **esbuild**: Fast JavaScript bundler
- **tsx**: TypeScript execution for Node.js
- **@replit/vite-plugin-***: Replit-specific development plugins

### Utilities
- **uuid**: Unique identifier generation
- **nanoid**: Compact unique ID generation
- **wouter**: Lightweight routing library

### Charts & Visualization
- **recharts**: Chart library for analytics dashboard (pie charts, line charts, bar charts)

## Feature Implementations

### Recurring Tasks System
- **Location**: `client/src/components/TemplatesPanel.tsx`, `client/src/lib/store.ts`
- Templates store recurrence rules with frequency (daily/weekly/monthly)
- Auto-generation creates task instances within date ranges
- Supports preferred time-of-day scheduling
- Tasks linked to templates via `templateId` and `recurrenceId`

### Analytics & Reporting
- **Location**: `client/src/pages/Analytics.tsx`
- Real-time metrics calculation from historical sessions
- Category time distribution visualization
- Completion rate tracking per category
- 7-day performance trends
- Filters out future sessions for accurate historical data

### Notification System
- **Location**: `client/src/lib/notifications.ts`, `client/src/components/SettingsDialog.tsx`
- Browser Notification API with permission handling
- Timer-based scheduling with cleanup on disable
- SSR-safe environment guards
- Configurable reminder intervals (5/10/15/30 min)

### Export Functionality
- **Location**: `client/src/lib/export.ts`, `client/src/components/ExportDialog.tsx`
- CSV generation with proper field escaping (commas, quotes, newlines)
- JSON structured export with sessions, tasks, and categories
- Date range filtering with validation
- Inclusive boundary handling for time periods
- Blob-based file download with auto-generated names

### Task Dependencies
- **Location**: `client/src/lib/store.ts`, `client/src/components/DependenciesDialog.tsx`, `client/src/components/SessionDetailsDialog.tsx`
- Dependency graph stored in Task.dependencies array
- Circular dependency detection with DFS cycle checking
- Multi-session completion tracking (all sessions must be done)
- Visual indicators: lock emoji, amber box-shadow, reduced opacity
- Blocking logic prevents starting tasks with incomplete dependencies
- Automatic unblocking when all dependency sessions complete

### Goals Management Page
- **Location**: `client/src/pages/Goals.tsx` (route: `/goals`)
- Dedicated page for comprehensive goal management
- Separate sections for active and completed goals
- Goal creation with title and optional target date
- Goal cards display progress, target date, and linked task count
- Clickable goal cards navigate to goal detail pages
- Quick actions: mark complete/incomplete, delete
- Accessible via sidebar navigation

### Goal Detail Page
- **Location**: `client/src/pages/GoalDetail.tsx` (route: `/goals/:id`)
- Individual goal detail view with comprehensive information
- Shows goal name, target date, completion status, and progress
- Statistics: total tasks, completed sessions, related categories
- **Add Task Button**: Create tasks directly for this goal with inline form
  - Task form includes: title, description, category, priority, duration
  - Tasks automatically linked to the goal
  - Form validates and resets after creation
- "Tasks for this Goal" section lists all linked tasks with priority badges
- "Categories" sidebar shows categories containing tasks for this goal
- Clickable category cards for cross-navigation
- Back button returns to goals list
- Accessible by clicking goals in sidebar or on goals page

### Categories Management Page
- **Location**: `client/src/pages/Categories.tsx` (route: `/categories`)
- Full-featured category management interface
- Category creation with custom colors and protection toggle
- Category cards show statistics: task count, session completion, total hours
- Clickable category cards navigate to category detail pages
- Inline editing for category names (colors are view-only in edit mode)
- Delete confirmation dialog to prevent accidental removal
- Color picker with preset palette for quick selection
- Accessible via sidebar navigation

### Category Detail Page
- **Location**: `client/src/pages/CategoryDetail.tsx` (route: `/categories/:id`)
- Individual category detail view showing all related data
- Category header with color indicator and name
- Statistics cards: task count, completed sessions, total time
- "Tasks in this Category" section lists all tasks with session progress
- "Related Goals" sidebar shows goals linked via tasks
- Clickable goal cards for cross-navigation
- Back button returns to categories list
- Accessible by clicking categories in sidebar or on categories page