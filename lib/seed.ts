import mongoose from 'mongoose';
import {
  SubjectModel,
  TaskModel,
  StudyPlanBlockModel,
  FocusSessionModel,
} from '../models';
import {
  SAMPLE_SUBJECTS,
  SAMPLE_PLANNER,
  generateSampleTasks,
  generateSampleFocusHistory,
} from './storage';

export async function seedSampleDataForUser(
  userId: string | mongoose.Types.ObjectId,
  options: { replaceExisting?: boolean } = {}
): Promise<void> {
  const objectUserId =
    typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;

  if (options.replaceExisting) {
    await Promise.all([
      SubjectModel.deleteMany({ userId: objectUserId }),
      TaskModel.deleteMany({ userId: objectUserId }),
      StudyPlanBlockModel.deleteMany({ userId: objectUserId }),
      FocusSessionModel.deleteMany({ userId: objectUserId }),
    ]);
  }

  const createdSubjects = await SubjectModel.insertMany(
    SAMPLE_SUBJECTS.map((s) => ({
      userId: objectUserId,
      code: s.code || '',
      name: s.name,
      totalClasses: s.totalClasses,
      attendedClasses: s.attendedClasses,
      target: s.target,
    }))
  );

  const subjectIdByName = new Map(
    createdSubjects.map((doc) => [doc.name, doc._id.toString()])
  );

  const sampleTasks = generateSampleTasks();
  await TaskModel.insertMany(
    sampleTasks.map((t) => ({
      userId: objectUserId,
      title: t.title,
      subject: t.subject,
      subjectId: subjectIdByName.get(t.subject),
      dueDate: t.dueDate,
      priority: t.priority,
      description: t.description || '',
      completed: t.completed,
      completedAt: t.completed ? new Date().toISOString() : null,
    }))
  );

  await StudyPlanBlockModel.insertMany(
    SAMPLE_PLANNER.map((p) => ({
      userId: objectUserId,
      day: p.day,
      startTime: p.startTime,
      endTime: p.endTime,
      subject: p.subject,
      topic: p.topic,
      completed: p.completed,
    }))
  );

  const sampleFocus = generateSampleFocusHistory();
  await FocusSessionModel.insertMany(
    sampleFocus.map((f) => ({
      userId: objectUserId,
      date: f.date,
      timestamp: f.timestamp,
      durationMinutes: f.durationMinutes,
      subject: f.subject,
      mode: f.mode,
    }))
  );
}
