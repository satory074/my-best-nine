import { NextRequest, NextResponse } from 'next/server';
import { getLocalTeam, getSamplePlayersByIds } from '@/lib/sample-data';

// Check if database is configured
const USE_DATABASE = !!process.env.POSTGRES_URL;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shareId: string }> }
) {
  try {
    const { shareId } = await params;

    if (USE_DATABASE) {
      const { sql } = await import('@vercel/postgres');

      // Get team
      const teamResult = await sql`
        SELECT * FROM teams WHERE share_id = ${shareId}
      `;

      if (teamResult.rows.length === 0) {
        return NextResponse.json(
          { error: 'Team not found' },
          { status: 404 }
        );
      }

      const team = teamResult.rows[0];
      const lineup = team.lineup as Record<string, { player_id: string; position: string }>;

      // Get player IDs from lineup
      const playerIds = Object.values(lineup)
        .map((entry) => entry.player_id)
        .filter(Boolean);

      // Get players
      let players: unknown[] = [];
      if (playerIds.length > 0) {
        const playersResult = await sql.query(
          `SELECT * FROM players WHERE id = ANY($1)`,
          [playerIds]
        );
        players = playersResult.rows;
      }

      return NextResponse.json({
        team,
        players,
      });
    } else {
      // Use local storage for development
      const data = getLocalTeam(shareId);

      if (!data) {
        return NextResponse.json(
          { error: 'Team not found' },
          { status: 404 }
        );
      }

      const lineup = data.team.lineup;
      const playerIds = Object.values(lineup)
        .map((entry) => entry.player_id)
        .filter(Boolean);

      const players = getSamplePlayersByIds(playerIds);

      return NextResponse.json({
        team: data.team,
        players,
      });
    }
  } catch (error) {
    console.error('Error fetching team:', error);
    return NextResponse.json(
      { error: 'Failed to fetch team' },
      { status: 500 }
    );
  }
}
