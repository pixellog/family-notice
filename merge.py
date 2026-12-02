# -*- coding: utf-8 -*-
"""학교종이에서 읽어 온 알림장(scraped.json)을 notices.json에 합칩니다.

사용법: python3 merge.py [scraped.json]
출력: 새로 추가/수정된 알림장 개수 (NEW=<n> CHANGED=<n>)
"""
import json
import re
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
KST = timezone(timedelta(hours=9))


def iso_of(date_text):
    m = re.search(r"(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일", date_text)
    if not m:
        return None
    y, mo, d = map(int, m.groups())
    return f"{y:04d}-{mo:02d}-{d:02d}"


def main():
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "scraped.json"
    scraped = json.loads(src.read_text(encoding="utf-8"))
    out_path = HERE / "notices.json"
    data = (json.loads(out_path.read_text(encoding="utf-8"))
            if out_path.exists() else {"items": []})
    by_id = {it["id"]: it for it in data["items"]}

    now = datetime.now(KST).isoformat(timespec="minutes")
    seen_per_day = {}
    new = changed = 0
    # 페이지는 최신 글이 위에 있으므로, 오래된 글부터 번호를 매겨 같은 날 글이 늘어도 번호가 안 바뀌게 함
    for row in reversed(scraped):
        iso = iso_of(row.get("date", ""))
        if not iso:
            continue
        n = seen_per_day.get(iso, 0)
        seen_per_day[iso] = n + 1
        item_id = f"{iso}-{n}"
        body = (row.get("body") or "").strip()
        if item_id not in by_id:
            by_id[item_id] = {"id": item_id, "date": iso, "label": row["date"].strip(),
                              "body": body, "firstSeen": now}
            new += 1
        elif by_id[item_id]["body"] != body:
            by_id[item_id]["body"] = body
            by_id[item_id]["editedAt"] = now
            changed += 1

    items = sorted(by_id.values(), key=lambda it: it["id"], reverse=True)
    data = {"checkedAt": now, "items": items}
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"NEW={new} CHANGED={changed} TOTAL={len(items)}")


if __name__ == "__main__":
    main()
