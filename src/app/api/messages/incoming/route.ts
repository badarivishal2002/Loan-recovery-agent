import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Borrower, Message } from '@/models';
import { generateMessage } from '@/lib/llm';
import type { ApiResponse, Channel } from '@/types';

// POST /api/messages/incoming - Handle incoming message from borrower (simulation)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    if (!body.borrowerId || !body.message) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing borrowerId or message',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Get borrower
    const borrower = await Borrower.findById(body.borrowerId);
    if (!borrower) {
      return NextResponse.json(
        {
          success: false,
          error: 'Borrower not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    const channel: Channel = body.channel || borrower.preferredChannel;

    // 1. Save the incoming message from borrower
    const incomingMessage = await Message.create({
      borrowerId: borrower._id,
      direction: 'INCOMING',
      channel: channel,
      body: body.message,
    });

    console.log(`Incoming message from ${borrower.name}: ${body.message}`);

    // 2. Get full conversation history
    const history = await Message.find({ borrowerId: borrower._id })
      .sort({ createdAt: 1 })
      .lean();

    // 3. Generate AI response
    const aiResponse = await generateMessage(borrower, channel, history);

    // 4. Save the outgoing AI reply
    const outgoingMessage = await Message.create({
      borrowerId: borrower._id,
      direction: 'OUTGOING',
      channel: channel,
      subject: aiResponse.subject,
      body: aiResponse.replyText,
      action: aiResponse.action,
      rawModelOutput: aiResponse.rawOutput,
    });

    console.log(`AI Response to ${borrower.name}: ${aiResponse.replyText}`);

    // 5. Update borrower status based on action
    if (aiResponse.action === 'CONFIRM_PLAN') {
      borrower.status = 'PTP'; // Promise to Pay
      await borrower.save();
    } else if (aiResponse.action === 'ESCALATE_HUMAN') {
      borrower.status = 'DISPUTE';
      await borrower.save();
    } else if (borrower.status === 'NEW') {
      borrower.status = 'CONTACTED';
      await borrower.save();
    }

    const response: ApiResponse = {
      success: true,
      data: {
        incoming: incomingMessage,
        outgoing: outgoingMessage,
        borrowerStatus: borrower.status,
      },
      message: 'Message processed and AI reply generated',
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error processing incoming message:', error);
    const response: ApiResponse = {
      success: false,
      error: error.message || 'Failed to process incoming message',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
