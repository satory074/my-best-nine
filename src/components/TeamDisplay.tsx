'use client';

import { Player, Position, POSITIONS, Lineup } from '@/lib/types';

interface TeamDisplayProps {
  teamName?: string | null;
  lineup: Lineup;
  players: Map<string, Player>;
}

export default function TeamDisplay({ teamName, lineup, players }: TeamDisplayProps) {
  const orders = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div id="team-display" className="bg-gradient-to-br from-blue-900 to-blue-950 rounded-2xl p-6 text-white">
      {/* Team Name */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">
          {teamName || 'マイベストナイン'}
        </h2>
        <p className="text-blue-300 text-sm mt-1">Dream Team</p>
      </div>

      {/* Lineup */}
      <div className="space-y-2">
        {orders.map((order) => {
          const entry = lineup[order];
          if (!entry) return null;

          const player = players.get(entry.player_id);
          if (!player) return null;

          const posInfo = POSITIONS.find(p => p.key === entry.position);
          const isPitcher = entry.position === 'P';

          return (
            <div
              key={order}
              className="flex items-center gap-3 bg-white/10 rounded-xl p-3"
            >
              {/* Order */}
              <div className="w-8 h-8 bg-yellow-500 text-blue-900 rounded-full flex items-center justify-center font-bold shrink-0">
                {order}
              </div>

              {/* Position */}
              <div className="w-12 text-center shrink-0">
                <span className="text-xs px-2 py-1 bg-white/20 rounded">
                  {posInfo?.labelJa || entry.position}
                </span>
              </div>

              {/* Player Info */}
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate">{player.name}</div>
                <div className="text-xs text-blue-300 truncate">
                  {player.team || '---'}
                  {player.career_start && ` (${player.career_start}${player.career_end ? `-${player.career_end}` : '〜'})`}
                </div>
              </div>

              {/* Stats */}
              <div className="text-right text-sm shrink-0">
                {isPitcher ? (
                  <>
                    {player.era !== null && (
                      <div className="text-green-400">
                        ERA {player.era.toFixed(2)}
                      </div>
                    )}
                    {player.wins !== null && (
                      <div className="text-xs text-blue-300">{player.wins}勝</div>
                    )}
                  </>
                ) : (
                  <>
                    {player.batting_avg !== null && (
                      <div className="text-yellow-400">
                        .{Math.round(player.batting_avg * 1000).toString().padStart(3, '0')}
                      </div>
                    )}
                    {player.home_runs !== null && (
                      <div className="text-xs text-blue-300">{player.home_runs}HR</div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="text-center mt-6 pt-4 border-t border-white/20">
        <p className="text-xs text-blue-400">
          Created with マイベストナイン
        </p>
      </div>
    </div>
  );
}
