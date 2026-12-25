import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import {
  SubjectModel,
  TaskModel,
  StudyPlanBlockModel,
  FocusSessionModel,
} from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function DELETE(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    await connectToDatabase();

    await Promise.all([
      SubjectModel.deleteMany({ userId }),
      TaskModel.deleteMany({ userId }),
      StudyPlanBlockModel.deleteMany({ userId }),
      FocusSessionModel.deleteMany({ userId }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/data/clear error:', error);
    return NextResponse.json({ error: 'Failed to wipe user data' }, { status: 500 });
  }
}
