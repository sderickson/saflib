CREATE TABLE `review_narratives` (
	`branch` text PRIMARY KEY NOT NULL,
	`base` text NOT NULL,
	`document_json` text NOT NULL,
	`updated_at` integer NOT NULL
);
