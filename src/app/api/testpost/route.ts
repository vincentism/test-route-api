import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // 获取并打印请求体
    const body = await request.json();
    console.log('Request Body:', body);

    // 获取并打印所有 headers
    const headers: Record<string, string> = {};
    request.headers.forEach((value, key) => {
      headers[key] = value;
    });
    console.log('Request Headers:', headers);

    return NextResponse.json({
      success: true,
      receivedBody: body,
      receivedHeaders: headers,
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 400 }
    );
  }
}