import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCountryIdAndCountryNameToActivityLogToTrackIncomingLogLocation1762469291916
	implements MigrationInterface
{
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "activity_log" ADD COLUMN "country_id" uuid NOT NULL`);
		await queryRunner.query(`
            ALTER TABLE "activity_log"
            ADD COLUMN "country_name" varchar(255)
        `);

		await queryRunner.query(`
            CREATE INDEX "idx_activity_log_country_id"
            ON "activity_log" ("country_id")
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP INDEX "idx_activity_log_country_id"`);
		await queryRunner.query(`ALTER TABLE "activity_log" DROP COLUMN "country_id"`);
		await queryRunner.query(`ALTER TABLE "activity_log" DROP COLUMN "country_name"`);
	}
}
