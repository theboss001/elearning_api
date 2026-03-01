import { Logger } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { GetCurrentLanguageQuery } from '../../queries/get-current-language.query';

@QueryHandler(GetCurrentLanguageQuery)
export class GetCurrentLanguageHandler implements IQueryHandler<GetCurrentLanguageQuery> {
	private readonly logger = new Logger(GetCurrentLanguageHandler.name);

	constructor(private readonly appTranslationService: AppTranslationService) {}

	async execute(query: GetCurrentLanguageQuery) {
		const { lang } = query;

		const currentLang = 'en';

		const message = await this.appTranslationService.translate('common.success.retrieved', {
			lang,
		});

		return {
			success: true,
			message,
			data: {
				currentLanguage: currentLang,
				requestedLanguage: lang,
			},
		};
	}
}
