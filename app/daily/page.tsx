// ABOUTME: Daily view page - focused single day schedule view
// ABOUTME: Shows expanded details for one day with all students

'use client';

import { useState, useEffect } from 'react';
import { Student, TeachingAssistant, ScheduleWithDetails } from '@/lib/types';
import { getTodayDate, formatDateForDisplay, addDays, formatTimeLabel, parseTime } from '@/lib/time-utils';
import ViewSwitcher from '@/app/components/ViewSwitcher';

export default function DailyPage() {
  const [date, setDate] = useState(getTodayDate());
  const [students, setStudents] = useState<Student[]>([]);
  const [tas, setTAs] = useState<TeachingAssistant[]>([]);
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, tasRes, schedulesRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/tas'),
        fetch(`/api/schedules?date=${date}`),
      ]);

      const [studentsData, tasData, schedulesData] = await Promise.all([
        studentsRes.json(),
        tasRes.json(),
        schedulesRes.json(),
      ]);

      setStudents(studentsData);
      setTAs(tasData);
      setSchedules(schedulesData);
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

      {/* Daily Cards */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {students.map((student) => {
          const studentSchedules = getSchedulesForStudent(student.id);
          return (
            <div
              key={student.id}
              className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden"
            >
              <div className="p-4 bg-slate-700/50 flex items-center gap-3">
                <span className="text-3xl">{student.emoji}</span>
                <h3 className="text-lg font-semibold text-white">{student.name}</h3>
              </div>
              <div className="p-4 space-y-3">
                {studentSchedules.length === 0 ? (
                  <p className="text-slate-500 text-sm italic">No activities scheduled</p>
                ) : (
                  studentSchedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="rounded-lg p-3 border-l-4"
                      style={{
                        backgroundColor: schedule.ta_color ? schedule.ta_color + '20' : '#37415120',
                        borderLeftColor: schedule.ta_color || '#6B7280',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white">{schedule.activity_name}</span>
                        <span className="text-xs text-slate-400">
                          {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                        </span>
                      </div>
                      <div className="mt-1 text-sm text-slate-400">
                        📍 {schedule.activity_location}
                      </div>
                      {schedule.ta_name && (
                        <div className="mt-1 text-sm" style={{ color: schedule.ta_color || '#9CA3AF' }}>
                          👤 {schedule.ta_name}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}





