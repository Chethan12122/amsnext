# Athlete Training Plans Implementation Guide

## Overview

This document describes the implementation of the Athlete Periodization System, which allows coaches to create and manage comprehensive training plans using a hierarchical structure:

**Macrocycle → Mesocycle → Microcycle**

- **Macrocycle**: Overall training plan (e.g., 12-month competition year)
- **Mesocycle**: Training phases within the macrocycle (e.g., Preparation, Competition, Transition)
- **Microcycle**: Weekly training blocks within each mesocycle

## Architecture

### Database Schema

The system uses the following Prisma models (already defined in `prisma/schema.prisma`):

```
Macrocycle
├── name, description, startDate, endDate, goal
├── athlete (FK)
├── coach (FK)
└── mesocycles (1:M)
    ├── Mesocycle
    │   ├── name, phase, startDate, endDate, focus
    │   └── microcycles (1:M)
    │       └── Microcycle
    │           ├── weekNumber, startDate, endDate, focus
    │           └── sessions (1:M) [for future session assignment]
```

### API Endpoints

#### Macrocycle Management
- **GET** `/api/athletes/[athleteId]/macrocycles` - List all plans for an athlete
- **POST** `/api/athletes/[athleteId]/macrocycles` - Create a new training plan
- **GET** `/api/macrocycles/[id]` - Get a specific plan
- **PATCH** `/api/macrocycles/[id]` - Update a plan
- **DELETE** `/api/macrocycles/[id]` - Delete a plan

#### Mesocycle Management
- **GET** `/api/macrocycles/[id]/mesocycles` - List all phases in a plan
- **POST** `/api/macrocycles/[id]/mesocycles` - Create a new training phase
- **GET** `/api/mesocycles/[id]` - Get a specific phase
- **PATCH** `/api/mesocycles/[id]` - Update a phase
- **DELETE** `/api/mesocycles/[id]` - Delete a phase

#### Microcycle Management
- **GET** `/api/mesocycles/[id]/microcycles` - List all weeks in a phase
- **POST** `/api/mesocycles/[id]/microcycles` - Create a new training week
- **GET** `/api/microcycles/[id]` - Get a specific week
- **PATCH** `/api/microcycles/[id]` - Update a week
- **DELETE** `/api/microcycles/[id]` - Delete a week

### Client-Side Hooks

**File**: `lib/hooks/usePlans.ts`

Provides React hooks for managing plans:
- `useMacrocycles(athleteId)` - Fetch and manage macrocycles
- `useMesocycles(macrocycleId)` - Fetch and manage mesocycles
- `useMicrocycles(mesocycleId)` - Fetch and manage microcycles

Each hook returns:
- `data` - Array of items
- `isLoading` - Loading state
- `isError` - Error state
- `create*` - Function to create new items
- `mutate` - SWR mutate for data refresh

### Components

#### MacrocycleCard (`components/MacrocycleCard.tsx`)
Displays a training plan card with:
- Plan name and description
- Duration (start to end date)
- Training goal
- Number of phases
- Status badge (Active, Upcoming, Completed)
- Link to view details

#### CreateMacrocycleForm (`components/CreateMacrocycleForm.tsx`)
Form for creating new training plans with fields for:
- Plan name
- Description
- Start and end dates
- Training goal
- Form validation and error handling

### Pages

#### Training Plans Dashboard (`app/dashboard/plans/page.tsx`)
- View all athletes and their training plans
- Quick links to manage plans for each athlete
- Coach-only access

#### Athlete Plans List (`app/dashboard/athletes/[id]/plans/page.tsx`)
- List all training plans for an athlete
- Status indicators (Active, Upcoming, Completed)
- Create new plan button
- Access control based on user role

#### Plan Details (`app/dashboard/athletes/[id]/plans/[macrocycleId]/page.tsx`)
- View full macrocycle details
- List all training phases
- Create new training phase
- Phase management (view, edit, delete)
- Validation of date ranges

#### Phase Details (`app/dashboard/athletes/[id]/plans/[macrocycleId]/[mesocycleId]/page.tsx`)
- View full mesocycle details
- List all training weeks
- Create new training week
- Week management (view, edit, delete)
- Week number and focus tracking

## Usage Workflow

### 1. Creating a Training Plan

1. Navigate to **Dashboard → Training Plans** (for coaches)
2. Select an athlete
3. Click **"Create Training Plan"**
4. Fill in:
   - Plan name (e.g., "2024 Spring Competition")
   - Description (optional)
   - Start and end dates
   - Training goal (optional)
5. Submit to create the plan

### 2. Adding Training Phases

1. Open a training plan by clicking on it
2. In the "Training Phases" section, click **"+ Add Phase"**
3. Fill in:
   - Phase name (e.g., "Preparation Phase")
   - Phase type (Preparation, Competition, Transition)
   - Start and end dates (must be within plan dates)
   - Focus area (optional, e.g., "Aerobic conditioning")
4. Submit to create the phase

### 3. Adding Training Weeks

1. Open a training phase by clicking on it
2. In the "Training Weeks" section, click **"+ Add Week"**
3. Fill in:
   - Week number (auto-increments)
   - Start and end dates (must be within phase dates)
   - Focus area (optional, e.g., "Speed work")
4. Submit to create the week

## Access Control

Role-based permissions:
- **SUPER_ADMIN**: Full access to all plans
- **ORGANIZATION_ADMIN**: Can manage all plans in organization
- **HEAD_COACH**: Can create and manage plans for their athletes
- **ASSISTANT_COACH**: Can view and help manage plans
- **ATHLETE**: Can view their own plans (read-only)

## Features

✅ **Hierarchical Planning**: Macrocycle → Mesocycle → Microcycle structure
✅ **Date Validation**: Automatically validates date ranges
✅ **Status Tracking**: Displays plan status (Active, Upcoming, Completed)
✅ **Full CRUD Operations**: Create, read, update, delete plans at all levels
✅ **Role-Based Access**: Different permissions for different user roles
✅ **Data Integrity**: Cascade deletes prevent orphaned records

## Future Enhancements

1. **Session Integration**: Link training sessions to specific weeks
2. **Exercise Templates**: Assign exercises to weeks
3. **Progress Tracking**: Monitor adherence to plans
4. **Plan Duplication**: Copy existing plans for new athletes
5. **Calendar View**: Visual timeline of training periods
6. **Plan Templates**: Pre-built plans for common sports
7. **Collaboration**: Share plan drafts with assistant coaches
8. **Notifications**: Alert athletes when new weeks begin

## File Structure

```
/app
  /dashboard
    /athletes
      /[id]
        /plans
          page.tsx (athlete plans list)
          /[macrocycleId]
            page.tsx (plan details)
            /[mesocycleId]
              page.tsx (phase details)
              /[microcycleId]
                (future: microcycle details)
    /plans
      page.tsx (coaching dashboard)
  /api
    /athletes
      /[id]
        /macrocycles
          route.ts (get/post macrocycles)
    /macrocycles
      /[id]
        route.ts (get/patch/delete macrocycle)
        /mesocycles
          route.ts (get/post mesocycles)
    /mesocycles
      /[id]
        route.ts (get/patch/delete mesocycle)
        /microcycles
          route.ts (get/post microcycles)
    /microcycles
      /[id]
        route.ts (get/patch/delete microcycle)

/components
  MacrocycleCard.tsx (plan card component)
  CreateMacrocycleForm.tsx (plan creation form)

/lib
  /hooks
    usePlans.ts (React hooks for plans)
  utils.ts (utility functions including formatDate)
```

## Testing

### Manual Testing Steps

1. **Create a Training Plan**
   - Login as coach
   - Navigate to Training Plans
   - Create a plan for an athlete
   - Verify plan appears in list

2. **Add Training Phases**
   - Open created plan
   - Add 3 different phases (Prep, Competition, Transition)
   - Verify all phases appear

3. **Add Training Weeks**
   - Open a phase
   - Add 4 weeks
   - Verify week numbers increment
   - Verify dates are within phase dates

4. **Test Date Validation**
   - Try to create phase with end date before start date
   - Try to create phase outside macrocycle dates
   - Verify error messages appear

5. **Test Access Control**
   - Login as different roles
   - Verify appropriate access levels
   - Verify unauthorized actions are blocked

## Troubleshooting

### Build Errors
- Run `npx prisma generate` to regenerate Prisma client
- Ensure all database models are properly migrated

### Date Validation Issues
- Check that `formatDate()` is imported from `lib/utils.ts`
- Verify date comparison logic in API routes

### API Errors
- Check browser console for network errors
- Verify authorization tokens in request headers
- Check Prisma relations are correctly defined

## Configuration

No additional configuration needed. The system uses:
- Existing Prisma database connection
- Existing authentication system
- SWR for data fetching (already configured)

## Dependencies

All dependencies are already installed:
- React 19.2.4+
- Next.js 16.2.6+
- Prisma 6.19.3+
- SWR
- Lucide React (icons)

## Notes

- Date validation ensures data integrity across hierarchy levels
- Cascade deletes prevent orphaned records
- SWR provides automatic caching and revalidation
- All API routes require authentication tokens
- Role-based access control enforced at API level
