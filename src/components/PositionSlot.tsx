'use client';

import { Player, Position, POSITIONS } from '@/lib/types';

interface PositionSlotProps {
  order: number;
  position: Position | null;
  player: Player | null;
  onClick: () => void;
  onClear: () => void;
}

export default function PositionSlot({
  order,
  position,
  player,
  onClick,
  onClear,
}: PositionSlotProps) {
  const positionInfo = position ? POSITIONS.find(p => p.key === position) : null;

  return (
    <div
      className={`
        relative p-4 rounded-xl border-2 transition-all cursor-pointer
        ${player
          ? 'bg-white border-blue-300 hover:border-blue-400'
          : 'bg-gray-50 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50'
        }
      `}
      onClick={onClick}
    >
      {/* Order badge */}
      <div className="absolute -top-3 -left-3 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-md">
        {order}
      </div>

      {/* Position badge */}
      {position && (
        <div className="absolute -top-2 right-2 px-2 py-0.5 bg-gray-800 text-white text-xs rounded">
          {positionInfo?.labelJa || position}
        </div>
      )}

      {player ? (
        <div className="pt-2">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold shrink-0">
              {player.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold truncate">{player.name}</div>
              <div className="text-xs text-gray-500 truncate">{player.team || '---'}</div>
            </div>
          </div>

          {/* Clear button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="absolute top-1 right-1 p-1 text-gray-400 hover:text-red-500 transition-colors"
            title="削除"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="py-4 text-center text-gray-400">
          <svg className="w-8 h-8 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span className="text-sm">選手を選択</span>
        </div>
      )}
    </div>
  );
}
