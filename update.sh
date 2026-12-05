#!/bin/zsh
# 예약 작업이 호출: scraped.json → notices.json 병합 → 암호화 → 바뀌었으면 GitHub에 push
set -e
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
RESULT=$(python3 merge.py scraped.json)
echo "$RESULT"
# 주간학습안내 파일이 암호화 파일보다 새로우면 변경으로 봄
WEEKLY_CHANGED=$(find weekly -name '*.json' -newer docs/data.enc.json 2>/dev/null | head -1)
[[ -n "$WEEKLY_CHANGED" ]] && echo "WEEKLY_CHANGED=$WEEKLY_CHANGED"
if [[ "$RESULT" == *"NEW=0 CHANGED=0"* && -z "$WEEKLY_CHANGED" && -f docs/data.enc.json && "$1" != "--force" ]]; then
  echo "NO_CHANGE"; exit 0
fi
node encrypt.mjs
git add -A docs
git commit -q -m "알림장 업데이트 ($RESULT)"
git pull -q --rebase && git push -q && echo "PUSHED"
# 새 글이 있을 때만 Mac 알림
[[ "$RESULT" != *"NEW=0"* ]] && ./notify.sh || true
