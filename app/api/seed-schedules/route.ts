// API endpoint to seed fake schedule data
// Call with: POST /api/seed-schedules

import { NextResponse } from 'next/server';
import { seedFakeScheduleData } from '@/lib/db';

export async function POST() {
    try {
        seedFakeScheduleData();
        return NextResponse.json({
            success: true,
            message: 'Successfully seeded schedule data for November 25-26, 2025'
        });
    } catch (error) {
        console.error('Error seeding data:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to seed schedule data' },
            { status: 500 }
        );
    }
}
