// ABOUTME: Side panel showing available TAs for drag-and-drop assignment
// ABOUTME: Displays which TAs are free vs assigned at any given time

'use client';

import { TeachingAssistant, ScheduleWithDetails } from '@/lib/types';
import DraggableTA from './DraggableTA';

interface TAPanelProps {
  tas: TeachingAssistant[];
  schedules: ScheduleWithDetails[];
  currentTime?: string;
}

export default function TAPanel({ tas, schedules, currentTime }: TAPanelProps) {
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

  const assignedTAIds = getAssignedTAIds();

  const availableTAs = tas.filter((ta) => !assignedTAIds.has(ta.id));
  const busyTAs = tas.filter((ta) => assignedTAIds.has(ta.id));

  return (
    <div className="ta-panel w-56 bg-slate-800 border-l border-slate-700 flex flex-col">
      <div className="p-4 border-b border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
          Teaching Assistants
        </h3>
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
            {availableTAs.map((ta) => (
              <DraggableTA key={ta.id} ta={ta} />
            ))}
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
              {busyTAs.map((ta) => (
                <DraggableTA key={ta.id} ta={ta} isAssigned />
              ))}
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

