# NeuroBridge: Mental Health Support Platform

## Overview
NeuroBridge is a privacy-first, multilingual AI chatbot platform designed for early detection and supportive intervention for anxiety, depression, and PTSD in youth, veterans, and Indigenous communities. It integrates wearable data with conversational AI, offers standardized mental health assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II), stress tracking, guided meditation, and risk assessment. The platform provides provincial mental health resources, supports English, French, and Inuktitut, and maintains strict privacy while allowing clinical oversight. Its vision is to bridge human mental health needs with AI-powered care.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React with TypeScript (Next.js App Router patterns)
- **Styling**: Tailwind CSS with shadcn/ui
- **State Management**: React Query for server state, local component state for UI
- **Routing**: Wouter for client-side routing
- **Internationalization**: Custom i18n for English, French, and Inuktitut
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with structured error handling
- **Authentication**: Replit Auth integration with session-based authentication
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple

### Database
- **Primary Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations
- **Key Tables**: Users, Assessments, Chat Messages, Stress Levels, Meditation Sessions, Wearable Data, Risk Assessments, Provincial Resources, Clinical Records (prescriptions, consultation notes), Emergency Contacts.

### AI and ML Integration
- **Conversational AI**: OpenAI GPT-4o for supportive chat
- **Risk Assessment**: Custom algorithmic scoring (sentiment, assessment trends, behavioral patterns, wearable data)
- **Safety Systems**: Crisis detection and escalation protocols
- **Prescription Analysis**: AWS Comprehend Medical for medication assessment (names, dosages, warnings, drug interactions, PHI detection).

### Security
- **Authentication**: Replit OIDC with session management
- **Authorization**: Role-based access control (user, clinician, admin)
- **Data Protection**: Server-side validation with Zod schemas, AES-256-CBC encryption for PII, data minimization, user consent tracking.
- **Privacy Compliance**: GDPR, Quebec Law 25 compliance, consent management, anonymization, data retention.

### Key Features
- **Mental Health Assessments**: PHQ-9, GAD-7, PC-PTSD-5, BDI-II with severity cut-offs and personalized meditation recommendations.
- **Stress Tracking**: Advanced physiological monitoring (EDA, respiratory rate, skin temp, phone usage, movement patterns), AI-calculated stress scores, 3-week baseline period.
- **Guided Meditation**: Comprehensive 8-week MBCT program with daily practice schedules and micro-practice recommendations.
- **Provincial Resources**: Location-based Canadian provincial/territorial mental health resources, including a dedicated Crisis Resources page.
- **Crisis Intervention**: AI-powered crisis detection in chat, mandatory emergency contact collection, immediate 988 Crisis Line notification, automated alerts to emergency contacts, "no solutions" policy for crisis-level scenarios requiring professional intervention.
- **Clinical Dashboard**: Secure, multi-factor authenticated dashboard for practitioners with prescription management, consultation notes, risk alerts, and encrypted PHI access.

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit Auth (OIDC/OAuth2)
- **Session Storage**: PostgreSQL via connect-pg-simple

### AI and ML Services
- **Language Model**: OpenAI API (GPT-4o)
- **Medical Text Analysis**: AWS Comprehend Medical
- **Future Integration**: Azure OpenAI Service (planned)

### Wearable Data Integration (Planned)
- **Fitbit API**
- **Google Fit API**
- **Apple HealthKit**

### Development and Deployment
- **Build System**: Vite (frontend), esbuild (backend)
- **Type Checking**: TypeScript
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer
- **Development Tools**: Replit-specific enhancements

### Frontend UI Dependencies
- **Component Library**: Radix UI primitives with shadcn/ui
- **Icons**: Font Awesome
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Custom components
- **Notifications**: Custom toast system
- **Location Services**: For provincial resource integration

## Recent Updates (January 18, 2025)

### Quality Management System (QMS) Implementation for Health Canada Compliance (January 18, 2025)
- **Implemented comprehensive QMS framework** meeting Health Canada medical device regulatory requirements per ISO 13485 and MDSAP certification standards
- **Created complete QMS database schema** with tables for:
  - **Document Control System**: QMS documents with version control, approval workflows, and status tracking (draft, review, approved, obsolete)
  - **Risk Management (ISO 14971)**: Risk assessments with hazard analysis, severity/probability matrices, control measures, and residual risk tracking
  - **CAPA Management**: Corrective and Preventive Action records with root cause analysis, effectiveness verification, and closure tracking
  - **Supplier Control**: Supplier qualification, evaluation, monitoring, and performance tracking with risk-based classification
  - **Training Management**: Personnel competency records, certification tracking, expiration monitoring, and refresh requirements
  - **Audit Management**: Internal and external audit planning, findings tracking, non-conformity management, and follow-up actions
  - **Change Control**: Systematic change management with impact assessment, validation requirements, and approval workflows
  - **Management Review**: Leadership oversight records, QMS performance metrics, and continuous improvement actions
- **Built QMS service layer** with comprehensive data management, filtering, and reporting capabilities for all QMS processes
- **Developed QMS dashboard** with real-time compliance metrics, MDSAP readiness assessment, risk matrix visualization, and regulatory tracking
- **Integrated MDSAP compliance checker** tracking required documents (Quality Manual, Risk Management Procedure, Design Controls, CAPA Procedure, Supplier Controls, Training Procedure, Management Review, Internal Audit, Post-Market Surveillance, Incident Reporting)
- **Created role-based QMS access control** restricting QMS functionality to healthcare professionals (doctors, practitioners, clinicians, admins) only
- **Added comprehensive QMS API endpoints** for document management, risk assessment, CAPA tracking, audit management, and compliance reporting
- **Implemented QMS dashboard UI** with tabbed interface showing overview analytics, risk distribution charts, document status tracking, audit management, and training matrix
- **Fixed DOM validation issues** in Navigation component by converting nested button elements to proper div elements with accessibility attributes
- **Enhanced text-to-speech integration** with multilingual support and floating TTS controls for improved accessibility
- **Updated database configuration** to include QMS schema tables alongside existing mental health platform tables
- **Established QMS routing** within clinical dashboard access, ensuring proper authorization and audit trails for quality management activities

### Cross-Platform Application Deployment Setup (January 18, 2025)
- **Created comprehensive download page** showcasing availability across all platforms with detailed feature descriptions
- **Implemented cross-platform build configurations** for:
  - **Desktop Applications**: Windows (NSIS installer, ZIP), macOS (DMG, ZIP for Intel/Apple Silicon), Linux (AppImage, DEB, RPM)
  - **Mobile Applications**: iOS (App Store), Android (Play Store) with native companion apps
  - **Wearable Device Support**: Apple Watch (watchOS), Wear OS (Samsung Galaxy Watch, Fossil), Fitness Trackers (Fitbit, Garmin, Polar APIs)
- **Built Electron desktop application** with native system integration, crisis notifications, health data sync, and secure menu system
- **Configured Capacitor framework** for iOS/Android mobile deployment with HealthKit and Google Fit integration
- **Set up Tauri framework** as alternative Rust-based desktop solution with enhanced security and performance
- **Added comprehensive security policies** including CSP headers, app sandboxing, and health data privacy protection
- **Implemented deep linking support** for cross-platform navigation and crisis intervention protocols
- **Created platform-specific asset management** for icons, splash screens, and notification systems across all operating systems
- **Fixed navigation anchor nesting issue** by separating NeuroBridge logo and InnovIA Technologies branding into separate clickable elements

### Enhanced Stress Tracking with 3-Week Cooling Period & Advanced Wearable Integration (January 18, 2025)
- **Implemented 3-week baseline period for new patients** requiring comprehensive data collection before personalized stress insights are provided
- **Added baseline period tracking fields** to user schema (baselinePeriodStart, baselinePeriodCompleted) with automated initialization
- **Enhanced stress levels table** with advanced physiological monitoring capabilities:
  - Galvanic Skin Response (EDA) for stress detection through sweat gland activity
  - Respiratory rate and breathing pattern analysis (normal, shallow, rapid, irregular)
  - Skin temperature monitoring with baseline deviation tracking
  - Phone usage correlation for behavioral stress indicators
  - Movement pattern analysis for fidgeting and restlessness detection
  - AI-calculated stress scores (0-100) with personal baseline comparison
- **Built comprehensive StressAnalysisService** with multi-factor stress calculation using:
  - Heart Rate & HRV analysis (55% weight in algorithm)
  - Galvanic skin response baseline deviation tracking
  - Sleep quality impact assessment
  - Activity level correlation analysis
  - Phone usage behavioral patterns
  - Advanced movement pattern detection for anxiety indicators
- **Created enhanced stress tracking UI** with baseline period alerts, progress tracking, and comprehensive insights dashboard
- **Added stress insights API** providing personalized correlations and recommendations only after baseline completion
- **Implemented wearable data processing endpoint** for real-time stress analysis from smartwatch physiological signals
- **Enhanced stress tracking page** with conditional UI showing baseline progress vs. full analytics dashboard with correlations and personalized recommendations

### Role-Based Access Control and Signup System (January 18, 2025)
- **Implemented comprehensive signup system** with role-based access control separating patients from healthcare professionals
- **Created dual signup paths**:
  - **Patient Signup**: Basic details with mandatory emergency contact information, access limited to: AI Chat, Mental Health Assessments, Stress Tracking, Wearable Devices, Guided Meditation, Crisis Resources, Download, and Languages
  - **Healthcare Professional Signup**: Extended signup for doctors, practitioners, clinicians, and admins with license number verification and full platform access including Clinical Dashboard
- **Enhanced role-based navigation** with conditional rendering based on user privileges
- **Secured clinical dashboard routes** with `isClinicianAuthenticated` middleware ensuring only healthcare professionals can access clinical tools
- **Updated user interface** to properly display role-specific information and access levels
- **Integrated with existing authentication system** maintaining Replit Auth compatibility while adding role-based restrictions

### Medical License Validation System (January 18, 2025)
- **Implemented comprehensive medical license validation** requiring healthcare professionals to verify credentials with provincial medical authorities
- **Created provincial medical database integration** supporting all Canadian provinces and territories with College of Physicians & Surgeons validation
- **Built license format validation** with province-specific patterns for Ontario, British Columbia, Alberta, Quebec, and other jurisdictions
- **Added real-time license verification** during signup with manual verification fallback when automated validation is unavailable
- **Enhanced database schema** with license validation status tracking (licenseValidated, licenseValidationDate, licenseStatus)
- **Integrated with signup process** requiring valid medical licenses for doctors, practitioners, and clinicians before account activation
- **Provided manual verification instructions** with direct links to provincial medical authority websites for license confirmation
- **Supports multiple practitioner types** including doctors (CPSO, CPSBC, etc.), nurses (CNO, CRNBC, etc.), and other licensed healthcare professionals