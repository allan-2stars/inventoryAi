import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { aiSearch } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { query: searchQuery } = await request.json();
    if (!searchQuery?.trim()) {
      return NextResponse.json({ success: false, error: 'Query is required' }, { status: 400 });
    }

    const result = await aiSearch(searchQuery.trim());

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('AI search error:', error);
    return NextResponse.json({ success: false, error: 'AI search failed' }, { status: 500 });
  }
}
