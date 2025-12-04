import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const outstandingData = {
      totalOutstanding: 0,
      payments: [],
      lastPayment: {
        amount: 250000,
        date: '2024-09-15',
        type: 'Tuition Fee',
        reference: 'PAY/2024/001'
      },
      nextDueDate: null,
      paymentStatus: 'Paid'
    };
    
    return new Response(JSON.stringify({
      success: true,
      data: outstandingData
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load outstanding payments'
    }), { status: 500 });
  }
}