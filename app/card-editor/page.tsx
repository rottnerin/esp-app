// ABOUTME: Card editor view for managing schedules with drag-and-drop
// ABOUTME: Alternative interface for creating and editing schedule entries

'use client';

import { useState, useEffect } from 'react';
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core';
import { Student, TeachingAssistant, Activity, ScheduleWithDetails } from '@/lib/types';
import { getTodayDate, formatDateForDisplay, addDays, formatTimeLabel, parseTime } from '@/lib/time-utils';
import ViewSwitcher from '@/app/components/ViewSwitcher';

export default function CardEditorPage() {
  const [date, setDate] = useState(getTodayDate());
  const [students, setStudents] = useState<Student[]>([]);
  const [tas, setTAs] = useState<TeachingAssistant[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, tasRes, activitiesRes, schedulesRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/tas'),
        fetch('/api/activities'),
        fetch(`/api/schedules?date=${date}`),
      ]);

      const [studentsData, tasData, activitiesData, schedulesData] = await Promise.all([
        studentsRes.json(),
        tasRes.json(),
        activitiesRes.json(),
        schedulesRes.json(),
      ]);

      setStudents(studentsData);
      setTAs(tasData);
      setActivities(activitiesData);
      setSchedules(schedulesData);
      if (!selectedStudent && studentsData.length > 0) {
        setSelectedStudent(studentsData[0]);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesForStudent = (studentId: number): ScheduleWithDetails[] => {
    return schedules
      .filter((s) => s.student_id === studentId)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  const formatTime = (time: string) => {
    const { hour, minute } = parseTime(time);
    return formatTimeLabel(hour, minute);
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm('Delete this schedule entry?')) return;
    
    try {
      await fetch(`/api/schedules/${scheduleId}`, { method: 'DELETE' });
      setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
    } catch (err) {
      console.error('Failed to delete schedule:', err);
    }
  };

  const handleAddSchedule = async (data: {
    activity_id: number;
    ta_id: number | null;
    start_time: string;
    end_time: string;
  }) => {
    if (!selectedStudent) return;

    try {
      const response = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudent.id,
          activity_id: data.activity_id,
          ta_id: data.ta_id,
          start_time: data.start_time,
          end_time: data.end_time,
          date,
        }),
      });

      if (response.ok) {
        fetchData();
        setShowAddModal(false);
      }
    } catch (err) {
      console.error('Failed to add schedule:', err);
    }
  };

  const handlePrevDay = () => setDate(addDays(date, -1));
  const handleNextDay = () => setDate(addDays(date, 1));
  const handleToday = () => setDate(getTodayDate());

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold text-white">📅 ESP Schedule</h1>
          <ViewSwitcher />
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handlePrevDay}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md"
          >
            ◀
          </button>
          <button
            onClick={handleToday}
            className="px-3 py-1 text-sm text-teal-400 hover:bg-slate-700 rounded-md"
          >
            Today
          </button>
          <h2 className="text-lg font-semibold text-white min-w-64 text-center">
            {formatDateForDisplay(date)}
          </h2>
          <button
            onClick={handleNextDay}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md"
          >
            ▶
          </button>
        </div>
        <div className="w-64" />
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Student Selector */}
        <div className="w-64 bg-slate-800 border-r border-slate-700 p-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">
            Students
          </h3>
          <div className="space-y-2">
            {students.map((student) => (
              <button
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  selectedStudent?.id === student.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span className="text-2xl">{student.emoji}</span>
                <span className="font-medium">{student.name}</span>
                <span className="ml-auto text-xs opacity-70">
                  {getSchedulesForStudent(student.id).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Schedule Editor */}
        <div className="flex-1 p-6 overflow-y-auto">
          {selectedStudent && (
            <>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selectedStudent.emoji}</span>
                  <h2 className="text-2xl font-bold text-white">{selectedStudent.name}'s Schedule</h2>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
                >
                  + Add Activity
                </button>
              </div>

              <div className="space-y-3">
                {getSchedulesForStudent(selectedStudent.id).map((schedule) => (
                  <div
                    key={schedule.id}
                    className="flex items-center gap-4 p-4 bg-slate-800 rounded-xl border border-slate-700"
                  >
                    <div
                      className="w-2 h-16 rounded-full"
                      style={{ backgroundColor: schedule.ta_color || '#6B7280' }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{schedule.activity_name}</span>
                        <span className="text-sm text-slate-400">
                          {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                        </span>
                      </div>
                      <div className="text-sm text-slate-400 mt-1">
                        📍 {schedule.activity_location}
                      </div>
                      {schedule.ta_name && (
                        <div className="text-sm mt-1" style={{ color: schedule.ta_color || '#9CA3AF' }}>
                          👤 {schedule.ta_name}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteSchedule(schedule.id)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                ))}

                {getSchedulesForStudent(selectedStudent.id).length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <p className="text-lg">No activities scheduled</p>
                    <p className="text-sm mt-2">Click "Add Activity" to create a schedule entry</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <AddScheduleModal
          activities={activities}
          tas={tas}
          onAdd={handleAddSchedule}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

function AddScheduleModal({
  activities,
  tas,
  onAdd,
  onClose,
}: {
  activities: Activity[];
  tas: TeachingAssistant[];
  onAdd: (data: { activity_id: number; ta_id: number | null; start_time: string; end_time: string }) => void;
  onClose: () => void;
}) {
  const [activityId, setActivityId] = useState<number>(activities[0]?.id || 0);
  const [taId, setTaId] = useState<number | null>(null);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      activity_id: activityId,
      ta_id: taId,
      start_time: startTime,
      end_time: endTime,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">Add Activity</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Activity</label>
            <select
              value={activityId}
              onChange={(e) => setActivityId(Number(e.target.value))}
              className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            >
              {activities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.name} ({activity.location})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Teaching Assistant</label>
            <select
              value={taId || ''}
              onChange={(e) => setTaId(e.target.value ? Number(e.target.value) : null)}
              className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            >
              <option value="">No TA assigned</option>
              {tas.map((ta) => (
                <option key={ta.id} value={ta.id}>
                  {ta.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}





