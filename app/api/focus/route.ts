import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { FocusSessionModel, serializeFocusSession } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();
    const docs = await FocusSessionModel.find({ userId }).sort({ timestamp: 1 });
    return NextResponse.json({ focusHistory: docs.map(serializeFocusSession) });
  } catch (error) {
    console.error('GET /api/focus error:', error);
    return NextResponse.json({ error: 'Failed to load focus history' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const body = await req.json();
    const now = new Date();
    const date =
      typeof body.date === 'string' && body.date
        ? body.date
        : now.toISOString().split('T')[0];
    const timestamp =
      typeof body.timestamp === 'string' && body.timestamp
        ? body.timestamp
        : now.toISOString();
    const durationMinutes = Math.max(1, Number(body.durationMinutes) || 25);
    const subject =
      typeof body.subject === 'string' && body.subject.trim()
        ? body.subject.trim()
        : 'General Study';
    const mode = ['focus', 'shortBreak', 'longBreak'].includes(body.mode)
      ? body.mode
      : 'focus';

    await connectToDatabase();

    const doc = await FocusSessionModel.create({
      userId,
      date,
      timestamp,
      durationMinutes,
      subject,
      mode,
    });

    return NextResponse.json({ session: serializeFocusSession(doc) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/focus error:', error);
    return NextResponse.json({ error: 'Failed to save focus session' }, { status: 500 });
  }
}
