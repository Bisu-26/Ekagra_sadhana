import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import {
  UserModel,
  SubjectModel,
  TaskModel,
  StudyPlanBlockModel,
  FocusSessionModel,
  serializeUserSettings,
  serializeSubject,
  serializeTask,
  serializeStudyPlanBlock,
  serializeFocusSession,
} from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const parsed = await req.json();
    await connectToDatabase();

    const userDoc = await UserModel.findById(userId);
    if (!userDoc) return unauthorizedResponse('User not found');

    if (parsed.settings && typeof parsed.settings === 'object') {
      if (parsed.settings.theme === 'dark' || parsed.settings.theme === 'light') {
        userDoc.settings.theme = parsed.settings.theme;
      }
      if (parsed.settings.defaultAttendanceTarget !== undefined) {
        userDoc.settings.defaultAttendanceTarget = Number(parsed.settings.defaultAttendanceTarget) || 75;
      }
      if (parsed.settings.timerFocusDuration !== undefined) {
        userDoc.settings.timerFocusDuration = Number(parsed.settings.timerFocusDuration) || 25;
      }
      if (parsed.settings.timerShortBreakDuration !== undefined) {
        userDoc.settings.timerShortBreakDuration = Number(parsed.settings.timerShortBreakDuration) || 5;
      }
      if (parsed.settings.timerLongBreakDuration !== undefined) {
        userDoc.settings.timerLongBreakDuration = Number(parsed.settings.timerLongBreakDuration) || 15;
      }
      if (typeof parsed.settings.soundEnabled === 'boolean') {
        userDoc.settings.soundEnabled = parsed.settings.soundEnabled;
      }
      if (parsed.settings.soundVolume !== undefined) {
        userDoc.settings.soundVolume = Number(parsed.settings.soundVolume);
      }
      await userDoc.save();
    }

    if (Array.isArray(parsed.subjects)) {
      await SubjectModel.deleteMany({ userId });
      if (parsed.subjects.length > 0) {
        await SubjectModel.insertMany(
          parsed.subjects.map((s: Record<string, unknown>) => ({
            userId,
            code: typeof s.code === 'string' ? s.code : '',
            name: typeof s.name === 'string' ? s.name : 'Subject',
            totalClasses: Number(s.totalClasses) || 0,
            attendedClasses: Number(s.attendedClasses) || 0,
            target: Number(s.target) || 75,
          }))
        );
      }
    }

    if (Array.isArray(parsed.tasks)) {
      await TaskModel.deleteMany({ userId });
      if (parsed.tasks.length > 0) {
        await TaskModel.insertMany(
          parsed.tasks.map((t: Record<string, unknown>) => ({
            userId,
            title: typeof t.title === 'string' ? t.title : 'Untitled Task',
            subject: typeof t.subject === 'string' ? t.subject : 'General',
            dueDate: typeof t.dueDate === 'string' ? t.dueDate : null,
            priority: ['High', 'Medium', 'Low'].includes(String(t.priority))
              ? t.priority
              : 'Medium',
            description: typeof t.description === 'string' ? t.description : '',
            completed: Boolean(t.completed),
            completedAt: typeof t.completedAt === 'string' ? t.completedAt : null,
          }))
        );
      }
    }

    if (Array.isArray(parsed.planner)) {
      await StudyPlanBlockModel.deleteMany({ userId });
      if (parsed.planner.length > 0) {
        await StudyPlanBlockModel.insertMany(
          parsed.planner.map((p: Record<string, unknown>) => ({
            userId,
            day: typeof p.day === 'string' ? p.day : 'Monday',
            startTime: typeof p.startTime === 'string' ? p.startTime : '10:00',
            endTime: typeof p.endTime === 'string' ? p.endTime : '11:00',
            subject: typeof p.subject === 'string' ? p.subject : 'General Study',
            topic: typeof p.topic === 'string' ? p.topic : 'Study Session',
            completed: Boolean(p.completed),
          }))
        );
      }
    }

    if (Array.isArray(parsed.focusHistory)) {
      await FocusSessionModel.deleteMany({ userId });
      if (parsed.focusHistory.length > 0) {
        await FocusSessionModel.insertMany(
          parsed.focusHistory.map((f: Record<string, unknown>) => ({
            userId,
            date: typeof f.date === 'string' ? f.date : new Date().toISOString().split('T')[0],
            timestamp: typeof f.timestamp === 'string' ? f.timestamp : new Date().toISOString(),
            durationMinutes: Number(f.durationMinutes) || 25,
            subject: typeof f.subject === 'string' ? f.subject : 'General Study',
            mode: ['focus', 'shortBreak', 'longBreak'].includes(String(f.mode))
              ? f.mode
              : 'focus',
          }))
        );
      }
    }

    const [subjectDocs, taskDocs, plannerDocs, focusDocs] = await Promise.all([
      SubjectModel.find({ userId }).sort({ createdAt: 1 }),
      TaskModel.find({ userId }).sort({ createdAt: -1 }),
      StudyPlanBlockModel.find({ userId }).sort({ createdAt: 1 }),
      FocusSessionModel.find({ userId }).sort({ timestamp: 1 }),
    ]);

    return NextResponse.json({
      settings: serializeUserSettings(userDoc),
      subjects: subjectDocs.map(serializeSubject),
      tasks: taskDocs.map(serializeTask),
      planner: plannerDocs.map(serializeStudyPlanBlock),
      focusHistory: focusDocs.map(serializeFocusSession),
    });
  } catch (error) {
    console.error('POST /api/data/import error:', error);
    return NextResponse.json({ error: 'Failed to import data' }, { status: 500 });
  }
}
