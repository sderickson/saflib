CREATE TABLE `ops_security_scan` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`target` text NOT NULL,
	`status` text NOT NULL,
	`findings` text NOT NULL,
	`summary` text NOT NULL,
	`ran_at` integer NOT NULL,
	`received_at` integer NOT NULL,
	`reported_by` text NOT NULL,
	`commit` text,
	`image_digest` text,
	`report_url` text
);
--> statement-breakpoint
CREATE INDEX `ops_security_scan_kind_target_ran_idx` ON `ops_security_scan` (`kind`,`target`,`ran_at`);