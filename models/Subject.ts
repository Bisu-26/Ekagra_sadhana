import mongoose, { Schema, Document, Model } from 'mongoose';
import { Subject } from '../types';

export interface ISubjectDocument extends Document {
  userId: mongoose.Types.ObjectId;
  code: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
  target: number;
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubjectDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    code: { type: String, trim: true, default: '' },
    name: { type: String, required: true, trim: true },
    totalClasses: { type: Number, default: 0, min: 0 },
    attendedClasses: { type: Number, default: 0, min: 0 },
    target: { type: Number, default: 75, min: 50, max: 100 },
  },
  { timestamps: true }
);

export const SubjectModel: Model<ISubjectDocument> =
  (mongoose.models.Subject as Model<ISubjectDocument>) ||
  mongoose.model<ISubjectDocument>('Subject', SubjectSchema);

export function serializeSubject(doc: ISubjectDocument): Subject {
  return {
    id: doc._id.toString(),
    code: doc.code || '',
    name: doc.name,
    totalClasses: doc.totalClasses,
    attendedClasses: doc.attendedClasses,
    target: doc.target,
  };
}
