import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { UserModel, serializeUser, serializeUserSettings } from '@/models';
import { getAuthUserId, unauthorizedResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) {
      return unauthorizedResponse();
    }

    await connectToDatabase();
    const userDoc = await UserModel.findById(userId);
    if (!userDoc) {
      return unauthorizedResponse('User not found');
    }

    return NextResponse.json({
      user: serializeUser(userDoc),
      settings: serializeUserSettings(userDoc),
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}
