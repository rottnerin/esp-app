// ABOUTME: Side panel showing available TAs for drag-and-drop assignment
// ABOUTME: Displays which TAs are free vs assigned at any given time

'use client';

import { useState } from 'react';
import { TeachingAssistant, ScheduleWithDetails } from '@/lib/types';
import DraggableTA from './DraggableTA';

interface TAPanelProps {
  tas: TeachingAssistant[];
  schedules: ScheduleWithDetails[];
  currentTime?: string;
}

export default function TAPanel({ tas, schedules, currentTime }: TAPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getAssignedTAIds = (): Set<number> => {
    if (!currentTime) return new Set();

    return new Set(
      schedules
        .filter((s) => {
          return s.ta_id && s.start_time <= currentTime && s.end_time > currentTime;
        })
        .map((s) => s.ta_id as number)
    );
  };

  // Calculate total scheduled minutes for each TA
  const getTAScheduledMinutes = (taId: number): number => {
    return schedules
      .filter((s) => s.ta_id === taId)
      .reduce((total, schedule) => {
        const [startHour, startMin] = schedule.start_time.split(':').map(Number);
        const [endHour, endMin] = schedule.end_time.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        return total + (endMinutes - startMinutes);
      }, 0);
  };

  // Format minutes to hours and minutes
  const formatTime = (minutes: number): string => {
    if (minutes === 0) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const assignedTAIds = getAssignedTAIds();

  const availableTAs = tas.filter((ta) => !assignedTAIds.has(ta.id));
  const busyTAs = tas.filter((ta) => assignedTAIds.has(ta.id));

  if (isCollapsed) {
    return (
      <div className="ta-panel-collapsed w-12 bg-slate-800 border-l border-slate-700 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
          title="Expand TA Panel"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <div className="mt-4 -rotate-90 whitespace-nowrap text-xs text-slate-500 uppercase tracking-wide">
          TAs ({tas.length})
        </div>
      </div>
    );
  }

  return (
    <div className="ta-panel w-64 bg-slate-800 border-l border-slate-700 flex flex-col">
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
            Teaching Assistants
          </h3>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
            title="Collapse TA Panel"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Drag to assign to activities
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <div>
          <h4 className="text-xs font-medium text-teal-400 mb-2 uppercase tracking-wide">
            Available ({availableTAs.length})
          </h4>
          <div className="space-y-1">
            {availableTAs.map((ta) => {
              const scheduledMinutes = getTAScheduledMinutes(ta.id);
              return (
                <DraggableTA
                  key={ta.id}
                  ta={ta}
                  scheduledTime={scheduledMinutes > 0 ? formatTime(scheduledMinutes) : undefined}
                />
              );
            })}
            {availableTAs.length === 0 && (
              <p className="text-xs text-slate-500 italic py-2">
                All TAs are assigned
              </p>
            )}
          </div>
        </div>

        {busyTAs.length > 0 && (
          <div>
            <h4 className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">
              Currently Assigned ({busyTAs.length})
            </h4>
            <div className="space-y-1 opacity-60">
              {busyTAs.map((ta) => {
                const scheduledMinutes = getTAScheduledMinutes(ta.id);
                return (
                  <DraggableTA
                    key={ta.id}
                    ta={ta}
                    isAssigned
                    scheduledTime={scheduledMinutes > 0 ? formatTime(scheduledMinutes) : undefined}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-700 bg-slate-850">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-3 h-3 rounded border-2 border-dashed border-slate-500" />
          <span>Drop on activity to assign</span>
        </div>
      </div>
    </div>
  );
}





