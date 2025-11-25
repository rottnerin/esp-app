// ABOUTME: Data management page for students, TAs, and activities
// ABOUTME: Provides CRUD interfaces and CSV import functionality

'use client';

import { useState, useEffect } from 'react';
import { Student, TeachingAssistant, Activity } from '@/lib/types';
import { getTodayDate } from '@/lib/time-utils';
import ViewSwitcher from '@/app/components/ViewSwitcher';
import CSVImporter from '@/app/components/CSVImporter';

type Tab = 'students' | 'tas' | 'activities' | 'import';

export default function ManagePage() {
  const [activeTab, setActiveTab] = useState<Tab>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [tas, setTAs] = useState<TeachingAssistant[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, tasRes, activitiesRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/tas'),
        fetch('/api/activities'),
      ]);

      const [studentsData, tasData, activitiesData] = await Promise.all([
        studentsRes.json(),
        tasRes.json(),
        activitiesRes.json(),
      ]);

      setStudents(studentsData);
      setTAs(tasData);
      setActivities(activitiesData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'students', label: 'Students', icon: '👨‍🎓' },
    { id: 'tas', label: 'Teaching Assistants', icon: '👩‍🏫' },
    { id: 'activities', label: 'Activities', icon: '📚' },
    { id: 'import', label: 'Import CSV', icon: '📥' },
  ];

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
        <h2 className="text-lg font-semibold text-white">Manage Data</h2>
        <div className="w-64" />
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <div className="w-64 bg-slate-800 border-r border-slate-700 p-4">
          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'students' && (
            <StudentsManager students={students} onUpdate={fetchData} />
          )}
          {activeTab === 'tas' && (
            <TAsManager tas={tas} onUpdate={fetchData} />
          )}
          {activeTab === 'activities' && (
            <ActivitiesManager activities={activities} onUpdate={fetchData} />
          )}
          {activeTab === 'import' && (
            <CSVImporter targetDate={getTodayDate()} onImportComplete={fetchData} />
          )}
        </div>
      </div>
    </div>
  );
}

function StudentsManager({
  students,
  onUpdate,
}: {
  students: Student[];
  onUpdate: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');

  const handleAdd = async () => {
    if (!name || !emoji) return;

    try {
      await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, emoji }),
      });
      setName('');
      setEmoji('');
      setShowAdd(false);
      onUpdate();
    } catch (err) {
      console.error('Failed to add student:', err);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!name || !emoji) return;

    try {
      await fetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, emoji }),
      });
      setEditingId(null);
      setName('');
      setEmoji('');
      onUpdate();
    } catch (err) {
      console.error('Failed to update student:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this student? This will also delete their schedules.')) return;

    try {
      await fetch(`/api/students/${id}`, { method: 'DELETE' });
      onUpdate();
    } catch (err) {
      console.error('Failed to delete student:', err);
    }
  };

  const startEdit = (student: Student) => {
    setEditingId(student.id);
    setName(student.name);
    setEmoji(student.emoji);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Students</h2>
        <button
          onClick={() => {
            setShowAdd(true);
            setName('');
            setEmoji('');
          }}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
        >
          + Add Student
        </button>
      </div>

      {(showAdd || editingId) && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingId ? 'Edit Student' : 'Add Student'}
          </h3>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <input
              type="text"
              placeholder="Emoji"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="w-20 p-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-center text-xl"
            />
            <button
              onClick={() => (editingId ? handleUpdate(editingId) : handleAdd())}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
            >
              {editingId ? 'Save' : 'Add'}
            </button>
            <button
              onClick={() => {
                setShowAdd(false);
                setEditingId(null);
                setName('');
                setEmoji('');
              }}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((student) => (
          <div
            key={student.id}
            className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex items-center gap-4"
          >
            <span className="text-4xl">{student.emoji}</span>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">{student.name}</h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => startEdit(student)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDelete(student.id)}
                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TAsManager({
  tas,
  onUpdate,
}: {
  tas: TeachingAssistant[];
  onUpdate: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#4ECDC4');

  const handleAdd = async () => {
    if (!name) return;

    try {
      await fetch('/api/tas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
      });
      setName('');
      setColor('#4ECDC4');
      setShowAdd(false);
      onUpdate();
    } catch (err) {
      console.error('Failed to add TA:', err);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!name) return;

    try {
      await fetch(`/api/tas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
      });
      setEditingId(null);
      setName('');
      setColor('#4ECDC4');
      onUpdate();
    } catch (err) {
      console.error('Failed to update TA:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this TA?')) return;

    try {
      await fetch(`/api/tas/${id}`, { method: 'DELETE' });
      onUpdate();
    } catch (err) {
      console.error('Failed to delete TA:', err);
    }
  };

  const startEdit = (ta: TeachingAssistant) => {
    setEditingId(ta.id);
    setName(ta.name);
    setColor(ta.color);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Teaching Assistants</h2>
        <button
          onClick={() => {
            setShowAdd(true);
            setName('');
            setColor('#4ECDC4');
          }}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
        >
          + Add TA
        </button>
      </div>

      {(showAdd || editingId) && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingId ? 'Edit TA' : 'Add TA'}
          </h3>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <span className="text-sm text-slate-400">{color}</span>
            </div>
            <button
              onClick={() => (editingId ? handleUpdate(editingId) : handleAdd())}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
            >
              {editingId ? 'Save' : 'Add'}
            </button>
            <button
              onClick={() => {
                setShowAdd(false);
                setEditingId(null);
                setName('');
                setColor('#4ECDC4');
              }}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tas.map((ta) => (
          <div
            key={ta.id}
            className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex items-center gap-4"
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: ta.color }}
            >
              {ta.name[0]}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">{ta.name}</h3>
              <p className="text-sm text-slate-400">{ta.color}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => startEdit(ta)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDelete(ta.id)}
                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivitiesManager({
  activities,
  onUpdate,
}: {
  activities: Activity[];
  onUpdate: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState(30);

  const handleAdd = async () => {
    if (!name || !location) return;

    try {
      await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, location, duration_minutes: duration }),
      });
      setName('');
      setLocation('');
      setDuration(30);
      setShowAdd(false);
      onUpdate();
    } catch (err) {
      console.error('Failed to add activity:', err);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!name || !location) return;

    try {
      await fetch(`/api/activities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, location, duration_minutes: duration }),
      });
      setEditingId(null);
      setName('');
      setLocation('');
      setDuration(30);
      onUpdate();
    } catch (err) {
      console.error('Failed to update activity:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this activity?')) return;

    try {
      await fetch(`/api/activities/${id}`, { method: 'DELETE' });
      onUpdate();
    } catch (err) {
      console.error('Failed to delete activity:', err);
    }
  };

  const startEdit = (activity: Activity) => {
    setEditingId(activity.id);
    setName(activity.name);
    setLocation(activity.location);
    setDuration(activity.duration_minutes);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Activities</h2>
        <button
          onClick={() => {
            setShowAdd(true);
            setName('');
            setLocation('');
            setDuration(30);
          }}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
        >
          + Add Activity
        </button>
      </div>

      {(showAdd || editingId) && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingId ? 'Edit Activity' : 'Add Activity'}
          </h3>
          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Activity name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 min-w-48 p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 min-w-48 p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 30)}
                className="w-20 p-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
              <span className="text-sm text-slate-400">min</span>
            </div>
            <button
              onClick={() => (editingId ? handleUpdate(editingId) : handleAdd())}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
            >
              {editingId ? 'Save' : 'Add'}
            </button>
            <button
              onClick={() => {
                setShowAdd(false);
                setEditingId(null);
                setName('');
                setLocation('');
                setDuration(30);
              }}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="bg-slate-800 rounded-xl border border-slate-700 p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">{activity.name}</h3>
                <p className="text-sm text-slate-400 mt-1">📍 {activity.location}</p>
                <p className="text-sm text-slate-400">⏱️ {activity.duration_minutes} minutes</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(activity)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(activity.id)}
                  className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}





