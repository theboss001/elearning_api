import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTermsAcceptedToUserEntity1763246887543 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            ALTER TABLE "user"
            ADD COLUMN "terms_accepted" boolean NOT NULL DEFAULT false;
            `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
            ALTER TABLE "user"
            DROP COLUMN "terms_accepted";
            `);
	}
}
