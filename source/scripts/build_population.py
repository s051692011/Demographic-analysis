"""
把 data2 的縣市人口 CSV 整理成兩個 View 直接讀取的 JSON。

輸入：data/data 2/population.csv
      欄位 county, population_2024, population_2025, change, rate(%)
輸出：src/population/population.json（元件直接 import）
      total     全台 2024、2025 總人口與增減
      counties  22 縣市，依增減數排序（增加的在前，由大到小；減少的由小到大）
只用 Python 標準函式庫。
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "data 2" / "population.csv"
OUT = ROOT / "src" / "population" / "population.json"


def main() -> None:
    with SRC.open(encoding="utf-8-sig") as f:
        rows = [
            {
                "county": r["county"],
                "p2024": int(r["population_2024"]),
                "p2025": int(r["population_2025"]),
                "change": int(r["change"]),
                "rate": float(r["rate"]),
            }
            for r in csv.DictReader(f)
        ]

    for r in rows:  # 檢查 CSV 的 change 欄位與兩年人口相符
        assert r["p2025"] - r["p2024"] == r["change"], r["county"]

    rows.sort(key=lambda r: -r["change"])
    p24 = sum(r["p2024"] for r in rows)
    p25 = sum(r["p2025"] for r in rows)
    out = {
        "total": {
            "p2024": p24,
            "p2025": p25,
            "change": p25 - p24,
            "rate": round((p25 - p24) / p24 * 100, 4),
            "up": sum(r["change"] for r in rows if r["change"] > 0),
            "down": sum(r["change"] for r in rows if r["change"] < 0),
        },
        "counties": rows,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(rows)} 縣市 → {OUT.relative_to(ROOT)}；全台 {p24:,} → {p25:,}（{p25 - p24:+,}）")


if __name__ == "__main__":
    main()
