'use client';

import { useState, useEffect, useCallback } from 'react';
import { Player, Position, POSITIONS } from '@/lib/types';
import PlayerCard from './PlayerCard';

interface PlayerSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (player: Player, position: Position) => void;
  initialPosition?: Position;
  players: Player[];
}

export default function PlayerSearchModal({
  isOpen,
  onClose,
  onSelect,
  initialPosition,
  players,
}: PlayerSearchModalProps) {
  const [search, setSearch] = useState('');
  const [positionFilter, setPositionFilter] = useState<Position | ''>(initialPosition || '');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(initialPosition || null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setPositionFilter(initialPosition || '');
      setSelectedPlayer(null);
      setSelectedPosition(initialPosition || null);
    }
  }, [isOpen, initialPosition]);

  // Filter players
  const filteredPlayers = players.filter(player => {
    const matchesSearch = !search ||
      player.name.toLowerCase().includes(search.toLowerCase()) ||
      (player.name_kana && player.name_kana.toLowerCase().includes(search.toLowerCase()));

    const matchesPosition = !positionFilter ||
      player.position === positionFilter ||
      (positionFilter === 'P' && player.position === '投手') ||
      (positionFilter === 'C' && player.position === '捕手') ||
      (positionFilter === '1B' && player.position === '一塁手') ||
      (positionFilter === '2B' && player.position === '二塁手') ||
      (positionFilter === '3B' && player.position === '三塁手') ||
      (positionFilter === 'SS' && player.position === '遊撃手') ||
      (positionFilter === 'LF' && player.position === '左翼手') ||
      (positionFilter === 'CF' && player.position === '中堅手') ||
      (positionFilter === 'RF' && player.position === '右翼手');

    return matchesSearch && matchesPosition;
  });

  const handleConfirm = useCallback(() => {
    if (selectedPlayer && selectedPosition) {
      onSelect(selectedPlayer, selectedPosition);
      onClose();
    }
  }, [selectedPlayer, selectedPosition, onSelect, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold">選手を選択</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search and filters */}
        <div className="p-4 border-b space-y-3">
          <input
            type="text"
            placeholder="選手名で検索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPositionFilter('')}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                positionFilter === ''
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              全て
            </button>
            {POSITIONS.filter(p => p.key !== 'DH').map((pos) => (
              <button
                key={pos.key}
                onClick={() => setPositionFilter(pos.key)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  positionFilter === pos.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {pos.labelJa}
              </button>
            ))}
          </div>
        </div>

        {/* Player list */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredPlayers.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              選手が見つかりません
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredPlayers.slice(0, 50).map((player) => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  selected={selectedPlayer?.id === player.id}
                  onClick={() => setSelectedPlayer(player)}
                />
              ))}
              {filteredPlayers.length > 50 && (
                <div className="text-center text-gray-500 py-2">
                  他 {filteredPlayers.length - 50} 件の選手がいます。検索で絞り込んでください。
                </div>
              )}
            </div>
          )}
        </div>

        {/* Position selection and confirm */}
        {selectedPlayer && (
          <div className="p-4 border-t bg-gray-50">
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                守備位置を選択
              </label>
              <div className="flex flex-wrap gap-2">
                {POSITIONS.map((pos) => (
                  <button
                    key={pos.key}
                    onClick={() => setSelectedPosition(pos.key)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      selectedPosition === pos.key
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border hover:border-blue-400'
                    }`}
                  >
                    {pos.labelJa}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleConfirm}
              disabled={!selectedPosition}
              className={`w-full py-3 rounded-xl font-bold transition-colors ${
                selectedPosition
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {selectedPlayer.name} を {selectedPosition ? POSITIONS.find(p => p.key === selectedPosition)?.labelJa : '---'} で追加
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
