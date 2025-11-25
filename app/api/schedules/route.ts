// ABOUTME: API routes for schedule operations
// ABOUTME: Handles GET (list by date/range) and POST (create) for schedules

import { NextResponse } from 'next/server';
import { getSchedulesByDate, getSchedulesByDateRange, createSchedule, bulkCreateSchedules, clearSchedulesByDate } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    if (date) {
      const schedules = getSchedulesByDate(date);
      return NextResponse.json(schedules);
    }
    
    if (startDate && endDate) {
      const schedules = getSchedulesByDateRange(startDate, endDate);
      return NextResponse.json(schedules);
    }
    
    // Default to today
    const today = new Date().toISOString().split('T')[0];
    const schedules = getSchedulesByDate(today);
    return NextResponse.json(schedules);
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Handle bulk creation
    if (Array.isArray(body)) {
      const count = bulkCreateSchedules(body);
      return NextResponse.json({ created: count }, { status: 201 });
    }
    
    const { student_id, ta_id, activity_id, start_time, end_time, date } = body;
    
    if (!student_id || !activity_id || !start_time || !end_time || !date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const schedule = createSchedule(student_id, ta_id || null, activity_id, start_time, end_time, date);
    return NextResponse.json(schedule, { status: 201 });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    
    if (!date) {
      return NextResponse.json({ error: 'Date parameter is required' }, { status: 400 });
    }
    
    const deleted = clearSchedulesByDate(date);
    return NextResponse.json({ deleted });
  } catch (error) {
    console.error('Error clearing schedules:', error);
    return NextResponse.json({ error: 'Failed to clear schedules' }, { status: 500 });
  }
}





