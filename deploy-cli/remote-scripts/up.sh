# Brings the deploy up (prefixed with sites.sh). With a
# docker-compose.blue-green.yaml, its services deploy blue-green: the idle
# color starts, and as soon as it's healthy (waiting up to SAF_HEALTH_TIMEOUT,
# default 60s) routes switch to it and the old color is removed.
cd "$REMOTE_ASSETS_FOLDER_PATH"

# hand_off_ingest_tokens <label> <seconds> <container id>...: a container labelled `saf.ops-ingest-tokens`
# (the folder of ops tokens its app keeps for the platform, one per
# consumer, `<consumer>-token`; see ops-http's ingestTokenDir) has each
# copied into that consumer's platform volume (labelled
# `saf.ops-ingest-tokens.consumer=<consumer>`, mounted only in that service)
# as <deploy>-<consumer>-token, readable only by uid 65534. Written from a
# throwaway container, so ownership is right under userns-remap too. When a
# token changed, containers labelled `saf.ops-ingest-tokens.reload=<consumer>`
# get SIGHUP to reread it (the log shipper; Alertmanager reads per request).
# Tokens never leave the server.
hand_off_ingest_tokens() {
  local label="$1" wait_seconds="$2"
  shift 2
  for c in "$@"; do
    dir=$(docker_cmd inspect -f '{{index .Config.Labels "saf.ops-ingest-tokens"}}' "$c")
    [ -n "$dir" ] || continue
    volumes=$(docker_cmd volume ls --filter label=saf.ops-ingest-tokens.consumer --format '{{.Name}} {{.Label "saf.ops-ingest-tokens.consumer"}}')
    if [ -z "$volumes" ]; then
      echo "No platform ingest-token volumes here (no platform monitoring, or its platform deploy predates them); not handing off ingest tokens."
      return 0
    fi
    failed=""
    while read -r volume consumer; do
      case "$consumer" in "" | *[!a-z0-9-]*) continue ;; esac
      token=""
      # The app writes them at boot.
      for _ in $(seq 1 "$wait_seconds"); do
        token=$(docker_cmd exec "$c" cat "$dir/$consumer-token" < /dev/null 2>/dev/null | tr -cd 'A-Za-z0-9_-') || true
        [ -z "$token" ] || break
        sleep 1
      done
      if [ -z "$token" ]; then
        echo "No $consumer token at $dir in the $label." >&2
        failed=1
        continue
      fi
      name="$(deploy_name)-$consumer-token"
      status=0
      printf '%s' "$token" | docker_cmd run --rm -i --network none -v "$volume:/t" busybox:1.37 sh -c "
        new=\$(cat)
        [ \"\$(cat /t/$name 2>/dev/null)\" != \"\$new\" ] || exit 3
        umask 077
        printf '%s\\n' \"\$new\" > /t/.$name.tmp
        chown 65534:65534 /t/.$name.tmp
        chmod 400 /t/.$name.tmp
        mv /t/.$name.tmp /t/$name
      " || status=$?
      case "$status" in
        3) echo "The platform already has this deploy's $consumer token." ;;
        0)
          echo "Handed the platform this deploy's $consumer token ($name)."
          for r in $(docker_cmd ps -q --filter "label=saf.ops-ingest-tokens.reload=$consumer"); do
            docker_cmd kill -s HUP "$r" > /dev/null
          done
          ;;
        *) failed=1 ;;
      esac
    done <<< "$volumes"
    [ -z "$failed" ] || return 1
  done
}

up_main() {
  # When everything deploys blue-green, only clear out containers the main
  # project used to run (e.g. before the services moved to blue-green).
  if [ -z "$(docker_cmd compose -f docker-compose.prod.yaml config --services)" ]; then
    docker_cmd compose -f docker-compose.prod.yaml down --remove-orphans
    return 0
  fi
  # Force recreate so bind mounts (e.g. ./kratos) reattach after sync replaces
  # directory trees. Without this, long-lived containers keep stale mount inodes
  # and fail with missing config files like identity.schema.json.
  docker_cmd compose -f docker-compose.prod.yaml up -d --force-recreate --remove-orphans
}

# A first deploy brings the main stack up before the colors: it may create
# what they need (e.g. the platform's edge network), and nothing is live yet.
main_up_first=""
if [ "${SAF_DEPLOY_LOCAL:-}" != 1 ] && [ -z "${SAF_SKIP_MAIN:-}" ] && [ -z "$(docker_cmd compose -f docker-compose.prod.yaml ps -q)" ]; then
  up_main
  main_up_first=1
fi

live=""
new=""
if bg_enabled; then
  live=$(live_color)
  new=$(other_color "${live:-green}")
  echo "Starting the $new color (live: ${live:-none})…"
  if ! bg_compose "$new" up -d --force-recreate || ! bg_wait_healthy "$new" "${SAF_HEALTH_TIMEOUT:-60}"; then
    echo "The $new color didn't turn healthy; removing it. ${live:+The $live color is still live.}" >&2
    bg_compose "$new" logs --tail 50 >&2 || true
    bg_remove "$new"
    exit 1
  fi
fi

if [ "${SAF_DEPLOY_LOCAL:-}" != 1 ] && [ -z "${SAF_SKIP_MAIN:-}" ] && [ -z "$main_up_first" ]; then
  up_main
fi

register_sites "$new"

# Hand the platform the tokens its Alertmanager and log shipper post to this
# deploy with. Never fails the deploy: without them they're refused, not down.
# A color is already healthy, so a few seconds are enough; the main stack has
# only just been started.
hand_off_all_ingest_tokens() {
  local result=0
  if [ -n "$new" ]; then
    # shellcheck disable=SC2046
    hand_off_ingest_tokens "$new color" 10 $(bg_compose "$new" ps -q) || result=1
  fi
  if [ "${SAF_DEPLOY_LOCAL:-}" != 1 ] && [ -z "${SAF_SKIP_MAIN:-}" ]; then
    # shellcheck disable=SC2046
    hand_off_ingest_tokens "main stack" 60 $(docker_cmd compose -f docker-compose.prod.yaml ps -q) || result=1
  fi
  return "$result"
}
hand_off_all_ingest_tokens || echo "Couldn't hand the platform all of this deploy's ingest tokens; what's missing is refused until the next deploy." >&2

if [ -n "$new" ]; then
  mkdir -p "$(state_dir)"
  echo "$new" > "$(state_dir)/live"
  if [ -n "$live" ] && [ "$live" != "$new" ]; then
    bg_record "$live"
    echo "Removing the $live color (its images are recorded for saf-deploy rollback)."
    bg_remove "$live"
  fi
  echo "The $new color is live."
fi

rm -f .saf-unfinished

if [ "${SAF_DEPLOY_LOCAL:-}" != 1 ]; then
  docker_cmd system prune -f
fi
