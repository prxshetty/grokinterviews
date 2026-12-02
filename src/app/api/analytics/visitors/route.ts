import { NextResponse } from 'next/server';

// "Visitors today" for the topbar badge, read from the web analytics Vercel
// already collects via @vercel/analytics. No extra datastore or client tracking.
export const dynamic = 'force-dynamic';

const ANALYTICS_ENDPOINT =
  'https://api.vercel.com/v1/query/web-analytics/visits/aggregate';
const CACHE_SECONDS = 300;

interface VisitorResponse {
  visitors: number | null;
  available: boolean;
}

function unavailable(): NextResponse<VisitorResponse> {
  return NextResponse.json(
    { visitors: null, available: false },
    {
      headers: {
        'Cache-Control': `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=600`,
      },
    }
  );
}

export async function GET(): Promise<NextResponse<VisitorResponse>> {
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;

  // Locally, show a representative number so the badge can be designed/tested.
  if (!token || !projectId) {
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.json(
        { visitors: 2847, available: true },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }
    // The badge simply stays hidden when analytics aren't configured in production.
    return unavailable();
  }

  const until = new Date();
  const since = new Date(
    Date.UTC(until.getUTCFullYear(), until.getUTCMonth(), 1)
  );

  const params = new URLSearchParams({
    projectId,
    since: since.toISOString(),
    until: until.toISOString(),
    limit: '1',
  });
  const teamId = process.env.VERCEL_TEAM_ID;
  if (teamId) params.set('teamId', teamId);

  try {
    const response = await fetch(`${ANALYTICS_ENDPOINT}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      next: { revalidate: CACHE_SECONDS },
    });

    if (!response.ok) {
      console.error(`Vercel analytics request failed: ${response.status}`);
      return unavailable();
    }

    const payload = (await response.json()) as {
      data?: Array<{ visitors?: number }>;
    };
    const visitors = (payload.data ?? []).reduce(
      (total, row) => total + (row.visitors ?? 0),
      0
    );

    return NextResponse.json(
      { visitors, available: true },
      {
        headers: {
          'Cache-Control': `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=600`,
        },
      }
    );
  } catch (error) {
    console.error('Vercel analytics request error:', error);
    return unavailable();
  }
}
