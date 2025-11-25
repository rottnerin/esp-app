// ABOUTME: API routes for individual schedule operations
// ABOUTME: Handles PUT (update) and DELETE for a specific schedule

import { NextResponse } from 'next/server';
import { updateSchedule, updateScheduleTA, deleteSchedule } from '@/lib/db';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Handle TA-only update (for drag-and-drop TA assignment)
    if (body.ta_id !== undefined && Object.keys(body).length === 1) {
      const success = updateScheduleTA(parseInt(id), body.ta_id);
      
      if (!success) {
        return NextResponse.json({ error: 'Schedule not found' }, { status: 404 });
      }
      
      return NextResponse.json({ success: true });
    }
    
    const { student_id, ta_id, activity_id, start_time, end_time, date } = body;
    
    if (!student_id || !activity_id || !start_time || !end_time || !date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const success = updateSchedule(parseInt(id), student_id, ta_id || null, activity_id, start_time, end_time, date);
    
    if (!success) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 });
    }
    
    return NextResponse.json({ id: parseInt(id), student_id, ta_id, activity_id, start_time, end_time, date });
  } catch (error) {
    console.error('Error updating schedule:', error);
    return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteSchedule(parseInt(id));
    
    if (!success) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting schedule:', error);
    return NextResponse.json({ error: 'Failed to delete schedule' }, { status: 500 });
  }
}





