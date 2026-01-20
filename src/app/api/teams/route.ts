import { NextRequest, NextResponse } from 'next/server';
import { saveLocalTeam } from '@/lib/sample-data';

// Check if database is configured
const USE_DATABASE = !!process.env.POSTGRES_URL;

// Generate unique share ID
function generateShareId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, lineup } = body;

    if (!lineup || typeof lineup !== 'object') {
      return NextResponse.json(
        { error: 'Invalid lineup data' },
        { status: 400 }
      );
    }

    // Validate lineup has 9 entries
    const entries = Object.keys(lineup);
    if (entries.length !== 9) {
      return NextResponse.json(
        { error: 'Lineup must have exactly 9 players' },
        { status: 400 }
      );
    }

    const shareId = generateShareId();

    if (USE_DATABASE) {
      const { sql } = await import('@vercel/postgres');

      // Generate unique share ID (with retry if collision)
      let finalShareId = shareId;
      let attempts = 0;
      const maxAttempts = 5;

      while (attempts < maxAttempts) {
        const existing = await sql`
          SELECT id FROM teams WHERE share_id = ${finalShareId}
        `;

        if (existing.rows.length === 0) break;
        finalShareId = generateShareId();
        attempts++;
      }

      if (attempts === maxAttempts) {
        return NextResponse.json(
          { error: 'Failed to generate unique ID' },
          { status: 500 }
        );
      }

      // Save team
      const result = await sql`
        INSERT INTO teams (share_id, name, lineup)
        VALUES (${finalShareId}, ${name || null}, ${JSON.stringify(lineup)})
        RETURNING id, share_id, name, lineup, created_at
      `;

      return NextResponse.json(result.rows[0]);
    } else {
      // Use local storage for development
      const team = saveLocalTeam({
        share_id: shareId,
        name: name || null,
        lineup,
      });

      return NextResponse.json(team);
    }
  } catch (error) {
    console.error('Error saving team:', error);
    return NextResponse.json(
      { error: 'Failed to save team' },
      { status: 500 }
    );
  }
}
