import mongoose, { Schema, Document, Model } from 'mongoose';
import { User, UserSettings } from '../types';

export interface IUserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  college: string;
  course: string;
  semester: string;
  targetAttendance: number;
  avatarInitial: string;
  avatarColor: string;
  settings: UserSettings;
  createdAt: Date;
  updatedAt: Date;
}

const UserSettingsSchema = new Schema<UserSettings>(
  {
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    defaultAttendanceTarget: { type: Number, default: 75, min: 50, max: 100 },
    timerFocusDuration: { type: Number, default: 25, min: 1, max: 180 },
    timerShortBreakDuration: { type: Number, default: 5, min: 1, max: 60 },
    timerLongBreakDuration: { type: Number, default: 15, min: 1, max: 90 },
    soundEnabled: { type: Boolean, default: true },
    soundVolume: { type: Number, default: 0.7, min: 0, max: 1 },
  },
  { _id: false }
);

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    college: { type: String, trim: true, default: 'University' },
    course: { type: String, trim: true, default: 'Undergraduate Degree' },
    semester: { type: String, trim: true, default: 'Current Semester' },
    targetAttendance: { type: Number, default: 75, min: 50, max: 100 },
    avatarInitial: { type: String, default: 'ST' },
    avatarColor: { type: String, default: '#6366f1' },
    settings: {
      type: UserSettingsSchema,
      default: () => ({
        theme: 'dark',
        defaultAttendanceTarget: 75,
        timerFocusDuration: 25,
        timerShortBreakDuration: 5,
        timerLongBreakDuration: 15,
        soundEnabled: true,
        soundVolume: 0.7,
      }),
    },
  },
  { timestamps: true }
);

export const UserModel: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument>) ||
  mongoose.model<IUserDocument>('User', UserSchema);

export function serializeUser(doc: IUserDocument): User {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    college: doc.college,
    course: doc.course,
    semester: doc.semester,
    targetAttendance: doc.targetAttendance,
    avatarInitial: doc.avatarInitial,
    avatarColor: doc.avatarColor,
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
  };
}

export function serializeUserSettings(doc: IUserDocument): UserSettings {
  return {
    theme: doc.settings?.theme || 'dark',
    defaultAttendanceTarget: doc.settings?.defaultAttendanceTarget ?? doc.targetAttendance ?? 75,
    timerFocusDuration: doc.settings?.timerFocusDuration ?? 25,
    timerShortBreakDuration: doc.settings?.timerShortBreakDuration ?? 5,
    timerLongBreakDuration: doc.settings?.timerLongBreakDuration ?? 15,
    soundEnabled: doc.settings?.soundEnabled ?? true,
    soundVolume: doc.settings?.soundVolume ?? 0.7,
  };
}
