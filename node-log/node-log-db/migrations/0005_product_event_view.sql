-- The product events view gets a singular name (SAF's convention).
-- saf: contract (only ad-hoc SQL used the old view name)
CREATE VIEW `product_event` AS SELECT `id`, `ts`, `event`, `user_id`, `request_id`, `context_kind`, `context_id`, `fields` FROM `log_entries` WHERE `event` IS NOT NULL;--> statement-breakpoint
DROP VIEW `product_events`;
