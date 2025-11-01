import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { AssociatePaymentMethodWithCountryCommand } from '@modules/payment-methods/commands';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(AssociatePaymentMethodWithCountryCommand)
export class AssociatePaymentMethodWithCountryHandler
	implements ICommandHandler<AssociatePaymentMethodWithCountryCommand>
{
	private readonly logger = new Logger(AssociatePaymentMethodWithCountryHandler.name);
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(
		command: AssociatePaymentMethodWithCountryCommand,
	): Promise<CountryPaymentMethodEntity> {
		const { paymentMethodId, countryId, lang } = command;

		// Use Unit of Work for transaction management
		return await this.unitOfWork.executeInTransaction(async manager => {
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

			// Check if association already exists
			this.logger.log(
				`Checking if association between payment method ${paymentMethodId} and country ${countryId} already exists`,
			);
			const existingAssociation = await manager
				.getRepository(CountryPaymentMethodEntity)
				.findOne({
					where: {
						paymentMethodId,
						countryId,
					},
				});

			if (existingAssociation) {
				this.logger.warn(
					`Payment method ${paymentMethodId} is already associated with country ${countryId}`,
				);
				await this.exceptionService.BadRequestException(
					'common.paymentMethods.alreadyAssociated',
					null,
					lang,
				);
			}

			// Create the association within the transaction
			this.logger.log(
				`Associating payment method ${paymentMethodId} with country ${countryId}`,
			);
			const association =
				await this.paymentMethodsRepository.associatePaymentMethodWithCountry(
					paymentMethodId,
					countryId,
				);
			this.logger.log(
				`Successfully associated payment method ${paymentMethodId} with country ${countryId}`,
			);
			return association;
		});
	}
}
