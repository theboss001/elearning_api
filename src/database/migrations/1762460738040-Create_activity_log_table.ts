import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateActivityLogTable1762460738040 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
        CREATE TYPE activity_action_enum AS ENUM (
            'CREATED',
            'UPDATED',
            'DELETED',
            'VIEWED',
            'LOGGED_IN',
            'LOGGED_OUT',
            'PASSWORD_CHANGED',
            'EMAIL_VERIFIED',
            'FAILED_LOGIN',
            'ACCOUNT_LOCKED',
            'ACCOUNT_UNLOCKED',
            'PERMISSION_CHANGED',
            'DATA_EXPORTED'
        );
    `);

		await queryRunner.query(`
        CREATE TABLE activity_log (
            id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
            deleted_at timestamp NULL,
            subject varchar(100) NOT NULL,
            subject_id uuid NOT NULL,
            action activity_action_enum NOT NULL,
            timestamp timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
            user_id uuid NULL,
            metadata jsonb NULL
        );
    `);

		await queryRunner.query(`
        CREATE INDEX IDX_activity_log_subject_subject_id
        ON activity_log (subject, subject_id);
    `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
        DROP INDEX IF EXISTS IDX_activity_log_subject_subject_id;
    `);

		await queryRunner.query(`
        DROP TABLE IF EXISTS activity_log;
    `);
	}
}
