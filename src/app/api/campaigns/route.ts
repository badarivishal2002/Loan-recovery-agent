import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Campaign } from '@/models';
import type { ApiResponse } from '@/types';

// GET /api/campaigns - List all campaigns
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    // Build query
    const query: any = {};
    if (status) query.status = status;

    const campaigns = await Campaign.find(query)
      .sort({ createdAt: -1 })
      .lean();

    const response: ApiResponse = {
      success: true,
      data: campaigns,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching campaigns:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to fetch campaigns',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/campaigns - Create a new campaign
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    if (!body.name) {
      return NextResponse.json(
        {
          success: false,
          error: 'Campaign name is required',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Create campaign
    const campaign = await Campaign.create({
      name: body.name,
      description: body.description,
      channel: body.channel || 'WHATSAPP',
      filters: body.filters || {},
      status: 'DRAFT',
    });

    const response: ApiResponse = {
      success: true,
      data: campaign,
      message: 'Campaign created successfully',
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error: any) {
    console.error('Error creating campaign:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to create campaign',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
