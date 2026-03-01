import { Logger } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { LanguageRepository } from '@repositories/language-repository';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { GetAvailableLanguagesQuery } from '../../queries/get-available-languages.query';

@QueryHandler(GetAvailableLanguagesQuery)
export class GetAvailableLanguagesHandler implements IQueryHandler<GetAvailableLanguagesQuery> {
	private readonly logger = new Logger(GetAvailableLanguagesHandler.name);

	constructor(
		private readonly languageRepository: LanguageRepository,
		private readonly appTranslationService: AppTranslationService,
	) {}

	async execute(query: GetAvailableLanguagesQuery) {
		const { lang } = query;

		const availableLanguages = await this.languageRepository.getAvailableIsoCodes();

		const message = await this.appTranslationService.translate('common.success.retrieved', {
			lang,
		});

		return {
			success: true,
			message,
			data: availableLanguages,
			count: availableLanguages.length,
		};
	}
}
