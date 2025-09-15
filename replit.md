# Bharat Pashudhan - Livestock Detection System

## Overview

Bharat Pashudhan is an AI-powered livestock detection system built as a full-stack web application. The system allows users to upload images or capture live photos of livestock for instant AI-powered detection and analysis. It features a modern React frontend with a Node.js/Express backend, designed to help farmers and agricultural professionals monitor and manage their cattle efficiently.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom design system variables for consistent theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod for validation
- **File Upload**: React Dropzone for drag-and-drop file uploads
- **Camera Integration**: Native Web APIs for camera access and image capture

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful API endpoints following conventional HTTP methods
- **Data Validation**: Zod schemas for runtime type checking and validation
- **Storage Strategy**: In-memory storage with interface-based design for future database integration
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Storage Solutions
- **Current Implementation**: In-memory storage using Map data structures for development and testing
- **Database Schema**: Drizzle ORM with PostgreSQL schema definitions ready for production deployment
- **Migration System**: Drizzle Kit for database migrations and schema management
- **Connection**: Neon Database serverless PostgreSQL configured but not yet implemented

### Development Tooling
- **Build System**: Vite for fast development and optimized production builds
- **Development Server**: Custom Express server with Vite middleware integration for SSR-like development experience
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Styling**: PostCSS with Tailwind CSS and Autoprefixer

### Application Features
- **Image Upload**: Drag-and-drop file upload with size validation (10MB limit)
- **Camera Capture**: Live camera feed with image capture functionality
- **AI Detection**: Placeholder cow detection API with confidence scoring
- **Results Management**: Display detection results with image previews and metadata
- **Real-time Updates**: Automatic result refresh using React Query cache invalidation
- **Responsive Design**: Mobile-first responsive design with touch-friendly interfaces

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **express**: Node.js web framework
- **drizzle-orm**: Type-safe SQL ORM for database operations
- **drizzle-kit**: Database migration and management toolkit

### UI and Styling Dependencies
- **@radix-ui/***: Primitive UI components for accessibility and customization
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library with React components

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **@vitejs/plugin-react**: React support for Vite
- **esbuild**: Fast JavaScript bundler for production builds

### Database and Validation
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### File Handling Dependencies
- **react-dropzone**: File upload with drag-and-drop functionality
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Validation resolvers for React Hook Form

### Additional Utilities
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional CSS class name utility
- **nanoid**: Unique ID generation
- **cmdk**: Command menu component