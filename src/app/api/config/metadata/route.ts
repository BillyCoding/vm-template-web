import { ConfigService } from '@/core/infra/config/config.service';
import { verifyAdminToken } from '@/core/infra/http/admin-auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    if (!(await verifyAdminToken(request))) {
      return NextResponse.json(
        { success: false, error: { message: 'Acesso negado' } },
        { status: 401 },
      );
    }

    const res = ConfigService.loadMetadata();

    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 500 });
    }

    return NextResponse.json(res, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}
