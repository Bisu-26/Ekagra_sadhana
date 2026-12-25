import mongoose, { Schema, Document, Model } from 'mongoose';
import { StudyPlanBlock } from '../types';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface IStudyPlanBlockDocument extends Document {
  userId: mongoose.Types.ObjectId;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  subject: string;
  topic: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudyPlanBlockSchema = new Schema<IStudyPlanBlockDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    subject: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const StudyPlanBlockModel: Model<IStudyPlanBlockDocument> =
  (mongoose.models.StudyPlanBlock as Model<IStudyPlanBlockDocument>) ||
  mongoose.model<IStudyPlanBlockDocument>('StudyPlanBlock', StudyPlanBlockSchema);

export function serializeStudyPlanBlock(doc: IStudyPlanBlockDocument): StudyPlanBlock {
  return {
    id: doc._id.toString(),
    day: doc.day,
    startTime: doc.startTime,
    endTime: doc.endTime,
    subject: doc.subject,
    topic: doc.topic,
    completed: doc.completed,
  };
}
