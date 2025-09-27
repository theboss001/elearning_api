import axios from 'axios';
import { DatabasePool, sql } from 'slonik';

/**
 * Sanitize a value for SQL insertion.
 * Converts undefined, null, or empty strings to null.
 */
function sanitize(value: any) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  return value;
}

/**
 * Sanitize numeric values (integers or floats)
 * Converts invalid numbers or empty strings to null.
 */
function sanitizeNumber(value: any) {
  const num = Number(value);
  return isNaN(num) ? null : num;
}

export async function CountriesSeed(pool: DatabasePool) {
  try {
    if (!process.env.GEO_DATA_ACCESS_TOKEN_GIT_HUB) {
      console.error(
        'Erreur: GEO_DATA_ACCESS_TOKEN_GIT_HUB est requis pour accéder au repository privé',
      );
      console.error(
        "Ajoutez votre token GitHub dans le fichier .env ou comme variable d'environnement",
      );
      console.error(
        'Exemple: echo "GEO_DATA_ACCESS_TOKEN_GIT_HUB=your_token_here" > .env',
      );
      return;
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
      console.log('Aucun pays trouvé. Seed annulé.');
      return;
    }

    console.log(`Début du seed des pays... Total: ${countries.length}`);

    await pool.query(sql.unsafe`DELETE FROM country;`);
    await pool.query(sql.unsafe`DELETE FROM supported_language;`);
    await pool.query(sql.unsafe`DELETE FROM country_supported_language;`);

    for (const country of countries) {
      const result = await pool.query(sql.unsafe`
        INSERT INTO country (
          name, name_local, code, area_sq_km, continent, region,
          capital_name, capital_latitude, capital_longitude,
          currency, currency_local, currency_code, currency_symbol,
          currency_numeric, currency_subunit_value, currency_subunit_name,
          flag, is_landlocked, postal_code_format, postal_code_regex,
          iso_3166_1_numeric, iso_3166_1_alpha2, iso_3166_1_alpha3,
          tld, vehicle_code
        ) VALUES (
          ${sanitize(country.name)},
          ${sanitize(country.name_local)},
          ${sanitize(country.code)},
          ${sanitizeNumber(country.area_sq_km)},
          ${sanitize(country.continent)},
          ${sanitize(country.region)},
          ${sanitize(country.capital_name)},
          ${sanitizeNumber(country.capital_latitude)},
          ${sanitizeNumber(country.capital_longitude)},
          ${sanitize(country.currency)},
          ${sanitize(country.currency_local)},
          ${sanitize(country.currency_code)},
          ${sanitize(country.currency_symbol)},
          ${sanitizeNumber(country.currency_numeric)},
          ${sanitizeNumber(country.currency_subunit_value)},
          ${sanitize(country.currency_subunit_name)},
          ${sanitize(country.flag)},
          ${sanitize(country.is_landlocked)},
          ${sanitize(country.postal_code_format)},
          ${sanitize(country.postal_code_regex)},
          ${sanitizeNumber(country.iso_3166_1_numeric)},
          ${sanitize(country.iso_3166_1_alpha2)},
          ${sanitize(country.iso_3166_1_alpha3)},
          ${sanitize(country.tld)},
          ${sanitize(country.vehicle_code)}
        ) RETURNING id;
      `);

      const countryId = result.rows[0].id;

      for (const lang of country.languages ?? []) {
        const isoCode = sanitize(lang.iso_639_1);

        if (!isoCode) continue;

        const langResult = await pool.query(sql.unsafe`
          INSERT INTO supported_language (name, name_local, iso_639_1, iso_639_2, iso_639_3)
          VALUES (
          ${sanitize(lang.name)},
          ${sanitize(lang.name_local)},
          ${sanitize(lang.iso_639_1)},
          ${sanitize(lang.iso_639_2)},
          ${sanitize(lang.iso_639_3)}
          ) RETURNING id;
        `);

        const langId = langResult.rows[0].id;

        await pool.query(sql.unsafe`
            INSERT INTO country_supported_language (country_id, language_id)
            VALUES (${countryId}, ${langId})
            ON CONFLICT (country_id, language_id) DO NOTHING;
          `);
      }
    }

    console.log('Seed terminé');
  } catch (error: any) {
    console.error('Erreur lors du seed des pays :', error);
  }
}
