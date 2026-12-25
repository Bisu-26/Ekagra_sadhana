import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import { UserModel, serializeUser, serializeUserSettings } from '@/models';
import { attachAuthCookie, signAuthToken } from '@/lib/auth';
import { DEFAULT_SETTINGS } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const college = typeof body.college === 'string' ? body.college.trim() : '';
    const course = typeof body.course === 'string' ? body.course.trim() : '';
    const semester = typeof body.semester === 'string' ? body.semester.trim() : '';
    const targetAttendance = Number(body.targetAttendance) || 75;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Full Name, Email, and Password are required.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please Sign In.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const initials =
      name
        .split(' ')
        .filter(Boolean)
        .map((part: string) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'ST';

    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9'];
    const avatarColor = colors[Math.floor(Math.random() * colors.length)];

    const boundedTarget = Math.min(100, Math.max(50, targetAttendance));

    const userDoc = await UserModel.create({
      name,
      email,
      passwordHash,
      college: college || 'University',
      course: course || 'Undergraduate Degree',
      semester: semester || 'Current Semester',
      targetAttendance: boundedTarget,
      avatarInitial: initials,
      avatarColor,
      settings: {
        ...DEFAULT_SETTINGS,
        defaultAttendanceTarget: boundedTarget,
      },
    });

    const token = signAuthToken({
      userId: userDoc._id.toString(),
      email: userDoc.email,
    });

    const response = NextResponse.json(
      {
        user: serializeUser(userDoc),
        settings: serializeUserSettings(userDoc),
        token,
      },
      { status: 201 }
    );

    attachAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error('Register error:', error);
    const message = error instanceof Error ? error.message : 'Registration failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
