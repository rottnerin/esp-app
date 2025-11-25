// ABOUTME: API route for CSV import functionality
// ABOUTME: Handles file upload, parsing, validation, and bulk schedule creation

import { NextResponse } from 'next/server';
import { parseCSV, mapCSVToSchedules, detectCSVColumns, CSVMappingConfig } from '@/lib/csv-parser';
import { getAllStudents, getAllActivities, getAllTAs, bulkCreateSchedules, clearSchedulesByDate } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const configJson = formData.get('config') as string | null;
    const clearExisting = formData.get('clearExisting') === 'true';
    const targetDate = formData.get('targetDate') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const csvText = await file.text();
    const rows = parseCSV(csvText);

    if (rows.length === 0) {
      return NextResponse.json({ error: 'CSV file is empty or invalid' }, { status: 400 });
    }

    // If no config provided, return detected columns for mapping UI
    if (!configJson) {
      const detected = detectCSVColumns(rows);
      const columns = Object.keys(rows[0]);
      return NextResponse.json({
        columns,
        detected,
        rowCount: rows.length,
        preview: rows.slice(0, 5),
      });
    }

    // Parse config and process import
    const config: CSVMappingConfig = JSON.parse(configJson);

    // Get lookup maps
    const students = getAllStudents();
    const activities = getAllActivities();
    const tas = getAllTAs();

    const studentMap = new Map(students.map((s) => [s.name.toLowerCase(), s.id]));
    const activityMap = new Map(activities.map((a) => [a.name.toLowerCase(), a.id]));
    const taMap = new Map(tas.map((t) => [t.name.toLowerCase(), t.id]));

    // Map CSV to schedules
    const result = mapCSVToSchedules(rows, config, studentMap, activityMap, taMap);

    if (!result.success && result.data.length === 0) {
      return NextResponse.json({
        error: 'Import failed',
        errors: result.errors,
        warnings: result.warnings,
      }, { status: 400 });
    }

    // Clear existing schedules if requested
    if (clearExisting && targetDate) {
      clearSchedulesByDate(targetDate);
    }

    // Insert schedules
    const insertedCount = bulkCreateSchedules(result.data);

    return NextResponse.json({
      success: true,
      imported: insertedCount,
      errors: result.errors,
      warnings: result.warnings,
    });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json({ error: 'Failed to process import' }, { status: 500 });
  }
}





