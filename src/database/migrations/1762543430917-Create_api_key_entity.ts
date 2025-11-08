import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateApiKeyEntity1762543430917 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            CREATE TABLE api_key (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                key VARCHAR(64) UNIQUE NOT NULL,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                service_type VARCHAR(50) NOT NULL,
                permissions TEXT[] NOT NULL DEFAULT '{}',
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                expires_at TIMESTAMP,
                last_used_at TIMESTAMP,
                last_used_ip VARCHAR(45),
                created_by UUID,
                metadata JSONB,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NULL,
                deleted_at TIMESTAMP NULL
            )
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            DROP TABLE api_key
        `);
	}
}
