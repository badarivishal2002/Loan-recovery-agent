import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Borrower, Message } from '@/models';
import type { ApiResponse } from '@/types';

// GET /api/borrowers/[id] - Get borrower details with messages
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const borrower = await Borrower.findById(params.id).lean();

    if (!borrower) {
      return NextResponse.json(
        {
          success: false,
          error: 'Borrower not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    // Get messages for this borrower
    const messages = await Message.find({ borrowerId: params.id })
      .sort({ createdAt: 1 })
      .lean();

    const response: ApiResponse = {
      success: true,
      data: {
        borrower,
        messages,
      },
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching borrower:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to fetch borrower',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PATCH /api/borrowers/[id] - Update borrower
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const body = await request.json();

    const borrower = await Borrower.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true, runValidators: true }
    ).lean();

    if (!borrower) {
      return NextResponse.json(
        {
          success: false,
          error: 'Borrower not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    const response: ApiResponse = {
      success: true,
      data: borrower,
      message: 'Borrower updated successfully',
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error updating borrower:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to update borrower',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
