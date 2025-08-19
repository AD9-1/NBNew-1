# NeuroBridge: Mental Health Support Platform

## Overview
NeuroBridge is a privacy-first, multilingual AI chatbot platform for early detection and supportive intervention for anxiety, depression, and PTSD in youth, veterans, and Indigenous communities. It integrates wearable data with conversational AI, offers standardized mental health assessments, stress tracking, guided meditation, and risk assessment. The platform provides provincial mental health resources, supports English, French, and Inuktitut, and maintains strict privacy while allowing clinical oversight. Its vision is to bridge human mental health needs with AI-powered care. The project aims to be a certified Software as a Medical Device (SaMD) and adhere to comprehensive Quality Management System (QMS) standards for Health Canada compliance.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
- **Frontend Framework**: React with TypeScript (Next.js App Router patterns)
- **Styling**: Tailwind CSS with shadcn/ui
- **Internationalization**: Custom i18n for English, French, and Inuktitut
- **Accessibility**: Enhanced text-to-speech with multilingual support and floating TTS controls.
- **Cross-Platform**: Support for Desktop (Electron/Tauri), Mobile (Capacitor for iOS/Android), and Wearables (Apple Watch, Wear OS, fitness trackers) with platform-specific asset management and deep linking.

### Technical Implementations
- **Backend**: Node.js with Express.js and TypeScript, ES modules.
- **API Design**: RESTful endpoints with structured error handling.
- **State Management**: React Query for server state, local component state for UI.
- **Routing**: Wouter for client-side routing.
- **Build Tools**: Vite (frontend), esbuild (backend).
- **Security**: Replit OIDC authentication with session management, role-based access control (user, clinician, admin), server-side validation with Zod, AES-256-CBC encryption for PII, data minimization, and user consent tracking.
- **Privacy Compliance**: Designed for GDPR and Quebec Law 25 compliance, including consent management, anonymization, and data retention.
- **Authentication & Authorization**: Replit Auth integration, session-based authentication with PostgreSQL-backed session store. Comprehensive signup system with dual paths for patients and healthcare professionals, including medical license validation with provincial medical authority integration.

### Feature Specifications
- **Mental Health Assessments**: Standardized assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II) with personalized meditation recommendations.
- **Stress Tracking**: Advanced physiological monitoring (EDA, respiratory rate, skin temp, phone usage, movement patterns) with AI-calculated stress scores, including a 3-week baseline period for new patients.
- **Guided Meditation**: Comprehensive 8-week MBCT program.
- **Provincial Resources**: Location-based Canadian provincial/territorial mental health resources and dedicated Crisis Resources page.
- **Crisis Intervention**: AI-powered crisis detection in chat, mandatory emergency contact collection, immediate 988 Crisis Line notification, automated alerts, and a "no solutions" policy for crisis-level scenarios.
- **Clinical Dashboard**: Secure, multi-factor authenticated dashboard for practitioners with prescription management, consultation notes, risk alerts, and encrypted PHI access. Includes SaMD and QMS dashboards for compliance monitoring.
- **SaMD (Software as a Medical Device) Compliance**: Implemented framework meeting Health Canada's guidance for SaMD, with classification (Class II), software life cycle processes (IEC 62304), clinical evidence management, cybersecurity, post-market surveillance, algorithm validation, usability engineering, and regulatory submissions.
- **QMS (Quality Management System)**: Implemented framework meeting Health Canada medical device regulatory requirements per ISO 13485 and MDSAP, covering document control, risk management (ISO 14971), CAPA, supplier control, training, audit management, change control, and management review.

### System Design Choices
- **Database**: PostgreSQL (Neon serverless) with Drizzle ORM for schema management and migrations. Key tables include Users, Assessments, Chat Messages, Stress Levels, Meditation Sessions, Wearable Data, Risk Assessments, Provincial Resources, Clinical Records, Emergency Contacts, and dedicated tables for SaMD and QMS compliance.
- **AI and ML Integration**: OpenAI GPT-4o for conversational AI, custom algorithmic scoring for risk assessment (sentiment, assessment trends, behavioral patterns, wearable data), and AWS Comprehend Medical for prescription analysis. Safety systems include crisis detection and escalation protocols.

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit Auth (OIDC/OAuth2)
- **Session Storage**: PostgreSQL via connect-pg-simple

### AI and ML Services
- **Language Model**: OpenAI API (GPT-4o)
- **Medical Text Analysis**: AWS Comprehend Medical

### Wearable Data Integration
- **Fitbit API**
- **Google Fit API**
- **Apple HealthKit**

### Development and Deployment
- **Build System**: Vite (frontend), esbuild (backend)
- **Type Checking**: TypeScript
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer
- **Component Library**: Radix UI primitives with shadcn/ui
- **Icons**: Font Awesome
- **Form Handling**: React Hook Form with Zod validation
- **Location Services**: Used for provincial resource integration