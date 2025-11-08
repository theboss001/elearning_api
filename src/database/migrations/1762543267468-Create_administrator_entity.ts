import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAdministratorEntity1762543267468 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            CREATE TABLE administrator (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                first_name VARCHAR(255) NOT NULL,
                last_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
                status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
                permissions TEXT[] NOT NULL DEFAULT '{}',
                email_verified BOOLEAN NOT NULL DEFAULT FALSE,
                email_verified_at TIMESTAMP,
                two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
                two_factor_secret VARCHAR(255),
                last_login_at TIMESTAMP,
                last_login_ip VARCHAR(45),
                failed_login_attempts INT NOT NULL DEFAULT 0,
                locked_until TIMESTAMP,
                phone_number VARCHAR(20),
                profile_picture_url VARCHAR(500),
                department VARCHAR(100),
                job_title VARCHAR(100),
                metadata JSONB,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NULL,
                deleted_at TIMESTAMP NULL
            )
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            DROP TABLE administrator
        `);
	}
}
