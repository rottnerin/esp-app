// ABOUTME: TypeScript type definitions for the ESP Scheduling Application
// ABOUTME: Defines core data models for students, TAs, activities, and schedules

export interface Student {
  id: number;
  name: string;
  emoji: string;
}

export interface TeachingAssistant {
  id: number;
  name: string;
  color: string;
}

export interface Activity {
  id: number;
  name: string;
  location: string;
  duration_minutes: number;
}

export interface Schedule {
  id: number;
  student_id: number;
  ta_id: number | null;
  activity_id: number;
  start_time: string; // HH:MM format
  end_time: string; // HH:MM format
  date: string; // YYYY-MM-DD format
}

export interface ScheduleWithDetails extends Schedule {
  student_name: string;
  student_emoji: string;
  ta_name: string | null;
  ta_color: string | null;
  activity_name: string;
  activity_location: string;
}

export interface TimeSlot {
  time: string; // HH:MM format
  label: string; // Display label like "8:00 AM"
}





