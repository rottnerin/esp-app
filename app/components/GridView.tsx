// ABOUTME: Main grid view component for the scheduling interface
// ABOUTME: Displays students as columns with time slots and colored appointment blocks

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, pointerWithin } from '@dnd-kit/core';
import { Student, TeachingAssistant, ScheduleWithDetails, TimeSlot } from '@/lib/types';
import { generateTimeSlots, getTodayDate, formatDateForDisplay, addDays } from '@/lib/time-utils';
import TimeColumn from './TimeColumn';
import StudentColumn from './StudentColumn';
import CurrentTimeLine from './CurrentTimeLine';
import TAPanel from './TAPanel';
import ViewSwitcher from './ViewSwitcher';
import ConflictAlert from './ConflictAlert';

interface GridViewProps {
  initialDate?: string;
}

export default function GridView({ initialDate }: GridViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDate = searchParams.get('date');

  const [date, setDate] = useState(urlDate || initialDate || getTodayDate());
  const [students, setStudents] = useState<Student[]>([]);
  const [tas, setTAs] = useState<TeachingAssistant[]>([]);
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDragTA, setActiveDragTA] = useState<TeachingAssistant | null>(null);
  const [conflictAlert, setConflictAlert] = useState<{
    isOpen: boolean;
    taName: string;
    conflictStart: string;
    conflictEnd: string;
  }>({ isOpen: false, taName: '', conflictStart: '', conflictEnd: '' });

  const pixelsPerMinute = 2;
  const timeSlots: TimeSlot[] = generateTimeSlots();

  // Sync with URL parameter changes
  useEffect(() => {
    if (urlDate && urlDate !== date) {
      setDate(urlDate);
    }
  }, [urlDate]);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [studentsRes, tasRes, schedulesRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/tas'),
        fetch(`/api/schedules?date=${date}`),
      ]);

      if (!studentsRes.ok || !tasRes.ok || !schedulesRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [studentsData, tasData, schedulesData] = await Promise.all([
        studentsRes.json(),
        tasRes.json(),
        schedulesRes.json(),
      ]);

      setStudents(studentsData);
      setTAs(tasData);
      setSchedules(schedulesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesForStudent = (studentId: number): ScheduleWithDetails[] => {
    return schedules.filter((s) => s.student_id === studentId);
  };

  const handlePrevDay = () => {
    const newDate = addDays(date, -1);
    router.push(`/grid?date=${newDate}`);
  };

  const handleNextDay = () => {
    const newDate = addDays(date, 1);
    router.push(`/grid?date=${newDate}`);
  };

  const handleToday = () => {
    const newDate = getTodayDate();
    router.push(`/grid?date=${newDate}`);
  };

  const handleEditSchedule = (schedule: ScheduleWithDetails) => {
    console.log('Edit schedule:', schedule);
  };

  // Check if a TA has a time conflict with existing assignments
  const hasTimeConflict = (taId: number, startTime: string, endTime: string, excludeScheduleId?: number): boolean => {
    return schedules.some((s) => {
      // Skip the schedule we're checking against (for updates)
      if (excludeScheduleId && s.id === excludeScheduleId) return false;

      // Only check schedules assigned to this TA
      if (s.ta_id !== taId) return false;

      // Check for time overlap
      // Two time ranges overlap if: start1 < end2 AND start2 < end1
      return startTime < s.end_time && s.start_time < endTime;
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.type === 'ta') {
      setActiveDragTA(active.data.current.ta);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragTA(null);

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'ta' && overData?.type === 'schedule') {
      const ta = activeData.ta as TeachingAssistant;
      const schedule = overData.schedule as ScheduleWithDetails;

      // Check for time conflicts
      if (hasTimeConflict(ta.id, schedule.start_time, schedule.end_time, schedule.id)) {
        // Find the conflicting schedule to show details
        const conflict = schedules.find((s) =>
          s.ta_id === ta.id &&
          s.id !== schedule.id &&
          schedule.start_time < s.end_time &&
          s.start_time < schedule.end_time
        );

        // Show custom conflict alert modal
        setConflictAlert({
          isOpen: true,
          taName: ta.name,
          conflictStart: conflict?.start_time || '',
          conflictEnd: conflict?.end_time || '',
        });
        return;
      }

      try {
        const response = await fetch(`/api/schedules/${schedule.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ta_id: ta.id }),
        });

        if (response.ok) {
          setSchedules((prev) =>
            prev.map((s) =>
              s.id === schedule.id
                ? { ...s, ta_id: ta.id, ta_name: ta.name, ta_color: ta.color }
                : s
            )
          );
        }
      } catch (err) {
        console.error('Failed to assign TA:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-400">Loading schedule...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="bg-red-900/50 border border-red-500 rounded-lg p-6 max-w-md">
          <h3 className="text-red-400 font-semibold mb-2">Error Loading Schedule</h3>
          <p className="text-slate-300">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={pointerWithin}
    >
      <div className="grid-view h-screen bg-slate-900 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold text-white">📅 ESP Schedule</h1>
            <ViewSwitcher />
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handlePrevDay}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
            >
              ◀
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1 text-sm text-teal-400 hover:bg-slate-700 rounded-md transition-colors"
            >
              Today
            </button>
            <h2 className="text-lg font-semibold text-white min-w-64 text-center">
              {formatDateForDisplay(date)}
            </h2>
            <button
              onClick={handleNextDay}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
            >
              ▶
            </button>
          </div>
          <div className="w-64" /> {/* Spacer for balance */}
        </header>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Grid Container */}
          <div className="flex-1 overflow-auto relative">
            <div className="flex min-w-max">
              <TimeColumn timeSlots={timeSlots} pixelsPerMinute={pixelsPerMinute} />

              {students.map((student) => (
                <StudentColumn
                  key={student.id}
                  student={student}
                  schedules={getSchedulesForStudent(student.id)}
                  timeSlots={timeSlots}
                  pixelsPerMinute={pixelsPerMinute}
                  onEditSchedule={handleEditSchedule}
                />
              ))}
            </div>

            <CurrentTimeLine pixelsPerMinute={pixelsPerMinute} />
          </div>

          {/* TA Panel */}
          <TAPanel tas={tas} schedules={schedules} />
        </div>
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {activeDragTA && (
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg shadow-xl bg-slate-700"
            style={{ borderLeft: `4px solid ${activeDragTA.color}` }}
          >
            <span
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: activeDragTA.color }}
            />
            <span className="text-sm font-medium text-white">{activeDragTA.name}</span>
          </div>
        )}
      </DragOverlay>

      {/* Conflict Alert Modal */}
      <ConflictAlert
        isOpen={conflictAlert.isOpen}
        taName={conflictAlert.taName}
        conflictStart={conflictAlert.conflictStart}
        conflictEnd={conflictAlert.conflictEnd}
        onClose={() => setConflictAlert({ isOpen: false, taName: '', conflictStart: '', conflictEnd: '' })}
      />
    </DndContext>
  );
}
