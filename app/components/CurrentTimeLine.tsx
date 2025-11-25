// ABOUTME: Current time indicator line for the schedule grid
// ABOUTME: Displays a red horizontal line at the current time position

'use client';

import { useEffect, useState } from 'react';
import { getCurrentTimePosition } from '@/lib/time-utils';

interface CurrentTimeLineProps {
  pixelsPerMinute: number;
  startTime?: string;
}

export default function CurrentTimeLine({
  pixelsPerMinute,
  startTime = '08:30',
}: CurrentTimeLineProps) {
  const [position, setPosition] = useState<number | null>(null);

  useEffect(() => {
    const updatePosition = () => {
      setPosition(getCurrentTimePosition(startTime, pixelsPerMinute));
    };

    updatePosition();
    const interval = setInterval(updatePosition, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [pixelsPerMinute, startTime]);

  if (position === null) {
    return null;
  }

  return (
    <div
      className="absolute left-0 right-0 z-30 pointer-events-none"
      style={{ top: `${position + 64}px` }} // +64 for header height
    >
      <div className="flex items-center">
        <div className="w-3 h-3 rounded-full bg-red-500 -ml-1.5" />
        <div className="flex-1 h-0.5 bg-red-500" />
      </div>
    </div>
  );
}

