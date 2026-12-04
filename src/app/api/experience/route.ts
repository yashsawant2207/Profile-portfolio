import { NextResponse } from 'next/server';
import { getExperiences } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { experiences, source } = await getExperiences();
  return NextResponse.json(
    { experiences, source },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}
