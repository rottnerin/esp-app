// ABOUTME: Sticky time column component for the schedule grid
// ABOUTME: Displays time slots from 8:30am to 3:35pm on the left side

'use client';

import { TimeSlot } from '@/lib/types';

interface TimeColumnProps {
  timeSlots: TimeSlot[];
  pixelsPerMinute: number;
}

export default function TimeColumn({ timeSlots, pixelsPerMinute }: TimeColumnProps) {
  const slotHeight = 15 * pixelsPerMinute; // 15-minute intervals

  return (
    <div className="time-column sticky left-0 z-20 bg-slate-900 border-r border-slate-700 w-20 flex-shrink-0">
      <div className="h-16 border-b border-slate-700 flex items-center justify-center">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Time</span>
      </div>
      <div className="relative">
        {timeSlots.map((slot, index) => (
          <div
            key={slot.time}
            className="flex items-start justify-end pr-3 text-xs text-slate-400 border-b border-slate-800"
            style={{ height: `${slotHeight}px` }}
          >
            <span className="transform -translate-y-2">{slot.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}





