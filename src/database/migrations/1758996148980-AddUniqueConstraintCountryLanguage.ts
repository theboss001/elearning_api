import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUniqueConstraintCountryLanguage1758996148980 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE country_supported_language 
            ADD CONSTRAINT unique_country_language 
            UNIQUE (country_id, language_id)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE country_supported_language 
            DROP CONSTRAINT unique_country_language
        `);
    }

}
