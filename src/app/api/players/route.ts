import { NextRequest, NextResponse } from 'next/server';
import { getSamplePlayers } from '@/lib/sample-data';

// Check if database is configured
const USE_DATABASE = !!process.env.POSTGRES_URL;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const position = searchParams.get('position') || '';
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    if (USE_DATABASE) {
      // Use database
      const { sql } = await import('@vercel/postgres');

      let query = `SELECT * FROM players WHERE 1=1`;
      const params: (string | number)[] = [];
      let paramIndex = 1;

      if (search) {
        query += ` AND (name ILIKE $${paramIndex} OR name_kana ILIKE $${paramIndex})`;
        params.push(`%${search}%`);
        paramIndex++;
      }

      if (position) {
        query += ` AND position = $${paramIndex}`;
        params.push(position);
        paramIndex++;
      }

      query += ` ORDER BY name LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const result = await sql.query(query, params);

      return NextResponse.json({
        players: result.rows,
        total: result.rowCount,
      });
    } else {
      // Use sample data for local development
      const players = getSamplePlayers({
        search: search || undefined,
        position: position || undefined,
        limit,
        offset,
      });

      return NextResponse.json({
        players,
        total: players.length,
      });
    }
  } catch (error) {
    console.error('Error fetching players:', error);

    // Fallback to sample data on error
    const players = getSamplePlayers();
    return NextResponse.json({
      players,
      total: players.length,
    });
  }
}
