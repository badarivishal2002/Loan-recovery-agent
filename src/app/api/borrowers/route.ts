import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Borrower } from '@/models';
import type { ApiResponse } from '@/types';

// GET /api/borrowers - List all borrowers with optional filters
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const minDays = searchParams.get('minDaysOverdue');
    const maxDays = searchParams.get('maxDaysOverdue');

    // Build query
    const query: any = {};
    if (status) query.status = status;
    if (minDays) query.daysOverdue = { ...query.daysOverdue, $gte: parseInt(minDays) };
    if (maxDays) query.daysOverdue = { ...query.daysOverdue, $lte: parseInt(maxDays) };

    const borrowers = await Borrower.find(query)
      .sort({ createdAt: -1 })
      .lean();

    const response: ApiResponse = {
      success: true,
      data: borrowers,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching borrowers:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to fetch borrowers',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/borrowers - Create a new borrower
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    const requiredFields = ['name', 'phone', 'email', 'amountDue', 'daysOverdue'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          {
            success: false,
            error: `Missing required field: ${field}`,
          } as ApiResponse,
          { status: 400 }
        );
      }
    }

    // Create borrower
    const borrower = await Borrower.create(body);

    const response: ApiResponse = {
      success: true,
      data: borrower,
      message: 'Borrower created successfully',
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error creating borrower:', error);

    // Handle duplicate phone number
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Phone number already exists',
        } as ApiResponse,
        { status: 409 }
      );
    }

    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to create borrower',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
