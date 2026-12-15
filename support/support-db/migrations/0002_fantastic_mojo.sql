ALTER TABLE `support_ticket` ADD `work_status` text DEFAULT 'unassigned' NOT NULL;--> statement-breakpoint
ALTER TABLE `support_ticket` ADD `verifier_user_id` text;--> statement-breakpoint
UPDATE `support_ticket` SET `work_status` = 'assigned' WHERE `assignee_user_id` IS NOT NULL;