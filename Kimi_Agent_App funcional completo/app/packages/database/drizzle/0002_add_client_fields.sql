ALTER TABLE "clients" ADD COLUMN "organization" text;--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "country" varchar(2);--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "custom_fields" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "client_fields_config" jsonb DEFAULT '{"phoneEnabled":true,"organizationEnabled":true,"countryEnabled":true,"notesEnabled":true,"customFields":[]}'::jsonb NOT NULL;