import { Inject, Logger } from '@nestjs/common';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { CreatePaymentMethodCommand } from '@modules/payment-methods/commands';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(CreatePaymentMethodCommand)
export class CreatePaymentMethodHandler implements ICommandHandler<CreatePaymentMethodCommand> {
	private readonly logger = new Logger(CreatePaymentMethodHandler.name);
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: CreatePaymentMethodCommand): Promise<PaymentMethodEntity> {
		const { provider, type, isActivated, lang } = command;

		if (!provider || !type) {
			this.logger.warn(
				`Provider and type are required to create a payment method.`,
			);
			await this.exceptionService.BadRequestException(
				'common.paymentMethods.missingProviderOrType',
				null,
				lang,
			);
		}
		// Use Unit of Work for transaction management
		return await this.unitOfWork.executeInTransaction(async _manager => {
			// Check if payment method with same provider and type already exists
			const existingPaymentMethod = await this.paymentMethodsRepository.findOne({
				provider,
				type,
			});

			if (existingPaymentMethod) {
				this.logger.warn(
					`Payment method with provider ${provider} and type ${type} already exists.`,
				);
				await this.exceptionService.BadRequestException(
					'common.paymentMethods.alreadyExists',
					null,
					lang,
				);
			}

			// Create the payment method within the transaction
			this.logger.log(
				`Creating payment method with provider ${provider} and type ${type}.`,
			);
			return await this.paymentMethodsRepository.createPaymentMethod(
				provider,
				type,
				isActivated,
			);
		});
	}
}
