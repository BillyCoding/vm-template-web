import { NextResponse } from 'next/server';
import packageJson from '../../../../package.json';

export async function GET() {
  try {
    return NextResponse.json(
      {
        build: {
          version: packageJson.version,
          artifact: packageJson.name,
          name: packageJson.name,
          project: {
            organization: {
              name: 'Visual Mix',
              url: 'https://visualmix.com.br/',
            },
            description: 'VM Template web',
          },
          group: 'br.com.visualmix.template',
          time: '',
        },
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      { status: 500, message: 'Não foi possível recuperar as informações.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
