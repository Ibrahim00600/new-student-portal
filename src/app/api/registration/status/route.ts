import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  return new Response(JSON.stringify({
    success: true,
    data: {
      isRegistrationOpen: true,
      isNewStudent: true,
      hasRegistered: false,
      registrationPeriodEnd: "2026-03-02T10:10:20.540Z"
    }
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300'
    }
  });
}