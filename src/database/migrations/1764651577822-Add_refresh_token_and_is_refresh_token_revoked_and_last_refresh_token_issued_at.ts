import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRefreshTokenAndIsRefreshTokenRevokedAndLastRefreshTokenIssuedAt1764651577822
	implements MigrationInterface
{
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            ALTER TABLE "user"
            ADD COLUMN "refresh_token" VARCHAR(500) NULL DEFAULT NULL;
        `);

		await queryRunner.query(`
            ALTER TABLE "user"
            ADD COLUMN "is_refresh_token_revoked" BOOLEAN NOT NULL DEFAULT FALSE;
        `);

		await queryRunner.query(`
            ALTER TABLE "user"
            ADD COLUMN "last_refresh_token_issued_at" TIMESTAMP NULL DEFAULT NULL;
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            ALTER TABLE "refresh_token"
            DROP COLUMN "refresh_token";
        `);

		await queryRunner.query(`
            ALTER TABLE "user"
            DROP COLUMN "is_refresh_token_revoked";
        `);

		await queryRunner.query(`
            ALTER TABLE "user"
            DROP COLUMN "last_refresh_token_issued_at",
        `);
	}
}
