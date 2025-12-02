import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// TypeScript Interface for Message
export interface IMessage extends Document {
  _id: Types.ObjectId;
  borrowerId: Types.ObjectId;
  campaignId?: Types.ObjectId;
  direction: 'INCOMING' | 'OUTGOING';
  channel: 'WHATSAPP' | 'SMS' | 'EMAIL';
  subject?: string; // For email
  body: string;
  action?: 'ASK_INFO' | 'CONFIRM_PLAN' | 'REMIND_GENTLY' | 'ESCALATE_HUMAN' | null;
  rawModelOutput?: string; // Store raw LLM response for debugging
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema
const MessageSchema: Schema<IMessage> = new Schema(
  {
    borrowerId: {
      type: Schema.Types.ObjectId,
      ref: 'Borrower',
      required: [true, 'Borrower ID is required'],
      index: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      index: true,
    },
    direction: {
      type: String,
      enum: ['INCOMING', 'OUTGOING'],
      required: [true, 'Message direction is required'],
    },
    channel: {
      type: String,
      enum: ['WHATSAPP', 'SMS', 'EMAIL'],
      required: [true, 'Channel is required'],
    },
    subject: {
      type: String,
      trim: true,
    },
    body: {
      type: String,
      required: [true, 'Message body is required'],
    },
    action: {
      type: String,
      enum: ['ASK_INFO', 'CONFIRM_PLAN', 'REMIND_GENTLY', 'ESCALATE_HUMAN', null],
      default: null,
    },
    rawModelOutput: {
      type: String,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
MessageSchema.index({ borrowerId: 1, createdAt: -1 });
MessageSchema.index({ campaignId: 1 });
MessageSchema.index({ direction: 1 });

// Prevent model recompilation
const Message: Model<IMessage> =
  mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);

export default Message;
