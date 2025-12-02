import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Borrower, Campaign, Message } from '@/models';
import type { ApiResponse, DashboardStats } from '@/types';

// GET /api/stats - Get dashboard statistics
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Get total counts
    const totalBorrowers = await Borrower.countDocuments();
    const totalCampaigns = await Campaign.countDocuments();
    const totalMessages = await Message.countDocuments();

    // Get status breakdown
    const statusCounts = await Borrower.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Build status breakdown object
    const statusBreakdown: DashboardStats['statusBreakdown'] = {
      NEW: 0,
      CONTACTED: 0,
      PTP: 0,
      DISPUTE: 0,
      UNRESPONSIVE: 0,
    };

    statusCounts.forEach((item) => {
      if (item._id in statusBreakdown) {
        statusBreakdown[item._id as keyof typeof statusBreakdown] = item.count;
      }
    });

    // Calculate key metrics
    const contacted = statusBreakdown.CONTACTED + statusBreakdown.PTP + statusBreakdown.DISPUTE;
    const ptp = statusBreakdown.PTP;
    const disputes = statusBreakdown.DISPUTE;
    const unresponsive = statusBreakdown.UNRESPONSIVE;

    const stats: DashboardStats = {
      totalBorrowers,
      contacted,
      ptp,
      disputes,
      unresponsive,
      statusBreakdown,
    };

    const response: ApiResponse<DashboardStats> = {
      success: true,
      data: stats,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to fetch stats',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
