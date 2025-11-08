import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDeviceAndUserAgentToActivityLog1762478793827 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "activity_log" ADD "device" character varying`);
		await queryRunner.query(`
            ALTER TABLE "activity_log" ADD "user_agent" character varying
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "activity_log" DROP COLUMN "user_agent"`);
		await queryRunner.query(`ALTER TABLE "activity_log" DROP COLUMN "device"`);
	}
}
