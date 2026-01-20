#!/usr/bin/env python3
"""
NPB選手データスクレイピングスクリプト

Wikipedia や NPB公式サイトから選手データを収集します。
利用規約を遵守し、適切な間隔でアクセスしてください。
"""

import json
import time
import csv
from pathlib import Path
import requests
from bs4 import BeautifulSoup

# 出力先
OUTPUT_DIR = Path(__file__).parent / "data"
OUTPUT_DIR.mkdir(exist_ok=True)

# リクエスト設定
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; NPB-Scraper/1.0; educational purpose)"
}
REQUEST_DELAY = 2  # 秒


def fetch_page(url: str) -> BeautifulSoup | None:
    """URLからページを取得してBeautifulSoupオブジェクトを返す"""
    try:
        time.sleep(REQUEST_DELAY)
        response = requests.get(url, headers=HEADERS, timeout=30)
        response.raise_for_status()
        return BeautifulSoup(response.text, "html.parser")
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return None


def scrape_npb_players():
    """
    NPB選手データをスクレイピング

    注意: 実際のスクレイピングはサイトの利用規約に従って行ってください。
    このスクリプトはサンプルとして、手動でデータを作成する形式になっています。
    """
    print("NPB選手データ収集を開始します...")
    print("注意: 実際のスクレイピングを行う場合は、対象サイトの利用規約を確認してください。")

    # サンプルデータの作成（実際にはスクレイピングで取得）
    # これは開発・テスト用のサンプルデータです
    sample_players = create_sample_data()

    # CSVに保存
    output_file = OUTPUT_DIR / "players.csv"
    with open(output_file, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=[
            "name", "name_kana", "team", "position", "throws", "bats",
            "career_start", "career_end", "batting_avg", "home_runs",
            "rbi", "era", "wins"
        ])
        writer.writeheader()
        writer.writerows(sample_players)

    print(f"データを {output_file} に保存しました")
    print(f"総選手数: {len(sample_players)}")

    # JSONでも保存
    json_file = OUTPUT_DIR / "players.json"
    with open(json_file, "w", encoding="utf-8") as f:
        json.dump(sample_players, f, ensure_ascii=False, indent=2)

    print(f"JSONデータを {json_file} に保存しました")

    return sample_players


def create_sample_data():
    """
    サンプル選手データを作成
    実際の運用では、スクレイピングまたは公開APIから取得してください。
    """
    # 歴代の名選手データ（サンプル）
    players = [
        # 野手（打者）
        {"name": "王 貞治", "name_kana": "おう さだはる", "team": "読売ジャイアンツ", "position": "1B", "throws": "左", "bats": "左", "career_start": 1959, "career_end": 1980, "batting_avg": 0.301, "home_runs": 868, "rbi": 2170, "era": None, "wins": None},
        {"name": "長嶋 茂雄", "name_kana": "ながしま しげお", "team": "読売ジャイアンツ", "position": "3B", "throws": "右", "bats": "右", "career_start": 1958, "career_end": 1974, "batting_avg": 0.305, "home_runs": 444, "rbi": 1522, "era": None, "wins": None},
        {"name": "野村 克也", "name_kana": "のむら かつや", "team": "南海ホークス", "position": "C", "throws": "右", "bats": "右", "career_start": 1954, "career_end": 1980, "batting_avg": 0.277, "home_runs": 657, "rbi": 1988, "era": None, "wins": None},
        {"name": "イチロー", "name_kana": "いちろー", "team": "オリックス・ブルーウェーブ", "position": "RF", "throws": "右", "bats": "左", "career_start": 1992, "career_end": 2019, "batting_avg": 0.353, "home_runs": 118, "rbi": 529, "era": None, "wins": None},
        {"name": "松井 秀喜", "name_kana": "まつい ひでき", "team": "読売ジャイアンツ", "position": "LF", "throws": "右", "bats": "左", "career_start": 1993, "career_end": 2002, "batting_avg": 0.304, "home_runs": 332, "rbi": 889, "era": None, "wins": None},
        {"name": "落合 博満", "name_kana": "おちあい ひろみつ", "team": "ロッテオリオンズ", "position": "1B", "throws": "右", "bats": "右", "career_start": 1979, "career_end": 1998, "batting_avg": 0.311, "home_runs": 510, "rbi": 1564, "era": None, "wins": None},
        {"name": "張本 勲", "name_kana": "はりもと いさお", "team": "東映フライヤーズ", "position": "LF", "throws": "左", "bats": "左", "career_start": 1959, "career_end": 1981, "batting_avg": 0.319, "home_runs": 504, "rbi": 1676, "era": None, "wins": None},
        {"name": "衣笠 祥雄", "name_kana": "きぬがさ さちお", "team": "広島東洋カープ", "position": "1B", "throws": "右", "bats": "右", "career_start": 1965, "career_end": 1987, "batting_avg": 0.270, "home_runs": 504, "rbi": 1448, "era": None, "wins": None},
        {"name": "山本 浩二", "name_kana": "やまもと こうじ", "team": "広島東洋カープ", "position": "CF", "throws": "右", "bats": "右", "career_start": 1969, "career_end": 1986, "batting_avg": 0.290, "home_runs": 536, "rbi": 1475, "era": None, "wins": None},
        {"name": "秋山 幸二", "name_kana": "あきやま こうじ", "team": "西武ライオンズ", "position": "CF", "throws": "右", "bats": "右", "career_start": 1981, "career_end": 2002, "batting_avg": 0.270, "home_runs": 437, "rbi": 1312, "era": None, "wins": None},

        # 投手
        {"name": "金田 正一", "name_kana": "かねだ まさいち", "team": "国鉄スワローズ", "position": "P", "throws": "左", "bats": "左", "career_start": 1950, "career_end": 1969, "batting_avg": None, "home_runs": None, "rbi": None, "era": 2.34, "wins": 400},
        {"name": "稲尾 和久", "name_kana": "いなお かずひさ", "team": "西鉄ライオンズ", "position": "P", "throws": "右", "bats": "右", "career_start": 1956, "career_end": 1969, "batting_avg": None, "home_runs": None, "rbi": None, "era": 1.98, "wins": 276},
        {"name": "江夏 豊", "name_kana": "えなつ ゆたか", "team": "阪神タイガース", "position": "P", "throws": "左", "bats": "左", "career_start": 1967, "career_end": 1984, "batting_avg": None, "home_runs": None, "rbi": None, "era": 2.49, "wins": 206},
        {"name": "村山 実", "name_kana": "むらやま みのる", "team": "阪神タイガース", "position": "P", "throws": "右", "bats": "右", "career_start": 1959, "career_end": 1972, "batting_avg": None, "home_runs": None, "rbi": None, "era": 2.09, "wins": 222},
        {"name": "野茂 英雄", "name_kana": "のも ひでお", "team": "近鉄バファローズ", "position": "P", "throws": "右", "bats": "右", "career_start": 1990, "career_end": 1994, "batting_avg": None, "home_runs": None, "rbi": None, "era": 3.15, "wins": 78},
        {"name": "ダルビッシュ 有", "name_kana": "だるびっしゅ ゆう", "team": "北海道日本ハムファイターズ", "position": "P", "throws": "右", "bats": "右", "career_start": 2005, "career_end": 2011, "batting_avg": None, "home_runs": None, "rbi": None, "era": 1.99, "wins": 93},
        {"name": "田中 将大", "name_kana": "たなか まさひろ", "team": "東北楽天ゴールデンイーグルス", "position": "P", "throws": "右", "bats": "右", "career_start": 2007, "career_end": None, "batting_avg": None, "home_runs": None, "rbi": None, "era": 2.30, "wins": 99},
        {"name": "大谷 翔平", "name_kana": "おおたに しょうへい", "team": "北海道日本ハムファイターズ", "position": "P", "throws": "右", "bats": "左", "career_start": 2013, "career_end": 2017, "batting_avg": 0.286, "home_runs": 48, "rbi": 166, "era": 2.52, "wins": 42},
        {"name": "佐々木 朗希", "name_kana": "ささき ろうき", "team": "千葉ロッテマリーンズ", "position": "P", "throws": "右", "bats": "右", "career_start": 2021, "career_end": None, "batting_avg": None, "home_runs": None, "rbi": None, "era": 2.02, "wins": 21},
        {"name": "山本 由伸", "name_kana": "やまもと よしのぶ", "team": "オリックス・バファローズ", "position": "P", "throws": "右", "bats": "右", "career_start": 2017, "career_end": 2023, "batting_avg": None, "home_runs": None, "rbi": None, "era": 1.82, "wins": 70},

        # 追加の野手
        {"name": "清原 和博", "name_kana": "きよはら かずひろ", "team": "西武ライオンズ", "position": "1B", "throws": "右", "bats": "右", "career_start": 1986, "career_end": 2008, "batting_avg": 0.272, "home_runs": 525, "rbi": 1530, "era": None, "wins": None},
        {"name": "掛布 雅之", "name_kana": "かけふ まさゆき", "team": "阪神タイガース", "position": "3B", "throws": "右", "bats": "左", "career_start": 1974, "career_end": 1988, "batting_avg": 0.292, "home_runs": 349, "rbi": 1019, "era": None, "wins": None},
        {"name": "原 辰徳", "name_kana": "はら たつのり", "team": "読売ジャイアンツ", "position": "3B", "throws": "右", "bats": "右", "career_start": 1981, "career_end": 1995, "batting_avg": 0.279, "home_runs": 382, "rbi": 1093, "era": None, "wins": None},
        {"name": "古田 敦也", "name_kana": "ふるた あつや", "team": "ヤクルトスワローズ", "position": "C", "throws": "右", "bats": "右", "career_start": 1990, "career_end": 2007, "batting_avg": 0.294, "home_runs": 217, "rbi": 1009, "era": None, "wins": None},
        {"name": "新庄 剛志", "name_kana": "しんじょう つよし", "team": "阪神タイガース", "position": "CF", "throws": "右", "bats": "右", "career_start": 1990, "career_end": 2006, "batting_avg": 0.252, "home_runs": 152, "rbi": 479, "era": None, "wins": None},
        {"name": "松中 信彦", "name_kana": "まつなか のぶひこ", "team": "福岡ダイエーホークス", "position": "1B", "throws": "右", "bats": "左", "career_start": 1997, "career_end": 2015, "batting_avg": 0.296, "home_runs": 352, "rbi": 1168, "era": None, "wins": None},
        {"name": "小笠原 道大", "name_kana": "おがさわら みちひろ", "team": "北海道日本ハムファイターズ", "position": "1B", "throws": "左", "bats": "左", "career_start": 1997, "career_end": 2014, "batting_avg": 0.296, "home_runs": 378, "rbi": 1203, "era": None, "wins": None},
        {"name": "金本 知憲", "name_kana": "かねもと ともあき", "team": "広島東洋カープ", "position": "LF", "throws": "右", "bats": "左", "career_start": 1992, "career_end": 2012, "batting_avg": 0.285, "home_runs": 476, "rbi": 1521, "era": None, "wins": None},
        {"name": "福留 孝介", "name_kana": "ふくどめ こうすけ", "team": "中日ドラゴンズ", "position": "RF", "throws": "右", "bats": "左", "career_start": 1999, "career_end": 2022, "batting_avg": 0.284, "home_runs": 290, "rbi": 1044, "era": None, "wins": None},
        {"name": "中村 剛也", "name_kana": "なかむら たけや", "team": "埼玉西武ライオンズ", "position": "3B", "throws": "右", "bats": "右", "career_start": 2002, "career_end": None, "batting_avg": 0.251, "home_runs": 473, "rbi": 1327, "era": None, "wins": None},

        # 内野手
        {"name": "坂本 勇人", "name_kana": "さかもと はやと", "team": "読売ジャイアンツ", "position": "SS", "throws": "右", "bats": "右", "career_start": 2007, "career_end": None, "batting_avg": 0.287, "home_runs": 221, "rbi": 924, "era": None, "wins": None},
        {"name": "鳥谷 敬", "name_kana": "とりたに たかし", "team": "阪神タイガース", "position": "SS", "throws": "右", "bats": "左", "career_start": 2004, "career_end": 2020, "batting_avg": 0.279, "home_runs": 140, "rbi": 806, "era": None, "wins": None},
        {"name": "井端 弘和", "name_kana": "いばた ひろかず", "team": "中日ドラゴンズ", "position": "SS", "throws": "右", "bats": "右", "career_start": 1998, "career_end": 2015, "batting_avg": 0.280, "home_runs": 56, "rbi": 524, "era": None, "wins": None},
        {"name": "荒木 雅博", "name_kana": "あらき まさひろ", "team": "中日ドラゴンズ", "position": "2B", "throws": "右", "bats": "右", "career_start": 1996, "career_end": 2018, "batting_avg": 0.275, "home_runs": 69, "rbi": 538, "era": None, "wins": None},
        {"name": "菊池 涼介", "name_kana": "きくち りょうすけ", "team": "広島東洋カープ", "position": "2B", "throws": "右", "bats": "右", "career_start": 2012, "career_end": None, "batting_avg": 0.269, "home_runs": 72, "rbi": 405, "era": None, "wins": None},
        {"name": "山田 哲人", "name_kana": "やまだ てつと", "team": "東京ヤクルトスワローズ", "position": "2B", "throws": "右", "bats": "右", "career_start": 2012, "career_end": None, "batting_avg": 0.286, "home_runs": 212, "rbi": 647, "era": None, "wins": None},
        {"name": "吉田 正尚", "name_kana": "よしだ まさたか", "team": "オリックス・バファローズ", "position": "LF", "throws": "右", "bats": "左", "career_start": 2016, "career_end": 2022, "batting_avg": 0.327, "home_runs": 133, "rbi": 467, "era": None, "wins": None},
        {"name": "柳田 悠岐", "name_kana": "やなぎた ゆうき", "team": "福岡ソフトバンクホークス", "position": "CF", "throws": "右", "bats": "左", "career_start": 2011, "career_end": None, "batting_avg": 0.305, "home_runs": 216, "rbi": 745, "era": None, "wins": None},
        {"name": "森 友哉", "name_kana": "もり ともや", "team": "埼玉西武ライオンズ", "position": "C", "throws": "右", "bats": "左", "career_start": 2014, "career_end": None, "batting_avg": 0.282, "home_runs": 104, "rbi": 422, "era": None, "wins": None},
        {"name": "村上 宗隆", "name_kana": "むらかみ むねたか", "team": "東京ヤクルトスワローズ", "position": "3B", "throws": "右", "bats": "左", "career_start": 2018, "career_end": None, "batting_avg": 0.278, "home_runs": 184, "rbi": 540, "era": None, "wins": None},
    ]

    return players


if __name__ == "__main__":
    scrape_npb_players()
