import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Message } from '@/models';
import type { ApiResponse } from '@/types';

// GET /api/messages - Get messages (with optional borrowerId filter)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const borrowerId = searchParams.get('borrowerId');
    const campaignId = searchParams.get('campaignId');

    // Build query
    const query: any = {};
    if (borrowerId) query.borrowerId = borrowerId;
    if (campaignId) query.campaignId = campaignId;

    const messages = await Message.find(query)
      .sort({ createdAt: 1 })
      .populate('borrowerId', 'name phone email')
      .lean();

    const response: ApiResponse = {
      success: true,
      data: messages,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching messages:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to fetch messages',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
