# Prints what this deploy runs, for `saf-deploy diff`: the release stamp the
# last sync uploaded, whether what it uploaded was never brought up, then each of this registry's containers (running or
# exited, e.g. one-shot jobs) with its image and input-hash label. Every line
# starts with SAF-DEPLOYED, so a login banner can't be mistaken for one.
stamp=$(tr -d '\n' < "$REMOTE_ASSETS_FOLDER_PATH/release/release.json" 2>/dev/null || true)
echo "SAF-DEPLOYED release ${stamp:-}"
[ ! -f "$REMOTE_ASSETS_FOLDER_PATH/.saf-unfinished" ] || echo "SAF-DEPLOYED unfinished"
for id in $(docker_cmd ps -aq); do
  line=$(docker_cmd inspect -f '{{.Config.Image}} {{index .Config.Labels "dev.saflib.input-hash"}}' "$id" 2>/dev/null) || continue
  case "$line" in
    "$CONTAINER_REGISTRY"/*) echo "SAF-DEPLOYED container $line" ;;
  esac
done
# One-shot jobs exit, and `up` prunes stopped containers, so also print the
# label of each image the compose files name, as last pulled here.
cd "$REMOTE_ASSETS_FOLDER_PATH" 2>/dev/null || exit 0
files="-f docker-compose.prod.yaml"
[ ! -f docker-compose.blue-green.yaml ] || files="$files -f docker-compose.blue-green.yaml"
for image in $(docker_cmd compose $files config --images 2>/dev/null | grep "^$CONTAINER_REGISTRY/" | sort -u); do
  hash=$(docker_cmd image inspect -f '{{index .Config.Labels "dev.saflib.input-hash"}}' "$image" 2>/dev/null) || continue
  echo "SAF-DEPLOYED image $image $hash"
done
