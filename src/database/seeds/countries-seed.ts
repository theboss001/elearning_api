import axios from 'axios';
import type { DataSource } from 'typeorm';

type SqlPrimitive = string | number | boolean | null;

/**
 * Sanitize a value for SQL insertion.
 * Converts undefined, null, or empty strings to null.
 */
function sanitize(value: unknown): SqlPrimitive {
	if (value === undefined || value === null || value === '') {
		return null;
	}
	if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') {
		return value;
	}
	return String(value);
}

/**
 * Sanitize numeric values (integers or floats)
 * Converts invalid numbers or empty strings to null.
 */
function sanitizeNumber(value: unknown): number | null {
	const num = Number(value);
	return Number.isFinite(num) ? num : null;
}

export async function CountriesSeed(dataSource: DataSource) {
	if (!process.env.GEO_DATA_ACCESS_TOKEN_GIT_HUB) {
		throw new Error(
			'GEO_DATA_ACCESS_TOKEN_GIT_HUB is required to access the private geodata repository.',
		);
	}

	const headers = {
		Accept: 'application/vnd.github.v3.raw',
		Authorization: `token ${process.env.GEO_DATA_ACCESS_TOKEN_GIT_HUB}`,
	};

	const response = await axios.get(
		'https://api.github.com/repos/digitdor/geodata/contents/countries.json?ref=main',
		{ headers },
	);

	const countries = response.data;

	if (!Array.isArray(countries) || countries.length === 0) {
		throw new Error('No countries found in geodata repository. Seed aborted.');
	}

	// Use transaction to ensure data consistency
	const queryRunner = dataSource.createQueryRunner();
	await queryRunner.connect();
	await queryRunner.startTransaction();

	try {
		const totalCountries = countries.length;
		const selectCountrySql = `SELECT id FROM country WHERE code = $1 LIMIT 1;`;

		const insertCountrySql = `
        INSERT INTO country (
          name, name_local, code, area_sq_km, continent, region,
          capital_name, capital_latitude, capital_longitude,
          currency, currency_local, currency_code, currency_symbol,
          currency_numeric, currency_subunit_value, currency_subunit_name,
          flag, is_landlocked, postal_code_format, postal_code_regex,
          iso_3166_1_numeric, iso_3166_1_alpha2, iso_3166_1_alpha3,
          tld, vehicle_code
        ) VALUES (
          $1,$2,$3,$4,$5,$6,
          $7,$8,$9,
          $10,$11,$12,$13,
          $14,$15,$16,
          $17,$18,$19,$20,
          $21,$22,$23,
          $24,$25
        )
        RETURNING id;
      `;

		const updateCountrySql = `
        UPDATE country SET
          name = $1,
          name_local = $2,
          code = $3,
          area_sq_km = $4,
          continent = $5,
          region = $6,
          capital_name = $7,
          capital_latitude = $8,
          capital_longitude = $9,
          currency = $10,
          currency_local = $11,
          currency_code = $12,
          currency_symbol = $13,
          currency_numeric = $14,
          currency_subunit_value = $15,
          currency_subunit_name = $16,
          flag = $17,
          is_landlocked = $18,
          postal_code_format = $19,
          postal_code_regex = $20,
          iso_3166_1_numeric = $21,
          iso_3166_1_alpha2 = $22,
          iso_3166_1_alpha3 = $23,
          tld = $24,
          vehicle_code = $25
        WHERE id = $26
        RETURNING id;
      `;

		const selectLanguageSql = `SELECT id FROM supported_language WHERE iso_639_1 = $1 LIMIT 1;`;

		const insertLanguageSql = `
        INSERT INTO supported_language (name, name_local, iso_639_1, iso_639_2, iso_639_3)
        VALUES ($1,$2,$3,$4,$5)
        RETURNING id;
      `;

		const updateLanguageSql = `
        UPDATE supported_language SET
          name = $1,
          name_local = $2,
          iso_639_1 = $3,
          iso_639_2 = $4,
          iso_639_3 = $5
        WHERE id = $6
        RETURNING id;
      `;

		const insertCountryLanguageSql = `
            INSERT INTO country_supported_language (country_id, language_id)
            VALUES ($1,$2)
            ON CONFLICT (country_id, language_id) DO NOTHING;
          `;

		for (const [index, country] of countries.entries()) {
			const countryValues: SqlPrimitive[] = [
				sanitize(country.name),
				sanitize(country.name_local),
				sanitize(country.code),
				sanitizeNumber(country.area_sq_km),
				sanitize(country.continent),
				sanitize(country.region),
				sanitize(country.capital_name),
				sanitizeNumber(country.capital_latitude),
				sanitizeNumber(country.capital_longitude),
				sanitize(country.currency),
				sanitize(country.currency_local),
				sanitize(country.currency_code),
				sanitize(country.currency_symbol),
				sanitizeNumber(country.currency_numeric),
				sanitizeNumber(country.currency_subunit_value),
				sanitize(country.currency_subunit_name),
				sanitize(country.flag),
				sanitize(country.is_landlocked),
				sanitize(country.postal_code_format),
				sanitize(country.postal_code_regex),
				sanitizeNumber(country.iso_3166_1_numeric),
				sanitize(country.iso_3166_1_alpha2),
				sanitize(country.iso_3166_1_alpha3),
				sanitize(country.tld),
				sanitize(country.vehicle_code),
			];

			const existingCountry = await queryRunner.query(selectCountrySql, [countryValues[2]]);

			let countryId: string;

			if (existingCountry.length) {
				const [updatedCountry] = await queryRunner.query(updateCountrySql, [
					...countryValues,
					existingCountry[0].id,
				]);

				countryId = updatedCountry?.id ?? existingCountry[0].id;
			} else {
				const [insertedCountry] = await queryRunner.query(insertCountrySql, countryValues);

				countryId = insertedCountry?.id;
			}

			if (!countryId) {
				throw new Error(`Unable to upsert country with code ${countryValues[2] as string}`);
			}

			for (const lang of country.languages ?? []) {
				const isoCode = sanitize(lang.iso_639_1);

				if (!isoCode) continue;

				const languageValues: SqlPrimitive[] = [
					sanitize(lang.name),
					sanitize(lang.name_local),
					isoCode,
					sanitize(lang.iso_639_2),
					sanitize(lang.iso_639_3),
				];

				const existingLanguage = await queryRunner.query(selectLanguageSql, [isoCode]);

				let langId: string;

				if (existingLanguage.length) {
					const [updatedLanguage] = await queryRunner.query(updateLanguageSql, [
						...languageValues,
						existingLanguage[0].id,
					]);

					langId = updatedLanguage?.id ?? existingLanguage[0].id;
				} else {
					const [insertedLanguage] = await queryRunner.query(
						insertLanguageSql,
						languageValues,
					);

					langId = insertedLanguage?.id;
				}

				if (!langId) {
					throw new Error(`Unable to upsert language with ISO code ${isoCode}`);
				}

				await queryRunner.query(insertCountryLanguageSql, [countryId, langId]);
			}

			if ((index + 1) % 50 === 0 || index + 1 === totalCountries) {
				// eslint-disable-next-line no-console
				console.debug(`Seeded ${index + 1}/${totalCountries} countries`);
			}
		}

		// Commit the transaction
		await queryRunner.commitTransaction();
		// eslint-disable-next-line no-console
		console.debug('Country seed completed successfully');
	} catch (error) {
		// Rollback the transaction in case of error
		await queryRunner.rollbackTransaction();
		// eslint-disable-next-line no-console
		console.error('Country seed failed, rolling back:', error);
		throw error;
	} finally {
		// Release the query runner
		await queryRunner.release();
	}
}
