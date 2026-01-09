import { NextRequest, NextResponse } from 'next/server';

/**
 * 健康检查端点
 * GET /api/health
 * 
 * 用于 Docker 健康检查和监控
 */
export async function GET(request: NextRequest) {
  try {
    const url = new URL('/api/sitemap/home', request.url);

    console.log('url111', url);
    return NextResponse.redirect(url);
    return NextResponse.json(
      {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

