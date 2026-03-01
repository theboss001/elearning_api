import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { TypeormRepository } from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';

@Injectable()
export class LanguageRepository
	extends TypeormRepository<SupportedLanguageEntity>
	implements IBaseRepository<SupportedLanguageEntity>
{
	constructor(
		@InjectRepository(SupportedLanguageEntity)
		private readonly languageRepository: Repository<SupportedLanguageEntity>,
	) {
		super(languageRepository);
	}

	/**
	 * Get all distinct supported languages ordered by ISO 639-1 code.
	 * Uses DISTINCT ON to eliminate duplicates across multiple countries.
	 */
	async getAllLanguages(): Promise<SupportedLanguageEntity[]> {
		return this.languageRepository
			.createQueryBuilder('language')
			.select([
				'language.id',
				'language.name',
				'language.nameLocal',
				'language.iso6391',
				'language.iso6392',
				'language.iso6393',
			])
			.distinctOn(['language.iso6391'])
			.orderBy('language.iso6391', 'ASC')
			.getMany();
	}

	/**
	 * Get all unique ISO 639-1 codes for i18n use.
	 * Filters out empty or null codes and removes duplicates.
	 */
	async getAvailableIsoCodes(): Promise<string[]> {
		const languages = await this.getAllLanguages();
		return languages
			.map(lang => lang.iso6391?.trim())
			.filter((code): code is string => !!code && code.length > 0)
			.filter((code, index, array) => array.indexOf(code) === index);
	}

	/**
	 * Find a language by any of its ISO codes (639-1, 639-2, or 639-3).
	 */
	async findByIsoCode(isoCode: string): Promise<SupportedLanguageEntity | null> {
		return this.languageRepository.findOne({
			where: [{ iso6391: isoCode }, { iso6392: isoCode }, { iso6393: isoCode }],
		});
	}
}
