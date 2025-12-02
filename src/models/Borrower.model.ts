import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// TypeScript Interface for Borrower
export interface IBorrower extends Document {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  email: string;
  preferredChannel: 'WHATSAPP' | 'SMS' | 'EMAIL';
  language: string;
  amountDue: number;
  daysOverdue: number;
  lastPaymentDate?: Date;
  riskScore: number; // 1-5 scale
  status: 'NEW' | 'CONTACTED' | 'PTP' | 'DISPUTE' | 'UNRESPONSIVE';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema
const BorrowerSchema: Schema<IBorrower> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Borrower name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    preferredChannel: {
      type: String,
      enum: ['WHATSAPP', 'SMS', 'EMAIL'],
      default: 'WHATSAPP',
    },
    language: {
      type: String,
      default: 'en',
    },
    amountDue: {
      type: Number,
      required: [true, 'Amount due is required'],
      min: 0,
    },
    daysOverdue: {
      type: Number,
      required: [true, 'Days overdue is required'],
      min: 0,
    },
    lastPaymentDate: {
      type: Date,
    },
    riskScore: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    status: {
      type: String,
      enum: ['NEW', 'CONTACTED', 'PTP', 'DISPUTE', 'UNRESPONSIVE'],
      default: 'NEW',
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
BorrowerSchema.index({ phone: 1 });
BorrowerSchema.index({ status: 1 });
BorrowerSchema.index({ daysOverdue: 1 });

// Prevent model recompilation in development
const Borrower: Model<IBorrower> =
  mongoose.models.Borrower || mongoose.model<IBorrower>('Borrower', BorrowerSchema);

export default Borrower;
