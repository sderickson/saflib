CREATE TABLE `review_answer` (
	`branch` text NOT NULL,
	`bundle` text NOT NULL,
	`question` text NOT NULL,
	`choice` text,
	`text` text,
	`question_hash` text NOT NULL,
	`answered_at` integer NOT NULL,
	PRIMARY KEY(`branch`, `bundle`, `question`)
);
