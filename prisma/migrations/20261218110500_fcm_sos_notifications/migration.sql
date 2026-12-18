-- AlterTable
ALTER TABLE "SosAlert" ADD COLUMN     "fcm_accepted_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "idempotency_key" TEXT,
ALTER COLUMN "delivery_status" SET DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "FcmDeviceRegistration" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "contact_id" TEXT,
    "contact_phone" TEXT,
    "device_label" TEXT,
    "platform" TEXT NOT NULL DEFAULT 'web',
    "fcm_token" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FcmDeviceRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SosNotificationAttempt" (
    "id" TEXT NOT NULL,
    "sos_alert_id" TEXT NOT NULL,
    "device_id" TEXT,
    "recipient_name" TEXT NOT NULL,
    "recipient_phone" TEXT,
    "channel" TEXT NOT NULL DEFAULT 'FCM',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "fcm_message_id" TEXT,
    "error_code" TEXT,
    "error_message" TEXT,
    "attempt_count" INTEGER NOT NULL DEFAULT 1,
    "acknowledged_at" TIMESTAMP(3),
    "dispatched_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SosNotificationAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SosAuditLog" (
    "id" TEXT NOT NULL,
    "sos_alert_id" TEXT NOT NULL,
    "actor_user_id" TEXT,
    "action" TEXT NOT NULL,
    "details_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SosAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FcmDeviceRegistration_fcm_token_key" ON "FcmDeviceRegistration"("fcm_token");

-- CreateIndex
CREATE INDEX "FcmDeviceRegistration_user_id_idx" ON "FcmDeviceRegistration"("user_id");

-- CreateIndex
CREATE INDEX "FcmDeviceRegistration_contact_phone_idx" ON "FcmDeviceRegistration"("contact_phone");

-- CreateIndex
CREATE INDEX "FcmDeviceRegistration_is_active_idx" ON "FcmDeviceRegistration"("is_active");

-- CreateIndex
CREATE INDEX "SosNotificationAttempt_sos_alert_id_idx" ON "SosNotificationAttempt"("sos_alert_id");

-- CreateIndex
CREATE INDEX "SosNotificationAttempt_device_id_idx" ON "SosNotificationAttempt"("device_id");

-- CreateIndex
CREATE INDEX "SosNotificationAttempt_status_idx" ON "SosNotificationAttempt"("status");

-- CreateIndex
CREATE INDEX "SosAuditLog_sos_alert_id_idx" ON "SosAuditLog"("sos_alert_id");

-- CreateIndex
CREATE INDEX "SosAuditLog_actor_user_id_idx" ON "SosAuditLog"("actor_user_id");

-- CreateIndex
CREATE INDEX "SosAuditLog_created_at_idx" ON "SosAuditLog"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "SosAlert_idempotency_key_key" ON "SosAlert"("idempotency_key");

-- AddForeignKey
ALTER TABLE "FcmDeviceRegistration" ADD CONSTRAINT "FcmDeviceRegistration_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SosNotificationAttempt" ADD CONSTRAINT "SosNotificationAttempt_sos_alert_id_fkey" FOREIGN KEY ("sos_alert_id") REFERENCES "SosAlert"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SosNotificationAttempt" ADD CONSTRAINT "SosNotificationAttempt_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "FcmDeviceRegistration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SosAuditLog" ADD CONSTRAINT "SosAuditLog_sos_alert_id_fkey" FOREIGN KEY ("sos_alert_id") REFERENCES "SosAlert"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SosAuditLog" ADD CONSTRAINT "SosAuditLog_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

