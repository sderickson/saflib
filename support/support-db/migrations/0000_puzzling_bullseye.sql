CREATE TABLE `support_context` (
	`ticket_id` text PRIMARY KEY NOT NULL,
	`defaults` text NOT NULL,
	`product` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`ticket_id`) REFERENCES `support_ticket`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `support_draft` (
	`id` text PRIMARY KEY NOT NULL,
	`ticket_id` text NOT NULL,
	`body` text NOT NULL,
	`notes` text,
	`author` text NOT NULL,
	`author_label` text,
	`status` text NOT NULL,
	`sent_message_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`ticket_id`) REFERENCES `support_ticket`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sent_message_id`) REFERENCES `support_message`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `support_draft_ticket_idx` ON `support_draft` (`ticket_id`,`status`);--> statement-breakpoint
CREATE TABLE `support_message` (
	`id` text PRIMARY KEY NOT NULL,
	`ticket_id` text NOT NULL,
	`author_kind` text NOT NULL,
	`author_user_id` text NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`ticket_id`) REFERENCES `support_ticket`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `support_message_ticket_idx` ON `support_message` (`ticket_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `support_note` (
	`id` text PRIMARY KEY NOT NULL,
	`ticket_id` text NOT NULL,
	`body` text NOT NULL,
	`author` text NOT NULL,
	`author_label` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`ticket_id`) REFERENCES `support_ticket`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `support_note_ticket_idx` ON `support_note` (`ticket_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `support_ticket` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`subject` text NOT NULL,
	`status` text NOT NULL,
	`assignee_user_id` text,
	`closed_by` text,
	`email_updates` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`last_user_message_at` integer,
	`last_staff_message_at` integer,
	`reminder_sent_at` integer
);
--> statement-breakpoint
CREATE INDEX `support_ticket_user_idx` ON `support_ticket` (`user_id`,`updated_at`);--> statement-breakpoint
CREATE INDEX `support_ticket_status_idx` ON `support_ticket` (`status`,`updated_at`);