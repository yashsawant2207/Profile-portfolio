import { NextResponse } from 'next/server';
import { getProjects } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { projects, source } = await getProjects();
  return NextResponse.json(
    { projects, source },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}
