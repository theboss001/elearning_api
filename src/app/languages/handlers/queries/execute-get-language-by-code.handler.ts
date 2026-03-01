import { Logger, NotFoundException } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { LanguageRepository } from '@repositories/language-repository';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { GetLanguageByCodeQuery } from '../../queries/get-language-by-code.query';

@QueryHandler(GetLanguageByCodeQuery)
export class GetLanguageByCodeHandler implements IQueryHandler<GetLanguageByCodeQuery> {
	private readonly logger = new Logger(GetLanguageByCodeHandler.name);

	constructor(
		private readonly languageRepository: LanguageRepository,
		private readonly appTranslationService: AppTranslationService,
	) {}

	async execute(query: GetLanguageByCodeQuery) {
		const { code, lang } = query;

		const language = await this.languageRepository.findByIsoCode(code);

		if (!language) {
			throw new NotFoundException(`Language with code "${code}" not found`);
		}

		const message = await this.appTranslationService.translate('common.success.retrieved', {
			lang,
		});

		return {
			success: true,
			message,
			data: language,
		};
	}
}
