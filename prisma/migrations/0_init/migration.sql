-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CommunityReportCategory" AS ENUM ('POOR_LIGHTING', 'SUSPICIOUS_ACTIVITY', 'HARASSMENT', 'UNSAFE_ROAD', 'TRANSPORT_ISSUE', 'CROWDED_AREA', 'MISSING_PERSON', 'INFRASTRUCTURE', 'SAFE_HAVEN', 'OTHER');

-- CreateEnum
CREATE TYPE "CommunityReportStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'RESOLVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CommunityReportSeverity" AS ENUM ('LOW', 'MODERATE', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "CommunityMembershipStatus" AS ENUM ('NOT_APPLIED', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "CommunityPostType" AS ENUM ('DISCUSSION', 'SAFETY_REPORT', 'NEWS_SHARE');

-- CreateEnum
CREATE TYPE "CommunityPostStatus" AS ENUM ('PUBLISHED', 'PENDING_REVIEW', 'REMOVED');

-- CreateEnum
CREATE TYPE "CommunityReportTargetType" AS ENUM ('POST', 'COMMENT', 'MESSAGE', 'USER');

-- CreateEnum
CREATE TYPE "CommunityContentReportStatus" AS ENUM ('PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN');

-- CreateEnum
CREATE TYPE "SafetyNewsCategory" AS ENUM ('BRIEFING', 'LEGAL_RIGHTS', 'TRANSIT', 'ADVISORY', 'POLICY', 'COMMUNITY');

-- CreateEnum
CREATE TYPE "SafetyNewsStatus" AS ENUM ('PUBLISHED', 'DRAFT', 'PENDING_REVIEW', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "IncidentReviewStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED', 'INSUFFICIENT_INFO');

-- CreateEnum
CREATE TYPE "ExtractedIncidentCategory" AS ENUM ('SEXUAL_ASSAULT', 'HARASSMENT_STALKING', 'DOMESTIC_DOWRY', 'KIDNAPPING_TRAFFICKING', 'HOMICIDE_VIOLENCE', 'CYBER_HARASSMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "LocationPrecision" AS ENUM ('LOCALITY', 'CITY', 'DISTRICT', 'STATE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "IncidentGeocodingStatus" AS ENUM ('NOT_REQUESTED', 'PENDING', 'MATCHED_PENDING_REVIEW', 'CONFIRMED', 'AMBIGUOUS', 'NOT_FOUND', 'FAILED', 'STALE');

-- CreateEnum
CREATE TYPE "SosStatus" AS ENUM ('ACTIVE', 'RESOLVED', 'CANCELLED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "SosTriggerType" AS ENUM ('STANDARD', 'SILENT', 'VOICE', 'GESTURE', 'CHECKIN_ESCALATION');

-- CreateEnum
CREATE TYPE "FacilityCategory" AS ENUM ('POLICE_STATION', 'HOSPITAL', 'EMERGENCY_CLINIC', 'WOMENS_SHELTER', 'PHARMACY', 'SAFE_HAVEN');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "firebase_uid" TEXT,
    "auth_provider" TEXT DEFAULT 'email',
    "full_name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "password_hash" TEXT,
    "emergency_contact_name" TEXT,
    "emergency_contact_number" TEXT,
    "profile_image" TEXT,
    "safety_score" INTEGER NOT NULL DEFAULT 92,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "username" TEXT,
    "dob" TEXT,
    "gender" TEXT,
    "address_location" TEXT,
    "address_city" TEXT,
    "address_state" TEXT,
    "address_country" TEXT,
    "address_pincode" TEXT,
    "emergency_contacts" JSONB,
    "medical_blood_group" TEXT,
    "medical_allergies" TEXT,
    "medical_conditions" TEXT,
    "medical_notes" TEXT,
    "notif_journey_alerts" BOOLEAN NOT NULL DEFAULT true,
    "notif_emergency_notifs" BOOLEAN NOT NULL DEFAULT true,
    "notif_community_updates" BOOLEAN NOT NULL DEFAULT true,
    "notif_email_notifications" BOOLEAN NOT NULL DEFAULT true,
    "notif_sms_alerts" BOOLEAN NOT NULL DEFAULT true,
    "notif_push_notifications" BOOLEAN NOT NULL DEFAULT true,
    "priv_location_sharing" BOOLEAN NOT NULL DEFAULT true,
    "priv_trusted_contacts" BOOLEAN NOT NULL DEFAULT true,
    "priv_journey_history" BOOLEAN NOT NULL DEFAULT true,
    "priv_anonymous_reports" BOOLEAN NOT NULL DEFAULT true,
    "priv_profile_visibility" BOOLEAN NOT NULL DEFAULT true,
    "membership" TEXT NOT NULL DEFAULT 'Premium User',
    "role" TEXT NOT NULL DEFAULT 'USER',
    "last_password_change" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityReport" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "category" "CommunityReportCategory" NOT NULL DEFAULT 'OTHER',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location_name" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "status" "CommunityReportStatus" NOT NULL DEFAULT 'PENDING',
    "severity" "CommunityReportSeverity" NOT NULL DEFAULT 'MODERATE',
    "verification_count" INTEGER NOT NULL DEFAULT 0,
    "dispute_count" INTEGER NOT NULL DEFAULT 0,
    "evidence_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "CommunityReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityVerification" (
    "id" TEXT NOT NULL,
    "report_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityVerification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityMembershipAuditLog" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reviewer_id" TEXT NOT NULL,
    "previous_status" "CommunityMembershipStatus" NOT NULL,
    "new_status" "CommunityMembershipStatus" NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityMembershipAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityDispute" (
    "id" TEXT NOT NULL,
    "report_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityDispute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityFlag" (
    "id" TEXT NOT NULL,
    "report_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityFlag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoginHistory" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "ip_address" TEXT,
    "device" TEXT,
    "browser" TEXT,
    "location" TEXT,
    "login_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordReset" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Journey" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "from_name" TEXT NOT NULL,
    "to_name" TEXT NOT NULL,
    "duration" INTEGER NOT NULL,
    "distance" DOUBLE PRECISION NOT NULL,
    "risk_level" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "start_lat" DOUBLE PRECISION,
    "start_lng" DOUBLE PRECISION,
    "dest_lat" DOUBLE PRECISION,
    "dest_lng" DOUBLE PRECISION,
    "current_lat" DOUBLE PRECISION,
    "current_lng" DOUBLE PRECISION,
    "last_ping_at" TIMESTAMP(3),
    "checkin_status" TEXT NOT NULL DEFAULT 'NORMAL',
    "checkin_interval" INTEGER NOT NULL DEFAULT 15,
    "deviation_count" INTEGER NOT NULL DEFAULT 0,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Journey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JourneyEvent" (
    "id" TEXT NOT NULL,
    "journey_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "details" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JourneyEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "time_ago" TEXT NOT NULL,
    "distance_away" TEXT NOT NULL,
    "risk_level" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPreference" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "risk_alerts" BOOLEAN NOT NULL DEFAULT true,
    "silent_guardian" BOOLEAN NOT NULL DEFAULT true,
    "location_sharing" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RideVerification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "vehicle_number" TEXT NOT NULL,
    "driver_name" TEXT NOT NULL,
    "ride_provider" TEXT NOT NULL,
    "verification_status" TEXT NOT NULL,
    "safety_score" INTEGER NOT NULL,
    "verification_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pickup_location" TEXT,
    "destination" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RideVerification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistoricalCrimeRecord" (
    "id" TEXT NOT NULL,
    "state_ut" TEXT NOT NULL,
    "district_city" TEXT NOT NULL,
    "geographic_level" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "violent_crime_count" INTEGER NOT NULL DEFAULT 0,
    "crimes_against_women" INTEGER NOT NULL DEFAULT 0,
    "kidnapping_abduction" INTEGER NOT NULL DEFAULT 0,
    "population_benchmark" DOUBLE PRECISION,
    "rate_per_lakh" DOUBLE PRECISION,
    "safety_index_baseline" DOUBLE PRECISION NOT NULL DEFAULT 75.0,
    "source_attribution" TEXT NOT NULL DEFAULT 'NCRB Crime in India (CII)',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HistoricalCrimeRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyAssessmentSnapshot" (
    "id" TEXT NOT NULL,
    "area_name" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "score" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "methodology_version" TEXT NOT NULL,
    "availability" TEXT NOT NULL DEFAULT 'available',
    "factors_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyAssessmentSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityMemberProfile" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "status" "CommunityMembershipStatus" NOT NULL DEFAULT 'NOT_APPLIED',
    "display_name" TEXT NOT NULL,
    "avatar_url" TEXT,
    "bio" TEXT,
    "statement" TEXT,
    "guidelines_accepted" BOOLEAN NOT NULL DEFAULT false,
    "is_moderator" BOOLEAN NOT NULL DEFAULT false,
    "reviewed_by_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "review_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityMemberProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image_url" TEXT,
    "is_private" BOOLEAN NOT NULL DEFAULT true,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityGroupMember" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MEMBER',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityGroupMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityPost" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "group_id" TEXT,
    "community_report_id" TEXT,
    "post_type" "CommunityPostType" NOT NULL DEFAULT 'DISCUSSION',
    "title" TEXT,
    "content" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Local update',
    "location_name" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "incident_time" TIMESTAMP(3),
    "evidence_url" TEXT,
    "news_url" TEXT,
    "news_title" TEXT,
    "news_source" TEXT,
    "status" "CommunityPostStatus" NOT NULL DEFAULT 'PUBLISHED',
    "verification_status" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "pinned_at" TIMESTAMP(3),
    "pinned_by_id" TEXT,
    "support_count" INTEGER NOT NULL DEFAULT 0,
    "comment_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityPostComment" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityPostComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityPostReaction" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reaction_type" TEXT NOT NULL DEFAULT 'SUPPORT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityPostReaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityPostBookmark" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityPostBookmark_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityFollow" (
    "id" TEXT NOT NULL,
    "follower_id" TEXT NOT NULL,
    "following_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityFollow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityChatMessage" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityChatReadState" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "last_read_message_id" TEXT,
    "last_read_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityChatReadState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityBlock" (
    "id" TEXT NOT NULL,
    "blocker_id" TEXT NOT NULL,
    "blocked_id" TEXT NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityContentReport" (
    "id" TEXT NOT NULL,
    "reporter_id" TEXT NOT NULL,
    "target_type" "CommunityReportTargetType" NOT NULL,
    "target_id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "status" "CommunityContentReportStatus" NOT NULL DEFAULT 'PENDING',
    "reviewed_by_id" TEXT,
    "action_taken" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityContentReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyNewsArticle" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "content" TEXT,
    "source_name" TEXT NOT NULL,
    "source_url" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "location_tag" TEXT NOT NULL DEFAULT 'National',
    "category" "SafetyNewsCategory" NOT NULL DEFAULT 'BRIEFING',
    "status" "SafetyNewsStatus" NOT NULL DEFAULT 'PUBLISHED',
    "content_warning" TEXT,
    "source_type" TEXT NOT NULL DEFAULT 'VERIFIED_PRESS',
    "provider_id" TEXT,
    "incident_id" TEXT,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyNewsArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyNewsSyncState" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "last_synced_at" TIMESTAMP(3),
    "last_status" TEXT NOT NULL DEFAULT 'IDLE',
    "last_error" TEXT,
    "articles_ingested" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyNewsSyncState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyNewsBookmark" (
    "id" TEXT NOT NULL,
    "article_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SafetyNewsBookmark_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsIncident" (
    "id" TEXT NOT NULL,
    "category" "ExtractedIncidentCategory" NOT NULL DEFAULT 'OTHER',
    "summary" TEXT NOT NULL,
    "location_wording" TEXT,
    "locality" TEXT,
    "city" TEXT,
    "district" TEXT,
    "state" TEXT,
    "location_precision" "LocationPrecision" NOT NULL DEFAULT 'UNKNOWN',
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "geocoding_provenance" TEXT,
    "geocoding_status" "IncidentGeocodingStatus" NOT NULL DEFAULT 'NOT_REQUESTED',
    "geocoding_provider" TEXT,
    "geocoding_place_id" TEXT,
    "geocoding_query" TEXT,
    "geocoding_label" TEXT,
    "geocoding_bbox" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[],
    "geocoding_candidates" JSONB,
    "geocoding_uncertainty_source" TEXT,
    "geocoded_at" TIMESTAMP(3),
    "location_input_hash" TEXT,
    "location_confirmed_at" TIMESTAMP(3),
    "location_confirmed_by_id" TEXT,
    "location_failure_reason" TEXT,
    "location_correction_reason" TEXT,
    "incident_date_start" TIMESTAMP(3),
    "incident_date_end" TIMESTAMP(3),
    "incident_date_inferred" BOOLEAN NOT NULL DEFAULT false,
    "date_wording" TEXT,
    "article_published_at" TIMESTAMP(3),
    "primary_source_name" TEXT NOT NULL,
    "primary_source_url" TEXT NOT NULL,
    "ingested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "location_excerpt" TEXT,
    "date_excerpt" TEXT,
    "category_excerpt" TEXT,
    "extraction_method" TEXT NOT NULL DEFAULT 'RULE_BASED_NLP_V1',
    "confidence_score" DOUBLE PRECISION,
    "confidence_is_calibrated" BOOLEAN NOT NULL DEFAULT false,
    "review_status" "IncidentReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "reviewed_by_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "review_notes" TEXT,
    "rejection_reason" TEXT,
    "review_reasons" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_manually_edited" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "NewsIncident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsIncidentArticle" (
    "id" TEXT NOT NULL,
    "incident_id" TEXT NOT NULL,
    "article_id" TEXT,
    "source_name" TEXT NOT NULL,
    "source_url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "published_at" TIMESTAMP(3),
    "linked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "linked_by" TEXT NOT NULL DEFAULT 'AUTOMATIC_EXTRACTION',

    CONSTRAINT "NewsIncidentArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SosAlert" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "status" "SosStatus" NOT NULL DEFAULT 'ACTIVE',
    "trigger_type" "SosTriggerType" NOT NULL DEFAULT 'STANDARD',
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "location_address" TEXT,
    "sms_dispatched_count" INTEGER NOT NULL DEFAULT 0,
    "contacts_notified" JSONB,
    "delivery_status" TEXT NOT NULL DEFAULT 'SENT',
    "cancellation_reason" TEXT,
    "escalation_tier" INTEGER NOT NULL DEFAULT 1,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SosAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyFacility" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "FacilityCategory" NOT NULL DEFAULT 'POLICE_STATION',
    "address" TEXT NOT NULL,
    "contact_phone" TEXT NOT NULL,
    "operating_hours" TEXT NOT NULL DEFAULT '24/7',
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "verification_status" TEXT NOT NULL DEFAULT 'VERIFIED',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyFacility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DatasetMetadata" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "file_format" TEXT NOT NULL,
    "file_size_bytes" INTEGER NOT NULL DEFAULT 0,
    "record_count" INTEGER NOT NULL DEFAULT 0,
    "feature_columns" JSONB,
    "is_processed" BOOLEAN NOT NULL DEFAULT false,
    "processed_path" TEXT,
    "is_training_eligible" BOOLEAN NOT NULL DEFAULT false,
    "uploaded_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DatasetMetadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MLTrainingRun" (
    "id" TEXT NOT NULL,
    "model_name" TEXT NOT NULL,
    "model_version" TEXT NOT NULL,
    "algorithm" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "training_metrics_json" JSONB,
    "evaluation_metrics_json" JSONB,
    "artifact_path" TEXT,
    "trained_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MLTrainingRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MLPredictionLog" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "location_name" TEXT,
    "predicted_risk_level" TEXT NOT NULL,
    "numerical_score" INTEGER NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "contributing_factors" JSONB,
    "model_version" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MLPredictionLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "admin_user_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" TEXT,
    "details_json" JSONB,
    "ip_address" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_firebase_uid_key" ON "User"("firebase_uid");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "CommunityReport_user_id_idx" ON "CommunityReport"("user_id");

-- CreateIndex
CREATE INDEX "CommunityReport_status_idx" ON "CommunityReport"("status");

-- CreateIndex
CREATE INDEX "CommunityReport_category_idx" ON "CommunityReport"("category");

-- CreateIndex
CREATE INDEX "CommunityReport_created_at_idx" ON "CommunityReport"("created_at");

-- CreateIndex
CREATE INDEX "CommunityReport_severity_idx" ON "CommunityReport"("severity");

-- CreateIndex
CREATE INDEX "CommunityVerification_report_id_idx" ON "CommunityVerification"("report_id");

-- CreateIndex
CREATE INDEX "CommunityVerification_user_id_idx" ON "CommunityVerification"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityVerification_report_id_user_id_key" ON "CommunityVerification"("report_id", "user_id");

-- CreateIndex
CREATE INDEX "CommunityMembershipAuditLog_profile_id_idx" ON "CommunityMembershipAuditLog"("profile_id");

-- CreateIndex
CREATE INDEX "CommunityMembershipAuditLog_user_id_idx" ON "CommunityMembershipAuditLog"("user_id");

-- CreateIndex
CREATE INDEX "CommunityMembershipAuditLog_reviewer_id_idx" ON "CommunityMembershipAuditLog"("reviewer_id");

-- CreateIndex
CREATE INDEX "CommunityMembershipAuditLog_created_at_idx" ON "CommunityMembershipAuditLog"("created_at");

-- CreateIndex
CREATE INDEX "CommunityDispute_report_id_idx" ON "CommunityDispute"("report_id");

-- CreateIndex
CREATE INDEX "CommunityDispute_user_id_idx" ON "CommunityDispute"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityDispute_report_id_user_id_key" ON "CommunityDispute"("report_id", "user_id");

-- CreateIndex
CREATE INDEX "CommunityFlag_report_id_idx" ON "CommunityFlag"("report_id");

-- CreateIndex
CREATE INDEX "CommunityFlag_user_id_idx" ON "CommunityFlag"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityFlag_report_id_user_id_key" ON "CommunityFlag"("report_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_token_key" ON "PasswordReset"("token");

-- CreateIndex
CREATE INDEX "Journey_user_id_idx" ON "Journey"("user_id");

-- CreateIndex
CREATE INDEX "Journey_status_idx" ON "Journey"("status");

-- CreateIndex
CREATE INDEX "Journey_created_at_idx" ON "Journey"("created_at");

-- CreateIndex
CREATE INDEX "JourneyEvent_journey_id_idx" ON "JourneyEvent"("journey_id");

-- CreateIndex
CREATE INDEX "JourneyEvent_created_at_idx" ON "JourneyEvent"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "UserPreference_user_id_key" ON "UserPreference"("user_id");

-- CreateIndex
CREATE INDEX "HistoricalCrimeRecord_district_city_idx" ON "HistoricalCrimeRecord"("district_city");

-- CreateIndex
CREATE INDEX "HistoricalCrimeRecord_state_ut_idx" ON "HistoricalCrimeRecord"("state_ut");

-- CreateIndex
CREATE INDEX "HistoricalCrimeRecord_geographic_level_idx" ON "HistoricalCrimeRecord"("geographic_level");

-- CreateIndex
CREATE UNIQUE INDEX "HistoricalCrimeRecord_district_city_year_geographic_level_key" ON "HistoricalCrimeRecord"("district_city", "year", "geographic_level");

-- CreateIndex
CREATE INDEX "SafetyAssessmentSnapshot_area_name_idx" ON "SafetyAssessmentSnapshot"("area_name");

-- CreateIndex
CREATE INDEX "SafetyAssessmentSnapshot_created_at_idx" ON "SafetyAssessmentSnapshot"("created_at");

-- CreateIndex
CREATE INDEX "SafetyAssessmentSnapshot_expires_at_idx" ON "SafetyAssessmentSnapshot"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityMemberProfile_user_id_key" ON "CommunityMemberProfile"("user_id");

-- CreateIndex
CREATE INDEX "CommunityMemberProfile_status_idx" ON "CommunityMemberProfile"("status");

-- CreateIndex
CREATE INDEX "CommunityMemberProfile_user_id_idx" ON "CommunityMemberProfile"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityGroup_slug_key" ON "CommunityGroup"("slug");

-- CreateIndex
CREATE INDEX "CommunityGroup_slug_idx" ON "CommunityGroup"("slug");

-- CreateIndex
CREATE INDEX "CommunityGroup_created_by_id_idx" ON "CommunityGroup"("created_by_id");

-- CreateIndex
CREATE INDEX "CommunityGroupMember_group_id_idx" ON "CommunityGroupMember"("group_id");

-- CreateIndex
CREATE INDEX "CommunityGroupMember_user_id_idx" ON "CommunityGroupMember"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityGroupMember_group_id_user_id_key" ON "CommunityGroupMember"("group_id", "user_id");

-- CreateIndex
CREATE INDEX "CommunityPost_user_id_idx" ON "CommunityPost"("user_id");

-- CreateIndex
CREATE INDEX "CommunityPost_group_id_idx" ON "CommunityPost"("group_id");

-- CreateIndex
CREATE INDEX "CommunityPost_post_type_idx" ON "CommunityPost"("post_type");

-- CreateIndex
CREATE INDEX "CommunityPost_status_idx" ON "CommunityPost"("status");

-- CreateIndex
CREATE INDEX "CommunityPost_created_at_idx" ON "CommunityPost"("created_at");

-- CreateIndex
CREATE INDEX "CommunityPost_is_pinned_idx" ON "CommunityPost"("is_pinned");

-- CreateIndex
CREATE INDEX "CommunityPostComment_post_id_idx" ON "CommunityPostComment"("post_id");

-- CreateIndex
CREATE INDEX "CommunityPostComment_user_id_idx" ON "CommunityPostComment"("user_id");

-- CreateIndex
CREATE INDEX "CommunityPostComment_created_at_idx" ON "CommunityPostComment"("created_at");

-- CreateIndex
CREATE INDEX "CommunityPostReaction_post_id_idx" ON "CommunityPostReaction"("post_id");

-- CreateIndex
CREATE INDEX "CommunityPostReaction_user_id_idx" ON "CommunityPostReaction"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityPostReaction_post_id_user_id_reaction_type_key" ON "CommunityPostReaction"("post_id", "user_id", "reaction_type");

-- CreateIndex
CREATE INDEX "CommunityPostBookmark_post_id_idx" ON "CommunityPostBookmark"("post_id");

-- CreateIndex
CREATE INDEX "CommunityPostBookmark_user_id_idx" ON "CommunityPostBookmark"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityPostBookmark_post_id_user_id_key" ON "CommunityPostBookmark"("post_id", "user_id");

-- CreateIndex
CREATE INDEX "CommunityFollow_follower_id_idx" ON "CommunityFollow"("follower_id");

-- CreateIndex
CREATE INDEX "CommunityFollow_following_id_idx" ON "CommunityFollow"("following_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityFollow_follower_id_following_id_key" ON "CommunityFollow"("follower_id", "following_id");

-- CreateIndex
CREATE INDEX "CommunityChatMessage_group_id_created_at_idx" ON "CommunityChatMessage"("group_id", "created_at");

-- CreateIndex
CREATE INDEX "CommunityChatMessage_sender_id_idx" ON "CommunityChatMessage"("sender_id");

-- CreateIndex
CREATE INDEX "CommunityChatReadState_group_id_idx" ON "CommunityChatReadState"("group_id");

-- CreateIndex
CREATE INDEX "CommunityChatReadState_user_id_idx" ON "CommunityChatReadState"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityChatReadState_group_id_user_id_key" ON "CommunityChatReadState"("group_id", "user_id");

-- CreateIndex
CREATE INDEX "CommunityBlock_blocker_id_idx" ON "CommunityBlock"("blocker_id");

-- CreateIndex
CREATE INDEX "CommunityBlock_blocked_id_idx" ON "CommunityBlock"("blocked_id");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityBlock_blocker_id_blocked_id_key" ON "CommunityBlock"("blocker_id", "blocked_id");

-- CreateIndex
CREATE INDEX "CommunityContentReport_reporter_id_idx" ON "CommunityContentReport"("reporter_id");

-- CreateIndex
CREATE INDEX "CommunityContentReport_target_type_target_id_idx" ON "CommunityContentReport"("target_type", "target_id");

-- CreateIndex
CREATE INDEX "CommunityContentReport_status_idx" ON "CommunityContentReport"("status");

-- CreateIndex
CREATE UNIQUE INDEX "SafetyNewsArticle_source_url_key" ON "SafetyNewsArticle"("source_url");

-- CreateIndex
CREATE INDEX "SafetyNewsArticle_status_idx" ON "SafetyNewsArticle"("status");

-- CreateIndex
CREATE INDEX "SafetyNewsArticle_category_idx" ON "SafetyNewsArticle"("category");

-- CreateIndex
CREATE INDEX "SafetyNewsArticle_published_at_idx" ON "SafetyNewsArticle"("published_at");

-- CreateIndex
CREATE INDEX "SafetyNewsArticle_location_tag_idx" ON "SafetyNewsArticle"("location_tag");

-- CreateIndex
CREATE INDEX "SafetyNewsArticle_source_name_idx" ON "SafetyNewsArticle"("source_name");

-- CreateIndex
CREATE INDEX "SafetyNewsArticle_incident_id_idx" ON "SafetyNewsArticle"("incident_id");

-- CreateIndex
CREATE INDEX "SafetyNewsBookmark_article_id_idx" ON "SafetyNewsBookmark"("article_id");

-- CreateIndex
CREATE INDEX "SafetyNewsBookmark_user_id_idx" ON "SafetyNewsBookmark"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "SafetyNewsBookmark_article_id_user_id_key" ON "SafetyNewsBookmark"("article_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "NewsIncident_primary_source_url_key" ON "NewsIncident"("primary_source_url");

-- CreateIndex
CREATE INDEX "NewsIncident_review_status_idx" ON "NewsIncident"("review_status");

-- CreateIndex
CREATE INDEX "NewsIncident_geocoding_status_idx" ON "NewsIncident"("geocoding_status");

-- CreateIndex
CREATE INDEX "NewsIncident_category_idx" ON "NewsIncident"("category");

-- CreateIndex
CREATE INDEX "NewsIncident_state_city_idx" ON "NewsIncident"("state", "city");

-- CreateIndex
CREATE INDEX "NewsIncident_incident_date_start_idx" ON "NewsIncident"("incident_date_start");

-- CreateIndex
CREATE INDEX "NewsIncidentArticle_incident_id_idx" ON "NewsIncidentArticle"("incident_id");

-- CreateIndex
CREATE INDEX "NewsIncidentArticle_source_url_idx" ON "NewsIncidentArticle"("source_url");

-- CreateIndex
CREATE UNIQUE INDEX "NewsIncidentArticle_incident_id_source_url_key" ON "NewsIncidentArticle"("incident_id", "source_url");

-- CreateIndex
CREATE INDEX "SosAlert_user_id_idx" ON "SosAlert"("user_id");

-- CreateIndex
CREATE INDEX "SosAlert_status_idx" ON "SosAlert"("status");

-- CreateIndex
CREATE INDEX "SosAlert_created_at_idx" ON "SosAlert"("created_at");

-- CreateIndex
CREATE INDEX "SafetyFacility_category_idx" ON "SafetyFacility"("category");

-- CreateIndex
CREATE INDEX "SafetyFacility_latitude_longitude_idx" ON "SafetyFacility"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "SafetyFacility_verification_status_idx" ON "SafetyFacility"("verification_status");

-- CreateIndex
CREATE INDEX "DatasetMetadata_category_idx" ON "DatasetMetadata"("category");

-- CreateIndex
CREATE INDEX "DatasetMetadata_is_training_eligible_idx" ON "DatasetMetadata"("is_training_eligible");

-- CreateIndex
CREATE INDEX "MLTrainingRun_model_version_idx" ON "MLTrainingRun"("model_version");

-- CreateIndex
CREATE INDEX "MLTrainingRun_status_idx" ON "MLTrainingRun"("status");

-- CreateIndex
CREATE INDEX "MLPredictionLog_user_id_idx" ON "MLPredictionLog"("user_id");

-- CreateIndex
CREATE INDEX "MLPredictionLog_predicted_risk_level_idx" ON "MLPredictionLog"("predicted_risk_level");

-- CreateIndex
CREATE INDEX "MLPredictionLog_created_at_idx" ON "MLPredictionLog"("created_at");

-- CreateIndex
CREATE INDEX "AdminAuditLog_admin_user_id_idx" ON "AdminAuditLog"("admin_user_id");

-- CreateIndex
CREATE INDEX "AdminAuditLog_action_idx" ON "AdminAuditLog"("action");

-- CreateIndex
CREATE INDEX "AdminAuditLog_created_at_idx" ON "AdminAuditLog"("created_at");

-- AddForeignKey
ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityVerification" ADD CONSTRAINT "CommunityVerification_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "CommunityReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityVerification" ADD CONSTRAINT "CommunityVerification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityMembershipAuditLog" ADD CONSTRAINT "CommunityMembershipAuditLog_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityMembershipAuditLog" ADD CONSTRAINT "CommunityMembershipAuditLog_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityDispute" ADD CONSTRAINT "CommunityDispute_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "CommunityReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityDispute" ADD CONSTRAINT "CommunityDispute_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityFlag" ADD CONSTRAINT "CommunityFlag_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "CommunityReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityFlag" ADD CONSTRAINT "CommunityFlag_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoginHistory" ADD CONSTRAINT "LoginHistory_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Journey" ADD CONSTRAINT "Journey_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JourneyEvent" ADD CONSTRAINT "JourneyEvent_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RideVerification" ADD CONSTRAINT "RideVerification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityMemberProfile" ADD CONSTRAINT "CommunityMemberProfile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityGroup" ADD CONSTRAINT "CommunityGroup_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityGroupMember" ADD CONSTRAINT "CommunityGroupMember_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "CommunityGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityGroupMember" ADD CONSTRAINT "CommunityGroupMember_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPost" ADD CONSTRAINT "CommunityPost_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPost" ADD CONSTRAINT "CommunityPost_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "CommunityGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPostComment" ADD CONSTRAINT "CommunityPostComment_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "CommunityPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPostComment" ADD CONSTRAINT "CommunityPostComment_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPostReaction" ADD CONSTRAINT "CommunityPostReaction_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "CommunityPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPostReaction" ADD CONSTRAINT "CommunityPostReaction_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPostBookmark" ADD CONSTRAINT "CommunityPostBookmark_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "CommunityPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPostBookmark" ADD CONSTRAINT "CommunityPostBookmark_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityFollow" ADD CONSTRAINT "CommunityFollow_follower_id_fkey" FOREIGN KEY ("follower_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityFollow" ADD CONSTRAINT "CommunityFollow_following_id_fkey" FOREIGN KEY ("following_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityChatMessage" ADD CONSTRAINT "CommunityChatMessage_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "CommunityGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityChatMessage" ADD CONSTRAINT "CommunityChatMessage_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityChatReadState" ADD CONSTRAINT "CommunityChatReadState_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "CommunityGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityChatReadState" ADD CONSTRAINT "CommunityChatReadState_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBlock" ADD CONSTRAINT "CommunityBlock_blocker_id_fkey" FOREIGN KEY ("blocker_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBlock" ADD CONSTRAINT "CommunityBlock_blocked_id_fkey" FOREIGN KEY ("blocked_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityContentReport" ADD CONSTRAINT "CommunityContentReport_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyNewsArticle" ADD CONSTRAINT "SafetyNewsArticle_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "NewsIncident"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyNewsBookmark" ADD CONSTRAINT "SafetyNewsBookmark_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "SafetyNewsArticle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyNewsBookmark" ADD CONSTRAINT "SafetyNewsBookmark_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsIncident" ADD CONSTRAINT "NewsIncident_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsIncident" ADD CONSTRAINT "NewsIncident_location_confirmed_by_id_fkey" FOREIGN KEY ("location_confirmed_by_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsIncidentArticle" ADD CONSTRAINT "NewsIncidentArticle_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "NewsIncident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SosAlert" ADD CONSTRAINT "SosAlert_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MLPredictionLog" ADD CONSTRAINT "MLPredictionLog_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_admin_user_id_fkey" FOREIGN KEY ("admin_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

