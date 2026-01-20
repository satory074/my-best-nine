-- Database schema for マイベストナイン

-- Players table
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_kana TEXT,
  team TEXT,
  position TEXT,
  throws TEXT,
  bats TEXT,
  career_start INTEGER,
  career_end INTEGER,
  batting_avg DECIMAL(4,3),
  home_runs INTEGER,
  rbi INTEGER,
  era DECIMAL(5,2),
  wins INTEGER,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teams table (saved dream teams)
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_id TEXT UNIQUE NOT NULL,
  name TEXT,
  lineup JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_players_name ON players(name);
CREATE INDEX IF NOT EXISTS idx_players_name_kana ON players(name_kana);
CREATE INDEX IF NOT EXISTS idx_players_position ON players(position);
CREATE INDEX IF NOT EXISTS idx_teams_share_id ON teams(share_id);
