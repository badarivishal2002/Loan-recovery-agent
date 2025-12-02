import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// TypeScript Interface for Campaign
export interface ICampaign extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  channel: 'WHATSAPP' | 'SMS' | 'EMAIL' | 'MIXED';
  filters: {
    minDaysOverdue?: number;
    maxDaysOverdue?: number;
    minAmountDue?: number;
    maxAmountDue?: number;
    riskScore?: number[];
    status?: string[];
  };
  status: 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED';
  totalBorrowers?: number;
  messagesGenerated?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema
const CampaignSchema: Schema<ICampaign> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Campaign name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    channel: {
      type: String,
      enum: ['WHATSAPP', 'SMS', 'EMAIL', 'MIXED'],
      default: 'WHATSAPP',
    },
    filters: {
      minDaysOverdue: {
        type: Number,
        min: 0,
      },
      maxDaysOverdue: {
        type: Number,
        min: 0,
      },
      minAmountDue: {
        type: Number,
        min: 0,
      },
      maxAmountDue: {
        type: Number,
        min: 0,
      },
      riskScore: {
        type: [Number],
      },
      status: {
        type: [String],
      },
    },
    status: {
      type: String,
      enum: ['DRAFT', 'RUNNING', 'PAUSED', 'COMPLETED'],
      default: 'DRAFT',
    },
    totalBorrowers: {
      type: Number,
      default: 0,
    },
    messagesGenerated: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
CampaignSchema.index({ status: 1 });
CampaignSchema.index({ createdAt: -1 });

// Prevent model recompilation
const Campaign: Model<ICampaign> =
  mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema);

export default Campaign;
