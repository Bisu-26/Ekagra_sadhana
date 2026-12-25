import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { TaskModel, serializeTask } from '@/models';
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
      return NextResponse.json({ error: 'Invalid task ID.' }, { status: 400 });
    }

    const body = await req.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.title === 'string') updates.title = body.title.trim();
    if (typeof body.subject === 'string') updates.subject = body.subject.trim() || 'General';
    if (typeof body.subjectId === 'string') updates.subjectId = body.subjectId;
    if (body.dueDate !== undefined) updates.dueDate = body.dueDate;
    if (['High', 'Medium', 'Low'].includes(body.priority)) updates.priority = body.priority;
    if (typeof body.description === 'string') updates.description = body.description;
    if (typeof body.completed === 'boolean') {
      updates.completed = body.completed;
      updates.completedAt = body.completed ? new Date().toISOString() : null;
    }

    await connectToDatabase();

    const updated = await TaskModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
    }

    return NextResponse.json({ task: serializeTask(updated) });
  } catch (error) {
    console.error('PATCH /api/tasks/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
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
      return NextResponse.json({ error: 'Invalid task ID.' }, { status: 400 });
    }

    await connectToDatabase();

    const deleted = await TaskModel.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error('DELETE /api/tasks/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
