import { z } from 'zod'

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters').optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const createOrganizationSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  description: z.string().optional(),
})

// Athlete Schemas
export const createAthleteSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  dateOfBirth: z.string().datetime().optional(),
  height: z.number().positive().optional(),
  weight: z.number().positive().optional(),
  sport: z.string().optional(),
  position: z.string().optional(),
  jerseyNumber: z.number().optional(),
})

export const updateAthleteSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  dateOfBirth: z.string().datetime().optional(),
  height: z.number().positive().optional(),
  weight: z.number().positive().optional(),
  sport: z.string().optional(),
  position: z.string().optional(),
  jerseyNumber: z.number().optional(),
})

// Coach Schemas
export const createCoachSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  specialization: z.string().optional(),
  certification: z.string().optional(),
  yearsOfExperience: z.number().optional(),
})

export const updateCoachSchema = z.object({
  specialization: z.string().optional(),
  certification: z.string().optional(),
  yearsOfExperience: z.number().optional(),
})

// Exercise Schemas
export const createExerciseSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  category: z.string().min(2),
  equipment: z.string().optional(),
  instructions: z.string().optional(),
})

export const updateExerciseSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  category: z.string().min(2).optional(),
  equipment: z.string().optional(),
  instructions: z.string().optional(),
})

// Session Schemas
export const createSessionSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  sessionType: z.enum(['STRENGTH', 'CONDITIONING', 'FLEXIBILITY', 'TECHNIQUE', 'TACTICAL', 'RECOVERY', 'TEST']),
  intensity: z.enum(['LOW', 'MODERATE', 'HIGH', 'MAXIMUM']),
  date: z.string().datetime(),
  duration: z.number().positive(),
  location: z.string().optional(),
  microcycleId: z.string(),
})

export const updateSessionSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  sessionType: z.enum(['STRENGTH', 'CONDITIONING', 'FLEXIBILITY', 'TECHNIQUE', 'TACTICAL', 'RECOVERY', 'TEST']).optional(),
  intensity: z.enum(['LOW', 'MODERATE', 'HIGH', 'MAXIMUM']).optional(),
  date: z.string().datetime().optional(),
  duration: z.number().positive().optional(),
  location: z.string().optional(),
})

// Session Exercise Schemas
export const createSessionExerciseSchema = z.object({
  exerciseId: z.string(),
  sets: z.number().positive(),
  reps: z.number().positive().optional(),
  weight: z.number().positive().optional(),
  duration: z.number().positive().optional(),
  restPeriod: z.number().positive().optional(),
  notes: z.string().optional(),
  order: z.number(),
})

// Attendance Schemas
export const createAttendanceSchema = z.object({
  athleteId: z.string(),
  attended: z.boolean(),
  reason: z.string().optional(),
  notes: z.string().optional(),
})

// Exercise Completion Schemas
export const createExerciseCompletionSchema = z.object({
  setsCompleted: z.number().positive(),
  repsCompleted: z.number().positive().optional(),
  weightUsed: z.number().positive().optional(),
  durationCompleted: z.number().positive().optional(),
  rpe: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
})

// Wellness Schemas
export const createWellnessLogSchema = z.object({
  category: z.enum(['SLEEP_QUALITY', 'MOOD', 'ENERGY_LEVEL', 'MUSCLE_SORENESS', 'INJURY_STATUS', 'STRESS_LEVEL', 'ILLNESS', 'NUTRITION']),
  score: z.number().min(1).max(10),
  notes: z.string().optional(),
})

// Performance Test Schemas
export const createPerformanceTestSchema = z.object({
  metricType: z.string(),
  value: z.number(),
  unit: z.string().optional(),
  testDate: z.string().datetime(),
  notes: z.string().optional(),
})

// Body Measurement Schemas
export const createBodyMeasurementSchema = z.object({
  weight: z.number().positive(),
  height: z.number().positive().optional(),
  bodyFatPercentage: z.number().positive().optional(),
  muscleMass: z.number().positive().optional(),
  measurementDate: z.string().datetime(),
  notes: z.string().optional(),
})

// Periodization Schemas
export const createMacrocycleSchema = z.object({
  athleteId: z.string(),
  name: z.string().min(2),
  description: z.string().optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  goal: z.string().optional(),
})

export const createMesocycleSchema = z.object({
  macrocycleId: z.string(),
  name: z.string().min(2),
  phase: z.string().min(2),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  focus: z.string().optional(),
})

export const createMicrocycleSchema = z.object({
  mesocycleId: z.string(),
  weekNumber: z.number().positive(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  focus: z.string().optional(),
})
