import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { SubjectModel, serializeSubject } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid subject ID.' }, { status: 400 });
    }

    const body = await req.json();
    await connectToDatabase();

    const existing = await SubjectModel.findOne({ _id: id, userId });
    if (!existing) {
      return NextResponse.json({ error: 'Subject not found.' }, { status: 404 });
    }

    if (body.action === 'present') {
      existing.totalClasses += 1;
      existing.attendedClasses += 1;
    } else if (body.action === 'absent') {
      existing.totalClasses += 1;
    } else if (body.action === 'undo') {
      existing.totalClasses = Math.max(0, existing.totalClasses - 1);
      existing.attendedClasses = Math.max(0, existing.attendedClasses - 1);
    } else {
      if (typeof body.name === 'string' && body.name.trim()) {
        existing.name = body.name.trim();
      }
      if (typeof body.code === 'string') {
        existing.code = body.code.trim().toUpperCase();
      }
      if (body.totalClasses !== undefined) {
        existing.totalClasses = Math.max(0, Number(body.totalClasses) || 0);
      }
      if (body.attendedClasses !== undefined) {
        existing.attendedClasses = Math.max(0, Number(body.attendedClasses) || 0);
      }
      if (body.target !== undefined) {
        existing.target = Math.min(100, Math.max(50, Number(body.target) || 75));
      }

      if (existing.attendedClasses > existing.totalClasses) {
        return NextResponse.json(
          { error: 'Attended classes cannot exceed total classes held.' },
          { status: 400 }
        );
      }
    }

    await existing.save();
    return NextResponse.json({ subject: serializeSubject(existing) });
  } catch (error) {
    console.error('PATCH /api/subjects/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update subject' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid subject ID.' }, { status: 400 });
    }

    await connectToDatabase();

    const deleted = await SubjectModel.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return NextResponse.json({ error: 'Subject not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error('DELETE /api/subjects/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete subject' }, { status: 500 });
  }
}
