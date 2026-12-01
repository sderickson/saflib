ALTER TABLE `ops_backup` ADD `acked_at` integer;--> statement-breakpoint
ALTER TABLE `ops_backup` ADD `acked_by` text;--> statement-breakpoint
ALTER TABLE `ops_backup` ADD `ack_note` text;