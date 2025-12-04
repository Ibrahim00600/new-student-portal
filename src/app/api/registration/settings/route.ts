import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const response = {
    success: true,
    data: {
      minCredits: 12,
      maxCredits: 24,
      registrationStart: "2025-11-02T10:09:56.431Z",
      registrationEnd: "2026-03-02T10:09:56.432Z",
    }
  };
  
  return new Response(JSON.stringify(response), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=600',
    }
  });
}