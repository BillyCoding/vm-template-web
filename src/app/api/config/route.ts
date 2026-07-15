import { ConfigService } from '@/core/infra/config/config.service';
import { verifyAdminToken } from '@/core/infra/http/admin-auth';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const codeToStatus: Record<string, number> = {
  VMIX_HOME_MISSING: 500,
  CONFIG_NOT_FOUND: 404,
  CONFIG_FORBIDDEN: 403,
  CONFIG_IS_DIR: 400,
  CONFIG_READ_ERROR: 500,
  CONFIG_PARSE_ERROR: 400,
  CONFIG_WRITE_ERROR: 500,
};

export async function GET() {
  try {
    const res = ConfigService.load();
    if (!res.success) {
      const status = codeToStatus[res.error.code] ?? 500;
      return NextResponse.json(
        { success: false, error: res.error },
        { status, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.json(
      { success: true, data: res.data },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export async function PUT(request: Request) {
  if (!(await verifyAdminToken(request))) {
    return NextResponse.json(
      { success: false, error: { message: 'Acesso negado' } },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();

    // O método update deve receber o objeto completo com as variáveis
    const res = ConfigService.update(body);

    if (!res.success) {
      const status = codeToStatus[res.error.code] ?? 500;
      return NextResponse.json(
        { success: false, error: res.error },
        { status, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      { success: true, data: res.data },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'INVALID_JSON', message: 'Corpo da requisição inválido.' },
      },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
