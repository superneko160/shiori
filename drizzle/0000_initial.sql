DO $$ BEGIN
  CREATE TYPE "public"."BookStatus" AS ENUM('CONSIDERING_PURCHASE', 'PURCHASED_UNREAD', 'READING', 'COMPLETED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "Book" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"author" text DEFAULT '' NOT NULL,
	"pagesRead" integer DEFAULT 0 NOT NULL,
	"totalPages" integer DEFAULT 0 NOT NULL,
	"purchasedAt" timestamp (3),
	"startedAt" timestamp (3),
	"finishedAt" timestamp (3),
	"note" text DEFAULT '' NOT NULL,
	"status" "BookStatus" DEFAULT 'CONSIDERING_PURCHASE' NOT NULL,
	"userId" text NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "Book" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;
