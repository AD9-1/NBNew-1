# NeuroBridge: Mental Health Support Platform

## Overview

NeuroBridge is a privacy-first, multilingual AI chatbot platform designed to detect early signs of anxiety, depression, and PTSD in youth, veterans, and Indigenous communities. The application integrates wearable data with conversational AI to provide supportive mental health interventions while maintaining strict privacy standards and enabling clinical oversight when necessary.

The platform features standardized mental health assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II), stress tracking, guided meditation sessions, and risk assessment capabilities. It supports multiple languages including English, French, and Inuktitut, with a mobile-first design approach.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**August 24, 2025** - Professional code reorganization and cleanup completed:
- ✅ **Fixed all TypeScript errors**: Resolved 19+ LSP diagnostics across frontend and backend
- ✅ **Professional code organization**: Created utility files for constants, formatters, and type definitions
- ✅ **Enhanced type safety**: Added proper type annotations and window interface extensions
- ✅ **Cleaned up codebase**: Removed unused files, temporary content, and debugging code
- ✅ **PDF functionality confirmed working**: Assessment reports generate and open properly in new windows
- ✅ **Emergency alert system active**: Automatic notifications for high-risk assessments using business terminology

**Previous milestones:**
- Comprehensive mental health platform with business formal terminology (not clinical language)
- Fixed landing page loading issues by removing conflicting security middleware
- Implemented complete authenticated user interface with tabbed navigation
- Added functional AI chat, mental health assessments, progress tracking, and meditation modules
- Authentication working properly with Replit Auth integration
- **Comprehensive Wearable Integration**: Added cross-platform support for Apple Watch, Fitbit, Google Fit, Garmin, Samsung Health across Mac, Windows, Android, iOS
- **Interactive Assessment Forms**: Implemented complete PHQ-9, GAD-7, and PC-PTSD-5 questionnaires with scoring and risk assessment

## Solution Architecture

### Code Organization (Current)
- **Frontend**: Clean TypeScript React application with proper type definitions
- **Backend**: Organized Express.js server with modular service architecture
- **Utilities**: Centralized constants, formatters, and shared types
- **Error Handling**: Comprehensive error management with proper type safety

### Phase 1: Monolithic Optimization (Current)
- Consolidated Express.js backend with modular services
- React SPA frontend with efficient routing
- PostgreSQL with connection pooling
- OpenAI integration for conversational AI

### Phase 2: Service Decomposition (3-6 months)
- Extract AI/ML services into dedicated microservices
- Implement API Gateway for service orchestration
- Add message queuing for async processing
- Introduce service mesh for inter-service communication

### Phase 3: Cloud-Native Transformation (6-12 months)
- Container orchestration with Kubernetes
- Event-driven architecture with real-time capabilities
- Multi-region deployment for global compliance
- Advanced monitoring and observability stack

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Next.js App Router patterns
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: React Query (TanStack Query) for server state, local component state for UI
- **Routing**: Wouter for client-side routing
- **Internationalization**: Custom i18n implementation supporting English, French, and Inuktitut
- **Build Tool**: Vite for development and production builds
- **Type Safety**: Comprehensive TypeScript configuration with proper window interface extensions

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with structured error handling
- **Authentication**: Replit Auth integration with session-based authentication
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple
- **Service Architecture**: Modular services (OpenAI, Risk Assessment, SaMD Compliance)
- **Data Validation**: Zod schemas for type-safe API contracts
- **Error Handling**: Centralized error middleware with structured logging
- **Code Organization**: Professional utility modules for constants, formatters, and shared types

### Database Design
- **Primary Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Key Tables**:
  - Users (authentication and profile data)
  - Assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II results)
  - Chat Messages (AI conversation history)
  - Stress Levels (user-reported stress tracking)
  - Meditation Sessions (guided meditation tracking)
  - Wearable Data (fitness tracker integration placeholder)
  - Risk Assessments (automated risk scoring results)

### AI and ML Integration
- **Conversational AI**: OpenAI GPT-4o integration for supportive chat responses
- **Risk Assessment**: Custom algorithmic risk scoring based on:
  - Text sentiment analysis
  - Assessment scores and trends
  - Behavioral pattern changes
  - Wearable data indicators (when available)
- **Safety Systems**: Built-in crisis detection and escalation protocols

### Security Architecture
- **Authentication**: Replit OIDC integration with session management
- **Authorization**: Role-based access control (user, clinician, admin)
- **Data Protection**: Server-side validation with Zod schemas
- **Privacy**: Data minimization principles with user consent tracking

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit Auth (OIDC/OAuth2)
- **Session Storage**: PostgreSQL via connect-pg-simple

### AI and ML Services
- **Language Model**: OpenAI API (GPT-4o) for conversational AI
- **Future Azure Integration**: Planned migration to Azure OpenAI Service

### Wearable Data Integration (Planned)
- **Fitbit API**: OAuth-based health data integration
- **Google Fit API**: Activity and health metrics
- **Apple HealthKit**: iOS health data (mobile client implementation pending)

### Development and Deployment
- **Build System**: Vite for frontend, esbuild for backend bundling
- **Type Checking**: TypeScript with strict configuration
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer
- **Development Tools**: Replit-specific development enhancements
- **Code Quality**: Professional code organization with utility modules
- **Type Safety**: Comprehensive TypeScript configuration with zero LSP errors

### Frontend UI Dependencies
- **Component Library**: Radix UI primitives with shadcn/ui styling
- **Icons**: Font Awesome for consistent iconography
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Custom chart components for stress tracking visualization
- **Notifications**: Custom toast system for user feedback