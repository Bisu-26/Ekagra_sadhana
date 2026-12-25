import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({
      ok: true,
      readyState: mongoose.connection.readyState,
      database: mongoose.connection.name,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Database connection failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
