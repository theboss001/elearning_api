import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RemovePaymentMethodFromCountryCommand } from '@modules/payment-methods/commands';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { AppTranslationService } from '@services/i18n/app-translation.service';

@CommandHandler(RemovePaymentMethodFromCountryCommand)
export class RemovePaymentMethodFromCountryHandler
	implements ICommandHandler<RemovePaymentMethodFromCountryCommand>
{
	private readonly logger = new Logger(RemovePaymentMethodFromCountryHandler.name);
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
		private readonly translationService: AppTranslationService,
	) {}

	async execute(
		command: RemovePaymentMethodFromCountryCommand,
	): Promise<{ message: string }> {
		const { paymentMethodId, countryId, lang } = command;

		await this.unitOfWork.executeInTransaction(async manager => {
			// Validate payment method exists
			this.logger.log(
				`Checking if payment method with ID ${paymentMethodId} exists`,
			);
			const paymentMethodExists = await this.paymentMethodsRepository.exists({
				id: paymentMethodId,
			});
			if (!paymentMethodExists) {
				this.logger.warn(
					`Payment method with ID ${paymentMethodId} not found`,
				);
				await this.exceptionService.NotFoundException(
					'common.paymentMethods.notFound',
					null,
					lang,
				);
			}

			// Check if association exists
			this.logger.log(
				`Checking if association between payment method ${paymentMethodId} and country ${countryId} exists`,
			);
			const association = await manager
				.getRepository(CountryPaymentMethodEntity)
				.findOne({
					where: {
						paymentMethodId,
						countryId,
					},
				});

			if (!association) {
				this.logger.warn(
					`Association between payment method ${paymentMethodId} and country ${countryId} not found`,
				);
				await this.exceptionService.NotFoundException(
					'common.paymentMethods.associationNotFound',
					null,
					lang,
				);
			}

			// Remove the association within the transaction
			this.logger.log(
				`Removing association between payment method ${paymentMethodId} and country ${countryId}`,
			);
			await this.paymentMethodsRepository.removePaymentMethodFromCountry(
				paymentMethodId,
				countryId,
			);
			this.logger.log(
				`Successfully removed association between payment method ${paymentMethodId} and country ${countryId}`,
			);
		});

		// Return translated success message
		const message = await this.translationService.translate(
			'common.paymentMethods.associationRemoved',
			{ lang },
		);
		return { message };
	}
}
