import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { StudyPlanBlockModel, serializeStudyPlanBlock } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

const VALID_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();
    const docs = await StudyPlanBlockModel.find({ userId }).sort({ createdAt: 1 });
    return NextResponse.json({ planner: docs.map(serializeStudyPlanBlock) });
  } catch (error) {
    console.error('GET /api/planner error:', error);
    return NextResponse.json({ error: 'Failed to load planner' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const body = await req.json();
    const day = VALID_DAYS.includes(body.day) ? body.day : null;
    const startTime = typeof body.startTime === 'string' ? body.startTime : '';
    const endTime = typeof body.endTime === 'string' ? body.endTime : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : 'General Study';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';

    if (!day || !startTime || !endTime || !topic) {
      return NextResponse.json(
        { error: 'Day, start time, end time, and topic are required.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const doc = await StudyPlanBlockModel.create({
      userId,
      day,
      startTime,
      endTime,
      subject: subject || 'General Study',
      topic,
      completed: Boolean(body.completed),
    });

    return NextResponse.json({ block: serializeStudyPlanBlock(doc) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/planner error:', error);
    return NextResponse.json({ error: 'Failed to create study block' }, { status: 500 });
  }
}
