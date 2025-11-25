// ABOUTME: CSV parsing utilities for schedule import
// ABOUTME: Handles parsing, validation, and mapping of CSV data to schedule records

import { Schedule } from './types';

export interface CSVParseResult {
  success: boolean;
  data: Omit<Schedule, 'id'>[];
  errors: string[];
  warnings: string[];
}

export interface CSVRow {
  [key: string]: string;
}

export function parseCSV(csvText: string): CSVRow[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) {
    return [];
  }

  const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase().trim());
  const rows: CSVRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: CSVRow = {};
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() || '';
    });
    rows.push(row);
  }

  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);

  return result;
}

export interface CSVMappingConfig {
  studentColumn: string;
  activityColumn: string;
  taColumn?: string;
  startTimeColumn: string;
  endTimeColumn?: string;
  dateColumn: string;
  locationColumn?: string;
  durationColumn?: string;
}

export function mapCSVToSchedules(
  rows: CSVRow[],
  config: CSVMappingConfig,
  studentMap: Map<string, number>,
  activityMap: Map<string, number>,
  taMap: Map<string, number>
): CSVParseResult {
  const data: Omit<Schedule, 'id'>[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  rows.forEach((row, index) => {
    const rowNum = index + 2; // +2 for 1-based indexing and header row

    const studentName = row[config.studentColumn]?.trim();
    const activityName = row[config.activityColumn]?.trim();
    const taName = config.taColumn ? row[config.taColumn]?.trim() : '';
    const startTime = row[config.startTimeColumn]?.trim();
    const endTime = config.endTimeColumn ? row[config.endTimeColumn]?.trim() : '';
    const date = row[config.dateColumn]?.trim();

    // Validate required fields
    if (!studentName) {
      errors.push(`Row ${rowNum}: Missing student name`);
      return;
    }
    if (!activityName) {
      errors.push(`Row ${rowNum}: Missing activity name`);
      return;
    }
    if (!startTime) {
      errors.push(`Row ${rowNum}: Missing start time`);
      return;
    }
    if (!date) {
      errors.push(`Row ${rowNum}: Missing date`);
      return;
    }

    // Map student
    const studentId = studentMap.get(studentName.toLowerCase());
    if (!studentId) {
      errors.push(`Row ${rowNum}: Unknown student "${studentName}"`);
      return;
    }

    // Map activity
    const activityId = activityMap.get(activityName.toLowerCase());
    if (!activityId) {
      errors.push(`Row ${rowNum}: Unknown activity "${activityName}"`);
      return;
    }

    // Map TA (optional)
    let taId: number | null = null;
    if (taName) {
      taId = taMap.get(taName.toLowerCase()) || null;
      if (!taId) {
        warnings.push(`Row ${rowNum}: Unknown TA "${taName}", leaving unassigned`);
      }
    }

    // Parse times
    const normalizedStartTime = normalizeTime(startTime);
    if (!normalizedStartTime) {
      errors.push(`Row ${rowNum}: Invalid start time format "${startTime}"`);
      return;
    }

    let normalizedEndTime = endTime ? normalizeTime(endTime) : null;
    if (!normalizedEndTime) {
      // Default to 30 minutes after start
      normalizedEndTime = addMinutesToTime(normalizedStartTime, 30);
    }

    // Parse date
    const normalizedDate = normalizeDate(date);
    if (!normalizedDate) {
      errors.push(`Row ${rowNum}: Invalid date format "${date}"`);
      return;
    }

    data.push({
      student_id: studentId,
      ta_id: taId,
      activity_id: activityId,
      start_time: normalizedStartTime,
      end_time: normalizedEndTime,
      date: normalizedDate,
    });
  });

  return {
    success: errors.length === 0,
    data,
    errors,
    warnings,
  };
}

function normalizeTime(time: string): string | null {
  // Handle various time formats
  // HH:MM, H:MM, HH:MM AM/PM, etc.
  
  let normalized = time.toUpperCase().trim();
  
  // Remove spaces
  normalized = normalized.replace(/\s+/g, '');
  
  // Check for AM/PM
  const isPM = normalized.includes('PM');
  const isAM = normalized.includes('AM');
  normalized = normalized.replace(/[AP]M/g, '');
  
  // Parse hours and minutes
  const match = normalized.match(/^(\d{1,2}):?(\d{2})?$/);
  if (!match) {
    return null;
  }
  
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2] || '0', 10);
  
  // Handle 12-hour format
  if (isPM && hours < 12) {
    hours += 12;
  } else if (isAM && hours === 12) {
    hours = 0;
  }
  
  // Validate
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

function normalizeDate(date: string): string | null {
  // Handle various date formats
  // YYYY-MM-DD, MM/DD/YYYY, M/D/YYYY, etc.
  
  // Try ISO format first
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }
  
  // Try MM/DD/YYYY or M/D/YYYY
  const slashMatch = date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const month = slashMatch[1].padStart(2, '0');
    const day = slashMatch[2].padStart(2, '0');
    const year = slashMatch[3];
    return `${year}-${month}-${day}`;
  }
  
  // Try parsing as Date object
  const parsed = new Date(date);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  
  return null;
}

function addMinutesToTime(time: string, minutes: number): string {
  const [hours, mins] = time.split(':').map(Number);
  const totalMinutes = hours * 60 + mins + minutes;
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMinutes = totalMinutes % 60;
  return `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;
}

export function detectCSVColumns(rows: CSVRow[]): {
  possibleStudentColumns: string[];
  possibleActivityColumns: string[];
  possibleTAColumns: string[];
  possibleTimeColumns: string[];
  possibleDateColumns: string[];
} {
  if (rows.length === 0) {
    return {
      possibleStudentColumns: [],
      possibleActivityColumns: [],
      possibleTAColumns: [],
      possibleTimeColumns: [],
      possibleDateColumns: [],
    };
  }

  const columns = Object.keys(rows[0]);
  
  const studentKeywords = ['student', 'name', 'child', 'kid'];
  const activityKeywords = ['activity', 'class', 'subject', 'course', 'lesson'];
  const taKeywords = ['ta', 'assistant', 'teacher', 'aide', 'staff'];
  const timeKeywords = ['time', 'start', 'end', 'begin', 'finish'];
  const dateKeywords = ['date', 'day'];

  const matchColumns = (keywords: string[]) =>
    columns.filter((col) =>
      keywords.some((kw) => col.toLowerCase().includes(kw))
    );

  return {
    possibleStudentColumns: matchColumns(studentKeywords),
    possibleActivityColumns: matchColumns(activityKeywords),
    possibleTAColumns: matchColumns(taKeywords),
    possibleTimeColumns: matchColumns(timeKeywords),
    possibleDateColumns: matchColumns(dateKeywords),
  };
}





