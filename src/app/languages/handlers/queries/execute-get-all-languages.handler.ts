import { Logger } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { LanguageRepository } from '@repositories/language-repository';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { GetAllLanguagesQuery } from '../../queries/get-all-languages.query';

@QueryHandler(GetAllLanguagesQuery)
export class GetAllLanguagesHandler implements IQueryHandler<GetAllLanguagesQuery> {
	private readonly logger = new Logger(GetAllLanguagesHandler.name);

	constructor(
		private readonly languageRepository: LanguageRepository,
		private readonly appTranslationService: AppTranslationService,
	) {}

	async execute(query: GetAllLanguagesQuery) {
		const { lang } = query;

		const languages = await this.languageRepository.getAllLanguages();

		const message = await this.appTranslationService.translate('common.success.retrieved', {
			lang,
		});

		return {
			success: true,
			message,
			data: languages,
			count: languages.length,
		};
	}
}
