// ABOUTME: Individual appointment block component showing activity details
// ABOUTME: Colored by TA assignment, displays activity name, location, and duration

'use client';

import { ScheduleWithDetails } from '@/lib/types';
import { getPositionFromTime, getHeightFromDuration } from '@/lib/time-utils';

interface AppointmentBlockProps {
  schedule: ScheduleWithDetails;
  pixelsPerMinute: number;
  startTime?: string;
  onEdit?: (schedule: ScheduleWithDetails) => void;
}

export default function AppointmentBlock({
  schedule,
  pixelsPerMinute,
  startTime = '08:30',
  onEdit,
}: AppointmentBlockProps) {
  const top = getPositionFromTime(schedule.start_time, startTime, pixelsPerMinute);
  const height = getHeightFromDuration(schedule.start_time, schedule.end_time, pixelsPerMinute);
  
  const bgColor = schedule.ta_color || '#6B7280';
  const textColor = getContrastColor(bgColor);
  
  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    const period = hour >= 12 ? 'pm' : 'am';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minute.toString().padStart(2, '0')}${period}`;
  };

  return (
    <div
      className="appointment-block absolute left-1 right-1 rounded-md px-2 py-1 overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] hover:z-10"
      style={{
        top: `${top}px`,
        height: `${height}px`,
        backgroundColor: bgColor,
        color: textColor,
        minHeight: '24px',
      }}
      onClick={() => onEdit?.(schedule)}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold truncate">
            {schedule.activity_name}
          </span>
          {height > 40 && (
            <span className="text-xs opacity-80">
              {formatTime(schedule.start_time)}
            </span>
          )}
        </div>
        {height > 35 && (
          <span className="text-xs opacity-90 truncate">
            📍 {schedule.activity_location}
          </span>
        )}
        {height > 55 && schedule.ta_name && (
          <span className="text-xs opacity-80 truncate mt-auto">
            👤 {schedule.ta_name}
          </span>
        )}
        {!schedule.ta_name && height > 55 && (
          <span className="text-xs opacity-60 truncate mt-auto italic">
            No TA assigned
          </span>
        )}
      </div>
    </div>
  );
}

function getContrastColor(hexColor: string): string {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#1e293b' : '#ffffff';
}





