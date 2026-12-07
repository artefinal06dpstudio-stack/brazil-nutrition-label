/**
 * GET /api/usda?action=search&query=...
 * GET /api/usda?action=details&fdcId=...
 *
 * Server-side proxy for USDA FoodData Central API.
 * API key never exposed to client.
 */

import { NextRequest, NextResponse } from 'next/server';

const USDA_API_BASE = 'https://api.nal.usda.gov/fdc/v1';
const API_KEY = process.env.USDA_API_KEY;

export async function GET(req: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: 'USDA API is not configured. Add USDA_API_KEY to .env.local' },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  if (action === 'search') {
    const query = searchParams.get('query');
    if (!query?.trim()) {
      return NextResponse.json({ error: 'query is required' }, { status: 400 });
    }

    const res = await fetch(
      `${USDA_API_BASE}/foods/search?api_key=${API_KEY}&query=${encodeURIComponent(query)}&pageSize=25&dataType=Foundation,SR Legacy`
    );
    if (!res.ok) return NextResponse.json({ error: `USDA API error: ${res.status}` }, { status: 502 });
    const data = await res.json();
    return NextResponse.json({ foods: data.foods ?? [] });
  }

  if (action === 'details') {
    const fdcId = searchParams.get('fdcId');
    if (!fdcId) return NextResponse.json({ error: 'fdcId is required' }, { status: 400 });

    const NUTRIENT_IDS = '208,204,606,605,601,307,205,291,269,203,328,301,303,306';
    const res = await fetch(
      `${USDA_API_BASE}/food/${fdcId}?api_key=${API_KEY}&nutrients=${NUTRIENT_IDS}`
    );
    if (!res.ok) return NextResponse.json({ error: `USDA API error: ${res.status}` }, { status: 502 });
    const data = await res.json();
    return NextResponse.json(data);
  }

  return NextResponse.json({ error: 'Invalid action. Use search or details.' }, { status: 400 });
}