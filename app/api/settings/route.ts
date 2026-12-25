import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { UserModel, serializeUser, serializeUserSettings } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function PATCH(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return unauthorizedResponse();

    const body = await req.json();
    await connectToDatabase();

    const userDoc = await UserModel.findById(userId);
    if (!userDoc) return unauthorizedResponse('User not found');

    if (body.theme === 'dark' || body.theme === 'light') {
      userDoc.settings.theme = body.theme;
    }
    if (body.defaultAttendanceTarget !== undefined) {
      const target = Math.min(100, Math.max(50, Number(body.defaultAttendanceTarget) || 75));
      userDoc.settings.defaultAttendanceTarget = target;
      userDoc.targetAttendance = target;
    }
    if (body.timerFocusDuration !== undefined) {
      userDoc.settings.timerFocusDuration = Math.min(180, Math.max(1, Number(body.timerFocusDuration) || 25));
    }
    if (body.timerShortBreakDuration !== undefined) {
      userDoc.settings.timerShortBreakDuration = Math.min(60, Math.max(1, Number(body.timerShortBreakDuration) || 5));
    }
    if (body.timerLongBreakDuration !== undefined) {
      userDoc.settings.timerLongBreakDuration = Math.min(90, Math.max(1, Number(body.timerLongBreakDuration) || 15));
    }
    if (typeof body.soundEnabled === 'boolean') {
      userDoc.settings.soundEnabled = body.soundEnabled;
    }
    if (body.soundVolume !== undefined) {
      userDoc.settings.soundVolume = Math.min(1, Math.max(0, Number(body.soundVolume)));
    }

    await userDoc.save();

    return NextResponse.json({
      user: serializeUser(userDoc),
      settings: serializeUserSettings(userDoc),
    });
  } catch (error) {
    console.error('PATCH /api/settings error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
