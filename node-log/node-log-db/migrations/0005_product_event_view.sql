-- The product events view gets a singular name (SAF's convention). The old
-- `product_events` view stays until a later release drops it, since the
-- previous release's saved queries use it.
CREATE VIEW `product_event` AS SELECT `id`, `ts`, `event`, `user_id`, `request_id`, `context_kind`, `context_id`, `fields` FROM `log_entries` WHERE `event` IS NOT NULL;
