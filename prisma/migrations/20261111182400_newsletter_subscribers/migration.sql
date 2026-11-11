-- CreateTable
CREATE TABLE IF NOT EXISTS "NewsletterSubscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "source" TEXT NOT NULL DEFAULT 'homepage',
    "consent_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "confirmed_at" TIMESTAMP(3),
    "unsubscribed_at" TIMESTAMP(3),
    "confirmation_token" TEXT,
    "confirmation_token_hash" TEXT,
    "confirmation_sent_at" TIMESTAMP(3),
    "unsubscribe_token" TEXT,
    "unsubscribe_token_hash" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,

    CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
);

-- AlterTable if table already exists without hash columns
ALTER TABLE "NewsletterSubscriber" ADD COLUMN IF NOT EXISTS "confirmation_token_hash" TEXT;
ALTER TABLE "NewsletterSubscriber" ADD COLUMN IF NOT EXISTS "unsubscribe_token_hash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_confirmation_token_key" ON "NewsletterSubscriber"("confirmation_token");
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_confirmation_token_hash_key" ON "NewsletterSubscriber"("confirmation_token_hash");
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_unsubscribe_token_key" ON "NewsletterSubscriber"("unsubscribe_token");
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_unsubscribe_token_hash_key" ON "NewsletterSubscriber"("unsubscribe_token_hash");
CREATE INDEX IF NOT EXISTS "NewsletterSubscriber_status_idx" ON "NewsletterSubscriber"("status");
CREATE INDEX IF NOT EXISTS "NewsletterSubscriber_created_at_idx" ON "NewsletterSubscriber"("created_at");

-- CreateTable
CREATE TABLE IF NOT EXISTS "NewsletterRateLimit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsletterRateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterRateLimit_key_key" ON "NewsletterRateLimit"("key");
CREATE INDEX IF NOT EXISTS "NewsletterRateLimit_expires_at_idx" ON "NewsletterRateLimit"("expires_at");
