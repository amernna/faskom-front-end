import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { otp } = await request.json();
  if (otp === '123456') { 
    const response = NextResponse.json({ success: true });
    response.cookies.set('session_token', 'token-rahasia-dari-backend', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, 
      path: '/',
    });
    return response;
  } else {
    return NextResponse.json({ success: false, message: 'Kode OTP salah' }, { status: 401 });
  }
}