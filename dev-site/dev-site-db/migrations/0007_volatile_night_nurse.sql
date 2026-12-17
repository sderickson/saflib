CREATE TABLE `review_approval` (
	`branch` text PRIMARY KEY NOT NULL,
	`head` text NOT NULL,
	`approved_at` integer NOT NULL
);
