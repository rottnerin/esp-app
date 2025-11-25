// ABOUTME: Draggable TA component for drag-and-drop assignment
// ABOUTME: Allows TAs to be dragged onto schedule blocks to assign them

'use client';

import { useDraggable } from '@dnd-kit/core';
import { TeachingAssistant } from '@/lib/types';

interface DraggableTAProps {
  ta: TeachingAssistant;
  isAssigned?: boolean;
  scheduledTime?: string;
}

export default function DraggableTA({ ta, isAssigned = false, scheduledTime }: DraggableTAProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `ta-${ta.id}`,
    data: { type: 'ta', ta },
  });

  const style = transform
    ? {
      transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg cursor-grab active:cursor-grabbing
        transition-all select-none
        ${isDragging ? 'opacity-50 scale-105 shadow-xl z-50' : ''}
        ${isAssigned ? 'opacity-50' : 'hover:scale-105'}
      `}
      title={isAssigned ? `${ta.name} is currently assigned` : `Drag ${ta.name} to assign`}
    >
      <span
        className="w-4 h-4 rounded-full flex-shrink-0"
        style={{ backgroundColor: ta.color }}
      />
      <div className="flex-1 flex items-center justify-between gap-2 min-w-0">
        <span className="text-sm font-medium text-slate-200 truncate">{ta.name}</span>
        {scheduledTime && (
          <span className="text-xs font-medium text-teal-400 bg-teal-400/10 px-2 py-0.5 rounded-full whitespace-nowrap">
            {scheduledTime}
          </span>
        )}
      </div>
      {!isAssigned && !scheduledTime && (
        <span className="text-xs text-slate-400 ml-auto">⋮⋮</span>
      )}
    </div>
  );
}





