#!/bin/zsh
# 가장 최근 알림장의 첫 줄로 Mac 알림을 띄웁니다. (사용: ./notify.sh)
cd "$(dirname "$0")"
LINE=$(PYTHONIOENCODING=utf-8 python3 -c "
import json
it=json.load(open('notices.json',encoding='utf-8'))['items'][0]
first=next((l.strip() for l in it['body'].splitlines() if l.strip()),'')
print(it['label'].split(' ')[1]+' '+it['label'].split(' ')[2]+' · '+first[:80])
")
osascript - "$LINE" <<'OSA'
on run argv
  display notification (item 1 of argv) with title "🔔 새 알림장 (2학년 5반)" sound name "Glass"
end run
OSA
echo "NOTIFIED: $LINE"
