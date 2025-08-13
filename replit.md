# Hospital Search App

## Overview

A web application that helps users find nearby hospitals and clinics in Uzbekistan. The app allows users to search for medical facilities by entering their location coordinates or using GPS, and displays results with detailed information including distance, contact details, and direct Google Maps links. Built with a modern React frontend and Express.js backend, using Drizzle ORM for database operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark theme and glass morphism design
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful API with a single search endpoint
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Development**: Hot reloading with Vite integration for full-stack development

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Single hospitals table with location data, contact info, and facility type
- **Migrations**: Drizzle Kit for database schema management
- **Fallback**: In-memory storage class for development/testing with pre-seeded Tashkent hospital data

### Search and Location Features
- **Geolocation**: Browser GPS API integration with error handling
- **Distance Calculation**: Haversine formula for calculating distances between coordinates
- **Auto-expansion**: Automatic search radius expansion when no nearby results found
- **Filtering**: Support for hospital type filtering (hospital vs clinic)
- **Validation**: Coordinate validation with proper latitude/longitude bounds checking

### Authentication and Authorization
- No authentication system implemented - this is a public search service

## External Dependencies

### Database Services
- **Neon**: Serverless PostgreSQL hosting platform
- **Drizzle ORM**: TypeScript ORM for database operations
- **Drizzle Kit**: Database migration and schema management tool

### UI and Component Libraries
- **Radix UI**: Headless UI components for accessibility
- **shadcn/ui**: Pre-built component library based on Radix
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first CSS framework for styling

### Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the application
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight routing library
- **React Hook Form**: Form management with validation

### External APIs
- **Google Maps**: Integration for "Open in Maps" functionality
- **Browser Geolocation API**: For GPS coordinate acquisition

### Infrastructure
- **Replit**: Development and hosting platform
- **Vercel**: Production deployment platform with serverless functions
- **ESBuild**: JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind integration

### Deployment and Production
- **Vercel Deployment**: Ready for production deployment with serverless API functions
- **Environment Variables**: DATABASE_URL for Neon PostgreSQL connection
- **Build Configuration**: Optimized for Vercel's serverless architecture
- **API Routes**: `/api/hospitals/search` endpoint for production use
- **Static Files**: Frontend builds to `dist/` directory for CDN serving