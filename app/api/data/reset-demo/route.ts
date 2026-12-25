import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import {
  UserModel,
  SubjectModel,
  TaskModel,
  StudyPlanBlockModel,
  FocusSessionModel,
  serializeUser,
  serializeUserSettings,
  serializeSubject,
  serializeTask,
  serializeStudyPlanBlock,
  serializeFocusSession,
} from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';
import { seedSampleDataForUser } from '@/lib/seed';
import { DEFAULT_SETTINGS } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();

    const userDoc = await UserModel.findByIdAndUpdate(
      userId,
      { $set: { settings: DEFAULT_SETTINGS } },
      { new: true }
    );
    if (!userDoc) return unauthorizedResponse('User not found');

    await seedSampleDataForUser(userDoc._id, { replaceExisting: true });

    const [subjectDocs, taskDocs, plannerDocs, focusDocs] = await Promise.all([
      SubjectModel.find({ userId }).sort({ createdAt: 1 }),
      TaskModel.find({ userId }).sort({ createdAt: -1 }),
      StudyPlanBlockModel.find({ userId }).sort({ createdAt: 1 }),
      FocusSessionModel.find({ userId }).sort({ timestamp: 1 }),
    ]);

    return NextResponse.json({
      user: serializeUser(userDoc),
      settings: serializeUserSettings(userDoc),
      subjects: subjectDocs.map(serializeSubject),
      tasks: taskDocs.map(serializeTask),
      planner: plannerDocs.map(serializeStudyPlanBlock),
      focusHistory: focusDocs.map(serializeFocusSession),
    });
  } catch (error) {
    console.error('POST /api/data/reset-demo error:', error);
    return NextResponse.json({ error: 'Failed to reset sample data' }, { status: 500 });
  }
}
