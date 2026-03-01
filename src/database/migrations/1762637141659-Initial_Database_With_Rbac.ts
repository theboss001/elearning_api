import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialDatabaseWithRbac1762637141659 implements MigrationInterface {
	name = 'InitialDatabaseWithRbac1762637141659';

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "country_course" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "course_id" uuid, "country_id" uuid, CONSTRAINT "PK_2a8e857964e6f739d10fc0cd96d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_8cd31ba731672366e37572ecba" ON "country_course" ("course_id", "country_id") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "country_course" IS 'Any course proposed based on user location'`,
		);
		await queryRunner.query(
			`CREATE TABLE "taxe" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "rate" numeric(4,2) NOT NULL, "valid_from" TIMESTAMP, "valid_to" TIMESTAMP, "country_id" uuid NOT NULL, CONSTRAINT "PK_a48a3cbd6f36f12399ca7544e98" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(`COMMENT ON TABLE "taxe" IS 'Applied taxe'`);
		await queryRunner.query(
			`CREATE TABLE "discount" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "description" text, "rate" numeric(4) NOT NULL DEFAULT '0', CONSTRAINT "PK_d05d8712e429673e459e7f1cddb" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "discount" IS 'Any discount applied on any course of the system'`,
		);
		await queryRunner.query(
			`CREATE TABLE "course_order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "applied_taxe_rate" numeric(4,2) NOT NULL, "applied_discount_rate" numeric(4,2) NOT NULL, "applied_discount_amount" integer NOT NULL, "applied_taxe_amount" integer NOT NULL, "price" numeric(12,2) NOT NULL, "taxe_id" uuid NOT NULL, "course_id" uuid NOT NULL, "order_id" uuid NOT NULL, "order_date" TIMESTAMP NOT NULL, "discount_id" uuid, CONSTRAINT "PK_80f1f864400e838200fe7def583" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "course_order" IS 'Any course order made by any user'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."badge_badge_type_enum" AS ENUM('achievement', 'certification', 'milestone', 'recognition', 'expertise')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."badge_badge_level_enum" AS ENUM('bronze', 'silver', 'gold', 'platinum', 'diamond')`,
		);
		await queryRunner.query(
			`CREATE TABLE "badge" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(100) NOT NULL, "description" text, "badge_type" "public"."badge_badge_type_enum" NOT NULL, "badge_level" "public"."badge_badge_level_enum" NOT NULL, "icon_url" character varying(500) NOT NULL, "color" character varying(50) NOT NULL, "points_required" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "display_order" integer DEFAULT '0', CONSTRAINT "PK_76b7011c864d4521a14a5196c49" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "badge" IS 'Badges earned by instructors for achievements and recognitions'`,
		);
		await queryRunner.query(
			`CREATE TABLE "user_quiz" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "user_id" uuid NOT NULL, "quiz_id" uuid NOT NULL, "score" numeric(5,2), "points_earned" integer NOT NULL DEFAULT '0', "time_taken_minutes" integer, "attempt_number" integer NOT NULL DEFAULT '1', "is_passed" boolean NOT NULL DEFAULT false, "is_completed" boolean NOT NULL DEFAULT false, "started_at" TIMESTAMP, "completed_at" TIMESTAMP, "answers" text, CONSTRAINT "PK_9fdb0b0acc452e256cbfb7f9040" PRIMARY KEY ("id")); COMMENT ON COLUMN "user_quiz"."score" IS 'Score achieved (percentage)'; COMMENT ON COLUMN "user_quiz"."time_taken_minutes" IS 'Time taken to complete in minutes'; COMMENT ON COLUMN "user_quiz"."answers" IS 'User answers and detailed results'`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "user_quiz" IS 'Tracks user responses and scores for quizzes'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."quiz_quiz_type_enum" AS ENUM('instructor_evaluation', 'course_assessment', 'skill_test', 'certification', 'placement_test', 'practice')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."quiz_difficulty_level_enum" AS ENUM('beginner', 'intermediate', 'advanced', 'expert')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."quiz_status_enum" AS ENUM('draft', 'published', 'archived', 'under_review')`,
		);
		await queryRunner.query(
			`CREATE TABLE "quiz" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "title" character varying(255) NOT NULL, "description" text, "quiz_type" "public"."quiz_quiz_type_enum" NOT NULL, "difficulty_level" "public"."quiz_difficulty_level_enum", "status" "public"."quiz_status_enum" NOT NULL DEFAULT 'draft', "duration_minutes" integer, "passing_score" numeric(5,2), "total_questions" integer NOT NULL DEFAULT '0', "total_points" integer NOT NULL DEFAULT '0', "is_timed" boolean NOT NULL DEFAULT false, "is_randomized" boolean NOT NULL DEFAULT false, "show_answers" boolean NOT NULL DEFAULT true, "max_attempts" integer, "instructor_profile_id" uuid, "course_id" uuid, "metadata" text, CONSTRAINT "PK_422d974e7217414e029b3e641d0" PRIMARY KEY ("id")); COMMENT ON COLUMN "quiz"."duration_minutes" IS 'Quiz duration in minutes'; COMMENT ON COLUMN "quiz"."passing_score" IS 'Minimum score to pass (percentage)'; COMMENT ON COLUMN "quiz"."is_randomized" IS 'Randomize question order'; COMMENT ON COLUMN "quiz"."show_answers" IS 'Show correct answers after completion'; COMMENT ON COLUMN "quiz"."max_attempts" IS 'Maximum number of attempts allowed'; COMMENT ON COLUMN "quiz"."instructor_profile_id" IS 'Instructor who created the quiz'; COMMENT ON COLUMN "quiz"."course_id" IS 'Course this quiz belongs to (optional for instructor evaluations)'; COMMENT ON COLUMN "quiz"."metadata" IS 'Additional metadata'`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "quiz" IS 'Quizzes for evaluating instructors and users'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."instructor_profile_education_level_enum" AS ENUM('high_school', 'associate_degree', 'bachelor_degree', 'master_degree', 'doctoral_degree', 'professional_certification', 'self_taught', 'other')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."instructor_profile_availability_status_enum" AS ENUM('active', 'inactive', 'suspended', 'pending_verification')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."instructor_profile_verification_status_enum" AS ENUM('pending', 'verified', 'rejected')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."instructor_profile_status_enum" AS ENUM('active', 'banned', 'deleted')`,
		);
		await queryRunner.query(
			`CREATE TABLE "instructor_profile" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "instructor_code" character varying(50), "first_name" character varying(100) NOT NULL, "last_name" character varying(100) NOT NULL, "bio" text, "profile_picture_url" character varying(500) NOT NULL, "expertise_area" character varying(255), "specializations" text NOT NULL, "country_id" uuid NOT NULL, "education_level" "public"."instructor_profile_education_level_enum" NOT NULL, "certifications" text NOT NULL, "experience_year" integer NOT NULL DEFAULT '0', "timezone" character varying(100), "total_courses" integer NOT NULL DEFAULT '0', "published_courses" integer NOT NULL DEFAULT '0', "draft_courses" integer NOT NULL DEFAULT '0', "total_students" integer NOT NULL DEFAULT '0', "average_course_rating" numeric(3,2) DEFAULT '0', "total_reviews" integer NOT NULL DEFAULT '0', "teaching_style" text, "content_format_preferences" text, "availability_status" "public"."instructor_profile_availability_status_enum" NOT NULL DEFAULT 'pending_verification', "verification_status" "public"."instructor_profile_verification_status_enum" NOT NULL DEFAULT 'pending', "response_rate" numeric(5,2) DEFAULT '0', "average_response_time" integer, "social_links" text, "contact_email" character varying(255), "website" character varying(500), "revenue" numeric(12,2) NOT NULL DEFAULT '0', "monthly_earnings" numeric(12,2) NOT NULL DEFAULT '0', "payout_account_id" character varying(255), "commission_rate" numeric(5,2) NOT NULL DEFAULT '30', "last_payout_at" TIMESTAMP, "lifetime_enrollments" integer NOT NULL DEFAULT '0', "last_login_at" TIMESTAMP, "status" "public"."instructor_profile_status_enum" NOT NULL DEFAULT 'active', "suspension_reason" text, "created_by" uuid, "notes" text, "avg_course_completion_rate" numeric(5,2) DEFAULT '0', "featured" boolean NOT NULL DEFAULT false, "ai_quality_score" numeric(5,2), "onboarding_completed" boolean NOT NULL DEFAULT false, "fullName" character varying(255), "followersCount" integer DEFAULT '0', "user_id" uuid, CONSTRAINT "UQ_6002e9f4e26d475e9fe3ff24f7f" UNIQUE ("instructor_code"), CONSTRAINT "REL_cf8d0eb6d2adc867270e5e8ee7" UNIQUE ("user_id"), CONSTRAINT "PK_bd378acd9829a7f94b46e1dff16" PRIMARY KEY ("id")); COMMENT ON COLUMN "instructor_profile"."average_response_time" IS 'Average response time in minutes'; COMMENT ON COLUMN "instructor_profile"."revenue" IS 'Total lifetime revenue'; COMMENT ON COLUMN "instructor_profile"."commission_rate" IS 'Platform commission percentage'`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_6002e9f4e26d475e9fe3ff24f7" ON "instructor_profile" ("instructor_code") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_95f51fcd55ef5923ace28903e5" ON "instructor_profile" ("country_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a29d9558a968ab6744134994b0" ON "instructor_profile" ("verification_status") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "instructor_profile" IS 'Rich metadata for instructors linked to a base user account'`,
		);
		await queryRunner.query(
			`CREATE TABLE "invoice" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "order_id" uuid NOT NULL, "reference" character varying NOT NULL, CONSTRAINT "REL_1e74a9888e5e228184769ba3df" UNIQUE ("order_id"), CONSTRAINT "PK_15d25c200d9bcd8a33f698daf18" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_2b8cd0eee430702085736816a9" ON "invoice" ("reference") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "invoice" IS 'Any invoice generated by an order'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."payout_status_enum" AS ENUM('pending', 'processing', 'completed', 'failed', 'cancelled')`,
		);
		await queryRunner.query(
			`CREATE TABLE "payout" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "payout_reference" character varying(100) NOT NULL, "account_id" uuid NOT NULL, "payment_method_id" uuid NOT NULL, "amount" numeric(12,2) NOT NULL, "currency" character varying(10) NOT NULL DEFAULT 'USD', "exchange_rate" numeric(10,6), "original_amount" numeric(12,2), "fees" numeric(12,2) NOT NULL DEFAULT '0', "net_amount" numeric(12,2) NOT NULL, "status" "public"."payout_status_enum" NOT NULL DEFAULT 'pending', "requested_at" TIMESTAMP NOT NULL DEFAULT now(), "processed_at" TIMESTAMP, "recipient_name" character varying(255) NOT NULL, "recipient_email" character varying(255) NOT NULL, "recipient_account_info" text, "processor" character varying(100), "approved_by" uuid, "approved_at" TIMESTAMP, "rejected_by" uuid, "rejected_at" TIMESTAMP, "rejection_reason" text, "external_transaction_id" character varying(255), "batch_id" character varying(100), "verification_status" character varying(50) NOT NULL DEFAULT 'pending', "verification_attempts" integer NOT NULL DEFAULT '0', "verified_at" TIMESTAMP, "retry_count" integer NOT NULL DEFAULT '0', "last_retry_at" TIMESTAMP, "next_retry_at" TIMESTAMP, "max_retries" integer NOT NULL DEFAULT '3', "tax_withheld" numeric(12,2), "tax_reporting_id" character varying(100), "invoice_id" uuid, "notes" text, CONSTRAINT "UQ_211840ccc29f935f2a3edaf2b1c" UNIQUE ("payout_reference"), CONSTRAINT "REL_fd0fa21cb70ae7c8d9265b1202" UNIQUE ("invoice_id"), CONSTRAINT "PK_1cb73ce021dc6618a3818b0a474" PRIMARY KEY ("id")); COMMENT ON COLUMN "payout"."status" IS 'Current status of the payout'`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_211840ccc29f935f2a3edaf2b1" ON "payout" ("payout_reference") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_427d4bad2ecc35765c49f5ba2a" ON "payout" ("account_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_72f448b07c23f2ba9de622a3b8" ON "payout" ("payment_method_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_f413d0c2c7317ebc2d776c1985" ON "payout" ("status") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_0017e89628d3e0f80249858c03" ON "payout" ("requested_at") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_77eb96a560c356c44d317f72e3" ON "payout" ("external_transaction_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_2e42d67d79e286188a04a6c42a" ON "payout" ("batch_id") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "payout" IS 'Tracks instructor withdrawals and revenue payouts'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."account_status_enum" AS ENUM('active', 'inactive', 'blocked', 'pending_verification')`,
		);
		await queryRunner.query(
			`CREATE TABLE "account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "instructor_profile_id" uuid NOT NULL, "balance" numeric(12,2) NOT NULL DEFAULT '0', "pendingBalance" numeric(12,2) NOT NULL DEFAULT '0', "currency" character varying(10) NOT NULL DEFAULT 'USD', "payout_method_id" uuid, "status" "public"."account_status_enum" NOT NULL DEFAULT 'pending_verification', CONSTRAINT "UQ_e0d67786b6d471d51bf2f8fa3cb" UNIQUE ("instructor_profile_id"), CONSTRAINT "REL_e0d67786b6d471d51bf2f8fa3c" UNIQUE ("instructor_profile_id"), CONSTRAINT "PK_54115ee388cdb6d86bb4bf5b2ea" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "account" IS 'Tracks financial balances for instructors'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."transaction_type_enum" AS ENUM('credit', 'debit')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."transaction_category_enum" AS ENUM('course_sale', 'payout', 'refund', 'commission', 'withdrawal', 'deposit')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."transaction_status_enum" AS ENUM('pending', 'completed', 'failed', 'cancelled')`,
		);
		await queryRunner.query(
			`CREATE TABLE "transaction" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "transaction_id" character varying(100) NOT NULL, "account_id" uuid NOT NULL, "payout_id" uuid, "order_id" uuid, "type" "public"."transaction_type_enum" NOT NULL, "category" "public"."transaction_category_enum" NOT NULL, "amount" numeric(12,2) NOT NULL, "currency" character varying(10) NOT NULL DEFAULT 'USD', "exchange_rate" numeric(10,6), "status" "public"."transaction_status_enum" NOT NULL DEFAULT 'pending', "transaction_date" TIMESTAMP NOT NULL DEFAULT now(), "description" character varying(500), "balance_before" numeric(12,2), "balance_after" numeric(12,2), "gateway_transaction_id" character varying(255), "gateway_name" character varying(100), "gateway_fee" numeric(12,2), "processed_by" uuid, "approved_by" uuid, "rejected_by" uuid, "rejection_reason" text, "reconciled_at" TIMESTAMP, "reconciliation_reference" character varying(255), "is_reconciled" boolean NOT NULL DEFAULT false, "metadata" text, "tags" text, CONSTRAINT "UQ_6e02e5a0a6a7400e1c944d1e946" UNIQUE ("transaction_id"), CONSTRAINT "PK_89eadb93a89810556e1cbcd6ab9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_6e02e5a0a6a7400e1c944d1e94" ON "transaction" ("transaction_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_e2652fa8c16723c83a00fb9b17" ON "transaction" ("account_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_0ee23a999ee91945b4f109bfe1" ON "transaction" ("payout_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_9011283056620f5eaa7ad74cef" ON "transaction" ("order_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_cce9f3db01ff7df5db4d337869" ON "transaction" ("type") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_b6370d82559972826e2b0c2d4a" ON "transaction" ("category") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_63f749fc7f7178ae1ad85d3b95" ON "transaction" ("status") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_dee8ce6b790612654dc55962b0" ON "transaction" ("transaction_date") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_95073db9f82c5567b9e7b66d5c" ON "transaction" ("gateway_transaction_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a7b5fa11509e6ce112d5d353b1" ON "transaction" ("gateway_name") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_72f49752d596580c19f50813d9" ON "transaction" ("reconciliation_reference") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_e15d64e9bf67e3520745b3f9cb" ON "transaction" ("is_reconciled") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "transaction" IS 'Tracks all financial movements in the platform'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."order_status_enum" AS ENUM('pending', 'processing', 'confirmed', 'paid', 'completed', 'cancelled', 'refunded', 'failed')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."order_fulfillment_status_enum" AS ENUM('unfulfilled', 'partially_fulfilled', 'fulfilled', 'returned')`,
		);
		await queryRunner.query(
			`CREATE TABLE "order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "order_number" character varying(50) NOT NULL, "user_id" uuid NOT NULL, "total_amount" numeric(12,2) NOT NULL, "subtotal" numeric(12,2) NOT NULL, "tax_amount" numeric(12,2) NOT NULL DEFAULT '0', "discount_amount" numeric(12,2) NOT NULL DEFAULT '0', "currency" character varying(10) NOT NULL DEFAULT 'USD', "status" "public"."order_status_enum" NOT NULL DEFAULT 'pending', "payment_status" character varying(50) NOT NULL DEFAULT 'pending', "fulfillment_status" "public"."order_fulfillment_status_enum" NOT NULL DEFAULT 'unfulfilled', "order_date" TIMESTAMP NOT NULL DEFAULT now(), "paid_at" TIMESTAMP, "cancelled_at" TIMESTAMP, "cancelled_reason" text, "refunded_at" TIMESTAMP, "refunded_amount" numeric(12,2), "refund_reason" text, "billing_address" text, "shipping_address" text, "notes" text, "admin_notes" text, "ip_address" character varying(45), "user_agent" text, CONSTRAINT "UQ_f9180f384353c621e8d0c414c14" UNIQUE ("order_number"), CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_f9180f384353c621e8d0c414c1" ON "order" ("order_number") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_199e32a02ddc0f47cd93181d8f" ON "order" ("user_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_7a9573d6a1fb982772a9123320" ON "order" ("status") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_f003c55a1c609824b81e361d0e" ON "order" ("payment_status") `,
		);
		await queryRunner.query(`COMMENT ON TABLE "order" IS 'Any order the user makes'`);
		await queryRunner.query(
			`CREATE TYPE "public"."payment_status_enum" AS ENUM('pending', 'completed', 'canceled')`,
		);
		await queryRunner.query(
			`CREATE TABLE "payment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "status" "public"."payment_status_enum" NOT NULL DEFAULT 'pending', "amount" double precision NOT NULL, "order_id" uuid NOT NULL, "payment_date" TIMESTAMP NOT NULL, "payment_method_id" uuid NOT NULL, CONSTRAINT "REL_f5221735ace059250daac9d980" UNIQUE ("order_id"), CONSTRAINT "PK_fcaec7df5adf9cac408c686b2ab" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "payment" IS 'Any payment performed on the platform'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."payment_method_provider_enum" AS ENUM('Orange Money', 'MTN Money', 'Moov Money', 'Wave', 'Stripe', 'Djamo', 'Push', 'Paypal', 'Bank Transfer')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."payment_method_type_enum" AS ENUM('Credit Card', 'Mobile Money', 'Transfer')`,
		);
		await queryRunner.query(
			`CREATE TABLE "payment_method" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "provider" "public"."payment_method_provider_enum" NOT NULL, "type" "public"."payment_method_type_enum" NOT NULL, "is_activated" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_7744c2b2dd932c9cf42f2b9bc3a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "payment_method" IS 'any available payment method in user country'`,
		);
		await queryRunner.query(
			`CREATE TABLE "country_payment_method" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "payment_method_id" uuid NOT NULL, "country_id" uuid NOT NULL, CONSTRAINT "PK_ea6d16c44ec138f7f8ff4880463" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_7d166e784ecbdd9f1306b39a33" ON "country_payment_method" ("payment_method_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_52397e23ea4905a99b333448c9" ON "country_payment_method" ("country_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_723d0ce0802ef21a9b33299ddf" ON "country_payment_method" ("payment_method_id", "country_id") `,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."activity_log_action_enum" AS ENUM('CREATED', 'UPDATED', 'DELETED', 'VIEWED', 'LOGGED_IN', 'LOGGED_OUT', 'PASSWORD_CHANGED', 'EMAIL_VERIFIED', 'FAILED_LOGIN', 'ACCOUNT_LOCKED', 'ACCOUNT_UNLOCKED', 'PERMISSION_CHANGED', 'DATA_EXPORTED')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."activity_log_actor_type_enum" AS ENUM('USER', 'SYSTEM', 'ADMIN', 'INSTRUCTOR', 'AI_AGENT')`,
		);
		await queryRunner.query(
			`CREATE TABLE "activity_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "subject" character varying(100) NOT NULL, "country_id" uuid NOT NULL, "subject_id" uuid NOT NULL, "action" "public"."activity_log_action_enum" NOT NULL, "timestamp" TIMESTAMP NOT NULL DEFAULT now(), "metadata" jsonb, "country_name" character varying(255) NOT NULL, "actor_id" uuid, "actor_type" "public"."activity_log_actor_type_enum" NOT NULL, "device" character varying(255), "user_agent" character varying(255), CONSTRAINT "PK_067d761e2956b77b14e534fd6f1" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a0b91bbf3cdd17e7783a35e918" ON "activity_log" ("country_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_03930d2059485f3ad692debd02" ON "activity_log" ("subject", "subject_id") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "activity_log" IS 'Logs user and system activities for auditing'`,
		);
		await queryRunner.query(
			`CREATE TABLE "country" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(100), "name_local" character varying(100), "code" character(2), "area_sq_km" double precision, "continent" character varying(50), "region" character varying(100), "capital_name" character varying(100), "capital_latitude" double precision, "capital_longitude" double precision, "currency" character varying(100) DEFAULT 'USD', "currency_local" character varying(100), "currency_code" character(3), "currency_symbol" character varying(10), "currency_numeric" integer, "currency_subunit_value" integer, "currency_subunit_name" character varying(50), "flag" character varying(10), "is_landlocked" boolean NOT NULL DEFAULT true, "postal_code_format" character varying(255), "postal_code_regex" character varying(255), "iso_3166_1_numeric" integer, "iso_3166_1_alpha2" character(2), "iso_3166_1_alpha3" character(3), "tld" character varying(10), "vehicle_code" character varying(10), CONSTRAINT "PK_bf6e37c231c4f4ea56dcd887269" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(`COMMENT ON TABLE "country" IS 'country table'`);
		await queryRunner.query(
			`CREATE TABLE "country_supported_language" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "country_id" uuid NOT NULL, "language_id" uuid NOT NULL, CONSTRAINT "UQ_9cf1e9dfde51ad7c1f8815079e3" UNIQUE ("country_id", "language_id"), CONSTRAINT "PK_109bcb22943fe06cde705935e06" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "country_supported_language" IS 'Any language spoken in a country'`,
		);
		await queryRunner.query(
			`CREATE TABLE "course_subtitle_supported_language" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "is_default" boolean NOT NULL DEFAULT 'false', "course_id" uuid, "source_language_id" uuid, "target_language_id" uuid, CONSTRAINT "REL_2ea56d88e83b0c6177c11994a1" UNIQUE ("source_language_id"), CONSTRAINT "PK_563148ce4852c8d8e02f81aaf19" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "course_subtitle_supported_language" IS 'Any supported language for course subtitles'`,
		);
		await queryRunner.query(
			`CREATE TABLE "supported_language" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(100) NOT NULL, "name_local" character varying(100) NOT NULL, "iso_639_1" character(3) NOT NULL, "iso_639_2" character(3) NOT NULL, "iso_639_3" character(3) NOT NULL, CONSTRAINT "PK_37cdbfa868877c8373215bb2a40" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "supported_language" IS 'Any supported language the plateform use'`,
		);
		await queryRunner.query(
			`CREATE TABLE "course_supported_language" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "is_default" boolean NOT NULL DEFAULT false, "language_id" uuid NOT NULL, "course_id" uuid NOT NULL, CONSTRAINT "PK_b5f1b9f529664738de58660de0c" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "course_supported_language" IS 'Any language that is understandable for the teacher who make the course'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."course_status_enum" AS ENUM('draft', 'pending_review', 'published', 'archived', 'suspended')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."course_level_enum" AS ENUM('beginner', 'intermediate', 'advanced', 'expert', 'all_levels')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."course_access_type_enum" AS ENUM('lifetime', 'subscription', 'time_limited')`,
		);
		await queryRunner.query(
			`CREATE TABLE "course" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(255) NOT NULL, "slug" character varying(500) NOT NULL, "description" text NOT NULL, "short_description" character varying(500), "price" numeric(12,2) NOT NULL DEFAULT '0', "currency" character varying(10) NOT NULL DEFAULT 'USD', "sale_price" numeric(12,2), "is_free" boolean NOT NULL DEFAULT false, "status" "public"."course_status_enum" NOT NULL DEFAULT 'draft', "is_published" boolean NOT NULL DEFAULT false, "published_at" TIMESTAMP, "archived_at" TIMESTAMP, "level" "public"."course_level_enum" NOT NULL DEFAULT 'all_levels', "duration" bigint NOT NULL, "total_lessons" integer NOT NULL DEFAULT '0', "total_sections" integer NOT NULL DEFAULT '0', "video_url" character varying(500), "thumbnail_url" character varying(500) NOT NULL, "preview_url" character varying(500), "enrollment_count" integer NOT NULL DEFAULT '0', "active_students" integer NOT NULL DEFAULT '0', "completion_rate" numeric(5,2) NOT NULL DEFAULT '0', "average_rating" numeric(3,2) NOT NULL DEFAULT '0', "total_reviews" integer NOT NULL DEFAULT '0', "total_revenue" numeric(12,2) NOT NULL DEFAULT '0', "tags" text, "category" character varying(100), "subcategory" character varying(100), "meta_title" character varying(255), "meta_description" text, "keywords" text, "requirements" text, "what_you_will_learn" text, "target_audience" text, "has_certificate" boolean NOT NULL DEFAULT false, "certificate_id" uuid, "access_type" "public"."course_access_type_enum" NOT NULL DEFAULT 'lifetime', "access_duration" integer, "requires_approval" boolean NOT NULL DEFAULT false, "max_students" integer, "quality_score" numeric(5,2), "last_reviewed_at" TIMESTAMP, "reviewed_by" uuid, "default_language" character varying(10) NOT NULL DEFAULT 'en', "available_languages" text, "supported_language_id" uuid, "subtitle_language_id" uuid, "discount_id" uuid, "instructor_profile_id" uuid, CONSTRAINT "UQ_a101f48e5045bcf501540a4a5b8" UNIQUE ("slug"), CONSTRAINT "PK_bf95180dd756fd204fb01ce4916" PRIMARY KEY ("id")); COMMENT ON COLUMN "course"."duration" IS 'Duration in seconds'; COMMENT ON COLUMN "course"."access_duration" IS 'Days of access for time-limited courses'`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a101f48e5045bcf501540a4a5b" ON "course" ("slug") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a0c2bcb10f0e9443ab1427d711" ON "course" ("is_free") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_baccb82c6179dca139f6b8c768" ON "course" ("status") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_5a805c442783e6b16886ac75e3" ON "course" ("is_published") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_ed26f5fd557b8fd57cc5db32e7" ON "course" ("level") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_1bbd38968b7ceca0726aa08af1" ON "course" ("category") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_82f723b9dc7880b1d84dfbab51" ON "course" ("instructor_profile_id") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "course" IS 'Any course that can be presented to learners'`,
		);
		await queryRunner.query(
			`CREATE TABLE "user_course" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "certificate_id" uuid, "user_id" uuid, "course_id" uuid, CONSTRAINT "REL_6ca8236cb0cdb8fe5e54dde7b3" UNIQUE ("certificate_id"), CONSTRAINT "PK_10687f04aeb9fbcb6a6c744ef73" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(`COMMENT ON TABLE "user_course" IS 'selected course by user'`);
		await queryRunner.query(
			`CREATE TYPE "public"."certificate_certificate_type_enum_enum" AS ENUM('completion', 'achievement', 'participation', 'proficiency')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."certificate_certificate_level_enum_enum" AS ENUM('beginner', 'intermediate', 'advanced', 'expert')`,
		);
		await queryRunner.query(
			`CREATE TABLE "certificate" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "signature" text NOT NULL, "certificate_type_enum" "public"."certificate_certificate_type_enum_enum" NOT NULL, "certificate_level_enum" "public"."certificate_certificate_level_enum_enum" NOT NULL, CONSTRAINT "PK_8daddfc65f59e341c2bbc9c9e43" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "certificate" IS 'Certificate attached to a course'`,
		);
		await queryRunner.query(
			`CREATE TABLE "user_certificate" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "user_id" uuid, "certificate_id" uuid, "expire_in" TIMESTAMP, "delivered_at" TIMESTAMP, CONSTRAINT "PK_52423baef0f83116cd08ad6a61a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "user_certificate" IS 'Certificate given to the user after participating and finished course'`,
		);
		await queryRunner.query(
			`CREATE TABLE "admin_role" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(120) NOT NULL, "description" text, CONSTRAINT "UQ_64731f1d2dc5072a911fd206ac3" UNIQUE ("name"), CONSTRAINT "PK_fd32421f2d93414e46a8fcfd86b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_64731f1d2dc5072a911fd206ac" ON "admin_role" ("name") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "admin_role" IS 'Department-level administrative roles'`,
		);
		await queryRunner.query(
			`CREATE TABLE "permission" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(150) NOT NULL, "description" text, CONSTRAINT "UQ_240853a0c3353c25fb12434ad33" UNIQUE ("name"), CONSTRAINT "PK_3b8b97af9d9d8807e41e6f48362" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "permission" IS 'RBAC permissions applied to roles'`,
		);
		await queryRunner.query(
			`CREATE TABLE "role" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(100) NOT NULL, "description" text, CONSTRAINT "UQ_ae4578dcaed5adff96595e61660" UNIQUE ("name"), CONSTRAINT "PK_b36bcfe02fc8de3c57a8b2391c2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_ae4578dcaed5adff96595e6166" ON "role" ("name") `,
		);
		await queryRunner.query(`COMMENT ON TABLE "role" IS 'Base RBAC roles for platform users'`);
		await queryRunner.query(
			`CREATE TABLE "admin_profile" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "first_name" character varying(255) NOT NULL, "last_name" character varying(255) NOT NULL, "phone_number" character varying(20), "profile_picture_url" character varying(500), "job_title" character varying(100), "department" character varying(100), "metadata" jsonb, "user_id" uuid, CONSTRAINT "REL_f7992798d28e39b5d992c541f4" UNIQUE ("user_id"), CONSTRAINT "PK_bc784ca31eb1821ba53980ca23d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "admin_profile" IS 'Internal metadata for administrative staff linked to a user'`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."user_school_level_enum" AS ENUM('early_childhood', 'primary', 'lower_secondary', 'upper_secondary', 'post_secondary', 'undergraduate', 'postgraduate', 'professional', 'lifelong_learning')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."user_activation_status_enum" AS ENUM('active', 'activated', 'blocked', 'on_hold', 'deactivated', 'inactive', 'suspended', 'deleted')`,
		);
		await queryRunner.query(
			`CREATE TYPE "public"."user_subscription_status_enum" AS ENUM('active', 'expired', 'cancelled', 'paused', 'trial')`,
		);
		await queryRunner.query(
			`CREATE TABLE "user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "first_name" character varying(255) NOT NULL, "last_name" character varying(100) NOT NULL, "user_name" character varying(25) NOT NULL, "email" character varying(255) NOT NULL, "password" character varying(255) NOT NULL, "date_of_birth" date NOT NULL, "profile_picture_url" character varying(500), "bio" text, "phone_number" character varying(20), "preferred_language" character varying(10) NOT NULL DEFAULT 'en', "country_id" uuid NOT NULL, "timezone" character varying(100) NOT NULL DEFAULT 'UTC', "school_level" "public"."user_school_level_enum" NOT NULL, "email_verified" boolean NOT NULL DEFAULT false, "email_verified_at" TIMESTAMP, "phone_verified" boolean NOT NULL DEFAULT false, "two_factor_enabled" boolean NOT NULL DEFAULT false, "last_login_at" TIMESTAMP, "login_count" integer NOT NULL DEFAULT '0', "password_changed_at" TIMESTAMP, "activation_status" "public"."user_activation_status_enum" NOT NULL DEFAULT 'active', "subscription_plan_id" uuid, "subscription_status" "public"."user_subscription_status_enum", "subscription_start_date" TIMESTAMP, "subscription_end_date" TIMESTAMP, "total_courses_enrolled" integer NOT NULL DEFAULT '0', "total_courses_completed" integer NOT NULL DEFAULT '0', "total_certificates" integer NOT NULL DEFAULT '0', "total_learning_hours" numeric(10,2) NOT NULL DEFAULT '0', "average_score" numeric(5,2) NOT NULL DEFAULT '0', "last_active_at" TIMESTAMP, "total_points" integer NOT NULL DEFAULT '0', "level" integer NOT NULL DEFAULT '1', "streak" integer NOT NULL DEFAULT '0', "badges" text, "notification_preferences" text, "privacy_settings" text, "learning_goals" text, "referral_code" character varying(50), "referred_by" uuid, "total_referrals" integer NOT NULL DEFAULT '0', "gdpr_consent" boolean NOT NULL DEFAULT false, "gdpr_consent_date" TIMESTAMP, "marketing_consent" boolean NOT NULL DEFAULT false, "terms_accepted_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_d34106f8ec1ebaf66f4f8609dd6" UNIQUE ("user_name"), CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "UQ_b3a2ab3d9733917ef876376be38" UNIQUE ("referral_code"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_d34106f8ec1ebaf66f4f8609dd" ON "user" ("user_name") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_e12875dfb3b1d92d7d7c5377e2" ON "user" ("email") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_b89cdc0829042ce01f20140ece" ON "user" ("country_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_2498468a87a5c7a716f5adbd91" ON "user" ("last_login_at") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_2796c707413bedeb0b1bb6c99d" ON "user" ("activation_status") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a8c42192f3c647cba03e5cc25c" ON "user" ("last_active_at") `,
		);
		await queryRunner.query(`COMMENT ON TABLE "user" IS 'Any user who use the plateform'`);
		await queryRunner.query(
			`CREATE TYPE "public"."api_key_service_type_enum" AS ENUM('SCHEDULER', 'AI_AGENT', 'WEBHOOK', 'INTEGRATION', 'INTERNAL_SERVICE')`,
		);
		await queryRunner.query(
			`CREATE TABLE "api_key" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "key" character varying(64) NOT NULL, "name" character varying(255) NOT NULL, "description" text, "service_type" "public"."api_key_service_type_enum" NOT NULL, "permissions" text NOT NULL DEFAULT '', "is_active" boolean NOT NULL DEFAULT true, "expires_at" TIMESTAMP, "last_used_at" TIMESTAMP, "last_used_ip" character varying(45), "created_by" uuid, "metadata" jsonb, CONSTRAINT "UQ_fb080786c16de6ace7ed0b69f7d" UNIQUE ("key"), CONSTRAINT "PK_b1bd840641b8acbaad89c3d8d11" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_859aa10a63837b088fcdb7507c" ON "api_key" ("service_type") `,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_fb080786c16de6ace7ed0b69f7" ON "api_key" ("key") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "api_key" IS 'API keys for service authentication'`,
		);
		await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "config"`);
		await queryRunner.query(
			`CREATE TYPE "config"."feature_scope_enum" AS ENUM('user_level', 'region_level', 'country_level', 'global', 'random')`,
		);
		await queryRunner.query(
			`CREATE TYPE "config"."feature_state_enum" AS ENUM('deprecated', 'beta', 'stable', 'experimental', 'removed')`,
		);
		await queryRunner.query(
			`CREATE TYPE "config"."feature_type_enum" AS ENUM('permission', 'release', 'operational', 'infrastructure', 'ops_safety')`,
		);
		await queryRunner.query(
			`CREATE TABLE "config"."feature" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "key" character varying NOT NULL, "scope" "config"."feature_scope_enum" NOT NULL, "state" "config"."feature_state_enum" NOT NULL, "type" "config"."feature_type_enum" NOT NULL, "enabled" boolean NOT NULL DEFAULT false, "description" text, CONSTRAINT "PK_03930932f909ca4be8e33d16a2d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_d4c0dcbc7a2c14e22d840761db" ON "config"."feature" ("key") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_41c4d85d40dac957165301a4be" ON "config"."feature" ("scope") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_c4cbf108d678c65a6ce3448ce1" ON "config"."feature" ("state") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_3046d08f0766d4e44ad6e0c730" ON "config"."feature" ("type") `,
		);
		await queryRunner.query(
			`COMMENT ON TABLE "config"."feature" IS 'Feature toggles for application functionalities'`,
		);
		await queryRunner.query(
			`CREATE TABLE "instructor_badge" ("badge_id" uuid NOT NULL, "instructor_profile_id" uuid NOT NULL, CONSTRAINT "PK_b081a878436f4b9e627383ae823" PRIMARY KEY ("badge_id", "instructor_profile_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_6115fa8ac982249ded40eb8b8d" ON "instructor_badge" ("badge_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_d1ab574b36f93402de25c528ef" ON "instructor_badge" ("instructor_profile_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "instructor_languages" ("instructor_profile_id" uuid NOT NULL, "language_id" uuid NOT NULL, CONSTRAINT "PK_ec7a2fe8af6992828aebc887882" PRIMARY KEY ("instructor_profile_id", "language_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_58e3d4520a879aa1cf8c8855e1" ON "instructor_languages" ("instructor_profile_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_ab4ebea970a5fc7e4dcd398ba0" ON "instructor_languages" ("language_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "instructor_students" ("instructor_profile_id" uuid NOT NULL, "student_id" uuid NOT NULL, CONSTRAINT "PK_fe28c6780ad85c74865615ee3a7" PRIMARY KEY ("instructor_profile_id", "student_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_2738409c6bc02bd68fbf406807" ON "instructor_students" ("instructor_profile_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_3beae5b73fdab5ecea4c082326" ON "instructor_students" ("student_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "instructor_followers" ("instructor_profile_id" uuid NOT NULL, "follower_id" uuid NOT NULL, CONSTRAINT "PK_26b0525376f2d1f7224807ccf53" PRIMARY KEY ("instructor_profile_id", "follower_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_fa1ec4a40730392f198e371fd3" ON "instructor_followers" ("instructor_profile_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_7f377604eb92857b607b655e23" ON "instructor_followers" ("follower_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "user_admin_roles" ("admin_role_id" uuid NOT NULL, "user_id" uuid NOT NULL, CONSTRAINT "PK_3e5a635f00c45b940e0f1c3b622" PRIMARY KEY ("admin_role_id", "user_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_de1649a682ee96315f57130866" ON "user_admin_roles" ("admin_role_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_99efabac33102e0b75f14742fb" ON "user_admin_roles" ("user_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "admin_role_permissions" ("admin_role_id" uuid NOT NULL, "permission_id" uuid NOT NULL, CONSTRAINT "PK_f5801b8442078efef3999d134e2" PRIMARY KEY ("admin_role_id", "permission_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_0bf9be8704deb3304eb3c55e6a" ON "admin_role_permissions" ("admin_role_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_7ca3d817a2f2d7cb54d77a913c" ON "admin_role_permissions" ("permission_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "role_permissions" ("role_id" uuid NOT NULL, "permission_id" uuid NOT NULL, CONSTRAINT "PK_25d24010f53bb80b78e412c9656" PRIMARY KEY ("role_id", "permission_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_178199805b901ccd220ab7740e" ON "role_permissions" ("role_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_17022daf3f885f7d35423e9971" ON "role_permissions" ("permission_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "user_roles" ("user_id" uuid NOT NULL, "role_id" uuid NOT NULL, CONSTRAINT "PK_23ed6f04fe43066df08379fd034" PRIMARY KEY ("user_id", "role_id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_87b8888186ca9769c960e92687" ON "user_roles" ("user_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_b23c65e50a758245a33ee35fda" ON "user_roles" ("role_id") `,
		);
		await queryRunner.query(
			`ALTER TABLE "country_course" ADD CONSTRAINT "FK_course" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_course" ADD CONSTRAINT "FK_country" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "taxe" ADD CONSTRAINT "FK_taxe_country" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_order" ADD CONSTRAINT "FK_course_order" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_order" ADD CONSTRAINT "FK_order_item" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_order" ADD CONSTRAINT "FK_course_taxe" FOREIGN KEY ("taxe_id") REFERENCES "taxe"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_order" ADD CONSTRAINT "FK_order_discount" FOREIGN KEY ("discount_id") REFERENCES "discount"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_quiz" ADD CONSTRAINT "fk_user_quiz_user" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_quiz" ADD CONSTRAINT "fk_user_quiz_quiz" FOREIGN KEY ("quiz_id") REFERENCES "quiz"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "quiz" ADD CONSTRAINT "fk_quiz_instructor_profile" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "quiz" ADD CONSTRAINT "fk_quiz_course" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_profile" ADD CONSTRAINT "fk_instructor_profile_user" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_profile" ADD CONSTRAINT "fk_instructor_profile_country" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "invoice" ADD CONSTRAINT "FK_order_invoice" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "payout" ADD CONSTRAINT "FK_427d4bad2ecc35765c49f5ba2a4" FOREIGN KEY ("account_id") REFERENCES "account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "payout" ADD CONSTRAINT "FK_72f448b07c23f2ba9de622a3b8a" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "payout" ADD CONSTRAINT "FK_fd0fa21cb70ae7c8d9265b12020" FOREIGN KEY ("invoice_id") REFERENCES "invoice"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "account" ADD CONSTRAINT "fk_account_instructor_profile" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "transaction" ADD CONSTRAINT "FK_e2652fa8c16723c83a00fb9b17e" FOREIGN KEY ("account_id") REFERENCES "account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "transaction" ADD CONSTRAINT "FK_0ee23a999ee91945b4f109bfe1a" FOREIGN KEY ("payout_id") REFERENCES "payout"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "transaction" ADD CONSTRAINT "FK_9011283056620f5eaa7ad74cef6" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "order" ADD CONSTRAINT "FK_user_order" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "payment" ADD CONSTRAINT "FK_order_payment" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "payment" ADD CONSTRAINT "FK_payment_method_payment" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_payment_method" ADD CONSTRAINT "FK_country_payment_method" FOREIGN KEY ("payment_method_id") REFERENCES "payment_method"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_payment_method" ADD CONSTRAINT "FK_payment_method_country" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "activity_log" ADD CONSTRAINT "fk_activity_log_country" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_supported_language" ADD CONSTRAINT "FK_02aaa1f9a4e51374028d6d95d0d" FOREIGN KEY ("language_id") REFERENCES "supported_language"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_supported_language" ADD CONSTRAINT "FK_7155527d79d5249d01cb8537edb" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_subtitle_supported_language" ADD CONSTRAINT "fk_course_subtitle" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_subtitle_supported_language" ADD CONSTRAINT "fk_subtitle_source_language" FOREIGN KEY ("source_language_id") REFERENCES "supported_language"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_subtitle_supported_language" ADD CONSTRAINT "fk_subtitle_target_language" FOREIGN KEY ("target_language_id") REFERENCES "supported_language"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_supported_language" ADD CONSTRAINT "fk_course" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_supported_language" ADD CONSTRAINT "fk_supported_language" FOREIGN KEY ("language_id") REFERENCES "supported_language"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "course" ADD CONSTRAINT "fk_course_instructor_profile" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_course" ADD CONSTRAINT "FK_6ca8236cb0cdb8fe5e54dde7b37" FOREIGN KEY ("certificate_id") REFERENCES "certificate"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_course" ADD CONSTRAINT "FK_user" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_course" ADD CONSTRAINT "FK_user_course" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_certificate" ADD CONSTRAINT "FK_d864923e83d81c7be1686664788" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_certificate" ADD CONSTRAINT "FK_444b24df3b05cf4853a57da1ec9" FOREIGN KEY ("certificate_id") REFERENCES "certificate"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "admin_profile" ADD CONSTRAINT "fk_admin_profile_user" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user" ADD CONSTRAINT "fk_user_country" FOREIGN KEY ("country_id") REFERENCES "country"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_badge" ADD CONSTRAINT "FK_6115fa8ac982249ded40eb8b8d4" FOREIGN KEY ("badge_id") REFERENCES "badge"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_badge" ADD CONSTRAINT "FK_d1ab574b36f93402de25c528ef9" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_languages" ADD CONSTRAINT "FK_58e3d4520a879aa1cf8c8855e16" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_languages" ADD CONSTRAINT "FK_ab4ebea970a5fc7e4dcd398ba07" FOREIGN KEY ("language_id") REFERENCES "supported_language"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_students" ADD CONSTRAINT "FK_2738409c6bc02bd68fbf4068072" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_students" ADD CONSTRAINT "FK_3beae5b73fdab5ecea4c0823269" FOREIGN KEY ("student_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_followers" ADD CONSTRAINT "FK_fa1ec4a40730392f198e371fd30" FOREIGN KEY ("instructor_profile_id") REFERENCES "instructor_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_followers" ADD CONSTRAINT "FK_7f377604eb92857b607b655e235" FOREIGN KEY ("follower_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_admin_roles" ADD CONSTRAINT "FK_de1649a682ee96315f571308662" FOREIGN KEY ("admin_role_id") REFERENCES "admin_role"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_admin_roles" ADD CONSTRAINT "FK_99efabac33102e0b75f14742fb2" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "admin_role_permissions" ADD CONSTRAINT "FK_0bf9be8704deb3304eb3c55e6a0" FOREIGN KEY ("admin_role_id") REFERENCES "admin_role"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "admin_role_permissions" ADD CONSTRAINT "FK_7ca3d817a2f2d7cb54d77a913c6" FOREIGN KEY ("permission_id") REFERENCES "permission"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_178199805b901ccd220ab7740ec" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_17022daf3f885f7d35423e9971e" FOREIGN KEY ("permission_id") REFERENCES "permission"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_87b8888186ca9769c960e926870" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_b23c65e50a758245a33ee35fda1" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_b23c65e50a758245a33ee35fda1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_87b8888186ca9769c960e926870"`,
		);
		await queryRunner.query(
			`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_17022daf3f885f7d35423e9971e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_178199805b901ccd220ab7740ec"`,
		);
		await queryRunner.query(
			`ALTER TABLE "admin_role_permissions" DROP CONSTRAINT "FK_7ca3d817a2f2d7cb54d77a913c6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "admin_role_permissions" DROP CONSTRAINT "FK_0bf9be8704deb3304eb3c55e6a0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_admin_roles" DROP CONSTRAINT "FK_99efabac33102e0b75f14742fb2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_admin_roles" DROP CONSTRAINT "FK_de1649a682ee96315f571308662"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_followers" DROP CONSTRAINT "FK_7f377604eb92857b607b655e235"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_followers" DROP CONSTRAINT "FK_fa1ec4a40730392f198e371fd30"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_students" DROP CONSTRAINT "FK_3beae5b73fdab5ecea4c0823269"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_students" DROP CONSTRAINT "FK_2738409c6bc02bd68fbf4068072"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_languages" DROP CONSTRAINT "FK_ab4ebea970a5fc7e4dcd398ba07"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_languages" DROP CONSTRAINT "FK_58e3d4520a879aa1cf8c8855e16"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_badge" DROP CONSTRAINT "FK_d1ab574b36f93402de25c528ef9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_badge" DROP CONSTRAINT "FK_6115fa8ac982249ded40eb8b8d4"`,
		);
		await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "fk_user_country"`);
		await queryRunner.query(
			`ALTER TABLE "admin_profile" DROP CONSTRAINT "fk_admin_profile_user"`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_certificate" DROP CONSTRAINT "FK_444b24df3b05cf4853a57da1ec9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "user_certificate" DROP CONSTRAINT "FK_d864923e83d81c7be1686664788"`,
		);
		await queryRunner.query(`ALTER TABLE "user_course" DROP CONSTRAINT "FK_user_course"`);
		await queryRunner.query(`ALTER TABLE "user_course" DROP CONSTRAINT "FK_user"`);
		await queryRunner.query(
			`ALTER TABLE "user_course" DROP CONSTRAINT "FK_6ca8236cb0cdb8fe5e54dde7b37"`,
		);
		await queryRunner.query(
			`ALTER TABLE "course" DROP CONSTRAINT "fk_course_instructor_profile"`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_supported_language" DROP CONSTRAINT "fk_supported_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_supported_language" DROP CONSTRAINT "fk_course"`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_subtitle_supported_language" DROP CONSTRAINT "fk_subtitle_target_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_subtitle_supported_language" DROP CONSTRAINT "fk_subtitle_source_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "course_subtitle_supported_language" DROP CONSTRAINT "fk_course_subtitle"`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_supported_language" DROP CONSTRAINT "FK_7155527d79d5249d01cb8537edb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_supported_language" DROP CONSTRAINT "FK_02aaa1f9a4e51374028d6d95d0d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "activity_log" DROP CONSTRAINT "fk_activity_log_country"`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_payment_method" DROP CONSTRAINT "FK_payment_method_country"`,
		);
		await queryRunner.query(
			`ALTER TABLE "country_payment_method" DROP CONSTRAINT "FK_country_payment_method"`,
		);
		await queryRunner.query(
			`ALTER TABLE "payment" DROP CONSTRAINT "FK_payment_method_payment"`,
		);
		await queryRunner.query(`ALTER TABLE "payment" DROP CONSTRAINT "FK_order_payment"`);
		await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_user_order"`);
		await queryRunner.query(
			`ALTER TABLE "transaction" DROP CONSTRAINT "FK_9011283056620f5eaa7ad74cef6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "transaction" DROP CONSTRAINT "FK_0ee23a999ee91945b4f109bfe1a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "transaction" DROP CONSTRAINT "FK_e2652fa8c16723c83a00fb9b17e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "account" DROP CONSTRAINT "fk_account_instructor_profile"`,
		);
		await queryRunner.query(
			`ALTER TABLE "payout" DROP CONSTRAINT "FK_fd0fa21cb70ae7c8d9265b12020"`,
		);
		await queryRunner.query(
			`ALTER TABLE "payout" DROP CONSTRAINT "FK_72f448b07c23f2ba9de622a3b8a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "payout" DROP CONSTRAINT "FK_427d4bad2ecc35765c49f5ba2a4"`,
		);
		await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT "FK_order_invoice"`);
		await queryRunner.query(
			`ALTER TABLE "instructor_profile" DROP CONSTRAINT "fk_instructor_profile_country"`,
		);
		await queryRunner.query(
			`ALTER TABLE "instructor_profile" DROP CONSTRAINT "fk_instructor_profile_user"`,
		);
		await queryRunner.query(`ALTER TABLE "quiz" DROP CONSTRAINT "fk_quiz_course"`);
		await queryRunner.query(`ALTER TABLE "quiz" DROP CONSTRAINT "fk_quiz_instructor_profile"`);
		await queryRunner.query(`ALTER TABLE "user_quiz" DROP CONSTRAINT "fk_user_quiz_quiz"`);
		await queryRunner.query(`ALTER TABLE "user_quiz" DROP CONSTRAINT "fk_user_quiz_user"`);
		await queryRunner.query(`ALTER TABLE "course_order" DROP CONSTRAINT "FK_order_discount"`);
		await queryRunner.query(`ALTER TABLE "course_order" DROP CONSTRAINT "FK_course_taxe"`);
		await queryRunner.query(`ALTER TABLE "course_order" DROP CONSTRAINT "FK_order_item"`);
		await queryRunner.query(`ALTER TABLE "course_order" DROP CONSTRAINT "FK_course_order"`);
		await queryRunner.query(`ALTER TABLE "taxe" DROP CONSTRAINT "FK_taxe_country"`);
		await queryRunner.query(`ALTER TABLE "country_course" DROP CONSTRAINT "FK_country"`);
		await queryRunner.query(`ALTER TABLE "country_course" DROP CONSTRAINT "FK_course"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_b23c65e50a758245a33ee35fda"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_87b8888186ca9769c960e92687"`);
		await queryRunner.query(`DROP TABLE "user_roles"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_17022daf3f885f7d35423e9971"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_178199805b901ccd220ab7740e"`);
		await queryRunner.query(`DROP TABLE "role_permissions"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_7ca3d817a2f2d7cb54d77a913c"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_0bf9be8704deb3304eb3c55e6a"`);
		await queryRunner.query(`DROP TABLE "admin_role_permissions"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_99efabac33102e0b75f14742fb"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_de1649a682ee96315f57130866"`);
		await queryRunner.query(`DROP TABLE "user_admin_roles"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_7f377604eb92857b607b655e23"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_fa1ec4a40730392f198e371fd3"`);
		await queryRunner.query(`DROP TABLE "instructor_followers"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_3beae5b73fdab5ecea4c082326"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_2738409c6bc02bd68fbf406807"`);
		await queryRunner.query(`DROP TABLE "instructor_students"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_ab4ebea970a5fc7e4dcd398ba0"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_58e3d4520a879aa1cf8c8855e1"`);
		await queryRunner.query(`DROP TABLE "instructor_languages"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_d1ab574b36f93402de25c528ef"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_6115fa8ac982249ded40eb8b8d"`);
		await queryRunner.query(`DROP TABLE "instructor_badge"`);
		await queryRunner.query(`COMMENT ON TABLE "config"."feature" IS NULL`);
		await queryRunner.query(`DROP INDEX "config"."IDX_3046d08f0766d4e44ad6e0c730"`);
		await queryRunner.query(`DROP INDEX "config"."IDX_c4cbf108d678c65a6ce3448ce1"`);
		await queryRunner.query(`DROP INDEX "config"."IDX_41c4d85d40dac957165301a4be"`);
		await queryRunner.query(`DROP INDEX "config"."IDX_d4c0dcbc7a2c14e22d840761db"`);
		await queryRunner.query(`DROP TABLE "config"."feature"`);
		await queryRunner.query(`DROP TYPE "config"."feature_type_enum"`);
		await queryRunner.query(`DROP TYPE "config"."feature_state_enum"`);
		await queryRunner.query(`DROP TYPE "config"."feature_scope_enum"`);
		await queryRunner.query(`DROP SCHEMA IF EXISTS "config"`);
		await queryRunner.query(`COMMENT ON TABLE "api_key" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_fb080786c16de6ace7ed0b69f7"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_859aa10a63837b088fcdb7507c"`);
		await queryRunner.query(`DROP TABLE "api_key"`);
		await queryRunner.query(`DROP TYPE "public"."api_key_service_type_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "user" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_a8c42192f3c647cba03e5cc25c"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_2796c707413bedeb0b1bb6c99d"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_2498468a87a5c7a716f5adbd91"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_b89cdc0829042ce01f20140ece"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_e12875dfb3b1d92d7d7c5377e2"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_d34106f8ec1ebaf66f4f8609dd"`);
		await queryRunner.query(`DROP TABLE "user"`);
		await queryRunner.query(`DROP TYPE "public"."user_subscription_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."user_activation_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."user_school_level_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "admin_profile" IS NULL`);
		await queryRunner.query(`DROP TABLE "admin_profile"`);
		await queryRunner.query(`COMMENT ON TABLE "role" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_ae4578dcaed5adff96595e6166"`);
		await queryRunner.query(`DROP TABLE "role"`);
		await queryRunner.query(`COMMENT ON TABLE "permission" IS NULL`);
		await queryRunner.query(`DROP TABLE "permission"`);
		await queryRunner.query(`COMMENT ON TABLE "admin_role" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_64731f1d2dc5072a911fd206ac"`);
		await queryRunner.query(`DROP TABLE "admin_role"`);
		await queryRunner.query(`COMMENT ON TABLE "user_certificate" IS NULL`);
		await queryRunner.query(`DROP TABLE "user_certificate"`);
		await queryRunner.query(`COMMENT ON TABLE "certificate" IS NULL`);
		await queryRunner.query(`DROP TABLE "certificate"`);
		await queryRunner.query(`DROP TYPE "public"."certificate_certificate_level_enum_enum"`);
		await queryRunner.query(`DROP TYPE "public"."certificate_certificate_type_enum_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "user_course" IS NULL`);
		await queryRunner.query(`DROP TABLE "user_course"`);
		await queryRunner.query(`COMMENT ON TABLE "course" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_82f723b9dc7880b1d84dfbab51"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_1bbd38968b7ceca0726aa08af1"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_ed26f5fd557b8fd57cc5db32e7"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_5a805c442783e6b16886ac75e3"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_baccb82c6179dca139f6b8c768"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_a0c2bcb10f0e9443ab1427d711"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_a101f48e5045bcf501540a4a5b"`);
		await queryRunner.query(`DROP TABLE "course"`);
		await queryRunner.query(`DROP TYPE "public"."course_access_type_enum"`);
		await queryRunner.query(`DROP TYPE "public"."course_level_enum"`);
		await queryRunner.query(`DROP TYPE "public"."course_status_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "course_supported_language" IS NULL`);
		await queryRunner.query(`DROP TABLE "course_supported_language"`);
		await queryRunner.query(`COMMENT ON TABLE "supported_language" IS NULL`);
		await queryRunner.query(`DROP TABLE "supported_language"`);
		await queryRunner.query(`COMMENT ON TABLE "course_subtitle_supported_language" IS NULL`);
		await queryRunner.query(`DROP TABLE "course_subtitle_supported_language"`);
		await queryRunner.query(`COMMENT ON TABLE "country_supported_language" IS NULL`);
		await queryRunner.query(`DROP TABLE "country_supported_language"`);
		await queryRunner.query(`COMMENT ON TABLE "country" IS NULL`);
		await queryRunner.query(`DROP TABLE "country"`);
		await queryRunner.query(`COMMENT ON TABLE "activity_log" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_03930d2059485f3ad692debd02"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_a0b91bbf3cdd17e7783a35e918"`);
		await queryRunner.query(`DROP TABLE "activity_log"`);
		await queryRunner.query(`DROP TYPE "public"."activity_log_actor_type_enum"`);
		await queryRunner.query(`DROP TYPE "public"."activity_log_action_enum"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_723d0ce0802ef21a9b33299ddf"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_52397e23ea4905a99b333448c9"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_7d166e784ecbdd9f1306b39a33"`);
		await queryRunner.query(`DROP TABLE "country_payment_method"`);
		await queryRunner.query(`COMMENT ON TABLE "payment_method" IS NULL`);
		await queryRunner.query(`DROP TABLE "payment_method"`);
		await queryRunner.query(`DROP TYPE "public"."payment_method_type_enum"`);
		await queryRunner.query(`DROP TYPE "public"."payment_method_provider_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "payment" IS NULL`);
		await queryRunner.query(`DROP TABLE "payment"`);
		await queryRunner.query(`DROP TYPE "public"."payment_status_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "order" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_f003c55a1c609824b81e361d0e"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_7a9573d6a1fb982772a9123320"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_199e32a02ddc0f47cd93181d8f"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_f9180f384353c621e8d0c414c1"`);
		await queryRunner.query(`DROP TABLE "order"`);
		await queryRunner.query(`DROP TYPE "public"."order_fulfillment_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "transaction" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_e15d64e9bf67e3520745b3f9cb"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_72f49752d596580c19f50813d9"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_a7b5fa11509e6ce112d5d353b1"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_95073db9f82c5567b9e7b66d5c"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_dee8ce6b790612654dc55962b0"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_63f749fc7f7178ae1ad85d3b95"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_b6370d82559972826e2b0c2d4a"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_cce9f3db01ff7df5db4d337869"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_9011283056620f5eaa7ad74cef"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_0ee23a999ee91945b4f109bfe1"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_e2652fa8c16723c83a00fb9b17"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_6e02e5a0a6a7400e1c944d1e94"`);
		await queryRunner.query(`DROP TABLE "transaction"`);
		await queryRunner.query(`DROP TYPE "public"."transaction_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."transaction_category_enum"`);
		await queryRunner.query(`DROP TYPE "public"."transaction_type_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "account" IS NULL`);
		await queryRunner.query(`DROP TABLE "account"`);
		await queryRunner.query(`DROP TYPE "public"."account_status_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "payout" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_2e42d67d79e286188a04a6c42a"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_77eb96a560c356c44d317f72e3"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_0017e89628d3e0f80249858c03"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_f413d0c2c7317ebc2d776c1985"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_72f448b07c23f2ba9de622a3b8"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_427d4bad2ecc35765c49f5ba2a"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_211840ccc29f935f2a3edaf2b1"`);
		await queryRunner.query(`DROP TABLE "payout"`);
		await queryRunner.query(`DROP TYPE "public"."payout_status_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "invoice" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_2b8cd0eee430702085736816a9"`);
		await queryRunner.query(`DROP TABLE "invoice"`);
		await queryRunner.query(`COMMENT ON TABLE "instructor_profile" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_a29d9558a968ab6744134994b0"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_95f51fcd55ef5923ace28903e5"`);
		await queryRunner.query(`DROP INDEX "public"."IDX_6002e9f4e26d475e9fe3ff24f7"`);
		await queryRunner.query(`DROP TABLE "instructor_profile"`);
		await queryRunner.query(`DROP TYPE "public"."instructor_profile_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."instructor_profile_verification_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."instructor_profile_availability_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."instructor_profile_education_level_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "quiz" IS NULL`);
		await queryRunner.query(`DROP TABLE "quiz"`);
		await queryRunner.query(`DROP TYPE "public"."quiz_status_enum"`);
		await queryRunner.query(`DROP TYPE "public"."quiz_difficulty_level_enum"`);
		await queryRunner.query(`DROP TYPE "public"."quiz_quiz_type_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "user_quiz" IS NULL`);
		await queryRunner.query(`DROP TABLE "user_quiz"`);
		await queryRunner.query(`COMMENT ON TABLE "badge" IS NULL`);
		await queryRunner.query(`DROP TABLE "badge"`);
		await queryRunner.query(`DROP TYPE "public"."badge_badge_level_enum"`);
		await queryRunner.query(`DROP TYPE "public"."badge_badge_type_enum"`);
		await queryRunner.query(`COMMENT ON TABLE "course_order" IS NULL`);
		await queryRunner.query(`DROP TABLE "course_order"`);
		await queryRunner.query(`COMMENT ON TABLE "discount" IS NULL`);
		await queryRunner.query(`DROP TABLE "discount"`);
		await queryRunner.query(`COMMENT ON TABLE "taxe" IS NULL`);
		await queryRunner.query(`DROP TABLE "taxe"`);
		await queryRunner.query(`COMMENT ON TABLE "country_course" IS NULL`);
		await queryRunner.query(`DROP INDEX "public"."IDX_8cd31ba731672366e37572ecba"`);
		await queryRunner.query(`DROP TABLE "country_course"`);
	}
}
