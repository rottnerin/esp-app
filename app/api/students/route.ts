// ABOUTME: API routes for student CRUD operations
// ABOUTME: Handles GET (list all) and POST (create) for students

import { NextResponse } from 'next/server';
import { getAllStudents, createStudent } from '@/lib/db';

export async function GET() {
  try {
    const students = getAllStudents();
    return NextResponse.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, emoji } = await request.json();
    
    if (!name || !emoji) {
      return NextResponse.json({ error: 'Name and emoji are required' }, { status: 400 });
    }
    
    const student = createStudent(name, emoji);
    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error('Error creating student:', error);
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 });
  }
}





