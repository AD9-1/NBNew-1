# NeuroBridge: Mental Health Support Platform

## Overview

NeuroBridge is a privacy-first, multilingual AI chatbot platform designed to detect early signs of anxiety, depression, and PTSD in youth, veterans, and Indigenous communities. The application integrates wearable data with conversational AI to provide supportive mental health interventions while maintaining strict privacy standards and enabling clinical oversight when necessary.

The platform features standardized mental health assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II), stress tracking, guided meditation sessions, risk assessment capabilities, and provincial mental health resource integration. It supports multiple languages including English, French, and Inuktitut, with a mobile-first design approach and location-based Canadian provincial mental health resources.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Next.js App Router patterns
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: React Query (TanStack Query) for server state, local component state for UI
- **Routing**: Wouter for client-side routing
- **Internationalization**: Custom i18n implementation supporting English, French, and Inuktitut
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with structured error handling
- **Authentication**: Replit Auth integration with session-based authentication
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple

### Database Design
- **Primary Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Key Tables**:
  - Users (authentication, profile data, and province/territory location)
  - Assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II results)
  - Chat Messages (AI conversation history)
  - Stress Levels (user-reported stress tracking with trend analysis)
  - Meditation Sessions (guided meditation tracking)
  - Wearable Data (fitness tracker integration placeholder)
  - Risk Assessments (automated risk scoring results)
  - Provincial Resources (location-based crisis and support services)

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

### Frontend UI Dependencies
- **Component Library**: Radix UI primitives with shadcn/ui styling
- **Icons**: Font Awesome for consistent iconography
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Custom chart components for stress tracking visualization
- **Notifications**: Custom toast system for user feedback
- **Location Services**: Provincial resource integration based on user location

## Recent Updates (January 18, 2025)

### Comprehensive Privacy Compliance & Clinical Dashboard Security Implementation
- **Enhanced database schema with full privacy compliance fields** including GDPR consent, Quebec Law 25 consent, data processing consent, encryption keys, account security, and data retention
- **Built high-level encryption service (AES-256-CBC)** for PII data protection with secure key management and data integrity validation
- **Implemented comprehensive security middleware** with role-based access control, rate limiting, account lockout protection, PII access logging, and privacy headers
- **Created secure clinical dashboard** with multi-factor authentication, license verification, and encrypted PHI access for practitioners and admins only
- **Integrated prescription analysis directly into clinical dashboard** with AWS Comprehend Medical functionality consolidated under unified security protocols
- **Added privacy consent modal system** with explicit consent collection for PII, GDPR, and Quebec Law 25 compliance requirements
- **Enhanced API routes with security layers** including clinical rate limiting, account lockout checks, role validation, and comprehensive audit logging
- **Built privacy compliance service** with data anonymization, retention management, user data export/deletion capabilities, and consent validation
- **Removed standalone prescription analysis page** - all prescription functionality now consolidated within the high-security clinical environment

## Recent Updates (January 18, 2025)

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

### Provincial Mental Health Resources Integration
- **Added comprehensive provincial/territorial resource database** covering all Canadian provinces and territories
- **Implemented location-based resource filtering** showing crisis lines, health services, and community support
- **Created dedicated Crisis Resources page** with emergency contacts and provincial-specific services
- **Enhanced user schema** to include province/territory field for personalized resource delivery
- **Fixed stress tracking functionality** with proper TypeScript types and API integration
- **Improved assessment details display** with comprehensive scoring interpretations and recommendations

### Enhanced Clinical Dashboard with Prescription & Consultation Management
- **Built comprehensive prescription management system** with medication tracking, dosage, frequency, and status updates
- **Implemented consultation note manager** for documenting patient sessions with assessment notes, treatment plans, and risk levels
- **Added database schema for clinical records** including prescriptions and consultation notes with proper relations
- **Created secure API routes** with clinician/admin role validation for clinical data operations
- **Enhanced clinical dashboard** with tabbed interface for Overview, Risk Alerts, Prescriptions, and Notes management

### Updated Mental Health Assessment Severity Cut-offs & Meditation Integration
- **Updated assessment severity thresholds** based on clinical reference standards:
  - PHQ-9: 0-4 (Minimal), 5-9 (Mild), 10-14 (Moderate), 15-19 (Moderately Severe), 20-27 (Severe)
  - GAD-7: 0-4 (Minimal), 5-9 (Mild), 10-14 (Moderate), 15-21 (Severe)
  - PC-PTSD-5: 0-2 (Negative), ≥3 (Positive Screen)
  - BDI-II: 0-13 (Minimal), 14-19 (Mild), 20-28 (Moderate), 29-63 (Severe)
- **Implemented meditation role recommendations** for each severity level:
  - Evidence-based meditation approaches (MBCT, MBSR, trauma-sensitive mindfulness)
  - Clear guidance on when meditation is standalone vs. adjunct therapy
  - Safety warnings for severe cases requiring professional treatment
- **Created comprehensive meditation recommendation system** with personalized practices based on assessment scores
- **Added clinical recommendations** for each severity level with appropriate treatment pathways

### Crisis Intervention & Professional Referral System
- **Implemented crisis detection service** that identifies high-risk scenarios in chat messages and assessment results
- **Created crisis intervention modal** with immediate crisis resources (988 crisis line) and professional referral options
- **Added physician tracking** to user profiles (hasExistingPhysician field) for appropriate referral routing
- **Built paid consultation system** for new patients without existing physicians:
  - Psychologist consultations: $150 initial, $120 follow-up
  - Psychiatrist consultations: $250 initial, $180 follow-up
- **Integrated crisis detection into chat system** - blocks dangerous messages and redirects to crisis resources
- **Enhanced assessment system** to automatically trigger crisis intervention for moderate-to-severe scores:
  - PHQ-9: ≥10 (Moderate and above)
  - GAD-7: ≥10 (Moderate and above) 
  - PC-PTSD-5: ≥3 (Positive screen)
  - BDI-II: ≥20 (Moderate and above)
- **Added strict "no solutions" policy** - platform explicitly states it cannot provide treatment solutions for crisis-level scenarios
- **Implemented professional intervention requirements** with clear messaging about the need for clinical care

### AWS Comprehend Medical Integration for Prescription Analysis
- **Implemented comprehensive prescription analysis system** using AWS Comprehend Medical for HIPAA-compliant medication assessment
- **Created prescription analyzer component** that extracts medication names, dosages, frequencies, and clinical warnings
- **Added RxNorm code integration** for standardized medication identification and drug interaction checking
- **Built risk assessment engine** that evaluates medication combinations, polypharmacy, and high-risk prescriptions
- **Implemented protected health information (PHI) detection** to identify and handle sensitive medical data
- **Created consultation recommendation system** with cost estimates for new vs. existing patients
- **Enhanced clinical dashboard** with prescription analysis tools for medication management and monitoring
- **Added comprehensive drug interaction warnings** with severity levels (minor, moderate, major)
- **Integrated ICD-10 code detection** for medical conditions identified in prescription context

### Enhanced MBCT Meditation Program (8-Week Structured Program)
- **Updated guided meditation with comprehensive MBCT program** following clinical evidence-based practices
- **Implemented 8-week structured progression** from basic awareness to advanced cognitive flexibility
- **Added detailed daily practice schedules** with morning (20-25 min) and evening (10-20 min) sessions
- **Integrated micro-practice recommendations** with 1-2 minute "mini pauses" throughout the day
- **Enhanced meditation interface** with practice-specific guidance, tips, and session tracking
- **Added consistency-focused approach** emphasizing progression over perfection in meditation practice

### Crisis Detection & Emergency Contact System Implementation (January 18, 2025)
- **Implemented comprehensive crisis detection service** with AI-powered analysis of chat messages using keyword matching and risk assessment algorithms
- **Added mandatory emergency contact collection** during user signup - users cannot access any platform features without providing emergency contact details (name, phone, email, relationship, consent)
- **Built crisis intervention protocols** with immediate 988 Crisis Line notification and automated email alerts to emergency contacts when self-harm indicators are detected
- **Created EmergencyContactForm component** requiring full contact information and explicit consent before any mental health support access
- **Enhanced database schema** with emergency contact fields (emergencyContact, emergencyContactPhone, emergencyContactEmail, emergencyContactRelationship, emergencyContactConsent)
- **Integrated crisis detection into chat system** - blocks regular AI responses and triggers immediate emergency protocols for high-risk messages
- **Added crisis intervention modal** with immediate access to 988 Crisis Line, emergency services (911), and crisis resources
- **Implemented emergency contact API routes** for secure collection and updating of crisis contact information
- **Enhanced chat interface** with crisis detection notifications and safety warnings for all users
- **Updated App.tsx routing** to force emergency contact setup completion before any other platform access
- **Created comprehensive home page** explaining NeuroBridge's vision, mission, and values with detailed platform features showcase
- **Added "Why NeuroBridge?" section** highlighting crisis detection, multilingual support, privacy compliance, evidence-based assessments, clinical integration, and MBCT program benefits
- **Integrated emergency resources section** on home page with direct access to 988 Crisis Line, emergency services, and emergency contact status display
- **Created vision SVG illustrations** representing "brain to AI care" connection concept:
  - Hero illustration showing human mind connecting to AI care system with animated data flows
  - Brain-AI connection diagram with real-time neural activity and processing visualization  
  - Neural network care system showing input processing and compassionate care output
- **Enhanced home page with visual storytelling** using custom SVG graphics to communicate NeuroBridge's core concept of bridging human mental health needs with AI-powered care