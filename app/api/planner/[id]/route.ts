import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { StudyPlanBlockModel, serializeStudyPlanBlock } from '@/models';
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
      return NextResponse.json({ error: 'Invalid planner block ID.' }, { status: 400 });
    }

    const body = await req.json();
    const updates: Record<string, unknown> = {};
    if (typeof body.completed === 'boolean') updates.completed = body.completed;
    if (typeof body.topic === 'string') updates.topic = body.topic.trim();
    if (typeof body.subject === 'string') updates.subject = body.subject.trim();
    if (typeof body.startTime === 'string') updates.startTime = body.startTime;
    if (typeof body.endTime === 'string') updates.endTime = body.endTime;

    await connectToDatabase();

    const updated = await StudyPlanBlockModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Study block not found.' }, { status: 404 });
    }

    return NextResponse.json({ block: serializeStudyPlanBlock(updated) });
  } catch (error) {
    console.error('PATCH /api/planner/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update study block' }, { status: 500 });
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
      return NextResponse.json({ error: 'Invalid planner block ID.' }, { status: 400 });
    }

    await connectToDatabase();

    const deleted = await StudyPlanBlockModel.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return NextResponse.json({ error: 'Study block not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error('DELETE /api/planner/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete study block' }, { status: 500 });
  }
}
