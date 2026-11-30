CREATE TABLE `ops_security_scan_ack` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`target` text NOT NULL,
	`rule` text NOT NULL,
	`note` text NOT NULL,
	`until` integer NOT NULL,
	`acked_at` integer NOT NULL,
	`acked_by` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ops_security_scan_ack_kind_target_rule_idx` ON `ops_security_scan_ack` (`kind`,`target`,`rule`);