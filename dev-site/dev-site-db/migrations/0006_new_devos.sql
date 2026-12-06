CREATE TABLE `review_comment` (
	`id` text PRIMARY KEY NOT NULL,
	`branch` text NOT NULL,
	`bundle` text NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `review_comment_branch_idx` ON `review_comment` (`branch`);