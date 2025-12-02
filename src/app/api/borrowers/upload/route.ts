import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Borrower } from '@/models';
import { parseCSV, transformCSVRowToBorrower } from '@/lib/csvParser';
import type { ApiResponse, CSVUploadResult } from '@/types';

// POST /api/borrowers/upload - Upload CSV file
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: 'No file provided',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Check file type
    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        {
          success: false,
          error: 'File must be a CSV',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Read file content
    const csvText = await file.text();

    // Parse CSV
    const { data, errors: parseErrors } = parseCSV(csvText);

    if (data.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No valid data found in CSV',
          data: { errors: parseErrors },
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Transform and insert borrowers
    const result: CSVUploadResult = {
      total: data.length,
      success: 0,
      failed: 0,
      errors: [...parseErrors],
    };

    for (const row of data) {
      try {
        const borrowerData = transformCSVRowToBorrower(row);
        await Borrower.create(borrowerData);
        result.success++;
      } catch (error: any) {
        result.failed++;
        if (error.code === 11000) {
          result.errors.push(`Duplicate phone number: ${row.phone}`);
        } else {
          result.errors.push(`Failed to create borrower ${row.name}: ${error.message}`);
        }
      }
    }

    const response: ApiResponse<CSVUploadResult> = {
      success: result.success > 0,
      data: result,
      message: `Successfully uploaded ${result.success} out of ${result.total} borrowers`,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error uploading CSV:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to upload CSV',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
