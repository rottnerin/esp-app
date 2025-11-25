// ABOUTME: API routes for teaching assistant CRUD operations
// ABOUTME: Handles GET (list all) and POST (create) for TAs

import { NextResponse } from 'next/server';
import { getAllTAs, createTA } from '@/lib/db';

export async function GET() {
  try {
    const tas = getAllTAs();
    return NextResponse.json(tas);
  } catch (error) {
    console.error('Error fetching TAs:', error);
    return NextResponse.json({ error: 'Failed to fetch TAs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, color } = await request.json();
    
    if (!name || !color) {
      return NextResponse.json({ error: 'Name and color are required' }, { status: 400 });
    }
    
    const ta = createTA(name, color);
    return NextResponse.json(ta, { status: 201 });
  } catch (error) {
    console.error('Error creating TA:', error);
    return NextResponse.json({ error: 'Failed to create TA' }, { status: 500 });
  }
}





