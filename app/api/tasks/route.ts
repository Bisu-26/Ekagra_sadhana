import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { TaskModel, serializeTask } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();
    const docs = await TaskModel.find({ userId }).sort({ createdAt: -1 });
    return NextResponse.json({ tasks: docs.map(serializeTask) });
  } catch (error) {
    console.error('GET /api/tasks error:', error);
    return NextResponse.json({ error: 'Failed to load tasks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const body = await req.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      return NextResponse.json({ error: 'Task title is required.' }, { status: 400 });
    }

    await connectToDatabase();

    const doc = await TaskModel.create({
      userId,
      title,
      subject: typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim() : 'General',
      subjectId: typeof body.subjectId === 'string' ? body.subjectId : undefined,
      dueDate: body.dueDate ?? null,
      priority: ['High', 'Medium', 'Low'].includes(body.priority) ? body.priority : 'Medium',
      description: typeof body.description === 'string' ? body.description : '',
      completed: Boolean(body.completed),
      completedAt: body.completed ? new Date().toISOString() : null,
    });

    return NextResponse.json({ task: serializeTask(doc) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/tasks error:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();
    const onlyCompleted = req.nextUrl.searchParams.get('completed') === 'true';

    const filter = onlyCompleted ? { userId, completed: true } : { userId };
    const result = await TaskModel.deleteMany(filter);

    return NextResponse.json({ deletedCount: result.deletedCount || 0 });
  } catch (error) {
    console.error('DELETE /api/tasks error:', error);
    return NextResponse.json({ error: 'Failed to delete tasks' }, { status: 500 });
  }
}
