import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddActorTypeAndActorIdAndActorTypeEnumToActivityLog1762470470865
	implements MigrationInterface
{
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TYPE "activity_log_actor_type_enum" AS ENUM('USER', 'SYSTEM', 'ADMIN', 'INSTRUCTOR', 'AI_AGENT')`,
		);

		await queryRunner.query(`ALTER TABLE "activity_log" ADD COLUMN "actor_id" uuid NULL`);

		await queryRunner.query(
			`ALTER TABLE "activity_log" ADD COLUMN "actor_type" "activity_log_actor_type_enum" NOT NULL DEFAULT 'SYSTEM' `,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "activity_log" DROP COLUMN "actor_type"`);
		await queryRunner.query(`ALTER TABLE "activity_log" DROP COLUMN "actor_id"`);
		await queryRunner.query(`DROP TYPE "activity_log_actor_type_enum"`);
	}
}
