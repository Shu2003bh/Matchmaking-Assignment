import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (username === 'Matchmaker Admin' && password === 'Password') {
      return NextResponse.json({
        success: true,
        user: {
          username: 'Matchmaker Admin',
          role: 'Relationship Manager'
        },
        token: 'mock-jwt-token-matchmaker-12345'
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid credentials. Use: Matchmaker Admin / Password' },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'An error occurred during authentication.' },
      { status: 500 }
    );
  }
}
