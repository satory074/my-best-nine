import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { getLocalTeam, getSamplePlayersByIds } from '@/lib/sample-data';

export const runtime = 'edge';

// Check if database is configured
const USE_DATABASE = !!process.env.POSTGRES_URL;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const shareId = searchParams.get('id');

    if (!shareId) {
      return new ImageResponse(
        (
          <div
            style={{
              height: '100%',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#1e3a8a',
              color: 'white',
            }}
          >
            <div style={{ fontSize: 60, fontWeight: 'bold' }}>
              マイベストナイン
            </div>
            <div style={{ fontSize: 30, marginTop: 20 }}>
              あなただけのドリームチームを作ろう
            </div>
          </div>
        ),
        {
          width: 1200,
          height: 630,
        }
      );
    }

    interface TeamData {
      name: string | null;
      lineup: Record<string, { player_id: string; position: string }>;
    }

    let team: TeamData | null = null;
    let players: Map<string, { id: string; name: string }> = new Map();

    if (USE_DATABASE) {
      const { sql } = await import('@vercel/postgres');

      // Get team data
      const teamResult = await sql`
        SELECT * FROM teams WHERE share_id = ${shareId}
      `;

      if (teamResult.rows.length > 0) {
        team = teamResult.rows[0] as unknown as TeamData;
        const lineup = team.lineup;
        const playerIds = Object.values(lineup).map((e) => e.player_id).filter(Boolean);

        // Get players
        const playersResult = await sql.query(
          `SELECT * FROM players WHERE id = ANY($1)`,
          [playerIds]
        );
        players = new Map(playersResult.rows.map((p: { id: string; name: string }) => [p.id, p]));
      }
    } else {
      // Use local storage
      const data = getLocalTeam(shareId);
      if (data) {
        team = data.team;
        const lineup = data.team.lineup;
        const playerIds = Object.values(lineup).map((e) => e.player_id).filter(Boolean);
        const playerList = getSamplePlayersByIds(playerIds);
        players = new Map(playerList.map((p) => [p.id, p]));
      }
    }

    if (!team) {
      return new ImageResponse(
        (
          <div
            style={{
              height: '100%',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#1e3a8a',
              color: 'white',
              fontSize: 40,
            }}
          >
            チームが見つかりませんでした
          </div>
        ),
        {
          width: 1200,
          height: 630,
        }
      );
    }

    const lineup = team.lineup;

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#1e3a8a',
            padding: 40,
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginBottom: 30,
            }}
          >
            <div
              style={{
                color: 'white',
                fontSize: 48,
                fontWeight: 'bold',
              }}
            >
              {team.name || 'マイベストナイン'}
            </div>
          </div>

          {/* Lineup */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              flex: 1,
            }}
          >
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((order) => {
              const entry = lineup[order];
              const player = entry ? players.get(entry.player_id) : null;

              return (
                <div
                  key={order}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    padding: '12px 20px',
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: '#eab308',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#1e3a8a',
                      fontWeight: 'bold',
                      fontSize: 24,
                    }}
                  >
                    {order}
                  </div>
                  <div
                    style={{
                      color: 'white',
                      fontSize: 24,
                      flex: 1,
                    }}
                  >
                    {player ? player.name : '---'}
                  </div>
                  <div
                    style={{
                      color: '#93c5fd',
                      fontSize: 18,
                    }}
                  >
                    {entry?.position || ''}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginTop: 20,
            }}
          >
            <div style={{ color: '#93c5fd', fontSize: 20 }}>
              Created with マイベストナイン
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error('Error generating OG image:', error);
    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1e3a8a',
            color: 'white',
            fontSize: 40,
          }}
        >
          マイベストナイン
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  }
}
