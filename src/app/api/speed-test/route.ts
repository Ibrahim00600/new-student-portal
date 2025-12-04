import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  return new Response(JSON.stringify({
    message: 'Speed test successful',
    responseTime: Date.now() - startTime,
    timestamp: new Date().toISOString(),
    server: 'Lightning Fast ⚡'
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'X-Response-Time': `${Date.now() - startTime}ms`
    }
  });
}