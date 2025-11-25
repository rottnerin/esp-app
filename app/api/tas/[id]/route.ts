// ABOUTME: API routes for individual teaching assistant operations
// ABOUTME: Handles GET (single), PUT (update), DELETE for a specific TA

import { NextResponse } from 'next/server';
import { getTAById, updateTA, deleteTA } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ta = getTAById(parseInt(id));
    
    if (!ta) {
      return NextResponse.json({ error: 'TA not found' }, { status: 404 });
    }
    
    return NextResponse.json(ta);
  } catch (error) {
    console.error('Error fetching TA:', error);
    return NextResponse.json({ error: 'Failed to fetch TA' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, color } = await request.json();
    
    if (!name || !color) {
      return NextResponse.json({ error: 'Name and color are required' }, { status: 400 });
    }
    
    const success = updateTA(parseInt(id), name, color);
    
    if (!success) {
      return NextResponse.json({ error: 'TA not found' }, { status: 404 });
    }
    
    return NextResponse.json({ id: parseInt(id), name, color });
  } catch (error) {
    console.error('Error updating TA:', error);
    return NextResponse.json({ error: 'Failed to update TA' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteTA(parseInt(id));
    
    if (!success) {
      return NextResponse.json({ error: 'TA not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting TA:', error);
    return NextResponse.json({ error: 'Failed to delete TA' }, { status: 500 });
  }
}





