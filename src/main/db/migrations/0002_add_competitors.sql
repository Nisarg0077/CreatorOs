CREATE TABLE IF NOT EXISTS `competitors` (
	`id` text PRIMARY KEY NOT NULL,
	`channel_name` text NOT NULL,
	`subscribers` text,
	`strengths` text,
	`weaknesses` text,
	`thumbnail_style` text,
	`editing_style` text,
	`hook_style` text,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
