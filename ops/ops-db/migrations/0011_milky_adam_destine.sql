-- Singular table names (SAF's convention): the new tables are created and
-- filled from the old ones, which are then dropped.
-- saf: contract (ops telemetry and tokens; writes the previous release makes
-- during a blue-green switch are lost, which is acceptable for this data)
CREATE TABLE `ops_alert` (
	`id` text PRIMARY KEY NOT NULL,
	`fingerprint` text NOT NULL,
	`alertname` text NOT NULL,
	`severity` text,
	`status` text NOT NULL,
	`labels` text NOT NULL,
	`annotations` text NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer,
	`first_received_at` integer NOT NULL,
	`last_received_at` integer NOT NULL,
	`acked_at` integer,
	`acked_by` text,
	`resolved_by` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ops_alert_fingerprint_unique` ON `ops_alert` (`fingerprint`);--> statement-breakpoint
CREATE TABLE `ops_backup` (
	`id` text PRIMARY KEY NOT NULL,
	`database` text NOT NULL,
	`tag` text NOT NULL,
	`claim_key` text NOT NULL,
	`started_at` integer NOT NULL,
	`finished_at` integer,
	`status` text NOT NULL,
	`size_bytes` integer,
	`raw_bytes` integer,
	`sha256` text,
	`object_key` text,
	`migration` text,
	`stats` text,
	`problems` text,
	`error` text,
	`verified_at` integer,
	`verified_ok` integer,
	`deleted_at` integer,
	`source_path` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ops_backup_claim_key_unique` ON `ops_backup` (`claim_key`);--> statement-breakpoint
CREATE INDEX `ops_backup_database_started_idx` ON `ops_backup` (`database`,`started_at`);--> statement-breakpoint
CREATE TABLE `ops_boot` (
	`id` text PRIMARY KEY NOT NULL,
	`service_name` text NOT NULL,
	`started_at` integer NOT NULL,
	`color` text,
	`build_ref` text,
	`image` text,
	`input_hash` text,
	`commit_root` text,
	`commit_saflib` text,
	`dirty` integer,
	`built_at` integer,
	`node_version` text NOT NULL,
	`released_at` integer,
	`release_commit_root` text,
	`release_commit_saflib` text,
	`release_assets_hash` text,
	`new_build` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ops_dependency_check` (
	`id` text PRIMARY KEY NOT NULL,
	`checked_at` integer NOT NULL,
	`lockfile_hash` text NOT NULL,
	`report` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ops_graph_key` (
	`id` text PRIMARY KEY NOT NULL,
	`secret` text NOT NULL,
	`created_at` integer NOT NULL,
	`revoked_at` integer
);
--> statement-breakpoint
CREATE TABLE `ops_token` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`token_prefix` text NOT NULL,
	`token_hash` text NOT NULL,
	`scopes` text NOT NULL,
	`created_by` text,
	`created_at` integer NOT NULL,
	`expires_at` integer,
	`last_used_at` integer,
	`revoked_at` integer,
	`exchanged_from` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ops_token_token_hash_unique` ON `ops_token` (`token_hash`);--> statement-breakpoint
INSERT INTO `ops_alert` (`id`, `fingerprint`, `alertname`, `severity`, `status`, `labels`, `annotations`, `starts_at`, `ends_at`, `first_received_at`, `last_received_at`, `acked_at`, `acked_by`, `resolved_by`) SELECT `id`, `fingerprint`, `alertname`, `severity`, `status`, `labels`, `annotations`, `starts_at`, `ends_at`, `first_received_at`, `last_received_at`, `acked_at`, `acked_by`, `resolved_by` FROM `ops_alerts`;--> statement-breakpoint
INSERT INTO `ops_backup` (`id`, `database`, `tag`, `claim_key`, `started_at`, `finished_at`, `status`, `size_bytes`, `raw_bytes`, `sha256`, `object_key`, `migration`, `stats`, `problems`, `error`, `verified_at`, `verified_ok`, `deleted_at`, `source_path`) SELECT `id`, `database`, `tag`, `claim_key`, `started_at`, `finished_at`, `status`, `size_bytes`, `raw_bytes`, `sha256`, `object_key`, `migration`, `stats`, `problems`, `error`, `verified_at`, `verified_ok`, `deleted_at`, `source_path` FROM `ops_backups`;--> statement-breakpoint
INSERT INTO `ops_boot` (`id`, `service_name`, `started_at`, `color`, `build_ref`, `image`, `input_hash`, `commit_root`, `commit_saflib`, `dirty`, `built_at`, `node_version`, `released_at`, `release_commit_root`, `release_commit_saflib`, `release_assets_hash`, `new_build`) SELECT `id`, `service_name`, `started_at`, `color`, `build_ref`, `image`, `input_hash`, `commit_root`, `commit_saflib`, `dirty`, `built_at`, `node_version`, `released_at`, `release_commit_root`, `release_commit_saflib`, `release_assets_hash`, `new_build` FROM `ops_boots`;--> statement-breakpoint
INSERT INTO `ops_dependency_check` (`id`, `checked_at`, `lockfile_hash`, `report`) SELECT `id`, `checked_at`, `lockfile_hash`, `report` FROM `ops_dependency_checks`;--> statement-breakpoint
INSERT INTO `ops_graph_key` (`id`, `secret`, `created_at`, `revoked_at`) SELECT `id`, `secret`, `created_at`, `revoked_at` FROM `ops_graph_keys`;--> statement-breakpoint
INSERT INTO `ops_token` (`id`, `name`, `token_prefix`, `token_hash`, `scopes`, `created_by`, `created_at`, `expires_at`, `last_used_at`, `revoked_at`, `exchanged_from`) SELECT `id`, `name`, `token_prefix`, `token_hash`, `scopes`, `created_by`, `created_at`, `expires_at`, `last_used_at`, `revoked_at`, `exchanged_from` FROM `ops_tokens`;--> statement-breakpoint
DROP TABLE `ops_alerts`;--> statement-breakpoint
DROP TABLE `ops_backups`;--> statement-breakpoint
DROP TABLE `ops_boots`;--> statement-breakpoint
DROP TABLE `ops_dependency_checks`;--> statement-breakpoint
DROP TABLE `ops_graph_keys`;--> statement-breakpoint
DROP TABLE `ops_tokens`;
