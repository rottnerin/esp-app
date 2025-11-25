// ABOUTME: TA View page - schedule view from teaching assistant perspective
// ABOUTME: Shows each TA's assignments for the day with student details

'use client';

import { useState, useEffect } from 'react';
import { TeachingAssistant, ScheduleWithDetails } from '@/lib/types';
import { getTodayDate, formatDateForDisplay, addDays, formatTimeLabel, parseTime } from '@/lib/time-utils';
import ViewSwitcher from '@/app/components/ViewSwitcher';

export default function TAViewPage() {
  const [date, setDate] = useState(getTodayDate());
  const [tas, setTAs] = useState<TeachingAssistant[]>([]);
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tasRes, schedulesRes] = await Promise.all([
        fetch('/api/tas'),
        fetch(`/api/schedules?date=${date}`),
      ]);

      const [tasData, schedulesData] = await Promise.all([
        tasRes.json(),
        schedulesRes.json(),
      ]);

      setTAs(tasData);
      setSchedules(schedulesData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesForTA = (taId: number): ScheduleWithDetails[] => {
    return schedules
      .filter((s) => s.ta_id === taId)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  const getUnassignedSchedules = (): ScheduleWithDetails[] => {
    return schedules
      .filter((s) => !s.ta_id)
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

  const unassignedSchedules = getUnassignedSchedules();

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

      {/* TA Cards Grid */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tas.map((ta) => {
          const taSchedules = getSchedulesForTA(ta.id);
          return (
            <div
              key={ta.id}
              className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden"
            >
              <div
                className="p-4 flex items-center gap-3"
                style={{ backgroundColor: ta.color + '30' }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: ta.color }}
                >
                  {ta.name[0]}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{ta.name}</h3>
                  <p className="text-sm text-slate-400">{taSchedules.length} assignments</p>
                </div>
              </div>
              <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                {taSchedules.length === 0 ? (
                  <p className="text-slate-500 text-sm italic">No assignments today</p>
                ) : (
                  taSchedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="rounded-lg p-3 bg-slate-700/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{schedule.student_emoji}</span>
                          <span className="font-medium text-white">{schedule.student_name}</span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-slate-300">
                        {schedule.activity_name}
                      </div>
                      <div className="text-xs text-slate-400">
                        📍 {schedule.activity_location}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}

        {/* Unassigned Section */}
        {unassignedSchedules.length > 0 && (
          <div className="bg-slate-800 rounded-xl border border-orange-500/50 overflow-hidden">
            <div className="p-4 flex items-center gap-3 bg-orange-500/20">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-orange-500 text-white font-bold">
                ?
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Unassigned</h3>
                <p className="text-sm text-orange-400">{unassignedSchedules.length} activities need TAs</p>
              </div>
            </div>
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {unassignedSchedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="rounded-lg p-3 bg-slate-700/50 border border-dashed border-orange-500/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{schedule.student_emoji}</span>
                      <span className="font-medium text-white">{schedule.student_name}</span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-slate-300">
                    {schedule.activity_name}
                  </div>
                  <div className="text-xs text-slate-400">
                    📍 {schedule.activity_location}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}





