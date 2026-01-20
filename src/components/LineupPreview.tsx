'use client';

import { Player, Position, POSITIONS, Lineup } from '@/lib/types';

interface LineupPreviewProps {
  lineup: {
    [order: string]: {
      player: Player | null;
      position: Position | null;
    };
  };
}

export default function LineupPreview({ lineup }: LineupPreviewProps) {
  const orders = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const filledCount = orders.filter(o => lineup[o]?.player).length;

  return (
    <div className="bg-white rounded-xl border p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold">打順プレビュー</h3>
        <span className="text-sm text-gray-500">{filledCount}/9</span>
      </div>

      <div className="space-y-2">
        {orders.map((order) => {
          const entry = lineup[order];
          const posInfo = entry?.position ? POSITIONS.find(p => p.key === entry.position) : null;

          return (
            <div
              key={order}
              className={`flex items-center gap-2 p-2 rounded-lg ${
                entry?.player ? 'bg-blue-50' : 'bg-gray-50'
              }`}
            >
              <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                {order}
              </span>
              {entry?.player ? (
                <>
                  <span className="flex-1 font-medium truncate">
                    {entry.player.name}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-gray-800 text-white rounded shrink-0">
                    {posInfo?.labelJa || entry.position}
                  </span>
                </>
              ) : (
                <span className="flex-1 text-gray-400 text-sm">未選択</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
