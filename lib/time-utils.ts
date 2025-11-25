// ABOUTME: Time utility functions for schedule management
// ABOUTME: Generates time slots and handles time formatting/calculations

import { TimeSlot } from './types';

export function generateTimeSlots(
  startHour: number = 8,
  startMinute: number = 30,
  endHour: number = 15,
  endMinute: number = 35,
  intervalMinutes: number = 15
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  let currentHour = startHour;
  let currentMinute = startMinute;

  while (
    currentHour < endHour ||
    (currentHour === endHour && currentMinute <= endMinute)
  ) {
    const time = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    const label = formatTimeLabel(currentHour, currentMinute);
    slots.push({ time, label });

    currentMinute += intervalMinutes;
    if (currentMinute >= 60) {
      currentHour += Math.floor(currentMinute / 60);
      currentMinute = currentMinute % 60;
    }
  }

  return slots;
}

export function formatTimeLabel(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  const displayMinute = minute.toString().padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}

export function parseTime(timeStr: string): { hour: number; minute: number } {
  const [hour, minute] = timeStr.split(':').map(Number);
  return { hour, minute };
}

export function timeToMinutes(timeStr: string): number {
  const { hour, minute } = parseTime(timeStr);
  return hour * 60 + minute;
}

export function minutesToTime(totalMinutes: number): string {
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

export function getPositionFromTime(
  timeStr: string,
  startTime: string = '08:30',
  pixelsPerMinute: number = 2
): number {
  const timeMinutes = timeToMinutes(timeStr);
  const startMinutes = timeToMinutes(startTime);
  return (timeMinutes - startMinutes) * pixelsPerMinute;
}

export function getHeightFromDuration(
  startTime: string,
  endTime: string,
  pixelsPerMinute: number = 2
): number {
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  return (endMinutes - startMinutes) * pixelsPerMinute;
}

export function formatDateForDisplay(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export function getWeekDates(dateStr: string): string[] {
  const date = new Date(dateStr + 'T00:00:00');
  const day = date.getDay();
  const monday = new Date(date);
  monday.setDate(date.getDate() - day + (day === 0 ? -6 : 1));
  
  const dates: string[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export function getCurrentTimePosition(
  startTime: string = '08:30',
  pixelsPerMinute: number = 2
): number | null {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const currentTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  
  const startMinutes = timeToMinutes(startTime);
  const currentMinutes = timeToMinutes(currentTime);
  const endMinutes = timeToMinutes('15:35');
  
  if (currentMinutes < startMinutes || currentMinutes > endMinutes) {
    return null;
  }
  
  return (currentMinutes - startMinutes) * pixelsPerMinute;
}





