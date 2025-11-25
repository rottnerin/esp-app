// ABOUTME: Weekly view page - week at a glance layout
// ABOUTME: Shows 5-day work week for all students in a compact format

'use client';

import { useState, useEffect } from 'react';
import { Student, ScheduleWithDetails } from '@/lib/types';
import { getTodayDate, getWeekDates, addDays, formatTimeLabel, parseTime } from '@/lib/time-utils';
import ViewSwitcher from '@/app/components/ViewSwitcher';

export default function WeeklyPage() {
  const [weekStart, setWeekStart] = useState(getTodayDate());
  const [students, setStudents] = useState<Student[]>([]);
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const weekDates = getWeekDates(weekStart);
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    fetchData();
  }, [weekStart]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, schedulesRes] = await Promise.all([
        fetch('/api/students'),
        fetch(`/api/schedules?startDate=${weekDates[0]}&endDate=${weekDates[4]}`),
      ]);

      const [studentsData, schedulesData] = await Promise.all([
        studentsRes.json(),
        schedulesRes.json(),
      ]);

      setStudents(studentsData);
      setSchedules(schedulesData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesForStudentAndDate = (studentId: number, date: string): ScheduleWithDetails[] => {
    return schedules
      .filter((s) => s.student_id === studentId && s.date === date)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  const formatTime = (time: string) => {
    const { hour, minute } = parseTime(time);
    return formatTimeLabel(hour, minute);
  };

  const formatDateShort = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handlePrevWeek = () => setWeekStart(addDays(weekStart, -7));
  const handleNextWeek = () => setWeekStart(addDays(weekStart, 7));
  const handleThisWeek = () => setWeekStart(getTodayDate());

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
            onClick={handlePrevWeek}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md"
          >
            ◀
          </button>
          <button
            onClick={handleThisWeek}
            className="px-3 py-1 text-sm text-teal-400 hover:bg-slate-700 rounded-md"
          >
            This Week
          </button>
          <h2 className="text-lg font-semibold text-white min-w-64 text-center">
            {formatDateShort(weekDates[0])} - {formatDateShort(weekDates[4])}
          </h2>
          <button
            onClick={handleNextWeek}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md"
          >
            ▶
          </button>
        </div>
        <div className="w-64" />
      </header>

      {/* Weekly Grid */}
      <div className="p-4 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-32 p-2 text-left text-slate-400 text-sm font-medium border-b border-slate-700">
                Student
              </th>
              {weekDates.map((date, idx) => (
                <th
                  key={date}
                  className="p-2 text-center text-slate-400 text-sm font-medium border-b border-slate-700"
                >
                  <div>{dayNames[idx]}</div>
                  <div className="text-xs text-slate-500">{formatDateShort(date)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-slate-800">
                <td className="p-3 bg-slate-800/50">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{student.emoji}</span>
                    <span className="font-medium text-white">{student.name}</span>
                  </div>
                </td>
                {weekDates.map((date) => {
                  const daySchedules = getSchedulesForStudentAndDate(student.id, date);
                  return (
                    <td key={date} className="p-2 align-top">
                      <div className="space-y-1">
                        {daySchedules.slice(0, 4).map((schedule) => (
                          <div
                            key={schedule.id}
                            className="text-xs p-1.5 rounded truncate"
                            style={{
                              backgroundColor: schedule.ta_color ? schedule.ta_color + '30' : '#37415130',
                              borderLeft: `3px solid ${schedule.ta_color || '#6B7280'}`,
                            }}
                            title={`${schedule.activity_name} (${formatTime(schedule.start_time)} - ${formatTime(schedule.end_time)})`}
                          >
                            <div className="font-medium text-white truncate">
                              {schedule.activity_name}
                            </div>
                            <div className="text-slate-400">
                              {formatTime(schedule.start_time)}
                            </div>
                          </div>
                        ))}
                        {daySchedules.length > 4 && (
                          <div className="text-xs text-slate-500 text-center">
                            +{daySchedules.length - 4} more
                          </div>
                        )}
                        {daySchedules.length === 0 && (
                          <div className="text-xs text-slate-600 italic">No activities</div>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}





