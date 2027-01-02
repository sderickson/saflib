CREATE TABLE `landed_review` (
	`repo` text NOT NULL,
	`merge` text NOT NULL,
	`branch` text NOT NULL,
	`document_json` text NOT NULL,
	`answers_json` text NOT NULL,
	`comments_json` text NOT NULL,
	`approval_json` text,
	`saved_at` integer NOT NULL,
	PRIMARY KEY(`repo`, `merge`)
);
