#!/bin/sh
# Vector's exec secret backend: reads {"version":"1.0","secrets":["a","b"]}
# on stdin and answers {"a":{"value":"…","error":null},…} from the token
# files in /etc/vector/secrets. A missing file is an empty token (that sink's
# posts are refused until its product's deploy writes the file), not an
# error, which would stop Vector and every other product's logs with it.
dir=/etc/vector/secrets
names=$(tr -d '\n' | sed -n 's/.*"secrets"[[:space:]]*:[[:space:]]*\[\([^]]*\)\].*/\1/p' | tr -d '" ' | tr ',' ' ')
out=""
for name in $names; do
  case "$name" in *[!A-Za-z0-9._-]*|"") continue ;; esac
  value=""
  [ -f "$dir/$name" ] && value=$(tr -cd 'A-Za-z0-9_-' < "$dir/$name")
  [ -n "$value" ] || value=missing
  out="$out${out:+,}\"$name\":{\"value\":\"$value\",\"error\":null}"
done
printf '{%s}\n' "$out"
