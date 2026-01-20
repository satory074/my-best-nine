'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Player, Position, TeamFormState } from '@/lib/types';
import PositionSlot from '@/components/PositionSlot';
import PlayerSearchModal from '@/components/PlayerSearchModal';
import LineupPreview from '@/components/LineupPreview';

// Initial empty lineup state
const createEmptyLineup = (): TeamFormState['lineup'] => {
  const lineup: TeamFormState['lineup'] = {};
  for (let i = 1; i <= 9; i++) {
    lineup[String(i)] = { player: null, position: null };
  }
  return lineup;
};

export default function CreatePage() {
  const router = useRouter();
  const [teamName, setTeamName] = useState('');
  const [lineup, setLineup] = useState<TeamFormState['lineup']>(createEmptyLineup);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);

  // Fetch players on mount
  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const res = await fetch('/api/players');
        if (!res.ok) throw new Error('Failed to fetch players');
        const data = await res.json();
        setPlayers(data.players || []);
      } catch (err) {
        console.error('Error fetching players:', err);
        setError('選手データの読み込みに失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchPlayers();
  }, []);

  const handleSlotClick = (order: number) => {
    setSelectedOrder(order);
    setModalOpen(true);
  };

  const handlePlayerSelect = (player: Player, position: Position) => {
    if (selectedOrder === null) return;

    setLineup((prev) => ({
      ...prev,
      [String(selectedOrder)]: { player, position },
    }));
    setModalOpen(false);
    setSelectedOrder(null);
  };

  const handleClearSlot = (order: number) => {
    setLineup((prev) => ({
      ...prev,
      [String(order)]: { player: null, position: null },
    }));
  };

  const handleSave = async () => {
    // Validate lineup
    const filledSlots = Object.values(lineup).filter((entry) => entry.player);
    if (filledSlots.length < 9) {
      setError('9人の選手を全て選択してください');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // Convert lineup to API format
      const lineupData: Record<string, { player_id: string; position: string }> = {};
      for (const [order, entry] of Object.entries(lineup)) {
        if (entry.player && entry.position) {
          lineupData[order] = {
            player_id: entry.player.id,
            position: entry.position,
          };
        }
      }

      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: teamName || null,
          lineup: lineupData,
        }),
      });

      if (!res.ok) throw new Error('Failed to save team');

      const data = await res.json();
      router.push(`/team/${data.share_id}`);
    } catch (err) {
      console.error('Error saving team:', err);
      setError('チームの保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const filledCount = Object.values(lineup).filter((entry) => entry.player).length;

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            マイベストナイン
          </Link>
          <button
            onClick={handleSave}
            disabled={filledCount < 9 || saving}
            className={`px-6 py-2 rounded-full font-bold transition-colors ${
              filledCount === 9 && !saving
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {saving ? '保存中...' : '共有する'}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
            {error}
          </div>
        )}

        {/* Team Name Input */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            チーム名（任意）
          </label>
          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="例: 最強打線2024"
            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Lineup Slots */}
          <div className="md:col-span-2">
            <h2 className="text-lg font-bold mb-4">打順を設定</h2>
            {loading ? (
              <div className="text-center py-12 text-gray-500">
                選手データを読み込み中...
              </div>
            ) : (
              <div className="grid gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((order) => (
                  <PositionSlot
                    key={order}
                    order={order}
                    position={lineup[String(order)]?.position || null}
                    player={lineup[String(order)]?.player || null}
                    onClick={() => handleSlotClick(order)}
                    onClear={() => handleClearSlot(order)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="md:col-span-1">
            <div className="sticky top-24">
              <LineupPreview lineup={lineup} />
            </div>
          </div>
        </div>
      </main>

      {/* Player Search Modal */}
      <PlayerSearchModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedOrder(null);
        }}
        onSelect={handlePlayerSelect}
        initialPosition={
          selectedOrder && lineup[String(selectedOrder)]?.position
            ? lineup[String(selectedOrder)].position!
            : undefined
        }
        players={players}
      />
    </div>
  );
}
