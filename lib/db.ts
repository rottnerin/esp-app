// ABOUTME: SQLite database initialization and utility functions
// ABOUTME: Handles database schema creation, seeding, and CRUD operations

import Database from 'better-sqlite3';
import path from 'path';
import { Student, TeachingAssistant, Activity, Schedule, ScheduleWithDetails } from './types';

const dbPath = path.join(process.cwd(), 'data', 'esp-scheduling.db');

// Use global to persist database connection across hot reloads in development
const globalForDb = globalThis as unknown as {
  db: Database.Database | undefined;
};

export function getDb(): Database.Database {
  if (!globalForDb.db) {
    try {
      const fs = require('fs');
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      globalForDb.db = new Database(dbPath);
      globalForDb.db.pragma('journal_mode = WAL');

      // Ensure database is properly closed on process exit
      process.on('exit', () => {
        if (globalForDb.db) {
          globalForDb.db.close();
        }
      });

      process.on('SIGINT', () => {
        if (globalForDb.db) {
          globalForDb.db.close();
        }
        process.exit(0);
      });

      initializeSchema(globalForDb.db);
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  return globalForDb.db;
}

function initializeSchema(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      emoji TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS teaching_assistants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 30
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      ta_id INTEGER,
      activity_id INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      date TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (ta_id) REFERENCES teaching_assistants(id),
      FOREIGN KEY (activity_id) REFERENCES activities(id)
    );

    CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(date);
    CREATE INDEX IF NOT EXISTS idx_schedules_student ON schedules(student_id);
    CREATE INDEX IF NOT EXISTS idx_schedules_ta ON schedules(ta_id);
  `);

  seedDatabase(database);
}

function seedDatabase(database: Database.Database): void {
  const studentCount = database.prepare('SELECT COUNT(*) as count FROM students').get() as { count: number };

  if (studentCount.count === 0) {
    const insertStudent = database.prepare('INSERT INTO students (name, emoji) VALUES (?, ?)');
    const students = [
      ['Landon', '🦁'],
      ['Imran', '🚀'],
      ['Amaira', '🌸'],
      ['Jonah', '🐋'],
      ['Ernie', '🎸'],
      ['Edgar', '🦅'],
      ['Maria', '🌻'],
    ];
    for (const [name, emoji] of students) {
      insertStudent.run(name, emoji);
    }
  }

  const taCount = database.prepare('SELECT COUNT(*) as count FROM teaching_assistants').get() as { count: number };

  if (taCount.count === 0) {
    const insertTA = database.prepare('INSERT INTO teaching_assistants (name, color) VALUES (?, ?)');
    const tas = [
      ['Camille', '#4ECDC4'],   // Teal
      ['Sarika', '#FF6B6B'],    // Coral
      ['Nitika', '#95E1D3'],    // Mint
      ['Rupali', '#F38181'],    // Salmon
      ['Radhika', '#AA96DA'],   // Lavender
      ['Leanne', '#FCBAD3'],    // Pink
    ];
    for (const [name, color] of tas) {
      insertTA.run(name, color);
    }
  }

  const activityCount = database.prepare('SELECT COUNT(*) as count FROM activities').get() as { count: number };

  if (activityCount.count === 0) {
    const insertActivity = database.prepare('INSERT INTO activities (name, location, duration_minutes) VALUES (?, ?, ?)');
    const activities = [
      ['Morning Circle', 'Room 101', 30],
      ['Reading', 'Library', 45],
      ['Math', 'Room 101', 45],
      ['Art', 'Art Room', 60],
      ['Lunch', 'Cafeteria', 45],
      ['Recess', 'Playground', 30],
      ['Science', 'Science Lab', 45],
      ['Music', 'Music Room', 30],
      ['PE', 'Gymnasium', 45],
      ['Speech Therapy', 'Therapy Room A', 30],
      ['Occupational Therapy', 'Therapy Room B', 30],
      ['Social Skills', 'Room 102', 30],
      ['Quiet Time', 'Room 101', 15],
      ['Dismissal', 'Main Entrance', 15],
    ];
    for (const [name, location, duration] of activities) {
      insertActivity.run(name, location, duration);
    }
  }
}

// Student operations
export function getAllStudents(): Student[] {
  const db = getDb();
  return db.prepare('SELECT * FROM students ORDER BY name').all() as Student[];
}

export function getStudentById(id: number): Student | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM students WHERE id = ?').get(id) as Student | undefined;
}

export function createStudent(name: string, emoji: string): Student {
  const db = getDb();
  const result = db.prepare('INSERT INTO students (name, emoji) VALUES (?, ?)').run(name, emoji);
  return { id: result.lastInsertRowid as number, name, emoji };
}

export function updateStudent(id: number, name: string, emoji: string): boolean {
  const db = getDb();
  const result = db.prepare('UPDATE students SET name = ?, emoji = ? WHERE id = ?').run(name, emoji, id);
  return result.changes > 0;
}

export function deleteStudent(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM students WHERE id = ?').run(id);
  return result.changes > 0;
}

// Teaching Assistant operations
export function getAllTAs(): TeachingAssistant[] {
  const db = getDb();
  return db.prepare('SELECT * FROM teaching_assistants ORDER BY name').all() as TeachingAssistant[];
}

export function getTAById(id: number): TeachingAssistant | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM teaching_assistants WHERE id = ?').get(id) as TeachingAssistant | undefined;
}

export function createTA(name: string, color: string): TeachingAssistant {
  const db = getDb();
  const result = db.prepare('INSERT INTO teaching_assistants (name, color) VALUES (?, ?)').run(name, color);
  return { id: result.lastInsertRowid as number, name, color };
}

export function updateTA(id: number, name: string, color: string): boolean {
  const db = getDb();
  const result = db.prepare('UPDATE teaching_assistants SET name = ?, color = ? WHERE id = ?').run(name, color, id);
  return result.changes > 0;
}

export function deleteTA(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM teaching_assistants WHERE id = ?').run(id);
  return result.changes > 0;
}

// Activity operations
export function getAllActivities(): Activity[] {
  const db = getDb();
  return db.prepare('SELECT * FROM activities ORDER BY name').all() as Activity[];
}

export function getActivityById(id: number): Activity | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM activities WHERE id = ?').get(id) as Activity | undefined;
}

export function createActivity(name: string, location: string, duration_minutes: number): Activity {
  const db = getDb();
  const result = db.prepare('INSERT INTO activities (name, location, duration_minutes) VALUES (?, ?, ?)').run(name, location, duration_minutes);
  return { id: result.lastInsertRowid as number, name, location, duration_minutes };
}

export function updateActivity(id: number, name: string, location: string, duration_minutes: number): boolean {
  const db = getDb();
  const result = db.prepare('UPDATE activities SET name = ?, location = ?, duration_minutes = ? WHERE id = ?').run(name, location, duration_minutes, id);
  return result.changes > 0;
}

export function deleteActivity(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM activities WHERE id = ?').run(id);
  return result.changes > 0;
}

// Schedule operations
export function getSchedulesByDate(date: string): ScheduleWithDetails[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      s.id,
      s.student_id,
      s.ta_id,
      s.activity_id,
      s.start_time,
      s.end_time,
      s.date,
      st.name as student_name,
      st.emoji as student_emoji,
      ta.name as ta_name,
      ta.color as ta_color,
      a.name as activity_name,
      a.location as activity_location
    FROM schedules s
    JOIN students st ON s.student_id = st.id
    LEFT JOIN teaching_assistants ta ON s.ta_id = ta.id
    JOIN activities a ON s.activity_id = a.id
    WHERE s.date = ?
    ORDER BY s.start_time, st.name
  `).all(date) as ScheduleWithDetails[];
}

export function getSchedulesByDateRange(startDate: string, endDate: string): ScheduleWithDetails[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      s.id,
      s.student_id,
      s.ta_id,
      s.activity_id,
      s.start_time,
      s.end_time,
      s.date,
      st.name as student_name,
      st.emoji as student_emoji,
      ta.name as ta_name,
      ta.color as ta_color,
      a.name as activity_name,
      a.location as activity_location
    FROM schedules s
    JOIN students st ON s.student_id = st.id
    LEFT JOIN teaching_assistants ta ON s.ta_id = ta.id
    JOIN activities a ON s.activity_id = a.id
    WHERE s.date >= ? AND s.date <= ?
    ORDER BY s.date, s.start_time, st.name
  `).all(startDate, endDate) as ScheduleWithDetails[];
}

export function createSchedule(
  student_id: number,
  ta_id: number | null,
  activity_id: number,
  start_time: string,
  end_time: string,
  date: string
): Schedule {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO schedules (student_id, ta_id, activity_id, start_time, end_time, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(student_id, ta_id, activity_id, start_time, end_time, date);
  return {
    id: result.lastInsertRowid as number,
    student_id,
    ta_id,
    activity_id,
    start_time,
    end_time,
    date,
  };
}

export function updateSchedule(
  id: number,
  student_id: number,
  ta_id: number | null,
  activity_id: number,
  start_time: string,
  end_time: string,
  date: string
): boolean {
  const db = getDb();
  const result = db.prepare(`
    UPDATE schedules 
    SET student_id = ?, ta_id = ?, activity_id = ?, start_time = ?, end_time = ?, date = ?
    WHERE id = ?
  `).run(student_id, ta_id, activity_id, start_time, end_time, date, id);
  return result.changes > 0;
}

export function updateScheduleTA(id: number, ta_id: number | null): boolean {
  const db = getDb();
  const result = db.prepare('UPDATE schedules SET ta_id = ? WHERE id = ?').run(ta_id, id);
  return result.changes > 0;
}

export function deleteSchedule(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM schedules WHERE id = ?').run(id);
  return result.changes > 0;
}

export function bulkCreateSchedules(schedules: Omit<Schedule, 'id'>[]): number {
  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO schedules (student_id, ta_id, activity_id, start_time, end_time, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((items: Omit<Schedule, 'id'>[]) => {
    let count = 0;
    for (const item of items) {
      insert.run(item.student_id, item.ta_id, item.activity_id, item.start_time, item.end_time, item.date);
      count++;
    }
    return count;
  });

  return insertMany(schedules);
}

export function clearSchedulesByDate(date: string): number {
  const db = getDb();
  const result = db.prepare('DELETE FROM schedules WHERE date = ?').run(date);
  return result.changes;
}

// Get schedules for a specific TA on a date
export function getSchedulesByTAAndDate(taId: number, date: string): ScheduleWithDetails[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      s.id,
      s.student_id,
      s.ta_id,
      s.activity_id,
      s.start_time,
      s.end_time,
      s.date,
      st.name as student_name,
      st.emoji as student_emoji,
      ta.name as ta_name,
      ta.color as ta_color,
      a.name as activity_name,
      a.location as activity_location
    FROM schedules s
    JOIN students st ON s.student_id = st.id
    LEFT JOIN teaching_assistants ta ON s.ta_id = ta.id
    JOIN activities a ON s.activity_id = a.id
    WHERE s.ta_id = ? AND s.date = ?
    ORDER BY s.start_time
  `).all(taId, date) as ScheduleWithDetails[];
}

// Get unassigned slots (schedules without a TA) for a date
export function getUnassignedSchedulesByDate(date: string): ScheduleWithDetails[] {
  const db = getDb();
  return db.prepare(`
    SELECT 
      s.id,
      s.student_id,
      s.ta_id,
      s.activity_id,
      s.start_time,
      s.end_time,
      s.date,
      st.name as student_name,
      st.emoji as student_emoji,
      NULL as ta_name,
      NULL as ta_color,
      a.name as activity_name,
      a.location as activity_location
    FROM schedules s
    JOIN students st ON s.student_id = st.id
    JOIN activities a ON s.activity_id = a.id
    WHERE s.ta_id IS NULL AND s.date = ?
    ORDER BY s.start_time, st.name
  `).all(date) as ScheduleWithDetails[];
}

// Seed fake schedule data for November 25 and 26, 2025
export function seedFakeScheduleData(): void {
  const db = getDb();

  // Check if we already have data for these dates
  const existingCount = db.prepare(
    'SELECT COUNT(*) as count FROM schedules WHERE date IN (?, ?)'
  ).get('2025-11-25', '2025-11-26') as { count: number };

  if (existingCount.count > 0) {
    console.log('Fake schedule data already exists for Nov 25-26');
    return;
  }

  // Get all students (IDs 1-7 based on seed data)
  const students = getAllStudents();

  // Activity IDs based on seed data:
  // 1: Morning Circle (30min), 2: Reading (45min), 3: Math (45min), 
  // 4: Art (60min), 5: Lunch (45min), 6: Recess (30min),
  // 7: Science (45min), 8: Music (30min), 9: PE (45min),
  // 10: Speech Therapy (30min), 11: Occupational Therapy (30min),
  // 12: Social Skills (30min), 13: Quiet Time (15min), 14: Dismissal (15min)

  const scheduleTemplate = [
    { activity_id: 1, start_time: '08:30', end_time: '09:00' },  // Morning Circle
    { activity_id: 2, start_time: '09:00', end_time: '09:45' },  // Reading
    { activity_id: 3, start_time: '09:45', end_time: '10:30' },  // Math
    { activity_id: 6, start_time: '10:30', end_time: '11:00' },  // Recess
    { activity_id: 4, start_time: '11:00', end_time: '12:00' },  // Art
    { activity_id: 5, start_time: '12:00', end_time: '12:45' },  // Lunch
    { activity_id: 7, start_time: '12:45', end_time: '13:30' },  // Science
    { activity_id: 8, start_time: '13:30', end_time: '14:00' },  // Music
    { activity_id: 9, start_time: '14:00', end_time: '14:45' },  // PE
    { activity_id: 13, start_time: '14:45', end_time: '15:00' }, // Quiet Time
    { activity_id: 14, start_time: '15:00', end_time: '15:15' }, // Dismissal
  ];

  // Some students get therapy sessions
  const therapySchedules: { [key: number]: Array<{ activity_id: number, start_time: string, end_time: string }> } = {
    1: [{ activity_id: 10, start_time: '10:00', end_time: '10:30' }], // Landon - Speech Therapy
    3: [{ activity_id: 11, start_time: '11:30', end_time: '12:00' }], // Amaira - Occupational Therapy
    5: [{ activity_id: 12, start_time: '09:15', end_time: '09:45' }], // Ernie - Social Skills
    7: [{ activity_id: 10, start_time: '13:00', end_time: '13:30' }], // Maria - Speech Therapy
  };

  const dates = ['2025-11-25', '2025-11-26'];
  const schedulesToInsert: Omit<Schedule, 'id'>[] = [];

  for (const date of dates) {
    for (const student of students) {
      // Add regular schedule
      for (const slot of scheduleTemplate) {
        schedulesToInsert.push({
          student_id: student.id,
          ta_id: null, // Not assigned yet
          activity_id: slot.activity_id,
          start_time: slot.start_time,
          end_time: slot.end_time,
          date: date,
        });
      }

      // Add therapy sessions for specific students
      if (therapySchedules[student.id]) {
        for (const therapy of therapySchedules[student.id]) {
          schedulesToInsert.push({
            student_id: student.id,
            ta_id: null,
            activity_id: therapy.activity_id,
            start_time: therapy.start_time,
            end_time: therapy.end_time,
            date: date,
          });
        }
      }
    }
  }

  // Bulk insert all schedules
  const inserted = bulkCreateSchedules(schedulesToInsert);
  console.log(`✅ Seeded ${inserted} schedule entries for November 25-26, 2025`);
}

