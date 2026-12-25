import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import {
  UserModel,
  SubjectModel,
  TaskModel,
  serializeUser,
  serializeUserSettings,
} from '@/models';
import { attachAuthCookie, signAuthToken } from '@/lib/auth';
import { DEFAULT_DEMO_USER, DEFAULT_SETTINGS } from '@/lib/storage';
import { seedSampleDataForUser } from '@/lib/seed';

export async function POST() {
  try {
    await connectToDatabase();

    const demoEmail = DEFAULT_DEMO_USER.email.toLowerCase();
    let userDoc = await UserModel.findOne({ email: demoEmail });

    if (!userDoc) {
      const passwordHash = await bcrypt.hash(
        DEFAULT_DEMO_USER.password || 'password123',
        10
      );
      userDoc = await UserModel.create({
        name: DEFAULT_DEMO_USER.name,
        email: demoEmail,
        passwordHash,
        college: DEFAULT_DEMO_USER.college,
        course: DEFAULT_DEMO_USER.course,
        semester: DEFAULT_DEMO_USER.semester,
        targetAttendance: DEFAULT_DEMO_USER.targetAttendance,
        avatarInitial: DEFAULT_DEMO_USER.avatarInitial,
        avatarColor: DEFAULT_DEMO_USER.avatarColor,
        settings: DEFAULT_SETTINGS,
      });
      await seedSampleDataForUser(userDoc._id);
    } else {
      const [subjectCount, taskCount] = await Promise.all([
        SubjectModel.countDocuments({ userId: userDoc._id }),
        TaskModel.countDocuments({ userId: userDoc._id }),
      ]);
      if (subjectCount === 0 && taskCount === 0) {
        await seedSampleDataForUser(userDoc._id);
      }
    }

    const token = signAuthToken({
      userId: userDoc._id.toString(),
      email: userDoc.email,
    });

    const response = NextResponse.json({
      user: serializeUser(userDoc),
      settings: serializeUserSettings(userDoc),
      token,
    });

    attachAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error('Demo auth error:', error);
    const message = error instanceof Error ? error.message : 'Demo login failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
