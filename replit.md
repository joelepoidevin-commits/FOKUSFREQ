# ADHD ME - Smart Time Management App

## Overview

ADHD ME is a client-side task and time management application specifically designed for individuals with ADHD. The app provides intelligent scheduling, focus sessions, and category-aware time redistribution to help users manage their tasks effectively. It features a calendar-based interface for visualizing scheduled sessions, a queue system for overflow tasks, and focus mode for time tracking.

The application is built as a fullstack TypeScript project but operates entirely on the client-side using localStorage for data persistence. The backend infrastructure is minimal and primarily serves the frontend application.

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
- Categories, tasks, sessions, queue items, goals, and long-term goals stored in global state
- Actions for CRUD operations on all entities
- UI state management (current view, selected date, panel visibility)
- Time redistribution logic for handling schedule overruns and underruns
- Focus mode management with session tracking

**Data Models** (defined in `shared/schema.ts`):
- Task: Core unit with priority, energy level, duration estimates, and scheduling constraints
- Session: Scheduled time blocks derived from tasks
- Category: Hierarchical categorization with optional protection flag
- Goal: Short-term objectives linked to tasks
- LongTermGoal: Extended horizon goals (3-36 months)
- QueueItem: Overflow tasks that couldn't fit in schedule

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
- Calendar View: Day/week/month visualization of scheduled sessions
- Sidebar: Navigation, category overview, quick stats
- Quick Add Panel: Rapid task entry with smart defaults
- Queue Panel: Overflow task management with rescheduling
- Focus Mode: Full-screen session tracking with timer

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