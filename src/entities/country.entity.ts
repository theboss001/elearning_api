import { Entity, Column, OneToMany } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CountrySupportedLanguageEntity } from './country-supported-language.entity';
import { UserEntity } from './user.entity';
import { CountryCourseEntity } from './country-course.entity';
import { CountryPaymentMethodEntity } from './country-payment-method.entity';
import { TaxeEntity } from './taxe.entity';
import { InstructorProfileEntity } from './instructor-profile.entity';
import { ActivityLogEntity } from './activity-log.entity';

@Entity({ name: 'country', comment: 'country table' })
export class CountryEntity extends ApplicationEntity {
	@Column({ type: 'varchar', length: 100, nullable: true })
	name?: string;

	@Column({
		name: 'name_local',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	nameLocal?: string;

	@Column({ type: 'char', length: 2, nullable: true, unique: true })
	code?: string;

	@Column({ name: 'area_sq_km', type: 'float', nullable: true })
	areaSqKm?: number;

	@Column({ type: 'varchar', length: 50, nullable: true })
	continent?: string;

	@Column({ type: 'varchar', length: 100, nullable: true })
	region?: string;

	@Column({
		name: 'capital_name',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	capitalName?: string;

	@Column({
		name: 'capital_latitude',
		type: 'double precision',
		nullable: true,
	})
	capitalLatitude?: number;

	@Column({
		name: 'capital_longitude',
		type: 'double precision',
		nullable: true,
	})
	capitalLongitude?: number;

	@Column({
		type: 'varchar',
		length: 100,
		nullable: true,
		default: 'USD',
	})
	currency?: string;

	@Column({
		name: 'currency_local',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	currencyLocal?: string;

	@Column({
		name: 'currency_code',
		type: 'char',
		length: 3,
		nullable: true,
	})
	currencyCode?: string;

	@Column({
		name: 'currency_symbol',
		type: 'varchar',
		length: 10,
		nullable: true,
	})
	currencySymbol?: string;

	@Column({ name: 'currency_numeric', type: 'int', nullable: true })
	currencyNumeric?: number;

	@Column({ name: 'currency_subunit_value', type: 'int', nullable: true })
	currencySubunitValue?: number;

	@Column({
		name: 'currency_subunit_name',
		type: 'varchar',
		length: 50,
		nullable: true,
	})
	currencySubunitName?: string;

	@Column({ type: 'varchar', length: 10, nullable: true })
	flag?: string;

	@Column({ name: 'is_landlocked', type: 'boolean', default: true })
	isLandlocked?: boolean;

	@Column({
		name: 'postal_code_format',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	postalCodeFormat?: string;

	@Column({
		name: 'postal_code_regex',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	postalCodeRegex?: string;

	@Column({ name: 'iso_3166_1_numeric', type: 'int', nullable: true })
	iso31661Numeric?: number;

	@Column({
		name: 'iso_3166_1_alpha2',
		type: 'char',
		length: 2,
		nullable: true,
	})
	iso31661Alpha2?: string;

	@Column({
		name: 'iso_3166_1_alpha3',
		type: 'char',
		length: 3,
		nullable: true,
	})
	iso31661Alpha3?: string;

	@Column({ type: 'varchar', length: 10, nullable: true })
	tld?: string;

	@Column({
		name: 'vehicle_code',
		type: 'varchar',
		length: 10,
		nullable: true,
	})
	vehicleCode?: string;

	@OneToMany(() => CountrySupportedLanguageEntity, countryLang => countryLang.country)
	languages: CountrySupportedLanguageEntity[];

	@OneToMany(() => UserEntity, user => user.country)
	users: UserEntity[];

	@OneToMany(() => InstructorProfileEntity, instructorProfile => instructorProfile.country, {
		nullable: true,
	})
	instructorProfiles?: InstructorProfileEntity[];

	@OneToMany(() => CountryCourseEntity, countryCourse => countryCourse.course, {
		nullable: true,
	})
	courses?: CountryCourseEntity[];

	@OneToMany(() => CountryPaymentMethodEntity, countryMethod => countryMethod.paymentMethod)
	paymentMethods: CountryPaymentMethodEntity[];

	@OneToMany(() => TaxeEntity, taxe => taxe.country, {
		onDelete: 'RESTRICT',
		onUpdate: 'NO ACTION',
	})
	taxes: TaxeEntity[];

	@OneToMany(() => ActivityLogEntity, activityLog => activityLog.country)
	activityLogs: ActivityLogEntity[];
}
