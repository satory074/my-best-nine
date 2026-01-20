#!/usr/bin/env python3
"""
選手データをVercel Postgresにインポートするスクリプト

使用方法:
1. 環境変数を設定:
   export POSTGRES_URL="postgres://..."

2. スクリプトを実行:
   uv run python import_to_postgres.py
"""

import os
import json
import uuid
from pathlib import Path

try:
    import psycopg2
    from psycopg2.extras import execute_values
except ImportError:
    print("psycopg2がインストールされていません。")
    print("実行: uv pip install psycopg2-binary")
    exit(1)

# データファイルのパス
DATA_DIR = Path(__file__).parent / "data"
PLAYERS_JSON = DATA_DIR / "players.json"


def get_connection():
    """データベース接続を取得"""
    postgres_url = os.environ.get("POSTGRES_URL")

    if not postgres_url:
        print("エラー: POSTGRES_URL環境変数が設定されていません")
        print("設定例: export POSTGRES_URL='postgres://user:pass@host:5432/db?sslmode=require'")
        exit(1)

    return psycopg2.connect(postgres_url)


def create_tables(conn):
    """テーブルを作成"""
    with conn.cursor() as cur:
        cur.execute("""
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

            CREATE TABLE IF NOT EXISTS teams (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                share_id TEXT UNIQUE NOT NULL,
                name TEXT,
                lineup JSONB NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );

            CREATE INDEX IF NOT EXISTS idx_players_name ON players(name);
            CREATE INDEX IF NOT EXISTS idx_players_name_kana ON players(name_kana);
            CREATE INDEX IF NOT EXISTS idx_players_position ON players(position);
            CREATE INDEX IF NOT EXISTS idx_teams_share_id ON teams(share_id);
        """)
    conn.commit()
    print("テーブルを作成しました")


def import_players(conn):
    """選手データをインポート"""
    if not PLAYERS_JSON.exists():
        print(f"エラー: {PLAYERS_JSON} が見つかりません")
        print("先に scrape_players.py を実行してください")
        return 0

    with open(PLAYERS_JSON, encoding="utf-8") as f:
        players = json.load(f)

    # 既存データをクリア（オプション）
    with conn.cursor() as cur:
        cur.execute("DELETE FROM players")
    conn.commit()

    # データを挿入
    with conn.cursor() as cur:
        insert_query = """
            INSERT INTO players (
                id, name, name_kana, team, position, throws, bats,
                career_start, career_end, batting_avg, home_runs,
                rbi, era, wins
            ) VALUES %s
        """

        values = [
            (
                str(uuid.uuid4()),
                p["name"],
                p.get("name_kana"),
                p.get("team"),
                p.get("position"),
                p.get("throws"),
                p.get("bats"),
                p.get("career_start"),
                p.get("career_end"),
                p.get("batting_avg"),
                p.get("home_runs"),
                p.get("rbi"),
                p.get("era"),
                p.get("wins"),
            )
            for p in players
        ]

        execute_values(cur, insert_query, values)

    conn.commit()
    print(f"{len(players)} 件の選手データをインポートしました")
    return len(players)


def verify_import(conn):
    """インポート結果を確認"""
    with conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) FROM players")
        count = cur.fetchone()[0]
        print(f"データベース内の選手数: {count}")

        cur.execute("SELECT name, team, position FROM players LIMIT 5")
        rows = cur.fetchall()
        print("\nサンプルデータ:")
        for row in rows:
            print(f"  {row[0]} ({row[1]}) - {row[2]}")


def main():
    print("Vercel Postgresへのデータインポートを開始します...")

    conn = get_connection()

    try:
        create_tables(conn)
        count = import_players(conn)

        if count > 0:
            verify_import(conn)
            print("\nインポートが完了しました！")
        else:
            print("\nインポートするデータがありません")

    finally:
        conn.close()


if __name__ == "__main__":
    main()
