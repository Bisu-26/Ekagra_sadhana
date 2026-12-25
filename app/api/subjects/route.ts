import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { SubjectModel, serializeSubject } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();
    const docs = await SubjectModel.find({ userId }).sort({ createdAt: 1 });
    return NextResponse.json({ subjects: docs.map(serializeSubject) });
  } catch (error) {
    console.error('GET /api/subjects error:', error);
    return NextResponse.json({ error: 'Failed to load subjects' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return NextResponse.json({ error: 'Subject name is required.' }, { status: 400 });
    }

    const totalClasses = Math.max(0, Number(body.totalClasses) || 0);
    const attendedClasses = Math.max(0, Number(body.attendedClasses) || 0);
    if (attendedClasses > totalClasses) {
      return NextResponse.json(
        { error: 'Attended classes cannot exceed total classes held.' },
        { status: 400 }
      );
    }

    const target = Math.min(100, Math.max(50, Number(body.target) || 75));

    await connectToDatabase();

    const doc = await SubjectModel.create({
      userId,
      name,
      code: typeof body.code === 'string' ? body.code.trim().toUpperCase() : '',
      totalClasses,
      attendedClasses,
      target,
    });

    return NextResponse.json({ subject: serializeSubject(doc) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/subjects error:', error);
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 });
  }
}
