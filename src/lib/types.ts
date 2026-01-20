// Player type
export interface Player {
  id: string;
  name: string;
  name_kana: string | null;
  team: string | null;
  position: string | null;
  throws: string | null;
  bats: string | null;
  career_start: number | null;
  career_end: number | null;
  batting_avg: number | null;
  home_runs: number | null;
  rbi: number | null;
  era: number | null;
  wins: number | null;
  image_url: string | null;
  created_at: string;
}

// Position types
export type Position = 'P' | 'C' | '1B' | '2B' | '3B' | 'SS' | 'LF' | 'CF' | 'RF' | 'DH';

export const POSITIONS: { key: Position; label: string; labelJa: string }[] = [
  { key: 'P', label: 'Pitcher', labelJa: '投手' },
  { key: 'C', label: 'Catcher', labelJa: '捕手' },
  { key: '1B', label: 'First Base', labelJa: '一塁手' },
  { key: '2B', label: 'Second Base', labelJa: '二塁手' },
  { key: '3B', label: 'Third Base', labelJa: '三塁手' },
  { key: 'SS', label: 'Shortstop', labelJa: '遊撃手' },
  { key: 'LF', label: 'Left Field', labelJa: '左翼手' },
  { key: 'CF', label: 'Center Field', labelJa: '中堅手' },
  { key: 'RF', label: 'Right Field', labelJa: '右翼手' },
  { key: 'DH', label: 'Designated Hitter', labelJa: '指名打者' },
];

// Lineup entry for a team
export interface LineupEntry {
  player_id: string;
  position: Position;
  player?: Player; // Populated when fetching team
}

// Team lineup (batting order 1-9)
export type Lineup = {
  [key: string]: LineupEntry; // "1" to "9"
};

// Saved team
export interface Team {
  id: string;
  share_id: string;
  name: string | null;
  lineup: Lineup;
  created_at: string;
}

// Form state for creating a team
export interface TeamFormState {
  name: string;
  lineup: {
    [order: string]: {
      player: Player | null;
      position: Position | null;
    };
  };
}
