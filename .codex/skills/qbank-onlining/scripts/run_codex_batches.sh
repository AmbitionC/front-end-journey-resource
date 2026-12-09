#!/usr/bin/env bash
# 在 owner 的 Mac 上顺序跑 Codex 改写。用法：
#   QB_MODEL=<codex 里的模型名> run_codex_batches.sh <批次目录> [批次名前缀] [最多几批]
# 已有 .out.json 且机检通过的批次跳过；机检不过的重跑一次（把上次的错误附在提示词后面）。
set -u
DIR="$1"; PREFIX="${2:-}"; MAX="${3:-999}"
HERE="$(cd "$(dirname "$0")" && pwd)"
: "${QB_MODEL:?设置 QB_MODEL 为 Codex 里实际的模型名（codex 里 /model 可看）}"
n=0
for f in "$DIR"/${PREFIX}*.in.json; do
  name="$(basename "$f" .in.json)"
  [ "$n" -ge "$MAX" ] && break
  if [ -f "$DIR/$name.out.json" ] && python3 -I "$HERE/review_batch.py" "$DIR" "$name" >/dev/null 2>&1; then continue; fi
  for try in 1 2; do
    prompt="$(python3 -I "$HERE/codex_prompt.py" "$DIR" "$name")"
    if [ -f "$DIR/$name.check.json" ] && [ "$try" = 2 ]; then
      prompt="$prompt

上一次输出没通过机检，错误如下，只需修正这些题（其余保持）：
$(python3 -c "import json,sys;print('\n'.join(' '.join(map(str,x)) for x in json.load(open(sys.argv[1]))['hard']))" "$DIR/$name.check.json")"
    fi
    echo "== $name 第 $try 次 $(date +%H:%M:%S)"
    codex exec --model "$QB_MODEL" --sandbox workspace-write --skip-git-repo-check -C "$DIR" "$prompt" > "$DIR/$name.codex.log" 2>&1
    if python3 -I "$HERE/review_batch.py" "$DIR" "$name"; then break; fi
  done
  n=$((n+1))
done
