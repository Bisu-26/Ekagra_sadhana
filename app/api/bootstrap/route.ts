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

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) {
      return unauthorizedResponse();
    }

    await connectToDatabase();

    const [userDoc, subjectDocs, taskDocs, plannerDocs, focusDocs] = await Promise.all([
      UserModel.findById(userId),
      SubjectModel.find({ userId }).sort({ createdAt: 1 }),
      TaskModel.find({ userId }).sort({ createdAt: -1 }),
      StudyPlanBlockModel.find({ userId }).sort({ createdAt: 1 }),
      FocusSessionModel.find({ userId }).sort({ timestamp: 1 }),
    ]);

    if (!userDoc) {
      return unauthorizedResponse('User session invalid');
    }

    return NextResponse.json({
      user: serializeUser(userDoc),
      settings: serializeUserSettings(userDoc),
      subjects: subjectDocs.map(serializeSubject),
      tasks: taskDocs.map(serializeTask),
      planner: plannerDocs.map(serializeStudyPlanBlock),
      focusHistory: focusDocs.map(serializeFocusSession),
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    const message = error instanceof Error ? error.message : 'Failed to load data';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
