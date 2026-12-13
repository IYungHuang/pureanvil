#!/usr/bin/env bash
# 用法: run_ab.sh A|B  — 每組一個全新 Claude Code session，逐步 resume
set -e
G=$1; D=$(cd "$(dirname "$0")" && pwd)/$G; mkdir -p "$D/logs"; cd "$D"
[ -d .git ] || { git init -q; git commit -q --allow-empty -m init; }
C='只用純 HTML/CSS/JavaScript，不可使用任何外部套件或 CDN（離線環境）。檔案寫在目前資料夾。'
P=$(awk -v g="$G" '/^'"$G"'[0-9]/{sub(/^[A-Z][0-9]（追加需求[^）]*）：|^[A-Z][0-9]：/,"");print}' ../prompts.md)
i=0; SID=
while IFS= read -r p; do i=$((i+1)); [ $i = 1 ] && p="$C
$p"
  args=(-p "$p" --output-format stream-json --verbose --permission-mode acceptEdits --allowedTools Read,Write,Edit,Glob,Grep)
  [ -n "$SID" ] && args+=(--resume "$SID")
  claude "${args[@]}" > logs/step$i.jsonl
  SID=$(grep -o '"session_id":"[^"]*"' logs/step$i.jsonl | tail -1 | cut -d'"' -f4)
  git add -A; git commit -q -m "step$i" || true
done <<< "$P"
echo done $G
