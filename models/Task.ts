import mongoose, { Schema, Document, Model } from 'mongoose';
import { Priority, Task } from '../types';

export interface ITaskDocument extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  subject: string;
  subjectId?: string;
  dueDate: string | null;
  priority: Priority;
  description: string;
  completed: boolean;
  completedAt: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITaskDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, trim: true, default: 'General' },
    subjectId: { type: String, default: undefined },
    dueDate: { type: String, default: null },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    description: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    completedAt: { type: String, default: null },
  },
  { timestamps: true }
);

export const TaskModel: Model<ITaskDocument> =
  (mongoose.models.Task as Model<ITaskDocument>) ||
  mongoose.model<ITaskDocument>('Task', TaskSchema);

export function serializeTask(doc: ITaskDocument): Task {
  return {
    id: doc._id.toString(),
    title: doc.title,
    subject: doc.subject,
    subjectId: doc.subjectId,
    dueDate: doc.dueDate ?? null,
    priority: doc.priority,
    description: doc.description || '',
    completed: doc.completed,
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? doc.updatedAt.toISOString() : undefined,
    completedAt: doc.completedAt ?? null,
  };
}
