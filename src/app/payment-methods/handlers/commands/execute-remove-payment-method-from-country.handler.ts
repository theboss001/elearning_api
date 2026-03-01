import { RemovePaymentMethodFromCountryCommand } from '@app/payment-methods/commands';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Logger, Inject } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { AppTranslationService } from '@services/i18n';
import { AppProvidersTokens } from '@utils/app-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(RemovePaymentMethodFromCountryCommand)
export class RemovePaymentMethodFromCountryHandler extends ApplicationCommandHandler<
	RemovePaymentMethodFromCountryCommand,
	{ message: string }
> {
	private readonly logger = new Logger(RemovePaymentMethodFromCountryHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
		private readonly translationService: AppTranslationService,
	) {
		super(unitOfWork);
	}

	async action(command: RemovePaymentMethodFromCountryCommand): Promise<{ message: string }> {
		const { queryRunnerId, paymentMethodId, countryId, lang } = command;

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);
		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		this.logger.log(`Checking if payment method with ID ${paymentMethodId} exists`);
		const paymentMethodExists = await paymentMethodsRepo.exists({ id: paymentMethodId });
		if (!paymentMethodExists) {
			this.logger.warn(`Payment method with ID ${paymentMethodId} not found`);
			this.exceptionService.NotFoundException('common.paymentMethods.notFound', null, lang);
		}

		const association = await manager.getRepository(CountryPaymentMethodEntity).findOne({
			where: { paymentMethodId, countryId },
		});

		if (!association) {
			this.exceptionService.NotFoundException(
				'common.paymentMethods.associationNotFound',
				null,
				lang,
			);
		}

		this.logger.log(
			`Removing association between payment method ${paymentMethodId} and country ${countryId}`,
		);
		await paymentMethodsRepo.removePaymentMethodFromCountry(paymentMethodId, countryId);
		this.logger.log(
			`Successfully removed association between payment method ${paymentMethodId} and country ${countryId}`,
		);

		const message = await this.translationService.translate(
			'common.paymentMethods.associationRemoved',
			{ lang },
		);
		return { message };
	}
}
