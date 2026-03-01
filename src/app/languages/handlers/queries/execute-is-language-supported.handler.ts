import { Logger } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { LanguageRepository } from '@repositories/language-repository';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { IsLanguageSupportedQuery } from '../../queries/is-language-supported.query';

@QueryHandler(IsLanguageSupportedQuery)
export class IsLanguageSupportedHandler implements IQueryHandler<IsLanguageSupportedQuery> {
	private readonly logger = new Logger(IsLanguageSupportedHandler.name);

	constructor(
		private readonly languageRepository: LanguageRepository,
		private readonly appTranslationService: AppTranslationService,
	) {}

	async execute(query: IsLanguageSupportedQuery) {
		const { code, lang } = query;

		const language = await this.languageRepository.findByIsoCode(code);
		const isSupported = !!language;

		const message = await this.appTranslationService.translate('common.success.retrieved', {
			lang,
		});

		return {
			success: true,
			message,
			data: {
				code,
				isSupported,
			},
		};
	}
}
