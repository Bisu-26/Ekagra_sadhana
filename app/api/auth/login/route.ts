import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import { UserModel, serializeUser, serializeUserSettings } from '@/models';
import { attachAuthCookie, signAuthToken } from '@/lib/auth';
import { DEFAULT_DEMO_USER, DEFAULT_SETTINGS } from '@/lib/storage';
import { seedSampleDataForUser } from '@/lib/seed';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both email and password.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    let userDoc = await UserModel.findOne({ email }).select('+passwordHash');

    // Auto-provision demo student if signing in with default pre-filled demo credentials
    if (
      !userDoc &&
      email === DEFAULT_DEMO_USER.email.toLowerCase() &&
      password === (DEFAULT_DEMO_USER.password || 'password123')
    ) {
      const passwordHash = await bcrypt.hash(password, 10);
      userDoc = await UserModel.create({
        name: DEFAULT_DEMO_USER.name,
        email,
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
    }

    if (!userDoc) {
      return NextResponse.json(
        {
          error:
            'No student account found with this email. Please Sign Up or click "Explore as Demo Student".',
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, userDoc.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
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
    console.error('Login error:', error);
    const message = error instanceof Error ? error.message : 'Login failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
