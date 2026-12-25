import mongoose, { Schema, Document, Model } from 'mongoose';
import { FocusSession } from '../types';

export interface IFocusSessionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  date: string;
  timestamp: string;
  durationMinutes: number;
  subject: string;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  createdAt: Date;
  updatedAt: Date;
}

const FocusSessionSchema = new Schema<IFocusSessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, index: true },
    timestamp: { type: String, required: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    subject: { type: String, default: 'General Study', trim: true },
    mode: {
      type: String,
      enum: ['focus', 'shortBreak', 'longBreak'],
      default: 'focus',
    },
  },
  { timestamps: true }
);

export const FocusSessionModel: Model<IFocusSessionDocument> =
  (mongoose.models.FocusSession as Model<IFocusSessionDocument>) ||
  mongoose.model<IFocusSessionDocument>('FocusSession', FocusSessionSchema);

export function serializeFocusSession(doc: IFocusSessionDocument): FocusSession {
  return {
    id: doc._id.toString(),
    date: doc.date,
    timestamp: doc.timestamp,
    durationMinutes: doc.durationMinutes,
    subject: doc.subject,
    mode: doc.mode,
  };
}
