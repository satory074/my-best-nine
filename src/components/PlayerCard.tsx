'use client';

import { Player } from '@/lib/types';

interface PlayerCardProps {
  player: Player;
  onClick?: () => void;
  selected?: boolean;
  compact?: boolean;
}

export default function PlayerCard({ player, onClick, selected, compact }: PlayerCardProps) {
  const isPitcher = player.position === 'P' || player.position === '投手';

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`
          p-2 rounded-lg cursor-pointer transition-all
          ${selected
            ? 'bg-blue-100 border-2 border-blue-500'
            : 'bg-white border border-gray-200 hover:border-blue-300 hover:shadow-sm'
          }
        `}
      >
        <div className="font-medium text-sm truncate">{player.name}</div>
        <div className="text-xs text-gray-500">{player.team || '---'}</div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`
        p-4 rounded-xl cursor-pointer transition-all
        ${selected
          ? 'bg-blue-50 border-2 border-blue-500 shadow-md'
          : 'bg-white border border-gray-200 hover:border-blue-300 hover:shadow-lg'
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* Player Avatar */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
          {player.name.charAt(0)}
        </div>

        <div className="flex-1 min-w-0">
          {/* Name and Team */}
          <div className="font-bold text-lg truncate">{player.name}</div>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <span>{player.team || '---'}</span>
            {player.career_start && (
              <span className="text-xs">
                ({player.career_start}
                {player.career_end ? `-${player.career_end}` : '〜'})
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {isPitcher ? (
              <>
                {player.era !== null && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded">
                    防御率 {player.era.toFixed(2)}
                  </span>
                )}
                {player.wins !== null && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    {player.wins}勝
                  </span>
                )}
              </>
            ) : (
              <>
                {player.batting_avg !== null && (
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded">
                    打率 .{Math.round(player.batting_avg * 1000).toString().padStart(3, '0')}
                  </span>
                )}
                {player.home_runs !== null && (
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded">
                    {player.home_runs}本
                  </span>
                )}
                {player.rbi !== null && (
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                    {player.rbi}打点
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
