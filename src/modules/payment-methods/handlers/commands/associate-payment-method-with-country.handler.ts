import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { AssociatePaymentMethodWithCountryCommand } from '@modules/payment-methods/commands';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Inject } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(AssociatePaymentMethodWithCountryCommand)
export class AssociatePaymentMethodWithCountryHandler implements ICommandHandler<AssociatePaymentMethodWithCountryCommand> {
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE) private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: AssociatePaymentMethodWithCountryCommand): Promise<CountryPaymentMethodEntity> {
		const { paymentMethodId, countryId, lang } = command;

		// Use Unit of Work for transaction management
		return await this.unitOfWork.executeInTransaction(async _manager => {
			// Validate payment method exists
			const paymentMethodExists = await this.paymentMethodsRepository.exists({
				id: paymentMethodId,
			});
			if (!paymentMethodExists) {
				await this.exceptionService.NotFoundException('paymentMethods.notFoundId', null, lang);
			}

			// Check if association already exists
			const existingAssociation = await this.paymentMethodsRepository.findOne({
				paymentMethodId,
				countryId,
			} as any);

			if (existingAssociation) {
				throw new Error(`Payment method ${paymentMethodId} is already associated with country ${countryId}`);
			}

			// Create the association within the transaction
			return await this.paymentMethodsRepository.associatePaymentMethodWithCountry(paymentMethodId, countryId);
		});
	}
}
