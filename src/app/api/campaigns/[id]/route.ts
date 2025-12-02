import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Campaign, Message } from '@/models';
import type { ApiResponse } from '@/types';

// GET /api/campaigns/[id] - Get campaign details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const campaign = await Campaign.findById(params.id).lean();

    if (!campaign) {
      return NextResponse.json(
        {
          success: false,
          error: 'Campaign not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    // Get message count for this campaign
    const messageCount = await Message.countDocuments({ campaignId: params.id });

    const response: ApiResponse = {
      success: true,
      data: {
        ...campaign,
        messageCount,
      },
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching campaign:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to fetch campaign',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PATCH /api/campaigns/[id] - Update campaign
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const body = await request.json();

    const campaign = await Campaign.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true, runValidators: true }
    ).lean();

    if (!campaign) {
      return NextResponse.json(
        {
          success: false,
          error: 'Campaign not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    const response: ApiResponse = {
      success: true,
      data: campaign,
      message: 'Campaign updated successfully',
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error updating campaign:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to update campaign',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
