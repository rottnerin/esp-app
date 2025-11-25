// ABOUTME: API routes for activity CRUD operations
// ABOUTME: Handles GET (list all) and POST (create) for activities

import { NextResponse } from 'next/server';
import { getAllActivities, createActivity } from '@/lib/db';

export async function GET() {
  try {
    const activities = getAllActivities();
    return NextResponse.json(activities);
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, location, duration_minutes } = await request.json();
    
    if (!name || !location) {
      return NextResponse.json({ error: 'Name and location are required' }, { status: 400 });
    }
    
    const activity = createActivity(name, location, duration_minutes || 30);
    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 });
  }
}





