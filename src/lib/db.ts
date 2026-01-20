import { sql } from '@vercel/postgres';
import { Player, Team, Lineup } from './types';

// Get all players with optional search/filter
export async function getPlayers(options?: {
  search?: string;
  position?: string;
  limit?: number;
  offset?: number;
}): Promise<Player[]> {
  const { search, position, limit = 100, offset = 0 } = options || {};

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
  return result.rows as Player[];
}

// Get a single player by ID
export async function getPlayer(id: string): Promise<Player | null> {
  const result = await sql`SELECT * FROM players WHERE id = ${id}`;
  return result.rows[0] as Player || null;
}

// Get multiple players by IDs
export async function getPlayersByIds(ids: string[]): Promise<Player[]> {
  if (ids.length === 0) return [];

  const result = await sql.query(
    `SELECT * FROM players WHERE id = ANY($1)`,
    [ids]
  );
  return result.rows as Player[];
}

// Save a team
export async function saveTeam(team: {
  share_id: string;
  name?: string;
  lineup: Lineup;
}): Promise<Team> {
  const result = await sql`
    INSERT INTO teams (share_id, name, lineup)
    VALUES (${team.share_id}, ${team.name || null}, ${JSON.stringify(team.lineup)})
    RETURNING *
  `;
  return result.rows[0] as Team;
}

// Get a team by share ID
export async function getTeamByShareId(shareId: string): Promise<Team | null> {
  const result = await sql`SELECT * FROM teams WHERE share_id = ${shareId}`;
  return result.rows[0] as Team || null;
}

// Get team with populated player data
export async function getTeamWithPlayers(shareId: string): Promise<{
  team: Team;
  players: Map<string, Player>;
} | null> {
  const team = await getTeamByShareId(shareId);
  if (!team) return null;

  // Extract player IDs from lineup
  const playerIds = Object.values(team.lineup)
    .map(entry => entry.player_id)
    .filter(Boolean);

  const players = await getPlayersByIds(playerIds);
  const playerMap = new Map(players.map(p => [p.id, p]));

  return { team, players: playerMap };
}

// Generate unique share ID
export function generateShareId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
