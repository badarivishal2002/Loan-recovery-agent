import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Campaign, Borrower, Message } from '@/models';
import { generateMessage } from '@/lib/llm';
import type { ApiResponse } from '@/types';

// POST /api/campaigns/[id]/run - Execute campaign
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const campaign = await Campaign.findById(params.id);

    if (!campaign) {
      return NextResponse.json(
        {
          success: false,
          error: 'Campaign not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    // Update campaign status to RUNNING
    campaign.status = 'RUNNING';
    await campaign.save();

    // Build borrower query based on campaign filters
    const query: any = {};

    if (campaign.filters.minDaysOverdue !== undefined) {
      query.daysOverdue = { ...query.daysOverdue, $gte: campaign.filters.minDaysOverdue };
    }
    if (campaign.filters.maxDaysOverdue !== undefined) {
      query.daysOverdue = { ...query.daysOverdue, $lte: campaign.filters.maxDaysOverdue };
    }
    if (campaign.filters.minAmountDue !== undefined) {
      query.amountDue = { ...query.amountDue, $gte: campaign.filters.minAmountDue };
    }
    if (campaign.filters.maxAmountDue !== undefined) {
      query.amountDue = { ...query.amountDue, $lte: campaign.filters.maxAmountDue };
    }
    if (campaign.filters.riskScore && campaign.filters.riskScore.length > 0) {
      query.riskScore = { $in: campaign.filters.riskScore };
    }
    if (campaign.filters.status && campaign.filters.status.length > 0) {
      query.status = { $in: campaign.filters.status };
    }

    // Find matching borrowers
    const borrowers = await Borrower.find(query);

    console.log(`Campaign ${campaign.name}: Found ${borrowers.length} matching borrowers`);

    let messagesGenerated = 0;
    const errors: string[] = [];

    // Generate and save messages for each borrower
    for (const borrower of borrowers) {
      try {
        // Get conversation history (empty for first message)
        const history = await Message.find({ borrowerId: borrower._id })
          .sort({ createdAt: 1 })
          .lean();

        // Determine channel (use borrower's preferred channel or campaign channel)
        const channel = campaign.channel === 'MIXED'
          ? borrower.preferredChannel
          : campaign.channel;

        // Generate AI message
        const result = await generateMessage(borrower, channel, history);

        // Create outgoing message
        await Message.create({
          borrowerId: borrower._id,
          campaignId: campaign._id,
          direction: 'OUTGOING',
          channel: channel,
          subject: result.subject,
          body: result.replyText,
          action: result.action,
          rawModelOutput: result.rawOutput,
        });

        // Update borrower status to CONTACTED
        if (borrower.status === 'NEW') {
          borrower.status = 'CONTACTED';
          await borrower.save();
        }

        messagesGenerated++;
      } catch (error: any) {
        console.error(`Error generating message for borrower ${borrower._id}:`, error);
        errors.push(`Failed for ${borrower.name}: ${error.message}`);
      }
    }

    // Update campaign stats
    campaign.totalBorrowers = borrowers.length;
    campaign.messagesGenerated = messagesGenerated;
    campaign.status = 'COMPLETED';
    await campaign.save();

    const response: ApiResponse = {
      success: true,
      data: {
        campaign,
        messagesGenerated,
        totalBorrowers: borrowers.length,
        errors: errors.length > 0 ? errors : undefined,
      },
      message: `Campaign completed. Generated ${messagesGenerated} messages for ${borrowers.length} borrowers`,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error running campaign:', error);

    // Try to update campaign status to PAUSED on error
    try {
      await Campaign.findByIdAndUpdate(params.id, { status: 'PAUSED' });
    } catch (updateError) {
      console.error('Failed to update campaign status:', updateError);
    }

    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to run campaign',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
