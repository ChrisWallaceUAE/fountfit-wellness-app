# FountFit Wellness Application

## Overview

FountFit is a comprehensive wellness application that provides personalized daily health plans covering movement, nutrition, supplements, sleep, and mindset. The application features an AI-powered coach that generates customized wellness recommendations based on user goals and provides ongoing support through chat interactions.

## System Architecture

### Full-Stack Architecture
- **Frontend**: React with TypeScript, utilizing Vite as the build tool
- **Backend**: Node.js with Express server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Styling**: Tailwind CSS with custom design system using shadcn/ui components
- **State Management**: React Query (TanStack Query) for server state management
- **Routing**: Wouter for client-side routing

### Project Structure
```
├── client/               # Frontend React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route components
│   │   ├── lib/          # Utility functions and API client
│   │   └── hooks/        # Custom React hooks
├── server/               # Backend Express server
│   ├── routes.ts         # API route definitions
│   ├── storage.ts        # Database abstraction layer
│   └── services/         # Business logic services
├── shared/               # Shared types and schemas
│   └── schema.ts         # Database schema definitions
└── migrations/           # Database migration files
```

## Key Components

### Database Schema
- **Users**: Core user information including goals, preferences, and progress metrics
- **Daily Plans**: AI-generated personalized wellness plans for each day
- **Habit Completions**: Tracking individual habit completion status
- **Chat Messages**: Conversation history with the AI coach

### Frontend Architecture
- **Component System**: Built on shadcn/ui with custom styling and glass morphism effects
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Progressive Web App**: Optimized for mobile usage with bottom navigation
- **Real-time Updates**: React Query for efficient data fetching and caching

### Backend Services
- **OpenAI Integration**: AI-powered plan generation and chat responses
- **RESTful API**: Clean API design for all client-server communication
- **Storage Abstraction**: Flexible storage layer supporting both in-memory and database implementations
- **Session Management**: User session handling and authentication

## Data Flow

1. **User Onboarding**: Collect user goals, preferences, and constraints
2. **Plan Generation**: AI creates personalized daily wellness plans
3. **Habit Tracking**: Users complete habits and track progress
4. **Coach Interaction**: Real-time chat with AI coach for guidance and motivation
5. **Progress Analytics**: Visual representation of completion rates and streaks

## External Dependencies

### Core Technologies
- **React 18**: Frontend framework with modern hooks and concurrent features
- **Express**: Backend web framework
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **OpenAI API**: AI-powered content generation
- **Neon Database**: Serverless PostgreSQL hosting

### UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide Icons**: Consistent icon system
- **React Hook Form**: Form handling with validation

### Development Tools
- **TypeScript**: Type safety across the entire stack
- **Vite**: Fast build tool and development server
- **ESBuild**: Production bundling for server code

## Deployment Strategy

### Development Environment
- **Replit Integration**: Configured for seamless development on Replit platform
- **Hot Module Replacement**: Fast development cycles with Vite
- **PostgreSQL Module**: Built-in database provisioning

### Production Deployment
- **Autoscale Deployment**: Configured for automatic scaling based on demand
- **Build Process**: Separate client and server builds optimized for production
- **Static Asset Serving**: Client assets served efficiently in production

### Environment Configuration
- **Database URL**: PostgreSQL connection via environment variables
- **OpenAI API**: AI service integration with API key management
- **Port Configuration**: Flexible port assignment for different environments

## Changelog

Changelog:
- June 17, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.