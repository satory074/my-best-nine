'use client';

import { useState, useEffect, useRef, use } from 'react';
import Link from 'next/link';
import { Team, Player, Lineup } from '@/lib/types';
import TeamDisplay from '@/components/TeamDisplay';
import ShareButtons from '@/components/ShareButtons';
import html2canvas from 'html2canvas';

interface TeamPageProps {
  params: Promise<{ shareId: string }>;
}

export default function TeamPage({ params }: TeamPageProps) {
  const { shareId } = use(params);
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<Map<string, Player>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const teamDisplayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await fetch(`/api/teams/${shareId}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError('チームが見つかりませんでした');
          } else {
            throw new Error('Failed to fetch team');
          }
          return;
        }

        const data = await res.json();
        setTeam(data.team);

        // Convert players array to Map
        const playerMap = new Map<string, Player>();
        data.players.forEach((p: Player) => {
          playerMap.set(p.id, p);
        });
        setPlayers(playerMap);
      } catch (err) {
        console.error('Error fetching team:', err);
        setError('チームの読み込みに失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [shareId]);

  const handleDownloadImage = async () => {
    const element = document.getElementById('team-display');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: null,
        scale: 2,
      });

      const link = document.createElement('a');
      link.download = `my-best-nine-${shareId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
      alert('画像の生成に失敗しました');
    }
  };

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/team/${shareId}`
    : '';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          読み込み中...
        </div>
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚾</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {error || 'チームが見つかりません'}
          </h1>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors mt-4"
          >
            トップページへ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            マイベストナイン
          </Link>
          <Link
            href="/create"
            className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-bold hover:bg-blue-700 transition-colors"
          >
            自分のチームを作る
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Team Display */}
        <div ref={teamDisplayRef} className="mb-8">
          <TeamDisplay
            teamName={team.name}
            lineup={team.lineup as Lineup}
            players={players}
          />
        </div>

        {/* Share Section */}
        <div className="bg-white rounded-xl border p-6">
          <h3 className="font-bold text-lg mb-4">このチームを共有</h3>
          <ShareButtons
            shareUrl={shareUrl}
            onDownloadImage={handleDownloadImage}
          />
        </div>

        {/* Create Your Own CTA */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">
            あなたも自分だけのドリームチームを作ってみませんか？
          </p>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            チームを作成する
          </Link>
        </div>
      </main>
    </div>
  );
}
