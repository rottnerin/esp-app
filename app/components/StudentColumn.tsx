// ABOUTME: Student column component for the schedule grid
// ABOUTME: Displays a single student's schedule with their emoji and appointment blocks

'use client';

import { Student, ScheduleWithDetails, TimeSlot } from '@/lib/types';
import DraggableAppointmentBlock from './DraggableAppointmentBlock';

interface StudentColumnProps {
  student: Student;
  schedules: ScheduleWithDetails[];
  timeSlots: TimeSlot[];
  pixelsPerMinute: number;
  onEditSchedule?: (schedule: ScheduleWithDetails) => void;
}

export default function StudentColumn({
  student,
  schedules,
  timeSlots,
  pixelsPerMinute,
  onEditSchedule,
}: StudentColumnProps) {
  const slotHeight = 15 * pixelsPerMinute;
  const totalHeight = timeSlots.length * slotHeight;

  return (
    <div className="student-column flex-shrink-0 w-48 border-r border-slate-700">
      <div className="h-16 border-b border-slate-700 flex flex-col items-center justify-center bg-slate-800 sticky top-0 z-10">
        <span className="text-2xl">{student.emoji}</span>
        <span className="text-sm font-medium text-slate-200">{student.name}</span>
      </div>
      <div className="relative" style={{ height: `${totalHeight}px` }}>
        {/* Time slot grid lines */}
        {timeSlots.map((slot, index) => (
          <div
            key={slot.time}
            className="absolute w-full border-b border-slate-800"
            style={{
              top: `${index * slotHeight}px`,
              height: `${slotHeight}px`,
            }}
          />
        ))}
        
        {/* Appointment blocks with drag-and-drop support */}
        {schedules.map((schedule) => (
          <DraggableAppointmentBlock
            key={schedule.id}
            schedule={schedule}
            pixelsPerMinute={pixelsPerMinute}
            onEdit={onEditSchedule}
          />
        ))}
      </div>
    </div>
  );
}
