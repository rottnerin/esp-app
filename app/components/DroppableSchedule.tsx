// ABOUTME: Droppable schedule block that accepts TA drag-and-drop
// ABOUTME: Wraps appointment blocks to make them drop targets for TA assignment

'use client';

import { useDroppable } from '@dnd-kit/core';
import { ScheduleWithDetails } from '@/lib/types';
import { getPositionFromTime, getHeightFromDuration } from '@/lib/time-utils';

interface DroppableScheduleProps {
  schedule: ScheduleWithDetails;
  pixelsPerMinute: number;
  startTime?: string;
  children: React.ReactNode;
  isOver?: boolean;
}

export default function DroppableSchedule({
  schedule,
  pixelsPerMinute,
  startTime = '08:30',
  children,
  isOver: externalIsOver,
}: DroppableScheduleProps) {
  const { setNodeRef, isOver: internalIsOver } = useDroppable({
    id: `schedule-${schedule.id}`,
    data: { type: 'schedule', schedule },
  });

  const isOver = externalIsOver ?? internalIsOver;
  const top = getPositionFromTime(schedule.start_time, startTime, pixelsPerMinute);
  const height = getHeightFromDuration(schedule.start_time, schedule.end_time, pixelsPerMinute);

  return (
    <div
      ref={setNodeRef}
      className={`absolute left-1 right-1 rounded-md transition-all ${
        isOver ? 'ring-2 ring-teal-400 ring-offset-2 ring-offset-slate-900 scale-[1.02]' : ''
      }`}
      style={{
        top: `${top}px`,
        height: `${height}px`,
        minHeight: '24px',
      }}
    >
      {children}
    </div>
  );
}





